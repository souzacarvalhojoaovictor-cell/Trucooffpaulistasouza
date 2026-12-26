# Pedido 272: código de presente de Natal para a @nineiva

Texto do pedido (literal):

> 2) Código de presente para a @nineiva (Nicole): ela não conseguiu jogar o evento de Natal a tempo.
>    - Uso único, válido só para a conta nineiva (só o hash no repo, como nos outros códigos).
>    - Dá TODOS os itens cosméticos do evento de Natal: todos os prêmios da Trilha de Natal (títulos, gritos, versos, mesa, cartas etc.) e todos os prêmios das fases do evento ("Feliz Natal", "Naipes de Bala" e os demais). Pode incluir os baús e moedas da trilha também. Me mande a lista do que entrou.
>    - Não pode depender do evento estar ativo: tem que funcionar depois de 30/12.
>    - Ao resgatar, mostrar uma tela especial com este texto:
>
>      (mensagem de Natal: fica cifrada no código-fonte, só quem digita o código lê)
>
> Testes e build passando, publica e me manda o código.

## Feito

- No repositório ficam só o hash do código, o hash do usuário e o bilhete cifrado com o próprio código (AES-GCM, como o da Primeira Dama).
  O código em claro fica só no scratchpad, fora do commit.
- Vale uma vez só no jogo inteiro, com a trava na nuvem, e só para a conta "nineiva". Para as outras contas é um código inválido.
- Não depende da data do evento.
- Itens:
  - Frases Feliz Natal, Naipes de Bala, Time Duendes, Frente Cartão de Natal, Nome Nevado e Moldura Pisca-Pisca;
  - Gorro de Noel, Kit Natal do Zap, Título Ajudante do Noel e Grito Sino de Natal;
  - Versos Trenó na Lua e Noite Feliz, e Mesa de Natal.
- Também entram 760 moedas (150 da trilha + 610 das fases) e os baús Incomum, Raro e Lendário.
