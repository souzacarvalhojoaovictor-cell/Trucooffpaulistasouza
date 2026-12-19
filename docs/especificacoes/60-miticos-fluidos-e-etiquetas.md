# 60 — Animações míticas fluidas e etiquetas do inventário

Pedido do usuário (na íntegra):

> Inventário / itens míticos:
>
> 1. ANIMAÇÕES TRAVANDO: as animações dos míticos estão picotadas
>    (parecem ~10 fps). Devem ser fluidas (60 fps, e 120 fps em
>    iPhone com ProMotion quando possível).
>    - Animar só com transform e opacity (aceleradas pela GPU), com
>      requestAnimationFrame ou animação CSS; evitar animar blur,
>      box-shadow, filtros e tamanho/posição de layout a cada quadro.
>    - Na grade do inventário, rodar versão leve das animações e
>      pausar as que estão fora da tela; a animação completa roda na
>      prévia ao tocar no item e na mesa.
>    - Conferir as animações dos míticos também na mesa e na entrada
>      mítica.
>
> 2. ETIQUETAS DOS ITENS: tirar o texto "Seu".
>    - Item que eu não tenho: cinza/P&B com cadeado (como já é).
>    - Item que eu tenho: colorido, sem etiqueta.
>    - Item EQUIPADO: selo "Equipado" (destacado) no cartão.
>    - Vale para todas as abas do inventário, não só Míticos.
