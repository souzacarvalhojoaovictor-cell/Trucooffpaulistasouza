# Pedido 165 — letreiro da home treme no iPhone (texto na íntegra)

Bug: o letreiro de eventos da home "vibra/treme" enquanto rola da direita para a esquerda no iPhone (no print parece normal, é só em movimento). Começou depois da última mudança no topo. Deixar a rolagem fluida:
- Animar só com transform: translate3d (nada de left/margin nem passo de pixel via JS), velocidade constante, linear, com will-change: transform.
- Conferir se a home re-renderiza o letreiro com frequência (contador, relógio, estado do topo) e se isso reinicia ou dá tranco na animação; o letreiro não pode re-renderizar enquanto rola.
- Texto duplicado em sequência para o loop ser contínuo, sem salto ao recomeçar.
Correção: pode publicar.
