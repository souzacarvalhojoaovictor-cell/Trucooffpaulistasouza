import { FitText } from '../FitText';
import type React from 'react';
import { useEffect, useState } from 'react';
import { PHRASES } from '../../bots/phrases';
import type { Card, Suit } from '../../engine/cards';
import { DEFAULT_KIT_MAP, itemById, teamName, type ShopItem } from '../../state/catalog';
import type { Equipped, SaveData } from '../../state/store';
import { CardBack, CardView } from '../CardView';
import { KitIcon, SuitShape } from '../cardArt';
import { Avatar, Modal, PlayerName, TitleBadge, teamCls } from '../common';
import { TableFx } from '../themeArt';
import { TrucoBanner } from '../TrucoBanner';
import { shoutCls } from '../ShoutBanner';
import { Scoreboard } from '../Scoreboard';

const C = (rank: Card['rank'], suit: Suit): Card => ({ rank, suit });
/** Vira J → manilhas são os Reis. */
const VIRA = C('J', 'o');
const SUIT_ORDER: Suit[] = ['o', 'e', 'c', 'p'];
const SUIT_LABEL: Record<Suit, string> = { o: '♦ Pica-fumo', e: '♠ Espadilha', c: '♥ Copas', p: '♣ Zap' };

/** O que fica equipado se o item for usado. */
export function withItem(eq: Equipped, it: ShopItem): Equipped {
  switch (it.kind) {
    case 'back':
    case 'front':
    case 'suits':
    case 'table':
    case 'frame':
    case 'kit':
      return { ...eq, [it.kind]: it.id };
    case 'name':
      return { ...eq, nameFx: it.id };
    case 'team':
      return { ...eq, teamUs: it.id };
    case 'title':
      return { ...eq, title: it.id };
    case 'shout':
      return { ...eq, shout: it.id };
    case 'board':
      return { ...eq, board: it.id };
    default:
      return eq;
  }
}

/** Miniatura do item na prateleira. */
export function ItemThumb({ it, save }: { it: ShopItem; save: SaveData }) {
  const av = save.profile?.avatar ?? 'av01';
  const eq = save.equipped;
  switch (it.kind) {
    case 'avatar':
      return <Avatar id={it.avatar!} size={60} />;
    case 'frame':
      return <Avatar id={av} size={56} frame={it.id} />;
    case 'name':
      return (
        // fonte ajustada ao tamanho do nome para ele caber inteiro na prateleira (sem "Sou…")
        <span className="name-thumb" style={{ fontSize: `${Math.min(13, 118 / Math.max(1, (save.profile?.name ?? 'Você').length))}px` }}>
          <PlayerName name={save.profile?.name ?? 'Você'} fx={it.id} />
        </span>
      );
    case 'back':
      return <CardBack back={it.id} style={{ width: 46 }} />;
    case 'front':
      return (
        <span className="thumb-cards">
          <CardView card={C('K', 'c')} front={it.id} suits={eq.suits} />
          <CardView card={C('7', 'p')} front={it.id} suits={eq.suits} />
        </span>
      );
    case 'suits':
      return (
        <svg viewBox="0 0 220 60" width="112" height="32" aria-hidden className="suits-thumb">
          {SUIT_ORDER.map((s, i) => (
            <g key={s} transform={`translate(${30 + i * 53} 30)`}>
              <SuitShape suit={s} set={it.id} size={0.5} />
            </g>
          ))}
        </svg>
      );
    case 'table':
      return <span className={`table-swatch ${it.fx ?? ''}`} style={{ background: it.css }} />;
    case 'team':
      return (
        <span className={`team-thumb r-${it.rarity}`}>
          {/* só o brasão: o nome já aparece embaixo do cartão */}
          <span className="team-crest">
            <KitIcon name={it.icon ?? 'person'} size={30} color="#fff7dc" />
          </span>
        </span>
      );
    case 'phrases': {
      const ph = PHRASES.find((p) => `phrases:${p.pack}` === it.id);
      return <span className="phr-preview">“{ph?.text ?? '…'}”</span>;
    }
    case 'title':
      return <TitleBadge id={it.id} />;
    case 'board':
      return (
        <span className="board-thumb">
          <Scoreboard board={it.id} us={7} them={5} usName={teamName(eq.teamUs, 'NÓS')} themName={teamName(eq.teamThem, 'ELES')} mid={<div className="hand-value v3">Vale 3</div>} />
        </span>
      );
    case 'shout':
      return (
        <span className={`shout-thumb ${shoutCls(it.id) || 'classic'}`}>
          <FitText className="tb-word" min={9}>TRUCO!</FitText>
        </span>
      );
    case 'kit':
      return it.designs ? (
        <span className="thumb-cards">
          <CardView card={C('K', 'p')} vira={VIRA} kit={{ kit: it.id, map: DEFAULT_KIT_MAP }} front={eq.front} suits={eq.suits} />
        </span>
      ) : (
        <span className="thumb-cards">
          <CardView card={C('K', 'p')} vira={VIRA} front={eq.front} suits={eq.suits} />
        </span>
      );
  }
}

