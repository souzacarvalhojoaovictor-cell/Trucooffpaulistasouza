# Pedidos de amizade e ranking global (v1.28) — como ativar no Firebase

Sem estes passos o jogo funciona como antes (amigos adicionados na hora, sem aba Global).
Usa o MESMO projeto Firebase do online. Nada secreto vai para o código: a configuração
do Firebase (apiKey etc.) é pública por natureza; quem protege os dados são as regras.

## Passo a passo
1. **Firebase Console → seu projeto → Authentication → Método de login**: ative **E-mail/senha**
   (deixe o **Anônimo** ligado: é o do online). O jogo cria sozinho uma conta técnica
   `usuario@jogadores.truco-paulista.app` para cada jogador; a senha dela é derivada da senha
   do jogo no aparelho (a senha de verdade nunca é enviada).
2. **Authentication → Configurações → Domínios autorizados**: confira se
   `souzacarvalhojoaovictor-cell.github.io` está na lista.
3. **Realtime Database → Regras**: cole o conteúdo inteiro de `database.rules.json`
   (raiz do repositório) e clique em **Publicar**.
4. **GitHub → Settings → Secrets and variables → Actions → Variables** (se ainda não fez para o
   online): `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_DATABASE_URL`,
   `FIREBASE_PROJECT_ID`, `FIREBASE_APP_ID`.
5. **Actions → "Publicar no GitHub Pages" → Run workflow** (ou qualquer novo commit) para
   gerar o site com a configuração.
6. No jogo: quem entrar na conta já ativa sozinho; quem já estava logado confirma a senha uma
   vez na tela **Amigos** ("Ative pedidos de amizade e o ranking global").

## O que fica no banco
| Caminho | Quem escreve | Quem lê |
|---|---|---|
| `names/<usuário>` = uid | só o dono do e-mail técnico daquele usuário, uma vez | logados |
| `users/<uid>` = nome, desde | o próprio | logados |
| `profiles/<uid>` = resumo público (sem Primeira Dama) | o próprio | logados |
| `requests/<para>/<de>` | criado só por `<de>`; apagado por `<para>` (aceitar/recusar) ou `<de>` (cancelar) | só `<para>` |
| `outbox/<de>/<para>` | `<de>`; `<para>` só apaga | só `<de>` |
| `friends/<uid>/<amigo>` | lado próprio, ou o outro lado **só se existir o pedido** (aceite) | só o dono |
| `ranking/<temporada>/<uid>` | só o próprio, com variação de uma partida | logados (consulta top 100) |
| `rankHist/<temporada>/<pontos>` | contador ±1 | logados |

## Como as regras protegem o ranking
1. Cada linha `ranking/<temporada>/<uid>` só pode ser escrita pelo próprio uid, com o nome preso ao e-mail da conta.
2. A primeira entrada da temporada tem teto (1000 pontos); depois cada escrita só aceita **+1 vitória e até +35 pontos** ou **−15 pontos**, com **1 minuto** entre partidas e hora do servidor.
3. A posição usa um contador por pontuação (±1 por escrita) e a lista lê só o top 100 (`.indexOn: pts`), nunca a base inteira.

## Limites conhecidos
- As regras não "veem" a partida: um trapaceiro ainda pode subir no ritmo máximo de uma vitória por minuto. Para bloquear de vez seria preciso validar as partidas num servidor (Cloud Functions, plano pago).
- O nome técnico é reservado por quem ativar primeiro; como as contas de jogo já existiam antes, recomendo que você ative a sua logo depois de configurar.
