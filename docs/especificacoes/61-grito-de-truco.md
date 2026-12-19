# 61 — Nova categoria: GRITO DE TRUCO

Pedido do usuário (na íntegra, com o esclarecimento enviado depois):

> NOVA CATEGORIA: GRITO DE TRUCO
>
> - Muda a animação do TRUCO / SEIS / NOVE / DOZE de quem pede.
> - Na mesa, a animação mostrada é sempre a do jogador que pediu
>   (eu, amigo no online ou bot). Bots usam gritos conforme o lobby
>   (mais raros nas apostas altas), como os outros cosméticos.
> - Todo jogador começa com "Truco Clássico" (o atual), comum, já
>   equipado e o único no inventário dessa categoria.
>
> O QUE CADA RARIDADE MUDA (cada nível soma ao anterior):
> - COMUM: o padrão atual.
> - INCOMUM: só a fonte e as cores do texto (ex.: letreiro de
>   boteco, neon, madeira entalhada).
> - RARO: fonte + efeito temático leve (faíscas, fumaça, confete) e
>   um som próprio.
> - ÉPICO: animação própria completa nos 4 níveis (truco, seis, nove,
>   doze), escalando como hoje.
> - LENDÁRIO: tudo do épico + cena de tela cheia no DOZE, partículas
>   e efeito na mesa.
> - MÍTICO: a melhor animação do jogo nessa categoria. Só pela
>   Jornada/conquistas, nunca na loja.
>
> EXEMPLOS PARA O CATÁLOGO (~15 itens):
> - Incomum: "Letreiro de Boteco", "Neon da Madrugada", "Giz de
>   Bilhar".
> - Raro: "Faísca", "Fumaça de Bar", "Confete de Quermesse".
> - Épico: "Tempestade", "Fichas Voando", "Arena".
> - Lendário: "Vulcão", "Trovão Viking" (coleção Viking), "Golpe
>   Ninja" (coleção Ninja), "Uivo da Lua" (coleção Lobisomem).
> - Mítico: "Grito do Rei". Conquista mítica nova "Rei do Doze":
>   ganhar 50 mãos valendo 12 (offline e online).
> - Incluir um grito em cada coleção temática que ainda não tiver
>   (Pirata, Cassino Real, Natal).
>
> REGRAS:
> - Mesma raridade, preço e prévia das outras categorias (a prévia
>   toca a sequência truco → seis → nove → doze).
> - Entra no inventário, nos filtros, na loja diária/semanal e nos
>   baús (menos o mítico).
> - Segurança: no máximo 3 flashes por segundo; com "Efeitos visuais
>   reduzidos", versão curta e estática.
> - Animações leves e fluidas (transform/opacity), sem travar.
>
> TESTE (regra do CLAUDE.md): sem prints, só os testes da categoria.

Esclarecimento:

> 1. GRITO DE TRUCO (esclarecimento da categoria):
> - Cada pedido (truco, seis, nove, doze) usa a animação do item
>   equipado por QUEM FEZ aquele pedido. Ex.: bot sem item pede
>   truco (padrão) → eu peço seis (meu item) → bot pede nove (padrão).
> - No 2x2/3x3, vale o item do jogador que efetivamente pediu/aumentou
>   (ex.: meu parceiro bot pediu seis → item dele).
> - Cada item tem 4 animações DIFERENTES (truco, seis, nove, doze),
>   todas no mesmo tema e escalando em intensidade (ex.: Ninja: as 4
>   no estilo ninja, cada uma com cena própria).
> - O "Truco Clássico" (padrão) continua exatamente como é hoje.