const SHOUT_STEPS: [number, string, number][] = [
  [3, 'TRUCO!', 1700],
  [6, 'SEIS!', 2100],
  [9, 'NOVE!', 2300],
  [12, 'DOZE!', 2900],
];

/** Prévia do placar: pontua dos dois lados, chega na mão de 11 e fecha com a vitória. */
function BoardPreview({ id, us, them }: { id: string; us: string; them: string }) {
  const STEPS: [number, number][] = [[6, 5], [9, 5], [9, 8], [11, 8], [11, 10], [12, 10]];
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => setI((x) => (x + 1) % STEPS.length), i === STEPS.length - 1 ? 2600 : 1500);
    return () => window.clearTimeout(t);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const [a, b] = STEPS[i];
  return (
    <div className="pv-board">
      <Scoreboard key={id} board={id} us={a} them={b} usName={us} themName={them} won={a >= 12} mid={<div className={`hand-value v${a === 11 || b === 11 ? 1 : 3}`}>{a === 11 || b === 11 ? 'Mão de 11' : 'Vale 3'}</div>} />
    </div>
  );
}

/** Prévia do grito: toca truco → seis → nove → doze, em ciclo. */
function ShoutPreview({ id, reduced }: { id: string; reduced: boolean }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => setStep((s) => (s + 1) % SHOUT_STEPS.length), SHOUT_STEPS[step][2]);
    return () => window.clearTimeout(t);
  }, [step]);
  const [value, text] = SHOUT_STEPS[step];
  return (
    <div className="pv-shout">
      <small className="pv-level">{step + 1}/4</small>
      <TrucoBanner key={`${id}-${step}`} value={value} text={text} who="Você" ours reduced={reduced} shout={id} />
    </div>
  );
}

/**
 * Prévia do item: mostra só o que ele muda, sobre a mesa equipada (ou a mesa do item).
 * Verso grande sozinho (com leque atrás), frente/naipes em 4 cartas, as 4 manilhas do kit,
 * a mesa vazia com monte e vira, o avatar grande com moldura e nome, ou o placar do time.
 */
