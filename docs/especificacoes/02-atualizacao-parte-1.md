# Truco Offline: atualização, parte 1 de 2 (jogabilidade, loja e design)

> **Instruções para quem está implementando:** este documento altera a especificação original (`guia-jogo-truco.md`) e a versão já construída. Para cada item:
> - **[IMPLEMENTAR]**: se já existe do jeito descrito, mantenha; se não existe, implemente.
> - **[ALTERAR]**: substitui o que estava na especificação original. Ajuste o que já foi feito.
> - **[REMOVER]**: se já foi implementado, remova; se não foi, não implemente.
> - **[CONFIRMADO]**: era uma sugestão na especificação original e agora é requisito. Se ainda não foi feito, implemente.
>
> Onde este documento e o original divergirem, **vale este**.
>
> **Antes de escrever código:** leia o documento inteiro, liste o que já existe e o que vai mudar, e siga as fases abaixo **na ordem**. Ao fim de cada fase: rode os testes, tire prints das telas afetadas, corrija o que estiver errado e só então passe para a próxima.
>
> | Fase | Conteúdo | Seções |
> |---|---|---|
> | **A** | Jogabilidade e ajustes da versão atual | 1–11 |
> | **B** | Loja, inventário, raridades e kits de manilha | 12–14 |
> | **C** | Direção de arte "Cassino Clássico" e cosméticos animados | 15–16 |
>
> Ao terminar, gere de novo o `RESUMO.txt` e uma pasta de prints de todas as telas.
>
> **Escopo desta parte:** fases A, B e C. A conta com Google e a sincronização na nuvem vêm numa **parte 2**, depois. Nesta parte, o save continua **só local** (IndexedDB/localStorage), mas organize o código de persistência numa camada isolada (ex.: `SaveRepository`), para que a parte 2 só acrescente a nuvem sem mexer no resto. Mantenha o save versionado.
>
> **Publicação para teste [OBRIGATÓRIO]:** ao final desta parte, publique a build num endereço fixo para eu jogar no iPhone:
> - Use **GitHub Pages** (pelo `gh` / GitHub Actions) a partir do repositório do projeto. Se o repositório for privado e o Pages não estiver disponível no plano, me avise e proponha a alternativa (ex.: Netlify ou Vercel conectados ao repositório).
> - **Esse endereço precisa continuar sendo o definitivo** depois da parte 2. O save local fica preso ao endereço do site, e trocar de endereço apagaria meu progresso.
> - Me entregue o link e confirme que o PWA instala e abre offline no Safari do iPhone.

---

## Diagnóstico: o que precisa mudar no que já foi feito

A versão atual está boa e segue bem a especificação original. Estes são os pontos concretos a mexer:

| Onde | Como está hoje | O que fazer | Seção |
|---|---|---|---|
| Cartas na mão | Etiqueta "ZAP" no Zap e "MANILHA" nas manilhas | Remover as duas | 3 |
| Cartas na mão | Barrinhas verdes de força no canto das cartas comuns | Remover | 3 |
| Tutorial (passo 2 e mão guiada) | Mostra e cita a etiqueta "ZAP" | Atualizar imagens e textos | 3 |
| Pedido de truco | Modal em que o humano decide sozinho | Votação do time | 7 |
| Configurações | "Velocidade dos bots", "Confirmar carta antes de jogar", tempo com "Sem limite" | Remover os dois primeiros; tempo obrigatório | 5, 9, 10 |
| Selo "P" no avatar do pé | Pode ser confundido com "Parceiro" | Trocar por ícone de baralho ou pelo texto "Pé" | 11 |
| Balões de chat | O balão do bot de cima cobre a carta jogada | Posicionar sem cobrir cartas | 11 |
| Loja | 4 abas, sem raridade; avatares chamados só "Avatar" | Ampliar, com nome próprio em cada item | 12 |
| Menu | Sem inventário | Botão "Inventário" | 12.4 |
| Avatares | Mistura Lorelei (traço) com Pixel Art | Só Lorelei | 15.4 |
| Interface toda | Emojis nos botões, blocos chapados, visual de protótipo | Direção de arte "Cassino Clássico" | 15 |

