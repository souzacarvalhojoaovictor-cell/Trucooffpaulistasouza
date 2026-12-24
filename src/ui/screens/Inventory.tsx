import { eventPhase } from '../../state/event';
import { Eye, Cards, CardsThree, ChatCircleText, CheckCircle, Club, Clock, Crown, FrameCorners, Funnel, LockSimple, Medal, Megaphone, ShieldStar, Sparkle, Stack, Star, Storefront, TextAa, UserCircle, UsersThree } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { activeFilters, applyCardFilter, applyFilter, CARD_SORTS, DEFAULT_CARD_FILTER, DEFAULT_FILTER, filterRarities, GROUPS, SORTS, type CardRow, type InvFilter } from '../../state/invFilter';
import { useEffect, useRef, useState } from 'react';
import { CARD_SETS, cardSetPieces, shopAvailability, collectionProgress, isMythic, ownedSecret, hasFundador, isOwned, itemById, itemsOf, RARITY, THEMES, TITLES, type ItemKind, type Rarity, type ShopItem } from '../../state/catalog';
import { MYTHICS, mythicOfItem, mythicProgress, mythicUnlocked, type MythicDef } from '../../state/mythic';
import { activeSetBonus, equipTheme, isEquipped } from '../../state/themes';
import { KitIcon } from '../cardArt';
import type { SaveData } from '../../state/store';
import { Header } from '../App';
import { AvatarEditor } from './AvatarEditor';
import { av2Enabled } from '../../avatar/v2/flag';
import { Avatar, Coins, Modal, RarityTag, TitleBadge } from '../common';
import { encodeLook, equipItem, myAvatarId, setLook } from '../../avatar/v2/save';
import { conjuntoEmUso, conjuntoMaisPerto, conjuntos, type Conjunto } from '../../state/conjuntos';
import { charById, charRarity, v2ItemById } from '../../avatar/v2/catalog';
import { ItemThumb } from './ItemPreview';
import { FitText } from '../FitText';
import { KitBuilder, PreviewTable } from './ItemPreview';
import { applyEquip } from '../../state/equip';
import { countdown, ShelfItem } from './Shop';

interface Props {
  save: SaveData;
  update: (fn: (s: SaveData) => SaveData) => void;
  onBack: () => void;
  onShop: (focus: string) => void;
  onJourney: (level?: number) => void;
  flash: (t: string) => void;
}

type Tab = ItemKind | 'colecoes' | 'miticos' | 'cartas';
type HubId = 'perfil' | 'mesa' | 'partida' | 'conjuntos';
/** Pedido 237: os 4 cartões do hub e as abas de cada um (Míticos virou filtro de raridade). */
export const HUB: { id: HubId; label: string; tabs: { id: Tab; label: string }[] }[] = [
  { id: 'perfil', label: 'Perfil', tabs: [{ id: 'avatar', label: 'Avatar' }, { id: 'frame', label: 'Molduras' }, { id: 'name', label: 'Nomes' }, { id: 'title', label: 'Títulos' }] },
  { id: 'mesa', label: 'Mesa', tabs: [{ id: 'table', label: 'Mesas' }, { id: 'back', label: 'Versos' }, { id: 'cartas', label: 'Cartas' }, { id: 'kit', label: 'Kits' }, { id: 'board', label: 'Placares' }] },
  { id: 'partida', label: 'Partida', tabs: [{ id: 'signal', label: 'Sinais' }, { id: 'phrases', label: 'Frases' }, { id: 'shout', label: 'Gritos' }, { id: 'team', label: 'Times' }] },
  { id: 'conjuntos', label: 'Conjuntos', tabs: [{ id: 'colecoes', label: 'Conjuntos' }] },
];
/** Progresso de um cartão do hub: soma das categorias dele (Cartas = frentes + naipes). */
export function hubProgress(id: HubId, save: SaveData, prog: ReturnType<typeof collectionProgress>): { have: number; total: number } {
  if (id === 'conjuntos') {
    const cs = conjuntos(save, !!save.av2 && av2Enabled());
    return { have: cs.reduce((a, c) => a + c.have, 0), total: cs.reduce((a, c) => a + c.total, 0) };
  }
  const kinds = HUB.find((g) => g.id === id)!.tabs.flatMap((t) => (t.id === 'cartas' ? ['front', 'suits'] : [t.id]));
  const k = prog.byKind.filter((c) => kinds.includes(c.kind));
  let have = k.reduce((a, c) => a + c.have, 0), total = k.reduce((a, c) => a + c.total, 0);
  if (id === 'perfil') {
    have += TITLES.filter((t) => isOwned(save.owned, t.id)).length;
    total += TITLES.length;
  }
  return { have, total };
}
/** O que está equipado, em texto curto, para o cartão do hub. */
function hubEquipped(id: HubId, save: SaveData, setName?: string): string {
  const e = save.equipped as unknown as Record<string, string | undefined>;
  const nm = (k: string) => (e[k] ? itemById(e[k]!)?.name : undefined);
  const keys: Record<HubId, string[]> = { perfil: ['frame', 'nameFx', 'title'], mesa: ['table', 'back', 'front', 'kit'], partida: ['signal', 'shout', 'teamUs'], conjuntos: [] };
  if (id === 'conjuntos') {
    const cs = conjuntos(save, !!save.av2 && av2Enabled());
    const u = conjuntoEmUso(cs);
    if (u) return `Em uso: ${u.name} (${u.worn} peça${u.worn > 1 ? 's' : ''})`;
    if (setName) return `Em uso: ${setName}`;
    const m = conjuntoMaisPerto(cs);
    return m ? `Mais perto de completar: ${m.name}` : 'Nenhum conjunto em uso';
  }
  return keys[id].map(nm).filter(Boolean).join(' · ');
}

