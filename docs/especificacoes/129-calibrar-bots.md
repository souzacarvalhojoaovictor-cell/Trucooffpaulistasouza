# Pedido 129 — calibrar a dificuldade dos bots (texto na íntegra, duas mensagens)

Calibrar a dificuldade dos bots com simulação bot contra bot:
1. Antes de tudo, confirme pelo código se algum bot usa informação que um jogador real não teria (cartas na mão dos outros, carta coberta, próximas cartas do baralho). Se usar, me diga onde e corrija: o bot só pode usar o que veria numa mesa de verdade.
2. Rode simulações entre níveis vizinhos (Fácil x Médio, Médio x Difícil, Difícil x Mestre, Mestre x Lenda), umas 500 partidas por par, em 1x1 e em 2x2, alternando quem começa. Regras normais, sem modificadores de fase.
3. Me mande uma tabela com a % de vitória do nível mais forte em cada par.
4. Meta: cada nível vence o anterior entre ~60% e ~75%. Se algum par ficar fora (ex.: Mestre não ganha do Difícil), ajuste o bot e rode de novo até ficar na faixa. Ideias de ajuste: blefe ocasional, aceitar/pedir truco comparando a chance de ganhar com o valor da mão, mais cautela perto dos 12 pontos.
5. Deixe a simulação como um script separado (fora dos testes normais, para o build não ficar lento).
Mande a tabela antes e depois dos ajustes. Pode publicar os ajustes dos bots se a tabela final estiver na meta.

Calibração dos bots (complemento ao pedido anterior):
1. Nunca deixar um nível mais burro para acertar a tabela. Se um par ficou abaixo de 60%, o nível de CIMA tem que ficar mais inteligente (melhor leitura do jogo, blefe na hora certa, aceitar/pedir truco pela chance real de ganhar, cautela perto dos 12, guardar manilha, jogar em dupla com o parceiro). Fácil e Normal continuam como estão.
2. Criar 2 jogadores de referência só para a simulação:
- "Iniciante": joga cartas válidas sem estratégia, aceita truco quase sempre, quase nunca pede.
- "Jogador médio": estratégia básica (joga a mais fraca que ganha, pede truco com mão boa, corre com mão ruim).
3. Metas (vitória do jogador de referência, ~500 partidas cada):
- Iniciante x Fácil: 45–60% (dá pra ganhar logo de cara)
- Iniciante x Normal: 30–45% (perde, mas não desanima)
- Iniciante x Mestre: no máximo 10%
- Médio x Difícil: 35–45%
- Médio x Mestre: 25–35%
- Médio x Lenda: 15–25% (difícil, mas possível)
4. Bot contra bot continua com a meta de 60–75% entre níveis vizinhos.
Mande a tabela antes e depois. Pode publicar se tudo ficar na meta.
