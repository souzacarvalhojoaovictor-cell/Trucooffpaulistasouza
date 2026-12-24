/**
 * Pedido 74: banco dos pedidos de amizade e do ranking global (Firebase Realtime Database).
 * Fica separado das salas do online: aqui o login é por conta (e-mail/senha derivados do usuário
 * do jogo), para o mesmo jogador ter o MESMO uid em todos os aparelhos.
 * Sem Firebase configurado nada disso liga e o jogo segue como antes.
 */
import { firebaseConfig } from '../online/db';

/** Marcador de "hora do servidor" (as regras conferem com `now`). */
export const SERVER_TS = { '.sv': 'timestamp' } as const;

export interface SocialDb {
  readonly uid: string;
  get(path: string): Promise<unknown>;
  /** Grava vários caminhos (a partir da raiz) de uma vez — tudo ou nada. */
  update(v: Record<string, unknown>): Promise<void>;
  /** Filhos de `path` com os `n` maiores valores de `child`. */
  top(path: string, child: string, n: number): Promise<Record<string, unknown>>;
  /** Ouve um caminho (valor atual e cada mudança). */
  on(path: string, cb: (v: unknown) => void): () => void;
  /** Soma `delta` num contador (transação). */
  add(path: string, delta: number): Promise<void>;
}

export const socialConfigured = () => !!firebaseConfig.apiKey && !!firebaseConfig.databaseURL;

// ---------------------------------------------------------------- memória (testes)
type Tree = Record<string, unknown>;
const parts = (p: string) => p.split('/').filter(Boolean);

export class MemorySocial {
  tree: Tree = {};
  private subs = new Set<() => void>();
  clock = 1_700_000_000_000;
  /** Validação opcional de cada escrita (os testes simulam as regras). */
  guard?: (uid: string, writes: Record<string, unknown>, tree: Tree) => string | null;
  read(path: string): unknown {
    let cur: unknown = this.tree;
    for (const k of parts(path)) {
      if (!cur || typeof cur !== 'object') return null;
      cur = (cur as Tree)[k];
    }
    return cur === undefined ? null : JSON.parse(JSON.stringify(cur));
  }
  private set(path: string, v: unknown) {
    const ks = parts(path);
    let cur = this.tree;
    for (let i = 0; i < ks.length - 1; i++) {
      if (!cur[ks[i]] || typeof cur[ks[i]] !== 'object') cur[ks[i]] = {};
      cur = cur[ks[i]] as Tree;
    }
    const last = ks[ks.length - 1];
    if (v === null || v === undefined) delete cur[last];
    else cur[last] = this.resolve(v);
    // limpa nós vazios
    for (let n = ks.length - 1; n > 0; n--) {
      const parent = this.nodeAt(ks.slice(0, n - 1));
      const k = ks[n - 1];
      if (parent && parent[k] && typeof parent[k] === 'object' && Object.keys(parent[k] as Tree).length === 0) delete parent[k];
    }
  }
  private nodeAt(ks: string[]): Tree | null {
    let cur: unknown = this.tree;
    for (const k of ks) {
      if (!cur || typeof cur !== 'object') return null;
      cur = (cur as Tree)[k];
    }
    return (cur as Tree) ?? null;
  }
  private resolve(v: unknown): unknown {
    if (v && typeof v === 'object') {
      if ((v as Tree)['.sv'] === 'timestamp') return this.clock;
      return Object.fromEntries(Object.entries(v as Tree).map(([k, x]) => [k, this.resolve(x)]));
    }
    return v;
  }
  client(uid: string): SocialDb {
    return {
      uid,
      get: async (p) => this.read(p),
      update: async (w) => {
        const err = this.guard?.(uid, w, this.tree);
        if (err) throw new Error(`PERMISSION_DENIED: ${err}`);
        for (const [p, v] of Object.entries(w)) this.set(p, v);
        this.subs.forEach((f) => f());
      },
      top: async (p, child, n) => {
        const all = (this.read(p) as Tree | null) ?? {};
        const keys = Object.keys(all).sort((a, b) => Number((all[a] as Tree)[child] ?? 0) - Number((all[b] as Tree)[child] ?? 0)).slice(-n);
        return Object.fromEntries(keys.map((k) => [k, all[k]]));
      },
      on: (p, cb) => {
        const f = () => cb(this.read(p));
        f();
        this.subs.add(f);
        return () => this.subs.delete(f);
      },
      add: async (p, d) => {
        const cur = Number(this.read(p) ?? 0);
        this.set(p, cur + d > 0 ? cur + d : null);
        this.subs.forEach((f) => f());
      },
    };
  }
}

// ---------------------------------------------------------------- Firebase

/** E-mail técnico da conta no Firebase (o jogador não vê). */
export const socialEmail = (username: string) => `${username.trim().toLowerCase()}@jogadores.truco-paulista.app`;

