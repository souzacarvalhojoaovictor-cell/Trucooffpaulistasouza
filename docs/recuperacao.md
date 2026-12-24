# Recuperação de conta (pedido 171)

- **Código**: 16 caracteres, gerado no aparelho na criação da conta (ou no aviso único de contas antigas). No banco só fica `recovery/<uid> = { h: sha256("truco-rec:<uid>:<código>"), at }`. As regras só aceitam gravar um código novo se não houver código ou se o atual já foi usado.
- **Esqueci minha senha**: usuário + código + senha nova. O aparelho deriva a chave do Firebase (PBKDF2, a senha nunca sai do aparelho), criptografa `{código, chave}` com a chave pública `config/recovery/pub` e grava em `resetRequests/<id>`.
- **Servidor**: `.github/workflows/recovery.yml` roda a cada 5 min (`scripts/recovery/run.mjs`) com a credencial de serviço do backup: confere o hash, troca a senha (Identity Toolkit `accounts:update`), marca o código como usado e responde no pedido (`st`). 5 tentativas erradas por usuário em 24 h bloqueiam até o dia seguinte.
- **Chave do servidor**: criada na primeira execução; a privada fica em `recoveryKeys/priv` criptografada com `BACKUP_PASSWORD` (sem regra de leitura: só a credencial de serviço lê).
- **E-mail (opcional)**: só liga com os Secrets SMTP. Ajustes → e-mail → link de confirmação (`#confirmar-email=`); depois o "esqueci" também manda link (`#redefinir=`, vale 1 h). Resposta sempre igual (não revela se a conta tem e-mail).
- **Ferramenta manual**: Painel do Desenvolvedor → "Redefinir senha de uma conta". O servidor só aceita se o pedido vier do uid em `names/souza`.
- Sem contato de suporte no jogo.
