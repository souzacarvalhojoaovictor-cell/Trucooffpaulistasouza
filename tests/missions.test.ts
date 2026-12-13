import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, claimAchievement, claimableAchievements, syncAchievements } from '../src/state/achievements';
import type { MatchSummary } from '../src/state/controller';
import {
  applyMatch,
  claimMission,
  claimableMissions,
  DAILY_MISSIONS,
  drawMissions,
  missionDef,
  refreshMissions,
  WEEKLY_MISSIONS,
} from '../src/state/missions';
import { awardNormalWin, defaultSave, migrate, NORMAL_DAILY_CAP, normalRemaining } from '../src/state/store';
import { SCHEMA_VERSION } from '../src/state/store';

const summary = (over: Partial<MatchSummary> = {}): MatchSummary => ({
  won: true,
  scores: [12, 4],
  highlights: [],
  stats: { zapWins: 1, mao11Won: 1, trucosAskedWon: 1 },
  aborted: false,
  events: { handsWon: 5, trucadaWon: 2, bestHandWon: 9, signals: 3 },
  ...over,
});

describe('moedas no modo Normal', () => {
  it('paga por dificuldade e para no limite diário de 100', () => {
    let s = defaultSave();
    const day = '2026-12-12';
    let total = 0;
    for (let i = 0; i < 6; i++) {
      const r = awardNormalWin(s, 'mestre', day);
      s = r.save;
      total += r.gained;
    }
    expect(total).toBe(NORMAL_DAILY_CAP);
    expect(normalRemaining(s, day)).toBe(0);
    expect(awardNormalWin(s, 'facil', day).gained).toBe(0);
    // zera à meia-noite
    expect(normalRemaining(s, '2026-12-13')).toBe(100);
    expect(awardNormalWin(s, 'facil', '2026-12-13').gained).toBe(5);
    expect(awardNormalWin(defaultSave(), 'medio', day).gained).toBe(10);
    expect(awardNormalWin(defaultSave(), 'dificil', day).gained).toBe(15);
  });
});

describe('missões', () => {
  it('3 diárias e 5 semanais, sem repetir grupo, recompensas na faixa pedida', () => {
    for (const m of DAILY_MISSIONS) expect(m.reward).toBeGreaterThanOrEqual(20), expect(m.reward).toBeLessThanOrEqual(60);
    for (const m of WEEKLY_MISSIONS) expect(m.reward).toBeGreaterThanOrEqual(150), expect(m.reward).toBeLessThanOrEqual(400);
    for (let d = 0; d < 60; d++) {
      const now = new Date(2026, 0, 1 + d, 15);
      const day = drawMissions('dia', now);
      const week = drawMissions('semana', now);
      expect(day.ids).toHaveLength(3);
      expect(week.ids).toHaveLength(5);
      for (const set of [day, week]) {
        const groups = set.ids.map((id) => missionDef(id)!.group);
        expect(new Set(groups).size).toBe(groups.length);
      }
    }
  });

  it('iguais o dia inteiro; renovam à meia-noite e na segunda', () => {
    const a = drawMissions('dia', new Date(2026, 11, 12, 0, 5));
    const b = drawMissions('dia', new Date(2026, 11, 12, 23, 55));
    expect(a).toEqual(b);
    // 12/12/2026 é sábado: semana começa na segunda 7/12
    expect(drawMissions('semana', new Date(2026, 11, 12)).key).toBe('2026-12-07');
    expect(drawMissions('semana', new Date(2026, 11, 14)).key).toBe('2026-12-14');
    const keys = new Set(Array.from({ length: 10 }, (_, i) => drawMissions('dia', new Date(2026, 11, 1 + i)).ids.join()));
    expect(keys.size).toBeGreaterThan(5);
  });

  it('progresso por partida, resgate manual e uma única vez', () => {
    const now = new Date(2026, 11, 12, 10);
    let s = refreshMissions(defaultSave(), now);
    // força missões conhecidas
    s = {
      ...s,
      missions: {
        daily: { ...s.missions.daily, ids: ['d-vencer2', 'd-sinais', 'd-apostada'], progress: [0, 0, 0], claimed: [false, false, false] },
        weekly: { ...s.missions.weekly, ids: ['s-mao9', 's-mao11', 's-mestre', 's-apostadas5', 's-trio3'], progress: [0, 0, 0, 0, 0], claimed: [false, false, false, false, false] },
      },
    };
    const coins = s.coins;
    s = applyMatch(s, { mode: '2x2', level: 'medio', stake: null, summary: summary() }, now);
    expect(s.missions.daily.progress).toEqual([1, 3, 0]); // apostada só conta no Apostado
    expect(s.missions.weekly.progress).toEqual([1, 1, 0, 0, 0]);
    expect(s.coins).toBe(coins); // nada entra sozinho
    expect(claimableMissions(s)).toBe(3);
    const r = claimMission(s, 'daily', 1);
    expect(r.reward).toBe(20);
    expect(r.save.coins).toBe(coins + 20);
    expect(claimMission(r.save, 'daily', 1).reward).toBe(0); // não resgata duas vezes
    expect(claimMission(r.save, 'daily', 0).reward).toBe(0); // incompleta
    s = applyMatch(r.save, { mode: '3x3', level: 'mestre', stake: 50, summary: summary() }, now);
    expect(s.missions.daily.progress).toEqual([2, 3, 1]);
    expect(s.missions.weekly.progress).toEqual([1, 1, 1, 1, 1]);
    // partida abandonada não conta como jogada/vencida
    const ab = applyMatch(s, { mode: '1x1', level: 'facil', stake: null, summary: summary({ won: false, aborted: true }) }, now);
    expect(ab.missions.weekly.progress[4]).toBe(1);
    // no dia seguinte as diárias trocam e as semanais continuam
    const next = refreshMissions(s, new Date(2026, 11, 13, 9));
    expect(next.missions.daily.key).toBe('2026-12-13');
    expect(next.missions.daily.progress).toEqual([0, 0, 0]);
    expect(next.missions.weekly).toBe(s.missions.weekly);
  });
});

describe('conquistas', () => {
  it('marcos desbloqueiam pelo save, mas a recompensa só entra ao resgatar', () => {
    let s = defaultSave();
    s = { ...s, stats: { ...s.stats, '2x2': { ...s.stats['2x2'], wins: 10 } } };
    const r = syncAchievements(s);
    expect(r.unlocked).toEqual(expect.arrayContaining(['primeira', 'vitorias10', 'modo-2x2']));
    expect(r.unlocked).not.toContain('vitorias50');
    expect(r.save.coins).toBe(s.coins);
    expect(claimableAchievements(r.save)).toEqual(expect.arrayContaining(['primeira', 'vitorias10']));
    const c = claimAchievement(r.save, 'vitorias10');
    expect(c.reward).toBe(100);
    expect(claimAchievement(c.save, 'vitorias10').reward).toBe(0);
    expect(ACHIEVEMENTS.find((a) => a.id === 'vitorias50')!.goal!(r.save)).toEqual([10, 50]);
  });

  it('save antigo: conquistas já pagas contam como resgatadas', () => {
    const old = { version: 3, coins: 300, achievements: { primeira: '2026-01-01', doze: '2026-02-01' } };
    const s = migrate(old);
    expect(s.version).toBe(SCHEMA_VERSION);
    expect(s.achievementsClaimed).toEqual(old.achievements);
    expect(claimableAchievements(s)).toEqual([]);
    expect(s.missions.daily.ids).toEqual([]);
    expect(s.normalEarned.amount).toBe(0);
  });
});