---

# FASE A: JOGABILIDADE

## 1. Nomes dos bots com sobrenome [IMPLEMENTAR]

- Em ~50% dos bots, exibir **nome + sobrenome** (ex.: "Carlos Souza"). Nos outros, só o nome.
- Se o nome completo passar de 14 caracteres, usar nome + inicial ("Sebastião C.").
- Os apelidos de mesa (15% das vezes) continuam valendo **[CONFIRMADO]**.

Sobrenomes:
```
Silva, Santos, Oliveira, Souza, Rodrigues, Ferreira, Alves, Pereira, Lima, Gomes,
Costa, Ribeiro, Martins, Carvalho, Almeida, Lopes, Soares, Fernandes, Vieira, Barbosa,
Rocha, Dias, Nascimento, Andrade, Moreira, Nunes, Marques, Machado, Mendes, Freitas,
Cardoso, Ramos, Gonçalves, Santana, Teixeira, Araújo, Moura, Batista, Campos, Prado
```

---

## 2. Animação de início de mão [IMPLEMENTAR]

Sequência a cada mão:
1. **Embaralhar (2–3 s):** o monte no centro faz uma animação de embaralhamento (riffle ou cortes), com som.
2. **Distribuir (2–3 s):** as cartas voam do monte até cada jogador, **uma por vez**, em sentido anti-horário a partir de quem é o "mão", até cada um ter 3. As cartas dos bots chegam viradas para baixo. As do jogador desviram ao chegar.
3. **Vira:** o monte vai para o centro e vira a carta do topo. A vira fica **atravessada (girada 90°) embaixo do monte**, parcialmente visível, como na mesa real. A legenda "Manilha: X" aparece ao lado.

Na mão de ferro, as cartas do jogador chegam e **continuam viradas para baixo**.

---

## 3. Destaque de manilhas [ALTERAR]

- **[REMOVER]** a etiqueta "ZAP" no Zap e a etiqueta "MANILHA" nas outras manilhas.
- **[REMOVER]** as barrinhas de força nas cartas comuns.
- Atualizar o tutorial (passo "Vira e manilhas" e a mão guiada) para não mostrar nem citar essas etiquetas.
- Manter a borda e o brilho dourados (manilhas) e o brilho mais forte e pulsante (Zap).
- Uma opção nas configurações desliga **todo** destaque visual de força das cartas.

---

## 4. Mostrar a mão [IMPLEMENTAR]

- Quando a mão termina (inclusive quando alguém correu), o jogador tem um botão **"Mostrar a mão"** por alguns segundos, antes da próxima distribuição.
- As cartas que ele ainda tinha aparecem viradas para cima para **toda a mesa** por ~2 s, com um balão do tipo "Olha o que eu tinha".
- **Proibido na mão de ferro.**
- **Isso influencia os bots:** cartas mostradas são informação pública. Os bots registram o que você tinha versus o que você fez (ex.: trucou com um 4 = blefe; trucou com o Zap = forte) e alimentam o histórico de blefes do jogador (seção 6).
  - Usar isso para confundir os bots é uma estratégia válida e esperada.
- O registro vale para a leitura de **comportamento**, nunca para cartas futuras (o baralho é reembaralhado a cada mão).

---

## 5. Tempo de jogada [ALTERAR]

- O tempo de jogada é **obrigatório**. Padrão de **20 s** por jogada, configurável em 15 / 20 / 30 s, **sem opção "sem limite"**.
- **Indicador:** um anel em volta do avatar de quem está na vez.
  - Começa todo **verde** e vai se esvaziando (a parte gasta fica cinza).
  - A cor muda gradualmente de verde para amarelo e depois **vermelho**.
  - Nos últimos ~5 s, o anel **pisca** e toca um tique.
