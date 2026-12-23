# Pedido 142 — faixa escura no pé da tela no iPhone (texto na íntegra)

Bug da faixa escura no pé da tela (app da tela de início no iPhone) continua, mesmo depois da correção. Não é limitação: no modo tela de início não existe barra do Safari. O jogo está calculando a altura como se a barra existisse e a sobra mostra o fundo da página.
Para achar a causa: pinte temporariamente o fundo do html de vermelho e o do body de azul num build de teste e me diga qual cor aparece na faixa. Depois corrija na origem. Pontos a checar: meta viewport com viewport-fit=cover; apple-mobile-web-app-status-bar-style; alturas com 100vh ou window.innerHeight guardado uma vez (trocar por 100dvh/100lvh e recalcular no resize/orientação); o fundo com textura tem que estar no html/body, cobrindo inclusive a área segura de baixo (env(safe-area-inset-bottom)).
Me mande print tirado do app da tela de início, não do navegador. Correção: pode publicar.
