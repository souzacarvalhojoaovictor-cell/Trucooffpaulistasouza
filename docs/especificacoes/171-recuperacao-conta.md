# Pedido 171 — recuperação de conta (texto na íntegra)

Recuperação de conta, decidido:
1. Código de recuperação: gerado na criação da conta (e para contas existentes, num aviso único na próxima abertura). Mostrar com destaque e aviso claro: "Guarde este código. Não compartilhe com ninguém: quem tiver o código pode trocar sua senha. Não nos responsabilizamos por códigos compartilhados. Sem ele não é possível recuperar a conta." Botão para copiar. No banco, só o hash.
2. Tela "Esqueci minha senha": usuário + código → senha nova, feita pelo GitHub Actions com a credencial de serviço (pode levar alguns minutos; mostrar "pedido recebido, sua senha será trocada em instantes"). Limitar tentativas por usuário (contra adivinhação).
3. Depois de usar o código, o jogo oferece gerar um novo. Ao gerar, o antigo é excluído. Só é possível gerar um novo depois de usar o atual.
4. E-mail real opcional nos Ajustes (com verificação): se cadastrado, o "esqueci minha senha" também funciona por link no e-mail. Sem e-mail, tudo funciona normal.
5. Sem contato de suporte no jogo. Ferramenta manual só para mim (souza) redefinir a senha de uma conta, para casos que eu decidir ajudar.
6. () Quem está logado na própria conta pode gerar um código novo nos Ajustes a qualquer momento (invalida o anterior), para o caso de o código ter vazado.
Mesmas credenciais/Secrets do backup. Me passe o passo a passo manual que eu precisar fazer. Pode publicar.
