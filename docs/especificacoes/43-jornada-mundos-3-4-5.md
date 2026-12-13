# 43 — Jornada completa: Mundos 3, 4 e 5 (fases 41–100) — pedido do usuário, na íntegra

JORNADA COMPLETA: MUNDOS 3, 4 E 5 (FASES 41–100)

Implemente um mundo por vez (3, depois 4, depois 5), publicando e
mandando prints ao fim de cada um. Fases continuam sendo dados
(levels.json) + modificadores. A IA (parceiros e adversários) precisa
entender TODOS os modificadores, com testes para cada um.

=== MODIFICADORES NOVOS ===
- VIRA_ESCONDIDA: a vira fica virada para baixo até o fim da 1ª
  rodada; ninguém sabe a manilha ao jogar a 1ª carta. A rodada é
  decidida depois de revelar a vira.
- PRIMEIRA_SURPRESA: na 1ª rodada todos escolhem a carta virada e as
  cartas são reveladas juntas no fim da rodada (ordem de jogada não
  dá informação).
- MINHA_CARTA_ABERTA: uma carta do jogador humano fica virada para
  cima, visível para todos (desvantagem).
- SEM_CORRER: ninguém pode correr de truco/seis/nove/doze (só
  aceitar ou aumentar). Não afeta a mão de 11.
- VIRA_GIRATORIA: no início de cada rodada sai uma vira nova do
  monte e a manilha muda; cartas já jogadas valem pela vira da
  rodada em que foram jogadas.
- TRUCO_UNICO: só um pedido por mão (truco), sem seis/nove/doze.
- MUNDO_INVERTIDO: a ordem das cartas comuns se inverte
  (3 < 2 < A < K < J < Q < 7 < 6 < 5 < 4). A manilha continua sendo
  a seguinte à vira na ordem NORMAL e fica acima de tudo.
- TEMPO_RELAMPAGO: 5 s por jogada.
- MELHOR_DE_3: a fase só é vencida ganhando 2 de 3 partidas de 6
  pontos. Placar da série visível no topo.
Ícone e explicação curta de cada um na ficha da fase e no topo da
mesa.

=== MUNDO 3 · CASSINO CLANDESTINO (fases 41–60, bots Difícil) ===
Cenário: porão escuro, luz vermelha, roleta e fumaça.
41 2x2 normal · 42 1x1 VIRA_ESCONDIDA · 43 3x3 normal ·
44 2x2 SEM_CORRER · 45 1x1 DUAS_VIRAS + MAO_DE_4 ·
46 2x2 MINHA_CARTA_ABERTA · 47 3x3 TEMPO_CURTO + PARCEIRO_MUDO ·
48 1x1 PRIMEIRA_SURPRESA · 49 2x2 COMECA_PERDENDO (3x9) ·
50 CHEFÃO "Madame Roleta": 2x2 VIRA_ESCONDIDA + TRUCO_DOBRADO
   → prêmio: mesa "Porão Secreto" ·
51 1x1 SEM_MANILHA + SEM_CORRER · 52 3x3 CARTA_ABERTA ·
53 2x2 BARALHO_LIMPO + VIRA_ESCONDIDA ·
54 1x1 PARTIDA_CURTA (6) + TRUCO_DOBRADO ·
55 2x2 TODOS_SAO_ZAP + DUAS_VIRAS · 56 3x3 MAO_DE_4 ·
57 1x1 MINHA_CARTA_ABERTA + TEMPO_CURTO ·
58 2x2 PRIMEIRA_SURPRESA + PARCEIRO_MUDO ·
59 3x3 COMECA_PERDENDO (0x8) ·
60 CHEFÃO DO MUNDO "O Coringa Mascarado": 2x2 MELHOR_DE_3 com
   VIRA_ESCONDIDA + SEM_CORRER, chefão e parceiro no Mestre
   → prêmio: kit de manilha "Fichas Marcadas" + baú Épico.

=== MUNDO 4 · GRANDE SALÃO (fases 61–80, bots Mestre) ===
Cenário: salão de gala, lustres de cristal, mármore e ouro.
61 2x2 normal · 62 1x1 VIRA_GIRATORIA · 63 3x3 normal ·
64 2x2 TRUCO_UNICO · 65 1x1 MUNDO_INVERTIDO ·
66 2x2 DUAS_VIRAS + CARTA_ABERTA · 67 3x3 VIRA_ESCONDIDA + TEMPO_CURTO ·
68 1x1 MAO_DE_4 + SEM_CORRER · 69 2x2 COMECA_PERDENDO (2x10) ·
70 CHEFÃO "Comendador Valente": 2x2 VIRA_GIRATORIA + TRUCO_DOBRADO
   → prêmio: avatar "Banqueiro" ·
