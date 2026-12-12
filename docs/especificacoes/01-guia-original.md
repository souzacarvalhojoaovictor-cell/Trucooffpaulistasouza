# Truco Offline: guia e prompt de desenvolvimento

> **Como usar este documento:** ele serve como especificação e também como prompt. Você pode ler como guia ou colar inteiro numa IA de código. Tudo marcado como **[OBRIGATÓRIO]** é regra de negócio. O que vem marcado como **[SUGESTÃO]** pode ser ajustado se houver um motivo técnico.

---

## 0. Prompt de abertura (para colar numa IA ou ler como resumo)

Você vai desenvolver um **jogo de Truco Paulista offline para navegador de celular**, instalável como PWA. O jogador humano joga **com e contra bots** em três modos: **1x1, 2x2 e 3x3**. O jogo não tem servidor, login, compras nem anúncios. Todo o progresso (nome, avatar, moedas, estatísticas, cosméticos) fica salvo localmente no aparelho.

Os pilares do jogo:
1. **Regras corretas de Truco Paulista** (com vira, manilhas variáveis, truco até 12, mão de 11, mão de ferro e carta coberta).
2. **Bots que jogam de forma honesta.** Eles só conhecem as informações que um jogador humano naquela cadeira conheceria. A dificuldade vem da qualidade da decisão, nunca de trapaça.
3. **Comunicação de mesa:** sinais privados para o parceiro e um chat de frases prontas que todos veem. As duas coisas **influenciam a decisão dos bots**.
4. **Visual limpo, tipo app de Uno:** avatares em volta da mesa, cartas viradas mostrando quantas cada um tem e balões de sinal e chat.
5. **Amigável para iniciantes:** destaque dourado nas manilhas, tutorial e modo dica.

Siga as seções abaixo como especificação.

---

## 1. Escopo

**Dentro:**
- Partidas offline contra bots: 1x1, 2x2, 3x3.
- Modo **Normal**, com dificuldade escolhida pelo jogador.
- Modo **Apostado**, com moedas, em que a aposta maior traz bots mais fortes.
- Moedas: **100 grátis por dia**.
- Loja de cosméticos (paga com moedas).
- Sinais, chat de frases prontas, tutorial, modo dica, estatísticas e conquistas.
- PWA instalável, que funciona 100% offline.

**Fora:**
- Multiplayer online, contas, servidor.
- Compras com dinheiro real, anúncios, rastreamento.

---

## 2. Regras do jogo: Truco Paulista [OBRIGATÓRIO]

### 2.1 Baralho
- Baralho de **40 cartas**: tira os 8, 9, 10 e coringas.
- Naipes: ouros (♦ losango), espadas (♠), copas (♥), paus (♣ trevo).

### 2.2 Força das cartas comuns (da mais fraca à mais forte)
`4 < 5 < 6 < 7 < Q < J < K < A < 2 < 3`

Entre cartas comuns, **o naipe não importa**: dois 3 empatam.

### 2.3 Vira e manilhas
- Depois de dar as cartas, vira-se uma carta do monte: a **vira**.
- As **manilhas** são as 4 cartas da posição **seguinte** à vira na ordem acima (vira 7 → manilha é Q; vira K → manilha é A).
- **Circular:** vira 3 → manilha é 4.
- As manilhas ficam acima de qualquer carta comum. Entre elas, a ordem é sempre fixa:

`♦ Ouros (pica-fumo) < ♠ Espadas (espadilha) < ♥ Copas < ♣ Paus (ZAP)`

- O **Zap** (manilha de paus) é a carta mais forte da mão.
- Manilhas nunca empatam entre si.

### 2.4 Estrutura
- **Partida:** vai até **12 pontos**. Quem chega primeiro vence.
- **Mão:** cada jogador recebe 3 cartas e a mão vale **1 ponto** se ninguém pedir truco.
- **Rodada (vaza):** cada jogador joga 1 carta. Quem ganha **2 de 3 rodadas** ganha a mão.
- Times sentam **intercalados** (adversário, parceiro, adversário…).
- O jogo segue no **sentido anti-horário**, como é tradição no Brasil.
- O "pé" (quem embaralha) roda a cada mão. Começa jogando o "mão", que é o jogador à direita do pé.
- Quem venceu a rodada começa a próxima.

