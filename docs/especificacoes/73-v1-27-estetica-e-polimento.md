# 73 — Truco v1.27 (estética + polimento) — pedido do usuário, na íntegra

# SUPER PROMPT — Truco v1.27 (estética + polimento)

Contexto: jogo na v1.26.2. Este pedido é de **estética, bugs visuais e 3 novidades leves**. **Não mexa no online/Firebase** (fica pra outro dia).

## Regras de execução (valem pro pedido todo)
- Siga o CLAUDE.md: **sem narrar, sem pensar em voz alta**, faça e entregue um relatório final **condensado**.
- **Sem prints.** Testes só onde mexer em lógica (recompensa diária, compartilhar vitória, regra do 1x1). Visual não precisa de teste.
- Desempenho: **basta não travar**. Não gaste token otimizando FPS.
- Trabalhe em **3 blocos**. Ao fim de cada bloco: rode os testes existentes, publique a versão (v1.27.0, v1.27.1, v1.27.2) com branch/tag de backup, como de costume.
- **Não commite o zip do resumo** nem nada com os códigos de presente no repositório público.
- Não altere saves existentes sem migração; nada de progresso pode ser perdido.

---

## BLOCO 1 — Bugs (v1.27.0)

1. **Texto vazando (regra global).** Crie um utilitário de "auto-fit": o texto diminui a fonte até caber; se chegar no mínimo legível e ainda não couber, quebra em 2 linhas. Aplique em **tudo** que tem texto dentro de caixa fixa, principalmente:
   - "PRIMEIRA DAMA" e qualquer texto na face das cartas (ex.: Q do Corte dos Namorados);
   - "TRUCO!" e nomes nas miniaturas de Grito de Truco;
   - avisos/chips embaixo da mesa ("Eles +1 (foram ao baralho)", "Pedro caiu, bot jogando por ele", "Mostrar a mão", "Ordenar"). Esses chips nunca podem passar da borda da tela; se não couberem lado a lado, empilhe;
   - objetivo do cartão de desafio no carrossel (hoje corta);
   - textos do Ranqueado.
2. **"Decide você" no 1x1:** ainda aparece (ex.: Jornada, fase 48 "Primeira surpresa"). No 1x1 não existe parceiro: **nunca** mostrar votação/"Decide você"; o jogador decide direto. Vale pra todos os modos 1x1, inclusive Jornada e duelo fantasma.
3. **Amigos → ranking:** as abas de categoria aparecem como barras vazias, sem texto. Corrigir os rótulos.
4. **Vitória contra chefão / vitórias com chuva de fichas:** as fichas passam por cima do título. Fichas ficam **atrás** do texto, ou o título ganha fundo/sombra que garanta leitura.
5. **Trilha do evento de Natal:** cartões apertados, objetivo quebrando em 3 linhas. Cartões mais largos/altos, objetivo em no máx. 2 linhas (com auto-fit).
6. **Código pidão:** a tela do presente tem uma barra vermelha vazia acima dos itens. Remover.
7. **Inventário:** remover o texto de instrução "Toque num avatar liberado…" (tocar já é intuitivo).
8. **Estatísticas:** o botão "Rivais vencidos x/10" está solto no topo. Mova pra dentro da lista de estatísticas, como uma linha normal.

---

## BLOCO 2 — Visual (v1.27.1)

### 2.1 Mesa
- **Cartas jogadas no centro bem maiores** (o centro hoje fica vazio). Use o espaço livre, especialmente no 1x1, sem cobrir mão, avatares ou botões.
- Avatares dos bots e mão do jogador ficam como estão.

### 2.2 Perfil = vitrine completa
O perfil do próprio jogador (hoje só avatar, divisão, login e nome) vira vitrine:
- avatar com moldura e **título** equipado;
- itens equipados (mesa, verso, grito, placar, naipe, time) em miniaturas;
- estatísticas principais (partidas, vitórias, % vitória, maior sequência, trucos ganhos);
- 3 conquistas em destaque (o jogador escolhe quais);
- progresso da coleção (x/total, por raridade);
- divisão do Ranqueado.
O perfil de amigo usa o mesmo layout (só leitura). **Regra da Primeira Dama:** os itens da Primeira Dama só aparecem no perfil **da própria Nicole** e de quem estiver vendo o perfil dela **durante uma partida/lobby com ela** (ver Bloco 3.3).

### 2.3 Tela de fim de partida
Além de placar e moedas, mostrar:
- **destaques da partida** (ex.: truco ganho, Zap na última, maior aposta, virada);
- **progresso das missões** que andaram na partida (barrinhas);
- **placar contra o rival** quando for rival fixo (ex.: "Você 6 x 4 Dito Blefe");
- botão **Compartilhar** (Bloco 3.1).
Tudo animado entrando em sequência, rápido, pulável com um toque.

