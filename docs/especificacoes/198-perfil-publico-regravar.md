# Pedido 198 — perfil público não atualiza

Bug: na partida online o visual da Ni aparece certo (kit Primeira Dama etc.), mas no perfil dela pela tela de Amigos aparece tudo padrão, coleção "13/262" (total atual é 273). Ou seja, o perfil público (profiles/uid) dela foi gravado há muito tempo e não atualiza mais.
1) Descubra por que o perfil não é regravado: veja quando o jogo grava o perfil e se a gravação está falhando nas regras do banco (erro engolido). Teste com a conta de um amigo, não só a minha.
2) Corrija para o perfil ser regravado ao abrir o jogo e sempre que mudar item equipado, coleção ou título. Erro de gravação deve aparecer no log/Painel do Desenvolvedor, não ser engolido.
3) Se a causa for regra do banco, me mande o trecho a mudar no database.rules.json (eu colo depois).
4) A tela de Amigos deve ler o perfil atual (sem cache antigo).
Pode publicar o jogo.
