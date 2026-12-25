/** Pedido 257: cada regra escolhida chega ao motor, sozinha e em toda combinação permitida (até 3). */
import { describe, expect, it } from 'vitest';
import { clashWith, cleanMods, MAX_ROOM_MODS, ROOM_MODS, roomMatchRules } from '../src/state/roomRules';
import type { ModifierId } from '../src/state/journey';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES } from '../src/engine/types';

const IDS = ROOM_MODS.map((m) => m.id);

/** Todas as combinações permitidas de 1, 2 e 3 regras (na ordem em que o jogador tocou). */
export function combos(): ModifierId[][] {
  const out: ModifierId[][] = [];
  const rec = (cur: ModifierId[], from: number) => {
    if (cur.length) out.push(cur);
    if (cur.length === MAX_ROOM_MODS) return;
    for (let i = from; i < IDS.length; i++) if (!clashWith(IDS[i], cur)) rec([...cur, IDS[i]], i + 1);
  };
  rec([], 0);
  return out;
}

const engineFor = (mods: ModifierId[], n: 2 | 4 | 6, seed: number) => {
  const r = roomMatchRules(mods);
  const e = new GameEngine({ numPlayers: n, rules: DEFAULT_RULES, variant: r.variant, targetScore: r.targetScore, firstDealer: 0 }, seed);
  e.startNextHand();
  return { e, r };
};

/** Confere no motor o efeito de cada regra ativa. */
function check(mods: ModifierId[], n: 2 | 4 | 6, seed: number): string[] {
  const bad: string[] = [];
  const { e, r } = engineFor(mods, n, seed);
  const on = (id: ModifierId) => mods.includes(id);
  const a = e.actor()!;
  const v = e.getViewFor(a);
  const st = e.exportState().s;
  const vr = st.vira.rule ?? {};
  const exp = (id: string, ok: boolean) => !ok && bad.push(id);
  if (on('PARTIDA_CURTA')) exp('PARTIDA_CURTA', r.targetScore === 6 && v.targetScore === 6);
  else exp('alvo 12', r.targetScore === 12);
  if (on('TEMPO_CURTO')) exp('TEMPO_CURTO', r.turnSeconds === 8);
  if (on('TEMPO_RELAMPAGO')) exp('TEMPO_RELAMPAGO', r.turnSeconds === 5);
  if (!on('TEMPO_CURTO') && !on('TEMPO_RELAMPAGO')) exp('tempo normal', r.turnSeconds === undefined);
  exp('SEM_MANILHA', on('SEM_MANILHA') === !!vr.none);
  exp('TODOS_SAO_ZAP', on('TODOS_SAO_ZAP') === !!vr.allZap);
  exp('MANILHA_FIXA', on('MANILHA_FIXA') === (vr.fixed === '4'));
  exp('DUAS_VIRAS', on('DUAS_VIRAS') === !!vr.second);
  exp('MUNDO_INVERTIDO', on('MUNDO_INVERTIDO') === !!vr.inverted);
  exp('VIRA_ESCONDIDA', on('VIRA_ESCONDIDA') === !!v.viraHidden);
  exp('MAO_DE_4', st.hands[a].length === (on('MAO_DE_4') ? 4 : 3));
  exp('BARALHO_LIMPO', on('BARALHO_LIMPO') === st.hands.flat().every((c) => ['Q', 'J', 'K', 'A', '2', '3'].includes(c.rank)) || !on('BARALHO_LIMPO') && st.hands.flat().every((c) => ['Q', 'J', 'K', 'A', '2', '3'].includes(c.rank)));
  exp('CARTA_ABERTA', on('CARTA_ABERTA') === (v.openCards.filter(Boolean).length === n));
  exp('MAO_DE_FERRO_SEMPRE', on('MAO_DE_FERRO_SEMPRE') === !!v.ferro);
  exp('variante na tela', JSON.stringify(v.variant) === JSON.stringify(r.variant));
  if (!v.ferro) {
    exp('SEM_TRUCO', on('SEM_TRUCO') === !v.legal.canTruco);
    if (v.legal.canTruco) exp('TRUCO_DOBRADO', on('TRUCO_DOBRADO') === (v.legal.trucoValue === 6));
  }
  // sinais: 2x2/3x3 (no 1x1 não há parceiro)
  if (n > 2) {
    let threw = false;
    try { e.signal(((a + 2) % n) as never, 'nada'); } catch { threw = true; }
    exp('PARCEIRO_MUDO', on('PARCEIRO_MUDO') === threw || (!on('PARCEIRO_MUDO') && threw && e.signalsLeft(((a + 2) % n) as never) > 0 === false));
  }
  // pede truco e confere o correr / a escada
  if (!v.ferro && v.legal.canTruco) {
    e.act(a, { type: 'truco' });
    const resp = e.actor()!;
    const rv = e.getViewFor(resp);
    exp('SEM_CORRER', on('SEM_CORRER') === !rv.legal.canRun);
    if (on('TRUCO_UNICO')) exp('TRUCO_UNICO', !rv.legal.canTruco);
  }
  // rodada 1 completa (outro motor, sem truco): surpresa e vira giratória
  const { e: e2 } = engineFor(mods, n, seed);
  const ferro2 = e2.getViewFor(e2.actor()!).ferro;
  const vira0 = JSON.stringify(e2.exportState().s.vira);
  let sawBlind = false;
  for (let k = 0; k < n && e2.phase === 'playing'; k++) {
    const p = e2.actor()!;
    const pv = e2.getViewFor(p);
    if (pv.rounds[0]?.plays.some((x) => (x as { hidden?: boolean }).hidden)) sawBlind = true;
    e2.act(p, { type: 'play', index: 0 });
  }
  if (!ferro2) exp('PRIMEIRA_SURPRESA', on('PRIMEIRA_SURPRESA') === sawBlind);
  if (e2.phase === 'playing') exp('VIRA_GIRATORIA', on('VIRA_GIRATORIA') === (JSON.stringify(e2.exportState().s.vira) !== vira0));
  return bad;
}

