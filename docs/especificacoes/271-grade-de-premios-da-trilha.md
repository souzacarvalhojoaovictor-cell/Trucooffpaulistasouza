# Pedido 271: grade de prêmios da trilha de evento

Texto do pedido (literal):

> 1) Bug no grid de prêmios da Trilha de Natal (e qualquer trilha de evento): os nomes dos prêmios ficam sobrepostos às imagens ("Grito de Natal", "Verso Trenó na Lua", "Noite Feliz + Baú Lendário", "Mesa de Natal"). Imagem em cima, nome embaixo, sem nunca encostar; reduzir a imagem se precisar e o nome quebrar em até 2 linhas. Os flocos de neve decorativos não podem passar por cima dos textos. A descrição da trilha ("Vença as fases, junte biscoitos... quanto melhor o prêmio, mais…") está cortada: mostrar o texto inteiro.

## Causa e correção

- Causa: a miniatura do grito (e de outros itens) era maior que a caixa da imagem, e a caixa deixava transbordar (overflow visível). O nome ficava por baixo da miniatura.
- Correção:
  - A caixa da imagem agora corta o que passar dela, com a miniatura limitada a 56 × 40 px.
  - O nome fica embaixo, em até 2 linhas.
  - Cartões, fases e a descrição da trilha ganharam fundo quase opaco, então os flocos não aparecem por cima dos textos.
  - A descrição aparece inteira.
