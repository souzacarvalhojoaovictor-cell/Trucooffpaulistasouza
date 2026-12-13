/**
 * Rivais fixos (pedido 32.5): 10 bots que voltam sempre, com nome, avatar, personalidade
 * e falas próprias. A personalidade só mexe em limiares (trucar mais, blefar mais, aceitar
 * menos…); as regras de bom senso dos bots (mão garantida, conta do placar, parceiro forte)
 * vêm antes e nunca são quebradas. Aparecem com frequência no Normal, Apostado e Ranqueado.
 */
import type { Gender } from './names';
import type { SaveData } from './store';

export interface RivalStyle {
  /** Desloca o limiar para pedir truco (negativo = truca mais). */
  truco: number;
  /** Multiplica a vontade de blefar. */
  bluff: number;
  /** Desloca o limiar para aceitar (positivo = corre mais). */
  accept: number;
}

export interface Rival {
  id: string;
  name: string;
  nick: string;
  gender: Gender;
  avatar: string;
  frame: string;
  nameFx: string;
  personality: string;
  style: RivalStyle;
  lines: { hello: string[]; truco: string[]; win: string[]; lose: string[] };
}

export const RIVALS: Rival[] = [
  { id: 'blefador', name: 'Dito Blefe', nick: 'o Blefador', gender: 'm', avatar: 'av07', frame: 'frame:fumaca', nameFx: 'name:neon', personality: 'Truca com qualquer coisa e adora ver você correr.', style: { truco: -0.08, bluff: 2.2, accept: 0 },
    lines: { hello: ['Hoje eu truco até com o 4 de copas.', 'Vai correr de novo?'], truco: ['TRUCO! Tô com tudo... ou não.', 'Corre que é cilada!'], win: ['Era blefe, viu? Era blefe!'], lose: ['Dessa vez você pagou pra ver...'] } },
  { id: 'medroso', name: 'Zezinho Treme', nick: 'o Medroso', gender: 'm', avatar: 'av13', frame: 'frame:madeira', nameFx: 'name:padrao', personality: 'Só truca com manilha na mão e corre fácil.', style: { truco: 0.08, bluff: 0.3, accept: 0.06 },
    lines: { hello: ['Vamos com calma, tá?', 'Sem gritar truco, por favor...'], truco: ['T-truco? Eu tenho manilha, juro.'], win: ['Ufa! Nem acredito.'], lose: ['Eu sabia que não devia ter vindo.'] } },
  { id: 'pavio', name: 'Brasa Rodrigues', nick: 'o Pavio Curto', gender: 'm', avatar: 'av21', frame: 'frame:chamas', nameFx: 'name:fogo', personality: 'Perdeu uma mão, já vem gritando seis.', style: { truco: -0.05, bluff: 1.4, accept: -0.05 },
    lines: { hello: ['Hoje eu não perco nem a pau!'], truco: ['TRUCO, e vai ser agora!', 'SEIS, quero ver!'], win: ['Eu avisei! EU AVISEI!'], lose: ['Revanche. AGORA.'] } },
  { id: 'calculista', name: 'Dra. Lúcia Conta', nick: 'a Calculista', gender: 'f', avatar: 'av20', frame: 'frame:safira', nameFx: 'name:gelo', personality: 'Joga pela probabilidade e quase nunca blefa.', style: { truco: 0.02, bluff: 0.4, accept: 0.02 },
    lines: { hello: ['Boa partida. Que vença a estatística.'], truco: ['Pela conta, truco.'], win: ['Previsível.'], lose: ['Interessante. Vou revisar meus números.'] } },
  { id: 'tagarela', name: 'Tia Fafá', nick: 'a Tagarela', gender: 'f', avatar: 'av26', frame: 'frame:rubi', nameFx: 'name:por-do-sol', personality: 'Fala a partida inteira e truca no embalo da conversa.', style: { truco: -0.03, bluff: 1.2, accept: 0 },
    lines: { hello: ['Ai, que bom te ver! Sabia que meu sobrinho também joga?', 'Senta, senta, vamos jogar e conversar!'], truco: ['Truco, meu bem! Mas continuando a história...'], win: ['Ganhei! Depois te conto como.'], lose: ['Perdi porque fiquei falando, né?'] } },
  { id: 'sortudo', name: 'Trevo Silva', nick: 'o Sortudo', gender: 'm', avatar: 'av29', frame: 'frame:esmeralda', nameFx: 'name:verde', personality: 'Joga meio no instinto e sempre aceita pra ver.', style: { truco: 0, bluff: 1, accept: -0.06 },
    lines: { hello: ['Hoje a sorte tá do meu lado, sinto no trevo.'], truco: ['Truco! A sorte manda.'], win: ['Sorte? Talento!'], lose: ['A sorte tirou folga hoje.'] } },
  { id: 'professora', name: 'Profª Helena', nick: 'a Professora', gender: 'f', avatar: 'av12', frame: 'frame:prata', nameFx: 'name:azul', personality: 'Joga certinho e comenta cada lance com didática.', style: { truco: 0.01, bluff: 0.7, accept: 0 },
    lines: { hello: ['Atenção à vira, hein? Vamos lá.'], truco: ['Truco. Observe por quê.'], win: ['Boa aula hoje.'], lose: ['Muito bem! Nota dez para você.'] } },
  { id: 'zoeiro', name: 'Kiko Zoeira', nick: 'o Zoeiro', gender: 'm', avatar: 'av31', frame: 'frame:rgb', nameFx: 'name:rgb', personality: 'Provoca o tempo todo e mostra a mão quando blefa.', style: { truco: -0.04, bluff: 1.6, accept: -0.02 },
    lines: { hello: ['Chegou o freguês!', 'Pode trazer o café que hoje é goleada.'], truco: ['TRUUUUCO! Ladrão!', 'Vem pro pau!'], win: ['Toma! Pode chorar.'], lose: ['Foi só aquecimento, tá?'] } },
  { id: 'vovo', name: 'Vó Cida', nick: 'a Vovó Raiz', gender: 'f', avatar: 'av30', frame: 'frame:bronze', nameFx: 'name:dourado', personality: 'Joga truco há 60 anos: paciente e certeira.', style: { truco: 0.03, bluff: 0.8, accept: 0.01 },
    lines: { hello: ['No meu tempo a gente jogava a dinheiro, menino.'], truco: ['Truco, meu filho.'], win: ['Experiência não se compra.'], lose: ['Muito bem, puxou alguém da família.'] } },
  { id: 'novato', name: 'Gui Iniciante', nick: 'o Novato', gender: 'm', avatar: 'av15', frame: 'frame:nenhuma', nameFx: 'name:padrao', personality: 'Aprendeu ontem: às vezes acerta sem querer.', style: { truco: 0.02, bluff: 0.6, accept: -0.03 },
    lines: { hello: ['Oi! Ainda tô aprendendo, pega leve.'], truco: ['Isso é truco, né? TRUCO!'], win: ['Ganhei?! Como assim?'], lose: ['Vou treinar mais!'] } },
];

