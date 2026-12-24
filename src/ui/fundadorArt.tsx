/**
 * Identidade visual do Kit Fundador (pedido 82, refeita no pedido 83):
 * azul-meia-noite (quase preto) + dourado envelhecido + lacre vermelho — contrasta com o feltro verde
 * e com o vinho/rosé da Primeira Dama. Selo de cera orgânico com emblema (coroa sobre cartas cruzadas)
 * e "FUNDADOR · MMXXVI" em volta. Todo SVG usa ids únicos por instância (useId).
 * Animações só com transform/opacity/stroke-dashoffset.
 */
import { FundadorSky } from './fundadorSky';
import { FundadorOrbit } from './fundadorOrbit';
import { useId } from 'react';

export const FUND = { night: '#0a1024', night2: '#16204a', gold: '#d1aa55', goldHi: '#f0d98c', goldLo: '#7a5a1e', wax: '#a3122c', waxHi: '#e0314d', waxLo: '#5a0614' };

/* borda de cera derramada: lóbulos irregulares + duas gotas escorridas (fixos, para ficar igual em todo lugar) */
const LOBES = [44, 41, 46, 42, 45, 40, 44, 47, 42, 44, 41, 45, 43, 46, 41, 44];
function waxEdge(): string {
  const n = LOBES.length;
  const pt = (i: number, r: number): [number, number] => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  let d = '';
  for (let i = 0; i < n; i++) {
    const [x0, y0] = pt(i, LOBES[i]);
    const [x1, y1] = pt(i + 0.5, LOBES[i] + 4 + (i % 3));
    const [x2, y2] = pt(i + 1, LOBES[(i + 1) % n]);
    if (i === 0) d += `M${x0.toFixed(1)} ${y0.toFixed(1)}`;
    d += ` Q${x1.toFixed(1)} ${y1.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  return d + ' Z';
}
const WAX_EDGE = waxEdge();
const DRIPS = 'M30 32 C34 38 33 46 29 47 C25 47 24 40 26 35 Z M-36 24 C-41 29 -42 35 -38 37 C-34 38 -32 32 -32 28 Z';

/** Emblema: coroa sobre duas cartas cruzadas (relevo na cera). Centro 0,0; cabe num raio ~18. */
function Emblem({ fill, hi, lo }: { fill: string; hi: string; lo: string }) {
  const card = (rot: number, pip: string) => (
    <g transform={`rotate(${rot} 0 6)`}>
      <rect x="-6.5" y="-3" width="13" height="18" rx="1.8" fill={fill} stroke={lo} strokeWidth="1.1" />
      <rect x="-6.5" y="-3" width="13" height="18" rx="1.8" fill="none" stroke={hi} strokeWidth="0.6" transform="translate(-0.5 -0.5)" opacity=".7" />
      <path d={pip} fill={lo} opacity=".8" transform="translate(0 6)" />
    </g>
  );
  return (
    <g>
      {card(-20, 'M0 -4 C2 -1 4 1 0 4 C-4 1 -2 -1 0 -4 Z')}
      {card(20, 'M0 3.5 C-5 0 -3 -4 0 -1.5 C3 -4 5 0 0 3.5 Z')}
      {/* coroa */}
      <path d="M-11 -4 L-12 -14 L-6 -9 L0 -17 L6 -9 L12 -14 L11 -4 Z" fill={fill} stroke={lo} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M-11 -4 L11 -4" stroke={hi} strokeWidth="1" />
      <circle cx="0" cy="-17.5" r="1.8" fill={hi} />
      <circle cx="-12" cy="-14.5" r="1.4" fill={hi} />
      <circle cx="12" cy="-14.5" r="1.4" fill={hi} />
    </g>
  );
}

/** Selo de cera do Fundador. Pequeno (< 40px) some o texto e o emblema cresce, para continuar reconhecível. */
export function WaxSeal({ size = 80, className = '', label = true }: { size?: number; className?: string; label?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const small = size < 40;
  return (
    <svg className={`wax-seal ${className}`} width={size} height={size} viewBox="-52 -52 104 104" aria-hidden>
      <defs>
        <radialGradient id={`ws-wax${uid}`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={FUND.waxHi} />
          <stop offset="0.55" stopColor={FUND.wax} />
          <stop offset="1" stopColor={FUND.waxLo} />
        </radialGradient>
        <radialGradient id={`ws-disc${uid}`} cx="0.6" cy="0.65" r="0.75">
          <stop offset="0" stopColor="#c4223d" />
          <stop offset="1" stopColor="#7a0a1e" />
        </radialGradient>
        <path id={`ws-arc${uid}`} d="M0 26 A26 26 0 1 1 0.01 26" />
      </defs>
      {/* sombra, cera derramada e gotas */}
      <path d={WAX_EDGE} fill="#000" opacity=".25" transform="translate(1.5 2.5)" />
      <path d={DRIPS} fill={`url(#ws-wax${uid})`} stroke={FUND.waxLo} strokeWidth="1.4" />
      <path d={WAX_EDGE} fill={`url(#ws-wax${uid})`} stroke="#4a0410" strokeWidth="1.8" />
      {/* aro levantado pela prensa e disco afundado */}
      <circle r="35" fill="none" stroke="#ff8a9c" strokeWidth="2.4" opacity=".35" transform="translate(-1 -1)" />
      <circle r="34" fill={`url(#ws-disc${uid})`} stroke="#4a0410" strokeWidth="2.2" />
      <circle r="31.5" fill="none" stroke="#4a0410" strokeWidth="1" opacity=".6" />
      {!small && label && (
        <>
          <text fontSize="8.4" fontWeight="900" fill="#4a0410" fontFamily="Georgia, serif" opacity=".9">
            <textPath href={`#ws-arc${uid}`} startOffset="0" textLength="160" lengthAdjust="spacing">FUNDADOR · MMXXVI ·</textPath>
          </text>
          <text fontSize="8.4" fontWeight="900" fill="#ff9aac" fontFamily="Georgia, serif" opacity=".45" transform="translate(-0.6 -0.6)">
            <textPath href={`#ws-arc${uid}`} startOffset="0" textLength="160" lengthAdjust="spacing">FUNDADOR · MMXXVI ·</textPath>
          </text>
          <circle r="19.5" fill="none" stroke="#4a0410" strokeWidth="1" opacity=".55" />
        </>
      )}
      <g transform={small || !label ? 'translate(0 3) scale(1.45)' : 'translate(0 2)'}>
        <Emblem fill="#d42a46" hi="#ff9aac" lo="#4a0410" />
      </g>
      {/* brilho da cera */}
      <ellipse className="ws-gloss" cx="-18" cy="-24" rx="11" ry="5" fill="#fff" opacity=".28" transform="rotate(-32 -18 -24)" />
      <ellipse cx="22" cy="20" rx="5" ry="2.4" fill="#fff" opacity=".14" transform="rotate(-32 22 20)" />
    </svg>
  );
}

/* canto de filigrana dourada (quarto de volta), desenhado para o canto superior esquerdo */
const CORNER = 'M2 30 C2 14 14 2 30 2 M8 30 C8 18 18 8 30 8 M2 30 C8 26 10 20 8 14 C14 16 20 14 22 8 M14 22 C17 19 19 17 22 14';

/** Verso "Ata de Fundação": papel envelhecido com textura, cantos de filigrana, duas assinaturas se
 *  desenhando, selo com reflexo, fitas azul-meia-noite e brilho percorrendo o ouro. */
export function FundadorBack() {
  const uid = useId().replace(/:/g, '');
  const u = (s: string) => `${s}${uid}`;
  return (
    <svg className="vk-back th-back fundador-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id={u('p')} cx="0.48" cy="0.42" r="0.85">
          <stop offset="0" stopColor="#fbf2d6" />
          <stop offset="0.6" stopColor="#ecd9a8" />
          <stop offset="1" stopColor="#b8954e" />
        </radialGradient>
        <linearGradient id={u('g')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={FUND.goldHi} />
          <stop offset="0.45" stopColor={FUND.gold} />
          <stop offset="1" stopColor={FUND.goldLo} />
        </linearGradient>
        <linearGradient id={u('n')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2a58" />
          <stop offset="1" stopColor={FUND.night} />
        </linearGradient>
        <pattern id={u('t')} width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="2" r=".35" fill="#7a5a28" opacity=".35" />
          <circle cx="6" cy="5.5" r=".25" fill="#7a5a28" opacity=".3" />
          <circle cx="3.5" cy="7.5" r=".3" fill="#fff" opacity=".4" />
          <path d="M0 4.5 q2 -0.6 4 0" stroke="#8a6a38" strokeWidth=".15" opacity=".35" fill="none" />
        </pattern>
        <linearGradient id={u('s')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff6d8" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={u('edge')} cx="0.5" cy="0.5" r="0.72">
          <stop offset="0.62" stopColor="#6e4a18" stopOpacity="0" />
          <stop offset="0.9" stopColor="#6e4a18" stopOpacity=".28" />
          <stop offset="1" stopColor="#4a2e0c" stopOpacity=".55" />
        </radialGradient>
        <pattern id={u('f')} width="23" height="17" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
          <path d="M0 3 q6 -1.2 11 0.4 t12 -0.2" stroke="#8a6a38" strokeWidth=".18" fill="none" opacity=".45" />
          <path d="M2 11 q5 0.8 9 -0.3 t11 0.5" stroke="#fff" strokeWidth=".2" fill="none" opacity=".35" />
          <circle cx="17" cy="7" r=".9" fill="#a07a3a" opacity=".12" />
        </pattern>
        <clipPath id={u('gold')}>
          <rect x="3" y="3" width="94" height="134" rx="5" fill="none" />
        </clipPath>
        <clipPath id={u('sealc')}>
          <circle cx="50" cy="96" r="13" />
        </clipPath>
      </defs>
      {/* capa azul-meia-noite com filete de ouro, papel de ata por dentro */}
      <rect width="100" height="140" fill={`url(#${u('n')})`} />
      {/* pedido 86: faixa de guilhoché na margem azul (contas e losangos de ouro) */}
      <rect x="1.4" y="1.4" width="97.2" height="137.2" rx="6" fill="none" stroke={FUND.gold} strokeWidth=".5" strokeDasharray="0.01 1.6" strokeLinecap="round" opacity=".9" />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={'gt' + i} d={`M${7 + i * 6.6} 1.6 l1 1 l-1 1 l-1 -1 Z M${7 + i * 6.6} 136.4 l1 1 l-1 1 l-1 -1 Z`} fill={FUND.goldHi} opacity=".75" />
      ))}
      {Array.from({ length: 20 }, (_, i) => (
        <path key={'gs' + i} d={`M1.6 ${8 + i * 6.4} l1 1 l-1 1 l-1 -1 Z M98.4 ${8 + i * 6.4} l1 1 l-1 1 l-1 -1 Z`} fill={FUND.goldHi} opacity=".75" />
      ))}
      <rect x="3" y="3" width="94" height="134" rx="5" fill="none" stroke={`url(#${u('g')})`} strokeWidth="1.6" />
      <rect x="5.2" y="5.2" width="89.6" height="129.6" rx="4" fill="none" stroke={FUND.gold} strokeWidth=".4" strokeDasharray=".8 1.2" opacity=".8" />
      <rect x="8" y="8" width="84" height="124" rx="2" fill={`url(#${u('p')})`} />
      <rect x="8" y="8" width="84" height="124" rx="2" fill={`url(#${u('t')})`} />
      {/* pedido 202: fibras do papel, bordas envelhecidas e brasão d'água ao fundo */}
      <rect x="8" y="8" width="84" height="124" rx="2" fill={`url(#${u('f')})`} />
      <rect x="8" y="8" width="84" height="124" rx="2" fill={`url(#${u('edge')})`} />
      <path d="M8.4 14 q1.2 4 0 8 q-0.8 6 0.6 11 M91.6 48 q-1.2 5 0 10 M30 8.4 q5 1 9 0 M60 131.6 q6 -1 11 0 M8.6 104 q1 5 -0.2 9" stroke="#5a3a10" strokeWidth=".9" fill="none" opacity=".35" strokeLinecap="round" />
      <g opacity=".22" fill="none" stroke="#a07a3a" strokeWidth=".5" transform="translate(50 64)">
        <path d="M-11 -8 H11 V3 C11 11 5 15 0 17 C-5 15 -11 11 -11 3 Z" />
        <path d="M-9 -10 L-10.5 -18 L-5 -14 L0 -21 L5 -14 L10.5 -18 L9 -10 Z" />
      </g>
      {/* manchas do tempo */}
      <ellipse cx="22" cy="118" rx="12" ry="7" fill="#a07a3a" opacity=".12" />
      <ellipse cx="80" cy="30" rx="9" ry="12" fill="#a07a3a" opacity=".1" />
      <rect x="8" y="8" width="84" height="124" rx="2" fill="none" stroke="#7a5a28" strokeWidth=".6" opacity=".6" />
      {/* cantos de filigrana */}
      {[
        [10, 10, 1, 1],
        [90, 10, -1, 1],
        [10, 130, 1, -1],
        [90, 130, -1, -1],
      ].map(([x, y, sx, sy], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${sx * 0.62} ${sy * 0.62})`}>
          {/* pedido 202: relevo — sombra embaixo, ouro e luz em cima */}
          <path d={CORNER} fill="none" stroke="#2a1a06" strokeOpacity=".55" strokeWidth="3.2" strokeLinecap="round" transform="translate(0.9 1.2)" />
          <path d={CORNER} fill="none" stroke={FUND.goldLo} strokeWidth="2.6" strokeLinecap="round" />
          <path d={CORNER} fill="none" stroke={`url(#${u('g')})`} strokeWidth="1.5" strokeLinecap="round" />
          <path d={CORNER} fill="none" stroke="#fff6d8" strokeOpacity=".75" strokeWidth=".45" strokeLinecap="round" transform="translate(-0.4 -0.5)" />
          <circle cx="4" cy="4" r="2.4" fill={FUND.wax} stroke={FUND.goldLo} strokeWidth=".8" />
        </g>
      ))}
      {/* louros sobre o cabeçalho */}
      <g fill={FUND.gold} stroke={FUND.goldLo} strokeWidth=".25">
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i}>
            <ellipse cx={38 - i * 3.4} cy={15.6 + i * 0.9} rx="1.9" ry=".8" transform={`rotate(${-20 - i * 8} ${38 - i * 3.4} ${15.6 + i * 0.9})`} />
            <ellipse cx={62 + i * 3.4} cy={15.6 + i * 0.9} rx="1.9" ry=".8" transform={`rotate(${20 + i * 8} ${62 + i * 3.4} ${15.6 + i * 0.9})`} />
          </g>
        ))}
        <path d="M47.6 15.2 L50 12.6 L52.4 15.2 L50 17 Z" fill={FUND.wax} />
      </g>
      {/* cabeçalho */}
      <text x="50" y="24" textAnchor="middle" fontSize="6.2" fontWeight="900" fill={FUND.night} fontFamily="Georgia, serif" letterSpacing="0.7">
        ATA DE FUNDAÇÃO
      </text>
      <text x="50" y="31" textAnchor="middle" fontSize="3.6" fill="#5a4220" fontStyle="italic" fontFamily="Georgia, serif" letterSpacing="0.4">
        Clube do Truco · Anno MMXXVI
      </text>
      <path d="M24 34 H44 M56 34 H76" stroke={`url(#${u('g')})`} strokeWidth=".8" />
      <path d="M50 31.8 L52.2 34 L50 36.2 L47.8 34 Z" fill={FUND.gold} />
      {/* linhas da ata manuscrita */}
      <g stroke="#4a3a1e" strokeWidth=".45" opacity=".42" fill="none" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M17 ${42 + i * 5} q3 -1.4 6 0 t6 0 t6 -0.4 t6 0.3 t6 0 t6 -0.2 t6 0 ${i % 3 === 2 ? '' : 't6 0 t6 0.2'}`} />
        ))}
      </g>
      {/* fitas e selo */}
      {/* pedido 158: marca redonda de onde o selo vai bater (o lacre cobre por completo) */}
      <g className="fdb-mark" fill="none" stroke={FUND.gold} strokeWidth=".6" strokeLinecap="round">
        <circle cx="50" cy="96" r="10" />
        <path d="M45 102 C46 97 54 99 55 90" />
      </g>
      {/* pedido 157: o selo carimba ("puf") depois que as assinaturas terminam */}
      <g className="fdb-seal">
        {/* pedido 159: as fitas entram junto com o selo, no mesmo carimbo */}
        <path d="M43 98 L36 125 L42 121 L46 127 L49 100 Z M57 98 L64 125 L58 121 L54 127 L51 100 Z" fill="#2a1a06" opacity=".35" transform="translate(1.2 1.6)" />
        <path d="M43 98 L36 125 L42 121 L46 127 L49 100 Z M57 98 L64 125 L58 121 L54 127 L51 100 Z" fill={FUND.night2} stroke={FUND.gold} strokeWidth=".6" />
        <path d="M44.6 100 L39 121 M55.4 100 L61 121" stroke="#4a5a9a" strokeWidth=".7" opacity=".6" />
        <ellipse cx="51.2" cy="98.6" rx="13.6" ry="12.6" fill="#2a1a06" opacity=".4" />
        <g transform="translate(50 96) scale(0.3)">
          <WaxSealInner uid={uid} />
        </g>
        <g clipPath={`url(#${u('sealc')})`}>
          <rect className="fdb-gloss" x="30" y="80" width="6" height="34" fill="#fff" opacity=".35" transform="rotate(25 50 96)" />
        </g>
        <g className="fdb-puf" fill="none" stroke="#f3d98b" strokeWidth=".5" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M50 84 L50 81" transform={`rotate(${a} 50 96)`} />
          ))}
        </g>
      </g>
      {/* assinaturas se desenhando */}
      <g fill="none" stroke="#1d2a58" strokeWidth=".8" strokeLinecap="round" strokeLinejoin="round">
        <path className="fdb-sig a" pathLength={100} d="M14 86 c3 -6 5 -6 4 0 c-1 4 3 -6 6 -4 c2 1 -1 5 2 4 c3 -1 4 -5 6 -3 c1 2 0 3 3 1" />
        <path className="fdb-sig b" pathLength={100} d="M64 86 c2 -5 4 -7 5 -2 c0 4 -4 3 -2 0 c2 -3 5 -2 6 1 c1 2 3 -4 5 -2 c1 1 0 3 4 0" />
      </g>
      <path d="M13 89 H37 M63 89 H87" stroke="#5a4220" strokeWidth=".35" opacity=".7" />
      <text x="25" y="93" textAnchor="middle" fontSize="2.6" fill="#5a4220" fontFamily="Georgia, serif" fontStyle="italic">o Presidente</text>
      <text x="75" y="93" textAnchor="middle" fontSize="2.6" fill="#5a4220" fontFamily="Georgia, serif" fontStyle="italic">o Secretário</text>
      {/* carimbo "edição beta" inteiro dentro do papel */}
      <g transform="translate(80 59.5) rotate(-90) scale(0.8)" opacity=".75">
        <rect x="-13" y="-4.2" width="26" height="8.4" rx="1.2" fill="none" stroke={FUND.wax} strokeWidth=".8" />
        <rect x="-11.8" y="-3" width="23.6" height="6" rx=".8" fill="none" stroke={FUND.wax} strokeWidth=".3" />
        <text x="0" y="1.3" textAnchor="middle" fontSize="3.4" fontWeight="900" fill={FUND.wax} fontFamily="Georgia, serif" textLength="20.5" lengthAdjust="spacingAndGlyphs">
          EDIÇÃO BETA
        </text>
      </g>
      {/* poeira de ouro flutuando */}
      {[
        [18, 60, 0],
        [82, 52, 1.2],
        [30, 112, 2.1],
        [74, 106, 0.6],
        [50, 40, 1.7],
        [14, 100, 2.8],
      ].map(([x, y, d], i) => (
        <circle key={'du' + i} className="fdb-dust" cx={x} cy={y} r=".7" fill="#fff6d0" style={{ animationDelay: `${d}s` }} />
      ))}
      {/* pedido 103: sem a borda branca da carta — o filete de ouro externo é a borda; 3 estrelinhas ligam a ata ao céu */}
      <rect x=".7" y=".7" width="98.6" height="138.6" rx="6" fill="none" stroke={`url(#${u('g')})`} strokeWidth="1.4" />
      {[
        [15.5, 40, 1.5],
        [84.5, 40, 1.2],
        [16, 110, 1.2],
      ].map(([x, y, r], i) => (
        <path key={'st' + i} d={`M${x} ${y - r * 2} L${x + r * 0.45} ${y - r * 0.45} L${x + r * 2} ${y} L${x + r * 0.45} ${y + r * 0.45} L${x} ${y + r * 2} L${x - r * 0.45} ${y + r * 0.45} L${x - r * 2} ${y} L${x - r * 0.45} ${y - r * 0.45} Z`} fill={FUND.gold} stroke={FUND.goldLo} strokeWidth=".2" />
      ))}
      {/* pedido 202: brilho dourado ocasional nos cantos e no selo */}
      {[
        [10, 10, 0],
        [90, 130, 2.6],
        [58, 88, 4.4],
      ].map(([x, y, d], i) => (
        <path key={'gl' + i} className="fdb-glint" style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y}px` }} d={`M${x} ${y - 4} L${x + 0.8} ${y - 0.8} L${x + 4} ${y} L${x + 0.8} ${y + 0.8} L${x} ${y + 4} L${x - 0.8} ${y + 0.8} L${x - 4} ${y} L${x - 0.8} ${y - 0.8} Z`} fill="#fffbe8" />
      ))}
      {/* brilho percorrendo o ouro */}
      <g clipPath={`url(#${u('gold')})`}>
        <rect className="fdb-shine" x="-40" y="-10" width="22" height="160" fill={`url(#${u('s')})`} transform="rotate(18 50 70)" style={{ mixBlendMode: 'screen' }} />
      </g>
    </svg>
  );
}

/** Selo desenhado direto dentro de outro SVG (sem <svg> aninhado), coordenadas centradas, raio ~46. */
export function WaxSealG() {
  return <WaxSealInner uid={useId().replace(/:/g, '')} />;
}
function WaxSealInner({ uid }: { uid: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={`wsi${uid}`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={FUND.waxHi} />
          <stop offset="0.55" stopColor={FUND.wax} />
          <stop offset="1" stopColor={FUND.waxLo} />
        </radialGradient>
      </defs>
      <path d={WAX_EDGE} fill="#000" opacity=".25" transform="translate(2 3)" />
      <path d={DRIPS} fill={`url(#wsi${uid})`} stroke={FUND.waxLo} strokeWidth="1.6" />
      <path d={WAX_EDGE} fill={`url(#wsi${uid})`} stroke="#4a0410" strokeWidth="2" />
      <circle r="34" fill="#9a1630" stroke="#4a0410" strokeWidth="2.4" />
      <circle r="35" fill="none" stroke="#ff8a9c" strokeWidth="2.4" opacity=".35" transform="translate(-1 -1)" />
      <g transform="translate(0 3) scale(1.45)">
        <Emblem fill="#d42a46" hi="#ff9aac" lo="#4a0410" />
      </g>
      <ellipse cx="-18" cy="-24" rx="11" ry="5" fill="#fff" opacity=".28" transform="rotate(-32 -18 -24)" />
    </g>
  );
}

/** Mesa "Noite da Fundação" (pedidos 95–97): constelação do selo no centro e moldura de madeira celestial. */
export function FundadorTableFx({ skyLead }: { skyLead?: number }) {
  return (
    <div className="tbfx fundador-table sky" aria-hidden>
      <FundadorSky lead={skyLead} />
      {/* pedido 202: veludo com padrão sutil, luz de lustre e poeira de ouro (por baixo da moldura) */}
      <i className="f202-velvet" />
      <i className="f202-lamp" />
      <span className="f202-dust">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} style={{ left: `${8 + ((i * 37) % 84)}%`, top: `${20 + ((i * 53) % 66)}%`, animationDelay: `${-i * 1.1}s`, animationDuration: `${9 + (i % 4) * 2}s` }} />
        ))}
      </span>
    </div>
  );
}

