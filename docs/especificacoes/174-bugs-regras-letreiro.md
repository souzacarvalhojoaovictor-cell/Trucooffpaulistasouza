# Pedido 174 — dois bugs (texto na íntegra)

Dois bugs:

1) Botões de "Regras da sala" (offline e online, mesma tela):
- Toque falha: às vezes não seleciona; tocar no "i" às vezes seleciona, às vezes abre a explicação; tocar em cima do texto (ex. "Sem Correr") às vezes não faz nada.
- Corrija: o botão inteiro, incluindo o texto, seleciona/desseleciona (nenhum elemento interno pode engolir o toque). O "i" fica fora do botão, à direita, com área própria de pelo menos 44x44 px, e só abre a explicação. Botão com altura mínima de 44 px.
- Um único disparo por toque (sem somar touch + click, sem alternar duas vezes), e rolar a lista não conta como toque.

2) Faixa de evento (letreiro de Ano Novo) na home continua tremendo muito:
- Animação só com transform: translate3d, uma única animação contínua em CSS, sem atualizar posição por JS nem re-renderizar o componente durante o movimento.
- Meça a largura do texto uma vez (e só de novo se o texto mudar), duplique o conteúdo para o loop emendar sem pulo, will-change: transform.
- Confira no iPhone (PWA na tela inicial) que fica liso.

(Aprovação: "Pode aplicar a correção dos bugs".)