- **Tempo esgotado:**
  - Na vez de jogar carta: joga automaticamente a carta mais baixa.
  - Numa resposta de truco: segue o resultado da votação do time (seção 7). Sem votos, **corre**.
- Bots também mostram o anel.

---

## 6. Leitura de blefe por nível [ALTERAR]

Substitui a regra "só o Mestre lê o humano".

Todos os bots, a partir do Médio, observam o comportamento do jogador: cartas mostradas, cartas reveladas no fim das mãos trucadas, padrão de truco e frases do chat. A profundidade da leitura cresce com o nível:

| Nível | Leitura do jogador |
|---|---|
| Fácil | Nenhuma |
| Médio | Noção básica (ex.: "ele truca muito") |
| Difícil | Boa: estima a taxa de blefe e ajusta quando aceitar ou correr |
| Mestre | A melhor: considera contexto (placar, rodada, frases ditas, mãos mostradas) e pode **cair em contra-blefe**, o que é desejado |

O histórico fica no save do jogador. Os bots de um lobby partem desse histórico, como se fossem jogadores que "já ouviram falar" de você.

---

## 7. Votação do time no truco [ALTERAR]

Substitui a regra "se o humano está no time trucado, ele decide".

- Quando o adversário pede truco (ou aumento), **cada jogador do time trucado vota**: **Correr / Aceitar / Aumentar** (com o valor: Seis, Nove, Doze).
- Os votos aparecem como ícones sobre os avatares e **só o próprio time vê**.
- **Quem decide é quem joga em seguida no time.**
  - **Se for o humano:** ele vê os votos dos parceiros bots e escolhe.
  - **Se for um bot:** o humano vota, e o voto dele é **uma informação a mais, não uma ordem**. O bot decide pela própria avaliação.
- **Peso do voto humano por nível:**

| Nível do parceiro | Como trata o voto do humano |
|---|---|
| Fácil | Segue quase sempre |
| Médio | Pesa bastante, mas ignora votos claramente ruins |
| Difícil | Usa o voto como pista da mão do humano ("votou Aumentar, deve estar forte") e decide pela própria conta |
| Mestre | Mesmo que o Difícil, com a melhor leitura; contraria o humano sem hesitar quando a conta manda |

- **Os votos dos bots são honestos** e refletem a própria mão (Correr = fraco, Aumentar = forte). Isso também é informação para o humano.
- **Os parceiros ficam mais inteligentes conforme a dificuldade**, igual aos adversários. Na partida apostada, os parceiros têm o mesmo nível dos adversários.
- No 1x1 não há votação.
- Tempo para votar: o mesmo anel de tempo (seção 5).

---

## 8. Animação de truco escalonada [ALTERAR]

Quanto maior o pedido, mais intensa a animação:

| Pedido | Texto | Tremor de tela | Vibração | Extras |
|---|---|---|---|---|
| TRUCO (3) | Grande | Leve | Curta | Som de grito |
| SEIS | Maior | Médio | Média | Fundo escurece |
| NOVE | Muito grande, vermelho | Forte | Longa | Brilho pulsando |
| DOZE | Tela cheia | Muito forte | Padrão de vibração | Flashes, fogo e partículas, som épico. "É loucura" |

- **Segurança:** no máximo **3 flashes por segundo** (para evitar risco a pessoas fotossensíveis).
- Respeitar as configurações de vibração, som e "efeitos visuais reduzidos".

---

## 9. Jogar uma carta [ALTERAR]

- **1º toque** na carta: ela **sobe um pouco** (selecionada).
- **2º toque** na mesma carta: joga.
- Tocar em outra carta troca a seleção. Tocar fora desmarca.
- **[REMOVER]** a configuração "Confirmar carta antes de jogar".

---

## 10. Ritmo dos bots [ALTERAR]

