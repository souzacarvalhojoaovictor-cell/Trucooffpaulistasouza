# PEDIDO — Migração das contas + ocultar bilhetes + preparar avatares modulares

Faça **depois** de terminar o pedido da Primeira Dama parte 2. Não mexer nas regras de jogo. Regras de sempre: sem narrar, relatório curto, sem prints (exceto na Parte 3, item 6). Não commitar códigos de presente nem o zip.

---

## PARTE 1 — Migrar contas e saves para o Firebase e remover o token

Motivo: o `VITE_SAVES_TOKEN` vai embutido no site publicado. Qualquer pessoa pode extrair e ler ou alterar as contas. O jogo vai ser compartilhado com amigos de amigos, então isso precisa sair.

1. **Backup primeiro.** Antes de qualquer mudança, baixe o conteúdo inteiro do repositório `truco-saves` para um arquivo de backup **fora do repositório público** (ex.: pasta local ignorada pelo git). Confirme no relatório quantas contas e saves existem.
2. **Nova base:** contas e saves passam a usar o Firebase (projeto `trucoonline-b68a2`, que já está configurado e funcionando para online, amizade e ranking).
   - Login por usuário + senha (Firebase Auth, e-mail técnico como já é feito para amizade e ranking). A senha nunca sai do aparelho em texto puro.
   - Cada jogador só lê e escreve **o próprio save** (regras do Realtime Database). Atualize o `database.rules.json` e me diga se preciso colar as regras de novo no console.
3. **Migração sem perder nada:**
   - Copie todas as contas existentes do `truco-saves` para o Firebase (pode ser por script rodado por você, usando o backup), preservando o progresso inteiro: moedas, itens, Primeira Dama, presentes pendentes, códigos já resgatados, travas globais de código, sequência de dias, jornada, ranking.
   - No primeiro login depois da atualização, o jogo confere se o save local é mais novo que o da nuvem e fica com o mais completo. **Nunca sobrescreva progresso maior com menor.**
   - As travas globais dos códigos (Primeira Dama, dono, todos os míticos) continuam valendo depois da migração. Ninguém pode resgatar de novo.
4. **Remover o token do código:** apague todo uso de `VITE_SAVES_TOKEN` e `VITE_SAVES_REPO` do código e do workflow `pages.yml`. Publique e confira que o build publicado não contém mais o token.
5. **Limpeza (só depois de 4 confirmado e de eu ter jogado com a conta migrada):**
   - Apague o secret `SAVESTOKEN` e a variável `SAVESREPO` do repositório do jogo.
   - Revogue o token no GitHub, se você tiver permissão.
   - Apague o repositório `truco-saves`.
   - **Antes de apagar, me mostre:** número de contas no backup = número de contas no Firebase, e onde está o arquivo de backup. Se você não tiver permissão para alguma dessas ações, me diga o passo a passo exato e eu faço.
6. Atualize `docs/conta-e-saves-no-github.md` (ou substitua por um doc novo) explicando o sistema novo.

---

## PARTE 2 — Ocultar os textos dos bilhetes

Hoje o texto do bilhete da Primeira Dama (`DAMA_MESSAGE`) fica em texto puro no código, e o repositório é público.

- Guarde os textos de bilhetes de presente **criptografados com o próprio código de presente** (ex.: chave derivada do código). Só quem digita o código consegue ler.
- Para o bilhete que chega **sem código** (o novo presente da Primeira Dama), guarde a mensagem no Firebase, legível só pela conta dela, e não no código-fonte.
- Remova o texto atual do código. Quem já resgatou continua vendo a mensagem dela normalmente.

---

## PARTE 3 — Preparar o sistema de avatares modulares (NÃO lançar ainda)

Os avatares atuais vieram de um pacote pronto e os acessórios ficam desencaixados. Quero trocar por um sistema de **peças encaixáveis**. Nesta etapa é só **preparar**: arquitetura, molde, peças de vetor e os prompts para a IA de imagem. **Não substituir os avatares atuais até eu aprovar.**

