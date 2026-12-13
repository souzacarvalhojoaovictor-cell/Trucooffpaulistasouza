# 32 — Próxima atualização (v1.3+): ordem de trabalho

Pedido do usuário, na íntegra:

PRÓXIMA ATUALIZAÇÃO (v1.3+): ORDEM DE TRABALHO
1. Termine o que estiver fazendo.
2. Implemente os itens abaixo NA ORDEM, publicando e criando tag a
   cada item (v1.3, v1.4...), com prints.
3. Salve este pedido em docs/especificacoes/.

=== 0. AJUSTE RÁPIDO (antes do item 1) ===
- As cartas na mão dos bots aparecem como retângulos vermelhos
  minúsculos. Mostrar o verso real equipado de cada bot, em leque,
  em tamanho legível, no mesmo acabamento do resto do jogo.

=== 1. EVENTO DE NATAL E ANO NOVO (prazo!) ===
- Período: do dia da publicação até 06/01/2027 (Dia de Reis), pela
  data do aparelho. Fase "Natal" até 30/12 e "Réveillon" de 31/12
  a 06/01.
- Menu decorado: neve leve, luzes no letreiro, banner do evento com
  contagem regressiva.
- Coleção temática "NATAL NO BOTECO" (10 peças, padrão das coleções:
  avatar com gorro, moldura de pisca-pisca, nome com neve, verso,
  frente, naipes, mesa natalina, time "Duendes", frases natalinas,
  kit de manilha com Zap de Papai Noel e animação de trenó).
  Peças do Réveillon: moldura de fogos, verso "Virada" e efeito de
  nome dourado com fogos.
- Como conseguir: 10 MISSÕES DO EVENTO (ex.: vencer 10 partidas,
  ganhar um truco, vencer o chefão do evento), cada uma dando uma
  peça. Completar todas dá um baú Lendário.
- Fase especial "CHEFÃO DE NATAL: Noel do Zap" (acessível pelo
  banner): 2x2, TODOS_SAO_ZAP + TRUCO_DOBRADO, bots Difícil. Vencer
  dá o kit de manilha de Natal.
- Fogos de artifício na tela de vitória durante o Réveillon.
- Fim do evento: quem conseguiu fica com tudo. O que faltou aparece
  no inventário como "Evento passado · pode voltar no próximo ano".
  Fora da época, os itens não saem na loja nem em baús.

=== 2. DESAFIO DIÁRIO ===
- Um desafio novo por dia (meia-noite), com regras sorteadas da
  biblioteca de modificadores (modo, 1–2 modificadores, nível).
- MESMA partida para todo mundo: o sorteio das cartas usa a data
  como semente, então eu e meu primo recebemos as mesmas mãos.
- Uma tentativa OFICIAL por dia (pode treinar depois, sem valer).
- Pontuação: vitória + margem de pontos + trucos ganhos + bônus de
  regras cumpridas. Recompensa por faixa de pontuação (moedas e
  baú Comum a Raro).
- Sequência de dias seguidos (7 dias = baú Épico).
- Ranking do dia entre as contas (lido dos saves). O 1º lugar ganha
  a "coroa do dia" no avatar até a meia-noite.
- Card no menu e na tela JOGAR mostrando o desafio de hoje.

=== 3. MODO RANQUEADO (temporadas) ===
- Novo cartão "RANQUEADO" na tela JOGAR (sem apostar moedas).
- Divisões: Bronze, Prata, Ouro, Platina, Diamante e Lenda (cada uma
  com níveis III, II, I). Pontos de ranking: vitória +, derrota −,
  bônus por sequência de vitórias.
- Nível dos bots sobe com a divisão (Bronze ~Médio, Diamante e
  Lenda = Mestre). Partidas 1x1, 2x2 ou 3x3 contam.
- Não cai de divisão logo depois de subir (proteção de 3 partidas).
- Temporada mensal: no fim do mês, prêmio pela maior divisão
  alcançada (moldura exclusiva da temporada por divisão + baú) e
  reset parcial.
- Selo da divisão no perfil e ao lado do nome na mesa.

=== 4. JORNADA: MUNDO 2 "CLUBE DO TRUCO" (fases 21–40, bots Médio) ===
Modificadores NOVOS:
- DUAS_VIRAS: duas viras; as manilhas dos dois valores valem (8
  manilhas). Entre os dois grupos, o grupo da carta mais forte na
  ordem comum fica acima; dentro de cada grupo vale o naipe.
