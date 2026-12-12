/**
 * Camada de persistência local, à prova de perda:
 * - formato versionado com migração automática (migrate em store.ts);
 * - antes de migrar de uma versão antiga, guarda uma cópia do save original;
 * - mantém uma cópia de segurança do último save bom (com perfil);
 * - nunca sobrescreve um save com perfil por um save vazio (só o "Resetar progresso" faz isso);
 * - se o save principal estiver corrompido, recupera da cópia de segurança.
 * A sincronização com a conta (repositório de dados no GitHub) fica em cloud.ts.
 */
import { defaultSave, migrate, SCHEMA_VERSION, type SaveData } from './store';

export interface SaveRepository {
  load(): SaveData;
  save(data: SaveData): void;
  reset(): SaveData;
}

export const SAVE_KEY = 'truco-offline:save';
export const BACKUP_KEY = 'truco-offline:save:backup';
export const PRE_MIGRATION_KEY = (v: number) => `truco-offline:save:pre-v${v}`;
export const CORRUPT_KEY = 'truco-offline:save:corrompido';

const hasProfile = (x: unknown): boolean => !!x && typeof x === 'object' && !!(x as { profile?: unknown }).profile;

function parse(raw: string | null | undefined): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined; // corrompido
  }
}

export class LocalSaveRepository implements SaveRepository {
  constructor(private storage: Storage | null = typeof localStorage !== 'undefined' ? localStorage : null) {}

  private get(k: string): string | null {
    try {
      return this.storage?.getItem(k) ?? null;
    } catch {
      return null;
    }
  }
  private set(k: string, v: string): boolean {
    try {
      this.storage?.setItem(k, v);
      return true;
    } catch {
      return false;
    }
  }

  load(): SaveData {
    const raw = this.get(SAVE_KEY);
    let data = parse(raw);
    if (data === undefined || (raw && !hasProfile(data) && hasProfile(parse(this.get(BACKUP_KEY))))) {
      // principal ilegível (ou vazio com backup bom): guarda o que havia e usa a cópia de segurança
      if (raw) this.set(CORRUPT_KEY, raw);
      data = parse(this.get(BACKUP_KEY)) ?? null;
    }
    if (data && typeof data === 'object') {
      const v = Number((data as { version?: number }).version ?? 1);
      if (v < SCHEMA_VERSION && !this.get(PRE_MIGRATION_KEY(v))) this.set(PRE_MIGRATION_KEY(v), JSON.stringify(data));
    }
    let out: SaveData;
    try {
      out = migrate(data);
    } catch {
      // migração falhou: não perde nada; tenta o backup e, em último caso, começa limpo SEM apagar o original
      if (raw) this.set(CORRUPT_KEY, raw);
      try {
        out = migrate(parse(this.get(BACKUP_KEY)) ?? null);
      } catch {
        out = defaultSave();
      }
    }
    if (out.profile) this.set(SAVE_KEY, JSON.stringify(out));
    return out;
  }

  save(data: SaveData): void {
    const prevRaw = this.get(SAVE_KEY);
    const prev = parse(prevRaw);
    // nunca troca um save com perfil por um vazio
    if (!data.profile && hasProfile(prev)) return;
    if (prevRaw && hasProfile(prev)) this.set(BACKUP_KEY, prevRaw);
    this.set(SAVE_KEY, JSON.stringify(data));
  }

  /** Único caminho que apaga o progresso (Configurações → Resetar). A cópia de segurança fica. */
  reset(): SaveData {
    const prevRaw = this.get(SAVE_KEY);
    if (prevRaw && hasProfile(parse(prevRaw))) this.set(BACKUP_KEY, prevRaw);
    try {
      this.storage?.removeItem(SAVE_KEY);
    } catch {
      /* ignore */
    }
    return defaultSave();
  }
}

export const saveRepository: SaveRepository = new LocalSaveRepository();

/** Pede ao navegador armazenamento persistente (reduz o risco de o sistema limpar os dados). */
export function requestPersistentStorage(): void {
  try {
    void navigator.storage?.persist?.();
  } catch {
    /* ignore */
  }
}
