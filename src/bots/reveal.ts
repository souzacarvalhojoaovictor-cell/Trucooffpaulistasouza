/**
 * Bot mostrando a mão no fim (pedido 35): tem que ser raro.
 * - no máximo 1 vez a cada 3 partidas por bot (memória salva no aparelho, pelo nome do bot);
 * - nunca em duas mãos seguidas da mesma partida (controlado pela partida);
 * - chance baixa: ~10% depois de um blefe que fez o adversário correr, ~5% ao vencer com carta forte;
 * - personalidade: Zoeiro mostra um pouco mais, Calculista quase nunca;
 * - Difícil e Mestre mostram ainda menos (não entregam o estilo).
 * A mensagem "Era blefe!" só sai junto com a revelação, então segue a mesma raridade.
 */
import type { Level } from './ai';

export type Persona = 'zoeiro' | 'normal' | 'calculista';
export type RevealKind = 'bluff' | 'strong';

export const REVEAL_BASE: Record<RevealKind, number> = { bluff: 0.1, strong: 0.05 };
export const PERSONA_MULT: Record<Persona, number> = { zoeiro: 1.5, normal: 1, calculista: 0.15 };
export const LEVEL_MULT: Record<Level, number> = { facil: 1, medio: 1, dificil: 0.5, mestre: 0.3, lenda: 0.2 };
/** Partidas entre duas revelações do mesmo bot. */
export const MATCHES_BETWEEN = 3;

/** Personalidade fixa de cada bot (pelo nome): ~30% Zoeiro, ~50% Normal, ~20% Calculista. */
export function personaOf(name: string): Persona {
  let h = 2166136261;
  for (const ch of name) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const k = (h >>> 0) % 10;
  return k < 3 ? 'zoeiro' : k < 8 ? 'normal' : 'calculista';
}

export function revealChance(kind: RevealKind, persona: Persona, level: Level): number {
  return REVEAL_BASE[kind] * PERSONA_MULT[persona] * LEVEL_MULT[level];
}

interface MemoryData {
  match: number;
  last: Record<string, number>;
}
const KEY = 'truco-offline:revelacoes';

/** Memória entre partidas: em que partida cada bot mostrou a mão pela última vez. */
export class RevealMemory {
  private data: MemoryData;
  constructor(private store: Pick<Storage, 'getItem' | 'setItem'> | null = safeStorage()) {
    let d: MemoryData = { match: 0, last: {} };
    try {
      const raw = store?.getItem(KEY);
      if (raw) {
        const j = JSON.parse(raw) as Partial<MemoryData>;
        d = { match: Number(j.match) || 0, last: j.last && typeof j.last === 'object' ? j.last : {} };
      }
    } catch {
      /* memória corrompida: começa de novo */
    }
    this.data = d;
  }
  private persist() {
    try {
      this.store?.setItem(KEY, JSON.stringify(this.data));
    } catch {
      /* sem armazenamento */
    }
  }
  matchStart() {
    this.data.match++;
    // esquece quem já pode de novo (a lista não cresce para sempre)
    for (const [n, m] of Object.entries(this.data.last)) if (this.data.match - m >= MATCHES_BETWEEN) delete this.data.last[n];
    this.persist();
  }
  canReveal(name: string): boolean {
    const m = this.data.last[name];
    return m === undefined || this.data.match - m >= MATCHES_BETWEEN;
  }
  used(name: string) {
    this.data.last[name] = this.data.match;
    this.persist();
  }
}

function safeStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