/** Moldura "Selo de Fundação": aro de ouro ornamentado com filete gravado e contas, folhagem nos
 *  lados, o selo de cera embaixo e um brilho passando pelo ouro (sem texto girando). */
/** Pedido 98: moldura "Órbita da constelação" (combina com a mesa Noite da Fundação) + selo de cera embaixo. */
export function FundadorFrameFx() {
  return (
    <>
      <FundadorOrbit />
      <i className="fund-frame-seal" aria-hidden>
        <WaxSeal size={64} label={false} />
      </i>
    </>
  );
}

/** Pedido 96: Placar da Ata incrementado (um degrau abaixo do da Primeira Dama): filigrana de ouro nos
 *  cantos e um brasão pequeno no topo (escudo azul com coroa sobre cartas cruzadas). */
export function FundadorBoardFx() {
  const u = useId().replace(/:/g, '');
  return (
    <>
      {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
        <svg key={c} className={`fb-corner ${c}`} viewBox="0 0 20 20" aria-hidden>
          <defs>
            <linearGradient id={`fc${u}${c}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff2c0" />
              <stop offset="0.5" stopColor="#d1aa55" />
              <stop offset="1" stopColor="#7a5a1e" />
            </linearGradient>
          </defs>
          <path d="M2 17 V6 Q2 2 6 2 H17" fill="none" stroke={`url(#fc${u}${c})`} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M5.5 13 V8 Q5.5 5.5 8 5.5 H13" fill="none" stroke={`url(#fc${u}${c})`} strokeWidth="0.9" strokeLinecap="round" />
          <path d="M8 8 q3 -1 4 2 q-3 1 -4 -2 Z" fill={`url(#fc${u}${c})`} />
          <circle cx="17.5" cy="2" r="1.3" fill={`url(#fc${u}${c})`} />
          <circle cx="2" cy="17.5" r="1.3" fill={`url(#fc${u}${c})`} />
        </svg>
      ))}
    </>
  );
}

