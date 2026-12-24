# 231 — Revisão das regras (antes de colar)

NÃO vou colar as regras ainda. Revisei regras-para-colar-v1.59.1.json e achei 3 problemas:

1) Donos do Fundador: a trava compara com codeClaims/<hash do código Fundador>/uid, que guarda um uid só. O kit Fundador tem 3 donos (souza, camara, nineiva) e a PD tem a nineiva. Como a regra valida o save inteiro (saves/$uid), um dono que não for o uid desse codeClaims terá o save rejeitado. Confirme como os 3 receberam o kit e garanta que os 3 passam no Fundador e a nineiva na PD (se preciso, use uma lista de uids donos).
2) Conta de teste: a exceção do uid de teste só existe nos padrões v2. O código de teste deu avatar antigo de Fundador e PD, então saves/$uid (padrão antigo, sem exceção) vai rejeitar o save dela. Corrigir.
3) ranking/$season/$uid/avatar, frame e title perderam "newData.isString() && newData.val().length < 60". Manter essa validação E a trava dos exclusivos juntas.

Também: se uma gravação for rejeitada pelas regras, o progresso local não pode se perder (só registra em syncErrors e tenta de novo).
Se der, teste as regras no emulador do Firebase com estes casos: os 3 donos do Fundador, a nineiva na PD, um jogador comum tentando gravar exclusivo (rejeitado), a conta de teste salvando e o ranking com texto longo (rejeitado). Me mande o arquivo corrigido e o resultado.
