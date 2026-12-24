# Pedido 178 — verso do Fundador na Mão de Ferro (texto na íntegra)

Bug: verso do kit Fundador não anima na regra "Mão de Ferro Sempre" (offline). Aparece só o brilho passando; a escrita do nome e o carimbo ficam parados.
- Provável causa: as cartas viradas da Mão de Ferro usam outro caminho de render (verso estático).
- Faça o verso usar o mesmo componente animado das outras situações (escrita + carimbo no ciclo normal), em qualquer regra que mostre cartas viradas para baixo. Confira os outros versos animados também.
- Pode publicar.
