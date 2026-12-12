/**
 * Camada de persistência isolada. Hoje só local (localStorage); a parte 2
 * (conta Google + nuvem) acrescenta outra implementação sem mexer no resto.
 */
import { defaultSave, migrate, type SaveData } from './store';

export interface SaveRepository {
  load(): SaveData;
  save(data: SaveData): void;
  reset(): SaveData;
}

export const SAVE_KEY = 'truco-offline:save';

export class LocalSaveRepository implements SaveRepository {
  constructor(private storage: Storage | null = typeof localStorage !== 'undefined' ? localStorage : null) {}

  load(): SaveData {
    try {
      const raw = this.storage?.getItem(SAVE_KEY);
      return migrate(raw ? JSON.parse(raw) : null);
    } catch {
      return defaultSave();
    }
  }

  save(data: SaveData): void {
    try {
      this.storage?.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      /* armazenamento cheio/indisponível: segue sem salvar */
    }
  }

  reset(): SaveData {
    try {
      this.storage?.removeItem(SAVE_KEY);
    } catch {
      /* ignore */
    }
    return defaultSave();
  }
}

export const saveRepository: SaveRepository = new LocalSaveRepository();
