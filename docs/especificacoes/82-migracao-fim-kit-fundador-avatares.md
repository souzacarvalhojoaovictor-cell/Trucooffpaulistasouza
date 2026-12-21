# Pedido 82 — Fechar migração + Kit Fundador + Avatares (ajustes e conversão)

PEDIDO — Fechar migração + Kit Fundador + Avatares (ajustes e conversão)
Prioridade: Parte A (sistema) primeiro. A Parte B (avatares) vem depois, no ramo `pedido-81`, sem publicar. Regras de sempre: sem narrar, relatório curto, prints só nas etapas de aprovação. Não commitar códigos de presente nem o zip.
PARTE A — Sistema
A1. Concluir a migração

* As 3 contas (souza, camara, nineiva) entraram e estão logadas. As regras finais do `main` foram coladas no Firebase.
* Confira que o progresso antigo (`legacy` / `legacySalt`) sumiu do banco para as 3 contas. Se alguma conta ainda não migrou (ex.: aparelho em versão anterior à v1.31.1), me diga qual.
* Confirmado isso, me mande a lista final da limpeza manual (conta técnica, secrets/variables, revogar token, apagar truco-saves) e diga quando posso fazer.

A2. Kit Fundador, barra de presentes e animações
O pedido 79 (Primeira Dama parte 2) já está encerrado: não há itens novos nem bilhete para ela.
A2.1 Barra de presentes (vale para o jogo todo)

* Sempre que a conta tiver presente pendente (de qualquer origem: sistema, amigo, kit), aparece uma barra no menu, no mesmo lugar e estilo da faixa do evento: "🎁 Presente para resgatar".
* 1 presente: tocar na barra resgata direto, com revelação dos itens.
* 2 ou mais: a barra mostra a quantidade ("🎁 3 presentes") e tocar abre a lista. Cada presente é resgatado ali.
* Sem presentes, a barra não aparece. Integre os presentes que já existem hoje (ex.: presente de amigo) a essa barra, sem duplicar.

A2.2 Kit Fundador: quem recebe e como

* Contas: souza, camara e nineiva. Presente automático, sem código e sem bilhete: aparece na barra de presentes ao abrir o jogo.
* souza recebe também o título "Desenvolvedor" (exclusivo dele, mesma raridade do Fundador).
* Entrega única por conta: não duplica em outro aparelho nem ao reinstalar.

A2.3 Kit Fundador: itens e identidade

* Categoria/raridade própria "Fundador", abaixo só da Primeira Dama e acima do Mítico.
* Todas as categorias: avatar, moldura, nome, título "Fundador", verso, frente, naipes, mesa, kit, grito, placar, time e frases.
* Identidade visual: selo de fundação/beta. Verde-esmeralda e dourado, selo de cera "Fundador", marcas de "edição beta", estilo carta antiga de fundação do clube. Diferente do padrão, dos míticos e da Primeira Dama.
* Mesmas regras de exclusividade da Primeira Dama: para quem não tem, o Fundador não existe em coleção, loja, filtros, contadores ou conquistas. Os itens só aparecem para os outros na partida/sala em que um fundador está. No filtro de raridade, a opção "Fundador" só aparece para quem tem item Fundador.

A2.4 Animações: três estruturas diferentes
Hoje todos os gritos de truco usam a mesma estrutura de animação e só trocam o desenho. Quero 3 estruturas diferentes:

* Padrão: a de hoje, para todos os itens normais (comum a mítico).
* Fundador: estrutura nova e própria (outra coreografia, timing e entrada), não só outro desenho.
* Primeira Dama: melhorar e dar uma estrutura própria, claramente a mais especial das três. Vale para o grito (truco/seis/nove/doze) e, quando fizer sentido, para manilha/Zap do kit.

A2.5 Entrada animada e mesa compartilhada

* Entrada do Fundador: efeito próprio ao entrar na partida (ex.: selo de cera carimbando, brilho esmeralda), diferente das pétalas.
* Mesa compartilhada: se alguém da partida estiver com a mesa Fundador equipada, todos veem essa mesa durante a partida (mesma lógica da Primeira Dama).

A2.6 Prioridade (Primeira Dama sempre ganha)

* Mesa: se houver mesa Primeira Dama e mesa Fundador na partida, todos veem a Primeira Dama.
* Entrada da partida: se houver Primeira Dama e Fundador, cai a chuva de pétalas. O efeito de entrada do Fundador não aparece por cima.
* Conta com os dois kits (nineiva): em qualquer disputa de efeito, vale o da Primeira Dama. Os itens Fundador dela continuam na coleção normalmente.
* Ordem geral: Primeira Dama > Fundador > Mítico > demais.

A2.7 Aprovação (PARAR AQUI antes de publicar)
Me mande prints de:

