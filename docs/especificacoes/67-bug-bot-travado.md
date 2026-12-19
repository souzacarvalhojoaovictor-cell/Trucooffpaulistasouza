# 67 — BUG: partida travada no Apostado de 1000 (pedido na íntegra)

BUG (prioridade): partida travada no Apostado de 1000. O tempo do
bot acabou, ele não jogou e a mesa ficou parada, sem nada acontecer.

1. Causa: investigar o que impede o bot de jogar (erro na decisão,
   cálculo que não termina, conflito com modificador/animação) e
   corrigir.
2. Proteção para nunca mais travar:
   - Se o tempo de jogada de um BOT acabar sem ação, o jogo faz a
     jogada automática básica por ele (a mesma regra da minha jogada
     automática) e segue.
   - Se a decisão do bot der erro, capturar o erro, registrar no log
     e usar a jogada automática básica.
   - Vigia geral: se a mesa ficar mais de ~10 s sem nenhum avanço,
     tentar retomar o turno; se não der, mostrar o botão
     "Destravar partida", que restaura o último estado válido e
     continua.
3. Aposta: se uma partida apostada não puder continuar por erro do
   jogo, devolver a aposta inteira (nunca contar como derrota).
4. Teste só desse cenário (bot que não responde e bot com erro);
   sem prints.

Tá, faz tudo que falta ser feito e tudo que dá pra você fazer sem eu precisar mexer em nada.
Deixa tudo pronto e o que você precisar que eu faça, já deixa no final da mensagem, falando o
que você precisa que eu faça e o passo a passo completo. E aí você me fala o que você já tiver
feito e pode fazer tudo que estiver faltando no jogo e já deixar pronto. Toda a parte que você
conseguir adiantar também do que você precisa que eu faça, já adianta. E é isso.
