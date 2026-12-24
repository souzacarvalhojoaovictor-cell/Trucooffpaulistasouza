/**
 * Banco das partidas online (pedido 54). Só guarda salas; os saves continuam no GitHub.
 * Três implementações com a mesma interface:
 *  - Firebase Realtime Database (site publicado, com login anônimo por baixo);
 *  - memória (testes com vários clientes simulados);
 *  - local entre abas do mesmo navegador (desenvolvimento/prints, ?online=local).
 */

export interface OnlineDb {
  readonly uid: string;
  get(path: string): Promise<unknown>;
  set(path: string, v: unknown): Promise<void>;
  /** Atualiza vários caminhos relativos a `path` de uma vez. */
  update(path: string, v: Record<string, unknown>): Promise<void>;
  remove(path: string): Promise<void>;
  push(path: string, v: unknown): Promise<void>;
  /** Valor atual e cada mudança. Devolve a função para parar de ouvir. */
  on(path: string, cb: (v: unknown) => void): () => void;
  /** Filhos novos (inclui os que já existem). */
  onChildAdded(path: string, cb: (key: string, v: unknown) => void): () => void;
  /** O que o servidor faz se este aparelho cair (null = apagar). */
  onDisconnect(path: string, v: unknown): Promise<void>;
  /** Escreve só se `fn` aceitar o valor atual (devolve undefined para desistir). */
  claim(path: string, fn: (cur: unknown) => unknown): Promise<boolean>;
  close(): void;
}

type Tree = Record<string, unknown>;
const parts = (p: string) => p.split('/').filter(Boolean);
const clone = <T,>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));

function getAt(t: Tree, path: string): unknown {
  let cur: unknown = t;
  for (const k of parts(path)) {
    if (!cur || typeof cur !== 'object') return null;
    cur = (cur as Tree)[k];
  }
  return cur === undefined ? null : cur;
}
function setAt(t: Tree, path: string, v: unknown) {
  const ks = parts(path);
  let cur = t;
  for (let i = 0; i < ks.length - 1; i++) {
    const k = ks[i];
    if (!cur[k] || typeof cur[k] !== 'object') cur[k] = {};
    cur = cur[k] as Tree;
  }
  const last = ks[ks.length - 1];
  if (v === null || v === undefined) delete cur[last];
  else cur[last] = clone(v);
  // limpa nós vazios (como o Firebase)
  prune(t, ks.slice(0, -1));
}
function prune(t: Tree, ks: string[]) {
  for (let n = ks.length; n > 0; n--) {
    const parent = n === 1 ? t : (getAt(t, ks.slice(0, n - 1).join('/')) as Tree | null);
    const node = parent?.[ks[n - 1]];
    if (parent && node && typeof node === 'object' && Object.keys(node as Tree).length === 0) delete parent[ks[n - 1]];
  }
}
const related = (a: string, b: string) => {
  const x = parts(a).join('/');
  const y = parts(b).join('/');
  return x === y || x.startsWith(y + '/') || y.startsWith(x + '/') || x === '' || y === '';
};

/** Armazenamento compartilhado por vários "aparelhos". */
export interface TreeStore {
  read(): Tree;
  write(t: Tree, changed: string[]): void;
  subscribe(fn: (changed: string[]) => void): () => void;
}

/** Hub em memória (testes): também simula queda de conexão. */
export class MemoryHub implements TreeStore {
  tree: Tree = {};
  private subs = new Set<(c: string[]) => void>();
  private discOps = new Map<string, [string, unknown][]>();
  offline = new Set<string>();
  read() {
    return this.tree;
  }
  write(t: Tree, changed: string[]) {
    this.tree = t;
    const subs = [...this.subs];
    void Promise.resolve().then(() => subs.forEach((f) => f(changed)));
  }
  subscribe(fn: (c: string[]) => void) {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  }
  addDisconnect(uid: string, path: string, v: unknown) {
    const l = this.discOps.get(uid) ?? [];
    l.push([path, v]);
    this.discOps.set(uid, l);
  }
  /** Simula o aparelho perdendo a conexão: o servidor roda os onDisconnect. */
  disconnect(uid: string) {
    this.offline.add(uid);
    const ops = this.discOps.get(uid) ?? [];
    this.discOps.delete(uid);
    const t = clone(this.tree);
    for (const [p, v] of ops) setAt(t, p, v);
    this.write(t, ops.map(([p]) => p));
  }
  reconnect(uid: string) {
    this.offline.delete(uid);
  }
  db(uid: string): OnlineDb {
    return new TreeDb(this, uid, this);
  }
}

