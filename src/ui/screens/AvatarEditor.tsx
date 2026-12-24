/**
 * Pedidos 232/233: editor do avatar novo dentro da Coleção (aba Avatares, só para contas no v2).
 * Em cima o avatar montado grande com a prévia do que foi tocado + "Equipar"; abas Personagens | Cabeça | Rosto | Roupa;
 * cada aba com o botão único de filtro (raridade, ordenar, tenho/não tenho). Cards com o fundo da raridade (personagens
 * sem raridade); primeiro os que tenho, depois "Não encontrados" apagado. Itens de conjunto ganham a etiqueta
 * "Conjunto X a/b", que abre o conjunto inteiro. Exclusivos (Fundador / Primeira Dama) invisíveis para quem não tem.
 */
import { useEffect, useRef, useState } from 'react';
import { CheckCircle, Funnel, LockSimple } from '@phosphor-icons/react';
import { Avatar, Modal, RarityTag } from '../common';
import { RARITY_RANK, type Rarity } from '../../state/catalog';
import { DEFAULT_FILTER, type InvFilter, type SortKey } from '../../state/invFilter';
import type { SaveData } from '../../state/store';
import { CHARS, EXCLUSIVE_CHARS, EXCLUSIVE_ITEMS, ITEMS, charById, charRarity, v2ItemById } from '../../avatar/v2/catalog';
import { encodeLook, equipItem, setLook } from '../../avatar/v2/save';
import type { Look, Slot } from '../../avatar/v2/compose';
import { FilterSheet } from './Inventory';

type Tab = 'char' | Slot;
export const AV2_TABS: [Tab, string][] = [
  ['char', 'Personagens'],
  ['head', 'Cabeça'],
  ['face', 'Rosto'],
  ['outfit', 'Roupa'],
];
const SORTS: { id: SortKey; label: string }[] = [
  { id: 'raridade-asc', label: 'Raridade: menor → maior (padrão)' },
  { id: 'raridade-desc', label: 'Raridade: maior → menor' },
  { id: 'nome', label: 'Nome (A–Z)' },
];
const GROUPS = [
  { id: 'todos', label: 'Todos' },
  { id: 'tenho', label: 'Tenho' },
  { id: 'nao', label: 'Não tenho' },
];
const RESET: InvFilter = { ...DEFAULT_FILTER, sort: 'raridade-asc' };

import { AV2_SETS, SET_OF, type Av2Set } from '../../avatar/v2/sets';
export { AV2_SETS, type Av2Set };

interface Entry {
  id: string;
  name: string;
  rarity: Rarity | null;
  own: boolean;
}

