import { myAvatarId } from '../avatar/v2/save';
import { createPortal } from 'react-dom';
import { InkGlyphs, useInkWrite } from './inkWrite';
import { useId, type CSSProperties, type ReactNode } from 'react';
import { FundadorFrameFx, WaxSeal } from './fundadorArt';
import { DamaFrameFx } from './damaArt';
import { Crown } from '@phosphor-icons/react';
import { hasDailyCrown } from '../state/cloud';
import { divisionOf, rankLabel, ROMAN, tierOf } from '../state/ranked';
import { ChipIcon, CountUp } from './design';
import { avatarUrl, itemById, RARITY, type Rarity } from '../state/catalog';
import { fallbackId, lookForId, useLookUrl } from '../avatar/v2/render';
import { dailyAvailable, localDate, type SaveData } from '../state/store';

export function Avatar({ id, size = 48, frame, className = '', style, team }: { id: string; size?: number; frame?: string; className?: string; style?: CSSProperties; team?: 'us' | 'them' }) {
  const it = frame ? itemById(frame) : undefined;
  const f = it?.css;
  const fx = it?.fx;
  const mythic = it?.rarity === 'mitico';
  const pad = f || fx ? Math.max(3, Math.round(size / 16)) : 0;
  // pedido 227: avatar v2 (personagem + itens) quando o interruptor está ligado ou o id já vem montado ("v2:…")
  const v2url = useLookUrl(lookForId(id));
  const lenda = fallbackId(id) === 'jornada-lenda';
  return (
    <span
      className={`avatar ${team ? 'team-' + team : ''} ${fx ? 'frame-fx ' + fx : ''} ${mythic ? 'frame-mythic' : ''} ${lenda ? 'av-lenda' : ''} ${className}`}
      style={{ width: size, height: size, ...(pad ? { background: f, padding: pad } : {}), ...({ ['--avpad' as string]: `${pad}px` } as CSSProperties), ...style }}
    >
      {fx === 'fr-suprema' && <i className="suprema-burst" aria-hidden />}
      <img src={v2url ?? avatarUrl(fallbackId(id))} alt="" width={size} height={size} draggable={false} />
      {/* pedido 56: avatar mítico Lenda do Truco — brilho passando e faíscas na coroa */}
      {lenda && (
        <i className="lenda-av-fx" aria-hidden>
          <b />
          <b />
          <b />
        </i>
      )}
      {mythic && <i className="myth-aura" aria-hidden />}
      {fx === 'fr-suprema' && (
        <i className="suprema-stars" aria-hidden>
          {Array.from({ length: 8 }, (_, k) => (
            <b key={k} style={{ ['--k' as string]: k } as CSSProperties} />
          ))}
        </i>
      )}
      {/* pedido 70: Primeira Dama — corações e pétalas girando devagar e laço dourado */}
      {fx === 'fr-dama' && (
        <>
          <i className="dama-orbit" aria-hidden>
            {Array.from({ length: 10 }, (_, k) => (
              <b key={k} className={k % 2 ? 'petal' : 'heart'} style={{ ['--k' as string]: k } as CSSProperties} />
            ))}
          </i>
          <DamaFrameFx />
        </>
      )}
      {/* pedido 82: Fundador — marcas de edição beta girando e selo de cera */}
      {fx === 'fr-fundador' && <FundadorFrameFx />}
      {fx === 'fr-invicto' && (
        <i className="invicto-blades" aria-hidden>
          {Array.from({ length: 8 }, (_, k) => (
            <b key={k} style={{ ['--k' as string]: k } as CSSProperties} />
          ))}
        </i>
      )}
      {fx === 'fr-cartas' && (
        <>
          <i className="orbit lenda" aria-hidden>
            <b />
            <b />
            <b />
            <b />
          </i>
          <i className="orbit lenda-sparks" aria-hidden>
            {Array.from({ length: 6 }, (_, k) => (
              <b key={k} style={{ ['--k' as string]: k } as CSSProperties} />
            ))}
          </i>
        </>
      )}
    </span>
  );
}

/** Selo de raridade com a cor da raridade. */
export function RarityTag({ rarity }: { rarity: Rarity }) {
  return (
    <span className={`rarity-tag r-${rarity}`} style={{ color: RARITY[rarity].color }}>
      {RARITY[rarity].label}
    </span>
  );
}

/** Saldo em fichas de cassino; o número anima contando quando muda. */
export function Coins({ n, pill, animate = true }: { n: number; pill?: boolean; animate?: boolean }) {
  return (
    <span className={`coins ${pill ? 'coins-pill' : ''}`}>
      <ChipIcon size={pill ? 20 : 16} />
      {animate ? <CountUp value={n} /> : <span className="tabnum">{n}</span>}
    </span>
  );
}

export function TopBar({ save }: { save: SaveData }) {
  if (!save.profile) return null;
  return (
    <div className="topbar">
      <span className="topbar-av">
        <Avatar id={myAvatarId(save)} size={40} frame={save.equipped.frame} />
        {hasDailyCrown(localDate()) && <i className="daily-crown" title="1º lugar no desafio de hoje"><Crown size={16} weight="fill" /></i>}
      </span>
      <b className="topbar-name">{save.profile.name}</b>
      <span className="spacer" />
      <Coins n={save.coins} pill />
      {dailyAvailable(save) && <span className="dot-new" aria-label="Moedas diárias disponíveis" />}
    </div>
  );
}

