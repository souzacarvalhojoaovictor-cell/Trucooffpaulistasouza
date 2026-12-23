# Pedido 181 — layout da mesa: mão e faixa do jogador (texto na íntegra)

Bugs de layout na mesa (offline 2x2, Mão de 4 + Duas Viras + Mão de Ferro Sempre):

1) A mesa muda de tamanho quando a mão passa de 4 para 3 cartas (mesmo problema antigo de quando saía ponto). A área da mão do jogador tem altura fixa, independente de quantas cartas tem; a mesa nunca redimensiona durante a partida.

2) A barra do jogador (avatar + nome + título) pula: fica centralizada quando não há etiqueta à direita e vai para a esquerda quando aparece etiqueta ("MÃO DE FERRO", "Ganhamos a mão…"). Posição fixa sempre; a etiqueta ocupa um espaço reservado à direita.

3) Quando a etiqueta da direita é grande (ex.: explicação da Mão de Ferro, "Ganhamos a mão: +1 pra nós"), a barra encolhe e o título "Desenvolvedor" cobre o nome. O nome tem prioridade: o título encolhe primeiro e, se não couber, some enquanto a etiqueta estiver aberta. A etiqueta quebra em 2 linhas em vez de espremer a barra.

Pode publicar.