describe('pedido 257: todas as regras chegam ao motor', () => {
  const all = combos();
  it('há combinações de 1, 2 e 3 regras', () => {
    expect(all.filter((c) => c.length === 1).length).toBe(IDS.length);
    expect(all.filter((c) => c.length === 3).length).toBeGreaterThan(100);
  });
  for (const n of [2, 4, 6] as const)
    it(`${n} jogadores: cada regra de cada combinação vale`, () => {
      const fails: string[] = [];
      all.forEach((c, i) => {
        const bad = check(c, n, 11 + i);
        if (bad.length) fails.push(`${c.join('+')}: ${bad.join(',')}`);
      });
      expect(fails.slice(0, 15)).toEqual([]);
    });
  it('a ordem da escolha não muda o resultado', () => {
    for (const c of all.filter((x) => x.length > 1)) {
      const rev = [...c].reverse();
      expect(cleanMods(rev).sort()).toEqual([...c].sort());
      expect(roomMatchRules(rev)).toEqual(roomMatchRules(c));
    }
  });
});

describe('pedido 257: a escolha chega à partida (tela → App → mesa)', () => {
  it('a tela memorizada do App depende de todo estado que ela usa (regras da sala incluídas)', async () => {
    const fs = await import('fs');
    const src = fs.readFileSync('src/ui/App.tsx', 'utf8').split('\n');
    const start = src.findIndex((l) => l.includes('const body = useMemo'));
    const end = src.findIndex((l, i) => i > start && /^ {2}\}, \[/.test(l));
    const deps = new Set(src[end].match(/\w+/g));
    const body = src.slice(start, end).join('\n');
    const states = src.slice(0, start).map((l) => /^\s*const \[(\w+), \w+\] = useState/.exec(l)?.[1]).filter(Boolean) as string[];
    const missing = states.filter((v) => new RegExp(`\\b${v}\\b`).test(body) && !deps.has(v));
    expect(missing).toEqual([]);
    expect(deps.has('roomMods')).toBe(true);
  });
  it('"Repetir" guarda as regras da partida normal e a Jornada/apostado não', async () => {
    const fs = await import('fs');
    const app = fs.readFileSync('src/ui/App.tsx', 'utf8');
    expect(app).toMatch(/mods: \[\.\.\.setup\.mods\]/);
    expect(app).toMatch(/stake: last!\.stake, mods: last!\.kind === 'normal'/);
  });
});
