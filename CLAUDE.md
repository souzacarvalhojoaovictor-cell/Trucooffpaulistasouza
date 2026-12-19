# Instruções para o assistente

- Antes de continuar qualquer trabalho neste projeto, leia `docs/especificacoes/` inteiro
  (README.md primeiro). Ali estão, na íntegra, todas as especificações e ajustes pedidos.
- Commit ao fim de cada fase e de cada ajuste, com mensagem clara do que mudou.
- Tag de versão a cada entrega publicada (v1.0 = fim da parte 1; v1.1, v1.2… ajustes; v2.0 = parte 2)
  e atualizar a lista "Versões" do README.
- O endereço definitivo é o GitHub Pages deste repositório (o save local é ligado à origem).
- Testes: `npx vitest run`; build: `npm run build`.

## Regra de esforço de teste (vale por cima dos pedidos anteriores)
- Mudança pequena (texto, botão, cor, tamanho, esconder/mostrar algo, ajuste de um número):
  implementar, rodar só os testes dos arquivos afetados e publicar. Sem prints, sem rodar a
  suíte inteira, sem partidas simuladas.
- Mudança média (regra nova de jogo, tela nova, IA): testes automatizados do que mudou + a
  suíte completa UMA vez no final. Prints só da tela nova, no máximo 2–3.
- Mudança grande (modo novo, online, sistema de economia): testes completos e prints das
  telas principais.
- Nunca repetir prints de telas que não mudaram.
- Nada de revisar visualmente várias vezes a mesma coisa: uma conferência e pronto.
- Juntar vários ajustes pequenos numa única publicação.
- Se o usuário pedir explicitamente "com prints" ou "teste a fundo", aí sim.
- Responder de forma curta: o que mudou e a versão publicada.

## Economia (vale sempre)
- Não narrar o passo a passo ("vou ver", "agora faço"). Trabalhar em silêncio e, no fim,
  mandar um relatório curto em português: o que mudou (em tópicos) e a versão publicada.
  Detalhes só se o usuário pedir.
- PRINTS: não tirar print nem abrir imagens, a menos que o usuário peça "com prints".
  Não reiniciar servidor só para tirar print.
- Testes: seguir a regra de esforço acima (mudança pequena: só testes dos arquivos afetados).
- Não reler arquivos grandes inteiros quando bastar um trecho.
- Se algo der erro, tentar resolver; só escrever ao usuário se precisar de uma decisão dele.
- Desempenho: basta não travar visivelmente; não otimizar além disso sem o usuário pedir.
