# 52 — Modo online v1 (Normal e Apostado) — pedido do usuário, na íntegra

(A mensagem chegou cortada em "Rivais fix"; o restante foi enviado depois e está no fim.)

MODO ONLINE v1 (Normal e Apostado)

=== FLUXO ===
JOGAR → Normal (ou Apostado) → [ OFFLINE | ONLINE ] → 1x1 / 2x2 / 3x3
- OFFLINE: segue exatamente o fluxo atual (dificuldade ou valor da
  aposta → partida). Nada muda.
- ONLINE: abre a tela da sala com dois botões: "CRIAR SALA" e
  "ENTRAR NA SALA".
- Online exige estar logado na conta do jogo (para nome, avatar,
  cosméticos e moedas). Sem internet, o botão Online fica
  desabilitado com o aviso "Precisa de internet".

=== CRIAR SALA ===
- O criador escolhe:
  · Normal: nível dos bots que vão completar a mesa.
  · Apostado: valor da aposta (5 a 1000); os bots seguem a tabela
    de nível do Apostado.
- Gera um código de 5 caracteres (ex.: "ZAP7K") com botão Copiar e
  Compartilhar, e um botão "Convidar amigo" que lista meus amigos.
- Sala de espera (lobby): mostra os lugares da mesa e os times;
  cada pessoa escolhe o lugar/time; lugares vazios mostram "Bot".
  Indicador de quem está pronto.
- Só o criador inicia. Lugares vazios viram bots.

=== ENTRAR NA SALA ===
- Digitar o código (ou tocar no convite de amigo).
- Erros claros: sala não existe, sala cheia, partida já começou,
  saldo insuficiente (apostado).

=== APOSTADO ONLINE ===
- Todos os humanos precisam ter saldo para o valor da sala.
- Cada humano ganha ou perde o valor da aposta conforme o resultado
  do seu time (mesma regra do Apostado atual, sem transferir moedas
  entre jogadores).
- Sair/abandonar no meio conta como derrota.
- Se a partida for encerrada por falha técnica (ex.: o criador caiu
  e não voltou), ninguém perde nem ganha: aposta devolvida.

=== TECNOLOGIA ===
- Firebase Realtime Database (plano gratuito) só para as partidas
  online. Os saves continuam no GitHub como hoje.
- Firebase Authentication anônima por baixo, ligada ao usuário da
  conta do jogo (o jogador não vê login extra).
- O aparelho de quem criou a sala é o "dono" da partida: roda o
  motor do jogo e os bots, e publica para cada jogador SÓ o que ele
  pode ver (as próprias cartas, cartas jogadas, placar). Usar a
  separação já existente entre estado completo e PlayerView.
- Regras de segurança do Firebase: cada jogador só lê a própria mão
  e os dados públicos da sala; sinais só para o time; salas
  apagadas automaticamente após o fim (ou 2 h sem uso).
- Chat, sinais, votação no truco, "Mostrar a mão" e animações
  funcionando igual ao offline.
- Tempo de jogada controlado pelo dono da sala.

=== QUEDA DE CONEXÃO ===
- Se um jogador cair (inclusive ao minimizar o app no iPhone), um
  bot joga por ele; ele tem 60 s para voltar e retomar o lugar.
  Aviso na mesa: "Fulano caiu, bot jogando por ele".
- Se o DONO da sala cair, a partida pausa por até 60 s esperando
  ele voltar; depois disso a sala é encerrada (aposta devolvida).
- Ao reabrir o app com uma partida online em andamento, oferecer
  "Voltar para a partida".

=== PROGRESSO ===
- Partidas online contam para estatísticas, missões e conquistas
  (conquista nova: "Primeira partida online").
- Rivais fix

(Continuação enviada pelo usuário)

=== PROGRESSO ===
- Partidas online contam para estatísticas, missões e conquistas
  (conquista nova: "Primeira partida online").
- Rivais fixos e Jornada continuam só offline.

=== TESTES E ENTREGA ===
- Testes automatizados com 2 a 6 clientes simulados (entrar, jogar,
  cair, voltar, dono caindo, apostado).
- Me passe o passo a passo, para quem não é programador, de como
  criar o projeto no Firebase e ativar o que for preciso.
- Publicar como v1.17 com prints: escolha Offline/Online, criar
  sala, lobby, entrar com código, partida online com eu e um amigo,
  aviso de queda.
