# PEDIDO — Bugs e ajustes encontrados jogando (celular, notebook e PC)

**Quando fazer:** logo **depois de publicar a Fase 1 (Kit Fundador)** e antes da Fase 2. Se algum item for muito rápido (correção de 1–2 linhas), pode entrar junto na publicação da Fase 1.
Regras de sempre: sem narrar, relatório curto, sem prints (exceto os pedidos no fim). Testes só da lógica nova.

---

## 1. Bugs na partida
1. **Borda do bot da frente cortada:** a moldura do avatar do bot que fica em frente (em cima) aparece cortada. Às vezes embaixo, às vezes em cima ou num lado. Nenhuma moldura pode ser cortada por container/overflow, em nenhuma posição da mesa (1x1, 2x2, 3x3, celular e tela larga).
2. **Truco dobrado (regra da Jornada) com animação errada:** pedir truco mostrou a animação do **doze** escrita "6".
   - A **animação segue o pedido**: truco → animação de truco; seis → de seis; nove → de nove; doze → de doze.
   - O **valor** segue a regra da fase: no dobrado, truco vale 6, seis vale 12, nove vale 18 e doze vale 24. O placar e o "Vale X" mostram o valor dobrado, mas o grito e a animação continuam sendo "TRUCO!", "SEIS!" etc.
   - Confira todas as regras que mudam valor (dobrado e outras da Jornada/desafio) e todos os kits (padrão, míticos, Primeira Dama, Fundador).
3. **Sinais rápidos demais:** quando o bot faz vários sinais seguidos, só dá para ver o último. Cada sinal fica visível por um tempo mínimo (~1,5 s), em fila, um depois do outro. Mantenha um histórico curto dos sinais da mão (ex.: os ícones pequenos ficam ao lado do parceiro até a mão acabar).
4. **Bot pedindo seis:** jogando, nunca vi um bot pedir seis depois que eu trucava e jogava carta fraca. Pelo código (`wantsTruco`), o bot pode aumentar na vez dele, mas não sei se acontece na prática. Crie um teste com esse cenário:
   - nós fizemos a 1ª rodada;
   - na 2ª eu peço truco e jogo um 4;
   - eles ganham a 2ª.

   Confirme que:
   - com **vitória garantida** na 3ª, o bot sempre pede seis;
   - no Difícil para cima, às vezes ele pede seis de pressão quando tem chance boa.

   Se não acontecer, ajuste.

## 2. Placar da resenha (todos os modos, principalmente online)
- Hoje, se está 10 x 0 e a mão de doze é ganha, o placar para em 12. Nova regra: a **partida continua acabando ao chegar em 12** (regra oficial), mas o **placar final mostra a soma real**: 10 + 12 = **22 x 0**.
- Aparece no fim de partida e na imagem de compartilhar vitória, com um selo do tipo "Lavada!" quando passar de 12.
- Nova estatística no Perfil: **"Maior lavada"** (ex.: 22 x 0).
- Pontos do Ranqueado, moedas e apostas **não mudam**: continuam calculados como hoje.

## 3. Baús fora de Missões
Hoje os baús ficam numa aba de Missões, o que não é intuitivo ("ganhei um baú, onde ele tá?").
- Tirar a aba Baús de Missões.
- Colocar um **ícone de baú no topo**, ao lado das moedas, com o número de baús guardados. Sem baú, o ícone fica apagado. Tocar abre a **tela própria de Baús**.
- Quando ganhar um baú, um aviso curto: "Baú guardado. Toque no baú lá em cima para abrir."
- Ícone desenhado, sem emoji.

## 4. Bug na abertura de baú (item repetido)
Abrindo um baú com item repetido:
- não apareceu a animação do item chegando;
- ficou só uma bola branca brilhando e uma barra branca do lado;
- o texto da tela de trás ("Nenhum baú guardado...") aparece por trás da janela, que não é opaca.

Corrija:
- a revelação funciona igual para item novo e repetido, com a animação completa;
- a janela tem fundo opaco;
- o carimbo "REPETIDO" não cobre a miniatura inteira;
- a miniatura do item aparece no tamanho certo.

Confira também com o bug dos ids de SVG (mesmo do "buraco branco" das revelações).

## 5. Ranking
- O **ranking global tem que estar no Ranqueado**: na tela do Ranqueado, com abas **Global** (top 100 + a sua posição fixa) e **Amigos** (só amigos).
- Na tela Amigos, a aba de ranking pode continuar, mas o lugar principal é o Ranqueado.
- **Amigos → Global:** o rodapé está bugado. O texto "Jogue uma partida ranqueada para entrar no ranking (20 PR)" fica colado na esquerda, sem margem, numa faixa escura cortada. Arrume o layout e troque "PR" por algo claro ("pontos de ranking").

## 6. Notebook, PC e tablet (tela larga)
Revise **todas as telas** em tela larga. Hoje várias ficaram estranhas:
1. **Menu:**
   - nome e moedas aparecem **duplicados** (no topo e no cartão de perfil à direita);
   - a coluna do menu fica pequena;
   - o texto do Desafio do dia fica minúsculo e cortado.

   Um topo só, nada duplicado, textos legíveis e as duas colunas bem proporcionais à tela.
2. **Mesa (notebook):**
   - o selo com nome "Souza / Invicto" fica **por cima das cartas da mão**;
   - o fundo tem uma borda lateral sobrando.

   O nome do jogador não pode cobrir carta nenhuma, e o fundo preenche a tela.
3. **Missões, Conquistas, Coleção, Loja e outras listas:** hoje viram uma coluna estreita no meio com **bordas enormes** dos lados. Em tela larga, use mais largura: lista em **2 colunas** (ou grade), com largura máxima maior e o fundo do jogo preenchendo os lados.
4. **Tablet** em pé e deitado: mesma revisão.

**Prints (numerados, só estes):** menu, mesa, Missões/Conquistas e Coleção em **notebook (1366×768)** e **PC (1920×1080)**, e o menu e a mesa no **tablet deitado**.

---

## Relatório final (curto)
Uma linha por item, a versão publicada e o que não deu para fazer.
