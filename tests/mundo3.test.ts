import { describe, expect, it } from 'vitest';
import { GameEngine, IllegalActionError } from '../src/engine/engine';
import { DEFAULT_RULES, type PlayerView, type Seat } from '../src/engine/types';
import { autoDecision, blindView, botVote, decide, type Level } from '../src/bots/ai';
import { applyJourney, BOSSES, chestFor, evaluateStars, isSeries, levelById, LEVELS, matchRules, MILESTONES, seriesStep, SERIES_TARGET } from '../src/state/journey';
import { defaultSave } from '../src/state/store';
import { syncAchievements } from '../src/state/achievements';
import type { MatchSummary } from '../src/state/controller';
import type { Card } from '../src/engine/cards';

const sum = (won: boolean, trucadas = 0, aborted = false): MatchSummary =>
  ({ won, aborted, scores: [won ? 6 : 2, won ? 2 : 6], highlights: [], events: { handsWon: 4, trucadaWon: trucadas, bestHandWon: 3, signals: 0 }, stats: { trucosRan: 0 } }) as unknown as MatchSummary;

const sameCard = (a: Card | null | undefined, b: Card | null | undefined) => !!a && !!b && a.rank === b.rank && a.suit === b.suit;

/** Joga uma partida inteira só com bots; devolve o motor no fim. */
function playOut(id: number, level: Level = 'dificil', seed = id) {
  const l = levelById(id)!;
  const r = matchRules(l);
  const n = l.mode === '1x1' ? 2 : l.mode === '2x2' ? 4 : 6;
  const e = new GameEngine({ numPlayers: n as 2, rules: DEFAULT_RULES, humanSeat: 0, variant: r.variant, targetScore: r.targetScore, initialScores: r.initialScores }, seed);
  let guard = 0;
  while (e.getViewFor(0).winnerTeam === null && guard++ < 4000) {
    if (e.getViewFor(0).phase === 'handEnd') {
      e.startNextHand();
      continue;
    }
    let acted = false;
    for (let s = 0; s < n && !acted; s++) {
      const vw = e.getViewFor(s as Seat);
      const L = vw.legal;
      if (!(L.canPlay || L.mustRespond || L.mao11Decision)) continue;
      const d = decide({ view: vw, params: { level, aggressive: false }, seed: guard * 31 + s });
      e.act(s as Seat, d.action);
      acted = true;
    }
    if (!acted) break;
  }
  return e;
}

/** Avança jogando a carta 0 de quem estiver na vez (sem truco), até a condição. */
function playUntil(e: GameEngine, _n: number, stop: (v: PlayerView) => boolean) {
  for (let g = 0; g < 50; g++) {
    const v0 = e.getViewFor(0);
    if (stop(v0)) return;
    const seat = v0.currentSeat;
    e.act(seat, { type: 'play', index: 0 });
  }
}

