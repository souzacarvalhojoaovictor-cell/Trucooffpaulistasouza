# Bugs vistos jogando a build publicada (antes de seguir)

Continua de onde parou (loja: inventário como coleção, depois o
resto da parte 1).

Antes de seguir, confira e corrija estes bugs que vi jogando a
build publicada (alguns podem já ter sido resolvidos no ajuste de
layout; confirme cada um com print):

MANILHA SEM DESTAQUE
- Manilha comum na minha mão aparecia sem borda dourada. Ex.: vira
  Q, manilha K, eu com o K de copas: carta normal, sem borda.
  Conferir para os 4 naipes e na mão de 11.

NOMES QUE NÃO APARECEM
- Em várias partidas apostadas, a etiqueta de nome de um ou mais
  bots aparece vazia (só a pílula escura, sem texto). Pode ser o
  efeito de nome (dourado/arco-íris) deixando o texto invisível.

SOBREPOSIÇÕES
- A etiqueta "Apostado · Mestre" fica atrás do avatar do bot de
  cima e aparece cortada ("Apos… estre"). Mudar de lugar.
- A moldura animada de cartas orbitando, no bot de cima, invade a
  etiqueta e o placar.
- A carta jogada pelo bot de cima fica coberta pelas cartas viradas
  da mão dele.
- A carta jogada pelo bot da direita cobre o avatar e o nome dele
  ("reno" em vez de "Breno"); a animação de jogar passa por cima.
- Cartas jogadas encavalando com o monte e a vira; a carta do bot
  de baixo cobriu a etiqueta "Manilha: X".
- Durante a jogada de um bot, uma carta virada cobriu a vira (não
  dava para ver qual era a manilha).

OUTROS
- No modal de truco em 2x2, não apareceu o voto do meu parceiro
  bot. Conferir se a votação está aparecendo sempre.
- Minha carta selecionada às vezes aparece pequena, inclinada e
  meio transparente. Conferir a animação de selecionar.

Depois de corrigir, jogue partidas de 1x1, 2x2 e 3x3, Normal e
Apostado (com bots usando molduras e nomes animados), e mande
prints mostrando que nada se sobrepõe e todos os nomes aparecem.