### 2.4 Inventário
- **Cabeçalho compacto:** coleção, abas, contador e filtro em no máx. ~15% da altura da tela (hoje ~1/3).
- **Prévia real nas miniaturas:**
  - Mesas: feltro com 2–3 cartas e borda/textura de verdade (os míticos precisam parecer míticos);
  - Naipes: mostrar numa carta (os naipes hoje parecem todos iguais);
  - Gritos: tocar na miniatura toca a animação;
  - Placar e Nós/Eles: mostrar o placar renderizado com os nomes.
- **Títulos:** mostrar raridade (cor/selo) e "como conseguir" em cada um.
- **Times:** cada time com emblema próprio (não o escudo genérico repetido).
- **Loja:** quando o item tem carimbo COMPRADO, remover o "Já é seu" (redundante).

### 2.5 Gritos de Truco — escala por raridade
**Todo grito continua com animação própria e diferente**; a raridade aumenta a intensidade:
- **Comum:** a animação do grito, simples e limpa.
- **Raro:** + cor própria e brilho.
- **Épico:** + efeito que atinge a mesa (onda, faísca, luz no feltro).
- **Lendário:** + tremor de tela leve e partículas grandes.
- **Mítico:** toma a tela inteira por um instante (fundo escurece, efeito em tela cheia), depois volta.
Revise os existentes (ex.: Trovão Viking, Grito do Rei) pra que cada um esteja claramente no nível da sua raridade. Escalada de truco/seis/nove/doze continua funcionando por cima disso. Curto (não pode atrasar a partida).

### 2.6 Layout próprio para tela grande (iPad deitado / PC)
Hoje o menu fica minúsculo no centro com a tela vazia em volta. Em telas largas (ex.: largura ≥ 900px e deitada):
- **Menu:** navegação/modos de um lado, conteúdo (carrossel do evento/desafio, perfil resumido, missões) do outro;
- **Inventário/loja:** grade com mais colunas e painel de detalhe do item ao lado;
- **Mesa:** ocupa a tela, cartas e avatares escalados pro tamanho da tela.
Celular continua exatamente como está.

### 2.7 Outras telas
- **Mapa da Jornada:** cabeçalho menor; nome da fase visível nos nós; nó de chefão com visual diferente (maior, ícone próprio); nós com a cor/tema do mundo (não o verde genérico em todos).
- **Ranqueado:** menos texto, fonte legível, **recompensa da temporada em destaque** no topo, regras detalhadas num "ver mais".
- **Baús:** baús maiores e com a cor da raridade; animação de abrir mais forte (tremida → abre → luz na cor da raridade → item revelado), escalando por raridade como os gritos.

---

## BLOCO 3 — Novidades leves (v1.27.2)

### 3.1 Compartilhar vitória
- Botão no fim da partida gera uma **imagem** (canvas) bonita no estilo Cassino Clássico: placar, modo, nome/título/avatar do jogador, destaque principal, nome do jogo.
- Usa o compartilhamento nativo do celular (Web Share com arquivo); se não suportar, baixa a imagem.
- Nunca incluir dados de conta, senha, token ou código de presente.

### 3.2 Recompensa diária com sequência
- Ao abrir o jogo, uma vez por dia (fuso do aparelho): Dia 1: 20 moedas · Dia 2: 30 · Dia 3: 40 · Dia 4: 50 · Dia 5: 60 · Dia 6: 80 · **Dia 7: Baú Épico**. Depois recomeça no Dia 1.
- **Perdeu um dia, a sequência zera.**
- Tela simples com os 7 dias, o de hoje em destaque, os resgatados marcados. Não pode conflitar com as 100 moedas diárias do Apostado nem com as missões.
- Salvo no save (com migração) e sincronizado com a conta. Proteção básica contra resgatar duas vezes (ex.: mudar a hora do aparelho para trás não libera de novo).

### 3.3 Vitrine de mítico (e regra da Primeira Dama)
- **Vitrine:** quem tem item mítico **equipado** aparece com brilho/moldura especial no avatar na mesa, no lobby e no perfil. Discreto, sem atrapalhar a leitura da partida.
- **Primeira Dama — regra rígida:**
  - Para quem **não tem** os itens: a Primeira Dama **não existe** em inventário, coleção, loja, contadores de coleção, conquistas, listas ou totais. A coleção dessa pessoa nunca fica "incompleta" por causa dela.
  - Os itens/brilho da Primeira Dama **só aparecem para os outros quando a Nicole está presente** (mesma partida ou mesmo lobby online), e somem quando ela sai.
  - No jogo da própria Nicole, os itens aparecem normalmente pra ela (inventário, perfil, vitrine, mesa).

---

## Relatório final (curto)
Por bloco: o que foi feito (1 linha por item), versão publicada, qualquer item que não deu para fazer e por quê. Nada além disso.
