import type { Rng } from '../engine/rng';
import { AVATARS } from './catalog';

/** Cosméticos visíveis de um jogador na mesa. */
export interface BotLook {
  avatar: string;
  frame: string;
  nameFx: string;
  kit: string;
  /** Desenho do kit em cada manilha (ouros, espadas, copas, paus). */
  kitMap: [number, number, number, number] | null;
}

/** Cosméticos dos bots conforme o lobby (preenchido na fase de loja). */
export function botCosmetics(_stake: number | null, rng: Rng, used: Set<string>): BotLook {
  const free = AVATARS.filter((a) => !used.has(a));
  const avatar = free[Math.floor(rng() * free.length)] ?? AVATARS[0];
  return { avatar, frame: 'frame:nenhuma', nameFx: 'name:padrao', kit: 'kit:classico', kitMap: null };
}