/** Pedido 101: brasão do Placar da Ata — fica dentro do bloco do meio, exatamente sobre o "Vale" e as rodadas. */
export function FundadorCrest() {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="fb-crest" viewBox="-30 -16 60 30" aria-hidden>
        <defs>
          <linearGradient id={`fg${u}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff2c0" />
            <stop offset="0.45" stopColor="#d9b45e" />
            <stop offset="1" stopColor="#7a5a1e" />
          </linearGradient>
          <linearGradient id={`fn${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#24306a" />
            <stop offset="1" stopColor="#0a1024" />
          </linearGradient>
        </defs>
        {/* ramos finos dos dois lados */}
        <g fill="none" stroke={`url(#fg${u})`} strokeWidth="0.9" strokeLinecap="round">
          <path d="M-9 6 C-15 6 -21 4 -28 6" />
          <path d="M9 6 C15 6 21 4 28 6" />
        </g>
        <g fill={`url(#fg${u})`}>
          {[-14, -19, -24].map((x) => (
            <path key={x} d={`M${x} 5.4 q2 -3 4 -2 q-2 2.4 -4 2 Z`} />
          ))}
          {[14, 19, 24].map((x) => (
            <path key={x} d={`M${x} 5.4 q-2 -3 -4 -2 q2 2.4 4 2 Z`} />
          ))}
        </g>
        {/* escudo */}
        <path d="M-8.5 -6 H8.5 V2 C8.5 8 4 11 0 12.5 C-4 11 -8.5 8 -8.5 2 Z" fill={`url(#fn${u})`} stroke={`url(#fg${u})`} strokeWidth="1.4" />
        <g fill={`url(#fg${u})`}>
          <rect x="-4.6" y="0" width="4" height="6.2" rx="0.6" transform="rotate(-16 -2.6 3)" />
          <rect x="0.6" y="0" width="4" height="6.2" rx="0.6" transform="rotate(16 2.6 3)" />
        </g>
        <circle cx="0" cy="8" r="1.4" fill="#a3122c" />
        {/* coroa */}
        <path d="M-6.5 -7 L-7.5 -13 L-3.5 -10 L0 -15 L3.5 -10 L7.5 -13 L6.5 -7 Z" fill={`url(#fg${u})`} stroke="#5a3a0c" strokeWidth="0.5" />
        <circle cx="0" cy="-10.5" r="1" fill="#e0314d" />
      </svg>
  );
}

/** Pedido 185: selo do time no canto do avatar — lacre de cera com coroa e borda dourada (Fundador)
 *  ou ouro rosé (Primeira Dama), com um brilho sutil de vez em quando. */
export function TeamSeal({ kind, size = 20 }: { kind: 'fundador' | 'dama'; size?: number }) {
  const uid = useId().replace(/:/g, '');
  const d = kind === 'dama';
  const wax = d ? ['#f08aa8', '#b8285a', '#5e0b2b'] : ['#ff6b6b', '#b3121f', '#4a0410'];
  const gold = d ? ['#fbe0d4', '#e3a58f', '#9c5a48'] : ['#fff2c0', '#e2b84f', '#8a6418'];
  return (
    <svg className={`team-seal ts-${kind}`} width={size} height={size} viewBox="-12 -12 24 24" aria-hidden>
      <defs>
        <radialGradient id={`tsw${uid}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={wax[0]} />
          <stop offset="0.55" stopColor={wax[1]} />
          <stop offset="1" stopColor={wax[2]} />
        </radialGradient>
        <linearGradient id={`tsg${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={gold[0]} />
          <stop offset="0.5" stopColor={gold[1]} />
          <stop offset="1" stopColor={gold[2]} />
        </linearGradient>
        <clipPath id={`tsc${uid}`}>
          <circle r="10" />
        </clipPath>
      </defs>
      {/* cera com borda levemente irregular + aro dourado */}
      <path d="M0 -11.2 C3.4 -11.6 6.6 -10.4 8.6 -7.8 C10.9 -5.6 11.6 -2.4 11.3 0.6 C11.5 4 9.8 7.2 7.2 9.1 C4.8 11 1.8 11.6 -1.4 11.3 C-4.6 11.2 -7.6 9.8 -9.4 7.2 C-11.2 4.8 -11.7 1.6 -11.2 -1.6 C-10.8 -4.8 -9 -7.8 -6.4 -9.6 C-4.6 -10.8 -2.4 -11.2 0 -11.2 Z" fill={`url(#tsw${uid})`} />
      <circle r="8.6" fill="none" stroke={`url(#tsg${uid})`} strokeWidth="1.6" />
      <circle r="7.4" fill="none" stroke={wax[2]} strokeWidth="0.5" opacity=".7" />
      {/* coroa em relevo */}
      <g fill={`url(#tsg${uid})`} stroke={wax[2]} strokeWidth="0.45" strokeLinejoin="round">
        <path d="M-5.2 2.4 L-6 -3.6 L-2.8 -0.9 L0 -5.4 L2.8 -0.9 L6 -3.6 L5.2 2.4 Z" />
        <rect x="-5.2" y="3" width="10.4" height="1.7" rx="0.5" />
      </g>
      <g fill={gold[0]}>
        <circle cx="-6" cy="-3.9" r="0.85" />
        <circle cx="0" cy="-5.8" r="0.9" />
        <circle cx="6" cy="-3.9" r="0.85" />
      </g>
      {/* brilho ocasional atravessando o lacre */}
      <g clipPath={`url(#tsc${uid})`}>
        <rect className="ts-shine" x="-3" y="-14" width="3.2" height="28" fill="#fff" opacity=".55" transform="rotate(25)" />
      </g>
    </svg>
  );
}