/** Banco genérico sobre uma árvore JSON compartilhada. */
export class TreeDb implements OnlineDb {
  private unsubs = new Set<() => void>();
  constructor(
    private store: TreeStore,
    readonly uid: string,
    private hub?: MemoryHub,
  ) {}
  private get off() {
    return !!this.hub?.offline.has(this.uid);
  }
  private mutate(fn: (t: Tree) => string[]) {
    if (this.off) return;
    const t = clone(this.store.read());
    const changed = fn(t);
    this.store.write(t, changed);
  }
  async get(path: string) {
    return clone(getAt(this.store.read(), path));
  }
  async set(path: string, v: unknown) {
    this.mutate((t) => (setAt(t, path, v), [path]));
  }
  async update(path: string, v: Record<string, unknown>) {
    this.mutate((t) => {
      const ch: string[] = [];
      for (const [k, x] of Object.entries(v)) {
        const p = `${path}/${k}`;
        setAt(t, p, x);
        ch.push(p);
      }
      return ch;
    });
  }
  async remove(path: string) {
    this.mutate((t) => (setAt(t, path, null), [path]));
  }
  async push(path: string, v: unknown) {
    const key = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    this.mutate((t) => (setAt(t, `${path}/${key}`, v), [`${path}/${key}`]));
  }
  on(path: string, cb: (v: unknown) => void) {
    let last = '__none__';
    const fire = () => {
      if (this.off) return;
      const v = getAt(this.store.read(), path);
      const j = JSON.stringify(v);
      if (j === last) return;
      last = j;
      cb(clone(v));
    };
    const un = this.store.subscribe((changed) => {
      if (changed.some((c) => related(c, path))) fire();
    });
    void Promise.resolve().then(fire);
    this.unsubs.add(un);
    return () => {
      un();
      this.unsubs.delete(un);
    };
  }
  onChildAdded(path: string, cb: (key: string, v: unknown) => void) {
    const seen = new Set<string>();
    return this.on(path, (v) => {
      const o = (v && typeof v === 'object' ? v : {}) as Tree;
      for (const k of Object.keys(o)) {
        if (seen.has(k)) continue;
        seen.add(k);
        cb(k, o[k]);
      }
      for (const k of [...seen]) if (!(k in o)) seen.delete(k);
    });
  }
  async onDisconnect(path: string, v: unknown) {
    this.hub?.addDisconnect(this.uid, path, v);
  }
  async claim(path: string, fn: (cur: unknown) => unknown) {
    if (this.off) return false;
    const t = clone(this.store.read());
    const next = fn(clone(getAt(t, path)));
    if (next === undefined) return false;
    setAt(t, path, next);
    this.store.write(t, [path]);
    return true;
  }
  close() {
    for (const u of this.unsubs) u();
    this.unsubs.clear();
  }
}

/** Entre abas do mesmo navegador (só desenvolvimento): localStorage + BroadcastChannel. */
class LocalStore implements TreeStore {
  private key = 'truco-online-local';
  private ch = new BroadcastChannel('truco-online-local');
  private subs = new Set<(c: string[]) => void>();
  constructor() {
    this.ch.onmessage = (e: MessageEvent<string[]>) => this.subs.forEach((f) => f(e.data));
  }
  read(): Tree {
    try {
      return JSON.parse(localStorage.getItem(this.key) ?? '{}') as Tree;
    } catch {
      return {};
    }
  }
  write(t: Tree, changed: string[]) {
    localStorage.setItem(this.key, JSON.stringify(t));
    this.ch.postMessage(changed);
    const subs = [...this.subs];
    void Promise.resolve().then(() => subs.forEach((f) => f(changed)));
  }
  subscribe(fn: (c: string[]) => void) {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  }
}

