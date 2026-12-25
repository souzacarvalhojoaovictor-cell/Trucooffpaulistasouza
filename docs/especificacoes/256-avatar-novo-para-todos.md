# Pedido 256: avatar novo ligado para todos

Ligue o avatar novo para TODOS os jogadores agora. Decisão minha: o backup diário ainda não está rodando, e estou ciente do risco.
Antes de publicar, confirme:
1) o save antigo continua intacto e o sistema novo fica em campo separado;
2) a junção com a nuvem nunca troca progresso maior por menor nem apaga campos;
3) jogador em versão antiga e nova na mesma partida não quebra;
4) o aviso "Mudanças" aparece uma vez para cada jogador migrado, com o botão travado por 3 s.
Testes e build passando, e publica. Depois me diga exatamente como desligar geral (voltar todo mundo pro avatar antigo) se der problema.

## Como desligar geral (volta para o avatar antigo)

1. Em `src/avatar/v2/flag.ts`, troque `export const AV2_ROLLBACK = false;` por `export const AV2_ROLLBACK = true;`.
2. Suba a versão, rode testes + build e publique (fluxo normal).
3. Na próxima abertura, cada jogador volta ao avatar antigo que usava; nada do progresso se perde.
   O avatar novo fica desligado para todos, inclusive a conta de teste.
