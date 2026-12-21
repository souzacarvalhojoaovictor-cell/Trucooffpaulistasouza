/**
 * Pedido 82: três estruturas de grito de truco.
 *  Padrão (ShoutBanner/TrucoBanner): todos os itens normais, do comum ao mítico.
 *  Fundador e Primeira Dama: uma coreografia própria por nível (Fase 2, pedido 83) — ver abaixo.
 * Só transform/opacity; no máximo 1 clarão por pedido.
 */
import type { CSSProperties } from 'react';
import { KitIcon } from './cardArt';
import { WaxSeal } from './fundadorArt';

export type ShoutStructure = 'padrao' | 'fundador' | 'dama';



const n = (k: number) => Array.from({ length: k }, (_, i) => i);
const v = (o: Record<string, string | number>) => o as CSSProperties;
const rnd = (i: number, salt = 1) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

interface Props {
  lvl: number;
  text: string;
  who: string;
  ours: boolean;
}

/** Posições dos selos que carimbam em volta da palavra (em % da tela), por nível. */
const SEALS: Record<number, [number, number, number][]> = {
  3: [[80, 60, -8]],
  6: [[20, 62, -12], [80, 62, 10]],
  9: [[14, 30, -14], [86, 30, 12], [50, 86, 4]],
  12: [[18, 32, -12], [82, 32, 12], [18, 70, 10], [82, 70, -10]],
};

/** Pena dourada (SVG próprio). */
function Quill() {
  return (
    <svg viewBox="0 0 120 40" aria-hidden>
      <defs>
        <linearGradient id="fsq" x1="0" x2="1">
          <stop offset="0" stopColor="#fff8dc" />
          <stop offset="0.6" stopColor="#f0d98c" />
          <stop offset="1" stopColor="#a87c22" />
        </linearGradient>
      </defs>
      <path d="M118 6 C88 0 46 8 14 30 L10 34 C48 24 90 22 118 6 Z" fill="url(#fsq)" stroke="#6a4a0c" strokeWidth="1.2" />
      <path d="M116 7 C80 12 44 22 12 32" stroke="#6a4a0c" strokeWidth="1" fill="none" />
      {n(9).map((i) => (
        <path key={i} d={`M${30 + i * 9} ${24 - i * 1.6} l${4 + i * 0.4} ${-6 - i * 0.3}`} stroke="#a87c22" strokeWidth="0.8" />
      ))}
      <path d="M14 30 L2 38 L10 34 Z" fill="#1a2547" />
    </svg>
  );
}

/** Selo que desce e carimba (com anel de impacto e lascas de cera). */
function SealSlot({ x, y, r, i, size, small, k = 0 }: { x: number; y: number; r: number; i: number; size: number; small?: boolean; k?: number }) {
  return (
    <div className={`fs-seal-slot k${k} ${small ? 'sm' : ''}`} style={v({ left: `${x}%`, top: `${y}%`, '--r': `${r}deg`, '--d': `${0.5 + i * 0.22}s` })} aria-hidden>
      <i className="fs-ring" />
      <WaxSeal size={size} className="fs-seal" />
      {n(8).map((k) => (
        <i key={k} className="fs-flake" style={v({ '--a': `${k * 45 + rnd(k + i) * 20}deg`, '--dd': `${0.5 + i * 0.22}s` })} />
      ))}
    </div>
  );
}

/**
 * Fundador — quatro coreografias:
 *  truco: "o pergaminho" — a ata se desenrola, o selo carimba, fita de cetim.
 *  seis:  "a pena"       — a pena de ouro escreve a palavra numa faixa de ata; gota de tinta; 2 selos (pedido 94: trocados).
 *  nove:  "a medalha"    — o selo gira como medalha sobre raios, a palavra sai numa faixa dourada, 3 selos em órbita.
 *  doze:  "o carimbo"    — (aprovado) 4 selos, a ata dobra e o selo gigante carimba a tela.
 */
