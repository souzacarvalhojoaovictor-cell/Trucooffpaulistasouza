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

  /** Tempo máximo de resposta do worker (pedido 67): o celular pode matar o worker em segundo plano
   *  sem avisar; aí a resposta nunca chega e o bot ficava parado para sempre. */
  timeoutMs = 3500;

  /** Descarta um worker que parou de responder (o próximo pedido cria outro). */
  private dropWorker() {
    try {
      this.worker?.terminate();
    } catch {
      /* já morto */
    }
    this.worker = null;
    for (const p of this.pending.values()) p.reject(new Error('worker sem resposta'));
    this.pending.clear();
  }

  decide(input: BotInput): Promise<BotDecision> {
    const w = this.getWorker();
    if (!w) return Promise.resolve().then(() => decide(input));
    const id = ++this.seq;
    return new Promise<BotDecision>((resolve, reject) => {
      const timer = setTimeout(() => {
        if (!this.pending.has(id)) return;
        console.warn('[bots] worker sem resposta; decidindo aqui mesmo');
        this.dropWorker();
      }, this.timeoutMs);
      this.pending.set(id, {
        resolve: (d) => {
          clearTimeout(timer);
          resolve(d);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      w.postMessage({ id, input });
    }).catch(() => decide(input));
  }
}

export const botClient = new BotClient();
