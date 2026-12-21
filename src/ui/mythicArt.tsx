/**
 * Arte dos itens MÍTICOS (pedido 55): as animações mais caprichadas do jogo.
 * Paleta: carmim, ouro e brilho prismático (arco-íris passando por cima).
 */
import { useId } from 'react';
import type { CSSProperties, ReactElement } from 'react';
import iconData from '../generated/icons.json';
import { avatarUrl } from '../state/catalog';
import { RIVALS } from '../state/rivals';

const ICONS = (iconData as { icons: Record<string, string> }).icons;
const Ico = ({ name, x, y, size, color, className }: { name: string; x: number; y: number; size: number; color: string; className?: string }) => (
  <svg className={className} x={x} y={y} width={size} height={size} viewBox="0 0 512 512" style={{ color }} dangerouslySetInnerHTML={{ __html: ICONS[name] ?? '' }} />
);

/** Verso mítico "Panteão dos Rivais": os 10 rivais em medalhões girando em volta da coroa de louros.
 *  Pedido 60: cada parte que se mexe é uma camada própria animada só com transform (GPU). */
export function PantheonBack() {
  const uid = useId().replace(/:/g, '');
  return (
    <div className="vk-back th-back myth-back myth-layers" aria-hidden>
      <svg className="ml" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`pt-bg${uid}`} cx="0.5" cy="0.45" r="0.85">
            <stop offset="0" stopColor="#8a0f26" />
            <stop offset="0.6" stopColor="#3a0410" />
            <stop offset="1" stopColor="#120006" />
          </radialGradient>
        </defs>
        <rect width="100" height="140" fill={`url(#pt-bg${uid})`} />
      </svg>
      {/* raios dourados girando devagar */}
      <svg className="ml pt-rays" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice">
        <g transform="translate(50 70)">
          {Array.from({ length: 16 }, (_, i) => (
            <path key={i} d="M0 0 L3 -80 L-3 -80 Z" fill="#ffd76a" fillOpacity={i % 2 ? 0.05 : 0.11} transform={`rotate(${i * 22.5})`} />
          ))}
        </g>
      </svg>
      {/* anel de medalhões: o anel gira e cada medalhão gira ao contrário (o rosto fica em pé) */}
      <div className="ml pt-ring">
        <svg className="ml" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id={`pt-gold${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff6c8" />
              <stop offset="0.5" stopColor="#f0c040" />
              <stop offset="1" stopColor="#8a5a10" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="70" r="33" fill="none" stroke={`url(#pt-gold${uid})`} strokeWidth="0.8" strokeDasharray="2 2" />
        </svg>
        {RIVALS.map((r, i) => {
          const a = (i / RIVALS.length) * Math.PI * 2 - Math.PI / 2;
          return (
            <span key={r.id} className="pt-medal-h" style={{ left: `${50 + Math.cos(a) * 33}%`, top: `${((70 + Math.sin(a) * 33) / 140) * 100}%` }}>
              <img className="pt-medal" src={avatarUrl(r.avatar)} alt="" draggable={false} />
            </span>
          );
        })}
      </div>
      <svg className="ml pt-crown" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice">
        <Ico name="laurel-crown" x={33} y={53} size={34} color="#ffd76a" />
      </svg>
      <svg className="ml" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`pt-gold2${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff6c8" />
            <stop offset="0.5" stopColor="#f0c040" />
            <stop offset="1" stopColor="#8a5a10" />
          </linearGradient>
        </defs>
        <text x="50" y="128" textAnchor="middle" fontSize="6.4" fontWeight="800" fill={`url(#pt-gold2${uid})`} letterSpacing="1.2" fontFamily="Georgia, serif">
          PANTEÃO
        </text>
        <g fill="none" stroke={`url(#pt-gold2${uid})`} strokeWidth="1.5">
          <rect x="4" y="4" width="92" height="132" rx="5" />
          <rect x="7" y="7" width="86" height="126" rx="3" strokeOpacity="0.55" strokeDasharray="3 2" />
        </g>
      </svg>
    </div>
  );
}

/** Mesa mítica "Galeria das Lendas": quadros dourados nas bordas e holofote passando. */
/**
 * Mesa mítica "Galeria das Lendas" (pedido 62). Regras de toda mesa: nada sobre a área de jogo,
 * nada atrás/na frente de avatares, monte ou cartas; decoração só nas bordas e no fundo, sutil.
 * Mármore negro com veios de ouro que brilham devagar, moldura dourada esculpida com friso de naipes,
 * brilho correndo pela moldura de vez em quando, brasão da Lenda bem apagado no centro, facho de luz
 * de cima e poeira dourada subindo só nos cantos de baixo. Duas versões para o jogador escolher.
 */
export function galeriaVariant(): 1 | 2 {
  if (typeof location !== 'undefined') {
    const v = new URLSearchParams(location.search).get('galeria');
    if (v === '1' || v === '2') return Number(v) as 1 | 2;
  }
  return GALERIA_VARIANT;
}
/** Versão escolhida (pedido 62: o jogador escolhe entre as duas). */
export const GALERIA_VARIANT: 1 | 2 = 1;

const VEINS_A = [
  'M-5 18 C14 24 22 12 38 20 S62 34 78 26 S96 14 106 22',
  'M-5 64 C10 58 24 70 40 62 S64 52 80 60 S98 72 106 66',
  'M12 -5 C16 14 8 30 18 46 S30 76 22 105',
  'M86 -5 C80 18 92 36 84 56 S74 82 88 105',
  'M-5 88 C20 82 34 94 52 86 S80 78 106 90',
];
const VEINS_B = [
  'M-5 30 C20 40 30 20 50 32 S80 44 106 30',
  'M-5 76 C18 70 30 84 52 74 S84 66 106 80',
  'M30 -5 C26 20 40 34 30 56 S24 84 34 105',
  'M72 -5 C76 22 62 40 72 60 S80 86 68 105',
];

function Crest({ v }: { v: 1 | 2 }) {
  // coroa + louros, traço fino (marca d'água)
  return (
    <svg className="gl2-crest" viewBox="0 0 200 160" aria-hidden>
      <g fill="none" stroke="#ffd76a" strokeWidth="3" strokeLinecap="round">
        <path d="M100 150 C60 140 34 110 30 70" />
        <path d="M100 150 C140 140 166 110 170 70" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <path d={`M${38 + i * 6} ${128 - i * 14} q-14 -4 -18 -16 q14 2 18 16`} />
            <path d={`M${162 - i * 6} ${128 - i * 14} q14 -4 18 -16 q-14 2 -18 16`} />
          </g>
        ))}
        <path d="M66 78 L74 40 L88 62 L100 30 L112 62 L126 40 L134 78 Z" />
        <path d="M68 90 H132" />
        {v === 2 && <path d="M84 112 L100 98 L116 112 L100 126 Z" />}
      </g>
    </svg>
  );
}

