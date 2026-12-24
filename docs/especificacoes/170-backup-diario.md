# Pedido 170 — backup diário do banco (texto na íntegra)

Backup diário do banco (Firebase Realtime DB), sem plano pago:
- Workflow do GitHub Actions agendado todo dia de madrugada (horário de Brasília) que exporta o banco inteiro (contas, saves, amigos, duelos, coleção) via credencial de serviço guardada em Secrets.
- O arquivo é criptografado (senha em Secret) e enviado para um repositório PRIVADO separado (ex.: truco-backups). Nunca no repositório público do jogo.
- Manter os últimos 30 dias (apagar os mais antigos).
- Script de restauração documentado: restaurar o banco inteiro de uma data, ou só uma conta específica (para casos individuais). Testar a restauração uma vez numa cópia, sem mexer no banco real.
- Me avise se o backup falhar (e-mail do GitHub já basta).
Me diga o passo a passo do que eu preciso fazer manualmente (criar o repositório privado, gerar a credencial no Firebase, cadastrar os Secrets). Pode publicar o workflow.
