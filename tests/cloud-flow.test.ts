/** Pedido 80: contas no Firebase (memória), migração das contas antigas e travas globais. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemorySocial, type SocialDb } from '../src/social/socialDb';
import { defaultSave, type SaveData } from '../src/state/store';

class Mem {
  m = new Map<string, string>();
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { this.m.set(k, v); }
  removeItem(k: string) { this.m.delete(k); }
  clear() { this.m.clear(); }
}
vi.stubGlobal('localStorage', new Mem());
vi.stubGlobal('sessionStorage', new Mem());

const hub = new MemorySocial();
// regra das travas: escreve uma vez só (como no database.rules.json)
hub.guard = (_uid, w, tree) => {
  for (const p of Object.keys(w)) if (p.startsWith('codeClaims/') && (tree.codeClaims as Record<string, unknown> | undefined)?.[p.split('/')[1]]) return 'já existe';
  return null;
};
const accounts = new Map<string, { pass: string; uid: string }>();
let current: SocialDb | null = null;
let n = 0;
const fail = () => Object.assign(new Error('auth'), { code: 'auth/invalid-credential' });

vi.mock('../src/social/socialDb', async (orig) => ({
  ...(await orig<typeof import('../src/social/socialDb')>()),
  socialConfigured: () => true,
  socialSignIn: async (user: string, pass: string, create: boolean) => {
    const a = accounts.get(user);
    if (a) {
      if (a.pass !== pass) throw fail();
      return (current = hub.client(a.uid));
    }
    if (!create) throw fail();
    const uid = `uid${++n}`;
    accounts.set(user, { pass, uid });
    return (current = hub.client(uid));
  },
  socialDeleteMe: async () => {
    for (const [k, v] of accounts) if (v.uid === current?.uid) accounts.delete(k);
    current = null;
  },
  socialSignOut: async () => {
    current = null;
  },
  connectSocial: async () => current,
}));

const cloud = await import('../src/state/cloud');

const withCoins = (coins: number, owned: string[] = []): SaveData => {
  const s = defaultSave();
  s.profile = { name: 'Jogador', avatar: 'av01', createdAt: '2026-01-01' };
  s.coins = coins;
  s.owned = [...s.owned, ...owned];
  return s;
};

async function seedLegacy(user: string, pass: string, save: SaveData) {
  const salt = 'abc123';
  const h = await cloud.hashPassword(pass, salt, 1000);
  await hub.client('migrador').update({
    [`legacySalt/${user}`]: { salt, iter: 1000 },
    [`legacy/${await cloud.legacyId(user, h)}`]: { u: user, data: JSON.stringify(save) },
  });
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  current = null;
});

describe('contas no Firebase', () => {
  it('conta antiga: senha certa traz o progresso antigo e nunca fica o menor', async () => {
    await seedLegacy('souza', 'segredo', withCoins(900, ['avatar:primeira-dama']));
    const s = await cloud.login('souza', 'segredo', withCoins(50, ['back:x']), true);
    expect(s.coins).toBe(900);
    expect(s.owned).toContain('avatar:primeira-dama');
    expect(s.owned).toContain('back:x');
    // depois de migrar, o progresso antigo sai do banco
    expect(hub.read('legacySalt/souza')).toBeNull();
    expect(Object.keys((hub.read('legacy') as object | null) ?? {}).length).toBe(0);
    // outro aparelho: lê o save novo da nuvem
    localStorage.clear();
    const s2 = await cloud.login('souza', 'segredo', withCoins(10), true);
    expect(s2.coins).toBe(900);
  });

  it('conta antiga: senha errada não entra e não deixa conta criada', async () => {
    await seedLegacy('camara', 'certa', withCoins(300));
    await expect(cloud.login('camara', 'errada', withCoins(0), true)).rejects.toThrow('incorretos');
    expect(accounts.has('camara')).toBe(false);
    expect((await cloud.login('camara', 'certa', withCoins(0), true)).coins).toBe(300);
  });

  it('usuário que não existe não entra; usuário antigo não pode ser criado de novo', async () => {
    await expect(cloud.login('ninguem', 'x1234', withCoins(0), true)).rejects.toThrow('incorretos');
    expect(accounts.has('ninguem')).toBe(false);
    await seedLegacy('nineiva', 'dela', withCoins(5));
    await expect(cloud.createAccount('nineiva', 'outra', withCoins(0), true)).rejects.toThrow('já existe');
    expect(accounts.has('nineiva')).toBe(false);
  });

  it('cria conta, sincroniza e só o dono lê o próprio save', async () => {
    const s = await cloud.createAccount('novato', 'abcd', withCoins(20), true);
    expect(s.coins).toBe(20);
    const mine = { ...s, coins: 45 };
    expect((await cloud.sync(mine)).coins).toBe(45);
    const uid = accounts.get('novato')!.uid;
    expect(JSON.parse((hub.read(`saves/${uid}`) as { data: string }).data).coins).toBe(45);
  });

  it('pedido 231: gravação rejeitada pelas regras não perde o progresso local; registra em syncErrors e grava na próxima', async () => {
    const { syncLog } = await import('../src/state/syncLog');
    const s = await cloud.createAccount('rejeitado', 'abcd', withCoins(20), true);
    const uid = accounts.get('rejeitado')!.uid;
    const prev = hub.guard;
    hub.guard = (u, w, tree) => (u === uid && Object.keys(w).some((k) => k.startsWith('saves/')) ? 'PERMISSION_DENIED' : prev!(u, w, tree));
    const mine = { ...s, coins: 777, owned: [...s.owned, 'back:novo'] };
    const frozen = JSON.stringify(mine);
    await expect(cloud.sync(mine)).rejects.toThrow();
    expect(JSON.stringify(mine)).toBe(frozen); // o progresso local não foi mexido
    expect(syncLog().some((e) => e.where === 'save' && /PERMISSION_DENIED/.test(e.msg))).toBe(true);
    expect(JSON.parse((hub.read(`saves/${uid}`) as { data: string }).data).coins).toBe(20); // nuvem ficou como estava
    hub.guard = prev;
    const ok = await cloud.sync(mine); // tenta de novo: agora grava tudo
    expect(ok.coins).toBe(777);
    expect(ok.owned).toContain('back:novo');
    expect(JSON.parse((hub.read(`saves/${uid}`) as { data: string }).data).coins).toBe(777);
  });

  it('trava global migrada continua valendo', async () => {
    await hub.client('migrador').update({ 'codeClaims/h-dama': { by: 'nineiva', at: 1 } });
    await cloud.createAccount('outro', 'abcd', withCoins(0), true);
    expect(await cloud.claimGlobalCode('h-dama', 'outro')).toBe('taken');
    expect(await cloud.claimGlobalCode('h-novo', 'outro')).toBe('ok');
    expect(await cloud.claimGlobalCode('h-novo', 'outro')).toBe('ok');
  });

  it('pedido 111.4: login fica salvo (mesmo sem "manter") e não cai quando o Firebase ainda não restaurou', async () => {
    await cloud.createAccount('fixo', 'abcd', withCoins(5), false);
    expect(localStorage.getItem('truco-offline:session') ?? JSON.stringify(cloud.getSession())).toContain('fixo');
    sessionStorage.clear();
    expect(cloud.getSession()?.username).toBe('fixo');
    const saved = current;
    current = null; // app reabriu e o Firebase ainda não devolveu a conta / sem rede
    await expect(cloud.sync(withCoins(5))).rejects.toThrow('Sem conexão');
    expect(cloud.getSession()?.username).toBe('fixo');
    current = saved;
  });
});