### 2.5 Quem ganha a rodada em times
- Vence o time que jogou a carta mais forte.
- **Empate:** quando as cartas mais fortes de cada time têm o mesmo valor (ex.: um 3 de cada lado). Se as duas maiores forem do mesmo time, não há empate.

### 2.6 Regras de empate (cangou)
- Empatou a **1ª** → ganha a mão quem vencer a **2ª**. Se a 2ª também empatar, decide a 3ª.
- Empatou a **2ª ou a 3ª** → ganha quem venceu a **1ª**.
- **As 3 empataram** → ninguém pontua e a próxima mão começa.
- Depois de uma rodada empatada, começa a próxima quem começou a rodada empatada.

### 2.7 Truco e aumentos
- Na sua vez, antes de jogar a carta, o jogador pode pedir **TRUCO** (a mão passa a valer 3).
- O time adversário responde com uma de três opções:
  - **Aceitar:** a mão passa a valer o novo valor.
  - **Correr:** quem pediu ganha o **valor anterior** (correu do truco = 1 ponto; correu do seis = 3; do nove = 6; do doze = 9).
  - **Aumentar:** **SEIS** → **NOVE** → **DOZE**. Aumentar já significa aceitar o pedido anterior.
- Um time não pode aumentar o próprio pedido. O próximo aumento sempre vem do time que foi trucado.
- **Quem responde no time:** se o humano está no time trucado, **ele decide**. Os bots parceiros podem sugerir pelo chat ou sinal ("Aceita!" / "Corre!"). Num time só de bots, decide o bot com a mão mais forte.
- **Ir ao baralho / correr da mão:** a qualquer momento na sua vez, o time pode desistir e entregar ao adversário o valor atual da mão.

### 2.8 Mão de 11
- Quando **um** time chega a **11 pontos**, os jogadores desse time **veem as cartas dos parceiros** (em 1x1, só a própria mão).
- Antes de jogar, o time decide:
  - **Jogar:** a mão vale **3 pontos** e **ninguém pode pedir truco**.
  - **Correr:** o adversário ganha **1 ponto**.
- UI: mostrar as cartas dos parceiros em miniatura por alguns segundos, com os botões **Jogar / Correr**.

### 2.9 Mão de ferro (11 x 11)
- Quando **os dois times** estão com 11, todos jogam **sem ver as próprias cartas** (cartas viradas para baixo, escolha às cegas).
- Ninguém pode pedir truco. Quem ganhar a mão vence a partida.
- Os bots também jogam às cegas (escolhem aleatoriamente).

### 2.10 Carta coberta
- A partir da **2ª rodada**, o jogador pode jogar uma carta **virada para baixo**.
- Ela **vale zero**: perde para qualquer carta e não empata. Serve para esconder informação.
- Não pode na 1ª rodada nem na mão de ferro.
- UI: um toggle "Cobrir" acima da mão. Com ele ligado, a próxima carta sai coberta.

> **Configurações avançadas [SUGESTÃO]:** deixar em "Regras da casa" a opção de ligar ou desligar mão de ferro, carta coberta e o critério de empate triplo (ninguém pontua / pé ganha). O padrão é o descrito acima.

---

## 3. Visual das cartas [OBRIGATÓRIO]

- Usar o **baralho padrão francês clássico** (o desenho tradicional de baralho de jogar).
- O uso está liberado pelo cliente após consulta jurídica. Mesmo assim, prefira um pacote de **domínio público / CC0** e **registre a fonte e a licença no README**. Candidatos:
  - Kenney "Playing Cards Pack" (CC0). Conferir a página antes de usar.
  - Baralhos SVG em domínio público no Wikimedia Commons. Conferir a licença de cada arquivo.
- Verso do baralho: desenho clássico padrão. Versos alternativos entram como cosméticos da loja.
- Os assets ficam **empacotados no app**, sem depender de internet.

