import { grantChest } from './chests';
import { claimed, record } from './rewards';
import type { SaveData } from './store';

/** Pedido 169: quem cria a conta ganha um baú, uma única vez (registro no save; resgates se juntam entre aparelhos). */
export const ACCOUNT_CHEST = 'conta:bau-criacao';
const DISMISS_KEY = 'truco:convite-conta';
const EVERY_MS = 3 * 86_400_000;

export function claimAccountChest(s: SaveData): SaveData {
  if (claimed(s, ACCOUNT_CHEST)) return s;
  return record(grantChest(s, 'raro', 'Conta criada'), ACCOUNT_CHEST);
}

/** Convite discreto: sem conta, depois de algumas partidas, no máximo a cada 3 dias (fechar adia 3 dias). */
export function shouldInvite(s: SaveData, hasAccount: boolean, now = Date.now(), lastShown = readShown()): boolean {
  if (hasAccount || !s.profile || claimed(s, ACCOUNT_CHEST)) return false;
  const games = Object.values(s.stats ?? {}).reduce((n, m) => n + (m?.games ?? 0), 0);
  return games >= 2 && now - lastShown >= EVERY_MS;
}
function readShown(): number {
  try {
    return Number(localStorage.getItem(DISMISS_KEY) ?? 0);
  } catch {
    return 0;
  }
}
export function dismissInvite(now = Date.now()) {
  try {
    localStorage.setItem(DISMISS_KEY, String(now));
  } catch {
    /* ignore */
  }
}
