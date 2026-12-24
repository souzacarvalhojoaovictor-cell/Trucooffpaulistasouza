/**
 * Pedido 82: Kit Fundador e a fila única de presentes do menu.
 *
 * Kit Fundador: presente automático (sem código nem bilhete) para as contas fundadoras.
 * O souza também recebe o título "Desenvolvedor". Entrega única por conta: o resgate fica no
 * registro de prêmios (rewards), que vai junto com o save para a nuvem — em outro aparelho ou
 * depois de reinstalar, o login traz o registro e o presente não volta. Os itens são um conjunto
 * (owned), então nem um resgate em dois aparelhos ao mesmo tempo duplica nada.
 *
 * Fila de presentes: tudo que a conta tem para resgatar (sistema, amigos, kit) numa lista só,
 * mostrada pela barra "🎁 Presente para resgatar" no menu.
 */
import { noteAcq } from './acq';
import { DEV_TITLE, FUNDADOR_ITEMS, type ShopItem } from './catalog';
import { claimGifts, type Gift } from './presents';
import { claimed, record } from './rewards';
import type { SaveData } from './store';

export const FOUNDERS = ['souza', 'camara', 'nineiva'] as const;
export const DEVELOPER = 'souza';
export const FOUNDER_REWARD = 'presente:sistema:kit-fundador';

/** Itens do Kit Fundador para uma conta (o souza leva também o título Desenvolvedor). */
export function founderItems(user: string): ShopItem[] {
  return user === DEVELOPER ? [...FUNDADOR_ITEMS, DEV_TITLE] : [...FUNDADOR_ITEMS];
}

export const isFounder = (user: string | null | undefined) => !!user && (FOUNDERS as readonly string[]).includes(user);

/** O kit está esperando resgate nesta conta? */
export function founderKitPending(s: SaveData, user: string | null | undefined): boolean {
  if (!isFounder(user) || claimed(s, FOUNDER_REWARD)) return false;
  return founderItems(user!).some((i) => !s.owned.includes(i.id));
}

/** Entrega o kit (idempotente: se já foi, devolve o save como está e nenhum item). */
export function claimFounderKit(s: SaveData, user: string): { save: SaveData; items: ShopItem[] } {
  if (!founderKitPending(s, user)) return { save: s, items: [] };
  const items = founderItems(user);
  const owned = [...s.owned, ...items.map((i) => i.id).filter((id) => !s.owned.includes(id))];
  return { save: record(noteAcq({ ...s, owned }, items.map((i) => i.id).filter((id) => !s.owned.includes(id)), 'presente'), FOUNDER_REWARD, 0), items };
}

// ---------------------------------------------------------------- fila única de presentes
export interface PendingPresent {
  key: string;
  source: 'kit' | 'amigo';
  title: string;
  sub: string;
  gift?: Gift;
}

export function pendingPresents(s: SaveData, me: string | null | undefined, friendGifts: Gift[]): PendingPresent[] {
  const out: PendingPresent[] = [];
  if (me && founderKitPending(s, me)) out.push({ key: FOUNDER_REWARD, source: 'kit', title: 'Kit Fundador', sub: me === DEVELOPER ? 'Kit completo + título Desenvolvedor' : 'Kit completo · edição beta' });
  if (me)
    for (const g of friendGifts)
      if (g.to === me && !claimed(s, `presente:${g.id}`))
        out.push({ key: `presente:${g.id}`, source: 'amigo', title: `Presente de @${g.from}`, sub: g.kind === 'coins' ? `${Math.max(0, Math.floor(g.amount))} moedas` : '1 Baú Comum', gift: g });
  return out;
}

export interface ClaimResult {
  save: SaveData;
  items: ShopItem[];
  coins: number;
  chests: number;
}

/** Resgata UM presente da fila (cada um uma vez só). */
export function claimPresent(s: SaveData, me: string, p: PendingPresent): ClaimResult {
  if (p.source === 'kit') {
    const r = claimFounderKit(s, me);
    return { save: r.save, items: r.items, coins: 0, chests: 0 };
  }
  const r = claimGifts(s, p.gift ? [p.gift] : [], me);
  return { save: r.save, items: [], coins: r.coins, chests: r.chests };
}

/** Hotfix v1.32.1: presentes especiais já resgatados que podem ser revistos (sem entregar nada). */
export interface ReplayPresent {
  key: 'kit' | 'dama';
  title: string;
}
export function replayPresents(s: SaveData, me: string | null | undefined): ReplayPresent[] {
  const out: ReplayPresent[] = [];
  if (isFounder(me) && claimed(s, FOUNDER_REWARD)) out.push({ key: 'kit', title: 'Kit Fundador' });
  if (s.owned.includes('title:primeira-dama')) out.push({ key: 'dama', title: 'Primeira Dama' });
  return out;
}

/** Texto da barra: 1 presente → "Presente para resgatar"; 2 ou mais → "3 presentes". */
export const presentBarLabel = (n: number) => (n <= 1 ? 'Presente para resgatar' : `${n} presentes`);

/**
 * Pedido 94: caixa de presentes (estilo caixa de mensagens). Mostra os pendentes e os já
 * resgatados (esmaecidos com ✓) até serem apagados. Apagar = anotar `caixa:apagado:<chave>`
 * no registro de prêmios, que já vai junto com o save e é unido na sincronização (sem campo novo).
 * Presente não resgatado nunca é apagado. Os especiais (Kit Fundador, Primeira Dama) ficam na
 * seção "Ver de novo" e não são apagáveis.
 */
export interface InboxEntry extends PendingPresent {
  claimed: boolean;
}
const deletedId = (key: string) => `caixa:apagado:${key}`;

export function inboxPresents(s: SaveData, me: string | null | undefined, friendGifts: Gift[]): InboxEntry[] {
  const out: InboxEntry[] = pendingPresents(s, me, friendGifts).map((p) => ({ ...p, claimed: false }));
  if (me)
    for (const g of friendGifts) {
      const key = `presente:${g.id}`;
      if (g.to === me && claimed(s, key) && !claimed(s, deletedId(key)))
        out.push({ key, source: 'amigo', title: `Presente de @${g.from}`, sub: g.kind === 'coins' ? `${Math.max(0, Math.floor(g.amount))} moedas` : '1 Baú Comum', gift: g, claimed: true });
    }
  return out;
}

/** Apaga só os já resgatados (os pendentes são ignorados). */
export function deleteInbox(s: SaveData, entries: InboxEntry[]): SaveData {
  let out = s;
  for (const e of entries) if (e.claimed && e.source === 'amigo' && claimed(out, e.key)) out = record(out, deletedId(e.key), 0);
  return out;
}

/** Regras dos botões para uma seleção. */
export function inboxActions(sel: InboxEntry[]): { claim: boolean; del: boolean; why: string } {
  if (!sel.length) return { claim: false, del: false, why: '' };
  const pend = sel.filter((e) => !e.claimed).length;
  if (pend === sel.length) return { claim: true, del: false, why: '' };
  if (pend === 0) return { claim: false, del: true, why: '' };
  return { claim: false, del: false, why: 'Seleção mista: resgate os novos ou apague só os já resgatados.' };
}