export function FundadorShout({ lvl, text, who, ours }: Props) {
  const seals = SEALS[lvl] ?? SEALS[3];
  const lv = lvl >= 12 ? 12 : lvl >= 9 ? 9 : lvl >= 6 ? 6 : 3;
  // pedido 94: a pena escrevendo passou do truco para o seis (e o pergaminho, do seis para o truco)
  const L = lv === 3 ? 6 : lv === 6 ? 3 : lv;
  return (
    <div className={`tbs tbs-fund fl${L} ${ours ? 'ours' : 'theirs'}`} role="alert">
      <i className="fs-dim" aria-hidden />
      {L >= 9 && <i className="fs-sweep" aria-hidden />}
      {L === 3 && (
        <>
          <i className="fs-strip" aria-hidden />
          <i className="fs-quill" aria-hidden>
            <Quill />
          </i>
          <i className="fs-drop" aria-hidden />
          <svg className="fs-flourish" viewBox="0 0 300 30" aria-hidden>
            <path d="M6 18 C60 4 100 28 150 16 C200 4 240 28 294 12" />
          </svg>
          <i className="fs-glint" aria-hidden />
        </>
      )}
      {(L === 6 || L === 12) && (
        <div className="fs-scroll" aria-hidden>
          <i className="fs-paper" />
          <i className="fs-roll l" />
          <i className="fs-roll r" />
          {L === 6 && <i className="fs-ribbon6" />}
        </div>
      )}
      {L === 9 && (
        <div className="fs-medal" aria-hidden>
          <i className="fs-rays" />
          <i className="fs-laurel l" />
          <i className="fs-laurel r" />
          <i className="fs-coin">
            <WaxSeal size={220} />
          </i>
          <i className="fs-banner" />
        </div>
      )}
      {L === 12 && (
        <div className="fs-doze" aria-hidden>
          <i className="fs-rays" />
          <WaxSeal size={260} className="fs-giant" />
        </div>
      )}
      <span className="fs-word">{text}</span>
      <small className="fs-who">{who}</small>
      {seals.map(([x, y, r], i) => (
        <SealSlot key={i} k={i} x={x} y={y} r={r} i={i + (L === 9 ? 3 : 0)} size={L === 12 ? 70 : 84} small={L === 12 || L === 9} />
      ))}
      <i className="fs-beta" aria-hidden>
        EDIÇÃO BETA
      </i>
    </div>
  );
}

/** Flecha do cupido (SVG). */
function Arrow({ cls }: { cls: string }) {
  return (
    <svg className={cls} viewBox="0 0 220 28" aria-hidden>
      <path d="M8 14 L186 14" stroke="#e79882" strokeWidth="4" strokeLinecap="round" />
      <path d="M8 14 L-4 4 M8 14 L-4 24 M22 14 L10 4 M22 14 L10 24 M36 14 L24 4 M36 14 L24 24" stroke="#ff9ec4" strokeWidth="4" strokeLinecap="round" transform="translate(8 0)" />
      <path d="M184 4 C176 -4 164 4 174 14 C164 24 176 32 184 24 L218 14 Z" fill="#e0245e" stroke="#e79882" strokeWidth="2" />
    </svg>
  );
}

/**
 * Primeira Dama — quatro coreografias (sempre acima do Fundador):
 *  truco: "a flecha"   — a flecha do cupido atravessa a tela e crava no coração, que pulsa e explode em pétalas.
 *  seis:  "a cortina"  — (aprovada) cortina de veludo, o coração bate e se parte, tiara.
 *  nove:  "a coroação" — feixes de luz, moldura de espelho oval, colar de diamantes em órbita, a tiara desce e coroa a palavra.
 *  doze:  "o grande baile" — cortina + flechas cruzadas + coração gigante + coroação + chuva de pétalas e fogos de corações.
 */
