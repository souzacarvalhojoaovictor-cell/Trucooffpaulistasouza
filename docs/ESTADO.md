# Estado do projeto

Versão no ar: **v1.34.0** (main). Site: GitHub Pages do repositório.

## Prioridades (pedidos 89/90, nesta ordem)
1. **Fundador:** mesa/moldura PAUSADAS (pedido 91). Recusados: 3 conceitos (`fundador-mesa-conceitos`) e o
   "old money" (`fundador-mesa-oldmoney`, não gastar mais). Direção futura: "céu do clube", conforme o pedido
   de feedback do Fundador.
2. **Primeira Dama (Fase 2.5):** 6 itens aprovados no ramo `fase25-dama` (`src/ui/damaArt.tsx`, `src/ui/dama25.css`).
   Pedido 92: rosa do placar de volta, inteira por cima das caixas; TESTE de ouro rosé no verso, placar e time
   (`ROSE_TEST` em damaArt.tsx + bloco "TESTE de ouro rosé" no fim de dama25.css). Folha `92-dama-ouro-rose.jpg`.
   Se aprovar: rosé no kit inteiro e publicar. Se não: `ROSE_TEST = false`, apagar o bloco, publicar só a rosa.
3. **Revisão das mesas simples:** listar mesas cujo centro é só degradê/brilho (ex.: Vulcão não parece lava) e propor
   melhoria para cada, começando por míticas e lendárias. Folha de contato antes de mexer.
4. **Avatares (Fase 3, ramo `pedido-81`):** retomar e parar na aprovação.
5. **PC/tablet:** item 6 do pedido 84 (ramo `pedido-84-tela-larga`).

## Decisões fixas
- Hierarquia: Primeira Dama > Fundador > Mítico (em tudo; se o Fundador sobe, a Dama sobe junto).
- Sem emoji na interface: ícones desenhados (SVG).
- Paleta Fundador: azul-meia-noite `#0a1024/#16204a`, ouro envelhecido `#d1aa55/#f0d98c/#7a5a1e`,
  lacre `#a3122c/#e0314d/#5a0614`. Selo de cera "FUNDADOR · MMXXVI" (coroa sobre cartas cruzadas).
- Invisibilidade: itens da Primeira Dama e do Fundador não aparecem (nem como número) para quem não tem.
- Título Desenvolvedor só para souza. Fundadores: souza, camara, nineiva.
- SVG: todo id com `useId()` (bug do "buraco branco" no iPhone).
- Janelas de presente/baú/revelação: sempre em portal no body (`OnTop`), fundo opaco.
- Truco dobrado: escada 1/6/12/18/24; animação e som seguem o degrau do pedido (`stepValue`).
- Placar: a partida acaba em 12, mas o fim mostra o placar real (`realScores`).

## Aprovado (não mexer)
Frentes do Fundador, frases, títulos Fundador/Desenvolvedor, animação do kit de manilha (só o brilho muda),
céu da moldura, doze do Fundador, entradas do Fundador e da Dama na partida.

## Ramos em aberto
- `pedido-84-tela-larga`: CSS de tela larga (`src/ui/wide.css`), não publicado.
- `pedido-81`: avatares modulares (WIP da Fase 3).
- `pedido-82`, `pedido-84`, `hotfix-presente`: já em main.
