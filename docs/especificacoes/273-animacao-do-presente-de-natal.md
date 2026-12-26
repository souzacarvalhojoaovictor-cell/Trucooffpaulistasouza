# Pedido 273: animação do presente de Natal + código da conta de teste

Texto do pedido (literal):

> Complemento ao código de Natal da @nineiva: animação especial ao resgatar.
>
> Sequência (estilo da animação da rosa, ~6–8 s no total, toque na tela pula pro final):
> 1) Fundo escurece e começa a cair neve suave.
> 2) Uma folha de papel VERMELHA (textura leve de papel, bordas levemente irregulares, talvez um detalhe dourado fino na borda) sobe de baixo e para no centro.
> 3) Flocos de neve brancos caem e vão se juntando sobre a folha, formando o texto em branco frase por frase (não letra por letra), com um brilho sutil quando cada frase se completa. Texto:
>    (a mensagem do pedido 272)
>    Fonte legível, tamanho que caiba no celular sem rolar.
> 4) Com o texto completo, o trenó do Papai Noel com as renas passa no céu (atrás ou acima da folha), da esquerda pra direita, deixando um rastro dourado/estrelado.
> 5) Depois aparece a lista dos itens ganhos e o botão de fechar.
>
> Sem emoji, desenho no estilo do jogo.
>
> Conta teste: gerar um SEGUNDO código, uso único, válido só para o uid de teste (ceNPAXGhZHcbXaOq3UT6rUPgfLM2), com os mesmos itens, a mesma animação e a mesma mensagem, pra eu conferir antes de passar o da Nicole. Só os hashes no repo.
>
> Testes e build passando, publica e me manda os dois códigos.

## Feito

- `NatalGift.tsx`, cerca de 8 s; um toque pula para o final:
  1. A tela escurece e começa a nevar.
  2. A folha vermelha sobe de baixo. Tem textura de papel, bordas irregulares e um filete dourado.
  3. Os flocos caem e formam cada frase, uma de cada vez, com um brilho quando ela se completa.
  4. O trenó com duas renas cruza o céu, deixando um rastro dourado estrelado.
  5. Aparecem a lista de itens, baús e moedas e o botão Fechar.
- Segundo código: uso único, só para a conta de teste, com os mesmos itens, a mesma mensagem e a mesma animação.
- Prévia só no servidor de desenvolvimento: ?natalgift.