### 3.1 Destaque de manilhas (ajuda para iniciantes)
Vale **só para a mão do próprio jogador**:
- **Manilha comum (♦ ♠ ♥):** borda dourada de 2–3 px e brilho suave (glow dourado estático).
- **Zap (♣):** borda dourada **mais grossa**, brilho **pulsando** devagar e uma tag pequena "ZAP" no canto.
- **Bônus [SUGESTÃO]:** um "ícone de força" discreto (1 a 3 barrinhas) nas cartas comuns 2, 3 e A, que só aparece no Fácil e no modo dica.
- O destaque pode ser desligado nas configurações ("Modo raiz").
- A **vira** fica sempre visível no centro, com a legenda "Manilha: Q", por exemplo.

---

## 4. Telas e fluxo

### 4.1 Primeira abertura
1. Splash com logo.
2. Pede o **nome do jogador** (até 12 caracteres) e a escolha de **avatar**.
3. Oferece o **tutorial** (dá para pular).
4. Entrega as **100 moedas do dia**.

### 4.2 Menu inicial
Botões grandes, para uso com o polegar, em layout **retrato**:
- **JOGAR** (modo Normal)
- **APOSTADO** (mostra o saldo de moedas)
- **Loja**
- **Estatísticas e conquistas**
- **Tutorial**
- **Perfil** (nome e avatar)
- **Configurações** (ícone de engrenagem)
- No topo: avatar, nome e saldo de moedas, com um aviso "Moedas diárias disponíveis!" quando houver.

### 4.3 Fluxo do JOGAR (Normal)
`Escolher modo (1x1 / 2x2 / 3x3)` → `Escolher dificuldade (Fácil / Médio / Difícil / Mestre)` → `Mesa`

### 4.4 Fluxo do APOSTADO
`Escolher modo` → `Escolher aposta` → `Mesa`

| Aposta | Nível dos bots | Ganhou | Perdeu |
|---|---|---|---|
| 5 | Médio | +5 | −5 |
| 10 | Difícil | +10 | −10 |
| 25 | Difícil | +25 | −25 |
| 50 | Mestre | +50 | −50 |
| 100 | Mestre (agressivo) | +100 | −100 |

- Não deixa apostar mais do que o saldo.
- O saldo nunca fica negativo.
- Abandonar uma partida apostada conta como derrota (com confirmação antes).
- A diferença do "Mestre agressivo" é que ele blefa melhor e pressiona mais com truco. **Não é trapaça.**

### 4.5 Moedas diárias
- **100 moedas** uma vez por dia (data local do aparelho), resgatadas ao abrir o app.
- Não acumulam: se o jogador não abriu ontem, perdeu as de ontem.
- Como é offline, mudar o relógio do celular burla o sistema. **Aceitável**: é um jogo single-player, sem valor real.

### 4.6 Configurações
- Efeitos sonoros (liga/desliga + volume)
- Música (liga/desliga + volume)
- Vibração (liga/desliga). Obs.: o iPhone não suporta vibração via navegador. Esconder a opção onde não funcionar.
- Velocidade dos bots (Lenta / Normal / Rápida)
- Destaque de manilhas (liga/desliga)
- Modo dica (liga/desliga; disponível só no Normal)
- Confirmar carta antes de jogar (toque único ou toque + confirmar)
- Tempo por jogada para o humano (Sem limite / 30 s / 15 s)
- Regras da casa (ver 2.10)
- Resetar progresso (com confirmação dupla)

### 4.7 Fim de partida
Tela com vitória ou derrota, placar final, moedas ganhas ou perdidas e destaques (ex.: "Você trucou 4 vezes e ganhou 3"). Botões: **Jogar de novo** e **Menu**.

---

## 5. Mesa (tela da partida)

### 5.1 Layout em retrato (inspirado no Uno)
- **Embaixo:** a mão do jogador (3 cartas grandes, viradas para cima).
- **Em volta:** cada bot mostra **avatar redondo + nome + as cartas que ainda tem**, viradas para baixo (verso do baralho), mostrando a quantidade.
- **Posições:**
  - **1x1:** você embaixo, adversário em cima.
  - **2x2:** você embaixo, parceiro em cima, adversários à esquerda e à direita.
  - **3x3 (hexágono):** você embaixo; seguindo o sentido anti-horário: adversário (direita-baixo), parceiro (direita-cima), adversário (cima), parceiro (esquerda-cima), adversário (esquerda-baixo).