/** Senha do Firebase derivada da senha do jogo (a senha de verdade nunca sai do aparelho). */
export async function socialKey(username: string, password: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(`truco-social:${username.trim().toLowerCase()}`), iterations: 60000, hash: 'SHA-256' }, key, 256);
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function fb() {
  const [{ initializeApp, getApps }, auth, d] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/database')]);
  const app = getApps().find((a) => a.name === 'social') ?? initializeApp(firebaseConfig, 'social');
  // pedido 111.4: login salvo no aparelho (IndexedDB, com localStorage de reserva), nunca só da sessão
  if (!authInst) {
    try {
      // pedido 153: localStorage primeiro (no app da tela de início do iPhone o IndexedDB às vezes não abre a tempo e o login "sumia")
      authInst = auth.initializeAuth(app, { persistence: [auth.browserLocalPersistence, auth.indexedDBLocalPersistence] });
    } catch {
      authInst = auth.getAuth(app);
    }
  }
  return { auth, d, app, a: authInst };
}
let authInst: import('firebase/auth').Auth | null = null;

let current: Promise<SocialDb | null> | null = null;

/** Pedido 153: chave derivada (nunca a senha) guardada só neste aparelho para reentrar sozinho se o Firebase perder o login. Sair apaga. */
const KEY_LS = 'truco:social-key';
function saveKey(username: string, key: string) {
  try {
    localStorage.setItem(KEY_LS, JSON.stringify({ u: username.trim().toLowerCase(), k: key }));
  } catch {
    /* ignore */
  }
}
function clearKey() {
  try {
    localStorage.removeItem(KEY_LS);
  } catch {
    /* ignore */
  }
}
function storedKey(): { u: string; k: string } | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY_LS) ?? 'null') as { u?: string; k?: string } | null;
    return v?.u && v.k ? { u: v.u, k: v.k } : null;
  } catch {
    return null;
  }
}

/** Entra (ou cria) a conta social. `create` só depois de conferir a senha na conta do jogo. */
export async function socialSignIn(username: string, password: string, create: boolean): Promise<SocialDb> {
  const { auth, a } = await fb();
  const email = socialEmail(username);
  const pass = await socialKey(username, password);
  try {
    await auth.signInWithEmailAndPassword(a, email, pass);
  } catch (e) {
    const code = (e as { code?: string }).code ?? '';
    if (!create || !/user-not-found|invalid-credential|invalid-login/.test(code)) throw e;
    await auth.createUserWithEmailAndPassword(a, email, pass);
  }
  saveKey(username, pass);
  current = null;
  const db = await connectSocial();
  if (!db) throw new Error('sem conexão');
  return db;
}

/** Apaga a conta do Firebase que acabou de ser criada (login de conta antiga com senha errada). */
export async function socialDeleteMe() {
  const { a } = await fb();
  await a.currentUser?.delete();
  clearKey();
  current = null;
}

export async function socialSignOut() {
  if (!socialConfigured()) return;
  const { auth, a } = await fb();
  clearKey();
  await auth.signOut(a);
  current = null;
}

/** Conexão com a conta social já entrada neste aparelho (null = ainda não ativou). */
/** Pedido 198: o último connectSocial voltou null porque o Firebase perdeu o login (não por falta de rede). */
let noUser = false;
export const socialLoginLost = () => noUser;

export function connectSocial(): Promise<SocialDb | null> {
  if (!socialConfigured()) return Promise.resolve(null);
  if (current) return current;
  current = (async () => {
    const { auth, d, app, a } = await fb();
    // pedido 111.4: espera o Firebase restaurar o login salvo antes de decidir (no iOS o app reabre do zero)
    if (typeof a.authStateReady === 'function') await a.authStateReady();
    let user = a.currentUser ?? (await new Promise<import('firebase/auth').User | null>((ok) => {
      const un = auth.onAuthStateChanged(a, (u) => {
        un();
        ok(u);
      });
    }));
    // pedido 153: login perdido neste aparelho → reentra com a chave guardada (sem pedir a senha de novo)
    const sk = !user || user.isAnonymous ? storedKey() : null;
    if (sk) {
      try {
        user = (await auth.signInWithEmailAndPassword(a, socialEmail(sk.u), sk.k)).user;
      } catch (e) {
        if (/invalid-credential|wrong-password|user-not-found|user-disabled/.test((e as { code?: string }).code ?? '')) clearKey();
      }
    }
    noUser = !user || user.isAnonymous;
    if (!user || user.isAnonymous) {
      current = null; // não guarda o "sem conta": tenta de novo na próxima vez
      return null;
    }
    const db = d.getDatabase(app);
    const r = (p: string) => d.ref(db, p);
    return {
      uid: user.uid,
      get: async (p) => (await d.get(r(p))).val(),
      update: (v) => d.update(d.ref(db), v),
      top: async (p, child, n) => ((await d.get(d.query(r(p), d.orderByChild(child), d.limitToLast(n)))).val() as Record<string, unknown>) ?? {},
      on: (p, cb) => d.onValue(r(p), (s) => cb(s.val())),
      add: async (p, delta) => {
        await d.runTransaction(r(p), (cur) => {
          const v = Number(cur ?? 0) + delta;
          return v > 0 ? v : null;
        });
      },
    } satisfies SocialDb;
  })().catch(() => {
    current = null;
    return null;
  });
  return current;
}
