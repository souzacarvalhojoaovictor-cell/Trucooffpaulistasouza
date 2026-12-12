import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSave } from '../src/state/store';

/** GitHub falso em memória (API de conteúdo). */
function fakeGitHub() {
  const files = new Map<string, { content: string; sha: string }>();
  let n = 0;
  return {
    files,
    fetch: vi.fn(async (url: string, init?: RequestInit) => {
      const path = decodeURIComponent(new URL(url).pathname.split('/contents/')[1]);
      if (!init || !init.method || init.method === 'GET') {
        const f = files.get(path);
        return f ? new Response(JSON.stringify(f), { status: 200 }) : new Response('{}', { status: 404 });
      }
      const body = JSON.parse(String(init.body));
      const cur = files.get(path);
      if (cur && body.sha !== cur.sha) return new Response('{}', { status: 409 });
      const f = { content: body.content, sha: `s${++n}` };
      files.set(path, f);
      return new Response(JSON.stringify({ content: { sha: f.sha } }), { status: 200 });
    }),
  };
}

class Mem {
  m = new Map<string, string>();
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { this.m.set(k, v); }
  removeItem(k: string) { this.m.delete(k); }
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('conta com usuário e senha', () => {
  it('cria conta com o progresso local, entra em outro aparelho e sincroniza', async () => {
    vi.stubEnv('VITE_SAVES_REPO', 'dono/truco-saves');
    vi.stubEnv('VITE_SAVES_TOKEN', 'x');
    const gh = fakeGitHub();
    vi.stubGlobal('fetch', gh.fetch);
    vi.stubGlobal('localStorage', new Mem());
    vi.stubGlobal('sessionStorage', new Mem());
    const cloud = await import('../src/state/cloud');
    const mine = { ...defaultSave(), profile: { name: 'Ana', avatar: 'av01', createdAt: '' }, coins: 900, owned: [...defaultSave().owned, 'back:viking'] };
    await cloud.createAccount('Ana_1', 'senha123', mine, true);
    const stored = JSON.parse(Buffer.from(gh.files.get('users/ana_1.json')!.content, 'base64').toString());
    expect(stored.save.coins).toBe(900);
    expect(JSON.stringify(stored)).not.toContain('senha123');
    await expect(cloud.createAccount('ana_1', 'x1234', mine, true)).rejects.toThrow('já existe');
    // outro aparelho (sem jogo local)
    cloud.logout();
    await expect(cloud.login('ana_1', 'errada', defaultSave(), true)).rejects.toThrow('incorretos');
    const there = await cloud.login('ANA_1', 'senha123', defaultSave(), false);
    expect(there.coins).toBe(900);
    expect(there.owned).toContain('back:viking');
    // joga offline e sincroniza: soma o ganho
    const after = await cloud.sync({ ...there, coins: there.coins + 50 });
    expect(after.coins).toBe(950);
  });
});
