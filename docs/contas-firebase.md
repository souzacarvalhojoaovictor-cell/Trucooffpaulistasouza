# Contas e saves no Firebase (pedido 80)

Desde a v1.31 as contas e os saves ficam no **Firebase** (projeto `trucoonline-b68a2`, o mesmo do
online, da amizade e do ranking). O repositório `truco-saves` e o token `SAVES_TOKEN` não são mais
usados: **não existe nenhum token nem senha dentro do site publicado** (a configuração web do Firebase
não é segredo; quem protege os dados são as regras do `database.rules.json`).

## Como funciona
- **Login:** usuário + senha. O aparelho deriva, com PBKDF2, uma senha técnica a partir da senha do
  jogo e entra no Firebase Auth com o e-mail técnico `usuario@jogadores.truco-paulista.app`.
  A senha de verdade nunca sai do aparelho.
- **Save:** `saves/<uid>` = `{ u: usuário, data: save em texto JSON, at }`. Só o próprio dono lê e grava.
- **Offline-first:** o jogo salva local; ao conectar junta local + nuvem (números somam o que mudou de
  cada lado; listas viram a união). Na primeira junção num aparelho nada se soma: fica o **maior** de
  cada número e a **união** das listas — progresso maior nunca é trocado por menor.
- **Perfil público:** `profiles/<uid>` (sem Primeira Dama), usado por amigos e ranking.
- **Desafio do dia:** `daily/<data>/<uid>` com a pontuação.
- **Travas globais de código:** `codeClaims/<hash>` — escreve uma vez só (as regras recusam sobrescrever).
- **Duelos:** `duels/<id>` + índice `duelBox/<usuário>/<id>`.
- **Presentes de amigos:** `giftBox/<destinatário>/<id>`.
- **Bilhetes sem código:** `notes/<uid>/<id>`, legíveis só pela própria conta. Quem escreve é só a conta
  `souza` (dono do jogo), e cada bilhete só pode ser criado, nunca reescrito.

## Migração das contas antigas (truco-saves)
- Backup completo do `truco-saves` feito antes de qualquer mudança (3 contas, 3 travas, 3 duelos,
  3 presentes) — guardado fora do repositório público.
- Cada conta antiga foi copiada para `legacy/<id>`, onde `id = SHA-256("truco-legado:" + usuário + ":" + hash PBKDF2 da senha antiga)`.
  O sal de cada conta fica em `legacySalt/<usuário>`. Só quem sabe a senha chega ao endereço.
- No primeiro login depois da atualização o jogo entra no Firebase (criando o login técnico se ainda
  não existir — e apagando-o se a senha antiga não conferir), lê o progresso antigo e junta com o do
  aparelho, ficando sempre com o mais completo. Depois disso o save vive em `saves/<uid>`.
- Aparelhos que estavam logados na versão antiga pedem login uma vez (o progresso local continua no aparelho e entra na junção).
- As travas dos códigos já usados (Primeira Dama, dono, todos os míticos) foram copiadas para `codeClaims`.
- A cópia foi feita por uma conta técnica de migração (`migracao@interno.truco-paulista.app`). As regras
  finais não citam mais essa conta, e ela deve ser apagada em Authentication → Usuários.
- **Limpeza automática:** assim que cada conta antiga entra e o save fica em `saves/<uid>`, o próprio jogo
  apaga o `legacy/<id>` e o `legacySalt/<usuário>` dela. Quando as 3 contas tiverem entrado, não sobra nada.
  Contas anônimas (salas do online) não conseguem ler esses nós.

## Regras
Sempre que `database.rules.json` mudar: Firebase Console → Realtime Database → Regras → apagar tudo,
colar o arquivo inteiro → Publicar.

## Estatísticas (pedido 169)
- `stats/seen/<uid>` (último acesso de conta), `stats/anon/<uid>` `{f,l}` (aparelho sem conta no online), `stats/matches/<id>` (fim de partida online).
- Só a conta `souza` lê `stats` (regra: `root.child('names/souza').val() === auth.uid`). Depois de mudar as regras, colar o `database.rules.json` no console.
