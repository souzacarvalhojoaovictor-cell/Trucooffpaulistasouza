# Pedido 175 — dois bugs (texto na íntegra)

Dois bugs:

1) Aviso "mesa travada" (com botão tipo OK) pisca no meio da partida por ~1 s e some, sem motivo aparente (offline, talvez online também).
- Ache o que dispara esse aviso e a condição usada. Provável falso positivo: dispara durante animação, distribuição, pensamento do bot ou espera de rede.
- Só mostrar se a mesa ficar de fato parada (sem nenhuma mudança de estado) por pelo menos 8 s, fora de animações. Se o estado andar sozinho, não mostrar nada.
- Me diga o que causava.

2) Sinais na regra "Mão de 4": hoje o limite é 3. O limite de sinais deve acompanhar o número de cartas na mão (4 na Mão de 4, 3 no normal). Vale para jogador e bots parceiros.