export function PreviewTable({ it, save }: { it: ShopItem; save: SaveData }) {
  const eq = withItem(save.equipped, it);
  const table = itemById(eq.table);
  const avatar = it.kind === 'avatar' ? it.avatar! : (save.profile?.avatar ?? 'av01');
  const kitMap = save.kitMaps[eq.kit] ?? DEFAULT_KIT_MAP;
  const name = save.profile?.name ?? 'Você';
  let body: React.ReactNode;
  switch (it.kind) {
    case 'back':
      body = (
        <div className="pv-back-fan">
          <CardBack back={eq.back} className="fan f1" light />
          <CardBack back={eq.back} className="fan f2" light />
          <CardBack back={eq.back} className="hero" />
        </div>
      );
      break;
    case 'front':
    case 'suits':
      body = (
        <div className="pv-row">
          {[C('K', 'c'), C('Q', 'p'), C('J', 'o'), C('7', 'e')].map((c, i) => (
            <CardView key={i} card={c} front={eq.front} suits={eq.suits} />
          ))}
        </div>
      );
      break;
    case 'kit':
      body = (
        <div className="pv-row">
          {SUIT_ORDER.map((st) => (
            <CardView key={st} card={C('K', st)} vira={VIRA} highlight front={eq.front} suits={eq.suits} kit={{ kit: it.id, map: kitMap }} />
          ))}
        </div>
      );
      break;
    case 'table':
      body = (
        <div className="pv-deck">
          <div className="pv-stack">
            {[0, 1, 2].map((i) => (
              <CardBack key={i} back={eq.back} light style={{ transform: `translate(${i * -1.5}px, ${i * -1.5}px)` }} />
            ))}
          </div>
          <div className="pv-vira-card">
            <CardView card={VIRA} front={eq.front} suits={eq.suits} />
          </div>
        </div>
      );
      break;
    case 'team':
      body = (
        <div className="pv-score big">
          <span className={teamCls(eq.teamUs)}>{teamName(eq.teamUs, 'NÓS')}</span>
          <b>7 x 5</b>
          <span>{teamName(eq.teamThem === it.id ? 'team:eles' : eq.teamThem, 'ELES')}</span>
        </div>
      );
      break;
    case 'board':
      body = <BoardPreview id={it.id} us={teamName(eq.teamUs, 'NÓS')} them={teamName(eq.teamThem, 'ELES')} />;
      break;
    case 'shout':
      body = <ShoutPreview id={it.id} reduced={!!save.settings.reducedEffects} />;
      break;
    case 'phrases': {
      const phrase = PHRASES.filter((p) => `phrases:${p.pack}` === it.id).slice(0, 3);
      body = (
        <div className="pv-hero">
          <Avatar id={avatar} size={64} frame={eq.frame} />
          {phrase.map((p) => (
            <span key={p.id} className="bubble">
              {p.text}
            </span>
          ))}
        </div>
      );
      break;
    }
    default:
      body = (
        <div className="pv-hero">
          <Avatar id={avatar} size={108} frame={eq.frame} />
          <span className="pv-name">
            <PlayerName name={name} fx={eq.nameFx} />
          </span>
          <TitleBadge id={eq.title} />
        </div>
      );
  }
  return (
    <div className={`preview-table pv-${it.kind} ${table?.fx ?? ''}`} style={{ background: table?.css }}>
      <TableFx fx={table?.fx} />
      {body}
    </div>
  );
}

/** Montar manilhas: escolhe o desenho do kit em ♦ ♠ ♥ ♣ (Zap). */
export function KitBuilder({ kitId, save, onSave, onClose }: { kitId: string; save: SaveData; onSave: (map: [number, number, number, number]) => void; onClose: () => void }) {
  const it = itemById(kitId)!;
  const [map, setMap] = useState<[number, number, number, number]>(save.kitMaps[kitId] ?? DEFAULT_KIT_MAP);
  const [slot, setSlot] = useState(3);
  const choose = (d: number) => {
    const next = [...map] as [number, number, number, number];
    const other = next.indexOf(d);
    if (other >= 0 && other !== slot) next[other] = next[slot]; // troca, sem repetir desenho
    next[slot] = d;
    setMap(next);
  };
  return (
    <Modal onClose={onClose} className="sheet kit-builder">
      <h3>Montar manilhas: {it.name}</h3>
      <p className="small muted">Toque numa manilha e depois no desenho. Cada naipe tem um desenho diferente.</p>
      <div className="kb-slots">
        {SUIT_ORDER.map((s, i) => (
          <button key={s} className={`kb-slot ${slot === i ? 'on' : ''}`} onClick={() => setSlot(i)}>
            <CardView card={C('K', s)} vira={VIRA} front={save.equipped.front} suits={save.equipped.suits} kit={{ kit: kitId, map }} />
            <small>{SUIT_LABEL[s]}</small>
          </button>
        ))}
      </div>
      <div className="kb-designs">
        {it.designs!.map((d, i) => (
          <button key={d} className={`kb-design ${map[slot] === i ? 'on' : ''} ${map.includes(i) ? 'used' : ''}`} onClick={() => choose(i)} aria-label={d}>
            <KitIcon name={d} color="#f5ebd7" />
          </button>
        ))}
      </div>
      <div className="modal-actions">
        <button className="btn secondary" onClick={onClose}>
          Cancelar
        </button>
        <button className="btn primary" onClick={() => onSave(map)}>
          Salvar
        </button>
      </div>
    </Modal>
  );
}