/** Hotfix v1.32.1: janelas abrem num portal no topo da página (por cima de TUDO, nunca por baixo do menu). */
export function OnTop({ children }: { children: ReactNode }) {
  return typeof document === 'undefined' ? <>{children}</> : createPortal(children, document.body);
}

export function Modal({ children, onClose, className = '', inline = false }: { children: ReactNode; onClose?: () => void; className?: string; inline?: boolean }) {
  const box = (
    <div className={`modal-backdrop ${inline ? '' : 'on-top'}`} onClick={onClose}>
      <div className={`modal ${className}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  );
  return inline ? box : <OnTop>{box}</OnTop>;
}

export function Toggle({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="row toggle">
      <span>
        {label}
        {hint && <small className="muted block">{hint}</small>}
      </span>
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
      <i className="switch" aria-hidden />
    </label>
  );
}

export function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="row seg-row">
      <span>{label}</span>
      <div className="segmented" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={String(o.v)} role="radio" aria-checked={o.v === value} className={o.v === value ? 'on' : ''} onClick={() => onChange(o.v)}>
            {o.l}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Nome do jogador com o efeito de nome equipado. */
/** Pedido 118: inicial de cada palavra na variante com floreio da fonte (o resto do nome na forma normal). */
function swashCaps(text: string): ReactNode {
  return text.split(/( )/).map((w, i) => (w && w !== ' ' ? <span key={i}><span className="sw-cap">{w[0]}</span>{w.slice(1)}</span> : w));
}

/** `still`: sem animação de escrita (miniatura da grade da coleção). */
/** Pedido 206: pétalas do nome da Primeira Dama — lugar embaralhado (nunca duas seguidas no mesmo ponto), tempos diferentes. */
const ND_PETALS: [number, number, number][] = [[58, 3.3, 0], [8, 2.9, -0.55], [84, 3.6, -1.1], [30, 3.1, -1.7], [70, 3.4, -2.25], [18, 2.8, -2.8], [46, 3.5, -3.3]];

export function PlayerName({ name: rawName, fx, still = false }: { name: string; fx?: string; still?: boolean }) {
  const script = fx === 'name:fundador' || fx === 'name:dama';
  // pedido 118: nas assinaturas (Fundador, Primeira Dama) o nome sempre começa com maiúscula
  const name = script && rawName ? rawName[0].toLocaleUpperCase('pt-BR') + rawName.slice(1) : rawName;
  const ink = useInkWrite(name, fx === 'name:fundador' && !still);
  const inkDone = ink.phase !== 'write';
  const key = fx && fx !== 'name:padrao' ? fx.replace('name:', 'nfx-') : '';
  const mythic = !!fx && itemById(fx)?.rarity === 'mitico';
  // a pílula (fundo) fica no span de fora; o efeito (gradiente recortado no texto) no de dentro,
  // senão o fundo da pílula apaga o gradiente e o texto transparente some
  return (
    <span className={`pname ${fx === 'name:fundador' ? `nm-fund nf-ph-${ink.phase}` : ''}`} title={name}>
      {fx === 'name:fundador' ? (
        // pedido 111: o floreio fica dentro da caixa do nome, com a largura de cada nome
        <span className="nf-word">
          <span className={`pname-text ${key} ${mythic ? 'nfx-mythic' : ''} ${ink.glyphs ? 'nf-writing' : ''}`}>{ink.glyphs ? <InkGlyphs key={ink.cycle} g={ink.glyphs} done={inkDone} /> : swashCaps(name)}</span>
            <svg className={`nf-swash ${ink.glyphs ? 'drawing' : ''}`} style={{ ['--sw-delay' as string]: `${ink.swashDelay}s` } as CSSProperties} viewBox="0 0 160 16" preserveAspectRatio="none" aria-hidden>
              <path pathLength={1} d="M3 9 C24 3 52 13 82 8 C104 4 128 2 156 7 C140 6 126 10 112 13 C126 12 140 11 150 12" fill="none" stroke="url(#nf-gold)" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <defs>
                <linearGradient id="nf-gold" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#b8862e" />
                  <stop offset="0.5" stopColor="#fff2c0" />
                  <stop offset="1" stopColor="#d1aa55" />
                </linearGradient>
              </defs>
            </svg>
        </span>
      ) : (
        fx === 'name:dama' ? (
          // pedido 205: coração desenhado colado no nome e pétalas só sobre a largura do texto
          <span className="nd-word">
            <span className={`pname-text ${key}`}>{swashCaps(name)}</span>
            <svg className="nd-heart" viewBox="0 0 24 22" aria-hidden>
              <defs>
                <linearGradient id="nd-rg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#ffe6dc" />
                  <stop offset=".45" stopColor="#f2a993" />
                  <stop offset="1" stopColor="#b8644f" />
                </linearGradient>
              </defs>
              <path d="M12 21 C5 15.6 1 11.8 1 7.2 C1 3.6 3.7 1 7 1 C9.1 1 11 2.2 12 4 C13 2.2 14.9 1 17 1 C20.3 1 23 3.6 23 7.2 C23 11.8 19 15.6 12 21Z" fill="url(#nd-rg)" stroke="#7a2a20" strokeWidth="1.3" />
              <path d="M5 6.4 C5.4 4.6 6.8 3.6 8.4 3.8" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
            </svg>
            <i className="dama-petals" aria-hidden>
              {ND_PETALS.map(([x, d, dl], k) => (
                <b key={k} style={{ ['--x' as string]: `${x}%`, ['--d' as string]: `${d}s`, ['--dl' as string]: `${dl}s` } as CSSProperties} />
              ))}
            </i>
          </span>
        ) : (
          <span className={`pname-text ${key} ${mythic ? 'nfx-mythic' : ''} ${ink.glyphs ? 'nf-writing' : ''}`}>{ink.glyphs ? <InkGlyphs key={ink.cycle} g={ink.glyphs} done={inkDone} /> : name}</span>
        )
      )}
      {/* pedidos 108–109: Tinta de Ata — assinatura à pena (sublinhado floreado) + lacre novo ao lado */}
      {fx === 'name:fundador' && (
        <>
          <WaxSeal size={30} className="nf-seal s" />
          <WaxSeal size={64} className="nf-seal l" />
        </>
      )}
      {fx === 'name:fogo' && (
        <i className="lenda-flames" aria-hidden>
          {Array.from({ length: 9 }, (_, k) => (
            <b key={k} style={{ ['--k' as string]: k } as CSSProperties} />
          ))}
        </i>
      )}
      {fx === 'name:coroa-fogo' && <i className="fire-crown" aria-hidden />}
    </span>
  );
}

/** Classe do nome do time mítico (pedido 56): texto prismático animado no placar. */
export const teamCls = (id?: string) => {
  const r = id ? itemById(id)?.rarity : undefined;
  return r === 'mitico' ? 'team-mythic' : r === 'dama' ? 'team-dama' : r === 'fundador' ? 'team-fundador' : '';
};

/** Título embaixo do nome (pedido 55). Os míticos têm texto animado. */
export function TitleBadge({ id, small }: { id?: string; small?: boolean }) {
  const it = id && id !== 'title:nenhum' ? itemById(id) : undefined;
  if (!it || it.kind !== 'title') return null;
  return (
    <span className={`title-badge r-${it.rarity} ${it.rarity === 'mitico' ? 'tt-mythic' : ''} ${it.fx ?? ''} ${small ? 'small' : ''}`} style={{ ['--rar' as string]: RARITY[it.rarity].color } as CSSProperties}>
      <span className="tt-text">{it.name}</span>
    </span>
  );
}

/** Selo da divisão do Ranqueado (escudo com a cor da divisão e o degrau). */
export function RankBadge({ points, size = 22, showLabel = false }: { points: number; size?: number; showLabel?: boolean }) {
  const d = divisionOf(points);
  const t = tierOf(points);
  const gid = `rb-${d.id}${useId().replace(/:/g, '')}`;
  return (
    <span className={`rank-badge rb-${d.id}`} title={rankLabel(points)}>
      <svg width={size} height={size * 1.15} viewBox="0 0 40 46" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={d.color} />
            <stop offset="1" stopColor={d.dark} />
          </linearGradient>
        </defs>
        <path d="M20 2 L37 8 L35 28 C33 36 26 41 20 44 C14 41 7 36 5 28 L3 8 Z" fill={`url(#${gid})`} stroke="#120a04" strokeWidth="2.5" />
        <path d="M20 6 L33 11 L31.5 27 C30 33 25 37 20 39.5" fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="2" />
        {d.id === 'lenda' ? (
          <path d="M20 13 L23 21 L31 21 L24.5 26 L27 34 L20 29 L13 34 L15.5 26 L9 21 L17 21 Z" fill="#fff6d0" stroke="#5a0a2a" strokeWidth="1.5" />
        ) : (
          <text x="20" y="29" textAnchor="middle" fontSize="15" fontWeight="900" fontFamily="Georgia, serif" fill="#fff" stroke="#120a04" strokeWidth="0.8" paintOrder="stroke">
            {t ? ROMAN[t] : ''}
          </text>
        )}
      </svg>
      {showLabel && <b className="rb-label">{rankLabel(points)}</b>}
    </span>
  );
}

/** Pedido 75: Perfil e Estatísticas como abas da mesma tela. */
export function ProfileTabs({ on, onProfile, onStats }: { on: 'perfil' | 'stats'; onProfile: () => void; onStats: () => void }) {
  return (
    <div className="fr-tabs profile-tabs" role="tablist">
      <button role="tab" aria-selected={on === 'perfil'} className={on === 'perfil' ? 'on' : ''} onClick={onProfile}>
        Perfil
      </button>
      <button role="tab" aria-selected={on === 'stats'} className={on === 'stats' ? 'on' : ''} onClick={onStats}>
        Estatísticas
      </button>
    </div>
  );
}
