# 72 — Resumo completo do jogo em zip (pedido na íntegra)

DEPOIS DE TERMINAR O QUE ESTÁ FAZENDO: RESUMO COMPLETO DO JOGO (zip)

Objetivo: quem ler o resumo não pode encontrar NADA no jogo que não
esteja descrito. Cobrir tudo o que existe e tudo o que foi pedido
(use docs/especificacoes como base e confira com o código atual).
Preferir TEXTO; imagem só quando for necessária para entender.

ECONOMIA (importante)
- Gerar os prints por script (Playwright), SEM abrir/olhar as imagens
  (no máximo uma amostra de 3–4 para conferir que saíram certas).
- Reaproveitar prints existentes de telas que não mudaram.
- JPG, qualidade ~70, largura máxima 720 px.
- Sem narração; no fim, só me diga o caminho do zip e o tamanho.

ESTRUTURA DO ZIP: truco-resumo-completo.zip
/texto
  00-INDICE.md
  01-visao-geral.md        (o que é o jogo, plataformas, instalação,
                            offline/online, conta)
  02-regras.md             (truco paulista completo, regras da casa,
                            todos os modificadores da Jornada e do
                            desafio explicados)
  03-modos.md              (Jornada, Normal, Apostado, Ranqueado,
                            Desafio do dia, Duelo, Online, Evento:
                            como funciona cada um, fluxo de telas,
                            recompensas e limites)
  04-bots.md               (lógica COMPLETA: níveis Fácil→Lenda e o
                            que muda em cada um; regras de bom senso;
                            leitura pelo descarte e histórico de
                            blefe; regra do placar no truco; sinais e
                            👎 combinado; chat em tempo real e "Faz
                            essa"/"Deixa comigo"; votação e "Decide
                            você"; ritmo e demora sarcástica; mostrar
                            a mão; personalidades dos rivais; bot
                            fantasma do duelo; cosméticos dos bots por
                            lobby; jogada automática e proteção contra
                            travamento)
  05-jornada.md            (tabela das 100 fases: nº, nome, modo,
                            nível, modificadores, objetivos de estrela,
                            prêmio; chefões com falas; marcos de
                            estrelas; prêmios exclusivos e míticos)
  06-economia.md           (todas as fontes e gastos de moedas, com
                            valores e limites diários)
  07-baus.md               (tipos, chances, onde se ganha, repetidos)
  08-missoes-conquistas.md (lista completa: requisito e recompensa
                            de cada uma; conquistas míticas)
  09-loja-inventario.md    (loja do dia/semana, sorteio, pacotes,
                            carimbo, inventário, filtros, lista de
                            desejos, coleções e bônus de conjunto)
  10-catalogo.md           (TODOS os itens por categoria: nome,
                            raridade, preço ou como conseguir, se é
                            animado, coleção; inclui Míticos, Grito
                            de Truco, Placar, Títulos, exclusivos de
                            evento e da Jornada)
  11-eventos.md            (Natal/Réveillon: trilha, biscoitos,
                            prêmios, datas)
  12-social-online.md      (amigos, ranking, duelo, presentes, modo
                            online e regras de queda/aposta)
  13-codigos.md            (cada código de presente: o código, o que
                            dá, regra de uso; inclui o kit Primeira
                            Dama e explica que é invisível para os
                            outros)
  14-ajustes-conta.md      (todas as configurações, conta, saves,
                            sincronização, limites do iPhone, como
                            voltar de versão)
  15-historico.md          (versões e o que mudou; decisões tomadas
                            nas conversas)
  16-pendencias.md         (bugs conhecidos e o que ainda não foi
                            feito, com sinceridade)
  GUIA-COMPLETO.md         (todos os arquivos acima juntos)
/prints
  /telas        (uma de cada tela, sem repetir)
  /partida      (mesa 1x1, 2x2, 3x3, truco/votação, sinais, chat,
                 mão de 11, mão de ferro, fim de partida)
  /jornada      (um mapa por mundo, uma ficha de fase, entrada de
                 chefão, série melhor de 3, créditos finais)
  /esteticos/<categoria>  (UMA folha por categoria com todos os
                 itens em grade e o nome embaixo de cada um: avatares,
                 molduras, nomes, versos, frentes, naipes, mesas,
                 times, frases, kits, gritos, placares, títulos,
                 míticos)
  /animacoes    (cada item/efeito animado em UMA imagem com 3 quadros
                 lado a lado: início, meio, fim. Ex.: zap de cada kit,
                 gritos de truco, entradas míticas, abertura de baú,
                 entrada de chefão, vitória)

IMPORTANTE: o zip NÃO deve ser commitado no repositório público (tem
os códigos de presente). Gerar fora do repositório e me entregar.