function localUid() {
  // cada aba é um "aparelho"
  let id = sessionStorage.getItem('truco-online-uid');
  if (!id) {
    id = `local-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem('truco-online-uid', id);
  }
  return id;
}

// ---------------------------------------------------------------- Firebase

const env = import.meta.env as Record<string, string | undefined>;
/** Há conta logada neste aparelho? (lê a sessão salva, sem importar a camada da conta) */
function hasAccountSession(): boolean {
  try {
    return !!(localStorage.getItem('truco-offline:conta') || sessionStorage.getItem('truco-offline:conta'));
  } catch {
    return false;
  }
}

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: env.VITE_FIREBASE_DATABASE_URL,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const localMode = () => import.meta.env.DEV && typeof location !== 'undefined' && location.search.includes('online=local');
/** O online está ligado neste site (Firebase configurado ou modo local de desenvolvimento). */
export const onlineConfigured = () => localMode() || (!!firebaseConfig.apiKey && !!firebaseConfig.databaseURL);

let current: Promise<OnlineDb> | null = null;

/** Conecta (login anônimo do Firebase por baixo; o jogador não vê). */
export function connectOnline(): Promise<OnlineDb> {
  if (current) return current;
  current = (localMode() ? Promise.resolve<OnlineDb>(new TreeDb(new LocalStore(), localUid())) : firebaseDb()).catch((e) => {
    current = null;
    throw e;
  });
  return current;
}

async function firebaseDb(): Promise<OnlineDb> {
  const [{ initializeApp, getApps }, auth, d] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/database')]);
  // pedido 152: só o app padrão. Antes pegava o primeiro app aberto, que podia ser o da conta ("social"),
  // e o login anônimo das salas substituía o login da conta neste aparelho (amigos e duelos sumiam).
  const app = getApps().find((x) => x.name === '[DEFAULT]') ?? initializeApp(firebaseConfig);
  const a = auth.getAuth(app);
  if (typeof a.authStateReady === 'function') await a.authStateReady();
  const cred = a.currentUser ? { user: a.currentUser } : await auth.signInAnonymously(a);
  const db = d.getDatabase(app);
  // pedido 169: aparelho sem conta que jogou online entra na contagem de anônimos (só uid e horários)
  if (cred.user.isAnonymous && !hasAccountSession())
    void import('../social/devStats').then(({ markAnon }) =>
      markAnon({ uid: cred.user.uid, get: async (p) => (await d.get(d.ref(db, p))).val(), update: (p, v) => d.update(d.ref(db, p), v) }),
    );
  const r = (p: string) => d.ref(db, p);
  const unsubs = new Set<() => void>();
  return {
    uid: cred.user.uid,
    get: async (p) => (await d.get(r(p))).val(),
    set: (p, v) => d.set(r(p), v),
    update: (p, v) => d.update(r(p), v),
    remove: (p) => d.remove(r(p)),
    push: async (p, v) => {
      await d.push(r(p), v);
    },
    on: (p, cb) => {
      const un = d.onValue(r(p), (s) => cb(s.val()));
      unsubs.add(un);
      return () => {
        un();
        unsubs.delete(un);
      };
    },
    onChildAdded: (p, cb) => {
      const un = d.onChildAdded(r(p), (s) => cb(s.key ?? '', s.val()));
      unsubs.add(un);
      return () => {
        un();
        unsubs.delete(un);
      };
    },
    onDisconnect: (p, v) => (v === null ? d.onDisconnect(r(p)).remove() : d.onDisconnect(r(p)).set(v)),
    claim: async (p, fn) => {
      const res = await d.runTransaction(r(p), (cur) => {
        const n = fn(cur);
        return n === undefined ? undefined : n;
      });
      return res.committed;
    },
    close: () => {
      for (const u of unsubs) u();
      unsubs.clear();
    },
  };
}