- **[REMOVER]** a configuração de velocidade dos bots.
- O tempo de cada jogada do bot é **aleatório**, com variação natural, e depende da dificuldade da decisão:
  - **Decisão difícil** (responder truco com mão média, escolher qual carta gastar, rodada que define a mão sem vitória garantida): demora mais.
  - **Jogada óbvia** (ex.: última rodada, o bot tem o Zap e ganha garantido): joga **rapidinho**, como um jogador de verdade.
- **Demora sarcástica:** de vez em quando, numa situação de vitória garantida e de alta tensão (ex.: pediram DOZE e o bot tem o Zap), o bot segura a jogada até os **últimos segundos do anel de tempo** e só então joga, de preferência com uma frase de zoeira. Usar com moderação (mais comum nos níveis altos).

---

## 11. Ajustes de mesa [ALTERAR]

- **Selo do pé:** trocar o "P" no avatar de quem deu as cartas por um ícone pequeno de baralho ou pelo texto "Pé".
- **Balões de chat e sinal:** posicionar de forma que **não cubram as cartas jogadas** (ex.: ao lado do avatar, para o lado de fora da mesa).

---

# FASE B: LOJA, INVENTÁRIO E KITS

## 12. Loja, inventário e raridades [ALTERAR]

### 12.1 Raridades
Toda peça cosmética tem uma raridade, que define o preço e aparece na cor da borda do item:

| Raridade | Cor da borda | Faixa de preço (moedas) |
|---|---|---|
| Comum | Cinza | 50–150 |
| Incomum | Verde | 150–400 |
| Raro | Azul | 400–900 |
| Épico | Roxo | 900–2000 |
| Lendário | Dourado, com brilho | 2000–5000 |

Dentro de cada faixa, o preço varia conforme o capricho do item. Itens animados ficam em **Épico** e **Lendário** e custam mais que os estáticos.

### 12.2 Categorias da loja
1. **Avatar:** variações dentro do estilo único Lorelei (seção 15.4).
2. **Moldura do avatar:** pelo menos 12 opções, de madeira e bronze (comuns), passando por prata, ouro e diamante, até as animadas (seção 16).
3. **Nome:** cor sólida (comum), degradê (raro) e os efeitos animados (seção 16).
4. **Verso do baralho:** estáticos nas raridades baixas e animados nas altas (seção 16).
5. **Frente do baralho:** estilos de figuras (Q, J, K) e de números.
6. **Naipes:** conjuntos de desenho dos 4 naipes.
   - **Regra de legibilidade obrigatória:** ouros e copas continuam vermelhos, espadas e paus continuam pretos (ou escuros), e o formato de cada naipe continua reconhecível.
7. **Mesa:** feltros, couro, madeira de bar, temas e mesas lendárias com efeitos (seção 16).
8. **Nomes dos times no placar** (substituem "NÓS x ELES"): cada nome é comprado separadamente, por exemplo Cachorros, Gatos, Humanos, Robôs, Aliens, Piratas, Ninjas, Caubóis.
   - O jogador escolhe **um nome para o próprio time e outro para o adversário**, entre os que possui (ex.: "Aliens x Cachorros").
   - "Nós x Eles" é o padrão gratuito.
9. **Pacotes de frases extras para o chat:** frases de zoeira adicionais (ex.: pacote "Boteco", pacote "Provocação").
10. **Kits de manilha** (seção 13).

Todo item tem **nome próprio** (ex.: "Barba Ruiva", "Óculos Retrô", "Moldura Chamas"). Nada de itens chamados só "Avatar".

### 12.3 Loja: comportamento
- Prévia do item antes de comprar, aplicada numa mesa de exemplo. Itens animados mostram a animação rodando.
- Itens já comprados aparecem como "No inventário".
- Opcional: uma seção "Destaques do dia" com 4 itens em rodízio diário.

