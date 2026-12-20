# PEDIDO v1.29 — Menu limpo + correções visuais

Contexto: análise comparando o jogo com Clash Royale, Marvel Snap, Pokémon TCG Pocket, Balatro, Hearthstone e Royal Match. O objetivo é um jogo **clean**: um botão principal e pouca coisa disputando atenção. **Manter** a identidade Cassino Clássico, o JOGAR grande, a tela "Como quer jogar", a mesa e o mapa da Jornada. Não mexer no online/Firebase.

## Regras de execução
- Siga o CLAUDE.md: sem narrar, relatório final condensado, sem prints.
- Testes só onde mexer em lógica (dias seguidos, badges).
- Publique a versão com branch/tag de backup, como de costume.
- Não commite o zip do resumo nem os códigos de presente.

---

## 1. Menu principal
Hoje: cabeçalho com uma pílula escura enorme e vazia, logo, JOGAR, grade de 8 botões iguais e o card "Dias seguidos" embutido no fim (cortado, com rolagem interna). Novo layout, **cabendo inteiro numa tela de iPhone sem rolar**:

- **Topo (faixa fina):** avatar + nome (tocar abre o Perfil) · selo da sequência (ex.: "🔥 3", só depois de resgatar o dia) · moedas · **engrenagem** (abre Ajustes). Remover a pílula escura grande.
- **Caixa do cassino:** logo TRUCO (pode diminuir um pouco), **JOGAR** grande e, embaixo, **uma fileira de 4 botões**: **Missões · Loja · Coleção · Amigos**.
- **Faixa fina do evento:** aparece só durante evento, com nome + contagem regressiva (ex.: "Natal no Boteco · 10d"). Tocar abre o evento.
- **Para onde vão os botões que saem:**
  - **Estatísticas:** aba dentro do Perfil.
  - **Ajustes:** engrenagem no topo.
  - **Tutorial:** dentro dos Ajustes ("Como jogar") e continua oferecido no primeiro acesso.
  - **Perfil:** toque no avatar.
- **Inventário passa a se chamar "Coleção"** em todo o jogo (botão, título da tela, textos).
- Tela larga (≥900px): adaptar o mesmo conteúdo ao layout de duas colunas que já existe.

## 2. Dias seguidos → janela automática
- Tirar o card do menu. Vira uma **janela sobreposta (modal)** que abre sozinha **uma vez por dia**, na primeira abertura do dia, só se houver dia para resgatar.
- Cabe inteira na tela, **sem rolagem interna**, sem o painel quadrado atrás do card (moldura dupla).
- Botão **"Resgatar"** em uma linha só. "Depois" vira um X ou link de texto.
- Depois de resgatar: a janela fecha e fica só o selo "🔥 N" no topo do menu. Tocar no selo reabre a janela (só visualização).
- O Dia 7 mantém a cor da raridade do baú.

## 3. Badges (bolinhas)
- **Tirar a bolinha vermelha do JOGAR.**
- Regra: bolinha **só no lugar exato onde existe algo para resgatar ou responder** (Missões com prêmio, Coleção com item novo, Amigos com pedido/presente, faixa do evento com prêmio). Sem bolinha decorativa.

## 4. Evento / Trilha de Natal
- **Flocos de neve sempre atrás do conteúdo** e mais fracos. Nunca por cima de texto, número ou miniatura. Vale para qualquer partícula decorativa no jogo todo.
- Descrição da trilha: **fonte sans normal** (sem serifa e sem negrito), no máx. 2 linhas.
- **Próximo prêmio brilha** em dourado. Os já resgatados ficam esmaecidos com ✓.
- **Miniatura da "Mesa de Natal":** hoje aparece só um par de cartas. A miniatura de mesa precisa mostrar o **feltro/borda da mesa** com as cartas em cima (vale para todas as mesas, em todo o jogo).
- **Título "Ajudante do Noel":** a miniatura aparece como uma pílula escrita "…". Mostrar o título de verdade (auto-fit).
- O card da fase atual não pode chegar cortado. Se não couber, deixe um botão fixo "Jogar fase X" no rodapé.

## 5. Auto-fit: não quebrar palavra
O grito "Sino de Natal" quebrou "TRUC / O!". O auto-fit **nunca quebra no meio de uma palavra**: primeiro diminui a fonte, depois quebra só entre palavras. Revise todas as miniaturas de grito.

## 6. Animações da rodada por cima de tudo
Hoje o "ZAP" do parceiro apareceu **atrás do avatar** e não deu para ler. Toda animação curta de jogada fica **por cima** de avatares, cartas e placar (são ~1 s, não atrapalham): manilhas (Zap, Copas, Espadilha, Pica-fumo), "Nada", vira, sinais, grito de truco/seis/nove/doze, aceitar/correr, "foi ao baralho", Mão de 11/ferro, vitória de rodada. Confira todos os níveis de kit, inclusive **bot ou jogador sem nenhum kit** (caso em que o bug apareceu).

## 7. Loja e cores
- **COMPRADO:** tirar o carimbo vermelho diagonal. Item comprado fica **esmaecido com ✓ dourado**.
- **EQUIPADO:** trocar o selo verde por **✓ dourado** (o verde confunde com a raridade Incomum, o JOGAR e o feltro).
- **Ícones dos modos padronizados:** Jornada, Apostado, Ranqueado, Normal, Desafio e Evento todos no mesmo estilo (linha dourada, mesmo traço, igual aos ícones do menu).

---

## Relatório final (curto)
Uma linha por item, a versão publicada e o que não deu para fazer, com o motivo.
