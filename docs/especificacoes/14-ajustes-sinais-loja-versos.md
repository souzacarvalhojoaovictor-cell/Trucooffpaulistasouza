# Ajustes testando a build: sinais com quantidade, loja, versos

1. SINAIS REPETIDOS = QUANTIDADE
   - Mandar o mesmo sinal várias vezes na mesma mão indica
     quantidade: 2 sinais de A = tenho dois Ases; 3 sinais de 3 =
     tenho três 3. Limite de 3 por mão (são 3 cartas no total,
     somando todos os sinais).
   - O balão e o histórico mostram a contagem (ex.: "A ×2").
   - Os bots parceiros interpretam a quantidade na decisão, e
     também usam a repetição para avisar o humano quando têm mais
     de uma carta igual.

2. LOJA: DIÁRIA E SEMANAL
   - A loja rotativa ainda não aparece (só "Destaques do dia" +
     catálogo completo). Implementar conforme o ajuste anterior:
     sem catálogo fixo, só rodízio.
   - Loja DIÁRIA: 4–6 itens, maioria comum/incomum.
   - Loja SEMANAL: maior, 8–10 itens, com pelo menos 1 épico ou
     lendário e mais chance de kits e itens animados.
   - Contagem regressiva em cada uma.

3. VERSO "CHUVA DE NAIPES": o padrão animado mostra a emenda do
   loop: naipes cortados ao meio na borda e um "pulo" quando
   reinicia. Fazer o padrão repetir sem emenda (o tamanho do
   ladrilho deve dividir a área exatamente e o deslocamento da
   animação deve ser múltiplo exato do ladrilho), com margem
   interna para nenhum naipe ficar cortado na borda da carta.
   Conferir os outros versos animados com o mesmo problema.

4. DETALHES DA LOJA:
   - O brilho animado do saldo aparece como um retângulo cinza
     passando sobre a ficha. Limitar o brilho ao formato da pílula.
   - O item de nome mostra "Sou…" cortado. Ajustar o tamanho da
     fonte da prévia para o nome inteiro caber.