### 12.4 Inventário [IMPLEMENTAR]
- Botão **Inventário** no menu, ao lado da Loja.
- Tela com tudo o que o jogador possui, separado pelas mesmas categorias da loja.
- Toque no item para **equipar**. O que está equipado fica marcado.
- Itens grátis padrão sempre presentes (ninguém fica sem baralho, mesa ou avatar).
- Acesso à tela "Montar manilhas" dos kits (seção 13).

---

## 13. Kits de manilha [IMPLEMENTAR]

O jogador compra um **kit temático de 4 desenhos**, e eles passam a aparecer nas **cartas de manilha**.

### 13.1 Como funciona
1. O jogador compra um kit (ex.: **Kit Viking**: machado, espada, escudo, arco e flecha).
2. Logo depois da compra, abre a tela **"Montar manilhas"**. Nela o jogador escolhe qual desenho fica em cada manilha:
   - ♦ Ouros (pica-fumo)
   - ♠ Espadas (espadilha)
   - ♥ Copas
   - ♣ Paus (Zap)
   (Ex.: escudo no Zap, machado nos ouros.)
3. A montagem pode ser refeita a qualquer momento no **Inventário**.
4. Só um kit fica equipado por vez. O padrão é "Clássico", com as cartas normais do baralho.

### 13.2 Como aparece na carta
- Quando uma carta é manilha naquela mão, o **centro da carta** mostra o desenho do kit no lugar do desenho normal, com a moldura no estilo do kit.
- **O índice do canto (número e naipe, ex.: "Q♣") continua visível e pequeno**, para que dê para conferir a regra sem decorar o kit.
- **Cada jogador usa o próprio kit:**
  - As manilhas da mão do jogador e as que **ele** joga na mesa aparecem com o kit **dele**.
  - As manilhas que um **bot** joga na mesa aparecem com o kit **daquele bot** (bots também têm kits, seção 14).
- **Configuração "Mostrar kits de manilha dos bots"** (ligada por padrão):
  - **Ligada:** a manilha jogada pelo bot aparece com o desenho do kit dele, sempre com o **índice do canto (ex.: "Q♣") visível**, e a força dela fica clara pelo destaque dourado (se ligado). Ex.: o bot tem o Kit Viking com o escudo no Zap; quando joga o Zap, aparece o escudo, com o "Q♣" no canto.
  - **Desligada:** toda manilha jogada por bot aparece como a **carta normal do baralho** (ex.: Q de paus comum), sem kit.
  - Essa opção **não afeta** o kit do próprio jogador.
- O destaque dourado continua valendo (se ligado), mais forte no Zap.
- A vira e as cartas que não são manilha não mudam.

### 13.3 Kits iniciais
| Kit | Desenhos | Raridade |
|---|---|---|
| Bichos | Cachorro, gato, coruja, leão | Incomum |
| Viking | Machado, espada, escudo, arco e flecha | Raro |
| Fundo do Mar | Peixe, polvo, tubarão, baleia | Raro |
| Medieval | Coroa, cálice, castelo, cavaleiro | Raro |
| Cassino | Dado, ficha, roleta, diamante | Épico |
| Espacial | Foguete, planeta, astronauta, alien | Épico |
| Pirata | Âncora, caveira, baú, papagaio | Épico |
| Samurai | Katana, máscara oni, leque, cerejeira | Lendário (animado) |
| Mitologia | Raio de Zeus, tridente, martelo de Thor, fênix | Lendário (animado) |

- Todos os desenhos seguem a direção de arte da seção 15.
- Fonte de ícones sugerida: **game-icons.net** (licença CC BY 3.0, que exige crédito na tela de Créditos), recolorizados em ouro e marfim. Outra opção são desenhos vetoriais feitos para o projeto.
- Kits lendários têm animação sutil (ex.: reflexo na katana, chamas na fênix).

---

## 14. Cosméticos dos bots [IMPLEMENTAR]

Os bots também usam cosméticos, para dar sensação de "lobby mais forte":

