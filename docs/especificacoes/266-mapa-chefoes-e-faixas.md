# Pedido 266: chefões no mapa (Rosa, Barão) e faixa do mundo sobre a coroa

Texto do pedido (literal):

> Bugs no mapa da Jornada:
>
> 1) Avatar dos chefões no mapa está errado: Dona Rosa aparece sem a rosa e de camiseta branca; Barão Carteado aparece com a cartola deslocada pra direita, fora da cabeça. Na folha de revisão os dois estão certos, então o mapa renderiza o avatar do bot por outro caminho (encaixes antigos / sem itens). Fazer o mapa usar exatamente o mesmo avatar completo do bot (mesmos itens e encaixes da folha), inclusive na versão cinza de chefão bloqueado. Conferir todos os chefões dos 2 mundos e qualquer outra tela com avatar de bot (início da partida, mesa, resultado).
>
> 2) Sobreposições:
> - A medalha "Marco de estrelas" (90) fica em cima do nó da Dona Rosa, cobrindo nome e estrelas.
> - A faixa "Mundo 3 · Vença o chefão" cobre a coroa do nó do Barão Carteado.
> Reposicionar marcos e faixas pra nunca encostar em nó, coroa, nome ou estrela de fase. Conferir os 2 mundos inteiros.
>
> Testes e build passando, e publica.
>
> Já também me manda outra folha com o atual de todos os bots, como eles estão no jogo.

## Causas

- O mapa usa o mesmo montador das outras telas. Até a v1.66.6, o cache do app segurava o items.json antigo
  (corrigido na v1.66.7). O site publicado, aberto num navegador limpo, já mostrava a Rosa completa e o marco
  fora do nó. Mesmo assim havia três defeitos reais:
  - Dona Rosa e Mestre Sem Nome: o traje antigo só pintava a faixa de baixo, e a camiseta padrão aparecia nos ombros.
  - Barão: a cartola era a peça do desenho antigo, que não está no molde do catálogo, e ficava à direita da cabeça.
  - Faixa do próximo mundo: ficava a uma distância fixa do topo e encostava na coroa do chefão.

## Correção

- Rosa: peça de cabeça (rosa) e blusa vinho com colar, no molde da camisa social.
- Barão: Cartola do Barão (versão da Cartola do catálogo, faixa dourado-escura), monóculo e bigode como peça de
  rosto, e traje separado.
- Sem Nome: capuz e venda como peça de cabeça, quimono cinza-escuro no molde do Quimono negro.
- Mapa com mais folga no topo. A conferência automática (2 mundos, 390 e 430 px, 1 a 3 estrelas) confirma que
  marcos, faixa e letreiro não encostam em nenhum nó, coroa, nome ou estrela.
- A versão cinza do chefão bloqueado usa o mesmo avatar com filtro cinza.
