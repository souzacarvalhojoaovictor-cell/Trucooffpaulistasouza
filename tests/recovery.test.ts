// @vitest-environment node
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sem tipos
import { run, codeHash as srvHash } from '../scripts/recovery/run.mjs';
import { codeHash, issueCode, linkFromHash, newCode, normCode, sealFor } from '../src/state/recovery';

function memDb(init: Record<string, unknown> = {}) {
  const root: Record<string, unknown> = JSON.parse(JSON.stringify(init));
  const parts = (p: string) => p.split('/').filter(Boolean);
  const get = (p: string) => parts(p).reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), root) ?? null;
  const put = (p: string, v: unknown) => {
    const ks = parts(p);
    let o = root as Record<string, unknown>;
    for (const k of ks.slice(0, -1)) o = (o[k] ??= {}) as Record<string, unknown>;
    if (v === null) delete o[ks[ks.length - 1]];
    else o[ks[ks.length - 1]] = JSON.parse(JSON.stringify(v));
  };
  return {
    root,
    get: async (p = '') => get(p),
    put: async (p: string, v: unknown) => put(p, v),
    patch: async (p: string, v: Record<string, unknown>) => {
      for (const [k, x] of Object.entries(v)) put(`${p}/${k}`, x);
    },
  };
}
const KEY = 'a'.repeat(64);
const PASS = 'senha-do-backup-123';

async function setup() {
  const db = memDb({ names: { joao: 'U1', souza: 'S1' } });
  const changed: [string, string][] = [];
  const mails: [string, string][] = [];
  const env = { db, setPassword: async (u: string, k: string) => void changed.push([u, k]), mail: async (to: string, _s: string, t: string) => void mails.push([to, t]), site: 'https://x/', pass: PASS };
  await run(env); // cria a chave
  return { db, env, changed, mails, pub: (db.root.config as { recovery: { pub: string } }).recovery.pub };
}
const req = (db: ReturnType<typeof memDb>, id: string, v: Record<string, unknown>) => db.put(`resetRequests/${id}`, { at: Date.now(), by: 'anon', ...v });
const st = (db: ReturnType<typeof memDb>, id: string) => ((db.root.resetRequests as Record<string, { st?: string }>)[id] ?? {}).st;

describe('recuperação de conta (pedido 171)', () => {
  it('código: formato, normalização e hash igual no jogo e no servidor', async () => {
    const c = newCode();
    expect(c).toMatch(/^[0-9A-Z]{4}(-[0-9A-Z]{4}){3}$/);
    expect(normCode(c.toLowerCase().replace(/-/g, ' '))).toBe(normCode(c));
    expect(await codeHash('U1', c)).toBe(srvHash('U1', c));
  });

  it('troca a senha com o código certo; o código deixa de valer; chave privada fica criptografada', async () => {
    const { db, env, changed, pub } = await setup();
    expect(JSON.stringify(db.root)).not.toContain('PRIVATE KEY');
    const code = await issueCode({ uid: 'U1', update: async (v) => { for (const [p, x] of Object.entries(v)) await db.put(p, x); } });
    await req(db, 'r1', { t: 'code', user: 'joao', enc: await sealFor(pub, { code, key: KEY }) });
    await run(env);
    expect(st(db, 'r1')).toBe('ok');
    expect(changed).toEqual([['U1', KEY]]);
    expect(await db.get('recovery/U1/used')).toBeTruthy();
    expect(await db.get('recovery/U1/h')).toBeNull();
    expect(await db.get('resetRequests/r1/enc')).toBeNull();
    // o mesmo código de novo não vale
    await req(db, 'r2', { t: 'code', user: 'joao', enc: await sealFor(pub, { code, key: KEY }) });
    await run(env);
    expect(st(db, 'r2')).toBe('nao');
    expect(changed.length).toBe(1);
  });

  it('limita tentativas erradas por usuário (5 em 24 h)', async () => {
    const { db, env, changed, pub } = await setup();
    const code = await issueCode({ uid: 'U1', update: async (v) => { for (const [p, x] of Object.entries(v)) await db.put(p, x); } });
    for (let i = 0; i < 5; i++) {
      await req(db, `e${i}`, { t: 'code', user: 'joao', enc: await sealFor(pub, { code: 'ERRA-DOOO-0000-0000', key: KEY }) });
      await run(env);
    }
    expect(st(db, 'e4')).toBe('bloqueado');
    await req(db, 'certo', { t: 'code', user: 'joao', enc: await sealFor(pub, { code, key: KEY }) });
    await run(env);
    expect(st(db, 'certo')).toBe('bloqueado');
    expect(changed.length).toBe(0);
  });

  it('ferramenta manual: só a conta souza', async () => {
    const { db, env, changed, pub } = await setup();
    await req(db, 'a1', { t: 'admin', by: 'U1', user: 'joao', enc: await sealFor(pub, { key: KEY }) });
    await req(db, 'a2', { t: 'admin', by: 'S1', user: 'joao', enc: await sealFor(pub, { key: KEY }) });
    await run(env);
    expect(st(db, 'a1')).toBe('negado');
    expect(st(db, 'a2')).toBe('ok');
    expect(changed).toEqual([['U1', KEY]]);
  });

  it('e-mail opcional: confirma, manda link e troca pelo link (uma vez)', async () => {
    const { db, env, changed, mails, pub } = await setup();
    await db.put('emailReq/U1', { email: 'j@exemplo.com', at: 1 });
    await req(db, 'm0', { t: 'email', user: 'joao' });
    await run(env);
    expect(st(db, 'm0')).toBe('enviado'); // sem e-mail confirmado: mesma resposta, nada enviado de troca
    expect(mails.length).toBe(1);
    const conf = linkFromHash(`#${mails[0][1].split('#')[1].split('\n')[0]}`);
    expect(conf?.kind).toBe('confirm');
    await db.put('emailConfirm/c1', { v: (conf as { v: string }).v });
    await run(env);
    expect(await db.get('recoveryEmail/U1/email')).toBe('j@exemplo.com');
    await req(db, 'm1', { t: 'email', user: 'joao' });
    await run(env);
    const link = linkFromHash(`#${mails[1][1].split('#')[1].split('\n')[0]}`) as { kind: 'reset'; user: string; token: string };
    expect(link.kind).toBe('reset');
    expect(link.user).toBe('joao');
    await req(db, 'l1', { t: 'link', user: 'joao', enc: await sealFor(pub, { token: link.token, key: KEY }) });
    await run(env);
    expect(st(db, 'l1')).toBe('ok');
    await req(db, 'l2', { t: 'link', user: 'joao', enc: await sealFor(pub, { token: link.token, key: KEY }) });
    await run(env);
    expect(st(db, 'l2')).toBe('nao');
    expect(changed.length).toBe(1);
  });
});