export function DamaShout({ lvl, text, who, ours }: Props) {
  const L = lvl >= 12 ? 12 : lvl >= 9 ? 9 : lvl >= 6 ? 6 : 3;
  const doze = L === 12;
  const petals = L >= 9 ? 26 : L >= 6 ? 20 : 18;
  return (
    <div className={`tbs tbs-dama dl${L} ${ours ? 'ours' : 'theirs'}`} role="alert">
      <i className="ds-dim" aria-hidden />
      {(L === 6 || doze) && (
        <>
          <i className="ds-curtain l" aria-hidden />
          <i className="ds-curtain r" aria-hidden />
        </>
      )}
      {L >= 9 && (
        <div className="ds-beams" aria-hidden>
          {n(doze ? 10 : 8).map((i) => (
            <i key={i} style={v({ '--a': `${i * (doze ? 36 : 45)}deg` })} />
          ))}
        </div>
      )}
      {doze && <i className="ds-bigheart" aria-hidden />}
      {L === 3 && (
        <>
          <i className="ds-trail" aria-hidden />
          <Arrow cls="ds-arrow" />
        </>
      )}
      {doze && (
        <>
          <Arrow cls="ds-arrow x1" />
          <Arrow cls="ds-arrow x2" />
        </>
      )}
      {L !== 9 && (
        <div className="ds-heart" aria-hidden>
          <i className="ds-half l" />
          <i className="ds-half r" />
          <i className="ds-twin" />
        </div>
      )}
      {L === 9 && (
        <div className="ds-mirror" aria-hidden>
          <i className="ds-oval" />
          <div className="ds-gems">
            {n(12).map((i) => (
              <i key={i} className="ds-gem" style={v({ '--a': `${i * 30}deg`, '--d': `${0.45 + i * 0.04}s` })} />
            ))}
          </div>
        </div>
      )}
      <div className="ds-vortex" aria-hidden>
        {n(petals).map((i) => (
          <b
            key={i}
            className={i % 3 === 0 ? 'heart' : 'petal'}
            style={v({ '--a': `${(i / petals) * 360 + rnd(i) * 20}deg`, '--dist': `${22 + rnd(i, 2) * (doze ? 30 : 18)}vmin`, '--d': `${(L === 3 ? 0.62 : 0.55) + rnd(i, 3) * 0.35}s`, '--s': `${0.7 + rnd(i, 4) * 0.7}` })}
          />
        ))}
      </div>
      {L >= 6 && (
        <i className="ds-tiara" aria-hidden>
          <KitIcon name="tiara" />
        </i>
      )}
      <span className="ds-word">{text}</span>
      <small className="ds-who">{who}</small>
      <div className="ds-sparkles" aria-hidden>
        {n(L >= 9 ? 14 : 10).map((i) => (
          <i key={i} style={v({ left: `${15 + rnd(i, 5) * 70}%`, top: `${25 + rnd(i, 6) * 50}%`, '--d': `${0.7 + rnd(i, 7) * 0.6}s` })} />
        ))}
      </div>
      {doze && (
        <div className="ds-fireworks" aria-hidden>
          {n(3).map((k) => (
            <div key={k} className="ds-fw" style={v({ left: `${22 + k * 28}%`, top: `${24 + (k % 2) * 8}%`, '--d': `${1.75 + k * 0.18}s` })}>
              {n(10).map((i) => (
                <b key={i} style={v({ '--a': `${i * 36}deg` })} />
              ))}
            </div>
          ))}
        </div>
      )}
      {(doze || L === 9) && (
        <div className="ds-rain" aria-hidden>
          {n(doze ? 26 : 14).map((i) => (
            <b key={i} className={i % 2 ? 'petal' : 'heart'} style={v({ left: `${(i / (doze ? 26 : 14)) * 100 + rnd(i, 8) * 4}%`, '--d': `${(doze ? 1.3 : 1) + rnd(i, 9) * 0.6}s`, '--t': `${1 + rnd(i, 10) * 0.6}s` })} />
          ))}
        </div>
      )}
    </div>
  );
}
