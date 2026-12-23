import type { SaveData } from './store';

/** Pedido 168: de onde veio cada item (gravado na hora). Guardado como texto "fonte|preço|data" (junta bem entre aparelhos). */
export type AcqSource = 'loja' | 'pacote' | 'presente' | 'bau' | 'codigo' | 'evento' | 'jornada' | 'conquista' | 'ranque';
export interface Acq { src: AcqSource; price: number; at: number }

export const ACQ_LABEL: Record<AcqSource, string> = {
  loja: 'Loja', pacote: 'Pacote', presente: 'Presente', bau: 'Baú', codigo: 'Código', evento: 'Evento', jornada: 'Jornada', conquista: 'Conquista', ranque: 'Ranqueado',
};

/** Anota a origem dos itens novos (não sobrescreve o que já tinha registro). */
export function noteAcq(s: SaveData, ids: string[], src: AcqSource, price = 0, at = Date.now()): SaveData {
  const fresh = ids.filter((id) => !s.acq?.[id]);
  if (!fresh.length) return s;
  const acq = { ...(s.acq ?? {}) };
  for (const id of fresh) acq[id] = `${src}|${Math.max(0, Math.round(price))}|${at}`;
  return { ...s, acq };
}

export function acqOf(s: Pick<SaveData, 'acq'>, id: string): Acq | null {
  const raw = s.acq?.[id];
  if (!raw) return null;
  const [src, p, t] = raw.split('|');
  if (!(src in ACQ_LABEL)) return null;
  return { src: src as AcqSource, price: Number(p) || 0, at: Number(t) || 0 };
}

/** Compras pagas (loja e pacotes), da mais recente para a mais antiga. */
export function purchaseHistory(s: Pick<SaveData, 'acq'>): { id: string; price: number; at: number; pack: boolean }[] {
  return Object.keys(s.acq ?? {})
    .map((id) => ({ id, a: acqOf(s, id) }))
    .filter((x): x is { id: string; a: Acq } => !!x.a && (x.a.src === 'loja' || x.a.src === 'pacote'))
    .map(({ id, a }) => ({ id, price: a.price, at: a.at, pack: a.src === 'pacote' }))
    .sort((a, b) => b.at - a.at);
}
