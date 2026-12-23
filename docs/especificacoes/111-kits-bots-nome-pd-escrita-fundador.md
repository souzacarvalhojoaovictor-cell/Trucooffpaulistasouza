# Pedido 111 — kits dos bots, nome da PD na plaquinha, escrita do nome do Fundador (texto na íntegra)

(com 2 prints da partida online: plaquinha da PD vazia e depois "ni ne" em rosa)

1. Kits dos bots: tirar a regra/opção de esconder kits dos bots (foi ela que apagou a manilha da jogadora remota). Bots devem usar itens também, escalando com a dificuldade e a jornada: bots fáceis com itens comuns, Apostado/Mestre e bots de eventos com itens raros/épicos/lendários/míticos. NUNCA itens exclusivos (Fundador, Primeira Dama). E garantir que jogador remoto nunca seja tratado como bot no visual.

2. Nome da Primeira Dama: nos prints o nome estava ROSA, então era o nome da PD, não o Tinta de Ata. O bug continua: começava com "ni ne" já escrito, o resto aparecia depois e a plaquinha ficava ~3 s vazia. Investigar o item de nome da PD (fonte cursiva carregando tarde, máscara/brilho cortando o texto, etc.).

3. Nome do Fundador (Tinta de Ata): agora quero animação de escrita, mas seguindo o caminho da letra, como alguém escrevendo, da esquerda para a direita, letra por letra. NÃO é scanner/impressora (revelar em faixa vertical ou de cima para baixo). Como o nome varia, converter as letras da fonte em contorno (ex.: opentype.js) e animar o traço do contorno letra por letra, com o preenchimento aparecendo logo atrás; o sublinhado floreado se desenha no fim. Roda quando a plaquinha aparece e depois fica inteiro. Nunca pode ficar vazio nem começar pela metade.

Mande folha/quadros do item 3 antes de publicar. Itens 1 e 2 são correção: pode publicar.

---
Mensagem seguinte (mesmo pedido):

4. Bug: no app da tela de início (iPhone) a sessão "expira" toda hora e tenho que entrar de novo. Suspeita principal: o iOS fecha o PWA em segundo plano, o jogo abre do zero e verifica o login antes do Firebase restaurar a sessão salva (currentUser ainda nulo), mandando para o login. Corrigir:
- Esperar o primeiro onAuthStateChanged (ou authStateReady) antes de decidir se está logado; mostrar carregando nesse meio-tempo.
- Persistência do Firebase Auth local (IndexedDB), não session/none.
- Conferir se não existe controle de sessão próprio com prazo curto e se a atualização de versão (service worker) não limpa o login.
O login deve ficar salvo até tocar em "Sair". Correção: pode publicar.
