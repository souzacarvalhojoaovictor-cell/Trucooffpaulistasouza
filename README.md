# Truco Offline

Truco Paulista para o navegador do celular. É instalável como PWA e funciona **100% offline**. Você joga com e contra bots em **1x1, 2x2 e 3x3**. Não tem servidor, login, compras, anúncios nem rastreamento: todo o progresso fica no aparelho (`localStorage`).

| Menu | Mesa 3x3 | Sinais | Mão de 11 | Tutorial |
|---|---|---|---|---|
| ![](docs/screenshots/menu.png) | ![](docs/screenshots/mesa-3x3.png) | ![](docs/screenshots/sinais.png) | ![](docs/screenshots/mao-de-11.png) | ![](docs/screenshots/tutorial.png) |

## Como rodar

Requisitos: Node 20+ (testado com Node 22).

```bash
npm install
npm run dev        # servidor de desenvolvimento (http://localhost:5173)
npm test           # testes automatizados (regras, bots, economia)
npm run build      # gera os avatares, checa os tipos e gera o build em dist/
npm run preview    # serve o build localmente (http://localhost:4173)
```

## Como publicar

O build em `dist/` é um site estático com `base: './'` (caminhos relativos). Basta copiar a pasta para qualquer host estático:

- **GitHub Pages:** publique o conteúdo de `dist/` (por exemplo, com a action `actions/deploy-pages`).
- **Netlify / Vercel / Cloudflare Pages:** comando de build `npm run build`, pasta de publicação `dist`.

O service worker (Workbox, via `vite-plugin-pwa`) guarda todos os assets na primeira visita. Depois disso o jogo abre e roda em modo avião. O PWA só pode ser instalado quando o site é servido via HTTPS (ou `localhost`).

## Arquitetura

```
src/
  engine/        Motor puro, sem UI
    cards.ts       baralho de 40 cartas, vira, manilhas, força
    rules.ts       quem ganha a rodada e a mão (regras de empate)
    engine.ts      GameEngine: máquina de estados + getViewFor(seat)
    types.ts       PlayerView, ações, eventos
    rng.ts         RNG com seed (mulberry32)
  bots/          IA (só recebe PlayerView)
    ai.ts          Monte Carlo honesto + heurísticas + níveis
    worker.ts      Web Worker (o Monte Carlo não trava a UI)
    client.ts      cliente do worker (com fallback síncrono)
    phrases.ts     frases do chat
  state/
    controller.ts  liga motor + bots + tempos + chat/sinais + estatísticas
    store.ts       save versionado, moedas diárias, apostas
    catalog.ts     loja (versos, mesas, avatares, molduras, frases)
  ui/            React (telas, mesa, cartas, tutorial)
  audio/         efeitos e música sintetizados com Web Audio
scripts/
  gen-assets.ts  gera os avatares DiceBear na build (checa se a licença é CC0)
```

### Honestidade dos bots

O `GameEngine` guarda o estado completo e só expõe `getViewFor(seat)`. Esse é o objeto que o bot recebe: a própria mão, a vira, as cartas visíveis (as cobertas aparecem como `null`), o placar, o histórico de truco, os sinais **do próprio time**, o chat e, na mão de 11, as cartas dos parceiros. A UI do jogador humano também só usa `getViewFor(0)`.

O Monte Carlo sorteia as **cartas ainda não vistas** entre os outros jogadores. Esse sorteio respeita os sinais do parceiro (que são verdadeiros) e trata o chat dos adversários e os pedidos de truco como "pistas", com peso igual à credibilidade do nível. Um teste automatizado garante que nenhum arquivo de `src/bots/` importe o motor.

### Níveis

| | Fácil | Médio | Difícil | Mestre |
|---|---|---|---|---|
| Simulações por carta | 0 (heurística) | 50 | 300 | 1000 |
| Erro proposital | 25% | 10% | 3% | 0,5% |
| Esquece cartas jogadas | 35% | não | não | não |
| Credibilidade do chat adversário | total | 60% | 30% | conforme o histórico de blefes do humano |

O **Mestre agressivo** (aposta de 100) blefa mais e aumenta com mais frequência. Ele não trapaceia.

## Regras implementadas

Truco Paulista com:

- baralho de 40 cartas;
- vira e manilhas variáveis (circular: vira 3 → manilha 4) na ordem ♦ < ♠ < ♥ < ♣ (Zap);
- melhor de 3 rodadas, com as regras de empate (cangou);
- truco → seis → nove → doze, correr e ir ao baralho;
- mão de 11 (o time vê as cartas do parceiro; jogar vale 3, sem truco; correr dá 1 ao adversário);
- mão de ferro (11 x 11 às cegas, sem truco);
- carta coberta (a partir da 2ª rodada; vale zero).

Em **Configurações → Regras da casa** dá para desligar a mão de ferro e a carta coberta, e escolher o critério do empate triplo ("ninguém pontua" ou "pé ganha").

Detalhes:

- Quando as duas cartas da rodada estão cobertas, a rodada é tratada como empate.
- Com o tempo por jogada ligado, quando o tempo acaba o jogo joga a carta sugerida (ou a mais baixa). Num truco pendente, o jogo corre; na mão de 11, também corre.

## Créditos e licenças dos assets

