# 33 — Bugs de prioridade máxima (antes de retomar a fila do pedido 32)

Resumo fiel do pedido do usuário (itens numerados como ele enviou):

PARE O QUE ESTIVER FAZENDO E CORRIJA ESTES BUGS PRIMEIRO (prioridade máxima). Depois retome a fila. Publique ao terminar os bugs.

Bugs que travam o jogo:
1. Baús sem botão de abrir: em Missões › Baús cada baú precisa de um botão "Abrir" (e tocar no baú também abre), com a animação de abertura.
2. Tela de fase vencida sem saída: sempre mostrar "Próxima fase", "Mapa" e "Menu". O prêmio exclusivo NÃO deve ser equipado automaticamente: mostrar "Equipar agora".
3. Mão de ferro sem cartas (fase 15): minhas 3 cartas devem aparecer viradas para baixo e tocáveis. Testar em 1x1, 2x2, 3x3 e com modificadores.
4. Botões do truco não clicam (fase 16, 2x2, "Prado pediu SEIS!"). Se não for eu quem decide, o modal mostra claramente "Vote" com os botões funcionando. Teste de clique nos três botões em 1x1, 2x2 e 3x3.

Bugs graves de IA do parceiro:
5. Parceiro correu com o casal maior (eu sinalizei Copas + Zap): a decisão de truco considera a força combinada (mão do bot + sinais do parceiro, que são verdadeiros) e o voto do humano. Com Zap ou duas manilhas fortes sinalizadas, nunca corre; aceita e em geral aumenta (respeitando a regra do placar). Todos os níveis. Teste com 1000 sorteios.
6. "Faz essa rodada" ignorado: o bot tenta vencer com a MENOR carta que vence a mesa (ou a mais forte, se não souber); só diz "Não dá" se nenhuma carta vencer. Bots parceiros também podem mandar "Faz essa rodada!" / "Deixa que eu faço".
7. Regras especiais na cabeça dos bots: sinais, força, truco e jogadas conforme os modificadores ativos (todas são Zap, sem manilha, duas viras, baralho limpo, carta aberta, mão de 4…), com testes por modificador.
8. Jogada automática quando o tempo acaba: parceiro vencendo → a mais fraca; carta que vence → a menor que vence; nenhuma → a mais fraca. Truco sem voto: segue o voto do parceiro; sem voto, aceita com mão forte, senão corre.

Melhorias:
9. "Mostrar a mão": cartas viram em cima da mesa por ~2 s, visíveis para todos. Bots também mostram às vezes (depois de blefe bem-sucedido, ou ao vencer com manilha), com frequência moderada.
10. Mensagens recomendadas no topo do chat conforme o momento (correram do meu truco → "Tá com medo?", "Ladrão!"; pediram truco → "Desce!", "Vem pro pau!"; ganhei com o Zap → "Essa foi de ZAP").
11. Pacotes da loja: só dá para comprar o pacote inteiro; peças avulsas só quando aparecem sozinhas na loja.
12. Áudio: opção "Prioridade do som do jogo": "Misturar com minha música" (padrão, ambient) ou "Tocar mesmo no silencioso" (playback).

Confirmar que já foi aplicado (bom senso da IA com testes de 1000 sorteios; Zap diferente em todos os kits; leitura pelo descarte; regra do placar no truco). Responder item a item "já estava" ou "aplicado agora".
