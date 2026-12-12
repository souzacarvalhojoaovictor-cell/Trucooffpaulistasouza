# Correção do ajuste anterior (loja rotativa e inventário)

Onde este divergir do anterior, vale este:

1. Inventário como coleção:
   - Mostra TODOS os itens existentes no jogo, por categoria.
   - Itens que o jogador possui: coloridos, tocáveis para equipar.
   - Itens que ainda não possui: em cinza/silhueta, com nome e
     raridade visíveis, mas sem poder equipar.
   - Contador de coleção por categoria e total (ex.: "Avatares
     23/120", "Coleção 87/312"), com barra de progresso.
   - Opcional: conquista ao completar uma categoria e ao completar
     a coleção inteira.

2. Sorteio da loja do dia e da semana:
   - Totalmente aleatório, com peso por raridade: quanto mais raro,
     menor a chance (ex.: comum 50%, incomum 28%, raro 14%,
     épico 6%, lendário 2%; a da semana mantém pelo menos 1 épico
     ou lendário).
   - O sorteio NÃO exclui itens que o jogador já tem. Pode vir
     item repetido, inclusive se faltarem poucos para completar a
     coleção.
   - Não repetir o mesmo item duas vezes na mesma loja.

3. Item já comprado na loja:
   - Cada item só pode ser comprado uma vez.
   - Se aparecer na loja um item que o jogador já tem, ele fica em
     preto e branco, com um carimbo "COMPRADO" inclinado por cima,
     e o botão de compra fica desabilitado.
