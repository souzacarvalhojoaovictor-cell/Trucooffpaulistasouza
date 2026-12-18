# Como ligar o modo online (Firebase), passo a passo

O modo online usa o **Firebase Realtime Database**, no plano gratuito (Spark), só para as partidas ao vivo.
Os saves continuam no GitHub, como antes. Você faz isso uma vez só e leva uns 10 minutos. Não precisa programar.

## 1. Criar o projeto

1. Entre em https://console.firebase.google.com com uma conta Google.
2. Clique em **Adicionar projeto** (ou "Criar um projeto").
3. Dê um nome, por exemplo `truco-online`, e clique em **Continuar**.
4. O Google Analytics não é necessário: desligue e clique em **Criar projeto**. Espere e clique em **Continuar**.

## 2. Ligar o login anônimo

O jogador não vê esse login. Ele só serve para o servidor saber qual aparelho é qual.

1. No menu da esquerda: **Criação** (Build) > **Authentication** > **Vamos começar**.
2. Na aba **Método de login**, escolha **Anônimo**, ligue a chave e clique em **Salvar**.
3. Ainda em Authentication, abra **Configurações** > **Domínios autorizados** e clique em **Adicionar domínio**.
   Coloque `souzacarvalhojoaovictor-cell.github.io` e salve.

## 3. Criar o banco de dados

1. No menu: **Criação** > **Realtime Database** > **Criar banco de dados**.
2. Escolha o local (`United States (us-central1)` serve) e clique em **Avançar**.
3. Marque **Iniciar no modo bloqueado** e clique em **Ativar**.
4. Abra a aba **Regras**. Apague tudo o que estiver lá e cole o conteúdo inteiro do arquivo
   [`database.rules.json`](../database.rules.json) deste repositório. Clique em **Publicar**.

Essas regras garantem que:
- cada jogador lê só as próprias cartas e o que é público da mesa;
- os sinais só chegam para o próprio time;
- só o dono da sala mexe na partida;
- salas paradas há mais de 2 horas podem ser apagadas.

## 4. Pegar a configuração do site

1. Clique na engrenagem ao lado de **Visão geral do projeto** e depois em **Configurações do projeto**.
2. Em **Seus apps**, clique no ícone **</>** (Web).
3. Dê um apelido, por exemplo `truco-site`. **Não** marque o Firebase Hosting. Clique em **Registrar app**.
4. Aparece um bloco `const firebaseConfig = { ... }`. Você vai usar estes 5 valores:
   `apiKey`, `authDomain`, `databaseURL`, `projectId` e `appId`.
   - Se `databaseURL` não aparecer, copie o endereço que está no topo da página do Realtime Database.
     Ele começa com `https://` e termina em `firebaseio.com` ou `firebasedatabase.app`.

Esses valores **não são senha**. Eles vão dentro do site de qualquer jogo com Firebase, e quem protege os dados são as regras do passo 3.

## 5. Colocar no GitHub

1. No repositório do jogo no GitHub, abra **Settings** > **Secrets and variables** > **Actions**.
2. Abra a aba **Variables** e clique em **New repository variable**. Crie estas 5 variáveis:

| Nome                     | Valor (do firebaseConfig) |
|--------------------------|---------------------------|
| `FIREBASE_API_KEY`       | apiKey                    |
| `FIREBASE_AUTH_DOMAIN`   | authDomain                |
| `FIREBASE_DATABASE_URL`  | databaseURL               |
| `FIREBASE_PROJECT_ID`    | projectId                 |
| `FIREBASE_APP_ID`        | appId                     |

3. Abra a aba **Actions**, escolha o deploy do Pages e clique em **Run workflow**. Se preferir, mande qualquer commit.
   Em uns 2 minutos o site novo está no ar, já com o online ligado.

Se preferir, me mande o bloco `firebaseConfig` no chat e eu faço o passo 5 por você.

## Como saber se deu certo

- Abra o jogo, entre na sua conta (Perfil) e vá em **JOGAR** > **Normal**. O botão **ONLINE** fica ativo.
- Se aparecer "Online ainda não ativado neste site", o passo 5 ainda não chegou ao site. Espere o deploy terminar e recarregue a página.
- Se aparecer "Sem conexão com o servidor", confira o login anônimo (passo 2) e as regras (passo 3).

## Limites do plano gratuito

São 100 conexões ao mesmo tempo e 1 GB guardado, bem mais do que partidas entre amigos usam.
A sala é apagada no fim da partida, e salas abandonadas somem depois de 2 horas.