- **Parceiros** têm uma moldura de cor do time (ex.: azul) e adversários outra cor (ex.: vermelho).
- **Vez de quem:** um anel de progresso animado em volta do avatar.
- **Centro:** monte + vira, e as cartas jogadas na rodada (cada uma perto de quem jogou).
- **Topo:** placar "NÓS x ELES" (0–12), o valor atual da mão (1/3/6/9/12) e 3 bolinhas com o resultado de cada rodada (ganhou / perdeu / empate).

### 5.2 Botões da mesa
- **TRUCO**: o texto muda conforme o contexto (TRUCO → SEIS → NOVE → DOZE) e fica desabilitado quando não se pode pedir.
- **Sinal** 👁 (só em 2x2 e 3x3)
- **Chat** 💬
- **Cobrir** (toggle, a partir da 2ª rodada)
- **Correr** (ir ao baralho, com confirmação)
- **Pausa** (abre configurações rápidas e "Sair")

### 5.3 Pedido de truco
- Ao pedir: animação grande **"TRUCO!"** com a tela tremendo, som de grito e vibração curta.
- Quem recebe vê um modal com **Aceitar / Correr / SEIS!** (o botão de aumento troca conforme o nível).
- Bots levam de 0,8 s a 2 s para responder (com variação aleatória, para parecer humano).

---

## 6. Sinais (comunicação privada do time) [OBRIGATÓRIO]

- **Só os parceiros veem.** O adversário não vê nada, nem que um sinal foi feito.
- Não existem no 1x1.
- Botão **Sinal** abre uma roda ou grade com:

| Sinal | Significado |
|---|---|
| **A** | Tenho Ás |
| **2** | Tenho 2 |
| **3** | Tenho 3 |
| 👎 Joinha pra baixo | Não tenho nada |
| ♦ Manilha de ouros | Tenho pica-fumo |
| ♠ Manilha de espadas | Tenho espadilha |
| ♥ Manilha de copas | Tenho copas |
| ♣ Zap | Tenho o Zap |

- O sinal aparece como um **balão sobre o avatar** de quem fez (para os parceiros), por cerca de 3 s, e fica num histórico pequeno da mão (toque no avatar para rever).
- O humano pode mandar vários sinais por mão (ex.: ♣ e 3).
- **Bots parceiros também sinalizam** para o humano, com honestidade e conforme o nível:
  - Fácil sinaliza às vezes.
  - Médio ou acima sinaliza sempre a melhor carta no início da mão e responde quando o humano pergunta "Tem alguma coisa?".
- Bots parceiros **usam** os sinais recebidos nas decisões (ver seção 8).

---

## 7. Chat de frases prontas (todos veem) [OBRIGATÓRIO]

O chat é uma lista de frases prontas, sem digitação livre. A mensagem aparece como balão sobre o avatar e num log que pode ser aberto. **Todos na mesa veem**, inclusive adversários, como na conversa de mesa real.

### 7.1 Frases de jogo (têm efeito nos bots)

| Frase | Efeito no bot parceiro | Efeito nos bots adversários |
|---|---|---|
| "Faz essa rodada!" | Tenta ganhar a rodada atual com a **menor carta que vence** | Ouvem; Difícil ou acima tende a jogar forte para segurar |
| "Deixa comigo" / "Eu faço" | Joga a carta mais baixa (queima) nesta rodada | Ouvem e consideram que você está forte (credibilidade conforme o nível) |
| "Tem alguma coisa?" | Responde com **sinal** (privado). No 1x1, não aparece | — |
| "Não tenho nada" | Assume que você está fraco: evita truco e joga para ganhar sozinho | Podem acreditar ou desconfiar (ver 8.4) |
| "Pede truco!" | Pede truco na vez dele, se a mão não for péssima | Ficam alertas |
| "Não pede truco" | Evita pedir truco nesta mão | — |
| "Aceita!" / "Corre!" | Pesa muito na resposta dele a um truco | — |
| "Joga a maior" / "Joga baixo" | Segue a instrução nesta rodada | — |
| "Desce pra mim!" (pedido aos adversários para aceitar) | — | Provocação; bots podem responder com frase de zoeira |

