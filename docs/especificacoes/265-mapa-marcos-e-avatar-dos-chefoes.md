# Pedido 265: marco de estrelas em cima do chefão + chefão sem itens no mapa

Texto do pedido (literal):

> Bugs no mapa da Jornada (Mundo 2, print da fase 30):
>
> 1) Sobreposição: a medalha "Marco de estrelas" (90) está desenhada em cima do nó do chefão Dona Rosa, cobrindo o nome dela e as estrelas. Reposicionar os marcos de estrelas para nunca encostar em nenhum nó, nome ou estrela de fase (deslocar pro lado livre do caminho). Conferir todos os marcos dos 2 mundos.
>
> 2) Avatar do chefão no mapa: a Dona Rosa aparece sem os itens (sem a rosa na orelha e com camiseta branca padrão, sem a roupa vinho). Na folha de revisão ela está completa, então o mapa da Jornada deve renderizar o avatar do bot por outro caminho que ignora os itens. Fazer o mapa usar o mesmo avatar completo do bot (com todos os itens), e conferir todos os chefões do mapa e qualquer outra tela que mostre avatar de bot (início da partida, mesa, resultado).

## Causas

1. O marco ficava no meio do trecho entre duas fases, deslocado 18% para o lado, sem olhar o que havia ali.
   O nó do chefão é maior e caía embaixo do marco.
2. O avatar não seguia outro caminho: todas as telas usam o mesmo montador. O service worker guarda a pasta
   do avatar novo em modo "CacheFirst" e o endereço não mudava entre versões. No aparelho, o items.json antigo
   (anterior aos itens dos chefões) continuava sendo usado, e item desconhecido é ignorado: o chefão aparecia
   de camiseta padrão. A folha de revisão lia o arquivo novo direto, por isso aparecia completo.

## Correção

1. O mapa mede os nós (com nome e estrelas), o alfinete do jogador, o portal e o letreiro, e coloca cada marco no
   lugar livre mais próximo do seu trecho, do lado de fora do caminho, sem encavalar com outro marco.
   Conferido nos 2 mundos, em 390 e 430 px de largura, com 1, 2 e 3 estrelas por fase: nenhuma sobreposição.
2. items.json e os modelos do avatar novo levam a versão do app no endereço (?v=...): cada versão busca os
   arquivos novos. Isso vale para o mapa, o início da partida, a mesa, o resultado e todas as outras telas.
