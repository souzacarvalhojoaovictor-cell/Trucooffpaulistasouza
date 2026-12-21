# Pedido 81 — Avatares modulares (ajustes) + Kit Fundador

PEDIDO — Avatares modulares (ajustes) + Kit Fundador
Duas partes independentes. Faça a Parte A primeiro e, enquanto eu aprovo os prints dela, siga com a Parte B. Regras de sempre: sem narrar, relatório curto, prints só nas etapas de aprovação. Não commitar códigos de presente nem o zip.
PARTE A — Avatares modulares: ajustes antes de gerar peças na IA
Aprovei o SISTEMA (encaixe, camadas, molde, distribuição). O ESTILO e o encaixe precisam de ajuste. Refaça e me mande de novo os 6 exemplos (prints), sem lançar nada:

1. Personalidade: cartoon com mais carisma, clima de boteco/cassino. Olhos maiores e mais expressivos, sobrancelhas que dão atitude.
2. Cabelo e barba se adaptam ao formato do rosto:
   * Exemplo 6 (rosto mais bochechudo): a barba ficou menor que a bochecha. A barba tem que cobrir a mandíbula e as bochechas de qualquer formato de rosto.
   * Exemplo 5: o cabelo não encosta na cabeça, sobra um vão entre a cabeça e o cabelo.
   * Solução: cada formato de rosto define o próprio contorno (topo, têmporas, bochechas, mandíbula), e cabelo e barba se ajustam a esse contorno (escala ou recorte pelo contorno) ou têm variações por formato.
   * Crie uma checagem automática que valha para TODAS as combinações de formato × cabelo × barba: nenhum vão entre cabelo e cabeça, e a barba sempre cobrindo até o contorno do rosto.
3. Expressões:
   * Cada personagem tem uma cara padrão fixa (malandro, desconfiado, convencido, sorridente, sério/blefador...), combinando com o nome. É a que aparece com o avatar parado (menu, perfil, coleção, mesa).
   * Reações na partida: troca só olhos, sobrancelhas e boca por ~1,5 s e volta à cara padrão. No mínimo:
      * pediu truco (confiante);
      * recebeu truco (desconfiado);
      * ganhou a rodada (sorriso);
      * perdeu a rodada (careta);
      * ganhou a partida (comemorando);
      * perdeu a partida (bravo/triste);
      * correu (sem graça).
   * Vale para o jogador, para os bots e no online (todos veem a reação de todos). Se o jogador desligar as animações nos Ajustes, as reações não aparecem.
   * Nos exemplos, mostre 1 personagem com todas as reações lado a lado.
4. Pescoço mais curto e um pouco mais largo.
5. Formatos de rosto realmente diferentes entre si: redondo, oval, longo, quadrado e coração.
6. Sombra do pescoço proporcional ao tom de pele (no tom escuro ficou escura demais).
7. Cabelos provisórios: nada de "capacete". Faça 2–3 cabelos de vetor decentes só para os exemplos.
8. Atualize o molde (com as âncoras de contorno de cada formato de rosto) e os prompts da IA de imagem para o estilo novo: traço preto grosso, cores chapadas, sombra simples, expressivo.

Pare aqui e me mande: os 6 exemplos, a folha de reações e o molde.
PARTE B — Kit Fundador + barra de presentes + ajuste da Primeira Dama
Fazer depois que a migração das contas para o Firebase estiver concluída. A entrega usa as contas já migradas. Regras de sempre: sem narrar, relatório curto. Prints só na etapa de aprovação (item 7). Não commitar códigos de presente nem o zip.
0. Pedido 79 (Primeira Dama parte 2): encerrar
Não falta nenhuma categoria da Primeira Dama, então não há itens novos nem bilhete novo. Pode encerrar o pedido 79 (pétalas e mesa compartilhada já estão no ar na v1.30.0). Só a melhoria de animação do item 4 abaixo vale para ela.
1. Barra de presentes (vale para o jogo todo)

