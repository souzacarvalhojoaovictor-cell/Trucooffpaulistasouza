# 34 — Correções: resgates duplicando + baús + preço na loja

(prioridade junto com os bugs atuais)

=== 1. BUG GRAVE: RESGATES DUPLICANDO ===
Sintoma: resgato missões e abro baús; ao sair do menu e voltar, dá para resgatar/abrir tudo de novo. Já abri o mesmo baú 3 vezes e resgatei as mesmas missões ~5 vezes.

- Causa provável: o estado de "já resgatado/já aberto" não está sendo salvo na hora, ou a sincronização com a nuvem está sobrescrevendo com uma versão antiga do save. Investigar e corrigir na raiz.
- Regras para não acontecer nunca mais:
  - Cada recompensa (missão, conquista, baú, marco de estrelas, prêmio de fase, moedas diárias, código) tem um ID único. Ao resgatar, o ID entra numa lista de "já resgatados" e o save é gravado IMEDIATAMENTE, antes de mostrar a animação.
  - Resgatar é idempotente: se o ID já está na lista, não dá nada.
  - Na sincronização entre aparelhos/nuvem, as listas de "já resgatados" e "baús abertos" são UNIÃO dos dois lados (um resgate nunca é desfeito). Moedas de um resgate só contam uma vez, mesmo sincronizando de novo.
  - Revisar todas as outras fontes de moedas e itens procurando o mesmo problema.
- Testes automatizados: resgatar → sair → voltar → recarregar o app → sincronizar → nada pode ser resgatado de novo; o mesmo para baús; simular dois aparelhos sincronizando.
- Meu saldo e itens atuais: não remover o que já foi ganho com a duplicação.

=== 2. RESGATAR TUDO / ABRIR TODOS ===
- Botão "RESGATAR TUDO" em Missões (diárias, semanais e conquistas).
- Botão "ABRIR TODOS" em Baús: abre em sequência, com opção de pular a animação e um resumo de tudo o que saiu no final.

=== 3. BAÚS: ITEM REPETIDO ===
- Remover o novo sorteio. Se o item sorteado já for do jogador, converter DIRETO em moedas = 50% do preço do item na loja (ex.: item de 300 → +150 moedas).
- Na abertura, mostrar o item em P&B com o carimbo "REPETIDO" e o aviso "Repetido: +150 moedas".
- As moedas extras fixas do baú continuam valendo à parte.

=== 4. LOJA: PREÇO NO BOTÃO ===
- Botão de compra sem saldo: mostrar só o PREÇO (ex.: "Comprar · 3000"), sem o texto "Faltam X".
- Sem saldo suficiente, o botão fica desabilitado (mais apagado), mas o preço continua visível. Vale para loja, prévia do inventário e pacotes.