| Asset | Fonte | Licença |
|---|---|---|
| Cartas (frentes) | Desenhos clássicos de **Adrian Kennard** (https://www.me.uk/cards/), convertidos em componentes React pelo pacote npm [`@letele/playing-cards`](https://github.com/letele/playing-cards) (Letele Motebang) | **CC0 1.0** (domínio público) |
| Versos das cartas | Desenhados para este projeto (SVG/CSS em `src/ui/CardView.tsx` e `src/state/catalog.ts`) | Original deste projeto |
| Avatares | [DiceBear](https://www.dicebear.com), estilo **Lorelei** (Lisa Wischofsky), gerados na build com seeds fixos | **CC0 1.0**: o script `scripts/gen-assets.ts` aborta se a licença do estilo não for CC0 |
| Sons e música | Sintetizados em tempo real com Web Audio (`src/audio/sound.ts`). O grito de "TRUCO!" usa a voz do sistema (`speechSynthesis`) quando há uma voz em português disponível | Original deste projeto |
| Ícones dos kits e da loja | [game-icons.net](https://game-icons.net) (Lorc, Delapouite e colaboradores), via `@iconify-json/game-icons`, extraídos na build | **CC BY 3.0** |
| Ícones da interface | [Phosphor Icons](https://phosphoricons.com) (`@phosphor-icons/react`) | **MIT** |
| Fontes | **Playfair Display** e **Manrope** via `@fontsource` (empacotadas, funcionam offline) | **SIL OFL 1.1** |
| Ícone do app e splash | Desenhados para este projeto | Original deste projeto |

Os mesmos créditos aparecem na tela **Créditos** do app.

## Checklist de aceite

| Critério | Onde está garantido |
|---|---|
| Manilha correta para as 10 viras (vira 3 → 4) | `tests/engine.test.ts` → "manilhas" |
| Ordem ♦ < ♠ < ♥ < ♣ | `tests/engine.test.ts` |
| Regras de empate (2.6) | `tests/engine.test.ts` → "handOutcome (cangou)" e testes do motor |
| Truco / seis / nove / doze, correr, ir ao baralho | `tests/engine.test.ts` |
| Mão de 11 (ver parceiros, jogar valendo 3 / correr dando 1, sem truco) | `tests/engine.test.ts` + modal na mesa |
| Mão de ferro: às cegas, sem truco | `tests/engine.test.ts` + mão virada na UI |
| Carta coberta: proibida na 1ª rodada, vale zero | `tests/engine.test.ts` |
| Bots não acessam o estado completo | `tests/bots.test.ts` → "honestidade dos bots" |
| Sinais só para parceiros, ausentes no 1x1 | `tests/engine.test.ts` + botão escondido no 1x1 |
| Chat altera os bots (8.4) | `tests/bots.test.ts` → "chat altera a decisão do bot parceiro" |
| Destaque dourado nas manilhas e reforçado no Zap | `src/ui/CardView.tsx` + `styles.css` (`.manilha`, `.zap`) |
| 100 moedas por dia sem acumular; saldo nunca negativo | `tests/store.test.ts` |
| Funciona em modo avião | service worker com precache de todos os assets |
| Nenhuma chamada de rede depois de instalado | não existe nenhum `fetch` no código; os avatares e as cartas vêm empacotados |

## Versões

| Versão | O que entrou |
|---|---|
| v1.3 | IA com bom senso obrigatório e leitura pelo descarte; Zap com cena própria em cada kit; correções urgentes (baús com botão Abrir, saída do fim de fase, mão de ferro, voto no truco, parceiro com sinais fortes, "Faz essa rodada", jogada automática), mão mostrada virando na mesa, frases recomendadas, pacote só inteiro, prioridade do som, verso dos bots em leque. |
| v1.4 | Evento de Natal e Réveillon (até 06/01/2027): neve e luzinhas no menu, banner com contagem regressiva, coleção "Natal no Boteco" (10 peças) por 10 missões + baú Lendário, chefão Noel do Zap (2x2, todos são Zap, truco dobrado, Difícil) que dá o kit Natal do Zap com o trenó cruzando a mesa, 3 peças do Réveillon e fogos na vitória. Depois do evento as peças ficam; as que faltaram aparecem como "Evento passado". Prints em `docs/prints/natal/`. |
| v1.4.1 | Resgates não duplicam mais: registro único de resgates gravado na hora, união na sincronização com a nuvem (baú aberto não volta; moedas de um resgate contam uma vez mesmo em dois aparelhos); Resgatar tudo em Missões/Conquistas; Abrir todos os baús com resumo; item repetido no baú vira 50% do preço em moedas (carimbo REPETIDO, sem novo sorteio); botão da loja sem saldo mostra o preço e fica desabilitado. Prints em `docs/prints/resgates/`. |
| v1.4.2 | Bots mostrando a mão ficam raros: no máximo 1 vez a cada 3 partidas por bot (memória no aparelho), nunca em duas mãos seguidas, ~10% após blefe e ~5% com carta forte, personalidade fixa por bot (Zoeiro mostra mais, Calculista quase nunca), Difícil/Mestre ainda menos; o "Era blefe!" segue a mesma raridade. |
| v1.4.3 | Inventário com botão Filtros: Raridade (escolher quais aparecem), Ordenar (raridade maior/menor, preço, nome, meus ou faltando primeiro) e Grupo (Cassino Real, Natal, Réveillon, demais coleções, Jornada, avulsos). Prints em `docs/prints/filtros/`. |
| v1.5 | Desafio diário (regras e cartas iguais para todos no dia, 1 tentativa oficial, pontuação, faixas de prêmio, sequência de 7 dias = baú Épico, ranking do dia com coroa). Correção definitiva da duplicação de baús/missões na sincronização com a conta. Evento de Natal sem emojis. Prints em `docs/prints/desafio/`. |
| v1.5.1 | Botão "Decide você" no pedido de truco, na votação do time e na mão de 11: a decisão segue as regras de bom senso dos bots. Prints em `docs/prints/decide/`. |
| v1.6 | Trilha de Natal: mini jornada do evento com 7 fases (regras especiais e adversários diferentes: Duende Pimpão, Rena Faísca, Boneco de Neve, Mamãe Noel, Coral da Praça, Chefe dos Duendes) e o Noel do Zap no fim. Até 3 estrelas por fase; prêmios por estrelas (3 a 24), os melhores pedem mais estrelas (Mesa de Natal 15, Noite Feliz 21, Baú Lendário 24). Estrelas no registro de resgates: não duplicam. Prints em `docs/prints/trilha-natal/`. |
| v1.6.1 | Trilha de Natal com biscoitos de Natal no lugar das estrelas (PNG gratuito, game-icons CC BY 3.0). Prints em `docs/prints/trilha-natal/`. |
| v1.7 | Ranqueado: divisões Bronze, Prata, Ouro, Platina, Diamante (III/II/I, 100 PR por degrau) e Lenda; vitória +20 PR com bônus de sequência, derrota −15; bots mais fortes por divisão; 3 partidas de proteção ao subir; temporada mensal com moldura exclusiva + baú pela maior divisão e reset parcial; selo da divisão no perfil e ao lado do nome na mesa. Prints em `docs/prints/ranqueado/`. |
| v1.7.1 | Evento de Natal sem missões: cada fase da Trilha dá uma peça na 1ª vitória e os biscoitos dão o resto (o melhor prêmio, Noite Feliz + Baú Lendário, pede 24 = 3 em todas). "Sair da partida" volta sempre para a Home. |
| v1.8 | Jornada Mundo 2 "Clube do Truco": fases 21–40 (bots Médio), regras novas Duas viras (8 manilhas), Carta aberta e Mão de 4; chefões Dona Rosa (30) e Barão Carteado (40); marcos de 75 a 120 estrelas; abas Mundo 1 / Mundo 2 e cenário de clube no mapa; Mundo 3 "Em breve". Prints em `docs/prints/mundo2/`. |
| v1.8.1 | Desafio do dia e banner do evento ficam na tela Jogar (saem da Home); pontinho no JOGAR quando há algo esperando. Prints em `docs/prints/menu/`. |
| v1.9 | Rivais fixos: 10 bots que voltam sempre (Normal, Apostado, Ranqueado) com personalidade no estilo de jogo, falas próprias, placar de confronto, ficha do rival (Estatísticas > Rivais) e 3 conquistas. Balões de fala longos quebram linha. Prints em `docs/prints/rivais/`. |
| v1.9.1 | Tela Jogar sem cortes (cartões com altura automática, tela rola no iPhone pequeno; banner do Natal alinhado), balões de fala sempre por cima e dentro da tela (até 2 linhas), nome de Natal vermelho com contorno branco e contorno escuro nos efeitos de nome sobre a plaquinha. Prints em `docs/prints/layout41/`. |
| v1.10 | Amigos: botão no menu (Créditos foi para Ajustes), adicionar amigo pelo nome de usuário da conta, ranking entre amigos (vitórias, % de vitória, estrelas, coleção, Ranqueado, desafio do dia, maior sequência) e perfil do amigo com resumo público do save (nunca senha). Prints em `docs/prints/amigos/` (dados de exemplo). |
| v1.11 | Duelo da mesma mão: no perfil do amigo, Desafiar (1x1, 2x2 ou 3x3, Difícil); os dois jogam as mesmas cartas e bots (mesma semente); pontuação do desafio do dia; lista de duelos em Amigos com Jogar/esperando/resultado, placar geral contra cada amigo, +80 moedas por duelo vencido e 2 conquistas. Prints em `docs/prints/duelo/` (dados de exemplo). |
| v1.12 | Tablet deitado e computador: mesa maior com painel lateral (placar, chat e atalhos), cartas maiores, menus numa coluna um pouco mais larga (sem esticar a versão de celular). Mouse com destaque ao passar e atalhos: 1–4 escolhem a carta, Enter joga, T truco, S sinal, C chat, Esc fecha. Prints em `docs/prints/telas-largas/`. |
| v1.13 | Presentes: no perfil do amigo, Mandar presente (moedas, até 200 por dia, ou 1 Baú Comum por semana); quem recebe vê o aviso no menu (e pontinho em Amigos) e resgata uma vez só. Prints em `docs/prints/presentes/` (dados de exemplo). |
| v1.13.1 | Resumo completo do jogo refeito (`RESUMO.txt`; o da v1.0 virou `RESUMO-v1.0.txt`) e 40 prints novos em `docs/prints/` (todas as telas, incluindo as novas). Correção: o aviso de presente no menu podia não aparecer ao abrir o app (a tela do menu não se atualizava quando os presentes chegavam). |
| v1.14 | Jornada · Mundo 3 "Cassino Clandestino" (fases 41–60, bots no Difícil): cenário de porão com luz vermelha, roletas e fumaça; chefões Madame Roleta (fase 50, prêmio mesa Porão Secreto) e O Coringa Mascarado (fase 60, melhor de 3, time do chefão no Mestre, prêmio kit Fichas Marcadas + baú Épico). Modificadores novos: Vira escondida, Primeira surpresa, Minha carta aberta, Sem correr e Melhor de 3 (placar da série no topo da mesa e tela entre as partidas). Marcos de 135, 150 e 165 estrelas; conquistas de chefão e de 3 estrelas por mundo e da série 2 a 0; missão semanal dos mundos novos. |
| v1.15 | Jornada · Mundo 4 "Grande Salão" (fases 61–80, bots no Mestre): cenário de salão de gala com lustres de cristal, espelhos, mármore e colunas douradas; chefões Comendador Valente (fase 70, prêmio avatar Banqueiro) e A Banqueira (fase 80, melhor de 3, prêmio verso Cofre de Ouro + baú Lendário). Modificadores novos: Vira giratória (vira nova a cada rodada), Truco único, Mundo invertido (4 é a comum mais forte) e Tempo relâmpago (5 s). Marcos de 180, 195 e 210 estrelas. Correção: com Vira escondida + Baralho limpo a IA considerava cartas fora do baralho na 1ª rodada. |
| v1.16 | Jornada completa · Mundo 5 "Mesa dos Lendários" (fases 81–100) com o nível novo LENDA (Mestre sem nenhum erro proposital e leitura de jogo no máximo); cenário dourado com mesas flutuando e estátuas. Chefões O Mestre Sem Nome (fase 90, melhor de 3, prêmio moldura Coroa da Mesa) e O Rei do Truco (fase 100, melhor de 3; antes de cada partida o Rei sorteia 2 regras do Mundo 5; entrada épica com holofotes, coroa caindo e as regras sorteadas; prêmio conjunto Lenda do Truco + baú Lendário). Fim da Jornada: créditos com os chefões derrotados e os números da Jornada, e o selo "Lenda do Truco" no perfil (visível para os amigos). Marcos até 300 estrelas (225 a 285, e 300 = moldura animada exclusiva Estrela Suprema + baú Lendário). Conquistas Jornada concluída e 300 estrelas. Testes conferem que as 100 fases abrem, terminam e dão o prêmio certo. |
| v1.16.1 | Objetivos visíveis antes de jogar: na Trilha de Natal cada fase mostra o que vale cada biscoito (os já conquistados ficam acesos). Durante qualquer fase da Jornada ou do evento, tocar no nome da fase no topo da mesa (ou abrir a Pausa) mostra os objetivos de estrelas/biscoitos. |
| v1.16.2 | Desafio do dia: o cartão mostra os 3 objetivos antes de jogar (as 2 regras extras valem +150 pts cada), e a pausa da partida também lista os objetivos do desafio. |
| v1.16.3 | Manilhas comuns (copas, pica-fumo, espadilha): uma animação só, igual para os 3 naipes, maior (brilho, raios, 3 anéis, ícone do kit e "MANILHA!"); o Zap continua com a cena exclusiva. Corrigido o efeito do kit Ninja, que não aparecia. |
| v1.16.4 | Pausa da partida: lista as missões do dia e da semana com o progresso (x/meta, "pronta" ou "resgatada"), em qualquer modo. |
| v1.16.5 | Trilha de Natal: vencer uma fase não joga mais o prêmio direto no inventário. A fase ganha o botão "Resgatar", que abre a revelação da peça e das moedas; o fim da partida avisa que o prêmio foi liberado e o banner conta o resgate pendente. Saves antigos não recebem em dobro. |
| v1.16.6 | Publicação no GitHub Pages voltou a funcionar: os testes de partidas inteiras da Jornada estouravam o tempo no servidor do GitHub desde a v1.15 (tempo limite dos testes aumentado). |
| v1.16.7 | Jornada: abas dos mundos com nomes curtos (Boteco, Clube, Cassino, Salão, Lendários), roláveis sem cortar nem quebrar; portal "Ir para o Mundo X" no topo de cada mundo (com cadeado e "Vença o chefão" até vencer o chefão). Loja: botões de compra mostram só o preço. "Faz essa rodada!": o parceiro só responde "Não dá" se nenhuma carta vencer a mesa; bots também dizem "Deixa comigo". 3 opções de ícone novo em docs/prints/icone-v2. |
| v1.16.8 | Ícone de Natal (opção 2, Azevinho): a ficha com listras vermelho-e-branco, azevinho e neve; tela de abertura e favicon combinando. Para voltar à ficha normal depois do evento: npm run icons. |
| v1.16.9 | Duelo da mesma mão com o "fantasma" do amigo: o adversário principal usa nome, avatar, moldura, efeito de nome, kit, divisão do Ranqueado e o time do amigo, com selo de fantasma e "Bot jogando no lugar de…" na ficha; o bot imita o estilo dele (truco, blefe, corrida, sinais) tirado só de taxas do resumo público. Mesmas cartas para os dois. |
| v1.16.10 | Duelo: se o perfil do amigo não carregar, o fantasma aparece pelo menos com o nome dele (nunca um bot qualquer). Número da versão no fim de Configurações, para conferir se o app atualizou. |
| v1.16.12 | Novo código de presente "Pidão": 1 item Épico e 1 Raro de outra categoria (que você ainda não tem) e 100 moedas, uma vez por conta; antes do presente, carimbo "PIDÃO CERTIFICADO" e uma mensagem engraçada sorteada. |
| v1.16.13 | Cartas com bordas finas: nos versos, a margem branca virou um filete de ~3,5% e a arte ocupa quase a carta toda (mão dos bots, prévia da loja); nas frentes, a moldura ficou rente à borda e o índice, os naipes e as figuras ficaram maiores. Vale para todos os versos e frentes. |
| v1.16.14 | Truco recebido no 1x1: a janela mostra só Correr, Aceitar e Aumentar (SEIS/NOVE/DOZE), sem "Decide você". "Decide você" fica só no 2x2/3x3 (votação) e na mão de 11 em equipe. Conferido no Normal, Apostado, Ranqueado, Jornada, Desafio e Duelo. |
| v1.17 | Modo online v1: JOGAR > Normal/Apostado > OFFLINE/ONLINE. Criar sala (nível dos bots ou aposta), código de 5 letras com Copiar/Compartilhar, convite para amigos, sala de espera com times, lugares e "Pronto"; lugares vazios viram bots. Entrar com código ou convite, com erros claros. "Desafiar ao vivo" em Amigos. O aparelho do dono roda a partida e cada jogador recebe só a própria mão. Queda: bot joga por quem caiu (60 s para voltar); dono caiu: espera 60 s e encerra com a aposta devolvida. "Voltar para a partida" no menu. Conquista "Primeira partida online". Precisa da configuração do Firebase: ver `docs/online-firebase.md`. |
| v1.18 | Raridade MÍTICO acima de Lendário (vermelho-carmesim e ouro prismático, borda animada, selo "MÍTICO"): nunca na loja, baús, pacotes ou presentes. Conjunto "Lenda do Truco" (fase 100, agora com naipes e frases) e moldura "Estrela Suprema" (300 estrelas) viram míticos, com entrega automática para quem já tinha. 6 conquistas míticas (O Magnata, Invicto, Topo da Tabela, Colecionador Supremo, Senhor dos Rivais, Disciplina de Ferro) com kit "Cofre do Magnata" (Zap com cofre explodindo), moldura, efeito de nome, mesa, verso e avatar novos. Nova aba "Míticos" no Inventário com requisito e barra de progresso. Títulos (comuns e míticos animados) embaixo do nome na mesa, no perfil e em Amigos, aba "Títulos". Entrada mítica do avatar no início da partida (também online). Cena de desbloqueio mítico e aviso aos amigos no ranking. |
| v1.19 | Animações refeitas dos itens que viraram míticos: Aura da Lenda (anel carmim-ouro girando, 4 cartas com os naipes e faíscas em órbita), Estrela Suprema (explosão de raios e 8 estrelas cintilando), avatar Lenda do Truco (brilho passando e faíscas na coroa), Chama da Lenda (fogo subindo pelas letras e labaredas), Chuva de Naipes da Lenda (chuva em duas camadas, filigrana e medalhão com coroa), Corte Lendária (holográfico carmim-ouro com cintilações), Mesa dos Lendários (nebulosa, estrelas cadentes e coroa-constelação se desenhando), Panteão da Lenda (faixa de luz, raios e faíscas na manilha) e Lendas (nome do time prismático no placar). Corrige erro de tela na partida da v1.18 (entrada mítica). |
| v1.20 | Código de presente com todos os itens Míticos que vale uma vez só no jogo inteiro: a primeira conta que resgatar trava o código na nuvem; para os outros aparece "já foi usado por outro jogador". Precisa estar logado e com internet. Selo "MÍTICO / ÚNICO NO JOGO" na abertura. |
| v1.21 | Evento: todos os prêmios da Trilha de Natal (biscoitos) e o prêmio de cada fase do caminho agora abrem uma prévia ao tocar (o item na mesa, o baú com as chances, as moedas) e dizem quanto falta; quando liberado, o botão Resgatar fica na própria prévia. |
| v1.22 | Animações míticas sem travar: só transform/opacity (anéis, brilhos, chuva de naipes e medalhões em camadas próprias), versão leve na grade do Inventário, pausa fora da tela e atrás de janelas abertas. Etiquetas: sem "Seu"/"Usar"; item equipado ganha o selo "Equipado"; sem o item continua cinza com cadeado. |
| v1.23 | BUG do Apostado de 1000 corrigido: o bot nunca mais fica parado (resposta do bot com prazo, jogada automática quando o tempo dele acaba ou quando a decisão dá erro, vigia de 10 s com botão "Destravar partida"; partida encerrada por erro devolve a aposta). Nova categoria Grito de Truco (17 gritos, do Clássico ao mítico Grito do Rei pela conquista Rei do Doze). Evento: Trilha de Natal só com peças de Natal (título Ajudante do Noel, Grito Sino de Natal, verso Trenó na Lua) e fase de Réveillon "Contagem Regressiva" com as peças de Ano Novo. |
| v1.24 | Nova categoria Placar (13 placares: do Letreiro de Madeira ao mítico Placar da Lenda pela Jornada), com efeito ao pontuar, na mão de 11 e cena de vitória. Mesa mítica Galeria das Lendas refeita (mármore negro com veios de ouro, moldura com friso de naipes, brasão apagado, facho de luz; 2 versões para escolher). Tela "Como você quer jogar?" repaginada: pílula Repetir, carrossel Evento/Desafio do dia e grade 2x2 dos modos, sem rolar. |
| v1.25 | Novo código de presente: 1 item mítico aleatório de cada categoria (uso único por conta). |
| v1.26 | Raridade exclusiva "Primeira Dama" (invisível para quem não tem), kit romântico completo de 13 peças e código de uso único no jogo inteiro com abertura em envelope. |
| v1.26.1 | Primeira Dama: envelope do presente corrigido (carta não aparece antes de abrir, selo some ao abrir, itens em grade) e entrada na mesa com pétalas maiores. |
| v1.26.2 | Mesa Primeira Dama mais rica: estampa de corações nas bordas, moldura dourada, rosas e candelabros nos cantos, medalhão suave no centro, luzes e pétalas atravessando. |
| v1.27.0 | Correções visuais: texto que se ajusta sozinho (diminui e, no mínimo, quebra em 2 linhas) nas figuras das cartas, gritos, avisos embaixo da mesa (que agora empilham em vez de sair da tela), objetivos do desafio do dia, trilha de Natal e Ranqueado; "Decide você" e votação nunca no 1x1 (inclusive Jornada e duelo); abas do ranking de Amigos voltaram a mostrar o texto; fichas da vitória atrás do título; trilha de Natal com cartões maiores; presente sem a barra vermelha; inventário sem o texto de instrução; Rivais como linha das Estatísticas; Ranqueado com o prêmio da temporada em destaque e regras em "Ver mais". |
| v1.27.1 | Visual: cartas jogadas bem maiores no centro; Perfil virou vitrine (avatar, moldura, título, itens equipados, estatísticas, 3 conquistas em destaque escolhidas por você, coleção por raridade, divisão do Ranqueado), igual no perfil de amigo; fim de partida com destaques, barras das missões, placar contra o rival e sequência animada (toque pula); inventário com cabeçalho compacto, miniaturas reais (mesa com feltro e cartas, naipes numa carta, grito animado ao tocar, time com emblema próprio e placar), títulos com raridade e como conseguir; Loja sem "Já é seu"; gritos escalam pela raridade (brilho, impacto na mesa, tremida e partículas, mítico toma a tela); tela larga com menu em duas colunas, inventário/loja com mais colunas e detalhe lateral; Jornada com cabeçalho menor, nome da fase nos nós, chefões maiores com ícone e cor por mundo; baús maiores na cor da raridade e abertura mais forte. |
| v1.27.2 | Novidades: botão Compartilhar na vitória (imagem no estilo Cassino Clássico com placar, modo, nome/título/avatar e o destaque da partida; compartilha ou baixa, sem nenhum dado de conta); recompensa por dias seguidos (Dia 1 20 · 30 · 40 · 50 · 60 · 80 · Dia 7 Baú Épico, perdeu um dia recomeça; separada das 100 moedas diárias e das missões; sincroniza com a conta e voltar o relógio não libera de novo); brilho discreto no avatar de quem usa item mítico (mesa, sala online e perfil); Primeira Dama segue invisível para quem não tem. |
| v1.28.0 | Correções: teste que monta a fase 48 "Primeira surpresa" (e todas as fases 1x1 da Jornada) garantindo que nunca há votação nem "Decide você" — o print do resumo era antigo (v1.14); mesa em tela larga com as cartas jogadas do centro bem maiores (lado a lado no 1x1, em linha no 2x2). Novo, pronto para ligar no Firebase (sem ele o jogo segue como antes): pedidos de amizade (enviar, aceitar, recusar, cancelar, aba Pendentes, número no botão Amigos, remover dos dois lados, pedidos cruzados viram amizade, amigos antigos continuam), ranking global (top 100 + sua posição fixa no rodapé, ouro/prata/bronze, perfil com "Enviar pedido de amizade", sem itens da Primeira Dama) e regras de segurança do banco (cada um só escreve o seu; pontos só variam o que cabe numa partida). Passo a passo em docs/amigos-ranking-firebase.md. |
| v1.29.0 | Menu limpo: faixa fina no topo (avatar+nome abre o Perfil, selo 🔥 da sequência, moedas, engrenagem dos Ajustes), JOGAR + fileira Missões · Loja · Coleção · Amigos, faixa do evento com contagem; cabe no iPhone sem rolar. Estatísticas viraram aba do Perfil, Tutorial virou "Como jogar" nos Ajustes, Inventário virou Coleção. Dias seguidos em janela que abre sozinha 1x por dia (sem rolagem, X para fechar, selo 🔥 reabre para ver). Bolinhas só onde há algo (sem bolinha no JOGAR; Coleção com item novo). Neve e decorações atrás do conteúdo; trilha de Natal com descrição sem serifa, próximo prêmio brilhando, resgatados esmaecidos com ✓, miniatura de mesa com feltro, título de verdade e botão fixo "Jogar fase X". Auto-fit nunca quebra palavra. Animações da rodada (manilhas, sinais, avisos) por cima de avatares e placar. Loja com ✓ dourado (sem carimbo vermelho nem selo verde) e ícones dos modos no mesmo estilo dourado. |
| v1.29.1 | Código dono: dá todos os itens do jogo (menos os da Primeira Dama) e vale uma vez só no jogo inteiro, em qualquer conta. |
| v1.29.2 | Filtro de Raridade da Coleção: opção Mítico (depois de Lendário) e Primeira Dama (só para quem tem algum item dela); Todas e Limpar incluem as duas. |
| v1.29.3 | Cabeçalho (seta + título) sempre em linha própria, sem a barra da Coleção por cima; selo Equipado no canto superior esquerdo do card, sem cobrir a raridade; nomes dos cards com margem interna no auto-fit. |
| v1.30.0 | Primeira Dama: chuva de pétalas rosa por ~3 s no início da partida quando alguém está com o título dela (offline e online, todos veem); a mesa dela aparece para todos da partida enquanto ela estiver na sala, sem mudar os equipados de ninguém. |
| v1.31.0 | Contas e saves no Firebase: o token do GitHub saiu do site; as contas antigas migram sozinhas no primeiro login, ficando sempre com o progresso maior; travas dos códigos mantidas. Bilhete da Primeira Dama cifrado com o próprio código. Preparação dos avatares modulares (molde, peças de vetor, prompts e importador; ainda não aparecem no jogo). |
| v1.31.1 | Contas: o progresso antigo é apagado do banco assim que cada conta migra; falha de rede na migração nunca vira "conta sem progresso". Regras finais sem a conta técnica de migração. |
| v1.32.0 | Kit Fundador (presente dos fundadores): paleta azul-meia-noite, ouro envelhecido e lacre; selo de cera novo; moldura, verso, frentes, naipes, mesa, kit de manilha, placar, título, nome, time e frases refeitos; entradas do Fundador e da Primeira Dama na partida; barra de presentes com ícones desenhados (sem emoji); ids de desenho únicos (sem buracos brancos); revelação, plaquinha da mesa e zap sem cortes. |
| v1.32.1 | Hotfix: presentes, baús, revelações, bilhete e janelas abrem por cima de tudo (fundo opaco, nada do menu aparece); a revelação rola dentro da janela com "Equipar tudo" e "Fechar" fixos embaixo (e o "Fechar" volta a funcionar); "Ver de novo" para Kit Fundador e Primeira Dama já resgatados. |
| v1.33.0 | Bugs jogando: truco dobrado com a animação do pedido (6/12/18/24 no placar); sinais em fila com histórico da mão; bot com mão garantida pede seis; moldura do bot de cima com folga. Placar real da lavada (22 x 0) com selo e "Maior lavada" no Perfil. Baús no topo do menu com tela própria e aviso. Abertura de baú com repetido corrigida. Ranking Global/Amigos dentro do Ranqueado. |
| v1.34.0 | Kit Fundador Fase 2: quatro gritos próprios (pena, pergaminho, medalha, selo gigante) e da Primeira Dama (flecha, cortina, coroação, grande baile); manilha e zap novos dos dois kits; nome escrito à pena, verso, naipes e moldura mais ricos; correções de prévia de grito, contador da Coleção, placar e plaquinha do nome. |
| v1.35.0 | Primeira Dama Fase 2.5: kit inteiro em ouro rosé; moldura nova (pérolas, filigrana, tiara, pingente de rubi), nome e título com brilho, verso de veludo com medalhão e pérolas (sem filete branco), placar com pérolas, rosas e brasão de rubi, plaquinha do time em veludo. |
| v1.35.1 | Avatar Primeira Dama em ouro rosé (o gerador de avatares voltava o dourado no build). |
| v1.36.0 | Caixa de presentes com seleção (resgatar/apagar, resgatados marcados), baú com o item grande no centro, "Ver animação" nos kits de manilha, placar da Ata (pena + selo no 11), time Fundadores em ouro, malhete inteiro, pena no Seis, índice das cartas de kit sem fresta. |
| v1.37.0 | Mesa do Fundador "Noite da Fundação": constelação do selo se traçando (estrela principal em lacre, Presidente/Madrinha/Sócio) numa moldura de ébano com estrelas e luas em ouro; Placar da Ata com cantos, brasão e rótulo legível. |
| v1.37.1 | Hotfix: mesa "Noite da Fundação" leve no iPhone (céu e madeira pintados uma vez em bitmap, animação só com transform/opacity em camadas isoladas); selo da constelação na área livre de cada modo (sem ficar embaixo de jogador ou carta); Mesa dos Lendários sem blur animado. |
| v1.38.0 | Moldura do Fundador "Órbita da constelação": faixa de céu de meia-noite em volta do avatar, estrelas do selo acendendo e ligadas por ouro, estrela de lacre com coroinha no alto (combina com a mesa Noite da Fundação). |
| v1.38.1 | Hotfix iPhone: mesa Noite da Fundação com o selo-constelação grande e centralizado como estampa do feltro, que se acende e se desenha a cada mão e depois fica num brilho suave (visível mesmo sem animação); moldura Órbita idem (sem contain/transform frágeis no Safari); cartas jogadas no centro da mesa; monte, avatares e balões dentro da borda; nomes com efeito sempre legíveis; placar com o brasão exatamente sobre o "Vale" e as rodadas; área do jogador mais compacta e mesa maior. |
| v1.38.2 | Noite da Fundação: a constelação se desenha UMA vez, na abertura da partida (depois do carimbo do Fundador), com a mesa livre e os nomes bem visíveis; depois fica no brilho suave e entram jogadores e cartas. Cartas do kit Fundador limpas, sem selos/gotas de lacre. |
| v1.38.3 | Noite da Fundação: a abertura da constelação acontece antes da primeira distribuição; no online o dono da sala segura as cartas e todos esperam juntos, sem poder agir. |
| v1.38.4 | Kit Fundador: verso sem a borda branca (borda de ouro do próprio desenho), estrelinhas douradas discretas no verso, no placar e nas faixas dos gritos; flâmula do grito em vermelho-lacre. |
| v1.39.0 | Mesa Vulcão nova: basalto rachado com lava baixa nas rachaduras, rio de lava no canto e brasas subindo (centro calmo para as cartas jogadas). |
| v1.39.1 | Noite da Fundação: miniatura só com o céu e prévia com a constelação piscando e o monte arrumado; manilha do Fundador centralizada com fitas de borda a borda. |
| v1.40.0 | Abertura da Primeira Dama "Rosa que floresce" (~6 s, uma vez por partida, antes da 1ª distribuição): pétalas caem, o caule de ouro rosé se desenha e as pétalas formam a rosa. Placar do Fundador na mão de 11 com a moldura pulsando em ouro (sem selo) e avatar do Fundador sem o selo na lapela. |
| v1.41.0 | Nome do Fundador "Tinta de Ata" como assinatura à pena (caligrafia com laçadas, sublinhado floreado, brilho de tinta) com o lacre novo ao lado; moldura do Fundador sem selo. Mesa dos Lendários vira "Aurora boreal" (cortinas verde e roxa ondulando, sem constelação). |
| v1.41.1 | Itens exclusivos de outros jogadores aparecem como eles equiparam (partida online: verso, baralho e kit; Amigos/perfil e rankings: avatar, mesa, verso, grito, placar, naipes e time). Nome "Tinta de Ata" sempre inteiro na plaquinha (sem escrita pela metade nem sumir). |
| v1.41.2 | Manilhas com kit sempre aparecem (saiu a opção de esconder kits dos bots, que apagava a do jogador remoto). Bots usam itens pela dificuldade: Fácil só comuns, Difícil/Mestre/Lenda e mesas altas até lendários e míticos (nunca Fundador nem Primeira Dama). Nome da Primeira Dama sempre inteiro na plaquinha. Login no app do iPhone não expira mais: fica salvo até tocar em Sair (espera o Firebase restaurar a conta; sem rede não desloga). |
| v1.41.3 | Perfil de amigo: avatar, nome, moldura e itens equipados abrem a prévia da coleção ("Você tem" + Equipar, "Você não tem" + como conseguir, ou selo "Exclusivo"). Coleção: prévia de item que você não tem mostra "Bloqueado". |
| v1.42.0 | Nome "Tinta de Ata" se escreve letra por letra seguindo o contorno de cada letra, com o preenchimento logo atrás e o floreio (na largura de cada nome) no fim; depois fica inteiro. Bots não usam míticos de conquista (Invicto, Grito do Rei…), só os de loja/Jornada. |
| v1.42.1 | Nome do Fundador menor nas listas de amigos/ranking/global (com folga no cartão). Coroa do nome Coroa de Fogo inteira (antes cortada) e enfeites de outros nomes (chamas, pétalas, floreio) sem corte na lista e no perfil. |
| v1.42.2 | Constelação da Noite da Fundação centrada no feltro (abertura e fundo). Coração do placar da Primeira Dama e coroa do Placar da Lenda exatamente acima do "Vale". |
| v1.43.0 | Nome do Fundador e "Fundadores" do placar na fonte Estonia, com as maiúsculas de floreio da própria fonte (escrita letra por letra mantida). Primeira Dama: nome e time do placar na fonte Waterfall, em ouro rosé e maior. Janela de truco: sinais do(s) parceiro(s) junto do voto e suas cartas nítidas acima do borrado. |
| v1.43.1 | Nome do Fundador nas listas de amigos/ranking/global do mesmo tamanho visual dos outros nomes. |
| v1.43.2 | Aberturas em sequência com chefão (chefão → carimbo do Fundador → constelação/rosa encurtada → cartas). "Fundadores" e o time da PD cabem em todos os placares (sem maiúsculas na fonte de assinatura). |
| v1.44.0 | Tela inicial: letreiro de eventos de ponta a ponta (cor do evento, toque abre o evento) no lugar da barra; barra de presentes só com presente para resgatar (histórico no perfil); ícone de presente desenhado; subtítulo "Paulista". Placar: nome do time por lado da mesa, igual para todos (Casal 20 > Primeira Dama > Fundadores > nome equipado). |
| v1.45.0 | Sinais na mesa em bolinha só com o símbolo, empilhados ao lado de quem sinalizou (~5 s); opção "Ordem das manilhas". Nomes do Fundador e da Primeira Dama mais encorpados. Ajustes em painéis com botões grandes (LIGADO/DESLIGADO) e Pausa com abas Objetivos/Ajustes rápidos. Home sem painel, centralizada, varal de luzes de ponta a ponta; moedas diárias como "+100" na pílula e presente como ícone na barra de cima. |
| v1.46.0 | Nova tipografia da interface: Oswald Bold nos títulos e botões (caixa alta) e Barlow nos textos; nomes de itens especiais mantêm suas fontes. Placar com os dois quadros sempre da mesma altura. |
| v1.46.1 | Correção: o fundo de feltro cobre a tela inteira, inclusive a área segura de baixo do iPhone (app na tela de início). |
| v1.47.0 | Barra de cima da home maior (avatar, nome, baú, presente, moedas e engrenagem), com espaço entre avatar e nome. Varal de Natal pendurado num preguinho dourado na plaquinha dos naipes. Plaquinha na ordem ♦ ♠ ♥ ♣ com os naipes do mesmo tamanho. |
| v1.48.0 | Coleção nova: grade fixa de categorias (3×6, nomes inteiros), "Manilhas", ícones de placar e mesa, cabeçalho da categoria com barra caprichada; cantos menos arredondados no jogo todo |
| v1.48.1 | Correções: fundo cobre a tela inteira no app da tela de início do iPhone (altura real recalculada, sem faixa escura); nome sempre inteiro na barra de cima; plaquinha do varal com prego por dentro, naipes centralizados e ♣ sem furo |
| v1.48.2 | Correções na partida: quadros do placar com a mesma largura e altura, "Fundadores" na fonte de assinatura em qualquer placar (sem o brilho solto), sinais do parceiro de cima ao lado dele, bolinhas de sinal desenhadas (sem emoji), carta jogada sempre por cima das mãos, mesa sem pular no fim da mão (sai o "+1 (correram)"), presente com ícone de caixinha com laço |
| v1.48.3 | "Ordenar" e "Mostrar a mão" no mesmo lugar, à direita da plaquinha (um some quando o outro aparece, sem mexer na mesa) |
| v1.49.0 | Decoração da home por evento: Natal com neve caindo em camadas, montinhos de neve nos botões, boneco de neve com gorro e leque de cartas, chão de neve com volume (Réveillon: confete dourado e fogos discretos; Carnaval: serpentina e confete). Efeitos reduzidos = parado |
| v1.49.1 | Janela de truco em equipe: "Deixa com [parceiro]" no lugar de "Decide você" (passa a decisão para o parceiro) |
| v1.50.0 | Topo da home em 2 linhas (avatar e nome grandes + engrenagem; foguinho, baú, presente e moedas), nome sem quebra no meio da palavra; barras logo abaixo da área segura em todas as telas; bloco central da home centralizado entre a faixa do evento e o boneco de neve |
| v1.50.1 | Amigos e duelos: o modo online não troca mais o login da conta por um anônimo; se a conta desconectar no aparelho, a tela avisa e pede a senha para reconectar (nada é apagado) |
| v1.50.2 | Conta não cai mais ao abrir o app no iPhone: login guardado no armazenamento local e reentrada automática com chave derivada (nunca a senha), apagada ao tocar em Sair |
| v1.51.0 | Topo: linha 2 sem caixa; neve e fundo até a borda de baixo no app do iPhone; assinatura do Fundador em ciclo (contorno junto com cada letra, lacre carimba depois, pausa de 8 s); nome do Fundador visível na grade da coleção; verso do Fundador escreve as assinaturas e carimba o selo |
| v1.51.1 | Verso do Fundador: marca simples (círculo fino com "S") antes do carimbo; selo e fitas entram juntos no carimbo; "Edição Beta" na vertical, no alto à direita |
| v1.52.0 | Jornada: "X de Y possíveis até aqui · N deixadas para trás"; tocar destaca as fases com menos de 3 estrelas e leva a cada uma |
| v1.52.1 | Jornada: cabeçalho numa linha ("Fase 22 · ★ 51 de 63 · 12 para trás"), sem os totais da Jornada |
| v1.52.2 | "Mostrar a mão": as cartas mostradas ficam por cima das cartas jogadas na mesa (1x1 e 2x2) |
| v1.53.0 | Bots em 4 níveis (Fácil, Médio, Difícil, Mestre): o Mundo 5 joga com Mestre agressivo; Sem-Nome e Rei com força de Mestre e mania própria; modo agressivo só blefa mais (sem aceitar no escuro); Mestre blefa mais contra quem corre muito |
| v1.53.1 | Modificador "Carta aberta": a carta aberta dos outros fica separada, inteira e um pouco maior, com borda dourada e olhinho (sem o retângulo azul); chega fechada na distribuição e vira no fim; etiqueta "ABERTA" no mesmo estilo |
| v1.53.2 | Topo da home: volta a caixa da linha 2 (foguinho, baú, presente e moedas); moedas e +100 soltos dentro dela, sem pílula própria |
| v1.53.3 | Letreiro da home rola liso no iPhone: só translate3d em camada própria, texto duplicado em laço contínuo, velocidade constante e sem re-render enquanto rola |
| v1.53.4 | Carta aberta: chega fechada e, quando todos receberam, as abertas de todos viram juntas com a mesma virada do "Mostrar a mão"; etiqueta "ABERTA" só depois; efeitos reduzidos: já abertas |
| v1.54.0 | Loja: item seu mostra o valor pago com um check discreto (ou a origem: Presente, Baú, Código, Evento...); preço e data gravados na compra; "Histórico de compras" no perfil |
| v1.55.0 | Painel do Desenvolvedor (só a conta souza: contas, anônimos, ativos, partidas online); convite discreto na home para quem joga sem conta: "Crie sua conta e ganhe um baú" (baú uma vez só, progresso vai inteiro para a conta) |
| v1.55.1 | Painel do Desenvolvedor abre mesmo antes das regras novas do banco: mostra as contas e marca o que depende das regras |
| v1.56.0 | Regras da sala: até 3 modificadores da Jornada (com incompatibilidades) na sala online normal e na partida normal contra bots; selo na mesa, regras no convite e no lobby |
| v1.56.1 | Regras da sala: o botão inteiro liga/desliga e o "i" fica separado; letreiro de evento mais liso no iPhone |
| v1.56.2 | Aviso de mesa travada só com a mesa parada de verdade; sinais acompanham as cartas na Mão de 4; faixas e lacre da manilha Fundador por cima das cartas; sinais certos com vira escondida ou giratória |
| v1.56.3 | Bots: na rodada que decide a mão jogam a carta que vence garantido (corrige o parceiro que guardava a manilha na Mão de 4) |
| v1.57.0 | Bots: Mestre mais forte em dupla (truco mais seletivo no 2x2), chefões com mania própria no 2x2, Rei mais justo no 1x1 e mania nova do Sem-Nome ("Casca-grossa") |
| v1.57.1 | Verso do Fundador volta a escrever e carimbar nas cartas viradas da mão (Mão de Ferro) |
| v1.58.0 | Recuperação de conta: código de recuperação, "Esqueci minha senha", e-mail opcional e ferramenta manual do desenvolvedor |
| v1.58.1 | Duas Viras na ordem certa; Mão de Ferro Sempre com truco, mão de 11 normal e suas cartas no fim da mão |
| v1.58.2 | Mesa não muda de tamanho na Mão de 4; sua plaquinha fica fixa e o nome nunca é coberto |
| v1.58.3 | Mão de Ferro: no fim da mão, as cartas que sobraram viram para cima na sua mão (só você vê) |
| v1.58.4 | Versos animados também nas mãos dos outros jogadores; linha do Aurora Boreal sem emenda |
| v1.58.5 | Decreto do Clube (Fundador) inteiro por cima da carta jogada |
| v1.58.6 | Selo de lacre com coroa no avatar do Fundador (Primeira Dama em ouro rosé) |
| v1.58.7 | Conjuntos de cartas por tema (frente + naipe + manilha) com naipes e layouts próprios, figuras Art Déco, escada visual de raridade e conjuntos na coleção (pedido 186) |
| v1.58.8 | Frentes Lendário+ claramente acima do Épico mesmo paradas: moldura iridescente, textura holográfica fixa e cantos metálicos fortes (pedido 187) |
| v1.58.9 | Coleção: Frentes e Naipes juntos na aba Cartas, em tabela Frente \| Naipe por tema, equipando cada coluna separado (pedido 188) |
| v1.58.10 | Holográfica com figuras próprias (K Imperador, Q Estrela, J Cometa) e acabamento iridescente (pedido 189) |
| v1.58.11 | Aba Cartas: cabeçalho fixo de ponta a ponta que cobre até o topo da tela, filtro por raridade e ordens por raridade, nome e tenho primeiro (pedidos 190 e 191) |
| v1.58.12 | Correções: cartas do "Mostrar a mão" por cima das da mesa, progresso real dos míticos (sem "100/100 fases" falso), prévia de versos na mesa neutra, miniatura da Ata carimbada, varal sem encostar no TRUCO em telas baixas (pedido 192.1) |
| v1.58.13 | Natal → Ano Novo → Feliz 2027 por data (Brasília): varal dourado, taças com cartas 2027, botões dourados, contagem regressiva, fogos no dia 01; letreiro sem Natal a partir de 26/12; botões da home inteiros em tela baixa; aviso do baú no topo (pedidos 192–194) |
| v1.58.14 | Colecionável Sinais: 11 estilos da bolinha de sinal (comum a lendário), equipável, visível para o parceiro (bots e online); menu de sinal no estilo equipado (pedidos 192/195) |
| v1.58.15 | Menu "Sinal para o parceiro": cartinhas de sempre, com fundo, bordas, moldura, realce e contador no estilo de sinal equipado (pedido 196) |
| v1.58.16 | Perfil público dos amigos sempre atual: regravado ao abrir o jogo e ao trocar item, coleção ou título; falhas de gravação aparecem no Painel do Desenvolvedor; aviso quando a conta perde o login no aparelho. |
| v1.58.17 | Entrar de novo depois de perder o login nunca troca o progresso do aparelho pelo save antigo: fica o maior de cada lado e todos os itens dos dois; cópia do save local guardada antes. |
| v1.58.18 | Sinais com escada de raridade no menu e na bolinha; novo sinal mítico Constelação; Lacre da Ata (Fundador) e Sinal da Rosa (Primeira Dama); símbolos com folga dentro da bolinha. |
| v1.58.19 | Versos Rio de Lava, Aurora Boreal, Cofre de Ouro e Galáxia e mesas Porão Secreto, Cassino Real, Salão Real, Clareira da Lua e Natal refeitos, com arte e animação próprias. |
| v1.58.20 | Sinais exclusivos mais especiais que o mítico: Lacre da Ata com cera brilhando, coroa com reflexo e partículas de ouro; Sinal da Rosa com brilho rose gold na borda e pétalas caindo; menus no mesmo nível. |
| v1.58.21 | Kit Fundador reforçado (Ata com moldura azul larga, filigrana e cantos de metal; mesa com fita e lacre). Nome da Primeira Dama com coração desenhado e pétalas caindo só sobre o nome. Casal 20 só entre parceiros; mesa e abertura da Primeira Dama/Fundador valem para todos da partida, inclusive contra o fantasma. |
| v1.58.22 | Jogo abre mais leve: o desenho do baralho clássico virou um arquivo separado (pacote principal de 2,1 para 1,7 MB), guardado no aparelho para funcionar sem internet. |
| v1.58.23 | O fantasma do duelo agora usa tudo o que o amigo equipou: grito de truco, frases, sinal, verso, frente, naipes e manilha, além de avatar, moldura, nome e título. |
| v1.58.24 | Chefões e rivais com kit completo (manilha, verso, frente, naipes, mesa, placar, grito, sinal e frases do tema de cada um). Durante o Natal e o Ano Novo, parte dos itens e das frases dos bots vira do evento, seguindo a data; fora dos eventos, nenhum bot usa item de evento. |
| v1.59.0 | Avatar v2 (personagem + itens por encaixe) no código, DESLIGADO por interruptor por conta (lista vazia: ninguém muda); conta de teste com travas; botão "Copiar meu ID" nas Configurações. |
| v1.59.1 | Conta de teste (usuário "teste") ligada no avatar novo, com as travas de conta de teste. |
| v1.60.0 | Avatar novo (só conta de teste): editor na Coleção > Avatares com filtro, fundo por raridade e conjuntos; Perfil só mostra. Vestido da PD redesenhado. Selo Equipado não cobre o selo Mítico. Sincronização recusada tenta de novo sozinha sem perder progresso. |
| 1.60.1 | Editor de avatar: etiqueta de conjunto curta e inteira dentro do card |
| 1.61.0 | Coleção em hub com 4 cartões e abas; prévia fixa ao rolar; cabelo sob itens de cabeça |
| 1.62.0 | Hub com prévias; conjuntos juntam itens da loja e de avatar (contagem corrigida); tiara visível em cabelos volumosos; prévia fixa com avatar 2x maior |
| 1.62.1 | Hub Conjuntos com o conjunto mais perto de completar; cards de conjunto iguais com Tenho/Não tem; tiara assentada no cabelo volumoso |
| 1.63.0 | Fundador e Primeira Dama fiéis à folha final (imagem em camadas, cabelo exclusivo sob itens de cabeça); óculos tartaruga do Fundador |
| 1.63.1 | Cards dos personagens exclusivos no fundo Fundador / Primeira Dama; nome da prévia em até 2 linhas |
| 1.64.0 | Itens do Fundador novos (condecoração e borboleta, óculos de grau, caneta-tinteiro); cabelo por cima dos itens de rosto; hastes atrás da orelha; Terno com gravata do Banqueiro |
| 1.64.1 | Código de teste com os kits completos Fundador + Primeira Dama (só a conta de teste) |
| 1.64.2 | Ordenar mão nos Ajustes rápidos da Pausa |
| 1.65.0 | Avatar novo (personagem + itens) ligado para todos os jogadores |
| 1.65.1 | Correção: regras da sala escolhidas valem sempre na partida; Repetir mantém as regras |
| 1.66.0 | Quadro do jogador por cima de tudo, com os sinais do parceiro em destaque |
| 1.66.1 | Sinais do quadro do jogador no estilo de sinal equipado por ele |
| 1.66.2 | Chefões no avatar novo e olhinho da carta aberta sem atraso |
| 1.66.3 | Trajes dos chefões em peças encaixadas no lugar |
| 1.66.4 | Itens novos dos chefões no molde do catálogo |
| 1.66.5 | Máscara do Coringa e roupa do Boneco de neve |
| 1.66.6 | Máscara dominó e chapéu do Coringa; cenoura maior |
| 1.66.7 | Marcos de estrelas fora dos nós e chefões completos no mapa |
| 1.66.8 | Rosa, Barão e Sem Nome corrigidos; faixa do mundo longe da coroa |
| 1.66.9 | Mestre Sem Nome novo; óculos da Mamãe; monóculo do Barão |
| 1.66.10 | Bigode e fraque do Barão; Mestre alinhado |
| 1.66.11 | Boca do Barão; capuz e faixa do Mestre refeitos |
| 1.67.0 | Voltar arrastando da borda; trilha sem sobreposição; presente de Natal especial |
| v1.2 | Conferência das telas da Jornada e dos baús (portal, ficha do chefão, rolagem da vitória, aba "Baús"), prints atualizados (38 telas) e guia completo do jogo. Resumo em `RESUMO-v1.2.txt`. |
| v1.1 | Verso de baralho individual (monte com verso fixo da casa), avatar inicial único, Jornada fases 11–20 com chefão Seu Valdir, prêmios exclusivos da Jornada (5 mundos cadastrados, conjunto Lenda do Truco), baús sorteados (Comum a Lendário) com "Meus baús" e abertura animada, Marcos de estrelas, conquistas e missões da Jornada. |
| v1.0 | Parte 1 completa: Truco Paulista 1x1/2x2/3x3 com bots honestos em 4 níveis, Jornada (10 fases), Normal e Apostado (até 1000), loja diária/semanal, inventário com lista de desejos, 5 coleções temáticas, kits de manilha animados, missões e conquistas, resgatar código, conta com usuário e senha (saves no GitHub), chat em tempo real com os bots, avatar inicial único. Resumo em `RESUMO-v1.0.txt`. |

### Voltar para uma versão anterior

Actions → "Publicar no GitHub Pages" → Run workflow → em "Use workflow from" escolha a tag (ex.: `v1.0`) → Run workflow.
Para voltar à mais nova, rode de novo com `main`. O save do jogador é mantido.

## Limitações conhecidas

- **Vibração:** o Safari do iPhone não implementa a API de vibração, então a opção some quando não é suportada.
- **Modo silencioso no iPhone:** "Tocar no modo silencioso" usa a Audio Session API (iOS 16.4+); em versões antigas o som segue a chave do silencioso.
- **Armazenamento no iPhone:** o iOS pode limpar dados de sites pouco usados; instalado na Tela de Início ou com conta, o progresso fica protegido.
- **Voz do "TRUCO!":** depende de o aparelho ter uma voz pt-BR offline. Sem ela, toca só o efeito sonoro.
- **Moedas diárias:** usam a data local do aparelho. Mudar o relógio burla o sistema, o que é aceitável num jogo single-player sem valor real.
- **Depuração:** `?debug&scores=11,7` na URL começa a partida com o placar indicado (útil para testar a mão de 11 e a mão de ferro).
