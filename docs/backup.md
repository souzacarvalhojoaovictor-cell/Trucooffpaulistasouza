# Backup do banco (pedido 170)

- Workflow `.github/workflows/backup-db.yml`: todo dia às 03:17 (Brasília) exporta o Realtime Database inteiro,
  criptografa (AES-256-GCM, senha `BACKUP_PASSWORD`) e grava `backups/AAAA-MM-DD.trb` no repositório PRIVADO `BACKUP_REPO`.
  Mantém os 30 mais recentes (histórico de um commit só). Recusa enviar se o destino não for privado. Falha → e-mail do GitHub.
- Rodar na hora: Actions → "Backup do banco" → Run workflow.

## Restaurar (no seu computador, com Node 20+)
1. Baixe o arquivo `.trb` do repositório privado.
2. `export BACKUP_PASSWORD='...'` e, para o banco real, `export FIREBASE_SERVICE_ACCOUNT="$(cat chave.json)"`.
3. Ver o conteúdo: `node scripts/backup/restore.mjs 2026-12-23.trb --info`
4. Uma conta só: `node scripts/backup/restore.mjs 2026-12-23.trb --user nome --to https://<projeto>-default-rtdb.firebaseio.com`
   (mostra os caminhos; grava só com `--confirm`; o resto do banco não muda).
5. Banco inteiro (substitui tudo): `... --full --to <URL> --confirm`.
- Testar numa cópia: emulador do Firebase (`npx firebase emulators:start --only database`) e `--to "http://127.0.0.1:9000/?ns=copia"`.
  Testado assim em 23/12/2026: banco inteiro igual ao backup; conta única voltou (amizade dos dois lados) sem mexer nas outras; senha errada recusada.
