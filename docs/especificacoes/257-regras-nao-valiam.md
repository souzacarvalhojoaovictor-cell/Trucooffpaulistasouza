# Pedido 257: regras escolhidas que não valiam na partida

Bug: na tela de regras eu seleciono algumas regras/modificadores, confirmo, mas na partida algumas não estão valendo.
Onde: [offline / sala online / Jornada]. Regras que não valeram: [quais]. Começou: [agora na v1.65.0 / já acontecia].
Reproduza: selecionar várias regras combinadas, confirmar e iniciar a partida; conferir se todas chegam ao motor do jogo (inclusive ao reabrir a tela, voltar e trocar seleção, e na sala online para todos os jogadores). Ache a causa, corrija e crie teste para cada regra combinada. Testes e build passando, e publica. Me diga a causa.

## Causa

A tela do App é memorizada (`useMemo`) e a lista do que ela depende não tinha as regras escolhidas (`roomMods`).
Tocar nas regras atualizava o estado, mas a tela e o botão de iniciar continuavam com a versão antiga até alguma
outra coisa mudar (save, tela). Resultado: entrava a seleção de um momento anterior (às vezes nenhuma, às vezes só parte).
Valia também para criar sala online (o `createOnline` antigo). Já acontecia desde as regras da sala (pedido 173).
Além disso, "Repetir" na tela Como você quer jogar recomeçava a partida Normal sem as regras.
