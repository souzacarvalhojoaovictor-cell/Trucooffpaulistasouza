# 83 — Prioridade: Kit Fundador no ar o quanto antes

(texto do pedido, na íntegra)

PEDIDO — Prioridade: Kit Fundador no ar o quanto antes
Contexto: recebi os 100 prints do pedido 82. Nada aprovado ainda. A migração está confirmada; a limpeza manual (conta técnica, secret/variável, token, truco-saves) eu faço.
Ordem de prioridade

1. FASE 1, Kit Fundador (prioridade máxima, quero usar logo): pause a Parte B (avatares). Faça commit do que já fez no ramo `pedido-81` e volte para o `pedido-82`. Faça os ajustes abaixo, me mande os prints da Fase 1 e, assim que eu aprovar, publique. Os gritos atuais do Fundador e da Primeira Dama podem ir ao ar como estão.
2. FASE 2, gritos, zap e manilha novos (Fundador e Primeira Dama): logo depois de publicar a Fase 1. Prints, aprovação e publicação. Os itens já entregues se atualizam sozinhos.
3. FASE 2.5, revisão completa da Primeira Dama: prints de todos os itens dela para eu revisar (detalhes abaixo).
4. FASE 3, avatares (Parte B): retome depois da Fase 2, no ramo `pedido-81`, e pare na aprovação como combinado.

Regras de sempre: sem narrar, relatório curto. Não commitar códigos de presente nem o zip.

FASE 1 — Ajustes do Kit Fundador

0. Regras para os próximos prints

* Numere todos os arquivos na ordem em que devem ser vistos. O número vem no começo do nome: `01-truco-quadro1`, `02-seis-quadro1`, `03-nove-...`, `04-doze-...`. Hoje a ordem alfabética embaralhou tudo (doze, nove, seis, truco).
* Prints de animação de partida (gritos, zap, manilha, entradas) devem ser tirados na mesa, durante uma partida, não em cima do menu.

1. Bugs

1. Buraco branco na revelação de presente: o avatar "Sócio Fundador" aparece como círculo branco, e a mesa "Salão do Clube" como quadrado vazio. É o mesmo bug da mesa da Primeira Dama quando a nineiva resgatou. Corrija na raiz:
   * ids únicos por instância em todo SVG com defs/mask/pattern/gradient (useId);
   * nenhuma caixa da revelação cortando a miniatura (altura/overflow);
   * confira avatar e mesa na revelação, na Coleção, na Loja e na barra de presentes.
2. Moldura: o texto "BETA" que gira aparece espelhado/de cabeça pra baixo na parte de baixo. O texto precisa ficar sempre legível.
3. Frente das cartas: o selo cobre o índice do canto (K/Q/J/7 pequeno). Nada pode cobrir os índices nem o número.
4. Time "Fundadores": o nome sai cortado na revelação ("INDADORES 7:"). Use o auto-fit.
5. Verso: o carimbo "EDIÇÃO BETA" está cortado.
6. Zap: o "SELADO!" sai cortado na lateral e passa por cima do selo.

2. Nova identidade do Fundador
O verde esmeralda some no jogo, porque o feltro, o menu e os botões já são verdes. Troque a paleta de todo o kit para:

* azul-meia-noite (quase preto) + dourado envelhecido + lacre vermelho (selo de cera);
* tem que contrastar com o feltro verde e com o rosé/vinho da Primeira Dama.

Selo de cera (aparece em quase tudo): o "F" simples num círculo não parece selo. Refaça:

* formato orgânico, com borda irregular de cera derramada e relevo;
* emblema no centro em vez de "F" solto (ex.: monograma entrelaçado ou coroa sobre cartas cruzadas);
* texto em volta, tipo "FUNDADOR · MMXXVI";
* precisa ser reconhecível como selo de cera até pequeno.

3. Itens (nível: acima de todos os míticos, abaixo só da Primeira Dama)
Use o kit Primeira Dama como referência de quantidade de detalhe: o Fundador precisa ser tão rico quanto ele, com identidade própria.

* Moldura: a roda com "BETA" girando ficou simples e feia. Refaça com outra ideia: moldura ornamentada de ouro com o selo novo, filete gravado, brilho passando. Nada de texto girando.
* Verso (Ata de Fundação): a ideia é boa, mas está simples e sem animação. Tem que ser um dos versos mais bonitos do jogo:
   * mais detalhes (ornamentos de canto, assinaturas, papel envelhecido com textura);
   * animação contínua (brilho percorrendo o ouro, selo com reflexo, assinatura se desenhando).
* Frentes (K, Q, J): trocar chave/pena/pilares por símbolos que qualquer um reconheça na hora (sem rostos):
   * K = Presidente: ex.: faixa presidencial com medalha, ou malhete;
   * Q = Madrinha: ex.: laço de madrinha/buquê ou taça de brinde. Não pode lembrar o kit Primeira Dama;
   * J = Sócio: aperto de mão.
   * Mantenha os títulos "PRESIDENTE / MADRINHA / SÓCIO". Se tiver ideia melhor de símbolo, proponha nos prints.
