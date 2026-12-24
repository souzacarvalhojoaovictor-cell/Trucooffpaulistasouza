# Economia (regras fixas)
- Sem preâmbulo, sem recapitular, sem narrar passos. Status entre etapas: no máx. 1 linha, só quando mudar de etapa.
- Relatório final: lista curta. Não repetir o pedido. Não listar arquivos alterados.
- Não reler arquivo já lido na sessão, a não ser que tenha mudado. Ler só o trecho necessário (offset/limit, grep antes de abrir).
- Procurar com grep/rg direcionado; nunca varrer o repositório inteiro.
- Testes: rodar só os testes do que mudou durante o trabalho. Suíte completa + build UMA vez, no final, antes de publicar.
- Saída de comandos: sempre filtrada (tail -20, grep "fail|error", --silent, --reporter=dot). Nunca despejar log inteiro.
- Prints: só quando o pedido mandar. Não abrir/olhar os prints gerados, a não ser que o pedido peça conferência visual. Gerar em folha de contato (vários quadros numa imagem) quando possível.
- Nada de servidor de dev, Playwright ou navegador para conferir coisa que um teste ou leitura de código resolve.
- Não reescrever arquivo inteiro para mudar pouco: editar só o trecho.
- Dúvida pequena: decidir pelo mais simples e anotar no relatório; dúvida grande: perguntar antes de gastar.
- Desempenho: basta não travar (não otimizar FPS).

# Projeto
- Começo de sessão: ler `docs/ESTADO.md` (estado e prioridades) e `docs/MAPA.md` (onde fica cada coisa).
  Especificações completas em `docs/especificacoes/` (README é o índice): abrir só a do pedido em questão.
- Cada pedido novo: salvar o texto na íntegra em `docs/especificacoes/NN-*.md` + linha no índice.
- Ao fim de cada pedido: atualizar `docs/ESTADO.md` em poucas linhas.
- Testes: `npx vitest run <arquivos>`; tipos: `npx tsc --noEmit -p .`; build: `npm run build`.
- REGRA FIXA (pedido 209): nunca enviar/publicar com build ou testes falhando. Antes de cada push: `npx vitest run` + `npm run build`, tudo verde. Trava automática: `.githooks/pre-push` (ativar com `git config core.hooksPath .githooks`); o deploy no GitHub também roda testes + build antes de publicar. Nunca usar `--no-verify`.
- Publicar (só com aprovação quando o pedido exigir): subir APP_VERSION em `src/version.ts`, linha em "Versões"
  do README, build, commit, `git push origin main` e `main:refs/heads/vX.Y.Z` (tags não sobem; a versão vira ramo).
  O GitHub Pages publica só a partir de main; conferir com `gh run list -L 1`.
- Commit ao fim de cada fase/ajuste, mensagem clara.

# Segurança (sempre)
- Nenhum token, senha, chave ou código de presente em claro no repositório (só hashes). Nada do scratchpad vai para commit.
- Nunca alterar saves sem migração; nunca sobrescrever progresso maior com menor.
- Primeira Dama e Fundador: itens invisíveis/exclusivos para quem não tem (nem em contadores).
