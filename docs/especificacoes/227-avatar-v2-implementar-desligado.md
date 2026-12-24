# 227 — Avatar v2 no jogo, desligado por interruptor (+ conta de teste, código de teste, aviso "Mudanças")

Decisões finais do avatar: tigelinha = PLANO B (franja solta e varrida); gorro de Noel = ORIGINAL com pompom à esquerda; rabo de cavalo = versão atual. Todo o resto já está aprovado (cabelos, 4 rostos, bocas, 51 itens, tabela de conversão v5 dos especiais com óculos dourados do Fundador).

AGORA: implementar o sistema novo no jogo, mas DESLIGADO por interruptor.

SISTEMA
- Personagem (sem raridade, camiseta branca/preta) + itens com raridade em 3 encaixes: cabeça, rosto, roupa (um por encaixe, todos opcionais).
- Tela de avatar: escolher personagem e equipar/desequipar itens por encaixe, com prévia ao vivo e a escada de raridade nos itens. Cabelo se adapta sozinho quando há item de cabeça.
- Fontes de item: as mesmas que davam avatar antes (loja, baús, Jornada, eventos, conquistas), agora dando personagem e/ou itens.
- Exclusivos (Fundador: paletó + óculos dourados; PD: tiara, blush de coração, vestido): só para os donos, invisíveis para quem não tem, nunca em bots. Fantasma carrega personagem + itens equipados.
- Bots usam personagens e itens não exclusivos; itens de evento seguem a data (Natal até 30/12, Ano Novo 31/12 a 06/01).
- Migração conforme docs/planos/migracao-avatares-v4.md, com legacyAvatars e rollback.

INTERRUPTOR
- Desligado por padrão: com ele desligado o jogo funciona exatamente como hoje e nada roda no save.
- Ligar só para uma lista de contas por uid, de um jeito simples de editar. No começo, só a conta de teste; depois vou adicionar a minha (souza) para testar os exclusivos.
- Partidas misturadas: uma conta no sistema novo jogando com uma no antigo não pode quebrar nada. Quem está no antigo vê a conta nova com um avatar normal, e vice-versa. O perfil público continua legível para versões antigas.
- Ligar para todos continua bloqueado até o backup diário estar rodando.

CONTA DE TESTE (permanente)
- Marcar uma conta (por uid) como CONTA DE TESTE. Ela fica na lista do interruptor e tem estas travas:
  - sem online público: não entra em partida rápida/ranqueada nem aparece para outros; só sala privada por código (para eu testar partida misturada contra a minha conta);
  - nível travado no 10;
  - eventos: só a primeira fase;
  - sem acesso à loja, sem resgatar outros códigos e sem presentear/transferir nada;
  - fora de rankings, estatísticas públicas e contadores.
- Código de presente que só funciona para o uid da conta de teste (uso único), com os avatares ANTIGOS abaixo, para testar a migração de verdade:
  - Comuns: av13, av18 (repete o gorro liso: testar que o item vem uma vez só), av23 (3 encaixes), av26 (cabelo trocado).
  - Incomuns: av49 (gorro listrado), av51 (3 encaixes), av53 (fone), av61 (black power + chapéu: cabelo se adaptando).
  - Raros: av66, av67 (fone com luz), av69 e av73 (cabelos trocados).
  - Especiais: Viking, Pirata, Banqueiro, Gorro de Noel, Lenda, Disciplinado, Fundador e Primeira Dama (só a parte de avatar).
- Os exclusivos de Fundador/PD na conta de teste são só para teste e continuam invisíveis para todos.

AVISO "MUDANÇAS"
- Aparece uma única vez, na próxima entrada depois da migração, só para jogadores migrados (não para conta nova, e não de novo depois de fechado).
- Explica em linguagem simples: avatares viraram personagem + itens; ninguém perdeu nada; o visual continua o mesmo; os itens agora são separados por cabeça, rosto e roupa e podem ser usados em qualquer personagem; a raridade agora é dos itens; novos itens saem jogando (loja, baús, Jornada, eventos, conquistas).
- Único botão "Entendi", desabilitado por 3 segundos com contagem, para a pessoa ler antes de fechar.
- Sem emoji, no estilo da interface do jogo.

REGRAS E SEGURANÇA
- Se as regras do Firebase precisarem mudar (trava dos exclusivos nos novos ids, exceção para a conta de teste, travas da conta de teste), deixe no ramo de regras e me avise; eu colo manualmente.
- Testes: migração (ida, volta, idempotência), junção na nuvem, exclusivos, interruptor desligado = jogo igual ao de hoje, partida misturada novo x antigo, travas da conta de teste. Build passando. Nunca publicar se o build ou os testes falharem.

Antes de publicar, me mostre: o texto do aviso, um print da tela de avatar nova e um print do aviso. E me passe o passo a passo: como achar o uid da conta nova, como marcá-la como teste e colocá-la no interruptor, como resgatar o código e como adicionar outro uid depois.
