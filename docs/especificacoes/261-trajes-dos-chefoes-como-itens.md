# Pedido 261: trajes dos chefões como itens de verdade, peças no lugar

Texto do pedido (literal):

> Revisei os 39 bots/chefões um por um. Corrigir:
>
> Causa provável: os itens exclusivos de bots não estão no catálogo com os pontos de encaixe de cabeça/rosto/roupa. Transformar todos em itens de verdade do catálogo (encaixe, camada e recorte de cabelo iguais aos itens normais), podendo continuar exclusivos de bots.
>
> Errados:
> - evento-noel: gorro grande e baixo cobrindo os olhos; barba branca colada por cima da boca como máscara (tem que encaixar no queixo/bochechas e deixar a boca); pedaço vermelho cortado embaixo.
> - lendas-rei: coroa flutuando acima da cabeça e cortada no topo do círculo; assentar na cabeça.
> - cassino-coringa: pontas do chapéu cortadas no topo; óculos escuros mais largos que o rosto, passando do lado direito.
> - cassino-roleta: brincos dourados flutuando soltos dos dois lados; prender na orelha.
> - salao-banqueira: brincos verdes flutuando soltos; prender na orelha.
> - salao-comendador: cartola cortada no topo do círculo.
> - natal-boneco: nariz de cenoura na bochecha, espetado para fora; colocar no nariz.
> - natal-rena: nariz vermelho na bochecha; colocar na ponta do nariz.
> - natal-coral: pompons brancos dos protetores de orelha flutuando fora da cabeça; encaixar sobre as orelhas.
> - natal-duende e natal-chefe-duende: orelha pontuda solta do lado direito, longe da cabeça; encaixar no lugar da orelha.
> - natal-mamae: óculos mais largos que o rosto, saindo pela direita.
> - av12: perdeu os óculos escuros que tinha no desenho antigo; conferir se deve ter.
>
> Os demais estão ok. Depois de corrigir, revise todos de novo em tamanho grande (nada flutuando, fora do lugar, maior que o rosto ou cortado pelo círculo) e mande a folha antes | depois só dos que mudaram. Testes e build passando, e publica.

## Causa

O traje de cada chefão era UM item só: o enfeite inteiro do desenho antigo, copiado por cima do rosto novo.
O enfeite foi desenhado para o rosto antigo, de frente (orelha e brinco dos dois lados, nariz no meio), mas o
rosto é de 3/4 (só a orelha esquerda aparece e o nariz fica à direita). Além disso, ele não tinha encaixe,
camada nem recorte de cabelo.

## Correção

- Cada traje foi separado em peças de cabeça / rosto / roupa, no mesmo formato dos itens do catálogo (só bots).
- Onde já existe peça equivalente no catálogo, ela é usada: Coroa cravejada (Rei), Cartola (Comendador),
  Gorro de Noel (Noel), Óculos redondo (Mamãe Noel), Óculos de sol (Coringa e av12).
- Narizes (cenoura, rena) na ponta do nariz; brincos na orelha esquerda (na Roleta, por cima do cabelo que
  cobre a orelha); orelha de duende sobre a orelha; protetores sobre a orelha e na lateral da cabeça;
  chapéu do Coringa com as pontas dentro do círculo.
- Noel: barba redonda do próprio personagem (no queixo, boca livre) e casaco no molde da jaqueta do catálogo.
- Mamãe Noel com cabelo que não cobre o olho (as duas lentes aparecem).
- av12 volta a ter os óculos escuros (a tabela de conversão também dá os óculos a quem tinha esse avatar).
