# 54 — Código "Pidão", bordas das cartas, truco no 1x1 e modo online — pedido do usuário, na íntegra

(A mensagem chegou em duas partes; a segunda foi colada logo depois. O código gerado
NÃO fica registrado aqui: o app guarda só o hash.)

ORDEM DE TRABALHO
1. PRIMEIRO o código de presente (item 1), gerar e me informar o
   código na resposta assim que estiver pronto.
2. Depois os itens 2 a 4, na ordem, publicando e com prints.
3. Salvar este pedido em docs/especificacoes/.

=== 1. NOVO CÓDIGO DE PRESENTE "PIDÃO" (prioridade) ===
- Criar um segundo código de presente, mais modesto que o primeiro:
  · 2 itens aleatórios da loja, só raridade Comum ou Incomum, de
    categorias diferentes (se o jogador já tiver o sorteado, sortear
    outro);
  · + 100 moedas.
- Uso único por conta (registrado no save da conta), como o
  primeiro código. Guardar só o hash no app.
- Ao resgatar, antes da animação do presente, mostrar uma mensagem
  engraçada sorteada entre algumas, tipo:
  · "Pidão detectado. Liberando o presente para acabar com o
    pedido de código diário."
  · "Esse presente foi patrocinado por alguém que cansou de ouvir
    'me passa um código aí'."
  · "Código aceito. Pidão, pode respirar."
  · "Sim, é mais um presente. Não, não vai ter outro amanhã."
  (Sem emojis, no estilo do jogo, com um carimbo "PIDÃO
  CERTIFICADO" na tela.)
- Gerar o código e me passar na resposta.

=== 2. CARTAS COM BORDAS GROSSAS DEMAIS ===
- VERSOS: o desenho do verso (ex.: viking "Drakkar") fica pequeno no
  meio de uma moldura branca larga. Reduzir a margem branca para um
  filete fino (~3–4% da largura) e deixar a arte ocupar quase a carta
  toda, na mão dos bots, no monte e na prévia da loja.
- FRENTES com moldura (ex.: borda dourada dupla): diminuir a margem
  entre a borda da carta e a moldura interna, para número, naipe e
  desenho ficarem maiores.
- Aplicar a todos os versos e frentes do catálogo; prints de antes e
  depois.

=== 3. 1x1: PEDIDO DE TRUCO RECEBIDO ===
- No 1x1 não existe votação nem "Decide você". O modal mostra só
  Correr / Aceitar / Aumentar (SEIS, NOVE ou DOZE), funcionando.
- Se hoje aparece só "Decide você" (ou uma tela de "pensando" sem os
  outros botões), é bug: corrigir.
- "Decide você" fica só no 2x2/3x3 (votação) e na mão de 11 em
  equipe.
- Testar em todos os modos (Normal, Apostado, Ranqueado, Jornada,
  Desafio, Duelo).

=== 4. MODO ONLINE v1 (Normal e Apostado) ===
FLUXO
JOGAR → Normal (ou Apostado) → [ OFFLINE | ONLINE ] → 1x1/2x2/3x3
- OFFLINE: exatamente o fluxo atual (dificuldade ou valor → partida).
- ONLINE: tela com "CRIAR SALA" e "ENTRAR NA SALA".
- Online exige estar logado. Sem internet, o botão fica desabilitado
  com "Precisa de internet".

CRIAR SALA
- Normal: escolher o nível dos bots que completam a mesa.
  Apostado: escolher o valor (5 a 1000); bots seguem a tabela do
  Apostado.
- Código de 5 caracteres com Copiar/Compartilhar e "Convidar amigo"
  (lista de amigos).
- Sala de espera: lugares e times, cada um escolhe o lugar; vazios
  mostram "Bot"; indicador de pronto. Só o criador inicia; vazios
  viram bots.

ENTRAR NA SALA
- Digitar o código ou tocar no convite. Erros claros: sala não existe,
  cheia, já começou, saldo insuficiente.

AMIGOS
- Na tela Amigos, botão "Desafiar ao vivo" ao lado de cada amigo:
  cria uma sala 1x1 e manda o convite direto para ele.

APOSTADO ONLINE
- Todos os humanos precisam ter saldo. Cada um ganha ou perde o
  valor conforme o resultado do seu time (sem transferir moedas entre
  jogadores). Abandonar = derrota. Partida encerrada por falha
  técnica: aposta devolvida.

TECNOLOGIA
- Firebase Realtime Database (gratuito) só para as partidas online;
  saves continuam no GitHub.
- Firebase Authentication anônima por baixo, ligada ao usuário da
  conta do jogo (sem login extra).
- O aparelho de quem criou a sala é o dono da partida: roda o motor e
  os bots e publica para cada jogador só o que ele pode ver (usar a
  separação já existente entre estado completo e PlayerView).
- Regras de segurança: cada jogador lê só a própria mão e os dados
  públicos; sinais só para o time; salas apagadas no fim ou após 2 h
  sem uso.
- Chat, sinais, votação, "Mostrar a mão", animações e cosméticos de
  cada jogador iguais ao offline. Tempo de jogada controlado pelo
  dono da sala.

QUEDA DE CONEXÃO
- Jogador caiu (inclusive minimizando o app no iPhone): bot joga por
  ele; 60 s para voltar. Aviso: "Fulano caiu, bot jogando por ele".
- Dono da sala caiu: partida pausa até 60 s; depois encerra (aposta
  devolvida).
- Ao reabrir o app com partida online em andamento: "Voltar para a
  partida".

PROGRESSO
- Online conta para estatísticas, missões e conquistas (nova:
  "Primeira partida online"). Rivais e Jornada continuam offline.

ENTREGA
- Testes com 2 a 6 clientes simulados (entrar, jogar, cair, voltar,
  dono caindo, apostado).
- Passo a passo, para quem não é programador, de como criar o projeto
  no Firebase e ativar o necessário.
- Publicar como v1.17 com prints: Offline/Online, criar sala, lobby,
  entrar com código, "Desafiar ao vivo", partida online e aviso de
  queda.

(Correção do item 1 enviada depois, substitui o prêmio:)
  · 1 item aleatório da loja de raridade ÉPICA;
  · 1 item aleatório da loja de raridade RARA, de categoria
    diferente do épico;
  · se o jogador já tiver o item sorteado, sortear outro da mesma
    raridade;
  · + 100 moedas.
