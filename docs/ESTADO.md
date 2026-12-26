# Estado do projeto

Versão no ar: **v1.47.0** (main). Site: GitHub Pages do repositório.

## Prioridades (pedidos 89–95, nesta ordem)
0. **Kit Fundador (pedidos 102/103):** abertura única da constelação ANTES da 1ª distribuição (v1.38.3:
   `openingMs` no MatchController; no online o dono decide e publica `opening`; ninguém age). Cartas sem lacre (v1.38.2).
   Identidade "tudo céu" RECUSADA (ramo descartado). No lugar: ajustes leves — verso sem borda branca (borda de ouro),
   2–3 estrelinhas douradas no verso/placar/faixas dos gritos, flâmula do truco em vermelho-lacre — PUBLICADO v1.38.4.
   Pedido 104 (abertura da Primeira Dama "Rosa que floresce", `damaBloom.tsx`, mesmo esquema `openingMs`) no ramo
   `pedido-104-dama` — pedido 105: virou ROSA DE LADO COM CAULE (caule se desenha, folhas brotam, pétalas se
   encaixam com contorno ouro rosé); placar da PD sobressai com a mesa dela. Folha de 5 quadros enviada; esperando.
   Vulcão A (Basalto rachado) PUBLICADO na v1.39.0 (`vulcao100.tsx`).
   v1.44.0 (123, 125, 126): NewsTicker (eventNews em event.ts) de ponta a ponta; GiftStrip só com presente; "Histórico de
   presentes" no Perfil; GiftIcon em traço; nome do time por lado (sideTeam/exclusivesOf em damaShared; look.team/exc).
   v1.45.0 (128): publicados sinais (114/119/122), falso negrito (120), Ajustes/Pausa (124: settingsUi.tsx, QuickSettings,
   DESLIGADO cinza, sem texto de "contas em configuração"), home (127: sem painel, varal 100vw fora do logo; daily = "+100"
   na pílula, presentes = ícone na MenuTop). Letreiro só com eventos. Folha de fontes da interface (128.6) no ramo.
   v1.43.2 (121.1–2): aberturas em sequência (openingPlan com bossMs; entrada do Fundador espera o chefão); nomes de
   time Fundador/PD sem maiúsculas (teamName) e menores no placar.
   Ramo `pedido-114-sinais` (aguarda print/aprovação): sinais = bolinha só com o símbolo (SignalGlyph), histórico
   empilhado por lugar (5 s; os meus dentro do feltro, acima da borda), sem balão; opção "Mostrar ordem das manilhas".
   PENDENTE (print antes): falso negrito nos nomes Fundador/PD (120); Pausa com abas + Ajustes em seções (121.3).
   BACKLOG (não fazer agora): colecionável "Sinais" — estilo das bolinhas de sinal (lacre p/ Fundador, coração p/ PD,
   estrela…), símbolo sempre legível.
   Pedidos 116–118 (v1.43.0): janela de truco com sinais do(s) parceiro(s) e cartas acima do borrado; Fundador na Estonia
   (ss01 nas iniciais, `.sw-cap`; escrita em inkWrite com a mesma fonte), sem o sublinhado genérico; PD na Waterfall (ss03),
   ouro rosé. Fontes em src/assets/fonts (subconjunto pyftsubset). LICENÇAS: Estonia e Waterfall são OFL (Google Fonts),
   livres — nenhuma fonte só de uso pessoal no jogo. Ramo aguardando: `pedido-114-sinais` (histórico de sinais).
   115 (floreio desenhado por letra) descartado; ramos 115/116/117 podem ser apagados.
   Pedido 113 (v1.42.2): FundadorSky centra o desenho (0,26), não a caixa com rótulos; `DamaCrest` dentro de .score-mid;
   .bd-lenda .score-mid relativo. Folha: /dev/fundador?p=placar&b=board:dama.
   Pedido 112 (v1.42.1): `.pname` tinha overflow:hidden e cortava enfeites (fire-crown, lenda-flames, pétalas); agora
   overflow visível + espaço em cima (fim de mythic.css). Fundador menor em `.fr-name`. Folha dev: /dev/fundador?p=nomes112.
   Pedido 111 (v1.41.2): sai `showBotKits` (campo fica no save, sem uso); bots com itens por `levelRarities` (nível) e
   `lobbyRarities` (aposta), até mítico, nunca isSecret; nome da PD na plaquinha corrigido (regra antiga em dama.css
   trocava o background-image). 111.4: login sempre no localStorage (sai o "Manter conectado"), Auth com IndexedDB +
   authStateReady; sync sem conexão não desloga (só conta trocada). Item 3 (escrita letra por letra, opentype.js, `src/ui/inkWrite.tsx`) publicado na v1.42.0 (floreio em `.nf-word`, largura do nome); bots sem míticos de conquista (`conquestMythic`).
   111.5/6 (v1.41.3): `ItemSheet` (perfil de amigo, itens clicáveis), `state/equip.ts` (applyEquip, howToGet); coleção já abria prévia de bloqueado, ganhou selo "Bloqueado".
   Pedido 110 (v1.41.1): exclusivos de OUTROS jogadores aparecem como equipados (saiu `stripDama`; o online manda
   back/front/suits/table no look; manilha com kit de outro usa o baralho dele). Ocultar exclusivos vale só para
   coleção, contadores e filtros de quem não tem. Nome do Fundador sem efeito de escrita; fonte carregada no início.
   Pedidos 108–109: v1.40.0 publicou a abertura da PD (rosa de cartoon, ~6 s), placar do Fundador na mão de 11 e avatar
   sem selo na lapela; v1.41.0 publicou o nome do Fundador (assinatura à pena, fonte Great Vibes embutida, lacre novo
   ao lado; moldura sem selo) e a Mesa dos Lendários = Aurora meio-termo (`lendarios106.tsx`). Ramos 104/106/107/108 já
   entraram ou ficaram obsoletos (podem ser apagados).
