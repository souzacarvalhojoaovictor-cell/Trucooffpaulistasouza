NOVO MODO: JORNADA (fases estilo Candy Crush)

=== ESTRUTURA ===
- 100 fases no total, divididas em mundos de 20:
  Mundo 1 (1–20) bots Fácil · Mundo 2 (21–40) Médio ·
  Mundo 3 (41–60) Difícil · Mundo 4 (61–80) Mestre ·
  Mundo 5 (81–100) Lenda (Mestre com regras mais duras).
- Ritmo: fases normais; a cada 5ª fase uma regra diferente leve;
  a cada 10ª fase uma "fase louca" com um bot CHEFÃO (nome, avatar e
  moldura exclusivos).
- AGORA implementar só as fases 1 a 10. As próximas serão
  adicionadas depois, aos poucos.

=== TECNOLOGIA (importante) ===
- Cada fase é um registro de DADOS (ex.: levels.json), não código:
  modo (1x1/2x2/3x3), dificuldade, pontos para vencer, placar
  inicial, lista de modificadores de regra, objetivos das estrelas,
  recompensa e se tem chefão.
- O motor de regras recebe esses modificadores como configuração.
  Adicionar fases novas no futuro deve exigir só editar o arquivo
  de fases.
- Testes automatizados para cada modificador.

=== MODIFICADORES (biblioteca inicial) ===
- BARALHO_LIMPO: só Q, J, K, A, 2 e 3 (sem 4, 5, 6, 7).
- SEM_MANILHA: não há vira nem manilhas; valem só as cartas comuns.
- TODOS_SAO_ZAP: as 4 manilhas têm a mesma força máxima e empatam
  entre si.
- MANILHA_FIXA: manilha definida pela fase (ex.: sempre 4).
- COMECA_PERDENDO: placar inicial definido (ex.: 0 x 6).
- PARTIDA_CURTA: vence quem fizer N pontos (ex.: 6).
- PARCEIRO_MUDO: sem sinais na fase.
- SEM_TRUCO: ninguém pode pedir truco.
- TRUCO_DOBRADO: truco vale 6, seis vale 12 (vence quem chegar a
  12; a mão vale no máximo 12).
- MAO_DE_FERRO_SEMPRE: todas as mãos às cegas.
- TEMPO_CURTO: 8 s por jogada.
Os modificadores aparecem como selos/ícones na tela da fase e no
topo da mesa durante a partida.

=== FASES 1 A 10 (Mundo 1, bots Fácil) ===
1. "Primeira Mesa": 1x1, regras normais, até 12.
2. "Pegando o Jeito": 1x1, normal, até 12.
3. "Chegou o Parceiro": 2x2, normal (apresenta sinais).
4. "Tabelinha": 2x2, normal.
5. "Baralho Limpo": 1x1, BARALHO_LIMPO.
6. "Hora do Truco": 2x2, normal.
7. "Virada": 1x1, COMECA_PERDENDO (0 x 6).
8. "Chegou a Turma": 3x3, normal (apresenta o trio).
9. "Sem Fala": 2x2, PARCEIRO_MUDO.
10. CHEFÃO "Zé do Zap": 2x2, TODOS_SAO_ZAP, contra o chefão
    (o chefão é o adversário mais forte do mundo, ainda nível Fácil).

=== ESTRELAS E RECOMPENSAS ===
- Cada fase tem 3 estrelas:
  1 estrela = vencer; 2ª e 3ª = objetivos da fase (ex.: "vença uma
  mão trucada", "vença com o adversário abaixo de 6 pontos",
  "não corra de nenhum truco").
- Primeira vitória na fase dá moedas (10–50, mais nas fases 5 e
  10). Repetir a fase só dá moedas por estrela nova conquistada.
- A cada 10 fases, um prêmio exclusivo que não sai na loja (fase
  10: moldura "Desbravador").
- Sem vidas nem espera: pode tentar quantas vezes quiser.
- Fases liberam em sequência (vencer a anterior libera a próxima).

=== TELA ===
- Botão "JORNADA" no menu, em destaque.
- Mapa vertical com caminho de fases (estilo Candy Crush), no
  visual Cassino Clássico: cada mundo com cenário próprio (Mundo 1:
  "Boteco da Esquina"). Fases como fichas no caminho, mostrando
  número, estrelas conquistadas e cadeado nas bloqueadas; fichas de
  chefão maiores.
- Ao tocar numa fase: ficha com nome, modo, dificuldade,
  modificadores (com explicação curta) e os 3 objetivos de estrela.
- Fim de fase: estrelas aparecendo uma a uma, moedas e botão
  "Próxima fase".
- Missões e conquistas podem usar a Jornada (ex.: "conquiste 5
  estrelas", "vença o primeiro chefão").
