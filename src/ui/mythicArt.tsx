/**
 * Arte dos itens MÍTICOS (pedido 55): as animações mais caprichadas do jogo.
 * Paleta: carmim, ouro e brilho prismático (arco-íris passando por cima).
 */
import type { CSSProperties, ReactElement } from 'react';
import iconData from '../generated/icons.json';
import { avatarUrl } from '../state/catalog';
import { RIVALS } from '../state/rivals';

const ICONS = (iconData as { icons: Record<string, string> }).icons;
const Ico = ({ name, x, y, size, color, className }: { name: string; x: number; y: number; size: number; color: string; className?: string }) => (
  <svg className={className} x={x} y={y} width={size} height={size} viewBox="0 0 512 512" style={{ color }} dangerouslySetInnerHTML={{ __html: ICONS[name] ?? '' }} />
);

/** Verso mítico "Panteão dos Rivais": os 10 rivais em medalhões girando em volta da coroa de louros. */
export function PantheonBack() {
  return (
    <svg className="vk-back th-back myth-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id="pt-bg" cx="0.5" cy="0.45" r="0.85">
          <stop offset="0" stopColor="#8a0f26" />
          <stop offset="0.6" stopColor="#3a0410" />
          <stop offset="1" stopColor="#120006" />
        </radialGradient>
        <linearGradient id="pt-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="0.5" stopColor="#f0c040" />
          <stop offset="1" stopColor="#8a5a10" />
        </linearGradient>
        <clipPath id="pt-clip">
          <circle r="7" />
        </clipPath>
      </defs>
      <rect width="100" height="140" fill="url(#pt-bg)" />
      {/* raios dourados girando devagar */}
      <g className="pt-rays" transform="translate(50 70)">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d="M0 0 L3 -80 L-3 -80 Z" fill="#ffd76a" fillOpacity={i % 2 ? 0.05 : 0.11} transform={`rotate(${i * 22.5})`} />
        ))}
      </g>
      {/* anel de medalhões dos rivais */}
      <g transform="translate(50 70)">
        <g className="pt-ring">
          <circle r="33" fill="none" stroke="url(#pt-gold)" strokeWidth="0.8" strokeDasharray="2 2" />
          {RIVALS.map((r, i) => {
            const a = (i / RIVALS.length) * Math.PI * 2 - Math.PI / 2;
            return (
              <g key={r.id} transform={`translate(${(Math.cos(a) * 33).toFixed(2)} ${(Math.sin(a) * 33).toFixed(2)})`}>
                <g className="pt-medal">
                  <circle r="8.4" fill="#2a0610" stroke="url(#pt-gold)" strokeWidth="1.6" />
                  <image href={avatarUrl(r.avatar)} x="-7" y="-7" width="14" height="14" clipPath="url(#pt-clip)" />
                </g>
              </g>
            );
          })}
        </g>
        <Ico name="laurel-crown" x={-17} y={-17} size={34} color="#ffd76a" className="pt-crown" />
      </g>
      <text x="50" y="128" textAnchor="middle" fontSize="6.4" fontWeight="800" fill="url(#pt-gold)" letterSpacing="1.2" fontFamily="Georgia, serif">
        PANTEÃO
      </text>
      <g fill="none" stroke="url(#pt-gold)" strokeWidth="1.5">
        <rect x="4" y="4" width="92" height="132" rx="5" />
        <rect x="7" y="7" width="86" height="126" rx="3" strokeOpacity="0.55" strokeDasharray="3 2" />
      </g>
    </svg>
  );
}

/** Mesa mítica "Galeria das Lendas": quadros dourados nas bordas e holofote passando. */
export function GaleriaFx() {
  const frames = [
    [8, 10, 'crown'],
    [38, 6, 'laurel-crown'],
    [70, 10, 'imperial-crown'],
    [6, 74, 'laurels-trophy'],
    [80, 76, 'cut-diamond'],
  ] as const;
  return (
    <div className="tbfx galeria" aria-hidden>
      <i className="gl-spot" />
      {frames.map(([x, y, ic], i) => (
        <span key={i} className="gl-frame" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.9}s` } as CSSProperties}>
          <span dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 512 512">${ICONS[ic] ?? ICONS['laurel-crown'] ?? ''}</svg>` }} />
        </span>
      ))}
      <MythicDust n={14} />
    </div>
  );
}

