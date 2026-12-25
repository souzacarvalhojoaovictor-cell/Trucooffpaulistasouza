# Pedido 260: Dona Rosa com avatar antigo + olhinho da carta aberta atrasado

Texto do pedido (literal):

> Jornada, Mundo 2, primeira chefona (Dona Rosa). Dois bugs:
> 1) Avatar: a Dona Rosa aparece com o avatar ANTIGO (desde a v1.65, com o avatar novo ligado para todos). Converter para personagem + itens. Confira também todos os outros chefões, rivais e bots da Jornada, e outras telas (ranking, amigos, desafio diário, fantasma, salas), e corrija quem ainda estiver com desenho antigo.
> 2) Regra da carta à mostra (uma carta de cada jogador fica aberta) na fase dela: nos adversários a carta aberta aparece na hora, mas na MINHA mão o símbolo do olhinho, que marca qual das minhas cartas está à mostra, demora uns 3 segundos para aparecer. Nesse tempo não sei qual carta minha os outros estão vendo. O olhinho tem que aparecer junto com a distribuição das cartas. Ache a causa (animação, espera, ordem de eventos) e confira se acontece em outras fases e partidas com essa regra.
> Testes e build passando, e publica. Me diga as causas.

Pedido no meio do trabalho: "Manda uma folha com todos os bots novo e antigos".

## Causas

1. A conversão do avatar antigo para o novo (`lookFromLegacy`) só conhecia os avatares da loja/temas/Jornada
   que tinham entrada na tabela de conversão. 16 desenhos feitos só para chefões e evento (Dona Rosa, Barão,
   Madame Roleta, Coringa, Comendador, Banqueira, Mestre Sem Nome, Rei do Truco, Zé do Zap, Noel e os 6 da
   trilha de Natal) não tinham personagem novo, então o componente caía no desenho antigo. Duas telas
   (imagem de vitória e medalhas da Galeria das Lendas) desenhavam o avatar antigo direto.
2. A etiqueta/olhinho da minha carta aberta tinha atraso = fim da distribuição INTEIRA (última carta de todos
   + viradas) + 300 ms (`--open-at`), uns 3 s depois de a minha carta chegar. As cartas dos adversários
   aparecem quando cada uma chega.

## Correção

- 16 personagens novos só de bots (mesmo rosto/cabelo/fundo do antigo, com cor de pele/cabelo) + o enfeite
  do desenho antigo virou item "Traje de ..." (só bots). Fora da Coleção, loja e contagens.
- Imagem de vitória e Galeria das Lendas usam o avatar novo.
- Etiqueta da minha carta aberta: atraso = chegada da própria carta (`--arrive`) + 300 ms. Vale para todas as
  fases e salas com carta aberta (é o mesmo ponto da mesa).