| Lobby | Cosméticos dos bots |
|---|---|
| Normal (qualquer dificuldade) e Apostado 5 | Comuns e incomuns |
| Apostado 10 | Incomuns e raros |
| Apostado 25 | Raros, com algum épico |
| Apostado 50 | Épicos, com algum lendário; nomes e molduras animados |
| Apostado 100 | Épicos e lendários; nomes e molduras animados |

- Na mesa aparecem o avatar, a moldura e o efeito no nome do bot.
- Bots de lobbies mais caros também usam **kits de manilha** mais raros. Eles aparecem nas manilhas que o bot joga, conforme a configuração da seção 13.2.
- Baralho (verso e frente), naipes e mesa seguem os equipados do **jogador**.
- Tocar no avatar de um bot abre um mini-perfil com os cosméticos dele.

---

# FASE C: DESIGN

## 15. Direção de arte: Cassino Clássico [ALTERAR]

O visual atual está com cara de protótipo: emojis nos botões, blocos chapados, pouca profundidade. O objetivo é **acabamento de produto**.

**Processo exigido:**
1. Primeiro crie uma página interna de **guia de estilo** (`/dev/estilo`, só em desenvolvimento) com cores, fontes, botões, painéis, cartas, molduras e um avatar de exemplo.
2. Tire prints dessa página e da mesa, revise com olhar crítico e corrija o que estiver amador.
3. Só depois aplique o estilo em todas as telas.

**Clima:** salão de jogos clássico e elegante. Feltro escuro, madeira nobre, dourado envelhecido, luz quente vindo de cima da mesa. **Tudo** (avatares, molduras, mesas, baralhos, naipes, ícones, kits) precisa parecer feito pela mesma pessoa.

### 15.1 Paleta (tokens)
| Token | Uso | Cor de referência |
|---|---|---|
| `feltro` | Mesa | Verde-garrafa profundo, `#0F3D2E` → `#0A2A20` nas bordas |
| `madeira` | Moldura da mesa, painéis | Mogno, `#4A2511` → `#2B1408`, com veios |
| `ouro` | Destaques, bordas, títulos | Degradê `#F3D98B` → `#C9A04A` → `#8A6A25` |
| `marfim` | Texto principal | `#F5EBD7` |
| `tinta` | Fundos de painel | `#121512` com 85% de opacidade |
| `vinho` | Ações de risco (Correr, derrota) | `#7A1F2B` |
| `esmeralda` | Ações positivas (Jogar, Aceitar) | `#1F7A4D` com brilho dourado na borda |

O dourado **nunca é chapado**: sempre um degradê metálico, de preferência com um **reflexo de luz passando** devagar nos elementos principais (logo, botão JOGAR, moedas).

### 15.2 Tipografia (fontes com licença OFL, empacotadas no app)
- **Títulos e logo:** uma serifada display elegante (ex.: *Playfair Display* ou *Cinzel*).
- **Interface e números:** uma sans-serif limpa (ex.: *Manrope* ou *Inter*), com números tabulares no placar.
- Logo "TRUCO" com gravação dourada (degradê + sombra interna + reflexo animado).

### 15.3 Ícones [REMOVER emojis]
- **Remover todos os emojis da interface** (🛒 📊 👤 💡 🎁 🏆 etc.).
- Usar um conjunto de ícones vetoriais coerente (ex.: *Phosphor Icons*, MIT, estilo duotone), colorido com os tokens de ouro e marfim.
- Os ícones de naipe continuam sendo os desenhos dos naipes.

### 15.4 Avatares
- Usar **somente o estilo Lorelei** do DiceBear (CC0) para todos: bots, padrão do jogador e itens da loja.
- **Remover os avatares Pixel Art** e gerar substitutos em Lorelei. Quem estava usando um Pixel Art passa para um Lorelei equivalente.
- A variedade e a raridade vêm das opções do próprio estilo: acessórios, cabelo, cores, fundos especiais.

