# Ajustes testando a build publicada (mesa e loja)

1. Sobreposições na mesa:
   - Cartas jogadas não podem encavalar com o monte/vira nem entre
     si. Reservar um espaço fixo para o monte + vira (num canto do
     centro) e posições próprias para a carta jogada de cada
     jogador, sempre visíveis por inteiro.
   - As cartas viradas na mão dos bots não podem cobrir a carta que
     eles jogaram.
   - O avatar/nome do jogador não pode cobrir a borda da mesa nem
     outros textos.
   - Testar em telas de iPhone pequenas e grandes (ex.: 375x667 e
     430x932) e corrigir qualquer elemento sobrando para fora ou por
     cima de outro, em todas as telas do jogo.

2. Loja, bug visual: a barra de categorias está cortada (só aparece
   o topo dos botões). Corrigir altura e rolagem horizontal.

3. Loja, nomes dos itens: nome de avatar precisa combinar com o
   desenho (ex.: "Bia Malandra" está num avatar masculino de barba).
   Aplicar a mesma regra masculino/feminino/neutro dos bots aos
   itens da loja.

4. Loja rotativa, sem catálogo fixo:
   - LOJA DO DIA: ~6 itens, trocam todo dia à meia-noite (horário
     local). Maioria comum/incomum, com chance de raro.
   - LOJA DA SEMANA: ~8 itens, trocam toda segunda à meia-noite.
     Sempre inclui pelo menos 1 épico ou lendário, e tem chance
     maior de kits de manilha e itens animados.
   - Nada fica à venda fixo. Todos os itens do catálogo (todas as
     categorias, inclusive kits) entram no rodízio.
   - A seleção é sorteada por data com semente fixa, para ser a
     mesma toda vez que abrir no mesmo dia/semana, mesmo offline.
   - Itens que o jogador já possui não aparecem no sorteio.
   - Mostrar contagem regressiva ("Nova loja em 5h 12min").
   - O Inventário continua mostrando tudo o que o jogador já comprou.