/** Poeira prismática que sobe devagar: camada de toda mesa mítica. */
export function MythicDust({ n = 16 }: { n?: number }) {
  return (
    <div className="myth-dust" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37 + 7) % 100}%`, animationDelay: `${-(i * 1.13) % 7}s`, animationDuration: `${6 + (i % 5)}s`, ['--h' as string]: `${(i * 47) % 360}deg` } as CSSProperties} />
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- pedido 56: conjunto Lenda do Truco */

// naipes no mesmo desenho do verso antigo (centro 0,0, ~92 de altura)
const SUIT_PATHS = [
  'M0 -44 C-12 -30 -46 -10 -46 8 C-46 26 -22 32 -6 18 L-14 44 L14 44 L6 18 C22 32 46 26 46 8 C46 -10 12 -30 0 -44 Z', // espadas
  'M0 38 C-12 26 -46 6 -46 -14 C-46 -34 -20 -42 0 -22 C20 -42 46 -34 46 -14 C46 6 12 26 0 38 Z', // copas
  'M0 -46 Q12 -18 34 0 Q12 18 0 46 Q-12 18 -34 0 Q-12 -18 0 -46 Z', // ouros
];
const Suit = ({ i, x, y, s, fill, op }: { i: number; x: number; y: number; s: number; fill: string; op?: number }) =>
  i === 3 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} opacity={op}>
      <circle cy="-22" r="18" />
      <circle cx="-21" cy="8" r="18" />
      <circle cx="21" cy="8" r="18" />
      <path d="M-5 0 L-14 44 L14 44 L5 0 Z" />
    </g>
  ) : (
    <path d={SUIT_PATHS[i]} transform={`translate(${x} ${y}) scale(${s})`} fill={fill} opacity={op} />
  );

/** Uma camada da chuva: duas telas iguais empilhadas para a animação andar uma tela sem emenda. */
function SuitRain({ cls, cols, step, s, fill, op, shift }: { cls: string; cols: number[]; step: number; s: number; fill: string; op: number; shift: number }) {
  // múltiplo de 4 linhas: o padrão (naipe e deslocamento) se repete e a volta da animação não dá salto
  const rows = Math.ceil((140 / step + 1) / 4) * 4;
  const items: ReactElement[] = [];
  for (let r = -rows; r < rows; r++)
    cols.forEach((x, c) => items.push(<Suit key={`${r}-${c}`} i={(r + c + 40) % 4} x={x + ((r & 1) ? shift : 0)} y={r * step} s={s} fill={fill} op={op} />));
  return (
    <g className={cls} style={{ ['--step' as string]: `${rows * step}px` } as CSSProperties}>
      {items}
    </g>
  );
}

/** Verso mítico "Chuva de Naipes da Lenda": chuva de naipes em duas camadas, filigrana de ouro e medalhão da Lenda. */
export function NaipesLendaBack() {
  return (
    <svg className="vk-back th-back myth-back nl-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id="nl-bg" cx="0.5" cy="0.45" r="0.9">
          <stop offset="0" stopColor="#a8122f" />
          <stop offset="0.55" stopColor="#4a0614" />
          <stop offset="1" stopColor="#140006" />
        </radialGradient>
        <linearGradient id="nl-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="0.45" stopColor="#f0c040" />
          <stop offset="1" stopColor="#8a5a10" />
        </linearGradient>
        <linearGradient id="nl-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.14" stopColor="#fff" />
          <stop offset="0.86" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="nl-mask">
          <rect x="7" y="7" width="86" height="126" fill="url(#nl-fade)" />
        </mask>
      </defs>
      <rect width="100" height="140" fill="url(#nl-bg)" />
      <g mask="url(#nl-mask)">
        <SuitRain cls="nl-rain far" cols={[8, 30, 52, 74, 96]} step={14} s={0.06} fill="#ff8aa2" op={0.35} shift={11} />
        <SuitRain cls="nl-rain near" cols={[16, 50, 84]} step={24} s={0.11} fill="url(#nl-gold)" op={0.85} shift={17} />
      </g>
      {/* filigrana dourada */}
      <rect x="3.5" y="3.5" width="93" height="133" rx="6" fill="none" stroke="url(#nl-gold)" strokeWidth="1.6" />
      <rect x="6.5" y="6.5" width="87" height="127" rx="4" fill="none" stroke="#ffd76a" strokeOpacity="0.55" strokeWidth="0.6" strokeDasharray="1.6 1.4" className="nl-dash" />
      {[
        [10, 10, 0],
        [90, 10, 1],
        [10, 130, 2],
        [90, 130, 3],
      ].map(([x, y, i]) => (
        <Suit key={i} i={i} x={x} y={y} s={0.07} fill="url(#nl-gold)" />
      ))}
      {/* medalhão central com halo de raios girando e os 4 naipes em órbita */}
      <g transform="translate(50 66)">
        <g className="nl-halo">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M0 0 L4 -34 L-4 -34 Z" fill="#ffd76a" fillOpacity={i % 2 ? 0.08 : 0.2} transform={`rotate(${i * 30})`} />
          ))}
        </g>
        <circle r="17" fill="#1c0208" stroke="url(#nl-gold)" strokeWidth="2" className="nl-medal" />
        <circle r="13.6" fill="none" stroke="#ff3b5c" strokeOpacity="0.7" strokeWidth="0.6" />
        <g className="nl-orbit">
          {[0, 1, 2, 3].map((i) => {
            const a = (i * Math.PI) / 2;
            return <Suit key={i} i={i} x={+(Math.cos(a) * 22).toFixed(2)} y={+(Math.sin(a) * 22).toFixed(2)} s={0.07} fill={i === 1 || i === 2 ? '#ff3b5c' : '#ffd76a'} />;
          })}
        </g>
        <Ico name="crown" x={-8} y={-14} size={16} color="#ffd76a" className="nl-crown" />
        <text y="10" textAnchor="middle" fontSize="11" fontWeight="900" fill="url(#nl-gold)" fontFamily="Georgia, serif">
          L
        </text>
      </g>
      <text x="50" y="121" textAnchor="middle" fontSize="6" fontWeight="800" fill="url(#nl-gold)" letterSpacing="1.6" fontFamily="Georgia, serif">
        LENDA
      </text>
    </svg>
  );
}

// coroa desenhada por estrelas (constelação), em coordenadas 0–100
const CROWN_STARS: [number, number][] = [
  [20, 70], [24, 38], [37, 55], [50, 28], [63, 55], [76, 38], [80, 70],
];
const CROWN_LINE = 'M20 70 L24 38 L37 55 L50 28 L63 55 L76 38 L80 70 Z';

/** Mesa mítica "Mesa dos Lendários": nebulosa carmim e ouro, estrelas cadentes e a coroa-constelação se desenhando. */
export function LendariosFx() {
  return (
    <div className="tbfx lendarios" aria-hidden>
      <i className="ld-neb a" />
      <i className="ld-neb b" />
      <MythicDust n={14} />
      {[0, 1, 2].map((i) => (
        <i key={i} className="ld-shoot" style={{ top: `${12 + i * 26}%`, left: `${8 + i * 28}%`, animationDelay: `${i * 2.3}s` }} />
      ))}
      <svg className="ld-crown" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
        <path d={CROWN_LINE} pathLength={100} className="ld-line" />
        {CROWN_STARS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === 3 ? 2.6 : 1.8} className="ld-star" style={{ animationDelay: `${i * 0.3}s` }} />
        ))}
      </svg>
    </div>
  );
}
