# Pedido 136 — inteligência dos bots por nível (texto na íntegra) + regra fixa

REGRA FIXA DOS BOTS (anotar no ESTADO e seguir sempre):
1. Bot nunca rouba: só usa o que um jogador veria numa mesa real. Nada de ver cartas dos outros, carta coberta ou próximas cartas do baralho. Isso é inadmissível, mesmo para deixar um nível mais difícil.
2. Para ajustar dificuldade, a prioridade é deixar os níveis de cima mais inteligentes, sem mexer nos fáceis.
3. Se não der para deixar Mestre/Lenda mais fortes sem ficar impossível de jogar, aí pode reduzir um pouco em cascata, de cima para baixo (Lenda, depois Mestre, depois Difícil...), mantendo a ordem de força e as metas do pedido de calibração. Fácil e Normal só mudam em último caso.

Inteligência dos bots por nível (somar à calibração e à regra fixa; bot nunca rouba):
1. Sinais: só entre parceiros, como em mesa real. Nenhum bot vê ou usa sinal do adversário, e ninguém vê sinal do time adversário (confirme que já é assim). Bot nunca sinaliza errado/mentindo. O que muda com o nível é a frequência: fáceis sinalizam pouco, fortes sinalizam bastante. O bot só sabe a carta do parceiro se o parceiro sinalizou.
2. Memória de cartas: todos sabem o óbvio (ex.: tenho copas e o zap já saiu, então faço a rodada). Quanto mais forte, mais completo o controle do que já saiu (manilhas, 3, vira) e do que ainda pode estar na mão dos outros.
3. Ler o estilo do jogador (níveis fortes): só com informação revelada (cartas mostradas ou jogadas). Se perceberem que o jogador pediu truco com mão fraca, lembram disso na partida e passam a aceitar mais os trucos dele.
4. Blefe na hora certa: mais frequente e melhor colocado nos níveis fortes.
5. Placar com juízo: arriscam mais quando estão perdendo, mas sem burrice. Ex.: perdendo de 9x1 com mão média, não arriscam tudo; só com mão muito boa. Mão de 11 bem decidida nos fortes.
6. Aumentar a aposta (seis, nove, doze) nos momentos certos.
7. Jogo em dupla: deixar o parceiro ganhar a rodada quando ele está melhor, guardar manilha, cangar quando precisa (melhor nos fortes).
8. Erro natural: só nos níveis bem fáceis, pequenos e raros, nunca grotescos. O bot parceiro do jogador nunca comete erro grotesco, em nenhum nível.
9. Tempo de pensar variável: mais demora em decisão difícil, rápido quando é óbvio (não muda a força).
10. Personalidade: alguns bots mais agressivos, outros mais cautelosos, dentro do mesmo nível (base para os chefões com mania da Jornada).
Depois de implementar, rodar de novo a calibração (bot x bot e jogadores de referência) e mandar a tabela. Anotar tudo no ESTADO como regras dos bots.