describe('Mundo 3 "Cassino Clandestino" (pedido 43)', () => {
  it('fases 41–60 no Difícil, chefões Madame Roleta (50) e Coringa Mascarado (60, Mestre, melhor de 3)', () => {
    const w3 = LEVELS.filter((l) => l.id >= 41 && l.id <= 60);
    expect(w3).toHaveLength(20);
    expect(w3.every((l) => l.level === 'dificil')).toBe(true);
    expect(levelById(50)!.boss).toBe('madame-roleta');
    expect(levelById(60)!.boss).toBe('coringa');
    expect(levelById(60)!.bossLevel).toBe('mestre');
    expect(BOSSES['madame-roleta'].gender).toBe('f');
    expect(isSeries(levelById(60))).toBe(true);
    expect(matchRules(levelById(60)!).targetScore).toBe(SERIES_TARGET);
    // modificadores pedidos na tabela
    const mods = (id: number) => levelById(id)!.modifiers.map((m) => m.id).sort();
    expect(mods(42)).toEqual(['VIRA_ESCONDIDA']);
    expect(mods(44)).toEqual(['SEM_CORRER']);
    expect(mods(46)).toEqual(['MINHA_CARTA_ABERTA']);
    expect(mods(48)).toEqual(['PRIMEIRA_SURPRESA']);
    expect(mods(50)).toEqual(['TRUCO_DOBRADO', 'VIRA_ESCONDIDA']);
    expect(mods(60)).toEqual(['MELHOR_DE_3', 'SEM_CORRER', 'VIRA_ESCONDIDA']);
    expect(levelById(49)!.modifiers[0].scores).toEqual([3, 9]);
    expect(levelById(59)!.modifiers[0].scores).toEqual([0, 8]);
  });

  it('VIRA_ESCONDIDA: ninguém vê a vira nem a manilha na 1ª rodada; a rodada é decidida pela vira verdadeira', () => {
    const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, humanSeat: 0, variant: { hiddenVira: true } }, 11);
    const real = (e as unknown as { s: { vira: Card } }).s.vira;
    for (const s of [0, 1] as Seat[]) {
      const v = e.getViewFor(s);
      expect(v.viraHidden).toBe(true);
      expect(v.vira.rule?.none).toBe(true);
      // nem pelo registro de eventos dá para descobrir a vira
      const deal = v.log.find((x) => x.ev.type === 'deal')!.ev as { vira: Card };
      expect(sameCard(deal.vira, real) && !deal.vira.rule?.none).toBe(false);
    }
    playUntil(e, 2, (v) => v.rounds[0].result !== null || v.phase !== 'playing');
    const after = e.getViewFor(0);
    expect(after.viraHidden).toBe(false);
    expect(sameCard(after.vira, real)).toBe(true);
    expect(after.rounds[0].result).not.toBeNull();
  });

  it('PRIMEIRA_SURPRESA: na 1ª rodada as cartas dos outros ficam viradas e aparecem juntas no fim', () => {
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, humanSeat: 0, variant: { blindFirstRound: true } }, 5);
    const first = e.getViewFor(0).currentSeat;
    e.act(first, { type: 'play', index: 0 });
    const other = ((first + 1) % 4) as Seat;
    const vo = e.getViewFor(other);
    expect(vo.rounds[0].plays[0].card).toBeNull();
    expect(vo.rounds[0].plays[0].hidden).toBe(true);
    // quem jogou vê a própria carta
    expect(e.getViewFor(first).rounds[0].plays[0].card).not.toBeNull();
    // o evento de jogada também não revela a carta
    const ev = vo.log.filter((x) => x.ev.type === 'play').pop()!.ev as { card: Card | null };
    expect(ev.card).toBeNull();
    // o bot joga como se abrisse a rodada (sem a jogada virada na mesa)
    const bv = blindView(vo);
    expect(bv.rounds[0].plays).toHaveLength(0);
    expect(bv.handSizes[first]).toBe(3);
    playUntil(e, 4, (v) => v.rounds[0].result !== null);
    const done = e.getViewFor(other);
    expect(done.rounds[0].plays.every((p) => p.card !== null && !p.hidden)).toBe(true);
    expect(done.log.some((x) => x.ev.type === 'surprise')).toBe(true);
  });

  it('MINHA_CARTA_ABERTA: só a carta do jogador humano fica aberta, visível para todos', () => {
    const r = matchRules(levelById(46)!);
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, humanSeat: 0, variant: r.variant }, 3);
    const v1 = e.getViewFor(1);
    expect(v1.openCards.filter(Boolean)).toHaveLength(1);
    expect(sameCard(v1.openCards[0], e.getViewFor(0).hand[0])).toBe(true);
    expect(v1.openCards[1]).toBeNull();
    // a IA adversária usa a carta aberta (o mundo sorteado sempre a coloca na mão do humano)
    if (e.getViewFor(0).currentSeat === 0) e.act(0, { type: 'play', index: 1 });
    const cur = e.getViewFor(0).currentSeat;
    const d = decide({ view: e.getViewFor(cur), params: { level: 'dificil' }, seed: 1 });
    expect(d.action).toBeDefined();
  });

  it('SEM_CORRER: não dá para correr de truco (só aceitar ou aumentar); bots e "Decide você" aceitam', () => {
    const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, humanSeat: 0, variant: { noRun: true } }, 9);
    const seat = e.getViewFor(0).currentSeat;
    e.act(seat, { type: 'truco' });
    const resp = (1 - seat) as Seat;
    const v = e.getViewFor(resp);
    expect(v.legal.mustRespond).toBe(true);
    expect(v.legal.canRun).toBe(false);
    expect(() => e.act(resp, { type: 'run' })).toThrow(IllegalActionError);
    for (let k = 0; k < 30; k++) {
      const d = decide({ view: v, params: { level: (['facil', 'medio', 'dificil', 'mestre'] as Level[])[k % 4] }, seed: k });
      expect(d.action.type).not.toBe('run');
    }
    expect(autoDecision(v).type).not.toBe('run');
    // voto de parceiro bot também nunca é "correr"
    const weak = { ...v, hand: [{ rank: '4', suit: 'o' }, { rank: '5', suit: 'c' }, { rank: '6', suit: 'e' }] } as PlayerView;
    expect(botVote(weak)).not.toBe('run');
    e.act(resp, { type: 'accept' });
    // depois de aceito também não dá para largar a mão
    expect(e.getViewFor(e.getViewFor(0).currentSeat).legal.canFold).toBe(false);
  });

  it('SEM_CORRER não afeta a mão de 11 (dá para correr dela)', () => {
    const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, humanSeat: 0, variant: { noRun: true }, initialScores: [11, 3] }, 4);
    const v = e.getViewFor(0);
    expect(v.legal.mao11Decision).toBe(true);
    e.act(0, { type: 'mao11', play: false });
    expect(e.getViewFor(0).scores[1]).toBe(4);
  });

  it('as 20 fases abrem e terminam com os bots (todas as regras novas)', () => {
    for (let id = 41; id <= 60; id++) {
      const e = playOut(id);
      expect(e.getViewFor(0).winnerTeam, `fase ${id}`).not.toBeNull();
    }
  });

  it('MELHOR_DE_3: placar da série, fim em 2 vitórias e resumo somado', () => {
    let st = seriesStep(undefined, sum(true, 1));
    expect(st.done).toBe(false);
    expect(st.state.wins).toEqual([1, 0]);
    st = seriesStep(st.state, sum(false, 2));
    expect(st.done).toBe(false);
    expect(st.state.wins).toEqual([1, 1]);
    st = seriesStep(st.state, sum(true, 1));
    expect(st.done).toBe(true);
    expect(st.summary.won).toBe(true);
    expect(st.summary.series).toEqual([2, 1]);
    expect(st.summary.events.trucadaWon).toBe(4);
    // perdeu a série
    const lost = seriesStep(seriesStep(undefined, sum(false)).state, sum(false));
    expect(lost.done).toBe(true);
    expect(lost.summary.won).toBe(false);
    // sair no meio encerra sem vitória
    const quit = seriesStep({ wins: [1, 0] }, sum(false, 0, true));
    expect(quit.done).toBe(true);
    expect(quit.summary.won).toBe(false);
  });

  it('MELHOR_DE_3: prêmio só ao vencer a série; 2 a 0 dá a estrela da varrida e a conquista', () => {
    const l = levelById(60)!;
    const lost = seriesStep(seriesStep(seriesStep(undefined, sum(true, 2)).state, sum(false)).state, sum(false));
    const r0 = applyJourney(defaultSave(), l, lost.summary);
    expect(r0.result.firstWin).toBe(false);
    expect(r0.result.items).toEqual([]);
    expect(r0.result.chests).toEqual([]);
    const won21 = seriesStep(seriesStep(seriesStep(undefined, sum(true, 2)).state, sum(false)).state, sum(true, 1));
    expect(evaluateStars(l, won21.summary)).toEqual([true, false, true]);
    const sweep = seriesStep(seriesStep(undefined, sum(true, 2)).state, sum(true, 1));
    expect(sweep.summary.series).toEqual([2, 0]);
    const r = applyJourney(defaultSave(), l, sweep.summary);
    expect(r.result.stars).toEqual([true, true, true]);
    expect(r.result.items).toContain('kit:fichas');
    expect(r.result.chests).toEqual(['epico']);
    expect(r.result.worldBoss).toBe(true);
    const ach = syncAchievements(r.save).unlocked;
    expect(ach).toContain('serie-2x0');
    expect(ach).toContain('jornada-chefe-mundo3');
  });

  it('prêmios e baús do Mundo 3: 50 dá a mesa Porão Secreto; marcos de estrelas no caminho', () => {
    const r = applyJourney(defaultSave(), levelById(50)!, { ...sum(true, 2), scores: [12, 4] } as MatchSummary);
    expect(r.result.items).toContain('table:veludo');
    expect(chestFor(50)).toBe('epico');
    expect(chestFor(45)).toBe('raro');
    expect(chestFor(43)).toBe('incomum');
    expect(MILESTONES.some((m) => m.stars === 150 && m.chest === 'epico' && m.after >= 41 && m.after < 60)).toBe(true);
    // toda fase do Mundo 3 termina com prêmio de primeira vitória
    for (let id = 41; id <= 60; id++) {
      const l = levelById(id)!;
      const s = isSeries(l) ? seriesStep(seriesStep(undefined, sum(true, 3)).state, sum(true, 3)).summary : ({ ...sum(true, 3), scores: [12, 2] } as MatchSummary);
      const res = applyJourney(defaultSave(), l, s).result;
      expect(res.firstWin, `fase ${id}`).toBe(true);
      expect(res.coins).toBeGreaterThanOrEqual(l.reward.coins);
    }
  });
});
