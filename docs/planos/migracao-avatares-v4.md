# Plano de migração — avatares antigos → personagens + itens (v4)

> **Pedido 227 — implementado no código, desligado por interruptor** (`src/avatar/v2/`). Diferença do plano abaixo: o save antigo
> não muda — `profile.avatar` e os `avatar:*` continuam iguais (versões antigas seguem lendo); o novo fica em `av2`
> (personagens, itens, visual em uso, aviso) + `legacyAvatars`. Passo a passo: `docs/planos/avatar-v2-passo-a-passo.md`.
>
> **Status: ligar para todos BLOQUEADO.** Só roda depois que o backup diário estiver funcionando e você aprovar a tabela v4.
> Nada disto está no jogo nem nos saves.

## 1. O que muda no save (schema 5 → 6)

| Hoje | Depois |
|---|---|
| `profile.avatar = "av13"` | `profile.avatar = "char:av13"` (o personagem, sem raridade) |
| `owned: ["avatar:av13", ...]` | `owned: ["char:av13", "item:cabeca:gorro-la", "item:roupa:xadrez", ...]` |
| — | `equipped.head`, `equipped.face`, `equipped.outfit` (um item por encaixe, todos opcionais) |
| — | `legacyAvatars` (cópia do que existia antes, para poder voltar) |
| — | `avatarV4: true` (marca que a migração já rodou) |

- Personagem: pele, rosto, cabelo e barba fixos, com camiseta branca ou preta como roupa base.
- Itens: cada item tem UMA raridade só (pedido 222). Quando o mesmo item aparecia em raridades diferentes, cada raridade virou uma variação com visual próprio (ex.: Gorro de lã liso = comum, Gorro de lã listrado = incomum). Lista final em `docs/planos/itens-avatares-v7.md`.
- Rostos: Padrão, Delicado e Suave são unissex; o rosto de maxilar marcado é só masculino (pedido 223).

## 2. Cópia de segurança dentro do próprio save

Antes de mudar qualquer campo, o jogo grava:

```
legacyAvatars = {
  schema: 5,
  takenAt: "<data>",
  profileAvatar: "av13",
  owned: ["avatar:av13", "avatar:av02", ...],   // só as entradas avatar:*
  equipped: { ...equipped de antes }
}
```

- A cópia é gravada uma única vez. Se `legacyAvatars` já existir, ela nunca é sobrescrita.
- A cópia vai junto na sincronização da nuvem. Ao juntar dois aparelhos, vale a cópia mais antiga.

## 3. Conversão (função pura, com testes)

1. Se `avatarV4` já for `true`, o jogo não faz nada (a migração roda uma vez só).
2. Grava `legacyAvatars` (passo 2).
3. Para cada `avatar:X` em `owned`:
   - adiciona `char:X`;
   - adiciona os itens de X, conforme a tabela v4 e a lista de itens v5;
   - item que já está em `owned` não é adicionado de novo: quem tinha vários avatares com o mesmo item recebe esse item uma vez só.
4. As entradas antigas `avatar:*` continuam em `owned`. Só deixam de aparecer na interface, para a volta ser possível.
5. `profile.avatar` passa a ser `char:<avatar em uso>`.
6. Equipa os itens do avatar que estava em uso, para o visual continuar igual ao de antes.
7. Fundador e Primeira Dama:
   - os itens continuam exclusivos;
   - quem não tem não vê esses itens em lugar nenhum, nem nos contadores;
   - bots nunca usam esses itens.
8. Itens míticos de conquista vão só para quem conquistou.
9. Marca `avatarV4 = true` e sobe `version` para 6.

## 4. Volta (rollback)

A função `restoreLegacyAvatars(save)`:

- devolve `profile.avatar`, as entradas `avatar:*` e o `equipped` gravados em `legacyAvatars`;
- mantém tudo o que o jogador ganhou depois da migração (moedas, itens, progresso), porque nunca se troca progresso maior por menor;
- marca `avatarV4 = false`.

Ela também pode rodar remotamente: uma versão do app com um interruptor desliga a v4 e restaura todos os saves.

## 5. Nuvem e vários aparelhos

- Ao juntar dois saves: `owned` é a união dos dois, e `legacyAvatars` é o mais antigo.
- Se um aparelho estiver na v4 e outro não, a migração roda também no outro antes de juntar.
- O jogo nunca grava na nuvem um save com menos progresso do que o que já está lá.

## 6. Testes antes de liberar

- Os 60 comuns e os 12 especiais: cada id vira o personagem e os itens certos.
- Vários avatares com o mesmo item: o item aparece uma vez só em `owned`.
- A migração é idempotente: rodar duas vezes dá o mesmo resultado.
- Migrar, depois voltar, tem que dar o save original. Isso vale também com progresso novo no meio, que deve ser mantido.
- Junção na nuvem entre um save v4 e um save v5.
- Fundador e PD continuam invisíveis para quem não tem e nunca aparecem nos bots.
- Um save corrompido ou parcial não quebra o jogo e fica sem migrar.

## 7. Liberação

1. O backup diário precisa estar rodando há alguns dias, com restauração testada.
2. Publicar a versão com a v4 **desligada**: o código vai, mas não roda.
3. Ligar para uma conta de teste e conferir.
4. Ligar para todos. A cópia `legacyAvatars` fica no save por pelo menos 90 dias.