0b. **Hotfix v1.38.1 (pedido 101):** estado padrão visível (selo completo; traço por stroke-dashoffset em <path>
   pathLength=1; sem contain:strict; transform-origin 0 0 em vez de fill-box); `tableLayout(W,H,n,edge)` desconta a
   madeira de 20px da Noite da Fundação; selo GRANDE e centralizado atrás de tudo, remonta a cada mão (`handKey`):
   acende/desenha ~2 s com nomes e baixa para brilho suave (skyFit removido); cartas jogadas centradas na mesa; brasão do placar dentro do `.score-mid`;
   "Pé" no avatar; mão sem faixa vazia. Teste WebKit: WebKitGTK (`apt webkit2gtk-driver` + webdriverio; o WebKit do
   Playwright não baixa nesta rede). Aguardando retorno do dono no iPhone.
1. **Revisão das mesas simples (pedido 100), começando pelo Vulcão:** folha com 2 opções do centro antes de tudo.
   Conceitos A "Basalto rachado" e B "Cratera" no ramo `pedido-100-vulcao` (WIP, `src/ui/vulcao100.tsx`).
   (Hotfix v1.37.1: mesa do Fundador em camadas/bitmap + `skyFit`; aguardando teste de desempenho do dono no iPhone.
   Moldura "Órbita da constelação" PUBLICADA na v1.38.0, `src/ui/fundadorOrbit.tsx`.)
1. **Fundador — mesa em passos (pedido 95); resto pausado (pedido 94):** mesa, moldura, verso e nome ficam como na versão publicada. Recusados:
   3 conceitos (`fundador-mesa-conceitos`) e "quiet luxury/old money" (`fundador-mesa-oldmoney`). Próxima tentativa:
   - Direção "céu do clube": feltro de céu noturno azul-meia-noite; constelação no formato do selo do clube se
     desenhando estrela por estrela e acendendo; o ouro e o lacre do kit; animação clara e visível; NÃO copiar a
     Mesa dos Lendários.
   - Referências de que ele gosta: Primeira Dama, Mesa dos Lendários (Noite Estrelada), Convés do Galeão e Salão de
     Valhalla (todas com animação clara). O céu da moldura do Fundador foi aprovado.
   - Verso: conceito fraco; manter a assinatura se desenhando e tirar a borda branca grossa.
   - Nome: digitar é bom, mas o selo do fim parece emoji de balão e o texto fica chapado.
