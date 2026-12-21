/** Frases prontas do chat (todos na mesa veem). */
export interface Phrase {
  id: string;
  text: string;
  kind: 'jogo' | 'zoeira';
  /** Só aparece em partidas com parceiro (2x2 / 3x3). */
  team?: boolean;
  /** Pertence ao pacote extra da loja. */
  /** Só bots usam (respostas do chat em tempo real); não aparece no seu menu. */
  bot?: boolean;
  pack?: 'extra' | 'boteco' | 'provocacao' | 'viking' | 'ninja' | 'lobisomem' | 'pirata' | 'realeza' | 'natal' | 'lenda' | 'dama' | 'fundador';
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
  // pacote Boteco (loja)
  { id: 'bDesce', text: 'Desce mais uma!', kind: 'zoeira', pack: 'boteco' },
  { id: 'bPendura', text: 'Pendura na conta', kind: 'zoeira', pack: 'boteco' },
  { id: 'bGarcom', text: 'Garçom, traz o troco dele!', kind: 'zoeira', pack: 'boteco' },
  { id: 'bSaideira', text: 'Essa é a saideira', kind: 'zoeira', pack: 'boteco' },
  { id: 'bPetisco', text: 'Pede um torresmo aí', kind: 'zoeira', pack: 'boteco' },
  { id: 'bBalcao', text: 'Aprendi no balcão', kind: 'zoeira', pack: 'boteco' },
  { id: 'bChoro', text: 'Pode chorar no balcão', kind: 'zoeira', pack: 'boteco' },
  // pacote Provocação (loja)
  { id: 'pChora', text: 'Chora não!', kind: 'zoeira', pack: 'provocacao' },
  { id: 'pFantastico', text: 'Pede música no Fantástico', kind: 'zoeira', pack: 'provocacao' },
  { id: 'pManual', text: 'Quer que eu empreste o manual?', kind: 'zoeira', pack: 'provocacao' },
  { id: 'pTreino', text: 'Isso foi treino?', kind: 'zoeira', pack: 'provocacao' },
  { id: 'pCafe', text: 'Vai tomar um café e volta', kind: 'zoeira', pack: 'provocacao' },
  { id: 'pSacola', text: 'Pega a sacola e vai', kind: 'zoeira', pack: 'provocacao' },
  { id: 'pFreguês', text: 'Freguês de caderneta', kind: 'zoeira', pack: 'provocacao' },
  // pacote Grito Viking (coleção Viking)
  { id: 'vOdin', text: 'Por Odin!', kind: 'zoeira', pack: 'viking' },
  { id: 'vSkal', text: 'Skål!', kind: 'zoeira', pack: 'viking' },
  { id: 'vValhalla', text: 'Rumo a Valhalla!', kind: 'zoeira', pack: 'viking' },
  { id: 'vEscudos', text: 'Escudos ao alto!', kind: 'jogo', team: true, pack: 'viking' },
  { id: 'vSaque', text: 'Esse truco vai pro saque!', kind: 'zoeira', pack: 'viking' },
  { id: 'vRemem', text: 'Remem, remem!', kind: 'zoeira', pack: 'viking' },
  { id: 'vDeuses', text: 'Que os deuses decidam', kind: 'zoeira', pack: 'viking' },
  { id: 'nViu', text: 'Nem me viu chegar', kind: 'zoeira', pack: 'ninja' },
  { id: 'nSombras', text: 'Golpe nas sombras!', kind: 'zoeira', pack: 'ninja' },
  { id: 'nSilencio', text: 'Silêncio… e truco', kind: 'zoeira', pack: 'ninja' },
  { id: 'nFumaca', text: 'Sumi na fumaça', kind: 'zoeira', pack: 'ninja' },
  { id: 'nClan', text: 'Pelo clã!', kind: 'jogo', team: true, pack: 'ninja' },
  { id: 'nLamina', text: 'Lâmina afiada, parceiro', kind: 'zoeira', pack: 'ninja' },
  { id: 'lAuu', text: 'Auuuuuu!', kind: 'zoeira', pack: 'lobisomem' },
  { id: 'lLua', text: 'Lua cheia, mão cheia', kind: 'zoeira', pack: 'lobisomem' },
  { id: 'lFaro', text: 'Senti o cheiro do blefe', kind: 'zoeira', pack: 'lobisomem' },
  { id: 'lAlcateia', text: 'Força da alcateia!', kind: 'jogo', team: true, pack: 'lobisomem' },
  { id: 'lPresa', text: 'Caiu na minha garra', kind: 'zoeira', pack: 'lobisomem' },
  { id: 'lMeiaNoite', text: 'Meia-noite chegou', kind: 'zoeira', pack: 'lobisomem' },
  { id: 'pArrr', text: 'Arrr!', kind: 'zoeira', pack: 'pirata' },
  { id: 'pTesouro', text: 'Ao tesouro!', kind: 'zoeira', pack: 'pirata' },
  { id: 'pPrancha', text: 'Pra prancha com ele!', kind: 'zoeira', pack: 'pirata' },
  { id: 'pAbordar', text: 'Abordar!', kind: 'jogo', team: true, pack: 'pirata' },
  { id: 'pRum', text: 'Mais rum pra mesa!', kind: 'zoeira', pack: 'pirata' },
  { id: 'pMapa', text: 'O X marca o zap', kind: 'zoeira', pack: 'pirata' },
  { id: 'rCurvem', text: 'Curvem-se!', kind: 'zoeira', pack: 'realeza' },
  { id: 'rDigno', text: 'Isso é digno da coroa', kind: 'zoeira', pack: 'realeza' },
  { id: 'rPlebe', text: 'A plebe não entende', kind: 'zoeira', pack: 'realeza' },
  { id: 'rCorte', text: 'Pela corte!', kind: 'jogo', team: true, pack: 'realeza' },
  { id: 'rBanca', text: 'A casa sempre ganha', kind: 'zoeira', pack: 'realeza' },
  { id: 'rJoia', text: 'Mão de diamante', kind: 'zoeira', pack: 'realeza' },
  // evento de Natal (pedido 32.1)
  { id: 'nHoho', text: 'Ho ho ho!', kind: 'zoeira', pack: 'natal' },
  { id: 'nPresente', text: 'Presente pra mim?', kind: 'zoeira', pack: 'natal' },
  { id: 'nCarvao', text: 'Esse aí vai ganhar carvão!', kind: 'zoeira', pack: 'natal' },
  { id: 'nRenas', text: 'Segura as renas!', kind: 'jogo', pack: 'natal' },
  { id: 'nFeliz', text: 'Feliz Natal, mesa!', kind: 'zoeira', pack: 'natal' },
  // pedido 55: pacote mítico da Lenda do Truco
  { id: 'lCurvem', text: 'Curvem-se à Lenda!', kind: 'zoeira', pack: 'lenda' },
  { id: 'lMesa', text: 'Essa mesa é minha', kind: 'zoeira', pack: 'lenda' },
  { id: 'lRei', text: 'Derrubei o Rei, imagina você', kind: 'zoeira', pack: 'lenda' },
  { id: 'lHistoria', text: 'Isso aqui vai pra história', kind: 'jogo', pack: 'lenda' },
  { id: 'lTrono', text: 'Sobe no trono quem tem coragem', kind: 'jogo', pack: 'lenda' },
  { id: 'lAplausos', text: 'Pode aplaudir', kind: 'zoeira', pack: 'lenda' },
  // pedido 70: Primeira Dama (só quem tem o kit)
  // pedido 82: Fundador (só quem tem o kit)
  { id: 'fBeta', text: 'Eu tava aqui na versão beta', kind: 'zoeira', pack: 'fundador' },
  { id: 'fAta', text: 'Assina a ata e desce', kind: 'zoeira', pack: 'fundador' },
  { id: 'fEstatuto', text: 'Tá no estatuto: truco se aceita', kind: 'jogo', pack: 'fundador' },
  { id: 'fSocio', text: 'Sócio fundador não corre', kind: 'jogo', pack: 'fundador' },
  { id: 'fCasa', text: 'Bem-vindo ao meu clube', kind: 'zoeira', pack: 'fundador' },
  { id: 'fSelo', text: 'Selado e carimbado!', kind: 'zoeira', pack: 'fundador' },
  { id: 'dComigo', text: 'Tá comigo, amor', kind: 'jogo', pack: 'dama' },
  { id: 'dConfia', text: 'Confia no pai', kind: 'jogo', pack: 'dama' },
  { id: 'dPorVoce', text: 'Esse eu faço por você', kind: 'jogo', pack: 'dama' },
  { id: 'dApaixonada', text: 'Desce, que eu tô apaixonada', kind: 'zoeira', pack: 'dama' },
  { id: 'dFofinha', text: 'Fofinha não corre', kind: 'zoeira', pack: 'dama' },
  { id: 'dCoracao', text: 'Roubei seu coração e a rodada', kind: 'zoeira', pack: 'dama' },
  { id: 'dBeijo', text: 'Manda um beijo pro perdedor', kind: 'zoeira', pack: 'dama' },
];

// respostas dos bots no chat em tempo real
PHRASES.push(
  ...([
    ['rDesceEntao', 'Desce então!'],
    ['rVai', 'Vai, parceiro!'],
    ['rConfio', 'Tranquilo, eu seguro'],
    ['rFechou', 'Fechou!'],
    ['rTranquilo', 'Tranquilo, acontece'],
    ['rValeu', 'Valeu!'],
    ['rBlefe', 'Isso aí é blefe!'],
    ['rCalma', 'Calma, calma…'],
    ['rPensa', 'Deixa eu pensar…'],
    ['rVeremos', 'Veremos…'],
    ['rSorteNao', 'Sorte nada, é talento'],
    ['rHaha', 'Hahaha'],
    ['rTremeu', 'Tremeu, né?'],
  ] as const).map(([id, text]) => ({ id, text, kind: 'jogo' as const, bot: true })),
);

export const PHRASE_BY_ID: Record<string, Phrase> = Object.fromEntries(PHRASES.map((p) => [p.id, p]));

export function phraseText(id: string): string {
  return PHRASE_BY_ID[id]?.text ?? id;
}
