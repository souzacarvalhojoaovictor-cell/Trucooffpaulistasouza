/**
 * Pedido 227 — avatar v2 no save (só roda com o interruptor ligado para a conta).
 *
 * O save antigo NÃO muda: `owned` continua com os `avatar:*` e `profile.avatar` continua sendo um avatar antigo
 * (versões antigas do jogo e outros jogadores seguem lendo normalmente). O sistema novo fica num campo à parte:
 *   av2 = { chars, items, conv, eq, notice }   e   legacyAvatars = cópia do que existia antes (gravada uma vez só).
 * Volta (rollback): `restoreLegacyAvatars` tira o `av2` e devolve o avatar em uso; nada que foi ganho se perde.
 */
import type { SaveData } from '../../state/store';
import { BOT_CONV, CONV, charById, v2ItemById } from './catalog';
import { SLOTS, type Look, type Slot } from './compose';
import { av2Enabled } from './flag';

export interface Av2Save {
  v: 1;
  /** personagens que a conta tem */
  chars: string[];
  /** itens que a conta tem (cada um uma vez só) */
  items: string[];
  /** avatares antigos já convertidos (idempotência: cada um vira personagem + itens uma vez) */
  conv: string[];
  /** visual em uso */
  eq: Look;
  /** aviso "Mudanças": 1 = mostrar na próxima entrada, 0 = já visto / não se aplica */
  notice: 0 | 1;
  at: string;
}
export interface LegacyAvatars {
  schema: number;
  takenAt: string;
  profileAvatar: string;
  owned: string[];
  equipped: SaveData['equipped'];
}

const uniq = (a: string[]) => Array.from(new Set(a));
export const legacyOwned = (s: SaveData) => s.owned.filter((o) => o.startsWith('avatar:')).map((o) => o.slice(7));

/** Visual equivalente a um avatar antigo (personagem + itens da tabela de conversão). */
export function lookFromLegacy(id: string): Look | null {
  // pedido 260: chefões/evento (só bots) também viram personagem + itens
  const c = CONV[id] ?? BOT_CONV[id];
  if (!c) return charById(id) ? { char: id } : null;
  const look: Look = { char: c.char };
  for (const it of c.items) {
    const d = v2ItemById(it);
    if (d && !look[d.slot]) look[d.slot] = it;
  }
  return look;
}

/** Converte os avatares antigos que ainda não viraram personagem + itens (novos ganhos entram aqui também). */
export function syncAv2(s: SaveData): SaveData {
  const a = s.av2;
  if (!a) return s;
  const todo = legacyOwned(s).filter((x) => !a.conv.includes(x) && CONV[x]);
  // pedido 252: item novo num conjunto já convertido (ex.: caneta do Fundador) chega para quem já tem; nunca tira nada
  const extra = a.conv.flatMap((x) => CONV[x]?.items ?? []).filter((i) => !a.items.includes(i));
  if (!todo.length && !extra.length) return s;
  const chars = [...a.chars];
  const items = [...a.items, ...extra];
  for (const x of todo) {
    chars.push(CONV[x].char);
    items.push(...CONV[x].items);
  }
  return { ...s, av2: { ...a, chars: uniq(chars), items: uniq(items), conv: uniq([...a.conv, ...todo]) } };
}

/** Jogou no sistema antigo? (para o aviso "Mudanças": conta nova não vê) */
function playedBefore(s: SaveData): boolean {
  const games = Object.values(s.stats ?? {}).reduce((n, m) => n + (Number(m?.games) || 0), 0);
  return games > 0 || Object.keys(s.journey ?? {}).length > 0 || legacyOwned(s).length > 1;
}

/** Migração (ida). Idempotente: se o `av2` já existe, só converte o que faltar. */
export function migrateAv2(s: SaveData, now = new Date()): SaveData {
  if (!s.profile) return s;
  if (s.av2) return followLegacyEquip(syncAv2(s));
  const legacy: LegacyAvatars = s.legacyAvatars ?? {
    schema: s.version,
    takenAt: now.toISOString(),
    profileAvatar: s.profile.avatar,
    owned: s.owned.filter((o) => o.startsWith('avatar:')),
    equipped: { ...s.equipped },
  };
  const base: SaveData = {
    ...s,
    legacyAvatars: legacy,
    av2: { v: 1, chars: [], items: [], conv: [], eq: { char: s.profile.avatar }, notice: playedBefore(s) ? 1 : 0, at: now.toISOString() },
  };
  const synced = syncAv2(base);
  const eq = lookFromLegacy(s.profile.avatar) ?? { char: synced.av2!.chars[0] ?? s.profile.avatar };
  return { ...synced, av2: { ...synced.av2!, eq } };
}

