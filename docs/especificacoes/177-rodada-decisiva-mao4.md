# Pedido 177 — bug grave de bot (texto na íntegra)

Bug grave de bot (nível Mestre, parceiro do jogador), offline 2x2 com Mão de 4, Vira Escondida e Sem Correr:
- 1ª rodada: adversários fizeram com o Zap e pediram truco (aceito). 2ª: eu fiz com Ouros e pedi 6 (aceito). 3ª rodada, decisiva: meu parceiro tinha Copas (com o Zap já jogado, era a carta mais forte restante, vitória garantida) e jogou um Ás. Perdemos.
- Provável causa: com 4 cartas na mão, o bot acha que existe 4ª rodada e guarda a carta forte.
- Confirme a regra da Mão de 4 (4 cartas, continuam valendo 3 rodadas?) e corrija a lógica de todos os níveis para usar o número real de rodadas restantes.
- Regra fixa: na rodada que decide a mão, o bot joga para ganhar; se tem carta que vence garantido (considerando as já jogadas), joga ela. O parceiro do jogador nunca comete esse erro, em nenhum nível.
- Adicione um teste com essa mão exata.
- Pode publicar.
