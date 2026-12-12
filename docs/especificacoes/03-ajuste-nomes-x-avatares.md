# Ajuste extra (parte 1): coerência entre nome e avatar dos bots

Ajuste extra para a parte 1: coerência entre nome e avatar dos bots.

1. Classificar cada avatar como MASCULINO, FEMININO ou NEUTRO, pelas
   características geradas (barba, careca, cabelo, traços). Avatar
   ambíguo = NEUTRO.

2. Separar as listas:
   - Nomes masculinos e nomes femininos.
   - Apelidos masculinos (ex.: Zé do Zap, Tonhão, Chicão, Mineiro,
     Seu Valdir) e femininos (ex.: Dona Cida, Paulinha, Tia Neide).
     Crie mais apelidos dos dois tipos.
   - Sobrenomes: unissex.

3. Formatos de exibição e categoria:
   - Nome sozinho ou nome + sobrenome (ex.: "Renata Souza")
     → categoria do nome.
   - Apelido sozinho → categoria do apelido.
   - Tratamento + sobrenome (ex.: "Seu Souza", "Sr. Carvalho",
     "Dona Lima") → masculino ou feminino conforme o tratamento.
   - Só o sobrenome (ex.: "Carvalho") → UNISSEX. Novo formato,
     usar às vezes.

4. Regra de combinação:
   - Nome ou apelido masculino → só avatar MASCULINO.
   - Nome ou apelido feminino → só avatar FEMININO.
   - Unissex (só sobrenome) → qualquer avatar.
   - Avatar NEUTRO → aceita qualquer nome.

5. Garantir que haja avatares suficientes de cada categoria e criar
   um teste automatizado: nenhum bot gerado pode ter nome masculino
   com avatar feminino ou vice-versa.
