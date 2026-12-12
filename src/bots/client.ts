/** Cliente do worker dos bots, com fallback síncrono se Workers não estiverem disponíveis. */
import { decide, type BotDecision, type BotInput } from './ai';

type Pending = { resolve: (d: BotDecision) => void; reject: (e: unknown) => void };

class BotClient {
  private worker: Worker | null = null;
  private seq = 0;
  private pending = new Map<number, Pending>();
  private failed = false;

  private getWorker(): Worker | null {
    if (this.failed || typeof Worker === 'undefined') return null;
    if (!this.worker) {
      try {
        this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
        this.worker.onmessage = (e: MessageEvent<{ id: number; out?: BotDecision; error?: string }>) => {
          const p = this.pending.get(e.data.id);
          if (!p) return;
          this.pending.delete(e.data.id);
          if (e.data.out) p.resolve(e.data.out);
          else p.reject(new Error(e.data.error));
        };
        this.worker.onerror = () => {
          this.failed = true;
          for (const p of this.pending.values()) p.reject(new Error('worker falhou'));
          this.pending.clear();
        };
      } catch {
        this.failed = true;
        return null;
      }
    }
    return this.worker;
  }

  decide(input: BotInput): Promise<BotDecision> {
    const w = this.getWorker();
    if (!w) return Promise.resolve(decide(input));
    const id = ++this.seq;
    return new Promise<BotDecision>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      w.postMessage({ id, input });
    }).catch(() => decide(input));
  }
}

export const botClient = new BotClient();
