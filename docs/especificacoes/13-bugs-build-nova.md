# Bugs na build nova (aposta 50, Mestre)

Testei a build nova (aposta 50, Mestre). Continuam estes bugs:

1. NOMES SUMINDO: a etiqueta de nome fica vazia exatamente nos bots
   com moldura especial (prateada/holográfica); bot com moldura
   simples mostra o nome normal. Corrigir o efeito/estilo de nome
   dos cosméticos que deixa o texto invisível e criar um teste
   visual com todos os efeitos de nome e moldura equipados.

2. MANILHA SEM BORDA: vira K, manilha A, eu com o Ás de espadas na
   mão: sem nenhum destaque dourado. Investigar a causa (ex.: a
   checagem de manilha pode estar comparando valor/naipe errado, ou
   o destaque não é aplicado depois de ordenar/re-renderizar a mão)
   e criar teste automatizado cobrindo as 10 viras x 4 naipes.

3. ÁS DE ESPADAS COM MARCA D'ÁGUA: a carta mostra um QR code e o
   texto "www.me.uk/cards/". Substituir por um Ás de espadas limpo,
   no mesmo estilo do baralho, sem QR nem URL. O crédito do
   baralho fica só na tela de Créditos. Conferir se alguma outra
   carta tem marca ou texto parecido.

4. AVISOS DE FIM DE MÃO: o aviso "Nós +1 (correram)" e o botão
   "Mostrar a mão" ficam por cima das cartas jogadas no centro.
   Posicionar em área que não cubra cartas (ex.: faixa acima da
   mão do jogador) ou abaixar as cartas da mesa com transparência
   enquanto o aviso aparece.