### 15.5 Materiais e profundidade
- **Feltro:** textura de ruído sutil, vinheta escura nas bordas e um foco de luz quente no centro (como uma lâmpada sobre a mesa).
- **Madeira:** moldura da mesa com veios (degradê + textura), chanfro e brilho na borda interna.
- **Painéis e modais:** fundo `tinta` com desfoque do que está atrás, borda dourada fina de 1 px e cantos arredondados de 16–20 px.
- **Botões:**
  - Principais: relevo (luz em cima, sombra embaixo), borda dourada e um "afundar" ao toque.
  - Secundários: contorno dourado sobre fundo escuro.
- **Cartas:** sombra suave e realista, leve inclinação em leque na mão e reflexo sutil ao selecionar.
- **Moedas:** ficha de cassino dourada desenhada (não um círculo amarelo). O saldo anima contando os números quando muda.

### 15.6 Telas
- **Abertura e menu:** fundo de feltro com cartas e fichas flutuando devagar, desfocadas. O menu fica num painel central com o logo. Os botões principais (JOGAR, APOSTADO) ficam grandes e com relevo; os secundários (Loja, Inventário, Estatísticas, Tutorial, Perfil, Créditos) ficam em grade, com ícones.
- **Seleção de modo, dificuldade e aposta:** cartões grandes com ícone, título serifado e descrição.
  - As apostas aparecem como **pilhas de fichas** crescendo (5 = uma ficha, 100 = pilha alta).
  - A dificuldade é indicada por estrelas ou ícones de naipe.
- **Mesa:** feltro + moldura de madeira, avatares com molduras equipadas, placar num letreiro de madeira com números dourados e barra inferior com ícones e relevo.
- **Loja e inventário:** vitrine com prateleiras. Cada item fica num cartão com borda na cor da raridade, e os lendários brilham.
- **Fim de partida:** vitória com chuva de fichas e confete dourado; derrota sóbria.

### 15.7 Movimento
- Microanimações em tudo que é tocável (pressionar, abrir, fechar), com duração entre 150 e 300 ms.
- Transições suaves entre telas (deslizar ou desvanecer).
- Meta de desempenho: 60 fps num celular intermediário. Animações pesadas pausam quando não estão na tela.

---

## 16. Cosméticos animados [IMPLEMENTAR]

### 16.1 Catálogo mínimo
- **Nome:** RGB/arco-íris (degradê percorrendo as cores continuamente), ouro brilhante (reflexo passando pelas letras), fogo (brasas e faíscas), neon (pulsando, com uma "falha" ocasional), gelo (cristais cintilando).
- **Moldura do avatar:** borda RGB girando, anel de chamas, raios elétricos, ouro com diamantes cintilando, cartas orbitando, fumaça.
- **Verso do baralho:** lava escorrendo com brilho pulsante, galáxia (estrelas e nebulosa se movendo), ouro líquido, aurora boreal, oceano (ondas), chuva de naipes.
- **Mesa:** mesas lendárias com efeitos sutis (ex.: feltro com constelações brilhando, borda de mármore com veios dourados animados).

### 16.2 Técnica e desempenho
- Implementar com CSS (degradês animados, máscaras) e SVG. Usar Canvas/WebGL só quando necessário (lava e galáxia podem usar um shader leve).
- No máximo **uma** animação pesada por elemento. Na mesa, versos animados nas mãos dos bots usam uma versão mais leve.
- Com **"Efeitos visuais reduzidos"** ligado (ou com a preferência de movimento reduzido do sistema), todo cosmético animado, partícula e fundo animado vira um **quadro estático** bonito.

---

## 18. Confirmações e cortes