### 7.2 Frases de zoeira (só sabor; bots também mandam)
"Truco é truco!", "Desce!", "Tá com medo?", "Vem pro pau!", "Pode pedir que eu aceito", "Ladrão!", "Que sorte, hein", "Boa jogada", "Foi mal, parceiro", "GG", "Essa foi de ZAP", "Corre não!".

- Bots mandam zoeira com moderação: no máximo 1 a cada ~20 s por bot, e mais nos níveis altos ou depois de jogadas marcantes.
- Bots respondem quando são provocados (ex.: humano pede truco e manda "Tá com medo?", e o bot que aceita manda "Desce!").

---

## 8. IA dos bots [OBRIGATÓRIO]

### 8.1 Regra de honestidade (a mais importante)
O bot **só pode receber** um objeto `PlayerView` com:
- a própria mão;
- a vira;
- as cartas já jogadas e visíveis (cartas cobertas aparecem como "coberta");
- placar, valor da mão, histórico de pedidos de truco;
- sinais recebidos **dos próprios parceiros**;
- mensagens do chat;
- na mão de 11, as cartas dos parceiros (quando a regra permite).

**Arquitetura exigida:** o motor do jogo (`GameEngine`) guarda o estado completo e expõe apenas `getViewFor(playerId)`. O código do bot **não tem acesso** ao estado completo. Isso garante por design que nenhum bot trapaceia, inclusive bots do mesmo time, que só sabem uns dos outros o que foi sinalizado.

### 8.2 Como o bot pensa
1. **Força da mão:** pontuação a partir do ranking das cartas (manilhas, 3, 2, A são fortes).
2. **Estimativa de vitória (Monte Carlo honesto):** sortear N distribuições possíveis das **cartas ainda não vistas** entre os outros jogadores, respeitando o que os sinais e o chat sugerem, e simular a mão. O resultado é a probabilidade de ganhar.
3. **Escolha da carta**, com heurísticas clássicas:
   - Se o parceiro já está ganhando a rodada → jogar a carta mais baixa.
   - Se dá para ganhar → usar a **menor carta que vence**.
   - Se não dá para ganhar → queimar a menor.
   - 1ª rodada é importante (desempata), então avaliar se vale gastar carta boa.
   - Guardar o Zap para matar a carta forte do adversário quando fizer sentido.
4. **Truco:** pedir, aceitar, correr ou aumentar conforme a probabilidade estimada, o placar (ex.: perto de 12, arriscar mais ou menos) e a taxa de blefe do nível.

### 8.3 Níveis

| Parâmetro | Fácil | Médio | Difícil | Mestre |
|---|---|---|---|---|
| Simulações Monte Carlo | 0 (só heurística simples) | 50 | 300 | 1000 |
| Memória de cartas jogadas | Esquece às vezes | Lembra | Lembra | Lembra + infere |
| Chance de erro proposital | 25% | 10% | 3% | 0–1% |
| Blefe (truco com mão fraca) | Quase nunca | Raro | Moderado | Calculado (conforme placar e perfil do humano) |
| Usa sinais do parceiro | Às vezes | Sim | Sim | Sim, e planeja em dupla |
| Credibilidade dada ao chat do adversário | Acredita em tudo | Acredita parcialmente | Desconfia | Mede o histórico de blefes do humano |
| Aceitar truco | Medroso ou aleatório | Razoável | Bom | Ótimo |

**Mestre "lê" o humano:** guarda localmente estatísticas simples dos blefes do jogador (ex.: com que frequência ele truca com mão fraca) e ajusta a credibilidade. Isso é legítimo, porque um jogador humano experiente faz o mesmo.

### 8.4 Como o chat entra na decisão
- **Do parceiro humano para o bot:** a instrução é seguida com alta prioridade, a não ser que seja absurda (ex.: "Faz essa rodada" quando o bot não tem carta que vença; nesse caso ele queima a menor e responde "Não dá, parceiro").
- **Do adversário para o bot:** a frase vira uma "pista" com peso igual à credibilidade do nível (tabela 8.3). Ex.: humano manda "Não tenho nada" e depois pede truco. O Difícil reduz a credibilidade, porque é blefe provável.
- **Entre bots:** bots do mesmo time usam frases e sinais entre si do mesmo jeito (os sinais ficam invisíveis para o humano adversário).

