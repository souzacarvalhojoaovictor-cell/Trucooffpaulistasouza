# 37 — "Decide você", mini jornada de Natal, duplicação e emojis

Pedido do usuário (na íntegra):

> Eu quero que nas opções, quando eu falo, tipo, aceita, corre, tem a opção, tipo, decide você. Outra coisa, no evento de Natal, só tem um jogo que eu posso jogar. É tudo mesmo manilha, tudo truco dobrado, tudo contra o mesmo personagem. Eu fiquei muito repetitivo. Acho que tem que ser tipo um mini jornada.
> Outra coisa, o baú e as missões continuam duplicando.
> dar prioridade máxima para essas duas coisas, depois você continua.

> Também no evento do Papai Noel, tá usando emoji. Lembra que não é pra usar emoji?

> Sempre vai publicando cada coisa que você faz, aí você continua a próxima.

## Resolução

1. **Duplicação (causa achada):** se o envio para a nuvem chegava mas a resposta se perdia
   (app indo para segundo plano, rede caindo), a "base" não era atualizada e a próxima
   sincronização somava de novo tudo o que mudou (moedas, baús, progresso). E ao sair e entrar
   na conta a base era apagada, e a junção sem base somava os dois lados.
   Correção: cada envio leva uma marca (`syncRev`); se a nuvem já tem a marca do último envio,
   ele vira a base. Sem base, números não se somam (fica o maior).
2. **Sem emojis** no evento: ícones e flocos desenhados.
3. **"Decide você"** no pedido de truco, na votação do time e na mão de 11.
4. **Mini jornada de Natal**: várias fases com regras e adversários diferentes.
