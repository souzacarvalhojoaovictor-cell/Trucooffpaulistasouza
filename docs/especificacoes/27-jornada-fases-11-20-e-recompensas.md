# 27 — Jornada: fases 11–20 + recompensas exclusivas

Pedido do usuário (na íntegra):

JORNADA: FASES 11–20 + RECOMPENSAS EXCLUSIVAS

=== 1. ITENS EXCLUSIVOS DA JORNADA ===
- Criar itens cosméticos que SÓ se conseguem na Jornada: nunca
  aparecem na loja, nem no sorteio, nem no código de presente.
- No Inventário, aparecem bloqueados como os outros, mas com o selo
  "Exclusivo da Jornada · Fase X" e, no lugar de "Ver na loja", o
  botão "Ir para a fase" (abre o mapa na fase certa).
- Quanto mais longe na Jornada, melhor o prêmio. Os lendários mais
  cobiçados só no Mundo 5.
- Já cadastrar TODOS os prêmios da tabela abaixo (mesmo das fases
  que ainda não existem), para aparecerem bloqueados na coleção.

=== 2. TABELA DE PRÊMIOS ===
Mundo 1 · Boteco da Esquina (Fácil)
- Fase 10 (chefão Zé do Zap): moldura "Desbravador" (incomum)
- Fase 15: pacote de frases "Boteco Raiz" (incomum)
- Fase 20 (CHEFÃO DO MUNDO): AVATAR exclusivo "Dono do Boteco"
  (raro) + time "Turma do Boteco"
Mundo 2 · Clube do Truco (Médio)
- Fase 30: verso "Feltro do Clube" (raro)
- Fase 40 (chefão do mundo): moldura animada "Sócio do Clube"
  (épico) + efeito de nome dourado exclusivo
Mundo 3 · Cassino Clandestino (Difícil)
- Fase 50: mesa "Porão Secreto" (épico)
- Fase 60 (chefão do mundo): KIT DE MANILHA "Fichas Marcadas"
  (épico, animado)
Mundo 4 · Grande Salão (Mestre)
- Fase 70: avatar "Banqueiro" (épico)
- Fase 80 (chefão do mundo): verso animado "Cofre de Ouro"
  (lendário)
Mundo 5 · Mesa dos Lendários (Lenda)
- Fase 90: moldura "Coroa da Mesa" (lendário)
- Fase 100 (CHEFÃO FINAL): conjunto lendário completo "LENDA DO
  TRUCO" (avatar, moldura, efeito de nome, verso, frente, mesa,
  time e kit de manilha), com o bônus de conjunto completo.

Marcos de estrelas (baú no mapa ao atingir o total de estrelas):
- 15 estrelas: 200 moedas
- 30 estrelas: 400 moedas + item raro exclusivo (emblema de time
  "Estrela do Boteco")
- 45, 60, 75... estrelas: definir junto com cada novo mundo,
  sempre crescendo.

As fases comuns continuam dando moedas na primeira vitória e por
estrela nova.

=== 3. FASES 11 A 20 (Mundo 1, bots Fácil) ===
11. "Volta ao Boteco": 2x2, normal.
12. "Sem Medo": 1x1, normal. Estrela extra: não correr de nenhum
    truco.
13. "Trio Parada Dura": 3x3, normal.
14. "Contra o Relógio": 2x2, TEMPO_CURTO.
15. "Sem Manilha": 1x1, SEM_MANILHA.
16. "Placar Apertado": 2x2, COMECA_PERDENDO (4 x 8).
17. "Relâmpago": 1x1, PARTIDA_CURTA (6 pontos).
18. "Bico Calado": 3x3, PARCEIRO_MUDO.
19. "Truco em Dobro": 2x2, TRUCO_DOBRADO.
20. CHEFÃO DO MUNDO "Seu Valdir, o Dono do Boteco": 2x2,
    BARALHO_LIMPO + TRUCO_DOBRADO. O chefão e o parceiro dele jogam
    no nível Médio (um degrau acima do mundo). Entrada especial do
    chefão (apresentação com nome, avatar e uma provocação no chat).
Cada fase com 3 objetivos de estrela variados (vencer; vencer com
o adversário abaixo de X pontos; ganhar uma mão trucada; vencer
usando o Zap; não correr; etc.).

=== 4. MAPA ===
- Fim do Mundo 1 marcado com um portal/porta para o Mundo 2
  ("Clube do Truco"), mostrado bloqueado com "Em breve" até as
  fases 21+ existirem.
- Baús de estrelas visíveis no caminho, abertos ou fechados.
- Ao vencer um chefão de mundo: cena de vitória especial e
  apresentação do prêmio exclusivo (com opção "Equipar agora").

=== 5. MISSÕES E CONQUISTAS ===
- Conquistas: "Derrotou o Dono do Boteco", "Mundo 1 com todas as
  estrelas", "Colecionador da Jornada" (todos os exclusivos de um
  mundo).
- Missões semanais podem pedir estrelas ou fases da Jornada.

Lembrete: fases continuam sendo dados (levels.json) + modificadores;
nada de código específico por fase.
