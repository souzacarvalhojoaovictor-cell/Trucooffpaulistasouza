/**
 * Pedido 198: falhas de gravação na nuvem (save, perfil público, ranking) não são mais engolidas.
 * Ficam num registro deste aparelho (últimas 30), vão para o console e, quando a conta conecta,
 * são enviadas para `syncErrors/<uid>` (o Painel do Desenvolvedor lê de lá).
 */
export interface SyncErr {
  at: string;
  where: string;
  msg: string;
  v?: string;
  sent?: boolean;
}
const KEY = 'truco:sync-log';

export function syncLog(): SyncErr[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]') as SyncErr[];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function store(l: SyncErr[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(l.slice(-30)));
  } catch {
    /* ignore */
  }
}

export function errText(e: unknown): string {
  if (e && typeof e === 'object') {
    const o = e as { code?: string; message?: string };
    return [o.code, o.message].filter(Boolean).join(': ').slice(0, 240) || String(e).slice(0, 240);
  }
  return String(e).slice(0, 240);
}

export function logSyncError(where: string, e: unknown, version?: string): void {
  const item: SyncErr = { at: new Date().toISOString(), where, msg: errText(e), v: version };
  // eslint-disable-next-line no-console
  console.error(`[sync] ${where}:`, e);
  store([...syncLog(), item]);
  try {
    window.dispatchEvent(new CustomEvent('truco:sync-error', { detail: item }));
  } catch {
    /* ignore */
  }
}

/** Envia os erros ainda não enviados (best effort: falhar aqui não gera outro erro). */
export async function flushSyncLog(db: { uid: string; update: (v: Record<string, unknown>) => Promise<void> }, user: string): Promise<void> {
  const l = syncLog();
  const todo = l.filter((x) => !x.sent);
  if (!todo.length) return;
  const up: Record<string, unknown> = {};
  for (const x of todo) up[`syncErrors/${db.uid}/${Date.parse(x.at) || Date.now()}`] = { u: user, at: x.at, where: x.where, msg: x.msg, v: x.v ?? null };
  try {
    await db.update(up);
    store(l.map((x) => ({ ...x, sent: true })));
  } catch {
    /* regra ainda não colada ou sem conexão: fica no aparelho */
  }
}
