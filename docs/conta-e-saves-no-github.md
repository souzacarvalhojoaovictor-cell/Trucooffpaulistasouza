# Conta com usuário e senha: configurar o repositório de dados no GitHub

O jogo guarda as contas e os saves num repositório **separado** (só de dados), com um
token que só consegue ler e escrever arquivos nesse repositório.

## 1. Criar o repositório de dados
1. No GitHub, clique no **+** (canto superior direito) → **New repository**.
2. Nome: `truco-saves`.
3. Marque **Private**.
4. Marque **Add a README file** (para o repositório não ficar vazio).
5. **Create repository**.

## 2. Criar o token (fine-grained)
1. Clique na sua foto → **Settings**.
2. No fim do menu da esquerda: **Developer settings** → **Personal access tokens** → **Fine-grained tokens**.
3. **Generate new token**.
4. Token name: `truco-saves`. Expiration: o maior prazo que aparecer (anote a data para renovar).
5. **Repository access** → **Only select repositories** → escolha **truco-saves**.
6. **Permissions** → **Repository permissions** → **Contents** → **Read and write**.
   (Não marque mais nada; "Metadata: Read-only" entra sozinho.)
7. **Generate token** e **copie** o token (começa com `github_pat_`). Ele só aparece uma vez.

## 3. Entregar o token ao site (sem colocar no código)
No repositório **do jogo** (Trucooffpaulistasouza):
1. **Settings** → **Secrets and variables** → **Actions**.
2. Aba **Secrets** → **New repository secret**:
   - Name: `SAVES_TOKEN`
   - Secret: cole o token → **Add secret**.
3. Aba **Variables** → **New repository variable**:
   - Name: `SAVES_REPO`
   - Value: `souzacarvalhojoaovictor-cell/truco-saves` → **Add variable**.

## 4. Publicar de novo
**Actions** → **Publicar no GitHub Pages** → **Run workflow** → **Run workflow**.
Quando ficar verde, abra o jogo → **Configurações** → **Conta** → **Criar uma conta**.
Na primeira vez, o progresso que está no aparelho vai para a conta.

## Importante
- O token vai dentro do site publicado (o jogo roda só no navegador). Quem souber inspecionar
  o site consegue copiá-lo e mexer **somente** no repositório `truco-saves` (por isso ele é
  separado, privado e o token só tem permissão de conteúdo nele). As senhas ficam lá só como
  hash com salt (PBKDF2), nunca em texto.
- Se algum dia suspeitar de abuso: apague o token em Developer settings, gere outro e troque o
  secret `SAVES_TOKEN` (passo 3) e publique de novo (passo 4).
- Quando o token expirar, as contas param de sincronizar (o jogo continua salvando no aparelho):
  gere um novo e repita os passos 2 a 4.
