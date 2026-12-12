/** Frases prontas do chat (todos na mesa veem). */
export interface Phrase {
  id: string;
  text: string;
  kind: 'jogo' | 'zoeira';
  /** Só aparece em partidas com parceiro (2x2 / 3x3). */
  team?: boolean;
  /** Pertence ao pacote extra da loja. */
  pack?: 'extra';
}

export const PHRASES: Phrase[] = [
  { id: 'faz', text: 'Faz essa rodada!', kind: 'jogo', team: true },
  { id: 'deixa', text: 'Deixa comigo', kind: 'jogo' },
  { id: 'eufaco', text: 'Eu faço', kind: 'jogo' },
  { id: 'tem', text: 'Tem alguma coisa?', kind: 'jogo', team: true },
  { id: 'nada', text: 'Não tenho nada', kind: 'jogo' },
  { id: 'pedeTruco', text: 'Pede truco!', kind: 'jogo', team: true },
  { id: 'naoPede', text: 'Não pede truco', kind: 'jogo', team: true },
  { id: 'aceita', text: 'Aceita!', kind: 'jogo', team: true },
  { id: 'corre', text: 'Corre!', kind: 'jogo', team: true },
  { id: 'maior', text: 'Joga a maior', kind: 'jogo', team: true },
  { id: 'baixo', text: 'Joga baixo', kind: 'jogo', team: true },
  { id: 'desceAi', text: 'Desce pra mim!', kind: 'jogo' },
  { id: 'trucoEtruco', text: 'Truco é truco!', kind: 'zoeira' },
  { id: 'desce', text: 'Desce!', kind: 'zoeira' },
  { id: 'medo', text: 'Tá com medo?', kind: 'zoeira' },
  { id: 'vemPau', text: 'Vem pro pau!', kind: 'zoeira' },
  { id: 'podePedir', text: 'Pode pedir que eu aceito', kind: 'zoeira' },
  { id: 'ladrao', text: 'Ladrão!', kind: 'zoeira' },
  { id: 'sorte', text: 'Que sorte, hein', kind: 'zoeira' },
  { id: 'boa', text: 'Boa jogada', kind: 'zoeira' },
  { id: 'foiMal', text: 'Foi mal, parceiro', kind: 'zoeira' },
  { id: 'gg', text: 'GG', kind: 'zoeira' },
  { id: 'deZap', text: 'Essa foi de ZAP', kind: 'zoeira' },
  { id: 'correNao', text: 'Corre não!', kind: 'zoeira' },
  { id: 'naoDa', text: 'Não dá, parceiro', kind: 'zoeira' },
  // pacote extra (loja)
  { id: 'xMarreco', text: 'Marreco!', kind: 'zoeira', pack: 'extra' },
  { id: 'xPato', text: 'Caiu como um pato', kind: 'zoeira', pack: 'extra' },
  { id: 'xVoltaCasa', text: 'Volta pra casa!', kind: 'zoeira', pack: 'extra' },
  { id: 'xEscola', text: 'Truco se aprende na escola da vida', kind: 'zoeira', pack: 'extra' },
  { id: 'xMolhado', text: 'Tá molhado, parceiro?', kind: 'zoeira', pack: 'extra' },
  { id: 'xPeixe', text: 'Peixe grande na rede!', kind: 'zoeira', pack: 'extra' },
  { id: 'xCafe', text: 'Bota mais um café aí', kind: 'zoeira', pack: 'extra' },
  { id: 'xTremeu', text: 'A mão tremeu, hein?', kind: 'zoeira', pack: 'extra' },
];

export const PHRASE_BY_ID: Record<string, Phrase> = Object.fromEntries(PHRASES.map((p) => [p.id, p]));

export function phraseText(id: string): string {
  return PHRASE_BY_ID[id]?.text ?? id;
}