export function Inventory({ save, update, onBack, onShop, onJourney, flash }: Props) {
  const [tab, setTab] = useState<Tab>('avatar');
  // pedido 237: Coleção vira hub com 4 cartões (Perfil, Mesa, Partida, Conjuntos), cada um com abas
  const [hub, setHub] = useState<HubId | null>(null);
  const [open, setOpen] = useState<ShopItem | null>(null);
  const [builder, setBuilder] = useState<string | null>(null);
  const eq = save.equipped;
  const has = (it: ShopItem) => isOwned(save.owned, it.id);
  // coleção: todos os itens do jogo; os seus primeiro, depois por raridade
  const [filter, setFilter] = useState<InvFilter>(loadFilter);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const setF = (f: InvFilter) => {
    setFilter(f);
    try {
      sessionStorage.setItem(FILTER_KEY, JSON.stringify(f));
    } catch {
      /* sem armazenamento */
    }
  };
  // míticos que você não tem ficam só na aba Míticos (com o requisito)
  // pedido 70: itens Primeira Dama só aparecem para quem os tem (e não contam na coleção)
  const allOfKind = tab === 'colecoes' || tab === 'miticos' || tab === 'title' || tab === 'cartas' ? [] : [...ownedSecret(save.owned, tab), ...itemsOf(tab).filter((i) => !isMythic(i) || has(i) || filter.rarities.includes('mitico'))];
  // pedido 86: exclusivos (Fundador/Primeira Dama) aparecem à parte no contador, e só para quem os tem
  const secretN = tab === 'colecoes' || tab === 'miticos' || tab === 'title' || tab === 'cartas' ? 0 : ownedSecret(save.owned, tab).length;
  // pedido 232: contas no avatar novo editam personagem e itens aqui (Coleção > Avatares)
  const v2Av = tab === 'avatar' && !!save.av2 && av2Enabled();
  const grid = tab !== 'colecoes' && tab !== 'miticos' && tab !== 'title' && tab !== 'cartas' && !v2Av;
  const items = applyFilter(allOfKind, filter, has);
  const nActive = activeFilters(filter);
  const prog = collectionProgress(save.owned);
  const cur = prog.byKind.find((k) => k.kind === tab) ?? { label: 'Coleções', have: 0, total: 0 };
  const bonus = activeSetBonus(save);
  const pct = (h: number, t: number) => `${t ? Math.round((h / t) * 100) : 0}%`;

  const equippedLabel = (it: ShopItem): string | null => {
    switch (it.kind) {
      case 'avatar':
        return save.profile?.avatar === it.avatar ? 'Em uso' : null;
      case 'name':
        return eq.nameFx === it.id ? 'Em uso' : null;
      case 'team':
        return eq.teamUs === it.id && eq.teamThem === it.id ? 'Nos dois' : eq.teamUs === it.id ? 'Meu time' : eq.teamThem === it.id ? 'Adversários' : null;
      case 'phrases':
        return 'Liberado';
      default:
        return (eq as unknown as Record<string, string>)[it.kind] === it.id ? 'Em uso' : null;
    }
  };

  // pedido 60: sem etiqueta "Seu"/"Usar"; equipado ganha o selo "Equipado"
  const isEq = (it: ShopItem) => {
    const l = equippedLabel(it);
    return !!l && l !== 'Liberado';
  };
  const rootRef = useRef<HTMLDivElement>(null);
  usePauseOffscreen(rootRef);

  const equip = (it: ShopItem, side?: 'us' | 'them') => {
    update((s) => applyEquip(s, it, side));
    flash(`Equipado: ${it.name}`);
    setOpen(null);
  };

  // avatares gratuitos não são itens da loja: mostra os liberados também
  return (
    <div className="screen inventory" ref={rootRef}>
      <Header title={hub ? HUB.find((g) => g.id === hub)!.label : 'Coleção'} onBack={hub ? () => setHub(null) : onBack} />
      {!hub && (
        <>
          <div className="collection-total">
            <div className="coll-line">
              <b>Coleção</b>
              <span className="tabnum">
                {prog.have}/{prog.total}
              </span>
            </div>
            <div className="coll-bar">
              <i style={{ width: pct(prog.have, prog.total) }} />
            </div>
          </div>
          <div className="hub-list">
            {HUB.map((g) => {
              const p = hubProgress(g.id, save, prog);
              const eqText = hubEquipped(g.id, save, bonus?.name);
              return (
                <button key={g.id} className={`hub-card hub-${g.id}`} onClick={() => { setHub(g.id); setTab(g.tabs[0].id); }}>
                  <div className="hub-main">
                    <div className="hub-top">
                      <b className="hub-name">{g.label}</b>
                      <span className="hub-count tabnum">{p.have}/{p.total}</span>
                    </div>
                    <div className="coll-bar thin"><i style={{ width: pct(p.have, p.total) }} /></div>
                    {eqText && <span className="hub-eq">{eqText}</span>}
                    <span className="hub-tabs">{g.tabs.map((t) => t.label).join(' · ')}</span>
                  </div>
                  <span className="hub-prev">
                    <HubPreview id={g.id} save={save} />
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
      {hub && HUB.find((g) => g.id === hub)!.tabs.length > 1 && (
        <div className="tabs coll-main-tabs" role="tablist">
          {HUB.find((g) => g.id === hub)!.tabs.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      )}
      {hub && v2Av && <AvatarEditor save={save} update={update} flash={flash} />}
      {hub && tab === 'miticos' && <MythicTab save={save} onOpen={setOpen} />}
      {hub && tab === 'cartas' && <CardsTable save={save} isEq={isEq} onOpen={setOpen} onEquip={equip} prog={prog} />}
      {hub && tab === 'title' && (
        <div className="title-list">
          <p className="small muted center">O título aparece embaixo do seu nome na mesa, no perfil e para os amigos.</p>
          {[...ownedSecret(save.owned, 'title'), ...TITLES].map((t) => {
            const own = has(t);
            const on = eq.title === t.id;
            return (
              <button key={t.id} className={`title-row rar-${t.rarity} ${own ? '' : 'locked'}`} style={{ ['--rar' as string]: RARITY[t.rarity]?.color }} onClick={() => (own ? equip(t) : setOpen(t))}>
                <span className="tr-main">
                  {t.id === 'title:nenhum' ? <span className="muted">Sem título</span> : <TitleBadge id={t.id} />}
                  {t.id !== 'title:nenhum' && <span className="tr-how">{own ? '✓ ' : ''}{t.exclusive}</span>}
                </span>
                {t.id !== 'title:nenhum' && <RarityTag rarity={t.rarity} />}
                {on && <span className="equipped-badge inline">Equipado</span>}
              </button>
            );
          })}
        </div>
      )}
      {hub && tab === 'colecoes' && <ConjuntosTab save={save} update={update} flash={flash} onOpen={setOpen} bonusId={bonus?.id} />}
      {/* pedido 137: cabeçalho da categoria aberta (ícone, nome em fonte de título, contagem destacada e barra caprichada) */}
      {hub && grid && <div className="cat-head">
        <span className="ch-icon">{CAT_ICON[tab]}</span>
        <div className="ch-main">
          <div className="ch-top">
            <h3 className="ch-name">{CAT_SHORT[tab] ?? cur.label}</h3>
            <b className="ch-count tabnum">{cur.have}<small>/{cur.total}</small></b>
            {secretN > 0 && <small className="ch-excl">+{secretN} exclusivo{secretN > 1 ? 's' : ''}</small>}
          </div>
          <div className="ch-bar"><i style={{ width: pct(cur.have, cur.total) }} /></div>
        </div>
        <button className={`btn small filter-btn ${nActive ? 'on' : ''}`} onClick={() => setFiltersOpen(true)} aria-label="Filtros">
          <Funnel size={18} weight={nActive ? 'fill' : 'bold'} />{nActive ? <span className="filter-count">{nActive}</span> : null}
        </button>
      </div>}
      {hub && grid && nActive > 0 && (
        <p className="small muted filter-summary">
          Mostrando {items.length} de {allOfKind.length} ·{' '}
          <button className="btn link" onClick={() => setF(DEFAULT_FILTER)}>
            Limpar filtros
          </button>
        </p>
      )}
      {hub && grid && items.length === 0 && <p className="muted center">Nenhum item com esses filtros.</p>}
      {filtersOpen && <FilterSheet value={filter} hasDama={ownedSecret(save.owned).some((i) => i.rarity === 'dama')} hasFundador={hasFundador(save.owned)} onChange={setF} onClose={() => setFiltersOpen(false)} />}
      {hub && tab === 'kit' && nActive === 0 && <CardSets save={save} onOpen={setOpen} />}
      {hub && grid && <div className="shelf grid">
        {items.map((it) => {
          if (!has(it))
            return (
              <ShelfItem
                key={it.id}
                it={it}
                save={save}
                locked
                wish={save.wishlist.includes(it.id)}
                onOpen={() => setOpen(it)}
                footer={
                  it.event ? (
                    <span className="small jx-foot ev-foot">{eventLabel()}</span>
                  ) : it.journey ? (
                    <span className="small jx-foot">{it.journey.level ? `Jornada · Fase ${it.journey.level}` : `Jornada · ${it.journey.stars}★`}</span>
                  ) : (
                  <span className="small muted">
                    <LockSimple size={12} weight="bold" /> Não tem
                  </span>
                  )
                }
              />
            );
          return <ShelfItem key={it.id} it={it} save={save} equipped={isEq(it)} onOpen={() => setOpen(it)} footer={null} />;
        })}
      </div>}

      {open && (
        <Modal onClose={() => setOpen(null)} className="sheet item-detail">
          <div className="detail-head">
            <h3>{open.name}</h3>
            <RarityTag rarity={open.rarity} />
          </div>
          <PreviewTable it={open} save={save} />
          {!has(open) && <p className="li-locked"><LockSimple size={14} weight="bold" /> Bloqueado</p>}
          {!has(open) && (isMythic(open) || open.kind === 'title') ? <MythicLocked it={open} save={save} /> : !has(open) && open.event ? <EventLocked it={open} /> : !has(open) && open.journey ? <JourneyLocked it={open} onGo={() => onJourney(open.journey!.level)} /> : !has(open) && <LockedInfo it={open} save={save} onShop={() => onShop(open.id)} onWish={() => {
            const on = save.wishlist.includes(open.id);
            update((s) => ({ ...s, wishlist: on ? s.wishlist.filter((x) => x !== open.id) : [...s.wishlist, open.id] }));
            flash(on ? 'Saiu da lista de desejos' : 'Na lista de desejos: avisaremos na loja');
          }} />}
          <div className="modal-actions wrap">
            {!has(open) ? null : open.kind === 'team' ? (
              <>
                <button className="btn primary" onClick={() => equip(open, 'us')}>
                  No meu time
                </button>
                <button className="btn secondary" onClick={() => equip(open, 'them')}>
                  Nos adversários
                </button>
              </>
            ) : open.kind === 'phrases' ? (
              <span className="muted small">As frases já aparecem no chat da mesa.</span>
            ) : (
              <button className="btn primary" disabled={equippedLabel(open) === 'Em uso'} onClick={() => equip(open)}>
                {equippedLabel(open) === 'Em uso' ? 'Em uso' : 'Equipar'}
              </button>
            )}
            {has(open) && open.kind === 'kit' && open.designs && (
              <button
                className="btn gold"
                onClick={() => {
                  setBuilder(open.id);
                  setOpen(null);
                }}
              >
                Montar manilhas
              </button>
            )}
            <button className="btn link" onClick={() => setOpen(null)}>
              Fechar
            </button>
          </div>
        </Modal>
      )}
      {builder && (
        <KitBuilder
          kitId={builder}
          save={save}
          onClose={() => setBuilder(null)}
          onSave={(map) => {
            update((s) => ({ ...s, kitMaps: { ...s.kitMaps, [builder]: map }, equipped: { ...s.equipped, kit: builder } }));
            setBuilder(null);
            flash('Kit montado e equipado');
          }}
        />
      )}
    </div>
  );
}

/** Pedido 132: nome curto e ícone de cada categoria na grade da Coleção. */
const CAT_SHORT: Partial<Record<string, string>> = { kit: 'Manilhas', shout: 'Gritos', board: 'Placar' };
/** Ícones próprios: placar ("0 x 0" numa plaquinha) e mesa vista de cima (feltro com moldura). */
function BoardIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="2" y="6" width="20" height="12" rx="2.5" fill="currentColor" fillOpacity="0.15" />
      <text x="12" y="15.2" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="currentColor" stroke="none" fontFamily="system-ui, sans-serif">0x0</text>
      <path d="M8 6 L9.5 3.5 H14.5 L16 6" strokeLinejoin="round" />
    </svg>
  );
}
function TableIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="2.5" y="4.5" width="19" height="15" rx="5" />
      <rect x="5.5" y="7.5" width="13" height="9" rx="3" fill="currentColor" fillOpacity="0.28" strokeWidth="1.1" />
      <rect x="10" y="9.6" width="4" height="4.8" rx="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}
const ic = (el: ReactNode) => el;
const CAT_ICON: Record<string, ReactNode> = {
  miticos: ic(<Crown size={20} weight="duotone" />),
  colecoes: ic(<Stack size={20} weight="duotone" />),
  avatar: ic(<UserCircle size={20} weight="duotone" />),
  frame: ic(<FrameCorners size={20} weight="duotone" />),
  name: ic(<TextAa size={20} weight="duotone" />),
  back: ic(<Cards size={20} weight="duotone" />),
  front: ic(<CardsThree size={20} weight="duotone" />),
  cartas: ic(<CardsThree size={20} weight="duotone" />),
  suits: ic(<Club size={20} weight="duotone" />),
  table: ic(<TableIcon />),
  team: ic(<UsersThree size={20} weight="duotone" />),
  phrases: ic(<ChatCircleText size={20} weight="duotone" />),
  kit: ic(<ShieldStar size={20} weight="duotone" />),
  shout: ic(<Megaphone size={20} weight="duotone" />),
  board: ic(<BoardIcon />),
  signal: ic(<Eye size={20} weight="duotone" />),
  title: ic(<Medal size={20} weight="duotone" />),
};

/** Aba Míticos (pedido 55): todas as recompensas míticas, com requisito e barra de progresso. */
export function MythicTab({ save, onOpen }: { save: SaveData; onOpen: (it: ShopItem) => void }) {
  return (
    <div className="myth-list">
      <p className="small muted myth-intro">Os itens mais raros do jogo. Nunca aparecem na loja, em baús ou em presentes: só pela Jornada e pelas conquistas mais difíceis.</p>
      {MYTHICS.map((m) => (
        <MythicCard key={m.id} m={m} save={save} onOpen={onOpen} />
      ))}
    </div>
  );
}

function MythicCard({ m, save, onOpen }: { m: MythicDef; save: SaveData; onOpen: (it: ShopItem) => void }) {
  const done = mythicUnlocked(save, m);
  const [have, t] = mythicProgress(save, m);
  return (
    <section className={`myth-card ${done ? '' : 'locked'}`} data-myth={m.id}>
      <div className="myth-head">
        <span className="myth-src">{m.source === 'jornada' ? 'JORNADA' : 'CONQUISTA'}</span>
        <div>
          <b>{m.name}</b>
          <small>{m.desc}</small>
        </div>
        {done && (
          <span className="myth-ok">
            <CheckCircle size={14} weight="fill" /> Liberado
          </span>
        )}
      </div>
      {!done && (
        <div className="myth-prog">
          <span className="tabnum">
            {have}/{t} {m.unit}
          </span>
          <div className="myth-bar">
            <i style={{ width: `${t ? Math.round((have / t) * 100) : 0}%` }} />
          </div>
        </div>
      )}
      <div className="myth-items">
        {m.items.map((id) => {
          const it = itemById(id)!;
          const own = isOwned(save.owned, id);
          return (
            <ShelfItem
              key={id}
              it={it}
              save={save}
              locked={!own}
              equipped={own && isEquipped(save, it)}
              onOpen={() => onOpen(it)}
              footer={
                own ? null : (
                  <span className="small muted">
                    <LockSimple size={12} weight="bold" /> Bloqueado
                  </span>
                )
              }
            />
          );
        })}
      </div>
    </section>
  );
}

/** Detalhe de um mítico ou título bloqueado: como conseguir e quanto falta. */
function MythicLocked({ it, save }: { it: ShopItem; save: SaveData }) {
  const m = mythicOfItem(it.id);
  if (!m) return <p className="small muted">{it.exclusive ?? 'Ganhe numa conquista.'}</p>;
  const [have, t] = mythicProgress(save, m);
  return (
    <div className="myth-prog">
      <span>
        <b>{m.source === 'jornada' ? 'Jornada' : 'Conquista mítica'}:</b> {m.desc}
      </span>
      <span className="tabnum">
        {have}/{t} {m.unit}
      </span>
      <div className="myth-bar">
        <i style={{ width: `${t ? Math.round((have / t) * 100) : 0}%` }} />
      </div>
    </div>
  );
}

/** Item exclusivo da Jornada: selo com a fase e atalho para o mapa. */
const FILTER_KEY = 'truco-offline:filtro-inventario';
function loadFilter(): InvFilter {
  try {
    const raw = sessionStorage.getItem(FILTER_KEY);
    if (raw) return { ...DEFAULT_FILTER, ...(JSON.parse(raw) as Partial<InvFilter>) };
  } catch {
    /* ignore */
  }
  return DEFAULT_FILTER;
}

/** Painel de filtros: Raridade (quais aparecem), Ordenar e Grupo. */
export function FilterSheet({ value, hasDama, hasFundador, onChange, onClose, sorts = SORTS, noGroup, reset = DEFAULT_FILTER, rarityHint = 'Escolha quais raridades aparecem.', groups = GROUPS, groupLabel = 'Grupo' }: { value: InvFilter; hasDama: boolean; hasFundador: boolean; onChange: (f: InvFilter) => void; onClose: () => void; sorts?: typeof SORTS; noGroup?: boolean; reset?: InvFilter; rarityHint?: string; groups?: { id: string; label: string; color?: string }[]; groupLabel?: string }) {
  const [sec, setSec] = useState<'raridade' | 'ordenar' | 'grupo'>('raridade');
  // Mítico sempre; Primeira Dama só para quem tem algum item dela (pedido 77)
  const opts = filterRarities(hasDama, hasFundador);
  const all = value.rarities.length === 0;
  const toggle = (r: Rarity) => {
    const cur = all ? [...opts] : value.rarities;
    const next = cur.includes(r) ? cur.filter((x) => x !== r) : [...cur, r];
    onChange({ ...value, rarities: opts.every((o) => next.includes(o)) ? [] : next });
  };
  return (
    <Modal onClose={onClose} className="sheet filter-sheet">
      <h3>Filtros</h3>
      <div className="filter-tabs" role="tablist">
        {(
          [
            ['raridade', 'Raridade'],
            ['ordenar', 'Ordenar'],
            ['grupo', groupLabel],
          ] as const
        ).filter(([id]) => !(noGroup && id === 'grupo')).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={sec === id} className={`btn ${sec === id ? 'gold' : ''}`} onClick={() => setSec(id)}>
            {label}
          </button>
        ))}
      </div>
      {sec === 'raridade' && (
        <div className="filter-opts">
          <p className="small muted">{rarityHint}</p>
          {opts.map((r) => {
            const on = all || value.rarities.includes(r);
            return (
              <button key={r} className={`filter-opt ${on ? 'on' : ''}`} style={{ ['--c' as string]: RARITY[r].color }} onClick={() => toggle(r)} aria-pressed={on}>
                <i className="fo-check">{on ? '✓' : ''}</i> <span style={{ color: RARITY[r].color }}>{RARITY[r].label}</span>
              </button>
            );
          })}
          <button className="btn link" onClick={() => onChange({ ...value, rarities: [] })}>
            Todas
          </button>
        </div>
      )}
      {sec === 'ordenar' && (
        <div className="filter-opts">
          {sorts.map((o) => (
            <button key={o.id} className={`filter-opt radio ${value.sort === o.id ? 'on' : ''}`} onClick={() => onChange({ ...value, sort: o.id })} aria-pressed={value.sort === o.id}>
              <i className="fo-check">{value.sort === o.id ? '●' : ''}</i> {o.label}
            </button>
          ))}
        </div>
      )}
      {sec === 'grupo' && (
        <div className="filter-opts">
          {groups.map((g) => (
            <button key={g.id} className={`filter-opt radio ${value.group === g.id ? 'on' : ''}`} style={g.color ? { ['--c' as string]: g.color } : undefined} onClick={() => onChange({ ...value, group: g.id })} aria-pressed={value.group === g.id}>
              <i className="fo-check">{value.group === g.id ? '●' : ''}</i> <span style={g.color ? { color: g.color } : undefined}>{g.label}</span>
            </button>
          ))}
        </div>
      )}
      <div className="modal-actions">
        <button className="btn" onClick={() => onChange(reset)}>
          Limpar
        </button>
        <button className="btn primary" onClick={onClose}>
          Ver itens
        </button>
      </div>
    </Modal>
  );
}

/** Rótulo das peças de evento que o jogador não tem: no evento, onde ganhar; depois, "Evento passado". */
function eventLabel(): string {
  return eventPhase() === 'fora' ? 'Evento passado · pode voltar no próximo ano' : 'Missão do Evento de Natal';
}

function EventLocked({ it }: { it: ShopItem }) {
  const on = eventPhase() !== 'fora';
  return (
    <div className="locked-info journey-locked">
      <p className="jx-seal">
        <LockSimple size={14} weight="bold" /> {on ? it.exclusive : 'Evento passado · pode voltar no próximo ano'}
      </p>
      <p className="small muted">{on ? 'Peça do evento: ganhe nas missões do banner de Natal no menu. Não sai na loja nem em baús.' : 'Peças de evento não ficam na loja nem nos baús fora da temporada.'}</p>
    </div>
  );
}

function JourneyLocked({ it, onGo }: { it: ShopItem; onGo: () => void }) {
  return (
    <div className="locked-info journey-locked">
      <p className="jx-seal">
        <LockSimple size={14} weight="bold" /> {it.exclusive}
      </p>
      <p className="small muted">Não sai na loja nem em sorteios: só vencendo na Jornada.</p>
      <div className="modal-actions wrap">
        <button className="btn gold" onClick={onGo}>
          {it.journey?.level ? 'Ir para a fase' : 'Ver baús no mapa'}
        </button>
      </div>
    </div>
  );
}

/** Ficha de um item que o jogador ainda não tem: preço, tema, onde está à venda e "Quero esse". */
function LockedInfo({ it, save, onShop, onWish }: { it: ShopItem; save: SaveData; onShop: () => void; onWish: () => void }) {
  const now = new Date();
  const where = shopAvailability(it.id, now);
  const theme = it.set ? THEMES.find((t) => t.id === it.set) : undefined;
  const wished = save.wishlist.includes(it.id);
  return (
    <div className="locked-info">
      <div className="li-row">
        <span>
          <Coins n={it.price} />
        </span>
        {theme && (
          <span className="li-theme" style={{ ['--th' as string]: theme.color }}>
            Coleção {theme.name}
          </span>
        )}
      </div>
      {where ? (
        <p className="li-where on">
          <Storefront size={16} weight="duotone" /> {where.kind === 'dia' ? 'Na loja diária' : 'Na loja semanal'}
          <span className="muted">
            <Clock size={12} weight="bold" /> mais {countdown(where.ends, now)}
          </span>
        </p>
      ) : (
        <p className="li-where muted">
          <LockSimple size={14} weight="bold" /> Fora da loja no momento
        </p>
      )}
      <div className="modal-actions wrap">
        {where && (
          <button className="btn gold" onClick={onShop}>
            Ver na loja
          </button>
        )}
        <button className={`btn ${wished ? 'secondary' : 'primary'}`} onClick={onWish}>
          <Star size={16} weight={wished ? 'fill' : 'bold'} /> {wished ? 'Na lista' : 'Quero esse'}
        </button>
      </div>
    </div>
  );
}

/** Pedido 60: pausa as animações dos cartões que estão fora da tela (economiza GPU e bateria). */
function usePauseOffscreen(root: { current: HTMLElement | null }) {
  const io = useRef<IntersectionObserver | null>(null);
  const seen = useRef(new WeakSet<Element>());
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    io.current = new IntersectionObserver(
      (es) => {
        for (const e of es) e.target.classList.toggle('off', !e.isIntersecting);
      },
      { rootMargin: '80px' },
    );
    return () => io.current?.disconnect();
  }, []);
  // a cada renderização, observa os cartões novos (trocar de aba cria outros)
  useEffect(() => {
    const el = root.current;
    if (!el || !io.current) return;
    el.querySelectorAll('.shelf-item, .myth-card').forEach((c) => {
      if (seen.current.has(c)) return;
      seen.current.add(c);
      io.current!.observe(c);
    });
  });
}

/** Pedido 186: o tema como conjunto — frente, naipe e manilha juntos, com o que você tem e o que falta. */
function CardSets({ save, onOpen }: { save: SaveData; onOpen: (it: ShopItem) => void }) {
  const LABEL: Record<string, string> = { front: 'Frente', suits: 'Naipe', kit: 'Manilha' };
  const sets = CARD_SETS.map((s) => ({ s, pieces: cardSetPieces(s, save.owned) })).filter((x) => x.pieces.length >= 2);
  return (
    <section className="card-sets">
      <h3 className="cs-title">Conjuntos de cartas</h3>
      <div className="cs-list">
        {sets.map(({ s, pieces }) => {
          const have = pieces.filter((p) => p.own).length;
          const done = have === pieces.length;
          return (
            <div key={s.id} className={`cs-set ${done ? 'done' : ''}`}>
              <div className="cs-head">
                <b>{s.name}</b>
                <span className="cs-count">{done ? '✓ completo' : `${have}/${pieces.length}`}</span>
              </div>
              <div className="cs-pieces">
                {pieces.map(({ item, own }) => (
                  <div key={item.id} className={`cs-piece ${own ? 'own' : 'missing'}`}>
                    <span className="cs-kind">{LABEL[item.kind] ?? item.kind}</span>
                    <ShelfItem
                      it={item}
                      save={save}
                      locked={!own}
                      onOpen={() => onOpen(item)}
                      footer={own ? <span className="small cs-own">✓ Tenho</span> : <span className="small muted"><LockSimple size={12} weight="bold" /> Falta</span>}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const CARD_FILTER_KEY = 'truco:inv-cartas-filtro';

/** Pedido 188: aba "Cartas" — tabela Frente | Naipe, uma linha por tema; cada coluna equipa separado. */
function CardsTable({ save, isEq, onOpen, onEquip, prog }: { save: SaveData; isEq: (it: ShopItem) => boolean; onOpen: (it: ShopItem) => void; onEquip: (it: ShopItem) => void; prog: ReturnType<typeof collectionProgress> }) {
  const has = (it: ShopItem) => isOwned(save.owned, it.id);
  // mesma regra das outras abas: míticos só se tiver; exclusivos (Fundador/Primeira Dama) só se tiver
  const visible = (kind: ItemKind) => [...ownedSecret(save.owned, kind), ...itemsOf(kind).filter((i) => !isMythic(i) || has(i))];
  const fronts = visible('front');
  const suits = visible('suits');
  const byId = new Map([...fronts, ...suits].map((i) => [i.id, i]));
  const used = new Set<string>();
  const all: CardRow[] = [];
  const rows = all;
  for (const cs of CARD_SETS) {
    const f = byId.get(cs.front), n = byId.get(cs.suits);
    if (!f && !n) continue;
    rows.push({ name: cs.name, front: f, suits: n });
    used.add(cs.front).add(cs.suits);
  }
  for (const f of fronts) if (!used.has(f.id)) rows.push({ name: f.name, front: f });
  for (const n of suits) if (!used.has(n.id)) rows.push({ name: n.name, suits: n });
  // pedido 191: filtro e ordem próprios da aba (raridade por linha, ordem por peça mais rara)
  const [cf, setCf] = useState<InvFilter>(() => {
    try {
      return { ...DEFAULT_CARD_FILTER, ...JSON.parse(sessionStorage.getItem(CARD_FILTER_KEY) ?? '{}') };
    } catch {
      return DEFAULT_CARD_FILTER;
    }
  });
  const [sheet, setSheet] = useState(false);
  const setF = (f: InvFilter) => {
    setCf(f);
    try {
      sessionStorage.setItem(CARD_FILTER_KEY, JSON.stringify(f));
    } catch {
      /* sem armazenamento */
    }
  };
  const shown = applyCardFilter(all, cf, has);
  const nOn = Number(cf.rarities.length > 0) + Number(cf.sort !== 'tema');
  const sortLabel = CARD_SORTS.find((o) => o.id === cf.sort)?.label ?? '';
  const fr = prog.byKind.find((k) => k.kind === 'front') ?? { have: 0, total: 0 };
  const su = prog.byKind.find((k) => k.kind === 'suits') ?? { have: 0, total: 0 };
  // pedido 190: quando o cabeçalho gruda no topo, vira um bloco sólido que cobre tudo acima dele
  const headRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const h = headRef.current;
    const sc = h?.closest('.screen');
    if (!h || !sc) return;
    const check = () => {
      // o sticky conta a partir do conteúdo da tela (depois do padding-top)
      const top = (parseFloat(getComputedStyle(h).top) || 0) + (parseFloat(getComputedStyle(sc).paddingTop) || 0);
      setStuck(h.getBoundingClientRect().top - sc.getBoundingClientRect().top <= top + 0.5 && sc.scrollTop > 0);
    };
    check();
    sc.addEventListener('scroll', check, { passive: true });
    return () => sc.removeEventListener('scroll', check);
  }, []);
  const cell = (it?: ShopItem) => {
    if (!it) return <div className="ct-cell empty" aria-hidden />;
    const own = has(it);
    const eq = own && isEq(it);
    return (
      <div className={`ct-cell ${own ? '' : 'locked'} ${eq ? 'eq' : ''}`}>
        <ShelfItem
          it={it}
          save={save}
          locked={!own}
          equipped={eq}
          wish={!own && save.wishlist.includes(it.id)}
          onOpen={() => (own && !eq ? onEquip(it) : onOpen(it))}
          footer={eq ? <span className="small ct-on">✓ Equipado</span> : own ? <span className="small muted">Tocar para usar</span> : <span className="small muted"><LockSimple size={12} weight="bold" /> Não tem</span>}
        />
      </div>
    );
  };
  return (
    <section className="cards-table">
      <div className="ct-tools">
        <p className="ct-active small">
          {cf.rarities.length ? <>Raridade: <b>{cf.rarities.map((r) => RARITY[r].label).join(', ')}</b> · </> : <>Todas as raridades · </>}
          Ordem: <b>{sortLabel.replace(' (padrão)', '')}</b>
          {nOn > 0 && (
            <>
              {' '}· <button className="btn link" onClick={() => setF(DEFAULT_CARD_FILTER)}>Limpar</button>
            </>
          )}
        </p>
        <button className={`btn small filter-btn ${nOn ? 'on' : ''}`} onClick={() => setSheet(true)} aria-label="Filtros">
          <Funnel size={18} weight={nOn ? 'fill' : 'bold'} />{nOn ? <span className="filter-count">{nOn}</span> : null}
        </button>
      </div>
      {sheet && (
        <FilterSheet
          value={cf}
          hasDama={ownedSecret(save.owned).some((i) => i.rarity === 'dama')}
          hasFundador={hasFundador(save.owned)}
          onChange={setF}
          onClose={() => setSheet(false)}
          sorts={CARD_SORTS}
          noGroup
          reset={DEFAULT_CARD_FILTER}
          rarityHint="Mostra os conjuntos com ao menos uma peça das raridades marcadas."
        />
      )}
      <div ref={headRef} className={`ct-head ${stuck ? 'stuck' : ''}`}>
        <span>Frente <b className="tabnum">{fr.have}/{fr.total}</b></span>
        <span>Naipe <b className="tabnum">{su.have}/{su.total}</b></span>
      </div>
      {shown.length === 0 && <p className="muted center">Nenhum conjunto com esses filtros.</p>}
      {shown.map((r) => (
        <div key={(r.front?.id ?? '') + (r.suits?.id ?? '')} className="ct-row">
          <div className="ct-name">{r.name}</div>
          <div className="ct-cells">
            {cell(r.front)}
            {cell(r.suits)}
          </div>
        </div>
      ))}
    </section>
  );
}

/** Pedido 239: prévia do item principal equipado em cada cartão do hub. */
function HubPreview({ id, save }: { id: HubId; save: SaveData }) {
  const e = save.equipped;
  if (id === 'perfil') return <Avatar id={myAvatarId(save)} frame={e.frame} size={104} />;
  if (id === 'mesa') {
    const t = itemById(e.table);
    return t ? <span className="hub-thumb">{<ItemThumb it={t} save={save} />}</span> : null;
  }
  if (id === 'partida') {
    const it = (e.shout ? itemById(e.shout) : undefined) ?? (e.signal ? itemById(e.signal) : undefined);
    return it ? <span className="hub-thumb">{<ItemThumb it={it} save={save} />}</span> : null;
  }
  const v2 = !!save.av2 && av2Enabled();
  const cs = conjuntos(save, v2);
  const u = conjuntoEmUso(cs) ?? conjuntoMaisPerto(cs);
  if (!u) return <span className="hub-thumb muted"><Stack size={40} weight="duotone" /></span>;
  return (
    <span className="hub-set">
      <span className="hub-set-row">
      {u.theme && <KitIcon name={u.theme.icon} color={u.color} size={40} />}
      {v2 && u.av2Items.some((i) => save.av2?.items.includes(i)) ? (
        <Avatar id={encodeLook(u.av2Items.filter((i) => save.av2!.items.includes(i)).reduce((l, i) => ({ ...l, [v2ItemById(i)!.slot]: i }), { ...save.av2!.eq }))} size={64} />
      ) : null}
      </span>
      <small className="tabnum hub-set-n">{u.have}/{u.total} peças</small>
    </span>
  );
}

/** Pedido 241: mesmo indicador de tenho / não tenho em todas as peças do conjunto. */
function OwnTag({ own }: { own: boolean }) {
  return own ? (
    <span className="small own-tag"><CheckCircle size={12} weight="fill" /> Tenho</span>
  ) : (
    <span className="small muted"><LockSimple size={12} weight="bold" /> Não tem</span>
  );
}

/** Pedido 239: conjuntos temáticos com TUDO do tema (itens da loja + peças do avatar novo). */
function ConjuntosTab({ save, update, flash, onOpen, bonusId }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; flash: (t: string) => void; onOpen: (it: ShopItem) => void; bonusId?: string }) {
  const v2 = !!save.av2 && av2Enabled();
  const cs = conjuntos(save, v2);
  const has = (it: ShopItem) => isOwned(save.owned, it.id);
  const pct = (h: number, t: number) => `${t ? Math.round((h / t) * 100) : 0}%`;
  const equipAll = (c: Conjunto) => {
    update((s) => {
      let x = c.theme ? equipTheme(s, c.theme.id) : s;
      if (x.av2) x = c.av2Items.filter((i) => x.av2!.items.includes(i)).reduce((acc, i) => equipItem(acc, v2ItemById(i)!.slot, i), x);
      for (const it of c.items) if (!c.theme && has(it)) x = applyEquip(x, it);
      return x;
    });
    flash(`Conjunto ${c.name} equipado`);
  };
  return (
    <div className="theme-list">
      <p className="small muted center conj-note">Nem todos os itens fazem parte de um conjunto.</p>
      {cs.map((c) => {
        const on = bonusId === c.id;
        return (
          <section key={c.id} className={`theme-card theme-${c.id} ${on ? 'bonus-on' : ''}`} style={{ ['--th' as string]: c.color }}>
            <div className="theme-head">
              <span className="theme-icon">{c.theme ? <KitIcon name={c.theme.icon} color={c.color} size={34} /> : <Stack size={30} weight="duotone" color={c.color} />}</span>
              <div>
                <b>{c.name}</b>
                <small className="tabnum">
                  {c.have}/{c.total} peças{c.have === c.total ? ' · completo' : ''}
                </small>
              </div>
              <button className="btn small primary" disabled={!c.have} onClick={() => equipAll(c)}>
                Equipar conjunto
              </button>
            </div>
            <div className="coll-bar thin">
              <i style={{ width: pct(c.have, c.total) }} />
            </div>
            <div className="shelf grid theme-pieces">
              {c.items.map((it) => {
                const own = has(it);
                return (
                  <ShelfItem
                    key={it.id}
                    it={it}
                    save={save}
                    locked={!own}
                    equipped={own && isEquipped(save, it)}
                    wish={!own && save.wishlist.includes(it.id)}
                    onOpen={() => onOpen(it)}
                    footer={<OwnTag own={own} />}
                  />
                );
              })}
              {(() => {
                // pedido 245: o personagem exclusivo abre o conjunto dele, no card exclusivo (não conta nas peças)
                const r = charRarity(c.id);
                if (!r || !save.av2 || !save.av2.chars.includes(c.id)) return null;
                const worn = save.av2.eq.char === c.id;
                return (
                  <button
                    key={'char-' + c.id}
                    className={`shelf-item r-${r} ${worn ? 'is-equipped' : ''}`}
                    onClick={() => !worn && (update((s) => setLook(s, { ...s.av2!.eq, char: c.id })), flash(`Equipado: ${charById(c.id)?.name}`))}
                  >
                    {worn && (<span className="gold-check equipped" aria-label="Equipado"><CheckCircle size={18} weight="fill" /> Equipado</span>)}
                    <span className="shelf-preview"><Avatar id={encodeLook({ char: c.id })} size={60} /></span>
                    <span className="shelf-name"><FitText min={10}>{charById(c.id)?.name ?? ''}</FitText></span>
                    <RarityTag rarity={r} />
                    <span className="shelf-foot"><OwnTag own /></span>
                  </button>
                );
              })()}
              {c.av2Items.map((i) => {
                const d = v2ItemById(i);
                if (!d || !save.av2) return null;
                const own = save.av2.items.includes(i);
                const worn = save.av2.eq[d.slot] === i;
                return (
                  <button
                    key={i}
                    className={`shelf-item r-${d.rarity} ${own ? '' : 'locked'} ${worn ? 'is-equipped' : ''}`}
                    style={{ ['--rar' as string]: RARITY[d.rarity as Rarity]?.color }}
                    onClick={() => own && !worn && (update((s) => equipItem(s, d.slot, i)), flash(`Equipado: ${d.name}`))}
                  >
                    {worn && (<span className="gold-check equipped" aria-label="Equipado"><CheckCircle size={18} weight="fill" /> Equipado</span>)}
                    <span className="shelf-preview"><Avatar id={encodeLook({ ...save.av2.eq, [d.slot]: i })} size={60} /></span>
                    <span className="shelf-name"><FitText min={10}>{d.name}</FitText></span>
                    <RarityTag rarity={d.rarity as Rarity} />
                    <span className="shelf-foot"><OwnTag own={own} /></span>
                  </button>
                );
              })}
            </div>
            {c.theme && (
              <p className={`theme-bonus small ${on ? 'on' : ''}`}>
                <Sparkle size={14} weight="fill" /> <b>Bônus de conjunto completo{on ? ' (ativo!)' : ''}:</b> {c.theme.bonus}
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
