# 57 — Código único com todos os itens míticos

Pedido do usuário (na íntegra):

> Prioridade 1 crianum codigo que de todos os itens miticos so pode ser usado uma vez en todas as contas so uma pessoa pode usar em todas as contas do jogo. Só pode ser usado uma vez no jogo inteiro. E aí depois você continua o resto das mensagens que eu mandei e que já tinha pra fazer.

Como ficou: o código dá todos os itens Míticos (com os títulos). O app guarda só o hash.
No resgate, cria na nuvem a trava `claims/<hash>.json`, que só pode ser criada uma vez;
quem chegar depois recebe "já foi usado por outro jogador". Precisa estar logado na conta
e com internet.