71 1x1 TEMPO_RELAMPAGO · 72 3x3 MUNDO_INVERTIDO ·
73 2x2 PRIMEIRA_SURPRESA + DUAS_VIRAS ·
74 1x1 BARALHO_LIMPO + MUNDO_INVERTIDO · 75 2x2 MAO_DE_FERRO_SEMPRE ·
76 3x3 TRUCO_UNICO + PARCEIRO_MUDO ·
77 1x1 MINHA_CARTA_ABERTA + VIRA_GIRATORIA ·
78 2x2 SEM_MANILHA + MAO_DE_4 · 79 3x3 TODOS_SAO_ZAP + TEMPO_CURTO ·
80 CHEFÃO DO MUNDO "A Banqueira": 2x2 MELHOR_DE_3 com
   MUNDO_INVERTIDO + VIRA_ESCONDIDA
   → prêmio: verso animado "Cofre de Ouro" + baú Lendário.

=== MUNDO 5 · MESA DOS LENDÁRIOS (fases 81–100, nível LENDA) ===
LENDA = Mestre sem nenhum erro proposital e com a leitura de jogo no
máximo (adversários e parceiros). Cenário: mesa flutuando num salão
dourado, com estátuas de lendas do truco.
81 2x2 VIRA_GIRATORIA + SEM_CORRER ·
82 1x1 MUNDO_INVERTIDO + TEMPO_RELAMPAGO ·
83 3x3 DUAS_VIRAS + MAO_DE_4 ·
84 2x2 VIRA_ESCONDIDA + PRIMEIRA_SURPRESA ·
85 1x1 MAO_DE_FERRO_SEMPRE + TRUCO_DOBRADO ·
86 3x3 CARTA_ABERTA + PARCEIRO_MUDO + TEMPO_CURTO ·
87 2x2 COMECA_PERDENDO (0x9) + TRUCO_UNICO ·
88 1x1 SEM_MANILHA + MINHA_CARTA_ABERTA ·
89 3x3 MUNDO_INVERTIDO + VIRA_GIRATORIA ·
90 CHEFÃO "O Mestre Sem Nome": 2x2 MELHOR_DE_3 com DUAS_VIRAS +
   VIRA_ESCONDIDA + SEM_CORRER → prêmio: moldura "Coroa da Mesa" ·
91 1x1 BARALHO_LIMPO + TODOS_SAO_ZAP + TEMPO_RELAMPAGO ·
92 2x2 MAO_DE_4 + MUNDO_INVERTIDO ·
93 3x3 COMECA_PERDENDO (4x10) + SEM_CORRER ·
94 1x1 VIRA_GIRATORIA + PRIMEIRA_SURPRESA ·
95 2x2 MAO_DE_FERRO_SEMPRE + DUAS_VIRAS ·
96 3x3 TRUCO_UNICO + MINHA_CARTA_ABERTA ·
97 1x1 VIRA_ESCONDIDA + MUNDO_INVERTIDO + TRUCO_DOBRADO ·
98 2x2 PARCEIRO_MUDO + VIRA_GIRATORIA + TEMPO_CURTO ·
99 3x3 SEM_MANILHA + MAO_DE_4 + SEM_CORRER ·
100 CHEFÃO FINAL "O Rei do Truco": 2x2 MELHOR_DE_3; cada partida da
   série sorteia 2 modificadores do Mundo 5 (mostrados antes de
   começar). Entrada épica (a mais caprichada do jogo).
   → prêmio: conjunto completo "Lenda do Truco" + baú Lendário.

=== ESTRELAS, BAÚS E PRÊMIOS ===
- Cada fase com 3 objetivos de estrela variados e coerentes com
  os modificadores (ex.: "vença sem perder nenhuma mão trucada",
  "vença a série por 2 a 0").
- Baús e moedas seguindo as regras já definidas (fase 5 de cada
  bloco, chefões, primeira vitória), melhorando a cada mundo.
- Marcos de estrelas até 300 (todas as estrelas das 100 fases):
  150 Épico · 180 Épico · 210 Lendário · 240 Lendário ·
  270 Lendário · 300 = moldura animada exclusiva "Estrela Suprema"
  (lendária) + baú Lendário.
- Portais entre mundos no mapa; cada mundo com cenário próprio.

=== FIM DA JORNADA ===
- Vencer a fase 100: cena final com créditos (lista dos chefões
  derrotados e estatísticas da Jornada) e o título "Lenda do Truco"
  como selo no perfil (visível para os amigos).
- Conquistas: derrotar cada chefão de mundo, completar cada mundo
  com 3 estrelas em todas as fases, vencer uma série MELHOR_DE_3 por
  2 a 0, "Jornada concluída", "300 estrelas".
- Missões semanais podem pedir estrelas/fases dos mundos novos.

=== IA E TESTES ===
- Os bots aplicam as regras de bom senso também com os modificadores
  novos (ex.: no MUNDO_INVERTIDO o 4 é a carta comum mais forte; na
  VIRA_GIRATORIA a força das cartas na mão muda a cada rodada; na
  VIRA_ESCONDIDA a 1ª carta é jogada sem saber a manilha).
- Testes automatizados para cada modificador novo e para a série
  MELHOR_DE_3 (placar, fim da série, prêmio só ao vencer a série).
- Conferir que as 100 fases abrem, terminam e dão o prêmio certo.