- CARTA_ABERTA: cada jogador tem 1 carta virada para cima, visível
  para todos.
- MAO_DE_4: cada um recebe 4 cartas (continua melhor de 3 rodadas;
  sobra uma carta).
Fases:
21 2x2 normal · 22 1x1 normal · 23 3x3 normal ·
24 2x2 CARTA_ABERTA · 25 1x1 DUAS_VIRAS · 26 2x2 COMECA_PERDENDO
(2x9) · 27 3x3 TEMPO_CURTO · 28 1x1 MAO_DE_4 · 29 2x2 MANILHA_FIXA
(sempre 4) · 30 CHEFÃO "Dona Rosa, a Dama do Clube": 2x2
DUAS_VIRAS + CARTA_ABERTA (prêmio da tabela: verso Feltro do Clube)
· 31 1x1 PARTIDA_CURTA (6) · 32 3x3 PARCEIRO_MUDO · 33 2x2
TRUCO_DOBRADO · 34 1x1 SEM_MANILHA + MAO_DE_4 · 35 2x2
BARALHO_LIMPO + CARTA_ABERTA · 36 3x3 COMECA_PERDENDO (0x6) ·
37 1x1 MAO_DE_FERRO_SEMPRE · 38 2x2 DUAS_VIRAS + TEMPO_CURTO ·
39 3x3 TRUCO_DOBRADO + PARCEIRO_MUDO · 40 CHEFÃO DO MUNDO
"Barão Carteado, presidente do Clube": 2x2 DUAS_VIRAS + MAO_DE_4 +
TRUCO_DOBRADO, bots Difícil (prêmios da tabela + baú Épico).
- Cenário próprio do Mundo 2 no mapa (salão de clube com lustres,
  feltro e madeira escura); baús e marcos de estrelas seguindo as
  regras já definidas.
- Mundo 3 aparece como "Em breve".

=== 5. RIVAIS FIXOS ===
- 10 bots recorrentes com nome, avatar fixo (gênero coerente),
  personalidade e falas próprias no chat. Ex.: o Blefador (truca
  com tudo), o Medroso (corre fácil), o Pavio Curto (aumenta quando
  perde), o Calculista (só vai na certa), o Tagarela, o Sortudo, a
  Professora (joga certinho), o Zoeiro.
- A personalidade ajusta parâmetros da IA dentro do nível (nunca
  quebrando as regras de bom senso).
- Aparecem com frequência como adversários e parceiros em Normal,
  Apostado e Ranqueado (misturados com bots aleatórios).
- Placar histórico contra cada rival ("Você 14 x 9") e ficha do
  rival ao tocar no avatar. Os chefões da Jornada também entram.
- Conquistas de rivalidade (ex.: vencer cada rival 10 vezes).

=== 6. RANKING COM AMIGOS ===
- Tela "Amigos" (no menu): adicionar amigo pelo nome de usuário.
- Ranking entre amigos: vitórias, % de vitória, estrelas da
  Jornada, coleção (%), divisão do Ranqueado, desafio diário,
  maior sequência.
- Perfil do amigo: avatar e cosméticos equipados, estatísticas e
  conquistas. Dados lidos dos saves (só um resumo público, nunca a
  senha).

=== 7. DUELO DA MESMA MÃO ===
- Na tela Amigos: "Desafiar". Gera uma semente; eu jogo a partida e
  o amigo joga EXATAMENTE as mesmas cartas (mesmos bots, mesmo modo
  e regras), quando puder.
- Compara: vencedor da partida, placar e pontos (mesma pontuação do
  desafio diário). Resultado aparece para os dois, com histórico de
  duelos e placar geral entre nós.
- Recompensa pequena para o vencedor (moedas) e conquista.

=== 8. LAYOUT PARA TABLET E COMPUTADOR ===
- Layout responsivo: em tela larga ou deitada, mesa horizontal
  maior, cartas maiores, painéis laterais (chat, placar) sem esticar
  a versão de celular.
- Computador: suporte a mouse e atalhos (1–3 escolhem a carta,
  Enter joga, T = truco, S = sinal, C = chat).
- Testar no iPad (em pé e deitado) e no navegador do computador,
  com prints.

=== 9. PRESENTES ENTRE AMIGOS ===
- Enviar moedas para um amigo (limite de 200 por dia).
- Enviar 1 baú Comum por semana.
- O amigo recebe aviso no menu e resgata.

Posta agora pq vai acabar os tokens, se nao tiver todas prontas aianda tudo bem dps vc continua
