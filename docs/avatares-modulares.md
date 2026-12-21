# Avatares modulares (pedidos 80 e 81) — PREPARAÇÃO, ainda não lançado

Nada disto aparece no jogo ainda: os avatares atuais continuam. Este documento descreve o sistema novo
de **peças encaixáveis**, o molde, o banco de peças e como adicionar peças.

## Ideia
- **Personagem (a pessoa):** vem pronto, sem raridade. É formado por formato de rosto, tom de pele,
  olhos (formato + cor), sobrancelha, nariz, boca, orelha, cabelo e barba (opcional).
  O jogador **não edita** a pessoa: desbloqueia personagens prontos (loja, baús, jogando).
- **O que veste (editável, com raridade comum → mítico):** roupa (tronco), chapéu, óculos, maquiagem,
  fundo e moldura. Personagem novo vem com **camiseta branca básica**.
- Cada peça é **masculina (m), unissex (u) ou feminina (f)**.

## Tela base, rostos e contorno (pedido 81)
Tela **512×512**, enquadrada do começo das costelas para cima. Eixo x = 256. Traço preto `#1b1414`, 7 px.

**5 formatos de rosto** (`src/avatar/modular/geometry.ts`, `FACES`): redondo, oval, longo, quadrado e
coração. Cada um define seu contorno: topo, meia-largura nas **têmporas (y 196)**, **bochechas (y 258)**,
**mandíbula (y 318)** e queixo. Valores em `docs/avatares-modulares/contornos.json`.

**Cabelo e barba se ajustam ao contorno** (`hair.ts`): a borda de dentro do cabelo fica dentro do rosto e a de
fora, fora; a barba vai do contorno (por fora) até a linha das bochechas. Checagem automática em
`tests/avatar-modular.test.ts` para TODAS as combinações formato × cabelo × barba: nenhum ponto do contorno
pode ficar sem cabelo (do topo até onde o cabelo desce) nem sem barba (da bochecha ao queixo).

Âncoras fixas (`anchors.ts`): sobrancelhas y 198, olhos y 234 (x 212 e 300), nariz y 272, boca y 320,
pescoço mais curto e largo (meia largura 52, até a gola em y 400). A sombra do queixo no pescoço usa
um tom proporcional à pele (sempre ~10% mais escuro).

- `docs/avatares-modulares/molde-512.png`: os 5 contornos sobrepostos com as âncoras e as caixas;
- `docs/avatares-modulares/molde-limpo-512.png`: rosto oval clarinho (para anexar na IA de imagem).

## Expressões (`features.ts`)
- **Cara padrão fixa** por personagem, ligada à personalidade/nome: malandro, desconfiado, convencido,
  sorridente, sério (blefador). Usada parada: menu, perfil, coleção, mesa.
- **Reações na partida** (~1,5 s, `REACTION_MS`), trocando só olhos, sobrancelhas e boca: pediu truco
  (confiante), recebeu truco (desconfiado), ganhou rodada (sorriso), perdeu rodada (careta), ganhou
  partida (comemorando), perdeu partida (bravo), correu (sem graça). Valem para jogador, bots e online;
  desligar animações nos Ajustes desativa (ao ligar no jogo).
- Folha: `docs/avatares-modulares/folha-reacoes.png`. Exemplos: `amostra-6-personagens.png`.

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
- **Vetor (código):** rostos (5, `geometry.ts`), orelhas, olhos (5), sobrancelhas (4), narizes (4),
  bocas (4) com as expressões (`features.ts`), pescoço e camiseta branca básica.
  Os 3 cabelos e 2 barbas de `hair.ts` são **provisórios**, só para os exemplos.
- **IA de imagem:** cabelos, barbas, roupas, chapéus, óculos, maquiagem e fundos.
  Prompts prontos em `docs/avatares-modulares/prompts.md`.

## Como adicionar peças
**Vetor:** acrescente a entrada no catálogo do tipo (`FACES`, `EYE_SHAPES`, `BROW_STYLES`, `NOSES`,
`MOUTH_STYLES`, `HAIR_STYLES`, `BEARD_STYLES`) e rode `npx vitest run tests/avatar-modular.test.ts`
(a checagem de vão roda sozinha para a peça nova em todos os rostos).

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