* Sempre que a conta tiver presente pendente (de qualquer origem: sistema, amigo, kit), aparece uma barra no menu, no mesmo lugar e estilo da faixa do evento: "🎁 Presente para resgatar".
* 1 presente: tocar na barra resgata direto, com revelação dos itens.
* 2 ou mais: a barra mostra a quantidade ("🎁 3 presentes") e tocar abre a lista. Cada presente é resgatado ali.
* Sem presentes, a barra não aparece. Integre os presentes que já existem hoje (ex.: presente de amigo) a essa barra, sem duplicar.

2. Kit Fundador: quem recebe e como

* Contas: souza, camara e nineiva. Presente automático, sem código e sem bilhete: aparece na barra de presentes ao abrir o jogo.
* souza recebe também o título "Desenvolvedor" (exclusivo dele, mesma raridade do Fundador).
* Entrega única por conta: não duplica em outro aparelho nem ao reinstalar.

3. Kit Fundador: itens e identidade

* Categoria/raridade própria "Fundador", abaixo só da Primeira Dama e acima do Mítico.
* Todas as categorias: avatar, moldura, nome, título "Fundador", verso, frente, naipes, mesa, kit, grito, placar, time e frases.
* Identidade visual: selo de fundação/beta. Verde-esmeralda e dourado, selo de cera "Fundador", marcas de "edição beta", estilo carta antiga de fundação do clube. Diferente do padrão, dos míticos e da Primeira Dama.
* Mesmas regras de exclusividade da Primeira Dama: para quem não tem, o Fundador não existe em coleção, loja, filtros, contadores ou conquistas. Os itens só aparecem para os outros na partida/sala em que um fundador está. No filtro de raridade, a opção "Fundador" só aparece para quem tem item Fundador.

4. Animações: três estruturas diferentes
Hoje todos os gritos de truco usam a mesma estrutura de animação e só trocam o desenho. Quero 3 estruturas diferentes:

* Padrão: a de hoje, para todos os itens normais (comum a mítico).
* Fundador: estrutura nova e própria (outra coreografia, timing e entrada), não só outro desenho.
* Primeira Dama: melhorar e dar uma estrutura própria, claramente a mais especial das três. Vale para o grito (truco/seis/nove/doze) e, quando fizer sentido, para manilha/Zap do kit.

5. Entrada animada e mesa compartilhada

* Entrada do Fundador: efeito próprio ao entrar na partida (ex.: selo de cera carimbando, brilho esmeralda), diferente das pétalas.
* Mesa compartilhada: se alguém da partida estiver com a mesa Fundador equipada, todos veem essa mesa durante a partida (mesma lógica da Primeira Dama).

6. Prioridade (Primeira Dama sempre ganha)

* Mesa: se houver mesa Primeira Dama e mesa Fundador na partida, todos veem a Primeira Dama.
* Entrada da partida: se houver Primeira Dama e Fundador, cai a chuva de pétalas. O efeito de entrada do Fundador não aparece por cima.
* Conta com os dois kits (nineiva): em qualquer disputa de efeito, vale o da Primeira Dama. Os itens Fundador dela continuam na coleção normalmente.
* Ordem geral: Primeira Dama > Fundador > Mítico > demais.

7. Aprovação (PARAR AQUI antes de publicar)
Me mande prints de:

* cada item Fundador (miniatura e aplicado);
* a barra de presentes com 1 e com 3 presentes, e a lista;
* a nova animação de truco do Fundador e a da Primeira Dama melhorada (3 quadros de cada).

Não publique antes de eu aprovar.
8. Testes
Só de: entrega única, barra de presentes (1 x vários), invisibilidade do Fundador para quem não tem, e prioridade Primeira Dama > Fundador (mesa e entrada).
Relatório final
Itens criados, regras de prioridade e versão publicada.