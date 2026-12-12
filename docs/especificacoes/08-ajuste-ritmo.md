# Ajuste urgente de ritmo

(testei a build publicada: a rodada inteira durou ~3 s, sem tempo para eu ver minhas cartas)

1. Pausa depois de distribuir: após a vira aparecer, esperar
   ~1,5 s antes da primeira jogada, para todo mundo ver a mão.

2. Tempo mínimo dos bots (antes, aleatório dentro da faixa):
   - Jogar carta: 1,2–3 s (jogada óbvia: 0,8–1,5 s; decisão
     difícil: 2,5–5 s).
   - Pedir truco: o bot "pensa" pelo menos 1,5 s antes de pedir.
   - Responder truco ou votar: 2–4 s. Nunca responder na hora.
   - Demora sarcástica continua valendo como exceção.

3. Pausas entre ações:
   - Depois de cada carta jogada: ~0,5 s antes da próxima vez.
   - Fim de cada rodada: ~1 s mostrando quem ganhou (destaque na
     carta vencedora) antes de recolher.
   - Fim da mão: ~1,5 s com o resultado (e o botão "Mostrar a
     mão") antes de embaralhar de novo.
   - Depois da animação de truco/seis/nove/doze: só então começa o
     tempo de resposta.

4. Botão "Ordenar" na mão do jogador: organiza as cartas da mais
   fraca (esquerda) para a mais forte (direita), considerando as
   manilhas da mão atual (Zap na ponta direita). Animação curta das
   cartas trocando de lugar. Opcional nas configurações: "Ordenar
   mão automaticamente" (desligado por padrão).

5. Testar jogando uma partida inteira de 2x2 e confirmar que dá
   para acompanhar cada jogada com calma.
