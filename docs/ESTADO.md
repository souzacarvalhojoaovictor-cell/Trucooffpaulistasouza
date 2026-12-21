# Estado do projeto

Versão no ar: **v1.33.0** (main). Site: GitHub Pages do repositório.

## Prioridades (errata do usuário, nesta ordem)
1. ~~Publicar itens 1–5 do pedido 84~~ (feito na v1.33.0).
2. **Fundador:** Fase 2 (pedido 83: 4 gritos por kit truco/seis/nove/doze, zap e manilha novos) + polimento
   do pedido 86 (bugs da prévia de grito, time, placar, verso, kit de manilha, contador da Coleção; moldura,
   nome, verso, mesa e naipes mais ricos). Prints numerados na mesa. **Não publicar antes de aprovar.**
   Conflitos entre o planejado e o pedido 86: listar no início do relatório, com as duas opções.
3. **Primeira Dama:** Fase 2.5 (pedido 83): todos os itens no nível da mesa "Jantar à Luz de Velas";
   prints (miniatura + aplicado; animados em 3–5 quadros). Parar para aprovação.
4. **PC e tablet:** retomar o item 6 do pedido 84 (ramo `pedido-84-tela-larga`, não publicado; prints de
   notebook 1366×768, PC 1920×1080 e tablet deitado).
5. **Avatares:** Fase 3 (pedido 82 Parte B, ramo `pedido-81`): conversão dos 88 avatares em
   personagem + itens, folhas de reações, cabelos novos. Parar para aprovação.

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
