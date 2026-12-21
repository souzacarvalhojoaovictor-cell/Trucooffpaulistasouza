/**
 * Pedido 82: três estruturas de grito de truco.
 *  Padrão (ShoutBanner/TrucoBanner): todos os itens normais, do comum ao mítico.
 *  Fundador: "a ata e o selo" — o pergaminho se desenrola, os selos de cera descem e carimbam
 *            (1 selo no truco, 2 no seis, 3 no nove, 4 + o selo gigante no doze).
 *  Primeira Dama: "a cortina e o coração" — cortina de veludo abre, o coração bate e se parte
 *            revelando a palavra, redemoinho de pétalas; no doze o coração gigante toma a tela.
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
  3: [[76, 62, -8]],
  6: [[22, 62, -12], [78, 62, 10]],
  9: [[18, 62, -14], [50, 78, 4], [82, 62, 12]],
  12: [[18, 32, -12], [82, 32, 12], [18, 70, 10], [82, 70, -10]],
};

export function FundadorShout({ lvl, text, who, ours }: Props) {
  const seals = SEALS[lvl] ?? SEALS[3];
  const doze = lvl >= 12;
  return (
    <div className={`tbs tbs-fund fl${lvl} ${ours ? 'ours' : 'theirs'}`} role="alert">
      <i className="fs-dim" aria-hidden />
      {lvl >= 9 && <i className="fs-sweep" aria-hidden />}
      {doze && (
        <div className="fs-doze" aria-hidden>
          <i className="fs-rays" />
          <WaxSeal size={260} className="fs-giant" />
        </div>
      )}
      <div className="fs-scroll" aria-hidden>
        <i className="fs-paper" />
        <i className="fs-roll l" />
        <i className="fs-roll r" />
      </div>
      <span className="fs-word">{text}</span>
      <small className="fs-who">{who}</small>
      {seals.map(([x, y, r], i) => (
        <div key={i} className="fs-seal-slot" style={v({ left: `${x}%`, top: `${y}%`, '--r': `${r}deg`, '--d': `${0.5 + i * 0.22}s` })} aria-hidden>
          <i className="fs-ring" />
          <WaxSeal size={doze ? 70 : 84} className="fs-seal" />
          {n(8).map((k) => (
            <i key={k} className="fs-flake" style={v({ '--a': `${k * 45 + rnd(k + i) * 20}deg`, '--dd': `${0.5 + i * 0.22}s` })} />
          ))}
        </div>
      ))}
      <i className="fs-beta" aria-hidden>
        EDIÇÃO BETA
      </i>
    </div>
  );
}

export function DamaShout({ lvl, text, who, ours }: Props) {
  const doze = lvl >= 12;
  const petals = lvl >= 9 ? 26 : lvl >= 6 ? 20 : 14;
  return (
    <div className={`tbs tbs-dama dl${lvl} ${ours ? 'ours' : 'theirs'}`} role="alert">
      <i className="ds-dim" aria-hidden />
      <i className="ds-curtain l" aria-hidden />
      <i className="ds-curtain r" aria-hidden />
      {lvl >= 9 && (
        <div className="ds-beams" aria-hidden>
          {n(6).map((i) => (
            <i key={i} style={v({ '--a': `${i * 60}deg` })} />
          ))}
        </div>
      )}
      {doze && <i className="ds-bigheart" aria-hidden />}
      <div className="ds-heart" aria-hidden>
        <i className="ds-half l" />
        <i className="ds-half r" />
        {lvl >= 6 && <i className="ds-twin" />}
      </div>
      <div className="ds-vortex" aria-hidden>
        {n(petals).map((i) => (
          <b
            key={i}
            className={i % 3 === 0 ? 'heart' : 'petal'}
            style={v({ '--a': `${(i / petals) * 360 + rnd(i) * 20}deg`, '--dist': `${22 + rnd(i, 2) * (doze ? 30 : 18)}vmin`, '--d': `${0.55 + rnd(i, 3) * 0.35}s`, '--s': `${0.7 + rnd(i, 4) * 0.7}` })}
          />
        ))}
      </div>
      {lvl >= 6 && (
        <i className="ds-tiara" aria-hidden>
          <KitIcon name="tiara" />
        </i>
      )}
      <span className="ds-word">{text}</span>
      <small className="ds-who">{who}</small>
      <div className="ds-sparkles" aria-hidden>
        {n(lvl >= 9 ? 12 : 8).map((i) => (
          <i key={i} style={v({ left: `${15 + rnd(i, 5) * 70}%`, top: `${25 + rnd(i, 6) * 50}%`, '--d': `${0.7 + rnd(i, 7) * 0.6}s` })} />
        ))}
      </div>
      {doze && (
        <div className="ds-rain" aria-hidden>
          {n(22).map((i) => (
            <b key={i} className={i % 2 ? 'petal' : 'heart'} style={v({ left: `${(i / 22) * 100 + rnd(i, 8) * 4}%`, '--d': `${1.3 + rnd(i, 9) * 0.6}s`, '--t': `${1 + rnd(i, 10) * 0.6}s` })} />
          ))}
        </div>
      )}
    </div>
  );
}
