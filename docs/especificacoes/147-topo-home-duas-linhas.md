# Pedido 147 — topo da home em duas linhas (texto na íntegra)

Topo da home:
1. Nome: hoje quebra no meio da palavra ("Sou/za") e fica minúsculo. Regra: o nome nunca quebra no meio de uma palavra e nunca fica minúsculo; reticências só no fim e só se for muito longo.
2. Novo layout em duas linhas (sobra espaço na tela):
- Linha 1: avatar + nome grandes à esquerda, engrenagem à direita.
- Linha 2: foguinho, baú, presente e moedas (com o +100), distribuídos na largura.
Os botões Missões/Loja/Coleção/Amigos continuam como estão (navegação separada do status).
3. Espaço acima da barra: hoje sobra um vão grande. Usar a área segura do iPhone (env(safe-area-inset-top)) e colocar a barra logo abaixo dela, com folga pequena (~8 px), sem espaço extra somado, para nada ficar embaixo do recorte da câmera (notch/Dynamic Island). Conferir com a tela de diagnóstico no meu iPhone qual é o "safe top" real. Aplicar o mesmo nas outras telas.
Mande print com "Souza" e com um nome longo (ex.: "Jvsouza Carvalho"), em 360 px e 390 px, antes de publicar.
