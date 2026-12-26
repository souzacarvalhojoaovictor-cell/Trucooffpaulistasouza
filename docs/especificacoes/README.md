# Especificações do Truco Offline

Texto integral de tudo o que foi pedido, na ordem em que chegou. **Antes de continuar
qualquer trabalho (inclusive depois de a conversa ser resumida), releia esta pasta.**
Onde dois documentos divergem, vale o mais recente (ex.: o 11 corrige o item 4 do 10:
itens já possuídos PODEM aparecer na loja, com carimbo COMPRADO).

| Arquivo | Conteúdo |
|---|---|
| `01-guia-original.md` | Guia e prompt de desenvolvimento original (seções 0–17). |
| `02-atualizacao-parte-1.md` | Atualização parte 1 de 2: fases A (jogabilidade), B (loja) e C (design), publicação no GitHub Pages. |
| `03-ajuste-nomes-x-avatares.md` | Coerência entre nome e avatar dos bots (masculino/feminino/neutro, formatos de nome, teste). |
| `04-ajuste-dicas.md` | Textos de instrução saem das partidas (ficam só no tutorial e na mão guiada). |
| `05-ajuste-animacoes-truco.md` | Identidade própria para TRUCO, SEIS, NOVE e DOZE; animação antes do modal. |
| `06-ajuste-versoes-github.md` | Commits por fase/ajuste, tags de versão, lista "Versões" no README, voltar versão; salvar especificações em `docs/`. |
| `07-ajuste-icone-e-splash.md` | Ícone do PWA e splash no estilo Cassino Clássico, com 2–3 opções em prints. |
| `08-ajuste-ritmo.md` | Ritmo da partida: pausa após distribuir, tempos mínimos dos bots, pausas entre ações, botão Ordenar. |
| `09-ajuste-sinais.md` | Sinais como mini cartas de manilha genéricas (sem kits), A/2/3 e joinha para baixo, vetoriais. |
| `10-ajuste-mesa-e-loja.md` | Sobreposições na mesa (iPhones pequenos e grandes), barra de categorias, nome × avatar na loja, loja rotativa do dia/semana. |
| `11-correcao-loja-e-inventario.md` | Corrige o 10: inventário como coleção completa, sorteio com peso por raridade incluindo itens já possuídos, carimbo COMPRADO. |
| `12-bugs-build-publicada.md` | Bugs da build publicada: destaque de manilha, nomes invisíveis, sobreposições na mesa, voto do parceiro, carta selecionada. |
| `13-bugs-build-nova.md` | Nomes sumindo com molduras especiais, manilha sem borda (teste 10 viras × 4 naipes), Ás de espadas sem marca d'água, avisos de fim de mão fora das cartas. |
| `14-ajustes-sinais-loja-versos.md` | Sinais repetidos indicam quantidade (máx. 3 por mão), loja diária 4–6 e semanal 8–10, verso Chuva de Naipes sem emenda, brilho do saldo e prévia de nome. |
| `15-ajuste-moedas-normal-e-missoes.md` | Moedas por vitória no Normal (limite diário 100) e aba Missões: diárias, semanais e conquistas com resgate manual. |
| `16-ajuste-kits-e-colecoes-tematicas.md` | Novo padrão das cartas de kit de manilha por raridade, 5 coleções temáticas (10 peças cada, pacotes, bônus de conjunto), kits avulsos novos, prévia dos itens que faltam e lista de desejos. |
| `17-ajuste-telas-de-selecao.md` | Telas de modo, dificuldade e aposta ocupando a altura toda, cartões com mini mesa, estatística e selo "Último jogado", fundo animado do menu. |
| `18-novo-modo-jornada.md` | Modo Jornada: 100 fases em 5 mundos (agora só 1–10), fases como dados, modificadores de regra no motor, estrelas, chefão, mapa vertical. |
| `19-ajuste-fluxo-jogar.md` | Menu com um único JOGAR grande; tela "Como você quer jogar?" com Jornada, Normal e Apostado e atalho "Repetir última partida". |
| `20-ajuste-icone-prioridade.md` | Reforço do 07 com prioridade: ícone Cassino Clássico em 3 opções sobre tela de iPhone, todos os tamanhos, splash combinando, avisar ao publicar. |
| `21-ajuste-apostas-maiores.md` | Apostas de 5 a 1000 (250/500/1000 novas), bots por faixa, valores acima do saldo bloqueados, grade de 2 colunas sem rolar, pilhas luxuosas, brilho do saldo sem retângulo cinza. |
| `22-ajuste-previa-dos-itens.md` | Prévia por categoria (verso grande sozinho, frente/naipes 3–4 cartas, 4 manilhas do kit, mesa vazia com monte e vira, avatar com moldura e nome, placar do time) e botão Comprar sem ponto solto, com "Faltam N". |
| `23-ordem-de-trabalho-novos-e-pendentes.md` | Ordem: 9 itens novos em sequência (animações das manilhas, resgatar código, identificação do time, conta usuário/senha com saves no GitHub e save à prova de perda, bots com o placar, 👎 combinado, modal de truco e nomes, tempo 9/12/18 s, chat em tempo real), depois conferir os pendentes; fechamento da v1.0 só no fim. |
| `24-ajuste-conta-no-perfil.md` | Área de conta também no Perfil (Entrar / Criar conta, Manter conectado), botões desabilitados com "Contas em configuração" enquanto não configurado, criar conta envia todo o progresso, logado mostra usuário, sincronização e Sair; passo a passo pelo celular. |
| `25-ajuste-avatar-inicial.md` | Avatares saem do Perfil (troca no Inventário); primeira abertura/conta nova escolhe só UM avatar padrão, com aviso; todos os outros (inclusive os padrão) passam a ser desbloqueáveis; quem já jogava mantém o que tinha. |
| `26-ajuste-verso-por-jogador.md` | Verso do baralho individual: o monte da mesa tem um verso próprio fixo; ao distribuir, as cartas de cada jogador (e as cobertas) mostram o verso que ele tem equipado. |
| `27-jornada-fases-11-20-e-recompensas.md` | Jornada: itens exclusivos (nunca na loja/sorteio/presente, selo "Exclusivo da Jornada · Fase X", botão "Ir para a fase"), tabela de prêmios dos 5 mundos (todos cadastrados), baús de estrelas (15: 200; 30: 400 + "Estrela do Boteco"), fases 11–20 com chefão Seu Valdir (Médio, entrada especial), portal "Em breve" para o Mundo 2, cena de vitória de chefão com "Equipar agora", conquistas e missões da Jornada. |
| `28-jornada-baus.md` | Baús sorteados (Comum a Lendário, tabela de chances e moedas), repetido rerrola uma vez e depois vira 50% do preço; onde ganhar (fases comuns, fase 5, chefão 10, chefão de mundo, marcos de estrelas, missões semanais); "Meus baús" com contador no menu e abertura animada; marcador de estrelas do mapa renomeado para "Marco de estrelas". |
| `29-guia-completo-e-v1-2.md` | Conferência das telas novas, prints atualizados, resumo da v1.2 e guia completo do jogo (texto + imagens de todas as telas, itens e avatares) em zip. |
| `30-ia-bom-senso-e-zap-animado.md` | Camada de bom senso obrigatória na IA (mais fraca quando não vence ou o parceiro já garantiu, menor carta que vence, nunca gastar manilha/3 em rodada decidida), erros do Fácil só em decisões de leitura, testes com 1000 sorteios por nível; Zap com animação própria, maior e temática em todos os kits e no baralho padrão, teste e prints. |
| `31-ia-leitura-pelo-descarte.md` | Bots deduzem pela carta descartada (queimou numa rodada perdida → o resto é mais forte; venceu com carta alta sem precisar), peso por nível (Fácil não deduz; Médio simples; Difícil completo; Mestre com contra-leitura pelo histórico de "queima para blefar"), vale para humano e bots, testes de cenário. |
| `32-v1-3-ordem-de-trabalho.md` | Ordem da v1.3+: 0) verso real dos bots em leque; 1) evento de Natal/Réveillon (coleção Natal no Boteco, missões, chefão Noel do Zap, fogos); 2) desafio diário com semente da data; 3) Ranqueado com divisões e temporadas; 4) Mundo 2 (fases 21–40, DUAS_VIRAS, CARTA_ABERTA, MAO_DE_4); 5) rivais fixos; 6) ranking com amigos; 7) duelo da mesma mão; 8) layout tablet/computador; 9) presentes. Publicar e marcar versão a cada item. |
| `33-bugs-prioridade-maxima.md` | Bugs urgentes: botão Abrir nos baús, saída da tela de fase vencida, mão de ferro sem cartas, botões do truco/voto, parceiro correndo com Zap+Copas sinalizados, "Faz essa rodada", modificadores na IA, jogada automática certa; mostrar a mão virando na mesa, frases recomendadas no chat, pacote só inteiro, prioridade do som. |
| `34-resgates-duplicando-baus-loja.md` | Bug grave de resgates/baús duplicando (registro único de resgates, gravação imediata, união na sincronização, testes com dois aparelhos); Resgatar tudo / Abrir todos; item repetido no baú vira 50% do preço em moedas com carimbo REPETIDO; botão da loja sem saldo mostra só o preço, desabilitado. |
| `35-bots-mostrando-a-mao-raro.md` | Bot mostrar a mão/“Era blefe” fica raro: 1 a cada 3 partidas por bot, nunca em mãos seguidas, ~10% após blefe e ~5% com carta forte, personalidade (Zoeiro/Calculista), menos no Difícil/Mestre. |
| `36-filtros-inventario.md` | Botão Filtros no inventário com 3 abas: Raridade (quais aparecem), Ordenar (raridade, preço, nome, meus/faltando primeiro) e Grupo (coleções, Natal, Réveillon, Jornada, avulsos). |
| `37-decide-voce-natal-jornada-duplicacao.md` | Botão "Decide você" nas decisões; evento de Natal vira mini jornada; correção definitiva da duplicação de baús/missões na sincronização; sem emojis no evento; publicar cada item. |
| `38-biscoitos-trilha-natal.md` | Na Trilha de Natal as estrelas viram biscoitos de Natal (imagem PNG gratuita do game-icons). |
| `39-natal-sem-missoes-menu.md` | Evento de Natal sem missões: peças por vitória nas fases e por biscoitos (melhor prêmio com 24); "Sair da partida" volta para a Home; explicação do desafio diário. |
| `40-desafio-e-evento-na-aba-jogar.md` | Desafio do dia e evento ficam na tela Jogar (saem da Home); pontinho no JOGAR quando há algo esperando. |
| `41-layout-e-legibilidade.md` | Cartões da tela Jogar sem corte (altura automática, tela rola), banner do Natal alinhado; balões sempre por cima e dentro da tela (até 2 linhas); nome de Natal legível. |
| `42-resumo-e-prints-v1-13.md` | Resumo completo do jogo na v1.13 (o que tem e o que mudou) e prints novos de todas as telas. |
| `43-jornada-mundos-3-4-5.md` | Jornada completa: Mundos 3, 4 e 5 (fases 41–100), 9 modificadores novos, série melhor de 3, nível Lenda, marcos até 300 estrelas, cena final e título "Lenda do Truco". Um mundo por vez, publicando cada um. |
| `44-objetivos-antes-de-jogar.md` | Ver os objetivos (biscoitos do evento / estrelas da Jornada) antes de jogar e durante a partida. |
| `45-objetivos-desafio-do-dia.md` | Objetivos do desafio do dia visíveis antes de jogar e na pausa. |
| `46-manilhas-comuns-iguais.md` | Copas, pica-fumo e espadilha com a mesma animação (maior, com o ícone do kit e "MANILHA!"); o Zap segue com a cena própria. |
| `47-missoes-na-pausa.md` | A pausa da partida lista as missões do dia e da semana, com o progresso. |
| `48-resgatar-premio-do-evento.md` | O prêmio de cada fase vencida da Trilha de Natal fica para resgatar na própria fase, com tela de revelação. |
| `49-bots-sabem-minhas-cartas.md` | Pergunta: os bots sabem as cartas do jogador? Não; teste automático que prova isso. |
| `50-ajustes-v1-16.md` | Abas dos mundos com nomes curtos (roláveis), portal "Ir para o Mundo X", confirmações da loja/chat/"Faz essa"/mostrar a mão e 3 opções de ícone novo. |
| `51-icone-de-natal.md` | Versão de Natal do ícone atual (ficha): 3 opções em docs/prints/icone-natal. |
| `52-modo-online-v1.md` | Modo online v1 (Normal e Apostado) com salas, Firebase e queda de conexão (com a continuação: progresso, testes e entrega v1.17). |
| `53-duelo-fantasma.md` | Duelo da mesma mão: o adversário principal é o "fantasma" do amigo (identidade e estilo dele). Feito antes do online. |
| `54-pidao-bordas-truco-1x1-online.md` | Código de presente "Pidão" (1 Épico + 1 Raro + 100 moedas, mensagem engraçada), bordas finas em versos e frentes, truco recebido no 1x1 sem "Decide você", e o modo online v1 atualizado (com "Desafiar ao vivo"). |
| `55-raridade-mitica.md` | Raridade MÍTICO acima do Lendário (só Jornada e conquistas difíceis), aba Míticos com progresso, categoria nova TÍTULO, entrada mítica da moldura, conjunto Lenda do Truco e Estrela Suprema míticos, 6 conquistas míticas com itens e títulos, cena de desbloqueio e aviso aos amigos. |
| `56-refazer-animacoes-miticas.md` | Refazer as animações dos 9 itens que já existiam e viraram míticos (conjunto Lenda do Truco e Estrela Suprema). |
| `57-codigo-mitico-unico.md` | Código com todos os itens míticos que vale uma vez só no jogo inteiro (trava na nuvem). |
| `58-evento-ver-recompensas.md` | Evento: tocar nas recompensas (trilha dos bonequinhos e caminho de partidas) e ver a prévia do item antes de ganhar. |
| `59-regras-de-economia.md` | Regras de economia no CLAUDE.md: sem narrar, sem prints salvo pedido, relatório curto no fim. |
| `60-miticos-fluidos-e-etiquetas.md` | Animações míticas fluidas (só transform/opacity, versão leve na grade, pausa fora da tela) e etiquetas: sem "Seu", selo "Equipado". |
| `61-grito-de-truco.md` | Nova categoria Grito de Truco: animação do TRUCO/SEIS/NOVE/DOZE de quem pede, por raridade, ~15 itens, conquista mítica "Rei do Doze". |
| `62-galeria-das-lendas-refazer.md` | Refazer a mesa "Galeria das Lendas" (mármore preto e ouro) e regra: decoração só nas bordas/fundo, centro limpo. 2 versões para escolher. |
| `63-placar.md` | Nova categoria Placar: visual do placar e animação ao marcar ponto, por raridade, ~12 itens. |
| `64-evento-natal-e-reveillon.md` | Separar Natal e Réveillon: trilha só natalina; fase "Contagem Regressiva" libera as peças de Ano Novo. |
| `65-tela-como-quer-jogar.md` | Repaginar "Como você quer jogar?": pílula de repetir, carrossel Evento/Desafio, grade 2x2 dos modos, sem rolar. |
| `66-parar-desempenho.md` | Parar o trabalho de desempenho; regra no CLAUDE.md: basta não travar visivelmente. |
| `67-bug-bot-travado.md` | BUG: bot sem jogar no Apostado 1000; jogada automática do bot, erro capturado, vigia de 10 s com "Destravar partida", aposta devolvida. |
| `68-galeria-escolha.md` | Galeria das Lendas: escolhida a versão 1. |
| `69-codigo-mitico-por-categoria.md` | Código de presente: 1 item mítico aleatório de cada categoria, uso único por conta. |
| `70-primeira-dama.md` | Raridade exclusiva e invisível "Primeira Dama", kit romântico completo e código de uso único global com animação de envelope. |
| `71-mesa-primeira-dama.md` | Mesa Primeira Dama mais rica: estampa de corações, moldura dourada, rosas e candelabros nos cantos, medalhão no centro e luzes. |
| `72-resumo-completo-zip.md` | Resumo completo do jogo em zip (texto por tema + prints de telas, partida, Jornada, folhas de estéticos e animações em 3 quadros), fora do repositório. |
| `73-v1-27-estetica-e-polimento.md` | v1.27 em 3 blocos: bugs (auto-fit de textos, sem "Decide você" no 1x1, abas do ranking, fichas atrás do título, trilha, pidão, inventário, estatísticas), visual (cartas maiores na mesa, perfil vitrine, fim de partida, inventário, gritos por raridade, tela grande, Jornada/Ranqueado/Baús) e novidades (compartilhar vitória, recompensa diária com sequência, vitrine de mítico e regra da Primeira Dama). |
| `74-v1-28-amizade-ranking-global.md` | v1.28: "Decide você" no 1x1 da fase 48 da Jornada (rastrear o caminho), cartas do centro maiores na tela larga; pedidos de amizade (enviar/aceitar/recusar/cancelar, aba Pendentes, badge) e ranking global (top 100 + posição própria) no Firebase, com regras de segurança. |
| `75-v1-29-menu-limpo.md` | v1.29: menu limpo (faixa fina no topo, JOGAR + 4 botões, faixa do evento), Inventário vira Coleção, Dias seguidos em janela automática 1x/dia, bolinhas só onde há algo, trilha de Natal (neve atrás, próximo prêmio brilhando, miniaturas), auto-fit sem quebrar palavra, animações da rodada por cima, Loja com ✓ dourado e ícones de modo padronizados. |
| `76-codigo-dono.md` | v1.29.1: código dono — todos os itens do jogo menos os da Primeira Dama, uma vez só no jogo inteiro (qualquer conta). |
| `77-filtro-raridade-mitico-dama.md` | v1.29.2: filtro de Raridade da Coleção com Mítico e Primeira Dama (só para quem tem item dela). |
| `78-cabecalho-equipado-nomes.md` | v1.29.3: cabeçalho em linha própria (Coleção encolhia), selo Equipado no canto esquerdo, nomes dos cards com margem; item 4 já feito na v1.29.2. |
| `79-kit-primeira-dama-parte-2.md` | v1.30.0: nenhuma categoria faltava no kit (só itens 3 e 4 aprovados): chuva de pétalas no início da partida com o título Primeira Dama e mesa Primeira Dama compartilhada com todos da partida. |
| `80-migracao-contas-bilhetes-avatares.md` | v1.31.0: contas e saves no Firebase (token do GitHub removido do site, migração das contas do truco-saves), bilhete da Primeira Dama cifrado com o código, preparação dos avatares modulares (molde, peças de vetor, prompts, importador; ainda não lançado). |
| `82-migracao-fim-kit-fundador-avatares.md` | Fim da migração (legacy apagado nas 3 contas), barra de presentes, Kit Fundador (raridade Fundador, entrega única para souza/camara/nineiva, título Desenvolvedor), 3 estruturas de grito (Padrão/Fundador/Primeira Dama), entrada e mesa Fundador com prioridade da Primeira Dama; avatares: ajustes e conversão dos atuais (ramo pedido-81). Substitui a Parte B do pedido 81. |
| `83-fundador-no-ar-gritos-dama-avatares.md` | Fase 1: Kit Fundador refeito (paleta azul-meia-noite + ouro + lacre, selo de cera novo, moldura/verso/frentes/naipes/mesa/kit ricos, bug do buraco branco na revelação corrigido na raiz, sem emoji na interface) e publicado após aprovação. Fase 2: 4 gritos diferentes por kit, zap/manilha novos (Fundador e Primeira Dama). Fase 2.5: Primeira Dama no nível máximo. Fase 3: avatares (ramo pedido-81). |
| `85-hotfix-revelacao-por-cima.md` | Hotfix: janelas de presente/baú/revelação/bilhete num portal por cima de tudo com fundo opaco; revelação rola dentro da janela com botões fixos; "Ver de novo" para Kit Fundador e Primeira Dama já resgatados. (O pedido 84 vem depois deste.) |
| `84-bugs-jogando-placar-baus-ranking-tela-larga.md` | Bugs jogando: moldura do bot cortada, animação do truco dobrado, fila de sinais, bot pedindo seis; placar real da lavada (22 x 0) + "Maior lavada"; baús no topo; abertura de baú com repetido; ranking no Ranqueado; revisão de tela larga (notebook/PC/tablet) com prints. |
| `86-polimento-kit-fundador.md` | Polimento do Kit Fundador (feedback da v1.32.0) junto com a Fase 2: bugs da prévia de grito, time, placar, verso, kit de manilha e contador da Coleção; moldura, nome, verso, mesa e naipes mais ricos; Primeira Dama sobe junto. Sem publicar antes da aprovação. |
| `87-economia-de-tokens.md` | Regras de economia no topo do CLAUDE.md; docs/ESTADO.md e docs/MAPA.md. |
| `88-errata-prioridades.md` | Nova ordem: publicar 84 (1–5), Fundador Fase 2 + polimento, Dama 2.5, tela larga, avatares. |
| `89-fase2-decisoes-mesa-nova.md` | Fase 2: decisões, 4 correções antes de publicar, 3 conceitos de mesa+moldura do Fundador, nova ordem. |
| `90-mesa-fundador-old-money.md` | Mesa/moldura do Fundador: conceito único "old money", folha estática antes da animação; seguir Fase 2.5. |
| `91-dama-ajustes-feedback-fundador.md` | Fase 2.5 aprovada com ajustes (verso, placar, Casal 20); old money recusado, Fundador pausado. |
| `92-dama-rosa-placar-teste-ouro-rose.md` | Rosa do placar de volta (inteira por cima ou por baixo de caixa opaca); teste de ouro rosé em verso, placar e time. |
| `93-dama-ouro-rose-kit-inteiro.md` | Ouro rosé no kit Primeira Dama inteiro; folha antes × depois dos itens ainda não vistos. |
| `94-feedback-fundador-caixa-presentes.md` | Fundador pausado (direção "céu do clube"), ajustes diretos, "Ver animação" nos kits, caixa de presentes com seleção, abertura de baú. |
| `95-mesa-fundador-passo1-indice-cartas.md` | Mesa do Fundador passo 1: 2 opções de centro (constelação × cofre), folha sem publicar; índice dos cantos das cartas de kit sem fresta. |
| `96-mesa-fundador-passo2-borda-placar.md` | Centro 1A escolhido; passo 2: borda 2A madeira celestial × 2B mapa celeste; placar da Ata incrementado e rótulo legível. Sem publicar. |
| `97-mesa-fundador-final-placar.md` | Borda 2A escolhida; nomes Presidente/Madrinha/Sócio, estrela em lacre, "Fundado em 2026" na madeira; rótulo do placar em ouro claro; animação completa; folha final sem publicar. |
| `98-noite-da-fundacao-publicar-moldura.md` | Mesa aprovada e renomeada "Noite da Fundação"; Vale/rodadas no placar; publicar; passo 3: 2 opções de moldura sem publicar. |
| `99-hotfix-desempenho-noite-da-fundacao.md` | Hotfix: mesa Noite da Fundação leve no iPhone (bitmap em cache, só transform/opacity) e selo na área livre de cada modo |
| `100-moldura-aprovada-mesas-simples.md` | Moldura 3B aprovada e publicada; próximo: revisão das mesas simples (Vulcão primeiro), folha com 2 opções do centro |
| `101-hotfix-iphone-mesa-layout-placar.md` | Hotfix iPhone: selo/animação visíveis por padrão (sem contain/transform em SVG), mesa respeita a madeira, cartas jogadas no centro, placar com brasão sobre o Vale, área do jogador compacta |
| `102-kit-fundador-abertura-cartas-identidade.md` | Abertura única da constelação (mesa livre), cartas do kit sem lacre, identidade única céu + ata (folha antes×depois) |
| `103-abertura-online-e-ajustes-leves-fundador.md` | Abertura da constelação antes da 1ª distribuição (online sincronizado pelo dono); item 3 recusado → ajustes leves (verso sem borda branca, estrelinhas, flâmula lacre) |
| `104-abertura-primeira-dama-rosa.md` | Publicar ajustes 103; abertura da Primeira Dama "Rosa que floresce" (uma vez, antes da 1ª distribuição); folha do Vulcão |
| `105-ajustes-rosa-pd-e-vulcao-a.md` | Rosa da PD em ouro rosé metálico, nome abaixo, pétalas espalhadas, placar da PD sobressai; Vulcão A com lava mais baixa |
| `106-acabamento-rosa-vulcao-e-lendarios.md` | Acabamento da rosa da PD; publicar Vulcão A; Mesa dos Lendários sem constelação (Galáxia × Aurora) |
| `107-flor-pd-aurora-e-itens-fundador.md` | Flor da PD em 2 opções (traço × cartoon) e abertura de ~6 s; Aurora simplificada; nome/placar do Fundador sem selo; correções de miniatura, prévia e manilha do Fundador |
| `108-nome-fundador-flor-b-aurora.md` | Nome do Fundador em 3 opções (pena × placa × estrelas) com lacre novo; placar da mão de 11 e lapela sem selo; flor B da PD sem buraco no miolo; Aurora meio-termo |
| `109-nome-a-e-aurora-meio-termo.md` | Escolhas: nome do Fundador A (assinatura à pena) e Mesa dos Lendários = Aurora meio-termo; publicar |
| `110-exclusivos-de-outros-e-nome-escrita.md` | Bugs: itens exclusivos de outro jogador viravam padrão (partida online e perfil); nome da PD na plaquinha escrevendo pela metade e sumindo |
| `111-kits-bots-nome-pd-escrita-fundador.md` | Sai a opção de esconder kits dos bots; bots com itens pela dificuldade (nunca exclusivos); nome da PD sumindo na plaquinha; escrita letra por letra do nome do Fundador |
| `112-nomes-listas-enfeites.md` | Nome do Fundador menor nas listas; coroa do Coroa de Fogo e outros enfeites de nome sem corte |
| `113-constelacao-e-coracao-placar.md` | Constelação da Noite da Fundação centrada no feltro; coração do placar da PD (e coroa da Lenda) sobre o Vale |
| `114-historico-de-sinais-posicoes.md` | Histórico de sinais por posição na mesa (lado livre), ~5 s com fade, tocar no avatar repete (ramo) |
| `115-floreio-por-letra-e-fundadores-caligrafia.md` | Floreio desenhado por letra — descartado no 117 |
| `116-janela-truco-sinais-e-cartas.md` | Janela de truco com os sinais do(s) parceiro(s) junto do voto; minhas cartas nítidas acima do borrado |
| `117-fontes-assinatura-e-fundadores.md` | 3 fontes de assinatura com floreios próprios (folha); "Fundadores" encorpado |
| `118-estonia-waterfall-e-janela-truco.md` | Fundador na Estonia (nome e "Fundadores"); PD na Waterfall em ouro rosé; janela de truco sem a linha "Você" |
| `119-nome-fundador-listas-e-sinais-bolinha.md` | Nome do Fundador do tamanho dos outros nas listas; sinais em bolinha empilhada (5 s); legenda da ordem das manilhas |
| `120-nomes-assinatura-falso-negrito.md` | Nomes do Fundador/PD mais encorpados (falso negrito na cor das letras) |
| `121-ordem-aberturas-placar-pausa.md` | Aberturas em sequência com chefão; "Fundadores" cabendo no placar; Pausa com abas e Ajustes em seções |
| `122-sinal-so-simbolo-e-backlog.md` | Bolinha do sinal só com o símbolo; backlog do colecionável "Sinais" |
| `123-tela-inicial-letreiro-presentes.md` | Letreiro de eventos no lugar da barra; barra de presentes só com presente; histórico no perfil; "Paulista" |
| `124-ajustes-e-pausa-clean.md` | Ajustes e Pausa no estilo clean (painéis, controles grandes, pouco texto) |
| `125-nome-do-time-por-lado.md` | Nome do time por lado da mesa: Casal 20 > Primeira Dama > Fundadores > equipado |
| `126-letreiro-ponta-a-ponta.md` | Letreiro como rodapé de TV, de ponta a ponta |
| `127-home-sem-painel-varal.md` | Home sem painel, bloco centralizado, varal de luzes de ponta a ponta |
| `128-aprovacoes-e-fontes.md` | Aprovação de sinais/negrito/Ajustes/Home com ajustes; limpeza de ramos; folha de 4 famílias de fonte |
| `129-calibrar-bots.md` | Auditoria de informação oculta, simulação bot x bot e jogadores de referência; metas de vitória por nível |
| `130-fontes-placar-barra.md` | Oswald + Barlow na interface; quadros do placar com a mesma altura; barra de cima da home maior |
| `131-varal-tachinha.md` | Varal da home preso por prego na plaquinha; espaço entre avatar e nome |
| `132-area-segura-colecao-cantos.md` | Fundo cobrindo a área segura do iPhone; folha de navegação da Coleção (grade x botão) e cantos menos arredondados |
| `133-naipes-plaquinha.md` | Plaquinha dos naipes na ordem ♦ ♠ ♥ ♣ e com tamanhos iguais |
| `135-decoracao-home.md` | Decoração da home por evento (Natal: neve, boneco, montinhos, gorro; Ano Novo; Carnaval) |
| `136-inteligencia-bots.md` | Regra fixa (bot nunca rouba; deixar os de cima mais inteligentes) e inteligência por nível |
| `137-colecao-a-natal.md` | Coleção opção A com ajustes (Manilhas, ícones, cabeçalho da categoria) e Natal na home refeito |
| `138-iniciante-realista.md` | Jogador de referência Iniciante realista; Fácil "manso" só se preciso |
| `139-quatro-niveis.md` | Mapa dos níveis e redução para 4 (Lenda vira jeito dos chefões; Mundo 5 Mestre agressivo) |
| `140-pendencias.md` | Listar e retomar tudo que ficou parado, ramo por ramo |
| `141-colecao-grade-3x6.md` | Coleção: grade de categorias 3×6 sem contagem, ícone e nome legíveis |
| `142-faixa-escura-iphone.md` | Faixa escura no pé da tela no app da tela de início (diagnóstico vermelho/azul e correção na origem) |
| `143-pendencias-extras.md` | Placar, nome cortado na barra, plaquinha, fontes e backlog antigo |
| `144-natal-ajustes.md` | Natal na home: espaço para a neve, avisos por cima, boneco maior |
| `145-bugs-partida-jornada.md` | Placar com quadros iguais, sinais do parceiro, bolinhas sem emoji, carta por cima da mão, mesa sem pulo, "x" solto, ícone de presente |
| `146-fundadores-fonte-placar.md` | "Fundadores" na fonte de assinatura em qualquer placar |
| `147-topo-home-duas-linhas.md` | Topo da home em 2 linhas, nome sem quebra no meio, barra logo abaixo da área segura |
| `148-ordenar-mostrar-mao.md` | "Ordenar" e "Mostrar a mão" dividem o lugar à direita da plaquinha |
| `149-topo-ajustes.md` | Topo em 2 linhas: foguinho de volta, ícones maiores distribuídos na largura |
| `150-deixa-com-parceiro.md` | Janela de truco: "Deixa com [parceiro]" no lugar de "Decide você"; regra de quem decide |
| `151-home-bloco-central.md` | Home: bloco central entre a faixa do evento e o boneco; nada cobre o boneco |
| `152-amigos-sumiram.md` | Amigos/duelos sumiram: login anônimo das salas trocava o login da conta; aviso e reconexão |
| `153-conta-cai-ao-abrir.md` | Login da conta caía a cada abertura no iPhone: localStorage primeiro + reentrada automática |
| `154-topo-sem-caixa-faixa-baixo.md` | Topo: linha 2 sem caixa; neve/fundo até a borda de baixo no app do iPhone |
| `155-assinaturas-fundador.md` | Nome do Fundador em ciclo (contorno junto, lacre carimba depois); grade estática; verso escreve e carimba |
| `156-verso-fundador-marca-carimbo.md` | Verso do Fundador: marca redonda do selo; "Edição Beta" vertical à direita |
| `157-verso-fundador-marca-simples.md` | Verso: marca = círculo fino com "S"; fitas entram com o selo; "Edição Beta" em cima à direita |
| `158-jornada-deixadas-para-tras.md` | Jornada: possíveis até aqui e deixadas para trás (toque destaca e leva às fases com menos de 3) |
| `159-jornada-cabecalho-uma-linha.md` | Jornada: "Fase N · ★ X de Y · Z para trás" numa linha; sem totais da Jornada |
| `160-mostrar-mao-por-cima.md` | "Mostrar a mão": cartas mostradas acima das jogadas |
| `161-bots-jogo-em-dupla.md` | Bots: publicar 4 níveis; jogo em dupla do Mestre; Sem-Nome nova mania; metas ajustadas |
| `162-carta-aberta-visual.md` | Carta aberta: separada, inteira, borda dourada + olho; sem retângulo azul |
| `163-carta-aberta-distribuicao.md` | Carta aberta chega fechada e vira no fim da distribuição |
| `164-topo-volta-caixa.md` | Topo: volta a caixa da linha 2; moedas sem pílula própria |
| `165-letreiro-fluido.md` | Letreiro da home fluido (translate3d, loop duplicado, sem re-render) |
| `166-publicar-bots.md` | Publicar bots prontos; dupla do Mestre em ramo separado |
| `167-carta-aberta-virada.md` | Cartas abertas viram juntas (rv-flip) no fim da distribuição |
| `168-loja-valor-pago.md` | Loja: valor pago/origem no lugar de "Comprado"; histórico de compras |
| `169-painel-dev-convite-conta.md` | Painel do Desenvolvedor (estatísticas, só souza) + convite para criar conta com baú |
| `170-backup-diario.md` | Backup diário criptografado para repositório privado + restauração |
| `171-recuperacao-conta.md` | Recuperação de conta: código, Esqueci minha senha via Actions, e-mail opcional |
| `172-bots-dupla-continuacao.md` | Bots: dupla do Mestre (continuação), Rei 15–25%, mania nova do Sem-Nome |
| `173-regras-sala-online.md` | Sala online: regras opcionais (modificadores da Jornada) |
| `174-bugs-regras-letreiro.md` | Bugs: toque nos botões de Regras da sala; letreiro tremendo |
| `175-mesa-travada-sinais-mao4.md` | Aviso de mesa travada falso; limite de sinais na Mão de 4 |
| `176-carimbo-fundador-sinais-vira.md` | Carimbo/faixas da manilha Fundador por cima; sinais com vira escondida/giratória |
| `177-rodada-decisiva-mao4.md` | Bot: na rodada que decide a mão, joga a carta que vence garantido (Mão de 4 = melhor de 3) |
| `178-verso-fundador-mao-ferro.md` | Verso do Fundador animado (ciclo normal) nas cartas viradas da mão (Mão de Ferro) |
| `179-duas-viras-ferro-mostrar.md` | Duas Viras: 2ª vira depois da 1ª; Mão de Ferro: ver as próprias cartas no fim e Mostrar a mão |
| `180-ferro-sempre-truco.md` | Mão de Ferro Sempre com truco; com 11 vale a mão de 11 (vale 3, sem truco) |
| `181-layout-mesa-faixa.md` | Mesa sem redimensionar (Mão de 4 → 3), plaquinha fixa à esquerda, etiqueta em 2 linhas, nome com prioridade |
| `182-ferro-cartas-viram-na-mao.md` | Mão de Ferro: sem painel; as cartas que sobraram viram para cima na própria mão (só você vê) |
| `183-versos-mini-maos-aurora.md` | Versos animados também nas mãos dos outros; scanner do Aurora Boreal sem emenda |
| `184-decreto-fundador-frente.md` | Decreto do Clube (zap Fundador) inteiro na camada da frente |
| `185-selo-fundador-frentes.md` | Selo de lacre do Fundador/PD no avatar (publicado); frentes das cartas revisadas (folha antes x depois) |
| `186-conjuntos-frente-naipe-manilha.md` | Conjuntos por tema (frente + naipe + manilha); amostra de 3 temas no ramo pedido-186-conjuntos |
| `187-lendario-superior-parado.md` | Lendário+ com moldura iridescente, textura holográfica fixa e cantos fortes (v1.58.8) |
| `188-aba-cartas.md` | Aba Cartas (Frente \| Naipe por tema) no lugar de Frentes e Naipes (v1.58.9) |
| `189-figuras-holograficas.md` | Holográfica: figuras Imperador/Estrela/Cometa com acabamento iridescente (v1.58.10) |
| `190-cartas-cabecalho-fixo.md` | Aba Cartas: cabeçalho fixo de ponta a ponta cobrindo até o topo (v1.58.11) |
| `191-cartas-filtro-ordem.md` | Aba Cartas: filtro por raridade e ordens (raridade, nome, tenho primeiro) (v1.58.11) |
| `192-leva-grande.md` | Leva grande: bugs, Natal→Ano Novo por data, trava de exclusivos nas regras, Sinais, avatares fase 3, versos/mesas, bots |
| `193-ano-novo-capricho-telas-baixas.md` | Respostas da 192; Ano Novo no nível do Natal (varal dourado, taças + cartas 2027, botões dourados, contador, fogos); fileira de botões inteira em tela baixa |
| `194-publicar-ano-novo-aviso-bau.md` | Publicar Ano Novo e telas baixas; aviso do baú no topo, perto do baú, sem cobrir botões |
| `195-sinais-ajustes.md` | Sinais: ícone do cabeçalho, card centralizado, grade centralizada, menu de sinal no estilo equipado; parceiro vê o estilo |
| `196-menu-sinal-estilo.md` | Menu de sinal: cartinhas de volta; fundo/borda/moldura/realce/contador seguem o estilo equipado |
| `197-sinais-escada-raridade.md` | Escada de raridade no menu e na bolinha de sinal; sinal mítico Constelação; Lacre da Ata (Fundador) e Sinal da Rosa (Primeira Dama) |
| `198-perfil-publico-regravar.md` | Perfil público regravado ao abrir e ao mudar equipado/coleção/título; erros de gravação no Painel do Desenvolvedor |
| `199-relogin-sem-perder-progresso.md` | Relogin após sessão perdida: junção sem base (maior valor + união), cópia do save local antes |
| `200-sinais-publicar-presente.md` | Publica a escada dos Sinais; símbolos com folga na bolinha; código de presente com todos os sinais (sem exclusivos) |
| `201-versos-mesas-sem-graca.md` | Versos Rio de Lava, Aurora, Cofre de Ouro, Galáxia e mesas Porão Secreto, Cassino Real, Salão Real, Clareira da Lua, Natal refeitos |
| `202-fundador-acabamento.md` | Publica versos/mesas; acabamento do verso Ata de Fundação e da mesa Noite da Fundação; proposta Primeira Dama em ramo |
| `203-sinais-exclusivos-acima-mitico.md` | Lacre da Ata e Sinal da Rosa animados acima do mítico (bolinha, coleção, menu); regra: itens dos kits exclusivos sempre acima do mítico |
| `204-fundador-reforco.md` | Ata: título dourado legível, margem azul larga com filigrana, lacre maior, pontas de metal; mesa: tinteiro, castiçal, fita com lacre; otimizar pacote |
| `205-fundador-ajustes-e-nome-dama.md` | Ata com título em tinta azul e lacre no tamanho anterior; mesa sem castiçal/tinteiro; coração SVG rose gold no nome da Primeira Dama; nenhum emoji |
| `206-exclusivos-na-partida.md` | Casal 20 só entre parceiros; mesa/abertura: Primeira Dama > Fundador > própria; fantasma leva exclusivos; pétalas aleatórias e translúcidas |
| `207-pacote-cache-offline.md` | Baralho clássico num pedaço separado (2,12 → 1,68 MB), todos os pedaços no cache do PWA; proposta nova da Primeira Dama cancelada |
| `208-fantasma-todos-os-itens.md` | Fantasma leva grito, frases, sinal, verso, frente, naipes, manilha, avatar, moldura, nome, título, placar e mesa |
| `209-nunca-enviar-com-falha.md` | Regra fixa: build + testes verdes antes de cada envio; trava pre-push e deploy só com testes/build ok |
| `210-avatar-primeira-dama-redesenho.md` | Avatar da Primeira Dama redesenhado; folha antes de mudar o jogo |
| `211-avatares-nova-direcao-chefoes.md` | Fase 3 reprovada; nova direção no estilo antigo; kits de chefões/rivais e eventos nos bots |
| `212-avatares-feedback-encaixe.md` | Encaixe de acessórios por pontos fixos, teste com todos os cabelos/rostos, PD refeita, piercing na asa do nariz |
| `213-publicar-kits-pd-lapidar-roupa-bone.md` | Publica kits de chefões/rivais e eventos nos bots pela data; PD lapidada da 1ª versão; roupa e boné em grade de 48 cabelos |
| `214-avatares-folha3-feedback.md` | PD aprovada (piercing na asa da narina direita dela, biquinho maior); boné/roupa ok; folha de variedade; roupas na nova base; nova tabela de conversão |
| `215-primeira-dama-ajustes-finais.md` | PD: biquinho antigo, piercing em C na asa da narina (esquerda de quem olha), dentes sempre brancos, vestido na nova base |
| `216-pd-argolinha-separada.md` | Argolinha por cima do nariz com respiro cor de pele, prata com contorno cinza; depois variedade e roupas |
| `217-folha5-rostos-dentes-cabelos.md` | Argolinha maior sem traço; 5 formatos de rosto distintos; todos os dentes brancos; sem boca babando; cores de cabelo; cabelos novos; tabela |
| `218-noite-rostos-cabelos-tabela.md` | PD/cores/exemplos/roupas aprovados; refazer rostos e 15 cabelos no traço Lorelei (com boné), dentes, tabela final |
| `219-estilos-alternativos.md` | Folha comparando 2–3 estilos livres (licença) com o atual, mesmos 4 personagens; sem trocar o estilo |
| `220-feedback-folhas-v2.md` | Feedback v2: tirar/suavizar cheinho, bug do rosto duplo/testa furada, dentes e língua, refazer cabelos no nível do cacheado, só cores naturais nos comuns |
| `221-feedback-v3-sistema-itens.md` | Feedback v3: língua rosa, padrão + 2 rostos bons, cabelos a partir da Lorelei, sistema personagem sem raridade + itens por encaixe, tabela v4 com 12 especiais, plano de migração |
| `222-feedback-v4-itens-raridade.md` | Feedback v4: bocas aprovadas, rosto masculino, cabelos v5 (última chance), ajustes de itens, uma raridade por item com variações, lista de itens |
| `223-rostos-unissex.md` | Padrão/Delicado/Suave unissex; maxilar marcado só masculino |
| `224-feedback-v5-cabelos-itens.md` | Feedback v5: remove dreads/box/trança, rabo e brilhos, rosto masculino v2, ajustes de itens, 2º item do Fundador |
| `225-feedback-v6-fundador-rabo-noel.md` | Feedback v6: Fundador com óculos dourados; rabo, cacheado, tigelinha, coroa e gorro de Noel v3 |
| `226-feedback-v7-tigelinha-noel-rabo.md` | Feedback v7: tigelinha corte de cuia, gorro de Noel largo x original, rabo volta à versão anterior |
| `227-avatar-v2-implementar-desligado.md` | Avatar v2 no jogo desligado por interruptor: personagem + itens, tela nova, migração, conta de teste com travas, código de teste, aviso Mudanças |
| `228-avatar-v2-aprovado-publicar-regras.md` | Avatar v2 aprovado: publicar desligado (lista vazia), regras 192+227 num arquivo só |
| `231-regras-revisao-fundador-teste-ranking.md` | Regras: 3 donos do Fundador e a PD pelo e-mail da conta, conta de teste no padrão antigo, ranking com texto < 60; gravação recusada não perde progresso; testes no emulador |
| `232-editor-avatar-na-colecao-selo.md` | Editor do avatar novo na Coleção > Avatares (Perfil só mostra); selo Equipado não cobre o selo Mítico |
| `233-editor-filtro-fundo-raridade-vestido.md` | Editor: filtro por aba, fundo por raridade; vestido da PD assentado nos ombros |
| `235-maquete-e-etiquetas-conjunto.md` | Reenvio da maquete v2 da Coleção; etiqueta de conjunto curta ("Pirata 3/3") e inteira dentro do card |
| `237-colecao-hub-previa-fixa-cabelo.md` | Coleção em hub (4 cartões com abas), prévia fixa ao rolar no editor, cabelo saindo por baixo dos itens de cabeça |
| `239-rodada-final-colecao.md` | Hub com prévias por cartão, conjuntos com itens de avatar (contagem corrigida), tiara por cima do cabelo volumoso, Fundador (só rascunho) |
| `240-previa-fixa-maior.md` | Avatar da prévia fixa ao rolar 2x maior (48 → 96 px), barra até ~1/4 da tela |
| `241-ajustes-v162.md` | Hub Conjuntos mostra o mais perto de completar, cards de conjunto num padrão só com Tenho/Não tem, tiara assentada no volume, 3 opções novas do Fundador (só rascunho) |
| `243-fundador-pd-folha-final.md` | Folha final do Fundador e da PD; redesenho em vetor (descartado no 244) |
| `244-fundador-pd-imagem-da-folha.md` | Fundador e PD com a imagem da folha, cabelo em camada própria, óculos tartaruga, nome Fundador (v1.63.0) |
| `245-cards-exclusivos-personagens.md` | Cards dos personagens Fundador/PD no fundo exclusivo (aba, prévia, Conjuntos); nome da prévia em 2 linhas (v1.63.1) |
| `246-itens-fundador-opcoes.md` | Paletó e óculos do Fundador refeitos + item de cabeça novo (opções, aguardando aprovação) |
| `247-itens-fundador-rodada-2.md` | Itens do Fundador, 2ª rodada: paletó com condecoração, óculos de grau, caneta (opções) |
| `248-borboleta-fundador-terno-banqueiro.md` | Gravata-borboleta exclusiva do Fundador; Banqueiro com "Terno com gravata" |
| `249-borboleta-maior.md` | Borboleta maior, centralizada na gola, visível em 48 px |
| `250-itens-fundador-desenhos.md` | Óculos, caneta e borboleta a partir dos desenhos anexados; condecoração no peito; queixo do Fundador |
| `251-regras-camadas-caneta.md` | Regras para aplicar itens (camadas, personagem intacto); caneta atrás da orelha |
| `252-caneta-haste-borboleta.md` | Caneta deitada na orelha, haste dos óculos atrás da orelha, borboleta sem a tira |
| `253-cabelo-sobre-itens-de-rosto.md` | Cabelo por cima dos itens de rosto e por baixo dos de cabeça; hastes alongadas; publicar |
| `254-codigo-teste-kits.md` | Código de presente da conta de teste com os kits completos Fundador + Primeira Dama (uso único) |
| `255-ordenar-ajustes-rapidos.md` | Ordenar mão automático também nos Ajustes rápidos da Pausa |
| `256-avatar-novo-para-todos.md` | Avatar novo ligado para todos; como desligar geral |
| `257-regras-nao-valiam.md` | Regras escolhidas que não chegavam à partida (causa e correção) |
| `258-quadro-do-jogador.md` | Quadro do jogador por cima de tudo; sinais do parceiro em destaque |
| `259-sinais-no-estilo-do-jogador.md` | Sinais do quadro no estilo de sinal que o jogador equipou |
| `260-dona-rosa-avatar-e-olho-carta-aberta.md` | Chefões/evento no avatar novo + olhinho da carta aberta junto com a distribuição |
| `261-trajes-dos-chefoes-como-itens.md` | Trajes dos chefões em peças de cabeça/rosto/roupa, tudo no lugar |
| `262-itens-novos-dos-chefoes.md` | Itens novos dos chefões no molde dos itens do catálogo |
| `263-mascara-coringa-e-roupa-boneco.md` | Máscara do Coringa sem haste; cenoura maior e casaco do Boneco |
| `264-chapeu-e-mascara-do-coringa-cenoura.md` | Chapéu com base e máscara dominó do Coringa; cenoura 2x |
| `265-mapa-marcos-e-avatar-dos-chefoes.md` | Marcos de estrelas fora dos nós; avatar dos chefões completo (cache) |
| `266-mapa-chefoes-e-faixas.md` | Rosa, Barão e Sem Nome em peças do molde; faixa do mundo longe da coroa |
| `267-mestre-mamae-barao.md` | Mestre com capuz de manto e faixa; óculos da Mamãe; monóculo do Barão |
| `268-barao-fraque-e-mestre-alinhado.md` | Bigode guidão e fraque do Barão; capuz e faixa do Mestre alinhados |
| `269-boca-do-barao-e-capuz-do-mestre.md` | Boca discreta do Barão; capuz do Mestre em camadas e faixa no molde ninja |
| `270-voltar-arrastando-da-borda.md` | Arrastar da borda esquerda para voltar (só no app instalado) |
| `271-grade-de-premios-da-trilha.md` | Grade de prêmios da trilha sem sobreposição; descrição inteira |
| `272-codigo-de-natal-nineiva.md` | Código de Natal da @nineiva com todos os cosméticos do evento |
| `273-animacao-do-presente-de-natal.md` | Animação do presente de Natal e código da conta de teste |
| `134-plaquinha-prego.md` | Prego inteiro dentro da plaquinha, naipes centralizados, ♣ sem buraco |

Observação: o ajuste 04 chegou como "complemento do ajuste de dicas"; a regra-base
(nada de dicas durante a partida, só no tutorial e na mão guiada) está descrita nele mesmo.
O "Modo dica" das Configurações (liga/desliga, só no Normal) continua existindo, porque
faz parte da lista final de configurações da parte 1.