| Item | Situação |
|---|---|
| Regras da casa configuráveis (mão de ferro, carta coberta, empate triplo) | **[CONFIRMADO]** |
| Barrinhas de força nas cartas | **[REMOVER]** |
| Tabela de apostas 5/10/25/50/100; quem ganha leva o valor apostado | **[CONFIRMADO]** |
| Moedas diárias não acumulam | **[CONFIRMADO]** |
| Sair de partida apostada = derrota | **[CONFIRMADO]** |
| Bots mandam zoeira no chat sozinhos | **[CONFIRMADO]** |
| Conquistas com recompensa em moedas | **[CONFIRMADO]** |
| Apelidos de mesa dos bots | **[CONFIRMADO]** |
| Música, efeitos sonoros e vibração, cada um com liga/desliga | **[CONFIRMADO]** |
| Tela de Créditos | **Manter**; acrescentar game-icons.net e as fontes usadas |
| Licença do código | Não é necessária (projeto pessoal) |
| Escolhas técnicas | Livres para quem implementa, respeitando os requisitos obrigatórios |

---

## 19. Configurações (lista final)

- Efeitos sonoros (liga/desliga + volume)
- Música (liga/desliga + volume)
- Vibração (liga/desliga; oculta onde não houver suporte)
- Efeitos visuais reduzidos (liga/desliga)
- Destaque dourado de manilhas (liga/desliga)
- Mostrar kits de manilha dos bots (liga/desliga; ligado por padrão)
- Modo dica (liga/desliga; só no Normal)
- Tempo por jogada (15 / 20 / 30 s)
- Regras da casa
- Resetar progresso (com confirmação dupla)

---

## 20. Critérios de aceite

**Jogabilidade**
- [ ] Bots com nome + sobrenome em parte das vezes, apelidos mantidos.
- [ ] Animação de embaralhar + distribuir + vira com 4–6 s no total.
- [ ] Sem etiquetas "ZAP" e "MANILHA" e sem barrinhas de força; destaque dourado desligável; tutorial atualizado.
- [ ] "Mostrar a mão" funciona, é bloqueado na mão de ferro e alimenta a leitura dos bots.
- [ ] Anel de tempo verde → vermelho, piscando no final; ação automática ao esgotar.
- [ ] Leitura de blefe crescente do Médio ao Mestre.
- [ ] Votação do truco visível só para o time; o voto humano influencia, mas não manda, em bots Difícil e Mestre.
- [ ] Animação de truco escalonada, com no máximo 3 flashes por segundo.
- [ ] Carta sobe no 1º toque e é jogada no 2º.
- [ ] Ritmo dos bots: rápido em jogadas óbvias, mais lento nas difíceis, demora sarcástica ocasional.
- [ ] Balões não cobrem cartas; selo do pé não parece "Parceiro".

**Loja**
- [ ] Loja com as 10 categorias, raridades com cores, nomes próprios e prévia (animada quando for o caso).
- [ ] Inventário com equipar e montagem de manilhas.
- [ ] Kits de manilha: compra, montagem dos 4 desenhos, troca no inventário, índice do canto visível.
- [ ] Manilhas jogadas por bots aparecem com o kit do bot (com o índice do canto) ou como carta normal, conforme a configuração.
- [ ] Pelo menos 3 nomes, 3 molduras e 3 versos animados.
- [ ] Bots de lobbies mais caros com cosméticos mais raros e animados.

**Design**
- [ ] Página de guia de estilo criada e revisada com prints antes de aplicar.
- [ ] Nenhum emoji na interface; ícones vetoriais coerentes em todas as telas.
- [ ] Fontes serifada (títulos) + sans (interface) empacotadas e funcionando offline.
- [ ] Todos os avatares em Lorelei, sem nenhum Pixel Art.
- [ ] Mesa com feltro texturizado, vinheta, luz central e moldura de madeira.
- [ ] Botões principais com relevo e animação de toque.
- [ ] "Efeitos visuais reduzidos" troca todas as animações por quadros estáticos.
- [ ] 60 fps na mesa com cosméticos animados equipados.

**Final**
- [ ] Build publicada num link fixo (GitHub Pages ou alternativa) e instalável no iPhone.
- [ ] `RESUMO.txt` e prints de todas as telas gerados de novo no final.
