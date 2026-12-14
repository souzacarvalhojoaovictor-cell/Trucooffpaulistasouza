# 49 — Os bots sabem as minhas cartas? — pergunta do usuário, na íntegra

Mano, você tem certeza que os bots não sabem as cartas que eu tenho? Eu tô jogando aqui o treino atrasado do evento do Natal, e sempre que eu tenho uma carta ruim ele truca, ou o seu truco ele pede 6 e tal. E se eu tenho uma mão boa, ele sempre corre. Não é possível que ele não sabe de alguma coisa.

Resposta: conferido no código e com teste automático (tests/bots-sem-trapaca.test.ts): no meio de
cada mão as cartas do jogador são trocadas por outras e a visão e a decisão do bot continuam
idênticas. O bot não sabe as cartas do jogador.
