# Mapa do código (um arquivo por linha)

## Motor e bots
- `src/engine/engine.ts` — motor da partida (mãos, rodadas, truco, placar, `realScores`, sinais, chat)
- `src/engine/types.ts` — tipos, escada do truco (`nextValue`, `valueName`, `stepValue`), visão do jogador
- `src/engine/cards.ts` — baralho, força, manilhas · `rules.ts` regras · `rng.ts` sorteio
- `src/bots/ai.ts` — IA (`decide`, `wantsTruco`, `respondTruco`, `certainHand`) · `worker.ts`/`client.ts` execução
- `src/bots/phrases.ts` — falas dos bots · `reveal.ts` mostrar mão

## Estado e regras de jogo
- `src/state/controller.ts` — controla a partida na tela (eventos, banner do grito, sinais em fila, fim/`MatchSummary`)
- `src/state/store.ts` — `SaveData`, `defaultSave`, `migrate`
- `src/state/catalog.ts` — todos os itens (loja, míticos, `DAMA_ITEMS`, `FUNDADOR_ITEMS`), raridades
- `src/state/founders.ts` — Kit Fundador, fila de presentes, `replayPresents` ("Ver de novo")
- `src/state/gifts.ts` — códigos de presente (só hashes) · `presents.ts` presentes de amigos
- `src/state/chests.ts` — baús (sorteio, `grantChest`) · `missions.ts` missões + `applyMatch` + maior lavada
- `src/state/journey.ts` — Jornada e modificadores (ex.: TRUCO_DOBRADO) · `daily.ts` desafio do dia · `event.ts` Natal/Réveillon
- `src/state/ranked.ts` — Ranqueado · `achievements.ts` conquistas · `mythic.ts` míticos · `rivals.ts`, `duel.ts`
- `src/state/cloud.ts` — contas e saves no Firebase · `rewards.ts` registro de resgates (idempotência)
- `src/state/damaShared.ts` — mesa/título da Primeira Dama vistos por todos · `themes.ts` equipar itens

## Online e social
- `src/online/room.ts`, `db.ts`, `remoteEngine.ts`, `settle.ts` — salas online (host/espelho)
- `src/social/social.ts` — amigos, ranking global (`topRanking`, `friendsRanking`) · `socialDb.ts` conexão

## Telas e UI
- `src/ui/App.tsx` — rotas das telas, menu, presentes, fim de partida
- `src/ui/Table.tsx` — mesa (assentos, mão, plaquinha, sinais, modais do truco) · `tableLayout.ts` posições
- `src/ui/common.tsx` — `Avatar`, `Modal`, `OnTop` (portal), `TitleBadge`, `PlayerName` · `FitText.tsx` auto-fit
- `src/ui/MenuTop.tsx` — topo do menu (baú, moedas) · `MenuSide.tsx` coluna direita em tela larga
- `src/ui/TrucoBanner.tsx`, `ShoutBanner.tsx`, `ShoutSpecial.tsx` — gritos (padrão, Fundador, Dama)
- `src/ui/manilhaFx.tsx` — animação de manilha/zap · `kitArt.tsx` kits de manilha · `cardArt.tsx` frentes e naipes
- `src/ui/themeArt.tsx` — versos/mesas · `mythicArt.tsx` itens míticos · `chestArt.tsx` baús
- `src/ui/fundadorArt.tsx` — selo de cera, verso, mesa e moldura do Fundador · `damaPetals.tsx` pétalas da Dama
- `src/ui/shareVictory.ts` — imagem de compartilhar vitória (selo Lavada)
- `src/ui/screens/*.tsx` — uma tela por arquivo (Chests, Missions, Inventory, Shop, Ranked, SocialTabs, GiftBar,
  DamaGift, Redeem, EndScreen, Stats, Journey, Event, Online, Settings…); `FundadorSheet.tsx` = rotas dev de prints
- CSS: `styles.css` base · `theme.css` visual · `v127.css` ajustes · `fundador.css` Fundador + ajustes recentes ·
  `dama.css` · `mythic*.css` · `shouts.css` · `boards.css` placares

## Recursos
- `public/avatars/*.svg` — avatares · `scripts/gen-assets.ts` gera ícones (`src/generated/icons.json`)
- `src/avatar/modular/` — avatares modulares (Fase 3, ramo pedido-81)
- `src/avatar/v2/` — avatar v2 (pedido 227): `flag.ts` interruptor + conta de teste, `save.ts` migração/volta, `compose.ts`/`render.ts` montagem; desenhos em `public/avatars-v2/`; tela `src/ui/screens/AvatarV2.tsx`
- `tests/*.test.ts` — testes vitest (um por assunto)
