# Prompts para a IA de imagem (avatares modulares)

**Sempre anexe** `docs/avatares-modulares/molde-limpo-512.png` e cole a parte "Regras comuns" antes do
prompt do tipo. Gere em **1536×1536** (grade 3×3, células de 512) ou **1024×1024** (grade 2×2).
Depois importe com `scripts/importar-pecas-avatar.py` (ver `docs/avatares-modulares.md`).

## Regras comuns (cole em todos)
```
Folha de peças de avatar em estilo cartoon com carisma, clima de boteco e cassino (personagens malandros, expressivos, de mesa de truco), traço preto grosso e uniforme (mesma espessura em todas as peças, equivalente a 7 px numa tela de 512 px), cores chapadas com no máximo uma sombra simples, sem gradientes, sem textura, sem sombra projetada.
Use a imagem anexada como MOLDE: cada peça deve ter exatamente a mesma escala e posição em relação à cabeça do molde, como se fosse vestida nela. NÃO desenhe a cabeça, o rosto, o pescoço nem o corpo do molde: desenhe SÓ a peça.
Organize as peças numa grade {GRADE} de células quadradas iguais, uma peça por célula, centralizada, com margem de pelo menos 8% da célula em volta, sem encostar nas bordas e sem sobrepor outra célula.
Fundo de cor ÚNICA e lisa em toda a folha: verde chroma #00B140, sem sombras, sem degradê, sem linhas de grade, sem texto, sem números, sem marca d'água. A peça não pode usar esse verde.
Vista frontal, simétrica quando a peça for simétrica.
ENCAIXE: cabelo e barba devem SOBREPOR a borda do rosto do molde (entrar ~10 px para dentro e sair para fora), nunca parar antes dela: não pode sobrar vão entre cabeça e cabelo, nem pele entre barba e contorno.
```

## Como o jogo encaixa nos 5 rostos
A IA desenha tudo sobre o rosto **oval** do molde limpo. O jogo adapta cada cabelo/barba aos outros formatos
(redondo, longo, quadrado, coração) pelo contorno: meia-largura nas têmporas, bochechas e mandíbula de
`docs/avatares-modulares/contornos.json`, com escala por faixa de altura. O importador recusa a peça se a checagem
automática achar vão (mesma regra de `tests/avatar-modular.test.ts`). Olhos, sobrancelhas e boca NÃO vêm da IA:
são vetoriais, porque mudam com as expressões.

## Cabelo feminino — frente (franja e topo)
```
{Regras comuns, GRADE = 3x3}
Peças: a PARTE DA FRENTE de 9 cabelos femininos diferentes (franja e topo da cabeça), que cobrem a testa até a linha das sobrancelhas no máximo e descem pelas laterais do rosto até a altura das orelhas. Estilos: liso repartido ao meio, liso com franja reta, ondulado, cacheado, crespo curto, chanel, rabo de cavalo alto (só a frente), tranças nagô, coque baixo.
Pinte TODOS os cabelos em cinza neutro médio (#8c8c8c) com uma sombra cinza mais escura (#6e6e6e): o jogo pinta a cor depois.
```

## Cabelo feminino — trás (comprimento)
```
{Regras comuns, GRADE = 3x3}
Peças: a PARTE DE TRÁS de 9 cabelos femininos (o volume que aparece atrás da cabeça e cai pelos ombros), com um buraco/recorte vazio no lugar do rosto e do pescoço do molde. Comprimentos: na altura do queixo, nos ombros, abaixo dos ombros, longo liso, longo ondulado, longo cacheado, black power, tranças longas, volumoso crespo.
Cinza neutro (#8c8c8c, sombra #6e6e6e).
```

## Cabelo masculino — frente
```
{Regras comuns, GRADE = 3x3}
Peças: a PARTE DA FRENTE de 9 cabelos masculinos: raspado (só sombra), social curto, topete, degradê com risco, cacheado curto, crespo curto, franja lisa, moicano, entradas/calvície parcial.
Cinza neutro (#8c8c8c, sombra #6e6e6e).
```

## Cabelo masculino/unissex — trás
```
{Regras comuns, GRADE = 2x2}
Peças: a PARTE DE TRÁS de 4 cabelos (volume atrás da cabeça), com recorte vazio no lugar do rosto e do pescoço: médio liso, médio cacheado, black power, dreads até os ombros.
Cinza neutro (#8c8c8c, sombra #6e6e6e).
```

## Barbas
```
{Regras comuns, GRADE = 3x3}
Peças: 9 barbas e bigodes masculinos, posicionados no queixo e no buço do molde, SEM cobrir a boca (deixe um vão vazio no lugar da boca). Barbas cheias/curtas cobrem a mandíbula INTEIRA e as bochechas até a borda do rosto, saindo um pouco para fora do contorno: bigode fino, bigode grosso, cavanhaque, barba por fazer (pontilhado), barba curta, barba cheia, barba longa, costeletas + barba, bigode + cavanhaque.
Cinza neutro (#8c8c8c, sombra #6e6e6e).
```

## Roupas (tronco)
```
{Regras comuns, GRADE = 3x3}
Peças: 9 roupas do TRONCO, enquadradas do começo das costelas até o pescoço, encaixando na gola do molde (a gola fica na base do pescoço do molde, ombros na mesma largura do molde). Raridade {RARIDADE}: {LISTA}.
Exemplos por raridade — comum: camiseta colorida, regata, moletom; incomum: camisa xadrez, camisa de time sem escudo real, jaqueta jeans; raro: jaqueta de couro, terno simples, vestido de festa (só o tronco); épico: roupa de gala com detalhes dourados, armadura leve; lendário: manto real com pele e ouro; mítico: traje cósmico brilhante.
Não use marcas, logos nem escudos reais.
```

## Chapéus e acessórios de cabeça
```
{Regras comuns, GRADE = 3x3}
Peças: 9 chapéus/acessórios de cabeça, apoiados no topo da cabeça do molde, na mesma largura dela, sem desenhar cabelo: boné, chapéu de palha, gorro, boina, chapéu de caubói, cartola, coroa simples, tiara, bandana.
Cores próprias de cada peça (não cinza).
```

## Óculos
```
{Regras comuns, GRADE = 3x3}
Peças: 9 óculos de frente, com as lentes centradas nos olhos do molde e as hastes indo até as orelhas: redondo, quadrado, aviador, gatinho, de sol escuro, de grau fino, esportivo, coração, monóculo.
Lentes transparentes desenhadas só com reflexo branco (exceto os escuros).
```

## Maquiagem
```
{Regras comuns, GRADE = 3x3}
Peças: 9 maquiagens desenhadas SÓ como manchas de cor (sem rosto, sem traço preto de contorno): blush rosado, blush pêssego, sombra dourada, sombra esfumada escura, delineado gatinho, batom vermelho, batom vinho, sardas, glitter nas maçãs do rosto. Posicionadas exatamente sobre olhos, maçãs do rosto e boca do molde.
```

## Fundos
```
Gere 4 fundos quadrados de 512×512, um por imagem, sem personagem: degradê suave de feltro verde de cassino, padrão de naipes discreto, céu de festa junina com bandeirinhas, brilho dourado com raios. Estilo cartoon limpo, sem texto.
```
