# 30 — Bug grave de IA (bom senso) e animação própria do Zap em cada kit

Pedido do usuário, na íntegra:

BUG GRAVE DE IA (fase 8, Jornada, 3x3): o adversário jogou o ZAP;
meu parceiro bot tinha um 3 e um 4 e jogou o 3 (rodada já perdida,
nada vencia o Zap). Na rodada seguinte ficou só com o 4, quando o 3
teria vencido. Isso não pode acontecer em NENHUM nível.

1. REGRAS DE BOM SENSO OBRIGATÓRIAS (todos os níveis, inclusive
   Fácil, sem chance de erro):
   - Se nenhuma carta da mão vence a rodada (ou a carta mais forte
     na mesa é de um adversário e é imbatível, ex.: Zap), jogar a
     carta MAIS FRACA.
   - Se o parceiro já está vencendo a rodada com carta que os
     adversários restantes não conseguem bater, jogar a mais fraca.
   - Se for vencer, usar a MENOR carta que vence, não a maior.
   - Nunca gastar manilha ou 3 numa rodada já decidida.
   Implementar como uma camada que filtra as jogadas ANTES da
   decisão do nível; os erros propositais nunca podem violar essas
   regras.

2. ONDE O FÁCIL PODE ERRAR: só em decisões que exigem leitura
   (aceitar/pedir truco, quando segurar uma carta média, interpretar
   sinais, blefes). Erros plausíveis de iniciante, nunca absurdos.

3. TESTES AUTOMATIZADOS: cenários concretos para cada nível,
   rodados muitas vezes (ex.: 1000 sorteios):
   - Adversário jogou o Zap; bot tem 3 e 4 → sempre joga o 4.
   - Parceiro vencendo com manilha; bot tem A e 5 → joga o 5.
   - Bot precisa vencer contra um K; tem 2 e 3 → joga o 2.
   - Mesmo cenário do bug em 1x1, 2x2 e 3x3.
   Nenhum caso pode falhar uma vez sequer.

4. Revisar a IA inteira procurando outras jogadas "impossíveis"
   desse tipo e incluir nos testes.

BUG: kit de manilha NINJA. Ao jogar o ZAP, a animação foi a mesma
das outras manilhas do kit. O Zap precisa de animação própria,
claramente mais especial.

- Conferir TODOS os kits (temáticos e avulsos) e o baralho padrão:
  cada manilha comum (ouros, espadas, copas) tem sua animação, e o
  ZAP tem uma animação exclusiva, maior e mais longa, ligada ao tema.
  Exemplos:
  - Ninja: o Zap some numa nuvem de fumaça e reaparece no centro
    da mesa com shurikens cortando a tela e um corte de katana.
  - Viking: raio cai na carta + trovão + tremor.
  - Espacial: meteoro caindo na mesa.
  - Lobisomem: lua cheia surge atrás da carta + uivo + marcas de
    garra.
  - Cassino Real: chuva de fichas e diamantes + coroa.
  - Baralho padrão: brilho dourado forte + impacto na mesa.
- Teste automatizado verificando que, em cada kit, a animação do
  Zap é diferente da animação das outras manilhas.
- Mandar um print/GIF de cada Zap animado para eu conferir.
