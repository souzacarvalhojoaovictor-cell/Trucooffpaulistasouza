import { describe, expect, it } from 'vitest';
import { BACKUP_KEY, CORRUPT_KEY, LocalSaveRepository, PRE_MIGRATION_KEY, SAVE_KEY } from '../src/state/repository';
import { defaultSave, SCHEMA_VERSION } from '../src/state/store';

class Mem implements Storage {
  m = new Map<string, string>();
  get length() { return this.m.size; }
  clear() { this.m.clear(); }
  getItem(k: string) { return this.m.get(k) ?? null; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string) { this.m.delete(k); }
  setItem(k: string, v: string) { this.m.set(k, v); }
}
const player = () => ({ ...defaultSave(), profile: { name: 'Ana', avatar: 'av01', createdAt: '2026-01-01' }, coins: 777, owned: [...defaultSave().owned, 'back:viking'] });

describe('save nunca se perde', () => {
  it('save antigo é migrado sem perder moedas e itens, com cópia antes de migrar', () => {
    const st = new Mem();
    const old = { version: 1, profile: { name: 'Ana', avatar: 'av40', createdAt: '' }, coins: 1234, owned: ['back:viking', 'frame:ouro'], settings: { turnTimer: 99, botSpeed: 2 } };
    st.setItem(SAVE_KEY, JSON.stringify(old));
    const s = new LocalSaveRepository(st).load();
    expect(s.version).toBe(SCHEMA_VERSION);
    expect(s.coins).toBe(1234);
    expect(s.profile?.name).toBe('Ana');
    expect(s.owned).toEqual(expect.arrayContaining(['back:viking', 'frame:ouro']));
    expect(JSON.parse(st.getItem(PRE_MIGRATION_KEY(1))!)).toEqual(old);
    // o principal já foi regravado no formato novo
    expect(JSON.parse(st.getItem(SAVE_KEY)!).version).toBe(SCHEMA_VERSION);
  });

  it('nunca sobrescreve um save com perfil por um save vazio', () => {
    const st = new Mem();
    const repo = new LocalSaveRepository(st);
    repo.save(player());
    repo.save(defaultSave());
    expect(JSON.parse(st.getItem(SAVE_KEY)!).coins).toBe(777);
  });

  it('save principal corrompido: recupera da cópia de segurança e guarda o corrompido', () => {
    const st = new Mem();
    const repo = new LocalSaveRepository(st);
    repo.save(player());
    repo.save({ ...player(), coins: 800 });
    st.setItem(SAVE_KEY, '{quebrado');
    const s = new LocalSaveRepository(st).load();
    expect(s.coins).toBe(777);
    expect(st.getItem(CORRUPT_KEY)).toBe('{quebrado');
  });

  it('resetar apaga o principal mas mantém a cópia de segurança', () => {
    const st = new Mem();
    const repo = new LocalSaveRepository(st);
    repo.save(player());
    const fresh = repo.reset();
    expect(fresh.profile).toBeNull();
    expect(st.getItem(SAVE_KEY)).toBeNull();
    expect(JSON.parse(st.getItem(BACKUP_KEY)!).coins).toBe(777);
    repo.save({ ...defaultSave(), profile: { name: 'Bia', avatar: 'av02', createdAt: '' } });
    expect(JSON.parse(st.getItem(SAVE_KEY)!).profile.name).toBe('Bia');
  });

  it('versão futura ou campos desconhecidos não apagam nada', () => {
    const st = new Mem();
    st.setItem(SAVE_KEY, JSON.stringify({ ...player(), version: SCHEMA_VERSION + 3, campoNovo: { x: 1 } }));
    const s = new LocalSaveRepository(st).load();
    expect(s.coins).toBe(777);
  });
});

describe('avatar inicial (v5)', async () => {
  const { migrate } = await import('../src/state/store');
  const { FREE_AVATARS, ownedAvatars } = await import('../src/state/catalog');
  it('quem já jogava mantém todos os avatares padrão', () => {
    const s = migrate({ version: 4, profile: { name: 'Ana', avatar: FREE_AVATARS[2], createdAt: '' }, owned: [] });
    for (const a of FREE_AVATARS) expect(s.owned).toContain(`avatar:${a}`);
  });
  it('jogador novo só tem o avatar que escolheu', () => {
    const s = migrate({ version: 5, profile: { name: 'Bia', avatar: FREE_AVATARS[1], createdAt: '' }, owned: [] });
    expect(ownedAvatars(s.owned)).toEqual([FREE_AVATARS[1]]);
  });
});