/** Friso de naipes gravado na moldura (padrão que se repete pela borda). */
function Frieze({ uid }: { uid: string }) {
  return (
    <svg className="gl2-frieze-defs" width="0" height="0" aria-hidden>
      <defs>
        <pattern id={`gl2-suits${uid}`} width="28" height="10" patternUnits="userSpaceOnUse">
          <text x="2" y="8.5" fontSize="8" fill="rgba(70,40,5,0.75)">♠</text>
          <text x="9" y="8.5" fontSize="8" fill="rgba(70,40,5,0.75)">♥</text>
          <text x="16" y="8.5" fontSize="8" fill="rgba(70,40,5,0.75)">♦</text>
          <text x="23" y="8.5" fontSize="8" fill="rgba(70,40,5,0.75)">♣</text>
        </pattern>
      </defs>
    </svg>
  );
}

export function GaleriaFx() {
  const v = galeriaVariant();
  const veins = v === 1 ? VEINS_A : VEINS_B;
  const uid = useId().replace(/:/g, '');
  return (
    <div className={`tbfx galeria2 gv${v}`} aria-hidden>
      <Frieze uid={uid} />
      {/* veios de ouro: camada base e a mesma camada mais clara respirando por cima */}
      <svg className="gl2-veins" viewBox="0 0 100 100" preserveAspectRatio="none">
        {veins.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="rgba(201,160,74,0.32)" strokeWidth={i % 2 ? 0.35 : 0.6} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <svg className="gl2-veins shine" viewBox="0 0 100 100" preserveAspectRatio="none">
        {veins.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="rgba(255,226,150,0.85)" strokeWidth={i % 2 ? 0.8 : 1.3} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <i className="gl2-beam" />
      <span className="gl2-crest-wrap">
        <Crest v={v} />
      </span>
      {/* moldura dourada esculpida com friso de naipes */}
      <span className="gl2-frame">
        <svg className="gl2-band top" preserveAspectRatio="none"><rect width="100%" height="100%" fill={`url(#gl2-suits${uid})`} /></svg>
        <svg className="gl2-band bottom" preserveAspectRatio="none"><rect width="100%" height="100%" fill={`url(#gl2-suits${uid})`} /></svg>
        <i className="gl2-sweep h" />
        <i className="gl2-sweep v" />
      </span>
      {v === 2 &&
        ['tl', 'tr', 'bl', 'br'].map((c) => (
          <i key={c} className={`gl2-corner ${c}`}>
            ♛
          </i>
        ))}
      {/* poeira dourada só nos cantos de baixo, longe das cartas */}
      <span className="gl2-dust l">
        {Array.from({ length: 5 }, (_, i) => (
          <i key={i} style={{ left: `${10 + i * 16}%`, animationDelay: `${-i * 1.4}s`, animationDuration: `${6 + (i % 3)}s` } as CSSProperties} />
        ))}
      </span>
      <span className="gl2-dust r">
        {Array.from({ length: 5 }, (_, i) => (
          <i key={i} style={{ left: `${10 + i * 16}%`, animationDelay: `${-i * 1.7 - 0.6}s`, animationDuration: `${6 + ((i + 1) % 3)}s` } as CSSProperties} />
        ))}
      </span>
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

/** Uma camada da chuva, com DUAS telas de altura: a camada inteira desce uma tela (transform) e volta sem emenda.
 *  O passo divide 140 em 4 linhas (ou 8), então o desenho se repete a cada tela. */
function SuitRain({ cls, cols, step, s, fill, op, shift }: { cls: string; cols: number[]; step: number; s: number; fill: string; op: number; shift: number }) {
  const uid = useId().replace(/:/g, '');
  const items: ReactElement[] = [];
  for (let r = -1; r * step <= 280 + step; r++)
    cols.forEach((x, c) => items.push(<Suit key={`${r}-${c}`} i={(r + c + 40) % 4} x={x + (r & 1 ? shift : 0)} y={r * step} s={s} fill={fill === 'gold' ? `url(#nl-gold-r${uid})` : fill} op={op} />));
  return (
    <svg className={`nl-rain ${cls}`} viewBox="0 0 100 280" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`nl-gold-r${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="0.45" stopColor="#f0c040" />
          <stop offset="1" stopColor="#8a5a10" />
        </linearGradient>
      </defs>
      {items}
    </svg>
  );
}

const NlGold = ({ id }: { id: string }) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor="#fff6c8" />
    <stop offset="0.45" stopColor="#f0c040" />
    <stop offset="1" stopColor="#8a5a10" />
  </linearGradient>
);

/** Verso mítico "Chuva de Naipes da Lenda": chuva de naipes em duas camadas, filigrana de ouro e medalhão da Lenda.
 *  Pedido 60: camadas separadas (chuva, halo, órbita) animadas só com transform. */
export function NaipesLendaBack() {
  const uid = useId().replace(/:/g, '');
  return (
    <div className="vk-back th-back myth-back myth-layers nl-back" aria-hidden>
      <svg className="ml" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`nl-bg${uid}`} cx="0.5" cy="0.5" r="0.9">
            <stop offset="0" stopColor="#a8122f" />
            <stop offset="0.55" stopColor="#4a0614" />
            <stop offset="1" stopColor="#140006" />
          </radialGradient>
          <NlGold id={`nl-gold${uid}`} />
        </defs>
        <rect width="100" height="140" fill={`url(#nl-bg${uid})`} />
        <rect x="3.5" y="3.5" width="93" height="133" rx="6" fill="none" stroke={`url(#nl-gold${uid})`} strokeWidth="1.6" />
        <rect x="6.5" y="6.5" width="87" height="127" rx="4" fill="none" stroke="#ffd76a" strokeOpacity="0.55" strokeWidth="0.6" strokeDasharray="1.6 1.4" />
        {[
          [10, 10, 0],
          [90, 10, 1],
          [10, 130, 2],
          [90, 130, 3],
        ].map(([x, y, i]) => (
          <Suit key={i} i={i} x={x} y={y} s={0.07} fill={`url(#nl-gold${uid})`} />
        ))}
      </svg>
      <div className="nl-rain-wrap">
        <SuitRain cls="far" cols={[8, 30, 52, 74, 96]} step={17.5} s={0.06} fill="#ff8aa2" op={0.35} shift={11} />
        <SuitRain cls="near" cols={[16, 50, 84]} step={35} s={0.11} fill="gold" op={0.85} shift={17} />
      </div>
      <svg className="ml nl-halo" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice">
        <g transform="translate(50 70)">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M0 0 L4 -34 L-4 -34 Z" fill="#ffd76a" fillOpacity={i % 2 ? 0.08 : 0.2} transform={`rotate(${i * 30})`} />
          ))}
        </g>
      </svg>
      <svg className="ml" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice">
        <defs>
          <NlGold id={`nl-gold2${uid}`} />
        </defs>
        <g transform="translate(50 70)">
          <circle r="17" fill="#1c0208" stroke={`url(#nl-gold2${uid})`} strokeWidth="2" />
          <circle r="13.6" fill="none" stroke="#ff3b5c" strokeOpacity="0.7" strokeWidth="0.6" />
          <Ico name="crown" x={-8} y={-14} size={16} color="#ffd76a" />
          <text y="10" textAnchor="middle" fontSize="11" fontWeight="900" fill={`url(#nl-gold2${uid})`} fontFamily="Georgia, serif">
            L
          </text>
        </g>
        <text x="50" y="121" textAnchor="middle" fontSize="6" fontWeight="800" fill={`url(#nl-gold2${uid})`} letterSpacing="1.6" fontFamily="Georgia, serif">
          LENDA
        </text>
      </svg>
      <svg className="ml nl-orbit" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice">
        <g transform="translate(50 70)">
          {[0, 1, 2, 3].map((i) => {
            const a = (i * Math.PI) / 2;
            return <Suit key={i} i={i} x={+(Math.cos(a) * 22).toFixed(2)} y={+(Math.sin(a) * 22).toFixed(2)} s={0.07} fill={i === 1 || i === 2 ? '#ff3b5c' : '#ffd76a'} />;
          })}
        </g>
      </svg>
    </div>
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
      <div className="ld-crown">
        <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
          <path d={CROWN_LINE} className="ld-line" />
        </svg>
        {CROWN_STARS.map(([x, y], i) => (
          <i key={i} className={`ld-star ${i === 3 ? 'big' : ''}`} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.3}s` }} />
        ))}
      </div>
    </div>
  );
}