export function AvatarEditor({ save, update, flash }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; flash: (t: string) => void }) {
  const [tab, setTab] = useState<Tab>('head');
  const [filters, setFilters] = useState<Record<Tab, InvFilter>>({ char: RESET, head: RESET, face: RESET, outfit: RESET });
  const [sheet, setSheet] = useState(false);
  const [sel, setSel] = useState<{ tab: Tab; id: string | null } | null>(null);
  const [setOpen, setSetOpen] = useState<Av2Set | null>(null);
  // pedido 237: ao rolar, a prévia encolhe e fica fixa no topo
  const heroRef = useRef<HTMLDivElement>(null);
  const [mini, setMini] = useState(false);
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setMini(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const av = save.av2;
  if (!av) return null;
  const eq = av.eq;
  const frame = save.equipped.frame;
  const hasChar = (id: string) => av.chars.includes(id);
  const hasItem = (id: string) => av.items.includes(id);
  const f = filters[tab];

  const entries: Entry[] =
    tab === 'char'
      ? CHARS.filter((c) => !EXCLUSIVE_CHARS.has(c.id) || hasChar(c.id)).map((c) => ({ id: c.id, name: c.name, rarity: charRarity(c.id), own: hasChar(c.id) }))
      : ITEMS.filter((i) => i.slot === tab && (!EXCLUSIVE_ITEMS.has(i.id) || hasItem(i.id))).map((i) => ({ id: i.id, name: i.name, rarity: i.rarity, own: hasItem(i.id) }));
  const rk = (e: Entry) => (e.rarity ? RARITY_RANK[e.rarity] : 0);
  const cmp = (a: Entry, b: Entry) =>
    f.sort === 'nome' ? a.name.localeCompare(b.name, 'pt-BR') : f.sort === 'raridade-desc' ? rk(b) - rk(a) || a.name.localeCompare(b.name, 'pt-BR') : rk(a) - rk(b) || a.name.localeCompare(b.name, 'pt-BR');
  const shown = entries.filter((e) => (!f.rarities.length || !e.rarity || f.rarities.includes(e.rarity)) && (f.group === 'tenho' ? e.own : f.group === 'nao' ? !e.own : true));
  const mine = shown.filter((e) => e.own).sort(cmp);
  const missing = shown.filter((e) => !e.own).sort(cmp);
  const nActive = (f.rarities.length ? 1 : 0) + (f.sort !== RESET.sort ? 1 : 0) + (f.group !== 'todos' ? 1 : 0);
  const haveN = entries.filter((e) => e.own).length;

  // prévia: o que foi tocado por cima do que está equipado
  const preview: Look = sel ? (sel.tab === 'char' ? { ...eq, char: sel.id ?? eq.char } : { ...eq, [sel.tab]: sel.id }) : eq;
  const selEntry = sel && sel.id ? (sel.tab === 'char' ? charById(sel.id) : v2ItemById(sel.id)) : null;
  const selOwn = !sel ? true : sel.id === null ? true : sel.tab === 'char' ? hasChar(sel.id) : hasItem(sel.id);
  const selWorn = !sel ? true : sel.tab === 'char' ? eq.char === sel.id : (eq[sel.tab] ?? null) === sel.id;
  const selSet = sel?.id && sel.tab !== 'char' ? SET_OF.get(sel.id) : undefined;

  const equip = () => {
    if (!sel || !selOwn || selWorn) return;
    if (sel.tab === 'char') update((s) => setLook(s, { ...s.av2!.eq, char: sel.id! }));
    else update((s) => equipItem(s, sel.tab as Slot, sel.id));
    flash(sel.id ? `Equipado: ${selEntry?.name ?? ''}` : 'Item tirado');
  };
  const setHave = (s: Av2Set) => s.items.filter(hasItem).length;
  const visibleSet = (s: Av2Set) => !(EXCLUSIVE_CHARS.has(s.char) && !hasChar(s.char) && !s.items.some(hasItem));

  const lookFor = (e: Entry): Look => (tab === 'char' ? { char: e.id } : { ...eq, [tab]: e.id });
  const isWorn = (e: Entry) => (tab === 'char' ? eq.char === e.id : eq[tab] === e.id);
  /** personagem exclusivo em destaque na prévia (selecionado na aba Personagens, ou o equipado sem seleção) */
  const prevRar = sel ? (sel.tab === 'char' ? charRarity(sel.id) : null) : charRarity(eq.char);
  const card = (e: Entry) => {
    const s = tab !== 'char' ? SET_OF.get(e.id) : undefined;
    const picked = sel?.tab === tab && sel.id === e.id;
    return (
      <button
        key={e.id}
        className={`shelf-item av2-item ${e.rarity ? `r-${e.rarity}` : 'r-none'} ${e.own ? '' : 'locked'} ${isWorn(e) ? 'is-equipped' : ''} ${picked ? 'picked' : ''} ${s && visibleSet(s) ? 'has-set' : ''}`}
        onClick={() => setSel({ tab, id: e.id })}
      >
        {isWorn(e) && (
          <span className="gold-check equipped" aria-label="Equipado">
            <CheckCircle size={14} weight="fill" /> Equipado
          </span>
        )}
        {s && visibleSet(s) && (
          <span
            className="av2-set-tag"
            role="button"
            aria-label={`Conjunto ${s.name}`}
            onClick={(ev) => {
              ev.stopPropagation();
              setSetOpen(s);
            }}
          >
            {s.name === 'Primeira Dama' ? 'PD' : s.name} {setHave(s)}/{s.items.length}
          </span>
        )}
        <span className="shelf-preview">
          <Avatar id={encodeLook(lookFor(e))} size={60} />
        </span>
        <span className="shelf-name">{e.name}</span>
        {e.rarity ? <RarityTag rarity={e.rarity} /> : <span className="rarity-tag r-none">Personagem</span>}
      </button>
    );
  };

  return (
    <div className="av2-editor">
      <div className="av2-mini-wrap" aria-hidden={!mini}>
        <div className={`av2-mini ${mini ? 'on' : ''} ${prevRar ? `ex-${prevRar}` : ''}`}>
          <Avatar id={encodeLook(preview)} size={96} frame={frame} />
          <div className="av2-mini-txt">
            <b>{sel ? (sel.id === null ? 'Sem item' : selEntry?.name) : charById(eq.char)?.name}</b>
            {sel && sel.tab !== 'char' && sel.id && v2ItemById(sel.id) && <RarityTag rarity={v2ItemById(sel.id)!.rarity} />}
            {prevRar && <RarityTag rarity={prevRar} />}
          </div>
          {sel && (selOwn ? (
            <button className="btn primary small" disabled={selWorn} onClick={equip}>
              {selWorn ? 'Em uso' : 'Equipar'}
            </button>
          ) : (
            <span className="small muted av2-mini-lock">
              <LockSimple size={12} weight="bold" /> Não encontrado
            </span>
          ))}
        </div>
      </div>
      <div className="av2-hero2" ref={heroRef}>
        <Avatar id={encodeLook(preview)} size={150} frame={frame} />
        <div className="av2-sel">
          {sel ? (
            <>
              <b>{sel.id === null ? 'Sem item' : selEntry?.name}</b>
              {sel.tab !== 'char' && sel.id && v2ItemById(sel.id) && <RarityTag rarity={v2ItemById(sel.id)!.rarity} />}
              {prevRar && <RarityTag rarity={prevRar} />}
              {selSet && visibleSet(selSet) && (
                <button className="btn link av2-set-link" onClick={() => setSetOpen(selSet)}>
                  Conjunto {selSet.name} {setHave(selSet)}/{selSet.items.length} · ver conjunto
                </button>
              )}
            </>
          ) : (
            <>
              <b>{charById(eq.char)?.name}</b>
              {prevRar && <RarityTag rarity={prevRar} />}
            </>
          )}
        </div>
        {sel && (selOwn ? (
          <button className="btn primary" disabled={selWorn} onClick={equip}>
            {selWorn ? 'Em uso' : 'Equipar'}
          </button>
        ) : (
          <span className="small muted">
            <LockSimple size={12} weight="bold" /> Não encontrado: sai na loja, nos baús, na Jornada e nos eventos
          </span>
        ))}
      </div>
      <div className="av2-tabbar">
        <div className="tabs av2-tabs" role="tablist">
          {AV2_TABS.map(([t, l]) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {l}
            </button>
          ))}
        </div>
        <button className={`btn small filter-btn ${nActive ? 'on' : ''}`} onClick={() => setSheet(true)} aria-label="Filtros">
          <Funnel size={18} weight={nActive ? 'fill' : 'bold'} />
          {nActive ? <span className="filter-count">{nActive}</span> : null}
        </button>
      </div>
      <p className="small muted center av2-count">
        {tab === 'char' ? 'Personagens não têm raridade. ' : ''}
        <b className="tabnum">
          {haveN}/{entries.length}
        </b>
        {nActive > 0 && (
          <>
            {' '}·{' '}
            <button className="btn link" onClick={() => setFilters((x) => ({ ...x, [tab]: RESET }))}>
              Limpar filtros
            </button>
          </>
        )}
      </p>
      <div className="shelf grid">
        {tab !== 'char' && f.group !== 'nao' && (
          <button className={`shelf-item av2-item r-none ${!eq[tab] ? 'is-equipped' : ''} ${sel?.tab === tab && sel.id === null ? 'picked' : ''}`} onClick={() => setSel({ tab, id: null })}>
            {!eq[tab] && (
              <span className="gold-check equipped" aria-label="Equipado">
                <CheckCircle size={14} weight="fill" /> Equipado
              </span>
            )}
            <span className="shelf-preview">
              <Avatar id={encodeLook({ ...eq, [tab]: null })} size={60} />
            </span>
            <span className="shelf-name">Nenhum</span>
            <span className="rarity-tag r-none">Sem item</span>
          </button>
        )}
        {mine.map(card)}
      </div>
      {missing.length > 0 && (
        <>
          <h4 className="av2-missing-h">Não encontrados · {missing.length}</h4>
          <div className="shelf grid av2-missing">{missing.map(card)}</div>
        </>
      )}
      {!mine.length && !missing.length && <p className="muted center">Nada com esses filtros.</p>}
      {sheet && (
        <FilterSheet
          value={f}
          hasDama={av.items.some((i) => v2ItemById(i)?.rarity === 'dama')}
          hasFundador={av.items.some((i) => v2ItemById(i)?.rarity === 'fundador')}
          onChange={(v) => setFilters((x) => ({ ...x, [tab]: v }))}
          onClose={() => setSheet(false)}
          sorts={SORTS}
          groups={GROUPS}
          groupLabel="Tenho"
          reset={RESET}
        />
      )}
      {setOpen && (
        <Modal onClose={() => setSetOpen(null)} className="sheet av2-set-sheet">
          <h3>
            Conjunto {setOpen.name} <span className="tabnum">{setHave(setOpen)}/{setOpen.items.length}</span>
          </h3>
          <div className="av2-set-hero">
            <Avatar id={encodeLook({ char: hasChar(setOpen.char) ? setOpen.char : eq.char, ...Object.fromEntries(setOpen.items.map((i) => [v2ItemById(i)!.slot, i])) })} size={120} />
          </div>
          <div className="shelf grid">
            {charRarity(setOpen.char) && hasChar(setOpen.char) && (
              <div className={`shelf-item av2-item r-${charRarity(setOpen.char)}`}>
                <span className="shelf-preview">
                  <Avatar id={encodeLook({ char: setOpen.char })} size={52} />
                </span>
                <span className="shelf-name">{charById(setOpen.char)?.name}</span>
                <RarityTag rarity={charRarity(setOpen.char)!} />
              </div>
            )}
            {setOpen.items.map((id) => {
              const it = v2ItemById(id)!;
              const own = hasItem(id);
              return (
                <div key={id} className={`shelf-item av2-item r-${it.rarity} ${own ? '' : 'locked'}`}>
                  <span className="shelf-preview">
                    <Avatar id={encodeLook({ ...eq, [it.slot]: id })} size={52} />
                  </span>
                  <span className="shelf-name">{it.name}</span>
                  <RarityTag rarity={it.rarity} />
                  {!own && (
                    <span className="shelf-foot small muted">
                      <LockSimple size={12} weight="bold" /> Não encontrado
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="modal-actions">
            <button className="btn" onClick={() => setSetOpen(null)}>
              Fechar
            </button>
            <button
              className="btn primary"
              disabled={!setHave(setOpen)}
              onClick={() => {
                const s = setOpen;
                update((x) => s.items.filter((i) => x.av2!.items.includes(i)).reduce((acc, i) => equipItem(acc, v2ItemById(i)!.slot, i), x));
                flash(`Conjunto ${s.name} equipado`);
                setSetOpen(null);
              }}
            >
              Equipar conjunto
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
