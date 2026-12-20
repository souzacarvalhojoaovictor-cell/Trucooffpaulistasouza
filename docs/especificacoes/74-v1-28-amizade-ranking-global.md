# PEDIDO v1.28 — Correções + Pedidos de amizade + Ranking global

## Regras de execução
- Siga o CLAUDE.md: sem narrar, relatório final condensado, sem prints.
- Testes só da lógica nova ou corrigida.
- Publique a versão com branch/tag de backup, como de costume.
- Não commite o zip do resumo nem os códigos de presente.

---

## PARTE A — Correções rápidas

1. **"Decide você" no 1x1, de novo.** A tela onde vi o bug (Jornada, fase 48 "Primeira surpresa", 1x1) veio do resumo da **v1.26.2**, que era a versão atual na época, então não era app desatualizado. Rastreie o caminho **específico dessa fase**: modificadores, regra especial, chefão, qualquer coisa que monte a partida por outro fluxo. Confira também todas as fases 1x1 da Jornada e o duelo fantasma. Crie um teste que monte exatamente a fase 48 e garanta que a votação nunca aparece. Se não achar nada, diga no relatório qual caminho foi verificado.
2. **Mesa em tela larga:** as cartas jogadas no centro também têm que crescer no modo largo (deitado, a partir de 900px), aproveitando o espaço livre, como no celular. Não mexer no painel lateral que já existe.

---

## PARTE B — Pedidos de amizade + Ranking global

**Base:** fazer em cima do **Firebase** (o mesmo do online v1), não do repositório truco-saves. O Firebase ainda não está configurado (vou fazer amanhã). Deixe o código pronto e, enquanto o Firebase não estiver configurado, o jogo continua funcionando como hoje, sem quebrar nada. No relatório, liste o que eu preciso configurar no Firebase pra ativar.

### B.1 Pedidos de amizade
Hoje adicionar alguém vira amizade na hora. Mudar para:
- **Enviar pedido:** pelo nome de usuário/código do jogador. O outro só vira amigo depois de **aceitar**.
- **Aba "Pendentes"** dentro de Amigos, com duas listas:
  - **Recebidos:** botões Aceitar e Recusar;
  - **Enviados:** botão Cancelar.
- Badge com o número de pedidos recebidos no botão Amigos do menu.
- Recusar não avisa quem enviou (o pedido só some).
- Remover amigo tira dos dois lados.
- Limites: não dá pra mandar pedido pra si mesmo, nem pedido duplicado, nem pra quem já é amigo. Se A e B mandarem pedido um pro outro, viram amigos automaticamente.
- **Migração:** quem já é amigo hoje continua amigo.

### B.2 Ranking global
- Nova aba **Global** no ranking, ao lado de Amigos, com **todos os jogadores** que têm conta.
- Ordenar por pontos do Ranqueado. Desempate: vitórias; depois, quem chegou primeiro.
- Mostrar o **top 100** e a **posição do próprio jogador** fixa no rodapé, mesmo se estiver fora do top 100.
- Cada linha: posição, avatar, título, nome, divisão, pontos. Top 3 com destaque (ouro, prata, bronze).
- Tocar numa linha abre o perfil (só leitura) com o botão "Enviar pedido de amizade".
- **Primeira Dama:** segue a regra de sempre, os itens dela não aparecem no ranking para os outros.
- Tem que aguentar crescer (amigos de amigos): ler só o top 100 e a linha do jogador, nunca baixar a lista inteira.

### B.3 Segurança (obrigatório, vão entrar jogadores desconhecidos)
- Nenhum token, senha ou chave secreta no código publicado no GitHub Pages.
- Regras do Firebase:
  - cada jogador só escreve **os próprios dados**;
  - pedido de amizade só é criado pelo remetente e só é aceito pelo destinatário;
  - os pontos do ranking não podem ser editados livremente pelo jogo. Valide nas regras: a variação fica dentro do limite de uma partida.
- No relatório, explique em 3 linhas como as regras protegem o ranking.

---

## Relatório final (curto)
- **Parte A:** o que foi achado e corrigido (1 linha cada).
- **Parte B:** o que ficou pronto e o passo a passo do que eu preciso configurar no Firebase.
- Versão publicada.
