import { COVERED_STRENGTH, strength, type Card } from './cards';
import { teamOf, type RoundResult, type Seat, type TeamId } from './types';

export interface PlayLike {
  seat: Seat;
  card: Card | null;
  covered: boolean;
}

/**
 * Resolve uma rodada (vaza). Vence o time com a carta mais forte.
 * Empate quando as maiores cartas de cada time têm a mesma força.
 * Carta coberta vale zero: perde para qualquer carta e não empata
 * (se só houver cartas cobertas dos dois lados, é empate).
 */
export function resolveRound(
  plays: PlayLike[],
  vira: Card,
): { result: RoundResult; winnerSeat: Seat | null } {
  const best: [number, number] = [-Infinity, -Infinity];
  const bestSeat: [Seat | null, Seat | null] = [null, null];
  for (const p of plays) {
    const t = teamOf(p.seat);
    const s = p.covered || !p.card ? COVERED_STRENGTH : strength(p.card, vira);
    if (s > best[t]) {
      best[t] = s;
      bestSeat[t] = p.seat;
    }
  }
  if (best[0] === best[1]) return { result: 'tie', winnerSeat: null };
  const w: TeamId = best[0] > best[1] ? 0 : 1;
  return { result: w, winnerSeat: bestSeat[w] };
}

/**
 * Decide o vencedor da mão a partir dos resultados das rodadas.
 * Retorna null se a mão ainda não acabou; 'tie' se as 3 rodadas empataram.
 *
 * - Empatou a 1ª → ganha quem vencer a 2ª (se a 2ª empatar, decide a 3ª).
 * - Empatou a 2ª ou a 3ª → ganha quem venceu a 1ª.
 * - Melhor de 3 nos demais casos.
 */
export function handOutcome(results: RoundResult[]): RoundResult | null {
  if (results.length < 2) return null;
  const [a, b, c] = results;
  if (results.length === 2) {
    if (a === 'tie') return b === 'tie' ? null : b;
    if (b === 'tie' || b === a) return a;
    return null;
  }
  if (a === 'tie' && b === 'tie') return c;
  if (c === 'tie') return a;
  return c;
}