/** Volta (rollback): devolve o avatar em uso e os avatares antigos; mantém todo o resto (nada é perdido). */
export function restoreLegacyAvatars(s: SaveData): SaveData {
  const l = s.legacyAvatars;
  const out: SaveData = { ...s };
  delete out.av2;
  if (!l) return out;
  out.owned = uniq([...s.owned, ...l.owned]);
  if (out.profile && out.owned.includes(`avatar:${l.profileAvatar}`)) out.profile = { ...out.profile, avatar: l.profileAvatar };
  return out;
}

/** Item ou personagem que a conta tem? */
export const hasChar = (s: SaveData, id: string) => !!s.av2?.chars.includes(id);
export const hasItem = (s: SaveData, id: string) => !!s.av2?.items.includes(id);

/** Troca o visual. Só aceita personagem/itens da conta, cada item no encaixe certo. */
export function setLook(s: SaveData, look: Look): SaveData {
  if (!s.av2 || !hasChar(s, look.char)) return s;
  const eq: Look = { char: look.char };
  for (const slot of SLOTS) {
    const id = look[slot];
    if (id && hasItem(s, id) && v2ItemById(id)?.slot === slot) eq[slot] = id;
  }
  // o perfil público continua com um avatar antigo (o do personagem): versões antigas seguem lendo
  const profile = s.profile && s.owned.includes(`avatar:${look.char}`) ? { ...s.profile, avatar: look.char } : s.profile;
  return { ...s, profile, av2: { ...s.av2, eq } };
}

export function equipItem(s: SaveData, slot: Slot, id: string | null): SaveData {
  if (!s.av2) return s;
  return setLook(s, { ...s.av2.eq, [slot]: id });
}

/** Texto do visual para o componente Avatar e para os outros jogadores: "v2:personagem.cabeça.rosto.roupa". */
export function encodeLook(l: Look): string {
  return `v2:${l.char}.${l.head ?? ''}.${l.face ?? ''}.${l.outfit ?? ''}`;
}
export function decodeLook(id: string): Look | null {
  if (!id.startsWith('v2:')) return null;
  const [char, head, face, outfit] = id.slice(3).split('.');
  if (!charById(char)) return null;
  const ok = (x: string | undefined, slot: Slot) => (x && v2ItemById(x)?.slot === slot ? x : null);
  return { char, head: ok(head, 'head'), face: ok(face, 'face'), outfit: ok(outfit, 'outfit') };
}

/** Junção na nuvem: a cópia `legacyAvatars` que vale é a mais antiga. */
export function mergeLegacy(a?: LegacyAvatars, b?: LegacyAvatars): LegacyAvatars | undefined {
  if (!a || !b) return a ?? b;
  return a.takenAt <= b.takenAt ? a : b;
}

/** Avatar do próprio jogador nas telas: o visual novo quando ligado, senão o avatar antigo. */
export function myAvatarId(s: SaveData): string {
  return av2Enabled() && s.av2 ? encodeLook(s.av2.eq) : (s.profile?.avatar ?? 'av01');
}
/** Visual novo para mandar aos outros (campo extra; versões antigas ignoram e usam o `avatar` antigo). */
export function av2Public(s: SaveData): string | undefined {
  return av2Enabled() && s.av2 ? encodeLook(s.av2.eq) : undefined;
}

/** Avatar antigo escolhido por outro caminho (Coleção, kit, presente): o visual novo passa a ser o equivalente dele. */
export function followLegacyEquip(s: SaveData): SaveData {
  const a = s.av2;
  const cur = s.profile?.avatar;
  if (!a || !cur || cur === a.eq.char || !a.chars.includes(cur)) return s;
  const l = lookFromLegacy(cur);
  return l ? setLook(s, l) : s;
}
