/** Apostado online (pedido 54): a aposta sai do saldo ao começar; aqui se acerta o resultado. */
import type { MatchSummary } from '../state/controller';

/**
 * Moedas que voltam ao saldo no fim (a aposta já foi descontada ao começar):
 * vitória = 2x a aposta; derrota ou abandono = 0; falha técnica = a aposta de volta.
 */
export function onlinePayout(stake: number, s: Pick<MatchSummary, 'won' | 'aborted' | 'online'>): number {
  if (s.online?.technical) return stake;
  if (s.aborted) return 0;
  return s.won ? stake * 2 : 0;
}

/** Variação final do saldo (para a tela de resultado e estatísticas). */
export const onlineCoinsDelta = (stake: number, s: Pick<MatchSummary, 'won' | 'aborted' | 'online'>) => onlinePayout(stake, s) - stake;