* Naipes: iguais aos comuns. Dê um tratamento próprio: filete dourado, leve relevo, detalhe de lacre.
* Mesa (Salão do Clube):
   * tirar os 4 selos grandes dos cantos e os símbolos repetidos no feltro;
   * manter o brilho que passa no centro (ficou bom);
   * acrescentar riqueza no nível da mesa da Primeira Dama: borda de madeira escura com marchetaria dourada, placa de latão "Fundado em 2026", cantos ornamentados de verdade (não selos), luz de luminária de clube, detalhes que se mexem.
* Kit de manilha do Fundador: refazer os desenhos. Os atuais (chave etc.) não ficaram bons. Use símbolos claros do clube, ricos e no nível acima dos míticos, com a paleta e o selo novos. A animação na hora de jogar fica para a Fase 2.
* Barra/lista de presentes: sem emoji em lugar nenhum do jogo (🎁 🪙 🧰 etc.). Use ícones desenhados no estilo do jogo. Vale para o jogo inteiro: troque todo emoji de interface por ícone próprio.
* Placar, títulos (Fundador e Desenvolvedor), nome, time e frases: só aplicar a paleta nova.

6. Mantém (aprovado)

* Entradas de partida do Fundador (selo) e da Primeira Dama (pétalas).
* Estrutura da barra de presentes: 1 presente resgata direto; vários mostram a quantidade e abrem a lista. Só trocar os emojis por ícones.
* Título Desenvolvedor só para souza.

7. Mande os prints da FASE 1 (numerados), SÓ do que mudou
Não reenvie o que já está aprovado ou não foi alterado.

* `01`–`14`: itens refeitos (os animados em quadros);
* `15`: revelação do presente, com avatar e mesa aparecendo;
* `16`: barra e lista de presentes sem emoji;
* `17`: entrada do Fundador e zap do Fundador na mesa, só para conferir a paleta nova.

Nada publicado até eu aprovar.
Atenção ao item 1.1 (buraco branco): é o mesmo bug de quando a conta nineiva resgatou o presente da Primeira Dama (a mesa "Jantar à Luz de Velas" ficou em branco na revelação, no iPhone). Corrija na raiz, para os dois kits e para qualquer presente futuro.

FASE 2 — Gritos, zap e manilha novos

F2.1 Gritos de truco: 4 animações diferentes por kit
Hoje truco, seis e nove são a mesma animação: no Fundador muda só o texto e a quantidade de selos, e na Primeira Dama a mesma cortina abre sempre. Quero:

* Fundador: 4 animações diferentes entre si (truco, seis, nove, doze), cada uma com coreografia própria, não só texto diferente.
* Primeira Dama: a mesma coisa, 4 animações diferentes entre si.
* Escala: o truco é a "menor", mas mesmo ela é melhor que o grito de qualquer mítico. O seis supera o truco, o nove supera o seis e o doze é o mais espalhafatoso.
* Manter: o doze do Fundador (o carimbão tomando a tela) e a ideia da cortina de teatro da Primeira Dama, usada em uma das quatro.
* A Primeira Dama continua mais especial que o Fundador em cada nível.

F2.2 Zap e manilha: animação na hora de jogar

* Primeira Dama: muda só a animação quando a carta é jogada. Os desenhos das cartas do kit ficam como estão.
* Fundador: muda a animação (os desenhos novos já vêm da Fase 1).
* Manilha dos kits Fundador e Primeira Dama: hoje está básica. Tem que ficar no nível do zap de um kit mítico.
* Zap dos kits Fundador e Primeira Dama: o mais impressionante do jogo, acima de tudo.
* A Primeira Dama continua acima do Fundador.

F2.3 Prints da Fase 2 (numerados, na mesa)

* `01`–`04`: Fundador truco, seis, nove e doze;
* `05`–`08`: Primeira Dama truco, seis, nove e doze;
* `09`–`12`: manilha e zap, Fundador e Primeira Dama.

FASE 2.5 — Primeira Dama no nível máximo (revisão completa)
Regra permanente: a Primeira Dama é sempre mais rica e mais especial que o Fundador, em todos os itens. Se algum item do Fundador ficou mais complexo ou detalhado que o equivalente da Primeira Dama, mantenha o Fundador como pedi e melhore a Primeira Dama.

* Referência de nível: a mesa "Jantar à Luz de Velas" como está hoje (ficou linda). Todos os itens da Primeira Dama precisam chegar a esse nível de detalhe: avatar, moldura, nome, título, verso, frentes, naipes, kit, grito, placar, time e frases.
* Verifique principalmente o verso das cartas, que pode estar mais simples do que deveria.
* Sem exagero: detalhe e acabamento, não mais efeitos piscando. As pétalas que já existem bastam como efeito, não precisa de mais chuva.
* Mantenha a identidade (vinho/rosé/dourado, corações, velas) e todas as regras de exclusividade e invisibilidade.

Prints (numerados): um print de cada item da Primeira Dama (miniatura + aplicado; os animados em 3–5 quadros), já com as melhorias, para eu revisar tudo de novo. Pare para aprovação antes de publicar.

FASE 3 — Avatares (ramo pedido-81)
Retome de onde parou: conversão dos 88 avatares atuais (personagem + itens) e as folhas de prints, conforme a Parte B do pedido anterior. Pare na aprovação.

Relatório final (curto, por fase)
O que mudou, a versão publicada e o que ficou para a próxima fase.
