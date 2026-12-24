# Pedido 99 — URGENTE: hotfix da mesa Noite da Fundação (v1.37.0)

URGENTE — mesa Noite da Fundação (v1.37.0):

1. DESEMPENHO: no iPhone o jogo cai para 5–10 fps com essa mesa (inclusive na Jornada). Causa provável (fundadorSky.tsx): feGaussianBlur grande (nebulosa stdDeviation 28, glow, grain) em SVG do tamanho da mesa, debaixo de elementos animados (260 estrelas, linhas se traçando, halos com filtro). Cada quadro força o Safari a recalcular os filtros.
   Corrija sem perder o visual:
   - Pinte as camadas estáticas (nebulosa, granulado, campo de estrelas fixo) UMA vez num canvas/imagem (bitmap em cache) e use como fundo; nada de filtro SVG vivo.
   - Animações só com transform e opacity, em poucos elementos (no máx. ~20 estrelas piscando); brilho das linhas/halo com imagem pré-desfocada, não filtro animado.
   - Isole a camada animada (will-change/contain) para não repintar a mesa inteira; mesma revisão na borda (filtros in/grH).
   - Confira também as mesas da Primeira Dama e as míticas: se tiverem o mesmo padrão (filtro pesado sob animação), corrija igual.
   - Meta: rodar liso no iPhone (sem travar), com "efeitos reduzidos" parando a animação.
2. CONSTELAÇÃO TAMPADA: no 2x2, o selo e os nomes ficam embaixo dos jogadores: "Presidente" atrás do nome do parceiro de cima, a ponta da coroa sob as cartas dele, e as cartas do selo sob as cartas jogadas. Reposicione/escale o selo para a área livre da mesa em cada modo (1x1, 2x2, 3x3), sem passar por baixo de avatar, nome, cartas na mão ou cartas jogadas. Se não houver espaço, os nomes "Presidente/Madrinha/Sócio" ficam menores ou somem naquele modo, mas nunca escondidos atrás de algo.
Publique como hotfix e me diga a versão. Depois, passo 3 (moldura).
