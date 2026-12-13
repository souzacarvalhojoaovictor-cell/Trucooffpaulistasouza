# 31 — IA: leitura de jogo pelas cartas descartadas (inferência)

Pedido do usuário, na íntegra:

IA: LEITURA DE JOGO PELAS CARTAS DESCARTADAS (inferência)

Hoje os bots estimam as cartas dos outros só pelo que ainda não
apareceu. Quero que eles DEDUZAM a partir do comportamento, como um
jogador experiente:

1. Dedução pelo descarte:
   - Quando um jogador joga uma carta numa rodada que ele não tinha
     como vencer (ou que o parceiro já estava ganhando), a suposição
     racional é que ele jogou a MAIS FRACA. Logo, as cartas que ainda
     tem tendem a ser MAIS FORTES que a descartada.
     Ex.: adversário jogou o Zap, eu queimei um 3 com 2 cartas na
     mão → "o resto dele deve ser maior que um 3 (manilha?)". Se eu
     pedir truco depois, isso reforça a leitura.
   - Quando um jogador vence usando uma carta alta sem necessidade,
     ou joga carta alta cedo, isso também é informação.

2. Desconfiança (contra-leitura):
   - O jogador pode queimar carta alta de propósito para blefar.
     Bots melhores levam isso em conta pelo histórico do jogador
     (mãos mostradas, blefes revelados no fim das mãos trucadas).

3. Como implementar: na simulação (Monte Carlo) das mãos possíveis,
   dar mais peso às mãos coerentes com o comportamento observado
   (ex.: mãos em que a carta descartada era de fato a mais fraca),
   em vez de tratar todas as mãos possíveis como igualmente
   prováveis. A força desse ajuste depende do nível:
   - Fácil: não deduz.
   - Médio: dedução simples (descarte = carta mais fraca).
   - Difícil: dedução completa + combina com truco, sinais vistos
     e frases do chat.
   - Mestre: tudo do Difícil + contra-leitura pelo perfil do
     jogador (se ele costuma queimar alto para blefar, a dedução
     pesa menos).

4. Vale para TODOS: os bots leem o humano e também uns aos outros.

5. Testes com cenários:
   - Humano queima um 3 numa rodada perdida e depois pede truco →
     Mestre/Difícil estimam mão forte e ficam mais propensos a
     correr do que no mesmo cenário sem o descarte.
   - Jogador com histórico de blefe por descarte → o Mestre reduz a
     confiança na dedução.

Continua valendo a regra de honestidade: nada de olhar cartas
escondidas. Tudo vem do que aconteceu na mesa.