2. **Primeira Dama (Fase 2.5):** PUBLICADA na v1.35.0 (pedido 93 aprovado): kit inteiro em ouro rosé
   (`src/ui/damaArt.tsx`, `src/ui/dama25.css`; cores trocadas nas regiões da Dama em dama.css, fundador.css, v127.css,
   themeArt, ShoutSpecial, manilhaFx, cardArt, kitArt e no gerador do avatar `scripts/gen-assets.ts`). Regra: Dama em ouro rosé, Fundador em ouro.
3. **Revisão das mesas simples** (avaliação do pedido 94): ruins: Vulcão (não parece lava), Cassino Real, Salão Real,
   Clareira da Lua, Porão Secreto; simples mas ok: Dojo ao Luar, Mármore Carrara, Galeria das Lendas; Mesa de Natal:
   a faixa vermelha transparente ficou ruim, a neve é boa. Regra: toda mesa lendária ou acima tem animação clara e visível.
   Depois: revisão geral de naipes e frentes (muitos sem graça).
4. **Avatares (Fase 3, ramo `pedido-81`):** retomar e parar na aprovação.
5. **PC/tablet:** item 6 do pedido 84 (ramo `pedido-84-tela-larga`).

## Regras fixas dos bots (pedidos 129, 136 e regra do dono)
1. Bot nunca rouba: só usa o que um jogador veria numa mesa real (nada de cartas dos outros, carta coberta ou próximas do baralho).
   Auditoria (pedido 129): o bot recebe só a PlayerView (carta coberta vem nula; mão do parceiro só na mão de 11, que é regra do jogo;
   sinais e votos só do próprio time); o teste `tests/bots.test.ts` garante que `src/bots` não importa o motor.
2. Dificuldade: a prioridade é deixar os níveis de cima mais inteligentes, sem mexer nos fáceis. Se não der, reduzir em cascata
   de cima para baixo (Lenda, Mestre, Difícil...), mantendo a ordem de força e as metas. Fácil e Normal só mudam em último caso.
3. Sinais só entre parceiros; bot nunca sinaliza mentindo; nível muda só a frequência. Bot só sabe a carta do parceiro se ele sinalizou.
4. Memória de cartas: todos sabem o óbvio; quanto mais forte, mais completo o controle do que saiu e do que pode estar nas mãos.
5. Leitura do jogador (fortes): só com informação revelada; truco com mão fraca revelada faz aceitar mais os trucos dele.
6. Blefe mais frequente e melhor colocado nos fortes; placar com juízo (arriscar mais perdendo, sem burrice); mão de 11 bem decidida.
7. Aumentar (seis, nove, doze) na hora certa; jogo em dupla (deixar o parceiro ganhar, guardar manilha, cangar quando precisa).
8. Erro natural só nos níveis bem fáceis, pequeno e raro, nunca grotesco; o bot parceiro do jogador nunca erra feio.
9. Tempo de pensar variável (demora no difícil, rápido no óbvio); personalidades agressivo/cauteloso dentro do nível.
10. Calibração: `npx tsx scripts/sim-bots.ts [partidas] [pares]` (fora dos testes). Metas: níveis vizinhos 60–75%;
    referência Iniciante x Fácil 45–60%, x Normal 30–45%, x Mestre ≤10%; Médio x Difícil 35–45%, x Mestre 25–35%, x Lenda 15–25%.

## Decisões fixas
- Hierarquia: Primeira Dama > Fundador > Mítico (em tudo; se o Fundador sobe, a Dama sobe junto).
- Sem emoji na interface: ícones desenhados (SVG).
- Paleta Fundador: azul-meia-noite `#0a1024/#16204a`, ouro envelhecido `#d1aa55/#f0d98c/#7a5a1e`,
  lacre `#a3122c/#e0314d/#5a0614`. Selo de cera "FUNDADOR · MMXXVI" (coroa sobre cartas cruzadas).
- Invisibilidade: itens da Primeira Dama e do Fundador não aparecem (nem como número) para quem não tem.
- Título Desenvolvedor só para souza. Fundadores: souza, camara, nineiva.
- SVG: todo id com `useId()` (bug do "buraco branco" no iPhone).
- Janelas de presente/baú/revelação: sempre em portal no body (`OnTop`), fundo opaco.
- Truco dobrado: escada 1/6/12/18/24; animação e som seguem o degrau do pedido (`stepValue`).
- Placar: a partida acaba em 12, mas o fim mostra o placar real (`realScores`).