* cada item Fundador (miniatura e aplicado);
* a barra de presentes com 1 e com 3 presentes, e a lista;
* a nova animação de truco do Fundador e a da Primeira Dama melhorada (3 quadros de cada).

Não publique antes de eu aprovar.
A2.8 Testes
Só de: entrega única, barra de presentes (1 x vários), invisibilidade do Fundador para quem não tem, e prioridade Primeira Dama > Fundador (mesa e entrada).
PARTE B — Avatares (ramo pedido-81, sem publicar)
B1. Ajustes do que você mostrou

1. Barba:
   * A boca tem que ser legível com qualquer barba: abra a área da boca (lábios em cor de pele/lábio, bigode por cima e queixo de barba embaixo). Sorriso, careta e boca aberta precisam aparecer.
   * A barba cheia não sobe até perto dos olhos (hoje parece máscara). O topo dela fica abaixo da linha das bochechas, deixando pele visível.
   * Barba curta (Tonhão): sólida, com textura de traço curto, sem o marrom semitransparente. Mesmo estilo da barba cheia.
2. Cabelo comprido/ondulado (Dona Cida, Madame Lu):
   * Sem o "V" pontudo na testa e sem laterais em zigue-zague tampando a bochecha.
   * Contorno mais suave, emoldurando o rosto, com as bochechas visíveis.
3. Olhos claros (verde/azul): só a íris é colorida; a parte branca continua branca.
4. Cabelos novos (vetor, para o banco):
   * franja reta "chanel" (franjinha retinha na testa, cabelo na altura do queixo);
   * espetado estilo anime/desenho (pontas para cima);
   * uma variação feminina e uma masculina do cacheado/crespo, para Bia e Tonhão não ficarem com o mesmo cabelo.
   * Me diga quantos cabelos existem no banco no total, separados em masculino, unissex e feminino.
5. Reações:
   * Gere a folha também no tamanho real em que o avatar aparece na mesa.
   * Exagere as diferenças:
      * "pediu truco" e "ganhou rodada" hoje são quase iguais;
      * "recebeu truco" deve ter olhos semicerrados e uma sobrancelha levantada (hoje parece piscadinha com susto);
      * "perdeu partida (bravo)" precisa de sobrancelha franzida forte;
      * a "careta" não pode ter dentes em grade.
   * A gota de suor do "correu" aparece por cima, nunca cortada atrás do cabelo.
   * Teste com símbolos: gere uma segunda versão da folha com um símbolo pequeno junto da reação, estilo mangá, fora do rosto: 🔥 pediu truco, ❓ recebeu truco, ✨ ganhou, 💢 bravo, 💧 correu. Eu escolho entre com e sem símbolo.
   * Faça as folhas com o Juca (barbudo) e com a Bia.

B2. Converter os avatares atuais para o sistema novo

* Cada avatar atual vira um personagem do sistema novo no mesmo estilo e com a mesma ideia (nome, cara, cabelo, cor). Não precisa ser idêntico, é uma adaptação para a base nova.
* Roupas e acessórios que hoje fazem parte de um avatar (ex.: gorro e roupa de Papai Noel, coroa, tiara, chapéu) viram itens separados (roupa, chapéu/cabeça, óculos, maquiagem):
   * Quem já tem o avatar recebe o personagem e os itens de roupa/acessório dele na coleção.
   * Onde o avatar era recompensa (fase da Jornada, trilha de evento, baú, loja, conquista), a recompensa passa a ser o personagem e esses itens, no mesmo lugar.
   * A raridade fica nos itens de roupa/acessório, conforme combinado: personagem não tem raridade. Mantenha a raridade original do avatar nos itens que saírem dele.
* Primeira Dama: refazer no sistema novo mantendo a mesma base (cabelo preto ondulado, olhos castanhos, vestido vinho com dourado, tiara, maquiagem) e todas as regras de exclusividade e invisibilidade. A tiara, o vestido e a maquiagem viram itens Primeira Dama.
* Fundador: o avatar Fundador também nasce no sistema novo.
* Ninguém pode perder item com a conversão: faça uma tabela "avatar antigo → personagem + itens" e me mande junto com os prints.

B3. Aprovação (PARAR AQUI)
Me mande:

* os 6 exemplos refeitos;
* as folhas de reações (Juca e Bia, tamanho grande e tamanho real, com e sem símbolos);
* os cabelos novos;
* a tabela de conversão;
* 4 avatares atuais convertidos, incluindo a Primeira Dama, com antes e depois.

Nada publicado até eu aprovar.
Relatório final (curto)

* A1: status da migração e da limpeza.
* A2: Fundador e barra de presentes (aprovação/publicação).
* B: o que está pronto para aprovar.