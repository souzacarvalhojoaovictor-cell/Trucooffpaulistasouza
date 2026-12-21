import { itemById, isDama, isFundador, isMythic } from '../state/catalog';

/**
 * Pedido 73 (3.3): vitrine de mítico. Quem tem item mítico EQUIPADO ganha um brilho discreto
 * no avatar (mesa, sala online e perfil). Primeira Dama tem o brilho próprio (só aparece
 * quando a peça chega até aqui, isto é, quando ela está presente).
 */
export function mythicGlowClass(ids: (string | undefined | null)[]): string {
  const items = ids.filter(Boolean).map((id) => itemById(id!));
  if (items.some((it) => isDama(it))) return 'showcase-glow showcase-dama';
  if (items.some((it) => isFundador(it))) return 'showcase-glow showcase-fundador';
  if (items.some((it) => isMythic(it))) return 'showcase-glow showcase-mythic';
  return '';
}

/** Brilho a partir do visual de um jogador na mesa/sala (todas as peças equipadas + avatar). */
export function lookGlowClass(look: object | null | undefined, avatar?: string): string {
  const ids = Object.values(look ?? {}).filter((v): v is string => typeof v === 'string');
  return mythicGlowClass([...ids, avatar ? `avatar:${avatar}` : null]);
}
