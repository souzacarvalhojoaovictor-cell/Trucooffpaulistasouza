/**
 * Duelo da mesma mão (pedido 53): o adversário principal aparece como o "fantasma" do amigo:
 * a identidade pública dele (nome, avatar, moldura, efeito de nome, kit, verso, time, divisão)
 * e um estilo de jogo tirado só de taxas agregadas do resumo público (nunca o save inteiro).
 */
import type { OpponentProfile } from '../engine/types';

export interface GhostStyle {
  /** Desloca o limiar de pedir truco (negativo = truca mais). */
  truco: number;
  /** Multiplica a vontade de blefar. */
  bluff: number;
  /** Desloca o limiar de aceitar (positivo = corre mais). */
  accept: number;
  /** Chance de mandar os sinais de abertura (1 = como os bots). */
  signals: number;
}

export interface Ghost {
  username: string;
  name: string;
  avatar: string;
  /** Pedido 227: o fantasma carrega personagem + itens equipados. */
  av2?: string;
  frame: string;
  nameFx: string;
  kit: string;
  kitMap: [number, number, number, number] | null;
  back: string;
  /** Plaquinha do time (item "team:"). */
  team: string;
  rankPoints: number;
  style: GhostStyle;
  /** Pedido 206: título, mesa e exclusivos do amigo (mesa/abertura/nome do time iguais aos da partida real). */
  title?: string;
  table?: string;
  exc?: Exc[];
  /** Pedido 208: todos os itens equipados do amigo. */
  shout?: string;
  signal?: string;
  front?: string;
  suits?: string;
  board?: string;
  phrases?: string[];
}

export type Exc = 'dev' | 'dama' | 'fund';
const DAMA_MARKS = ['title:primeira-dama', 'name:dama', 'frame:dama', 'kit:dama', 'avatar:primeira-dama', 'team:casal-20', 'table:dama', 'back:dama'];
const FUND_MARKS = ['title:fundador', 'name:fundador', 'frame:fundador', 'kit:fundador', 'avatar:fundador', 'team:fundadores', 'table:fundador', 'back:fundador'];
/** Exclusivos do fantasma: o que o resumo manda; num resumo antigo, deduz pelo que ele veste. */
export function ghostExclusives(s: { exc?: Exc[]; title?: string; nameFx?: string; frame?: string; kit?: string; avatar?: string; team?: string; showcase?: { table?: string; back?: string } }): Exc[] {
  if (s.exc) return s.exc;
  const worn = [s.title, s.nameFx, s.frame, s.kit, s.avatar && `avatar:${s.avatar}`, s.team, s.showcase?.table, s.showcase?.back];
  const out: Exc[] = [];
  if (s.title === 'title:desenvolvedor') out.push('dev');
  if (!out.includes('dev') && worn.some((w) => w && DAMA_MARKS.includes(w))) out.push('dama');
  if (worn.some((w) => w && FUND_MARKS.includes(w))) out.push('fund');
  return out;
}

export const NEUTRAL_STYLE: GhostStyle = { truco: 0, bluff: 1, accept: 0, signals: 1 };

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const round = (x: number) => Math.round(x * 1000) / 1000;

/** Médias de um jogador típico (base para comparar). */
const BASE = { truco: 0.22, bluff: 0.3, run: 0.35, signals: 1.6 };

/** Estilo a partir da leitura do jogador (só proporções; pouca amostra = estilo neutro). */
export function ghostStyle(p: OpponentProfile | undefined): GhostStyle {
  if (!p) return { ...NEUTRAL_STYLE };
  const out = { ...NEUTRAL_STYLE };
  if (p.hands >= 15) out.truco = round(clamp((BASE.truco - p.trucoCalls / p.hands) * 0.45, -0.08, 0.08));
  if (p.knownCalls >= 5) out.bluff = round(clamp(p.weakTrucoCalls / p.knownCalls / BASE.bluff, 0.3, 2.2));
  if (p.trucoFaced >= 6) out.accept = round(clamp((p.runs / p.trucoFaced - BASE.run) * 0.2, -0.06, 0.06));
  if ((p.sigHands ?? 0) >= 8) out.signals = round(clamp((p.sigSent ?? 0) / p.sigHands! / BASE.signals, 0.15, 1));
  return out;
}

/** Texto curto do estilo, para a ficha do fantasma. */
export function styleText(s: GhostStyle): string {
  const out: string[] = [];
  if (s.truco <= -0.03) out.push('truca muito');
  else if (s.truco >= 0.03) out.push('truca pouco');
  if (s.bluff >= 1.4) out.push('blefa bastante');
  else if (s.bluff <= 0.6) out.push('quase não blefa');
  if (s.accept >= 0.02) out.push('corre fácil');
  else if (s.accept <= -0.02) out.push('aceita tudo');
  if (s.signals <= 0.5) out.push('sinaliza pouco');
  return out.length ? out.join(', ') : 'estilo equilibrado';
}

interface SummaryLike {
  username: string;
  name: string;
  avatar: string;
  av2?: string;
  frame: string;
  nameFx: string;
  rankPoints: number;
  kit?: string;
  kitMap?: [number, number, number, number] | null;
  back?: string;
  team?: string;
  style?: GhostStyle;
  title?: string;
  exc?: Exc[];
  showcase?: { table?: string; back?: string; shout?: string; signal?: string; front?: string; suits?: string; board?: string; phrases?: string[] };
}

export function ghostFromSummary(s: SummaryLike): Ghost {
  return {
    username: s.username,
    name: s.name || s.username,
    avatar: s.avatar || 'av01',
    ...(s.av2 ? { av2: s.av2 } : {}),
    frame: s.frame || 'frame:nenhuma',
    nameFx: s.nameFx || 'name:padrao',
    kit: s.kit || 'kit:classico',
    kitMap: s.kitMap ?? null,
    back: s.back || s.showcase?.back || 'back:classico',
    team: s.team || 'team:nos',
    rankPoints: s.rankPoints ?? 0,
    style: { ...NEUTRAL_STYLE, ...(s.style ?? {}) },
    title: s.title,
    table: s.showcase?.table,
    exc: ghostExclusives(s),
    shout: s.showcase?.shout,
    signal: s.showcase?.signal,
    front: s.showcase?.front,
    suits: s.showcase?.suits,
    board: s.showcase?.board,
    phrases: s.showcase?.phrases,
  };
}
