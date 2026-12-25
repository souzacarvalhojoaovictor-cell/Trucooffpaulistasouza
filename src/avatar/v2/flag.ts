/**
 * Pedido 227 — interruptor do avatar v2 e conta de teste.
 *
 * COMO EDITAR (só esta lista; depois build + publicar):
 * - AV2_UIDS: contas (uid) que usam o avatar novo. Quem não está aqui joga exatamente como antes.
 * - TEST_UIDS: contas marcadas como CONTA DE TESTE (travas abaixo). Toda conta de teste já entra no avatar novo.
 * - AV2_FOR_ALL: ligado para todos (pedido 256, decisão do dono do jogo ciente do risco sem backup diário),
 *   inclusive quem joga sem conta.
 * - AV2_ROLLBACK: VOLTA GERAL. true = todo mundo volta para o avatar antigo na próxima abertura (nada se perde:
 *   o save antigo nunca foi apagado e o avatar novo pode ser religado depois). Vale mais que AV2_FOR_ALL e AV2_UIDS.
 *
 * Travas da conta de teste: sem online público (só sala privada por código), Jornada travada na fase 10,
 * eventos só na primeira fase, sem loja, sem resgatar códigos (só o código de teste), sem presentear,
 * fora de rankings, estatísticas públicas e contadores.
 */
export const AV2_FOR_ALL = true;

/** Volta geral (rollback): true = quem tem o avatar novo volta para o antigo na próxima abertura (nada se perde). */
export const AV2_ROLLBACK = false;

export const AV2_UIDS: string[] = [
  // 'uid-da-conta-souza',
];

export const TEST_UIDS: string[] = [
  'ceNPAXGhZHcbXaOq3UT6rUPgfLM2', // conta de teste (usuário "teste")
];

let uid: string | null = null;
/** Só no servidor de desenvolvimento (nunca no jogo publicado): liga para conferir telas e prints. */
const devOn = () => !!import.meta.env?.DEV && typeof localStorage !== 'undefined' && localStorage.getItem('truco:av2-dev') === '1';
/** O app chama ao abrir e a cada entrada/saída de conta. */
export function setFlagUid(u: string | null | undefined) {
  uid = u ?? null;
}
export const flagUid = () => uid;

/** O avatar novo está ligado para esta conta? (sem conta = desligado) */
export function av2Enabled(u: string | null = uid): boolean {
  if (rollback()) return false;
  if (devOn()) return true;
  if (forAll()) return true;
  if (!u) return false;
  return AV2_UIDS.includes(u) || TEST_UIDS.includes(u);
}

/** Só para os testes: simula outros valores dos interruptores (o jogo publicado usa as constantes acima). */
let over: { forAll?: boolean; rollback?: boolean } = {};
export function setAv2FlagsForTest(o: { forAll?: boolean; rollback?: boolean }) {
  over = o;
}
const forAll = () => over.forAll ?? AV2_FOR_ALL;
/** Volta geral ligada? (o App devolve o avatar antigo a quem tem o novo) */
export const rollback = () => over.rollback ?? AV2_ROLLBACK;

/** Esta conta é a CONTA DE TESTE? */
export function isTestAccount(u: string | null = uid): boolean {
  return !!u && TEST_UIDS.includes(u);
}

/** Conta de teste: Jornada travada na fase 10. */
export const TEST_MAX_LEVEL = 10;