## Aprovado (não mexer)
Frentes do Fundador, frases, títulos Fundador/Desenvolvedor, animação do kit de manilha (só o brilho muda),
céu da moldura, doze do Fundador, entradas do Fundador e da Dama na partida.

## Ramos em aberto
- pedido-214-avatares: desenhos aprovados (226 decidiu: tigelinha plano B, Noel original, rabo atual).
- v1.59.1: avatar v2 ligado só para a conta de teste (TEST_UIDS em `src/avatar/v2/flag.ts`); regras 192+227 com o uid no ramo pedido-227-regras (colar manualmente). AV2_UIDS vazio; ligar para todos bloqueado até o backup diário.
- v1.60.0 (pedidos 231–233): editor do avatar v2 em Coleção > Avatares (`src/ui/screens/AvatarEditor.tsx`), Perfil só mostra; selo Equipado no card mítico vai para a direita; vestido da PD com decote novo (gerador pd/items2.cjs, fora do repo); sync recusado tenta de novo (1→10 min). Regras corrigidas e testadas no emulador (26/26) no ramo pedido-227-regras — ainda não coladas.
- v1.60.1: etiqueta de conjunto no editor de avatar abreviada ("Pirata 3/3", "PD 3/3") e inteira dentro do card (pedido 235).
- v1.61.0: Coleção em hub (Perfil, Mesa, Partida, Conjuntos, cada um com abas; Míticos virou filtro de raridade), prévia fixa ao rolar no editor de avatar, cabelo sai por baixo dos itens de cabeça em curva (pedido 237).
- v1.62.0: hub da Coleção com cartões maiores e prévia do item equipado; conjuntos juntam loja + avatar (Banqueiro, Disciplinado, exclusivos só para quem tem), aviso "Nem todos os itens…"; tiara sobe acima do volume do cabelo (pedido 239). Fundador: sem corrente, barba lisa embaixo, 2 opções de óculos clássicos — só no rascunho, aguardando aprovação. Pedido 240: avatar da prévia fixa 96 px (era 48).
- v1.62.1: sem conjunto em uso, o hub mostra o mais perto de completar (ícone + avatar + x/y peças); peças de avatar no mesmo card das da loja com Tenho/Não tem; tiara desce para dentro do volume (pedido 241). Fundador: óculos tartaruga, Wayfarer e flat cap azul-marinho em rascunho, aguardando escolha.
- v1.63.0: Fundador e Primeira Dama usam a imagem da folha final (rosto, cabelo e cores idênticos), com cabelo em camada própria que some sob itens de cabeça; Fundador renomeado e com óculos quadrado tartaruga exclusivo (pedidos 243/244).
- v1.67.0: arrastar da borda esquerda para voltar nos menus (app instalado); grade de prêmios da trilha sem sobreposição; código de Natal da @nineiva + código da conta de teste com a animação da folha vermelha e do trenó (pedidos 270–273).
- v1.66.11: Barão com boca fechada discreta; Mestre Sem Nome com capuz em duas camadas (trás + borda da frente) e faixa no molde da máscara ninja (pedido 269).
- v1.66.10: Barão com bigode guidão grisalho e fraque no molde do terno (colarinho alto, plastron, colete vinho); Mestre Sem Nome com capuz centrado e faixa reta (pedido 268).
- v1.66.9: Mestre Sem Nome com capuz de manto, sombra e faixa de tecido (sem tarja); óculos da Mamãe Noel dentro do rosto; monóculo do Barão no olho (pedido 267).
- v1.66.8: Dona Rosa (rosa + blusa vinho), Barão (cartola do molde do catálogo, centrada) e Sem Nome (quimono) sem camiseta padrão aparecendo; faixa do próximo mundo longe da coroa do chefão (pedido 266).
- v1.66.7: marcos de estrelas do mapa no lugar livre (medido na tela, nunca sobre nó/nome/estrelas); avatar novo com a versão no endereço, sem items.json velho do cache: chefões completos em todas as telas (pedido 265).
- v1.66.6: Coringa com base de tecido no chapéu de bobo e máscara dominó (furos nas pupilas, 3/4, asinhas); cenoura do Boneco 2x mais comprida (pedido 264).
- v1.66.5: máscara do Coringa sem haste; Boneco de neve com cenoura maior e casaco de inverno azul-marinho com botões de carvão (pedido 263).
- v1.66.4: itens novos de 10 chefões/bots no molde de itens do catálogo (chapéus, roupas, máscara, bigode, cartola de faixa dourada, óculos redondo dourado, gorro e orelhas de elfo, cachecóis); duendes com bocas aprovadas (pedido 262).
- v1.66.3: trajes dos chefões viram itens de cabeça/rosto/roupa (catálogo onde existe: coroa, cartola, gorro de Noel, óculos); narizes, brincos, orelhas e protetores no lugar; av12 com óculos escuros (pedido 261).
- v1.66.2: Dona Rosa e os outros 15 chefões/personagens de evento no avatar novo (personagem + traje só de bots); imagem de vitória e Galeria das Lendas no avatar novo; olhinho da minha carta aberta aparece quando ela chega, não no fim da distribuição (pedido 260).
- v1.66.1: sinais do quadro do jogador com a bolinha no estilo que aquele jogador equipou (mesma dos balões da mesa, com exclusivos e animações; bots com o deles), parada e maior (pedido 259).
- v1.66.0: quadro do jogador na partida vira janela por cima de tudo (mesa escurecida); no parceiro, "Sinais nesta mão" grandes com nome logo abaixo do avatar, resto em "Ver mais"; sem sinal: "Nenhum sinal nesta mão" (pedido 258).
- v1.65.1: regras da sala escolhidas agora sempre chegam à partida (a tela memorizada do App não dependia delas) e o "Repetir" mantém as regras; teste de todas as combinações permitidas no motor (pedido 257).
- v1.65.0: avatar novo LIGADO PARA TODOS (com e sem conta), decisão do dono ciente do risco sem backup diário (pedido 256). Volta geral: `AV2_ROLLBACK = true` em `src/avatar/v2/flag.ts` e publicar.
- v1.64.2: "Ordenar mão" (automático) também nos Ajustes rápidos da Pausa, mesma chave dos Ajustes (pedido 255).
- v1.64.1: código de presente `teste-kits` (só a conta de teste, uma vez só no jogo): kits completos Fundador + Primeira Dama, como os donos reais recebem; o avatar novo converte em personagem + itens (pedido 254). Código fora do repositório (só o hash).
- v1.64.0: itens do Fundador novos (paletó com condecoração e gravata-borboleta, óculos de grau tartaruga, caneta-tinteiro `canetaFund` na orelha), queixo do Fundador sem degrau, Banqueiro com "Terno com gravata", cabelo por cima dos itens de rosto e por baixo dos de cabeça (marcador `__FACEOVER__`), orelha de cada personagem (`ear` em data.gen.json) para a haste dos óculos e a caneta passarem atrás dela; hastes dos óculos comuns alongadas (pedidos 247–253). Regras do Firebase com `canetaFund`: arquivo para colar entregue ao usuário (não publicado).
- v1.63.1: cards dos personagens Fundador e PD no fundo exclusivo de cada um (aba Personagens, prévia e Conjuntos, onde o personagem abre o conjunto dele); nome longo da prévia fixa quebra em 2 linhas (pedido 245). Itens novos do Fundador (pedido 246) em opções, aguardando aprovação.
- v1.58.24: kits completos dos chefões/rivais (`src/state/botKits.ts`) e itens de evento nos bots pela data (Natal ≤30/12, Ano Novo 31/12–06/01) — publicado (pedido 213).
- Avatares (pedidos 210–212): só folhas de imagem (base Lorelei CC0 + pontos de encaixe + peças desenhadas); nenhum código no jogo nem saves até aprovar.
- pedido 209: trava `.githooks/pre-push` (testes + build) e regra no CLAUDE.md; o deploy já roda testes + build antes de publicar.
- v1.58.23 (pedido 208): fantasma leva todos os itens equipados (grito/frente/naipes/verso vinham no perfil e eram ignorados; sinal e frases entram no perfil a partir desta versão). pedido-81 atualizado com a principal (502 testes ok); próximo: avatares B1/B2.
- v1.58.22 (pedido 207): pacote principal 1,68 MB (baralho clássico em pedaço separado, precache conferido e testado sem internet). Proposta nova da Primeira Dama cancelada. Próximo: avatares (ramo pedido-81) e kits dos chefões.
- v1.58.21 (pedidos 204–206): kit Fundador reforçado publicado (ramo pedido-202-fundador incorporado); coração SVG e pétalas aleatórias no nome da Primeira Dama; regra: nenhum emoji na interface; Casal 20 só entre parceiros; mesa/abertura da partida por exclusivo (PD > Fundador > própria), fantasma leva título/mesa/exclusivos.
- v1.58.20 (pedido 203): sinais exclusivos animados acima do mítico. Regra fixa: itens dos kits Fundador/Primeira Dama sempre acima do mítico. Kit Fundador reforçado segue no ramo pedido-202-fundador (não aprovado ainda).
- v1.58.19 (pedido 201/202): 4 versos e 5 mesas refeitos (art201.tsx/css). Próximo: acabamento Fundador (ramo pedido-202-fundador) e proposta PD (ramo pedido-202-dama-proposta).
- v1.58.18 (pedidos 197/200): escada dos Sinais publicada; código 'signals-all' (só hash); sinal do kit entregue por migração a quem tem qualquer peça Fundador/Primeira Dama. Próximo: versos e mesas sem graça (folha antes).
- v1.58.17 (pedido 199): login perdido marca o aparelho; a junção seguinte ignora a base (maior valor de cada lado, união de itens/conquistas). Cópias do save local em localStorage antes de juntar (truco-offline:copia-antes-da-nuvem e …-do-relogin).
- v1.58.16 (pedido 198): perfil público regravado ao abrir e ao mudar equipado/coleção/título; falhas de gravação vão para syncErrors/<uid> e o Painel do Desenvolvedor (regra syncErrors a colar). Pedido 197 (escada dos Sinais) segue no ramo pedido-197-sinais-escada.
- pedido 195: colecionável Sinais (11 estilos, comum→lendário) publicado em v1.58.14. Fila: versos/mesas sem graça (folha), avatares (pedido-81), kits dos chefões/rivais e itens de evento nos bots.
- pedido 194: Ano Novo + telas baixas + aviso do baú no topo publicados em v1.58.13. Fila: Sinais (folha), versos/mesas (folha), avatares (pedido-81), kits dos chefões/rivais e itens de evento nos bots.
- pedido 193: Ano Novo caprichado + telas baixas no ramo pedido-192-anonovo (aguardando print; publicar antes de 26/12 00:00 BRT). Depois: Sinais, versos/mesas, avatares (pedido-81), kits dos chefões e itens de evento nos bots.
- pedido 192 (leva grande): 192.1 bugs publicados em v1.58.12; 192.2 Ano Novo no ramo pedido-192-anonovo aguardando aprovação do print (publicar ANTES de 26/12); itens 3–7 em andamento.
- pedidos 190/191 publicados em v1.58.11: ct-head sticky top -8px (compensa padding da .screen) + box-shadow sólido quando .stuck; applyCardFilter/CARD_SORTS em invFilter.ts (filtro salvo em sessionStorage 'truco:inv-cartas-filtro').
- pedido 189 publicado em v1.58.10: figuras da Holográfica (ícone extra 'holo-comet' em ICONS); revisadas as frentes épicas+ — só a Holográfica tinha figura genérica.
- pedido 188 publicado em v1.58.9: aba 'cartas' (CardsTable em Inventory.tsx); painel de conjuntos ficou só na aba Manilhas.
- pedido 187 publicado em v1.58.8: degrau Lendário+ (iri) em cardArt.tsx; obs.: a Holográfica é 'Corte Lendária', raridade mítica (Jornada 100); não há frente nem naipe com raridade lendária hoje.
- pedido 186 publicado em v1.58.7 (conjuntos, escada de raridade em cardArt.tsx: frontTier/TierUnder/TierOver; CARD_SETS no catálogo). Ramo pedido-185-frentes descartado.
- v1.58.6 (pedido 185.1): TeamSeal (fundadorArt) no team-badge do Fundador/PD. 185.2 (frentes) no ramo pedido-185-frentes, aguardando aprovação da folha.
- v1.58.5 (pedido 184): cena 'fundador' (zap) — .zf-decree saiu do `back` para o `front` (z 70); no fundo só noite e raios.
- v1.58.4 (pedido 183): mini-mãos sem `light` (versos animam; Fundador em ciclo de 12 s em .hand e .mini-hand); Aurora: fundo em laço (ladrilho 200%) + ::after com a linha roxa saindo da carta (6 s, pausa).
- v1.58.3 (pedido 182): painel .ferro-mine removido; view.ferroMine = cartas que sobraram (ordem de view.hand); a mão troca as costas pelas cartas com flip-in (.hand.ferro-up, z-index 120).
- v1.58.2 (pedido 181): .hand.four pela regra (handSize), não pela contagem; .game .status-line largura total/altura 40px, plaquinha à esquerda, etiqueta flex à direita (2 linhas), título some com etiqueta/Mostrar a mão.
- v1.58.1 (pedidos 179/180): Duas Viras com a 2ª vira atrasada 550 ms; Mão de Ferro Sempre: truco liberado (bots às cegas usam só rodadas/mesa: ferroOdds), 11 → mão de 11 (vale 3), 11x11 vale 3 sem truco, view.ferroMine no fim da mão, Mostrar a mão liberado. Sem Correr deixou de conflitar.
- v1.58.0 (pedido 171): recuperação de conta (código, Esqueci minha senha via Actions recovery.yml, e-mail opcional por SMTP, ferramenta do souza no DevPanel). Ver docs/recuperacao.md. Depende de: regras do banco coladas + Secrets do backup.
- v1.57.1 (pedido 178): na mesa o verso do Fundador anima uma vez (escreve/carimba/fica); nas cartas viradas da MÃO (.game .hand) volta ao ciclo de 12 s. Outros versos não têm esse "uma vez só".
- v1.57.0 (pedidos 161/172): bots — DUO {truco .2, accept .05, raise .08, press 0} no 2x2 (Mestre); style.duo dos chefões; Rei {-.03,1.3,-.02}; Sem-Nome Casca-grossa {0,1,-.03}. 1x1 de Fácil–Mestre idêntico ao anterior (mesmas sementes).
- v1.56.3 (pedido 177): sensiblePlays — rodada decisiva com carta garantida (> mesa e > maior não vista) → só ela, todos os níveis; teste tests/mao4-decisiva.test.ts.
- v1.56.2 publicado (pedidos 175/176): vigia da mesa com assinatura larga + 8 s quietos fora de animação; sinais = cartas na mão; faixas/lacre Fundador na camada da frente (z 70); bots sem manilha/👎 com vira escondida e re-sinal ao aparecer/mudar.
- v1.56.1 (pedido 174): Regras da sala com botão inteiro clicável + "i" separado 44x44; letreiro com largura medida no DOM (sem estado), px inteiros, animação só após medir.
- v1.56.0 publicado (pedido 173): regras da sala online e offline normal — state/roomRules.ts (ROOM_MODS, ROOM_CLASH, cleanMods, roomMatchRules), RoomRules.tsx (picker/selo), meta.mods + setMods + convite; Table aplica nas salas online.
- (170) backup: .github/workflows/backup-db.yml + scripts/backup (export/restore/crypt/fbdb); docs/backup.md. Aguarda Secrets do usuário. Pedido 171 (recuperação de conta) pendente.
- v1.55.0 (169): social/devStats.ts (stats/seen|anon|matches; leitura só souza nas regras — PRECISA colar database.rules.json no console), DevPanel (5 toques em "Desenvolvedor" no Perfil ou Ajustes), accountInvite.ts (baú 'conta:bau-criacao' em createAccount; convite na home a cada 3 dias).
- v1.54.0 (168): save.acq ("fonte|preço|data", opcional) via state/acq.ts noteAcq nas fontes (loja, pacote, baú, código, evento, jornada, conquista, ranque, presente Fundador); PaidTag na loja; histórico no Perfil.
- v1.53.4 (167): Table.tsx openFlip/seenDeal (refs por mão), .open-out.oflip com rc-inner/rv-flip em --open-at = fim da distribuição; etiqueta .open-tag real (keyed).
- v1.53.3 (165): NewsTicker memo pelo conteúdo, 2 cópias, nt-loop translate3d(-50%), duração = largura/55px/s. (166) bots já estavam na v1.53.0; dupla do Mestre segue no ramo pedido-161-dupla.
- v1.53.2 (164): .mt-row2 com caixa de novo; .coins-pill sem fundo/borda dentro dela.
- v1.53.1 (162/163): Table.tsx mini-hand renderiza fechadas + `.open-out` (CardBack .open-back durante a distribuição, vira em --open-at); CSS em v127.css.
- v1.53.0 (139/161): 4 níveis (Level sem 'lenda'; normalizeLevel p/ dados antigos; LookTier 'lenda' só visual do Mundo 5). levels.json: Mundo 5 mestre + aggressive; bosses sem-nome/rei com style. AGG exportado (ai.ts). Próximo: jogo em dupla do Mestre (2x2) no ramo pedido-136-bots; metas: vizinhos 55–75, Mestre > Difícil no 2x2, Iniciante x Mestre ≤10, Jogador x Sem-Nome/Rei 15–25.
- v1.52.2 (160): .reveal-spread z-index 90 (jogadas 66..84 no mesmo feltro).
- v1.52.1 (159): cabeçalho da Jornada numa linha; sem "de 300" e sem "N de 100 fases" (era fases existentes/planejadas).
- v1.52.0 (158): Journey.tsx `.journey-miss` (jogadas = id < atual ou com estrela); toque percorre as fases com menos de 3 estrelas (troca de mundo e centraliza), classe miss-on esmaece as outras.
- v1.51.1 (156/157): verso do Fundador sem roseta; .fdb-mark (círculo + S); fitas dentro de .fdb-seal; Edição Beta vertical no alto à direita.
- v1.51.0 (154/155): --app-h usa a altura da tela no modo tela de início (innerHeight vinha sem a área segura); .home-decor com altura max(100%,100lvh,--app-h). useInkWrite em ciclo (write→stamp→hold 8 s→fade), SVG fica o tempo todo (sem trocar para texto); PlayerName `still` na grade. Verso: .fdb-seal/.fdb-puf, ciclo 12 s na prévia, uma vez (3,4 s) em .game.
- v1.50.2 (153): socialDb persiste o login em localStorage antes do IndexedDB e guarda `truco:social-key` (chave PBKDF2, não a senha) para reentrar sozinho; Sair/socialSignOut apaga.
- v1.50.1 (152): online/db.ts usa só o app [DEFAULT] do Firebase (antes getApps()[0] podia ser o app 'social' e o login anônimo das salas substituía o da conta → amigos/duelos vazios em silêncio). Amigos avisa e recarrega após reconectar. Bots 4 níveis em andamento no ramo pedido-136-bots.
- v1.50.0: topo da home em 2 linhas (pedidos 147/149), área segura sem somar duas vezes (`.screen` = safe-t + 8px), home centralizada entre faixa e boneco (151). v1.49.1: "Deixa com [parceiro]" (150; quem decide o truco é o próximo a jogar do time: se for o parceiro, eu só voto).
- v1.49.0: decoração da home por evento (pedidos 135/137/144, `src/ui/HomeDecor.tsx`). Em aberto: `pedido-147-topo` (topo em 2 linhas, print enviado), `pedido-136-bots`.
- v1.48.1: faixa do iPhone (altura = window.innerHeight em --app-h; fundo numa camada fixa além da área segura; diagnóstico: 5 toques na versão em Ajustes), nome inteiro na barra, plaquinha (pedido 134).
- v1.48.0: Coleção opção A publicada (pedidos 132/137/141). `pedido-135-decoracao` (Natal refeito, print enviado), `pedido-134-plaquinha` e `pedido-136-bots` (4 níveis + calibração) aguardam.
- `pedido-84-tela-larga`: CSS de tela larga (`src/ui/wide.css`), não publicado.
- `pedido-81`: avatares modulares (WIP da Fase 3).
- `pedido-82`, `pedido-84`, `hotfix-presente`: já em main.