### Como vai funcionar
- **Personagem (a pessoa):** vem pronto, sem raridade. Formato do rosto, tom de pele, olhos (formato + cor), sobrancelha, nariz, boca, orelha, cabelo, barba (opcional). O jogador **não edita** a pessoa: desbloqueia personagens prontos (loja, baús, jogando).
- **Cada peça tem versão masculina, unissex ou feminina** (não precisa ter as três em toda peça).
- **O jogador edita só o que veste:** roupa (tronco), chapéu/cabeça, óculos, maquiagem, fundo e moldura. **A raridade fica nesses itens** (comum a mítico), nunca na pessoa.
- Personagem novo vem com **camiseta branca básica**.
- **Enquadramento:** do começo das costelas para cima, deixando espaço para a roupa aparecer.
- **Estilo:** cartoon limpo, traço preto grosso, como os atuais e a Primeira Dama, mas mais bem acabado. A mesma espessura de traço em todas as peças.

### Encaixe (o mais importante)
- **Uma tela base fixa** (ex.: 512×512) com **âncoras fixas**: linha dos olhos, centro do nariz, boca, orelhas, topo da cabeça, pescoço e ombros. Toda peça é desenhada nessa mesma tela e encaixa sem ajuste.
- **Camadas:** fundo → tronco/roupa → pescoço/rosto → orelhas → boca/nariz → olhos → sobrancelha → cabelo de trás/frente → barba → maquiagem → óculos → chapéu → moldura.
- **Cor de pele e cor dos olhos não são desenhadas:** a peça vem em tom neutro e o jogo pinta. Assim, 1 rosto vira vários tons sem gerar imagem nova.

### Distribuição ao montar personagens (aproximada, público brasileiro)
- **Tom de pele**, por grupos (base Censo 2022): ~45% pardos (tons médios), ~43% brancos (tons claros), ~10% pretos (tons escuros), resto variado. Use 5–6 tons distribuídos assim.
- **Sexo:** ~50% feminino e ~50% masculino, com peças unissex misturadas.
- **Olhos:** ~80% castanhos/escuros, ~10% mel, ~5% verdes, ~5% azuis (olho claro é raro de propósito).
- Montagem: o Claude Code combina peças do banco para gerar N personagens diferentes, sem repetir combinação, e me mostra antes de lançar.

### Quem faz cada peça
- **Vetor (você desenha em SVG):** olhos, sobrancelhas, nariz, boca, orelhas e formatos de rosto.
- **IA de imagem (eu gero):** cabelos, barbas, roupas, chapéus, óculos, maquiagem e fundos.

### Entregas desta etapa
1. Doc `docs/avatares-modulares.md` com a arquitetura, as âncoras, as camadas e como adicionar peças novas.
2. **Molde** em PNG (tela base com a cabeça clarinha e as caixas de encaixe marcadas), para eu anexar em toda geração na IA de imagem.
3. **Prompts prontos para a IA de imagem**, um por tipo de peça (cabelo feminino, cabelo masculino, roupa, chapéu...): fundo liso de cor única, peça alinhada ao molde, mesmo traço, folha em grade com N variações.
4. **Script de importação:** recebe a folha gerada, recorta, tira o fundo, alinha cada peça nas âncoras e salva no banco de peças.
5. Primeiro lote de **peças de vetor** desenhadas por você.
6. **Prints para aprovação** de 6 personagens montados de exemplo (com as peças de vetor + cabelos simples provisórios). Pare aqui.

Depois desta etapa: a Primeira Dama será refeita no sistema novo, mantendo exclusividade e as regras de invisibilidade.

---

## Relatório final (curto)
- **Parte 1:** contas migradas (número), token removido (confirmado no build), status da limpeza, se preciso colar regras novas.
- **Parte 2:** feito, sim ou não.
- **Parte 3:** o que ficou pronto e onde estão o molde e os prompts.
- Versão publicada.
