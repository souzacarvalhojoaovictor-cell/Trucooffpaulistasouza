import { useState, type CSSProperties } from 'react';
import { PencilSimple, Trophy } from '@phosphor-icons/react';
import { ACHIEVEMENTS } from '../state/achievements';
import { ALL_ITEMS, itemById, RARITY, RARITY_ORDER, type ShopItem } from '../state/catalog';
import { ItemSheet, type Viewer } from './ItemSheet';
import type { PublicSummary } from '../state/friends';
import { defaultSave, type SaveData } from '../state/store';
import { Avatar, Modal, PlayerName, RankBadge, TitleBadge } from './common';
import { ItemThumb } from './screens/ItemPreview';
import { LegendBadge } from './screens/Journey';
import { mythicGlowClass } from './mythicShowcase';

const SLOTS: [keyof NonNullable<PublicSummary['showcase']>, string][] = [
  ['table', 'Mesa'],
  ['back', 'Verso'],
  ['shout', 'Grito'],
  ['board', 'Placar'],
  ['suits', 'Naipes'],
  ['team', 'Time'],
];

/** Perfil = vitrine (pedido 73). Mesmo layout para você e para amigos (só leitura). */
export function ProfileShowcase({ p, onPickFeatured, viewer }: { p: PublicSummary; onPickFeatured?: () => void; viewer?: Viewer }) {
  const sc = p.showcase;
  // pedido 111.5: no perfil de amigo, cada item equipado abre a prévia da coleção
  const [peek, setPeek] = useState<ShopItem | null>(null);
  const tap = (it: ShopItem | undefined) => (viewer && it ? { role: 'button' as const, tabIndex: 0, className: 'pvs-tap', onClick: () => setPeek(it) } : {});
  const avItem = ALL_ITEMS.find((i) => i.kind === 'avatar' && i.avatar === p.avatar);
  // miniaturas precisam de um "save" com o avatar e o que está equipado
  const fake: SaveData = (() => {
    const s = defaultSave();
    return {
      ...s,
      profile: { name: p.name, avatar: p.avatar, createdAt: '' },
      equipped: { ...s.equipped, teamUs: sc?.team ?? s.equipped.teamUs, front: sc?.front ?? s.equipped.front, suits: sc?.suits ?? s.equipped.suits, back: sc?.back ?? s.equipped.back, nameFx: p.nameFx },
    };
  })();
  const pct = (h: number, t: number) => (t ? Math.round((h / t) * 100) : 0);
  const equippedIds = [p.frame, p.nameFx, p.title, sc?.table, sc?.back, sc?.shout, sc?.board, sc?.suits, sc?.team, p.kit];
  return (
    <div className="pv-showcase">
      {peek && viewer && <ItemSheet it={peek} viewer={viewer} onClose={() => setPeek(null)} />}
      <div className="pvs-head">
        <span {...tap(avItem)}><Avatar id={p.avatar} frame={p.frame} size={104} className={mythicGlowClass(equippedIds)} /></span>
        <div className="pvs-id">
          <h3 {...tap(itemById(p.nameFx ?? ''))}>
            <PlayerName name={p.name} fx={p.nameFx} />
          </h3>
          {viewer && itemById(p.frame ?? '') && p.frame !== 'frame:nenhuma' && (
            <button className="btn link small pvs-frame" onClick={() => setPeek(itemById(p.frame!)!)}>Moldura: {itemById(p.frame!)!.name}</button>
          )}
          {p.title && p.title !== 'title:nenhum' && <TitleBadge id={p.title} />}
          <small className="muted">{p.me ? 'você' : `@${p.username}`}</small>
          {p.legend && <LegendBadge />}
          <span className="pvs-rank">
            <RankBadge points={p.rankPoints} size={24} showLabel /> <small className="muted tabnum">{p.rankPoints} PR</small>
          </span>
        </div>
      </div>

      {sc && (
        <div className="pvs-gear" aria-label="Itens equipados">
          {SLOTS.map(([k, label]) => {
            const it = itemById(sc[k] as string);
            return (
              <div key={k} {...tap(it)} className={`pvs-slot r-${it?.rarity ?? 'comum'} ${viewer && it ? 'pvs-tap' : ''}`} style={{ ['--rar' as string]: RARITY[it?.rarity ?? 'comum'].color } as CSSProperties}>
                <span className="pvs-thumb">{it && <ItemThumb it={it} save={fake} />}</span>
                <small>{label}</small>
              </div>
            );
          })}
        </div>
      )}

      <div className="pvs-stats">
        <div><b className="tabnum">{p.games}</b><small>partidas</small></div>
        <div><b className="tabnum">{p.wins}</b><small>vitórias</small></div>
        <div><b className="tabnum">{p.games ? `${p.pct}%` : '-'}</b><small>de vitória</small></div>
        <div><b className="tabnum">{p.bestStreak}</b><small>maior sequência</small></div>
        <div><b className="tabnum">{sc?.trucosWon ?? 0}</b><small>trucos ganhos</small></div>
        <div><b className="tabnum">{p.stars}</b><small>estrelas</small></div>
      </div>

      <div className="pvs-block">
        <div className="pvs-title">
          <Trophy size={16} weight="duotone" /> Conquistas em destaque
          {onPickFeatured && (
            <button className="btn small pvs-edit" onClick={onPickFeatured}>
              <PencilSimple size={14} /> Escolher
            </button>
          )}
        </div>
        <div className="pvs-feat">
          {(sc?.featured ?? []).length === 0 && <small className="muted">Nenhuma conquista ainda.</small>}
          {(sc?.featured ?? []).map((id) => {
            const a = ACHIEVEMENTS.find((x) => x.id === id);
            if (!a) return null;
            return (
              <div key={id} className={`pvs-ach ${a.mythic ? 'mythic' : ''}`}>
                <Trophy size={20} weight="fill" />
                <b>{a.name}</b>
                <small>{a.desc}</small>
              </div>
            );
          })}
        </div>
      </div>

      {sc && (
        <div className="pvs-block">
          <div className="pvs-title">
            Coleção <span className="tabnum">{sc.have}/{sc.total}</span>
          </div>
          <span className="pvs-bar">
            <i style={{ width: `${pct(sc.have, sc.total)}%` }} />
          </span>
          <div className="pvs-rar">
            {RARITY_ORDER.map((r) => {
              const v = sc.byRarity[r] ?? { have: 0, total: 0 };
              return (
                <span key={r} style={{ ['--rar' as string]: RARITY[r].color } as CSSProperties}>
                  <b>{RARITY[r].label}</b>
                  <small className="tabnum">
                    {v.have}/{v.total}
                  </small>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/** Escolha das 3 conquistas em destaque (só no seu perfil). */
export function FeaturedPicker({ save, onSave, onClose }: { save: SaveData; onSave: (ids: string[]) => void; onClose: () => void }) {
  const unlocked = ACHIEVEMENTS.filter((a) => save.achievements?.[a.id]);
  const [sel, setSel] = useState<string[]>(() => (save.profile?.featured ?? []).filter((id) => unlocked.some((a) => a.id === id)).slice(0, 3));
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 3 ? s : [...s, id]));
  return (
    <Modal className="sheet feat-picker" onClose={onClose}>
      <h3>Conquistas em destaque</h3>
      <p className="small muted">Escolha até 3 ({sel.length}/3).</p>
      <div className="feat-list">
        {unlocked.length === 0 && <p className="small muted">Você ainda não tem conquistas.</p>}
        {unlocked.map((a) => (
          <button key={a.id} className={`feat-row ${sel.includes(a.id) ? 'on' : ''}`} onClick={() => toggle(a.id)}>
            <Trophy size={18} weight={sel.includes(a.id) ? 'fill' : 'regular'} />
            <span>
              <b>{a.name}</b>
              <small>{a.desc}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>
          Cancelar
        </button>
        <button
          className="btn gold"
          onClick={() => {
            onSave(sel);
            onClose();
          }}
        >
          Salvar
        </button>
      </div>
    </Modal>
  );
}
