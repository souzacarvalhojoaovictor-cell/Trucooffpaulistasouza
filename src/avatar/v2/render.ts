/** Pedido 227: carrega os modelos do avatar v2 (sob demanda) e entrega a imagem montada. */
import { useEffect, useState } from 'react';
import { composeSvg, type ItemArt, type Look } from './compose';
import { charById } from './catalog';
import { av2Enabled } from './flag';
import { decodeLook, lookFromLegacy } from './save';
import { APP_VERSION } from '../../version';

const BASE = () => `${import.meta.env.BASE_URL}avatars-v2/`;
/**
 * Pedido 265: o service worker guarda esta pasta (CacheFirst). Sem a versão no endereço, o items.json antigo
 * ficava para sempre e os itens novos (dos chefões) eram ignorados: chefe aparecia de camiseta padrão.
 */
const V = `?v=${APP_VERSION}`;
let itemsP: Promise<Record<string, ItemArt>> | null = null;
const tplP = new Map<string, Promise<string>>();
const urls = new Map<string, string>();

const loadItems = () => (itemsP ??= fetch(`${BASE()}items.json${V}`).then((r) => r.json() as Promise<Record<string, ItemArt>>).catch((e) => ((itemsP = null), Promise.reject(e))));
const loadTpl = (id: string) => {
  let p = tplP.get(id);
  if (!p) {
    p = fetch(`${BASE()}${id}.svg${V}`).then((r) => {
      if (!r.ok) throw new Error('avatar v2 ' + id);
      return r.text();
    });
    p.catch(() => tplP.delete(id));
    tplP.set(id, p);
  }
  return p;
};

/** O que o id quer mostrar no sistema novo (null = mostra o avatar antigo). */
export function lookForId(id: string): Look | null {
  if (id.startsWith('v2:')) return decodeLook(id);
  if (!av2Enabled()) return null;
  return lookFromLegacy(id);
}

/** Avatar antigo de reserva (enquanto carrega ou sem o sistema novo): o personagem tem o mesmo id do avatar antigo. */
export const fallbackId = (id: string) => (id.startsWith('v2:') ? id.slice(3).split('.')[0] : id);

export async function lookUrl(look: Look): Promise<string> {
  const key = JSON.stringify(look);
  const hit = urls.get(key);
  if (hit) return hit;
  const meta = charById(look.char);
  if (!meta) throw new Error('personagem desconhecido');
  const [tpl, items] = await Promise.all([loadTpl(look.char), loadItems()]);
  const svg = composeSvg(tpl, meta, look, items);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  urls.set(key, url);
  return url;
}

/** Imagem montada do visual (undefined enquanto carrega). */
export function useLookUrl(look: Look | null): string | undefined {
  const key = look ? JSON.stringify(look) : '';
  const [url, setUrl] = useState<string | undefined>(() => (key ? urls.get(key) : undefined));
  useEffect(() => {
    if (!look) return setUrl(undefined);
    const hit = urls.get(key);
    if (hit) return setUrl(hit);
    let alive = true;
    lookUrl(look).then((u) => alive && setUrl(u), () => undefined);
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return url;
}
