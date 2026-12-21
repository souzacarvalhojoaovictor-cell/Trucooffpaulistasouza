# Avatares modulares (pedido 80) — PREPARAÇÃO, ainda não lançado

Nada disto aparece no jogo ainda: os avatares atuais continuam. Este documento descreve o sistema novo
de **peças encaixáveis**, o molde, o banco de peças e como adicionar peças.

## Ideia
- **Personagem (a pessoa):** vem pronto, sem raridade. É formado por formato de rosto, tom de pele,
  olhos (formato + cor), sobrancelha, nariz, boca, orelha, cabelo e barba (opcional).
  O jogador **não edita** a pessoa: desbloqueia personagens prontos (loja, baús, jogando).
- **O que veste (editável, com raridade comum → mítico):** roupa (tronco), chapéu, óculos, maquiagem,
  fundo e moldura. Personagem novo vem com **camiseta branca básica**.
- Cada peça é **masculina (m), unissex (u) ou feminina (f)**.

## Tela base e âncoras
Tudo é desenhado numa tela **512×512**, enquadrada do começo das costelas (borda de baixo) para cima.
As âncoras são fixas (arquivo `src/avatar/modular/anchors.ts`):

| Âncora | Posição (px) |
|---|---|
| Topo da cabeça | y 78 |
| Sobrancelhas | y 196 |
| Linha dos olhos | y 228 (olho esquerdo x 214, direito x 298) |
| Nariz | x 256, y 268 |
| Boca | x 256, y 312 |
| Queixo | y 356 |
| Orelhas | y 250 (x 150 e 362) |
| Pescoço | x 256, de y 340 a 410 (meia largura 38) |
| Ombros | y 420 (x 70 a 442) |

Eixo do rosto: **x = 256**. Traço: preto `#1b1414`, **7 px** em todas as peças.

As **caixas de encaixe** de cada tipo (`SLOTS`) estão desenhadas no molde:
- `docs/avatares-modulares/molde-512.png`: molde com as caixas e linhas (para conferir);
- `docs/avatares-modulares/molde-limpo-512.png`: cabeça clarinha sem marcações (para anexar na IA de imagem).

## Camadas (de trás para a frente)
fundo → cabelo de trás → tronco/roupa → pescoço/rosto → orelhas → boca → nariz → olhos → sobrancelha →
cabelo da frente → barba → maquiagem → óculos → chapéu → moldura.

O cabelo é dividido em duas peças: **de trás** (fica atrás do rosto e da roupa: cabelo longo, black)
e **da frente** (franja e topo). Orelhas são desenhadas só na metade de fora do rosto, por isso ficam
por cima dele sem cobrir o contorno.

## Cores pintadas pelo jogo
Pele, olhos e cabelo **não são desenhados com cor**: as peças de vetor usam marcadores
`{skin}` (pele), `{shade}` (sombra da pele), `{eye}` (íris) e `{hair}` (cabelo/sobrancelha/barba).
O jogo troca pela cor do personagem. Assim 1 rosto vira vários tons sem imagem nova.
Peças da IA (cabelo, barba) vêm em **cinza neutro** e o jogo tinge (multiplicação de cor).

## Distribuição ao montar personagens
Em `src/avatar/modular/compose.ts`:
- **Pele** (6 tons, Censo 2022): claros ~43% (2 tons), médios ~45% (2 tons), escuros ~12% (2 tons).
- **Sexo:** 50% feminino / 50% masculino, com peças unissex misturadas.
- **Olhos:** castanho-escuro 50%, castanho 30%, mel 10%, verde 5%, azul 5%.
- **Cabelo:** preto 45%, castanho-escuro 30%, castanho 15%, loiro 6%, ruivo 4%.
- `generatePersonas(n, rand)` monta N personagens **sem repetir combinação**.
Exemplo de 6 montados: `docs/avatares-modulares/amostra-6-personagens.png`.

## Quem faz cada peça
- **Vetor (código, `src/avatar/modular/parts.ts`):** formatos de rosto (5), orelhas (2), olhos (5),
  sobrancelhas (4), narizes (4), bocas (5) e a camiseta branca básica.
  Cabelos e barbas que estão lá são **provisórios** (`temp: true`), só para os exemplos.
- **IA de imagem:** cabelos, barbas, roupas, chapéus, óculos, maquiagem e fundos.
  Prompts prontos em `docs/avatares-modulares/prompts.md`.

## Como adicionar peças
**Vetor:** acrescente um objeto em `parts.ts` com `id`, `slot`, `sex` e o SVG interno na tela 512,
usando os marcadores de cor. Confira no molde que ele fica dentro da caixa do tipo.

**IA de imagem:**
1. Gere a folha com o prompt do tipo, anexando `molde-limpo-512.png`.
2. Importe:
   ```
   python3 scripts/importar-pecas-avatar.py folha.png --tipo cabelo-frente --sexo f --grade 3x3 \
       --nomes ondulado-curto,ondulado-medio,... [--raridade epico]
   ```
   O script recorta cada célula, tira o fundo liso, corta as sobras, encaixa na caixa do tipo
   (centralizada em x 256, presa no topo/centro/base conforme o tipo) e salva PNG 512×512
   transparente em `public/avatar-parts/<tipo>/<nome>.png`, atualizando `public/avatar-parts/manifesto.json`.
3. Confira a peça sobre o molde antes de usar.

Tipos aceitos pelo importador: `cabelo-tras`, `cabelo-frente`, `barba`, `maquiagem`, `oculos`,
`chapeu`, `roupa`, `fundo`, `moldura`.

## Próximos passos (depois da aprovação)
1. Gerar as peças de IA com os prompts e importar.
2. Ligar o sistema no jogo (avatar = pessoa + o que veste), com migração dos avatares atuais.
3. Refazer a Primeira Dama no sistema novo, mantendo exclusividade e invisibilidade.
