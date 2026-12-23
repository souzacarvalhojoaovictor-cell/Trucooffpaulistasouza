# Pedido 176 — dois ajustes (texto na íntegra)

Dois ajustes:

1) Bug visual: manilha do kit Fundador, o carimbo de uma das faixas aparece por baixo das cartas.
- Contexto: offline 2x2 com Mão de 4, Vira Escondida e Sem Correr. Não acontecia antes; provável causa a Mão de 4 (layout com 4 cartas) ou a Vira Escondida.
- Corrija a camada para o carimbo e as faixas ficarem sempre por cima da carta, em qualquer combinação de regras e número de cartas.

2) Sinais dos bots quando a manilha ainda é desconhecida (Vira Escondida, e qualquer regra em que a vira muda ou aparece depois, como Vira Giratória):
- Antes de a vira aparecer, o bot não sinaliza manilha nem "não tenho nada"; só sinaliza o que é certo (ex.: carta forte que vale independente da vira), ou espera.
- Quando a vira aparece (ou muda), o bot pode sinalizar de novo com a informação nova: a manilha que tiver, ou "nada" se for o caso.
- O jogador também pode sinalizar de novo depois da vira, mesmo já tendo sinalizado antes (respeitando o limite de sinais da mão).
- Confira se os bots já fazem isso; ajuste só o que faltar. Sinais sempre verdadeiros e só entre parceiros.