### 8.5 Naturalidade
- Atraso de jogada de 0,6 a 1,8 s, com variação (ajustável pela "velocidade dos bots").
- Às vezes "pensam" mais antes de aceitar um truco (suspense).

---

## 9. Nomes dos bots [OBRIGATÓRIO]

A cada partida, sortear nomes **sem repetir** na mesa. Lista base com nomes comuns do Brasil e alguns menos comuns:

```
José, João, Antônio, Francisco, Carlos, Paulo, Pedro, Lucas, Luiz, Marcos,
Luis, Gabriel, Rafael, Daniel, Marcelo, Bruno, Eduardo, Felipe, Rodrigo, Gustavo,
Matheus, Fernando, Fábio, Leonardo, Thiago, Diego, Vinícius, André, Ricardo, Sérgio,
Raimundo, Sebastião, Geraldo, Jorge, Roberto, Juliano, Wesley, Anderson, Renan, Caio,
Igor, Otávio, Heitor, Davi, Arthur, Bernardo, Murilo, Enzo, Kauã, Breno,
Maria, Ana, Francisca, Júlia, Antônia, Juliana, Adriana, Fernanda, Márcia, Patrícia,
Aline, Camila, Bruna, Letícia, Amanda, Larissa, Beatriz, Mariana, Gabriela, Vanessa,
Sandra, Luciana, Cristina, Daniela, Rita, Tatiane, Renata, Carla, Raquel, Simone,
Helena, Valentina, Sofia, Laura, Isadora, Manuela, Lívia, Cecília, Yasmin, Rayssa,
Josefa, Benedita, Iracema, Dandara, Jussara, Cleide, Odair, Valdir, Juvenal, Tião
```

[SUGESTÃO] 15% das vezes, mostrar um apelido de mesa no lugar do nome: "Zé do Zap", "Tonhão", "Dona Cida", "Mineiro", "Seu Valdir", "Paulinha", "Chicão", "Tia Neide".

---

## 10. Avatares

- Usar **DiceBear** gerando os avatares **na build** (SVG empacotado no app, sem chamar API, porque o jogo é offline).
- Usar **somente estilos com licença CC0** (ex.: *Lorelei*, *Pixel Art Neutral*). Conferir a licença de cada estilo no arquivo de definição antes de usar, porque estilos diferentes têm licenças diferentes.
- Gerar uns **40 avatares** fixos (seeds fixos) para os bots.
- O jogador escolhe entre 12 avatares liberados. Os demais podem ser desbloqueados na loja.
- Registrar a licença e o crédito no README e numa tela "Créditos" do app.

---

## 11. Economia e loja

- **Fonte:** 100 moedas por dia + vitórias no Apostado + conquistas.
- **Gastos:** apostas e loja.
- **Itens da loja (cosméticos, sem vantagem no jogo):**

| Item | Preço [SUGESTÃO] |
|---|---|
| Versos de baralho (clássico vermelho, azul, preto e dourado, madeira…) | 200–500 |
| Cores ou texturas da mesa (feltro verde, azul, couro, madeira de bar) | 300–600 |
| Avatares extras | 150 cada |
| Pacote de frases de zoeira extra | 400 |
| Moldura de avatar (prata, ouro) | 800 / 1500 |

---

## 12. Tutorial e modo dica

### 12.1 Tutorial interativo (≈3 min)
Uma mão roteirizada em 2x2 que ensina:
1. Ordem das cartas.
2. Vira e manilhas, com o destaque dourado.
3. Rodadas (melhor de 3) e empate.
4. Pedir e responder truco.
5. Sinais e chat.
6. Mão de 11 e mão de ferro, explicadas por texto curto.

### 12.2 Modo dica
Só no modo Normal. Mostra uma seta e uma frase curta sugerindo a jogada ("Seu parceiro já está ganhando, jogue a mais baixa"). Usa a mesma IA do nível Difícil, vendo só a mão do humano.

---

## 13. Estatísticas e conquistas

