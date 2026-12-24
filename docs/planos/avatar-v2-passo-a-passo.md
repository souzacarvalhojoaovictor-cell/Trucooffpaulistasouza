# Avatar v2 — como ligar para uma conta (pedido 227)

O sistema novo já está no código, **desligado**. Sem a conta na lista, o jogo funciona exatamente como antes e nada roda no save.

## 1. Achar o uid da conta
1. Entre na conta pelo app (Perfil > Entrar).
2. Abra **Configurações** e desça até o fim: abaixo da versão aparece o botão discreto **Copiar meu ID**.
3. Toque nele e cole o ID na conversa (o ID não é senha; serve só para identificar a conta).

## 2. Marcar como conta de teste e pôr no interruptor
Arquivo `src/avatar/v2/flag.ts`:
- conta de teste: colocar o uid em `TEST_UIDS` (a conta de teste já entra no avatar novo sozinha);
- outra conta (ex.: a sua, para testar os exclusivos): colocar o uid em `AV2_UIDS`;
- `AV2_FOR_ALL` fica `false` até o backup diário estar rodando.
Depois: testes + build, publicar a versão.

## 3. Regras do Firebase (manual)
Ramo `pedido-227-regras`, arquivo `database.rules.json`: trocar todas as ocorrências de `UID_DA_CONTA_DE_TESTE`
pelo uid da conta de teste e colar no console (Realtime Database > Regras > Publicar).
O que muda: o campo `av2` do perfil e o visual das salas travam os exclusivos novos (Fundador: paletó e óculos;
Primeira Dama: tiara, blush e vestido) para quem não é dono; a conta de teste não grava perfil público, ranking,
desafio diário, pedidos de amizade, presentes nem estatísticas.

## 4. Resgatar o código de teste
Na conta de teste: Configurações > Resgatar código > digitar o código (enviado na conversa, não fica no repositório).
Vale uma vez só, só nessa conta, e entrega os avatares antigos da lista do pedido 227. Na próxima abertura eles
viram personagem + itens; o aviso "Mudanças" aparece uma vez.

## 5. Adicionar outro uid depois
Mesmo arquivo do passo 2: acrescentar o uid em `AV2_UIDS` (uma linha por conta, entre aspas, com vírgula), testes + build e publicar.

## Volta (rollback)
- Tirar o uid da lista: a conta volta a ver o avatar antigo na hora (o save antigo nunca foi mudado).
- `AV2_ROLLBACK = true`: além disso, apaga o `av2` dos saves na próxima abertura e devolve o avatar em uso guardado em `legacyAvatars`.
