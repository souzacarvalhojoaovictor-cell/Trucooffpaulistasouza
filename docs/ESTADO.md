# Estado do projeto

Versão no ar: **v1.37.1** (main). Site: GitHub Pages do repositório.

## Prioridades (pedidos 89–95, nesta ordem)
0. **Hotfix v1.37.1 (pedido 99):** mesa do Fundador em camadas — fundo/madeira/halo pintados 1× em canvas
   (`Bitmap` em fundadorSky.tsx), animação só transform/opacity; selo posicionado por `skyFit` (tableLayout.ts),
   sem nomes quando não cabem legíveis, some se não houver espaço (3x3 em celular). Lendários sem blur vivo.
   Observação: velas da Dama têm drop-shadow pequeno sob a chama (leve, mantido).
1. **Fundador, passo 3 — moldura (pedido 98):** 3B "Órbita da constelação" ESCOLHIDA; implementação final em
   FEITA no ramo `pedido-98-moldura` (sobre a v1.37.1; `src/ui/fundadorOrbit.tsx`, CSS "Órbita" em fundador.css; já
   sem filtro sob animação). Folha final enviada; publicar só após aprovação. Antes: combinar com a mesa "Noite da Fundação" (PUBLICADA na v1.37.0:
   `src/ui/fundadorSky.tsx`, CSS "pedido 97" em fundador.css; placar com cantos/brasão). 2 opções lado a lado num avatar
   de verdade (estático + 1 quadro de animação), sem publicar.
1. **Fundador — mesa em passos (pedido 95); resto pausado (pedido 94):** mesa, moldura, verso e nome ficam como na versão publicada. Recusados:
   3 conceitos (`fundador-mesa-conceitos`) e "quiet luxury/old money" (`fundador-mesa-oldmoney`). Próxima tentativa:
   - Direção "céu do clube": feltro de céu noturno azul-meia-noite; constelação no formato do selo do clube se
     desenhando estrela por estrela e acendendo; o ouro e o lacre do kit; animação clara e visível; NÃO copiar a
     Mesa dos Lendários.
   - Referências de que ele gosta: Primeira Dama, Mesa dos Lendários (Noite Estrelada), Convés do Galeão e Salão de
     Valhalla (todas com animação clara). O céu da moldura do Fundador foi aprovado.
   - Verso: conceito fraco; manter a assinatura se desenhando e tirar a borda branca grossa.
   - Nome: digitar é bom, mas o selo do fim parece emoji de balão e o texto fica chapado.
2. **Primeira Dama (Fase 2.5):** PUBLICADA na v1.35.0 (pedido 93 aprovado): kit inteiro em ouro rosé
   (`src/ui/damaArt.tsx`, `src/ui/dama25.css`; cores trocadas nas regiões da Dama em dama.css, fundador.css, v127.css,
   themeArt, ShoutSpecial, manilhaFx, cardArt, kitArt e no gerador do avatar `scripts/gen-assets.ts`). Regra: Dama em ouro rosé, Fundador em ouro.
3. **Revisão das mesas simples** (avaliação do pedido 94): ruins: Vulcão (não parece lava), Cassino Real, Salão Real,
   Clareira da Lua, Porão Secreto; simples mas ok: Dojo ao Luar, Mármore Carrara, Galeria das Lendas; Mesa de Natal:
   a faixa vermelha transparente ficou ruim, a neve é boa. Regra: toda mesa lendária ou acima tem animação clara e visível.
   Depois: revisão geral de naipes e frentes (muitos sem graça).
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