**Estatísticas (por modo e total):** partidas, vitórias, % de vitória, maior sequência de vitórias, trucos pedidos / aceitos / corridos, vezes que ganhou com o Zap, mãos de 11 jogadas e vencidas, saldo histórico de moedas.

**Conquistas (com recompensa em moedas) [SUGESTÃO]:**
- "Primeira vitória" (+50)
- "Zap na hora certa": ganhar a 3ª rodada com o Zap (+50)
- "Blefe de mestre": ganhar uma mão trucada sem manilha nem 3 (+100)
- "Doze!": ganhar uma mão valendo 12 (+150)
- "Sobrevivente": vencer uma mão de ferro (+100)
- "Lenda": vencer 10 partidas no Mestre (+500)

---

## 14. Áudio e efeitos

- Sons: embaralhar, distribuir, jogar carta, vitória ou derrota de rodada, grito de "TRUCO!" / "SEIS!" / "NOVE!" / "DOZE!", moedas.
- Fonte sugerida: pacotes de áudio CC0 (ex.: Kenney). Conferir a licença.
- Vibração curta no truco e na vitória (onde o aparelho suportar).
- Música ambiente leve e opcional, em loop curto.

---

## 15. Requisitos técnicos [SUGESTÃO, salvo indicação]

- **Stack:** TypeScript + HTML5. UI em React ou similar, animações em CSS ou Framer Motion. Phaser é opcional, porque um DOM bem feito resolve um jogo de cartas.
- **PWA [OBRIGATÓRIO]:** manifest, service worker com cache de todos os assets e funcionamento 100% offline depois da primeira visita. Pode ser instalado na tela inicial (Android e iOS).
- **Persistência [OBRIGATÓRIO]:** `localStorage` ou IndexedDB para perfil, moedas, data do último resgate, cosméticos, estatísticas e configurações. Versionar o schema para não quebrar saves em atualizações.
- **Arquitetura [OBRIGATÓRIO]:**
  - `GameEngine` puro (sem UI), com máquina de estados (distribuir → vira → rodadas → truco → pontuação → fim).
  - `getViewFor(playerId)` como única porta de dados para bots e UI (ver 8.1).
  - Bots num Web Worker, para o Monte Carlo não travar a UI.
  - RNG com seed opcional (facilita testes e reprodução de bugs).
- **Desempenho:** 60 fps em celular intermediário. O carregamento inicial deve ficar abaixo de 3 MB, se possível.
- **Acessibilidade:** botões de pelo menos 44 px, contraste bom e indicação de naipe que não dependa só da cor.

---

## 16. Critérios de aceite (checklist para entrega)

- [ ] Manilha correta para todas as 10 viras possíveis, incluindo vira 3 → manilha 4.
- [ ] Ordem das manilhas ♦ < ♠ < ♥ < ♣ respeitada.
- [ ] Todas as regras de empate da seção 2.6 cobertas por testes automatizados.
- [ ] Truco / seis / nove / doze, correr e ir ao baralho pontuam certo.
- [ ] Mão de 11 (ver parceiros, jogar valendo 3 ou correr dando 1, sem truco) funciona.
- [ ] Mão de ferro: cartas às cegas para todos, sem truco.
- [ ] Carta coberta: proibida na 1ª rodada, vale zero.
- [ ] Bots não acessam o estado completo (teste: o código do bot só importa `PlayerView`).
- [ ] Sinais visíveis só para parceiros; ausentes no 1x1.
- [ ] Frases do chat alteram o comportamento dos bots conforme a seção 8.4.
- [ ] Destaque dourado nas manilhas e destaque reforçado no Zap.
- [ ] 100 moedas por dia, sem acumular; apostas não deixam o saldo negativo.
- [ ] Funciona em modo avião depois de instalado.
- [ ] Nenhuma chamada de rede depois da instalação, e nenhum anúncio ou compra.

---

## 17. Entregáveis esperados

1. Código-fonte com README (como rodar, como fazer build, créditos e licenças dos assets).
2. Build PWA pronta para hospedar como site estático (ex.: GitHub Pages, Netlify).
3. Testes automatizados do motor de regras.
4. Uma tela "Créditos" com as fontes de cartas, avatares e sons.
