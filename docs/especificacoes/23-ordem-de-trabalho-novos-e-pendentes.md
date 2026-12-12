ORDEM DE TRABALHO
1. Termine a tarefa que você está fazendo agora.
2. Implemente os itens NOVOS abaixo NA ORDEM, publicando e me
   avisando ao fim de cada um.
3. Depois, faça os PENDENTES (seção final): para cada um, se já
   estiver feito como descrito, mantenha; se não, implemente.
Releia docs/ antes de cada etapa e salve este pedido lá também.

(Complemento do usuário: o fechamento da v1.0 — RESUMO.txt, prints,
tag — fica para DEPOIS destas alterações.)

=== JÁ FEITO (não refazer; só garantir que continua funcionando) ===
- Mesa sem sobreposições (monte e vira no canto, cartas jogadas
  visíveis), selo "Pé", etiqueta da aposta ("100 · Mestre").
- Nomes dos bots aparecendo com efeitos de nome; nome x avatar
  coerentes por gênero.
- Destaque dourado das manilhas funcionando.
- Botão "Ordenar" na mão.
- Textos de instrução fora das partidas (só no tutorial).
- Tela de aposta com pilhas de fichas; fundo com cartas e fichas.
- Início das coleções temáticas (ex.: verso Viking "Drakkar na
  Tempestade", avatar viking).

=== NOVOS, NA ORDEM ===

1. ANIMAÇÕES ESPECIAIS DAS MANILHAS AO SEREM JOGADAS
- Baralho padrão: animação especial só para o ZAP quando jogado
  (ex.: brilho dourado forte + impacto na mesa).
- Kits de manilha: animação para cada manilha (ouros, espadas,
  copas) e uma ainda mais especial para o ZAP, ligada ao tema
  (ex.: kit Espacial com Zap astronauta: meteoro caindo na mesa;
  Viking: raio + trovão; Lobisomem: uivo e lua cheia).
- Intensidade cresce com a raridade do kit. Com "Efeitos visuais
  reduzidos", versão curta.

2. RESGATAR CÓDIGO
- Em Configurações: "Resgatar código".
- Criar um código de presente que dá 1 item ALEATÓRIO de cada
  categoria da loja (avatar, moldura, nome, verso, frente, naipes,
  mesa, time, frases, kit de manilha), de qualquer raridade. Se o
  jogador já tiver o sorteado, sortear outro da mesma categoria.
- Uso único por conta (registrado no save da conta).
- Guardar no app só o hash do código. Gere o código e me informe
  na resposta.
- Tela de resgate com animação de abrir presente mostrando os itens.

3. IDENTIFICAÇÃO DO TIME (principalmente 3x3)
- A cor do time não pode depender da moldura cosmética (que hoje
  esconde a borda). Indicador fixo: plaquinha do nome com fundo na
  cor do time (azul = nós, vermelho = eles) + pequeno selo do time
  junto ao avatar. Sempre visível, com qualquer moldura.

4. NUNCA MAIS PERDER O PROGRESSO + CONTA COM USUÁRIO E SENHA
Perdi meu progresso. Prioridade:
- Atualizações NUNCA podem apagar o save: formato versionado com
  migração automática, cópia de segurança antes de migrar, nunca
  sobrescrever com save vazio. Teste automatizado.
- Login com USUÁRIO e SENHA (sem Google), com "Manter conectado"
  marcado por padrão.
- Armazenamento das contas e saves no GITHUB (decisão minha; são
  poucos usuários):
  - Um repositório SEPARADO só para dados (ex.: truco-saves),
    diferente do repositório do jogo.
  - Token de acesso fine-grained com permissão SOMENTE de leitura e
    escrita de conteúdo nesse repositório de dados.
  - Senhas guardadas só como hash com salt (nunca em texto).
  - Um arquivo por usuário com: moedas, inventário, equipados,
    coleções, estatísticas, histórico de partidas, missões,
    conquistas, Jornada, configurações e histórico de blefes.
- Offline-first: joga sem internet e sincroniza ao conectar
  (moedas/estatísticas como incrementos; inventário como união).
- No primeiro login, enviar o progresso local atual para a conta.
- Me passe o passo a passo do que eu preciso fazer no GitHub (criar
  o repositório de dados e o token), para quem não é programador.

5. BOTS INTELIGENTES COM O PLACAR (truco/seis/nove/doze)
Perdi apostas de 100 e 1000 no Mestre porque o bot aumentou sem
necessidade (ex.: 6x0 para nós, meu parceiro pediu DOZE quando o
nove bastava; 7x3, com seis a gente ganhava e houve aumento).
Para TODOS os bots, rígido no Difícil e no Mestre:
- Calcular sempre quantos pontos cada time precisa para fechar.
- NÃO aumentar quando o valor atual, se vencermos a mão, já fecha
  a partida para nós.
- AUMENTAR quando o adversário já fecha a partida se vencer com o
  valor atual ("risca tudo": não há nada a perder).
- Nos demais casos, decidir pela força da mão e probabilidade.
- Blefe de aumento só quando a conta acima não diz o contrário.
- O parceiro bot considera o voto do humano.
- Testes com cenários de placar (6x0, 7x3, 9x9, 10x11) por nível.

6. SINAIS: SIGNIFICADO DO 👎 COMBINADO
- 👎 sozinho = mão sem nada forte.
- 👎 enviado junto com outros sinais = "o resto da mão é fraco".
  Cada 👎 conta uma carta fraca. Ex.: 3 + 👎 + 👎 = "tenho um 3 e
  duas cartas fracas" (NÃO "não tenho nada").
- Total de sinais por mão limitado a 3 (uma por carta).
- Bots parceiros interpretam e também usam essa regra ao sinalizar.
- O histórico mostra a mão sinalizada (ex.: "3 · fraca · fraca").

7. MODAL DE TRUCO E BUGS DA MESA
- O modal de resposta ao truco cobre a minha mão. Reposicionar sem
  cobrir minhas cartas.
- O voto do parceiro bot não aparece no modal em 2x2.
- Nomes cortados ("Breno Barb…"): ajustar fonte ou nome + inicial.

8. TEMPO E RITMO
- Tempo de jogada para 3/5 do atual: padrão 12 s, opções 9/12/18 s.
- Demora sarcástica no máximo ~1 vez a cada 2–3 partidas, só em
  muita tensão.

9. CHAT EM TEMPO REAL
- Bots reagem na hora às minhas mensagens e aos pedidos de
  truco/seis/nove/doze, com resenha (ex.: eu mando "Eu faço", o
  adversário responde "Desce então!"). No máximo uma resposta por
  evento, em 0,5–2 s.

=== PENDENTES (se já fez, mantém; se não, implementa) ===
- Apostas até 1000 (5, 10, 25, 50, 100, 250, 500, 1000), grade de
  2 colunas, valores acima do saldo com cadeado.
- Menu com um botão JOGAR só → tela Jornada / Normal / Apostado,
  com atalho "Repetir última partida".
- Telas de seleção sem espaço vazio (cartões com mini mesa e
  estatísticas).
- Modo Jornada, fases 1 a 10, conforme pedido anterior.
- Kits de manilha no novo padrão (carta inteira, acabamento e
  animação por raridade) e as 5 coleções temáticas (Viking, Ninja,
  Lobisomem, Pirata, Cassino Real), com pacotes.
- Inventário com todos os itens (bloqueados em P&B com cadeado),
  prévia colorida, "Ver na loja" e lista de desejos.
- Loja diária (menor) e semanal (maior), sorteio com peso por
  raridade, carimbo COMPRADO.
- Prévia do verso grande e sozinho; prévia adequada a cada
  categoria; botão "Faltam X" quando sem saldo; corrigir o ponto
  solto em "Comprar".
- Categoria Times com ~35 opções e visual por raridade, sem nome
  duplicado no cartão.
- Moedas no Normal com limite diário + aba Missões (diárias,
  semanais, conquistas).
- Sinais de manilha como mini carta genérica; sinais repetidos =
  quantidade.
- Verso "Chuva de Naipes" sem emenda no loop; brilho do saldo sem
  retângulo cinza.
- Áudio no iPhone (desbloqueio do AudioContext, retomar ao voltar
  do segundo plano, opção de tocar no modo silencioso).
- Ícone novo do app (3 opções em print para eu escolher).
