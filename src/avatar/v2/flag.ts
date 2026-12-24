/**
 * Pedido 227 — interruptor do avatar v2 e conta de teste.
 *
 * COMO EDITAR (só esta lista; depois build + publicar):
 * - AV2_UIDS: contas (uid) que usam o avatar novo. Quem não está aqui joga exatamente como antes.
 * - TEST_UIDS: contas marcadas como CONTA DE TESTE (travas abaixo). Toda conta de teste já entra no avatar novo.
 * - AV2_FOR_ALL: ligar para todos. BLOQUEADO até o backup diário estar rodando — deixe false.
 *
 * Travas da conta de teste: sem online público (só sala privada por código), Jornada travada na fase 10,
 * eventos só na primeira fase, sem loja, sem resgatar códigos (só o código de teste), sem presentear,
 * fora de rankings, estatísticas públicas e contadores.
 */
export const AV2_FOR_ALL = false;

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
  if (devOn()) return true;
  if (!u) return false;
  return AV2_FOR_ALL || AV2_UIDS.includes(u) || TEST_UIDS.includes(u);
}

/** Esta conta é a CONTA DE TESTE? */
export function isTestAccount(u: string | null = uid): boolean {
  return !!u && TEST_UIDS.includes(u);
}

/** Conta de teste: Jornada travada na fase 10. */
export const TEST_MAX_LEVEL = 10;
