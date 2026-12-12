/// <reference lib="webworker" />
/** Web Worker dos bots: roda o Monte Carlo fora da thread da UI. Recebe só PlayerView. */
import { decide, type BotInput } from './ai';

self.onmessage = (e: MessageEvent<{ id: number; input: BotInput }>) => {
  const { id, input } = e.data;
  try {
    const out = decide(input);
    (self as unknown as Worker).postMessage({ id, out });
  } catch (err) {
    (self as unknown as Worker).postMessage({ id, error: String(err) });
  }
};