export const rivalById = (id: string | undefined) => RIVALS.find((r) => r.id === id);
/** Chance de um rival aparecer numa partida Normal, Apostada ou Ranqueada. */
export const RIVAL_CHANCE = 0.55;

export function pickRival(rng: () => number = Math.random): Rival | undefined {
  return rng() < RIVAL_CHANCE ? RIVALS[Math.floor(rng() * RIVALS.length)] : undefined;
}

export interface RivalRecord {
  w: number;
  l: number;
}
export function rivalRecord(s: SaveData, id: string): RivalRecord {
  return s.rivals?.[id] ?? { w: 0, l: 0 };
}
/** Soma o confronto (abandono conta como derrota). */
export function applyRival(s: SaveData, id: string | undefined, won: boolean): SaveData {
  if (!rivalById(id)) return s;
  const r = rivalRecord(s, id!);
  return { ...s, rivals: { ...(s.rivals ?? {}), [id!]: { w: r.w + (won ? 1 : 0), l: r.l + (won ? 0 : 1) } } };
}
export const rivalsBeaten = (s: SaveData) => RIVALS.filter((r) => rivalRecord(s, r.id).w > 0).length;
export const bestRivalWins = (s: SaveData) => Math.max(0, ...RIVALS.map((r) => rivalRecord(s, r.id).w));
