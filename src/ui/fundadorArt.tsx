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
        <linearGradient id={u('tg')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff4c4" />
          <stop offset="0.45" stopColor="#e2bb5c" />
          <stop offset="0.55" stopColor="#a87a22" />
          <stop offset="1" stopColor="#f0d07a" />
        </linearGradient>
        <radialGradient id={u('plate')} cx="0.5" cy="0.5" r="0.6">
          <stop offset="0.7" stopColor="#f8eccb" />
          <stop offset="1" stopColor="#f8eccb" stopOpacity="0" />
        </radialGradient>
        <clipPath id={u('gold')}>
          <rect x="3" y="3" width="94" height="134" rx="5" fill="none" />
        </clipPath>
        <clipPath id={u('sealc')}>
          <circle cx="50" cy="101" r="17.6" />
        </clipPath>
      </defs>
      {/* capa azul-meia-noite com filete de ouro, papel de ata por dentro */}
      <rect width="100" height="140" fill={`url(#${u('n')})`} />
      {/* pedido 86: faixa de guilhoché na margem azul (contas e losangos de ouro) */}
      <rect x="1.4" y="1.4" width="97.2" height="137.2" rx="6" fill="none" stroke={FUND.gold} strokeWidth=".5" strokeDasharray="0.01 1.6" strokeLinecap="round" opacity=".9" />
      <rect x="3" y="3" width="94" height="134" rx="5" fill="none" stroke={`url(#${u('g')})`} strokeWidth="1.6" />
      <rect x="5.2" y="5.2" width="89.6" height="129.6" rx="4" fill="none" stroke={FUND.gold} strokeWidth=".4" strokeDasharray=".8 1.2" opacity=".8" />
      {/* pedido 204: margem azul-marinho larga com filigrana dourada em relevo */}
      <g fill="none" strokeLinecap="round">
        <g transform="">
          <path d="M6 22 C1.5 28 10.5 34 6 40 C1.5 46 10.5 52 6 58 C1.5 64 10.5 70 6 76 C1.5 82 10.5 88 6 94 C1.5 100 10.5 106 6 112 C1.5 118 6 120 6 118" stroke="#05081a" strokeOpacity=".8" strokeWidth="1.9" transform="translate(.5 .7)" />
          <path d="M6 22 C1.5 28 10.5 34 6 40 C1.5 46 10.5 52 6 58 C1.5 64 10.5 70 6 76 C1.5 82 10.5 88 6 94 C1.5 100 10.5 106 6 112 C1.5 118 6 120 6 118" stroke={`url(#${u('g')})`} strokeWidth="1.2" />
          <path d="M6 22 C1.5 28 10.5 34 6 40 C1.5 46 10.5 52 6 58 C1.5 64 10.5 70 6 76 C1.5 82 10.5 88 6 94 C1.5 100 10.5 106 6 112 C1.5 118 6 120 6 118" stroke="#fff6d8" strokeOpacity=".8" strokeWidth=".35" transform="translate(-.25 -.3)" />
        </g>
        <g transform="translate(100 0) scale(-1 1)">
          <path d="M6 22 C1.5 28 10.5 34 6 40 C1.5 46 10.5 52 6 58 C1.5 64 10.5 70 6 76 C1.5 82 10.5 88 6 94 C1.5 100 10.5 106 6 112 C1.5 118 6 120 6 118" stroke="#05081a" strokeOpacity=".8" strokeWidth="1.9" transform="translate(.5 .7)" />
          <path d="M6 22 C1.5 28 10.5 34 6 40 C1.5 46 10.5 52 6 58 C1.5 64 10.5 70 6 76 C1.5 82 10.5 88 6 94 C1.5 100 10.5 106 6 112 C1.5 118 6 120 6 118" stroke={`url(#${u('g')})`} strokeWidth="1.2" />
          <path d="M6 22 C1.5 28 10.5 34 6 40 C1.5 46 10.5 52 6 58 C1.5 64 10.5 70 6 76 C1.5 82 10.5 88 6 94 C1.5 100 10.5 106 6 112 C1.5 118 6 120 6 118" stroke="#fff6d8" strokeOpacity=".8" strokeWidth=".35" transform="translate(-.25 -.3)" />
        </g>
        <g transform="">
          <path d="M24 6 C30 1.5 36 10.5 42 6 C46 3 48 3 50 6 C52 3 54 3 58 6 C64 10.5 70 1.5 76 6" stroke="#05081a" strokeOpacity=".8" strokeWidth="1.9" transform="translate(.5 .7)" />
          <path d="M24 6 C30 1.5 36 10.5 42 6 C46 3 48 3 50 6 C52 3 54 3 58 6 C64 10.5 70 1.5 76 6" stroke={`url(#${u('g')})`} strokeWidth="1.2" />
          <path d="M24 6 C30 1.5 36 10.5 42 6 C46 3 48 3 50 6 C52 3 54 3 58 6 C64 10.5 70 1.5 76 6" stroke="#fff6d8" strokeOpacity=".8" strokeWidth=".35" transform="translate(-.25 -.3)" />
        </g>
        <g transform="translate(0 140) scale(1 -1)">
          <path d="M24 6 C30 1.5 36 10.5 42 6 C46 3 48 3 50 6 C52 3 54 3 58 6 C64 10.5 70 1.5 76 6" stroke="#05081a" strokeOpacity=".8" strokeWidth="1.9" transform="translate(.5 .7)" />
          <path d="M24 6 C30 1.5 36 10.5 42 6 C46 3 48 3 50 6 C52 3 54 3 58 6 C64 10.5 70 1.5 76 6" stroke={`url(#${u('g')})`} strokeWidth="1.2" />
          <path d="M24 6 C30 1.5 36 10.5 42 6 C46 3 48 3 50 6 C52 3 54 3 58 6 C64 10.5 70 1.5 76 6" stroke="#fff6d8" strokeOpacity=".8" strokeWidth=".35" transform="translate(-.25 -.3)" />
        </g>
      </g>
      {[[50, 6], [50, 134], [6, 70], [94, 70]].map(([x, y], i) => (
        <g key={'gem' + i} transform={`translate(${x} ${y})`}>
          <path d="M0 -2.6 L2 0 L0 2.6 L-2 0 Z" fill={FUND.wax} stroke={FUND.goldHi} strokeWidth=".5" />
        </g>
      ))}
      <rect x="12" y="12" width="76" height="116" rx="2" fill={`url(#${u('p')})`} />
      <rect x="12" y="12" width="76" height="116" rx="2" fill={`url(#${u('t')})`} />
      {/* pedido 202: fibras do papel, bordas envelhecidas e brasão d'água ao fundo */}
      <rect x="12" y="12" width="76" height="116" rx="2" fill={`url(#${u('f')})`} />
      <rect x="12" y="12" width="76" height="116" rx="2" fill={`url(#${u('edge')})`} />
      <path d="M8.4 14 q1.2 4 0 8 q-0.8 6 0.6 11 M91.6 48 q-1.2 5 0 10 M30 8.4 q5 1 9 0 M60 131.6 q6 -1 11 0 M8.6 104 q1 5 -0.2 9" stroke="#5a3a10" strokeWidth=".9" fill="none" opacity=".35" strokeLinecap="round" />
      <g opacity=".32" fill="none" stroke="#8a6428" strokeWidth=".45" transform="translate(50 106) scale(1.55)">
        <path d="M-11 -8 H11 V3 C11 11 5 15 0 17 C-5 15 -11 11 -11 3 Z" />
        <path d="M-9 -10 L-10.5 -18 L-5 -14 L0 -21 L5 -14 L10.5 -18 L9 -10 Z" />
      </g>
      {/* manchas do tempo */}
      <ellipse cx="22" cy="118" rx="12" ry="7" fill="#a07a3a" opacity=".12" />
      <ellipse cx="80" cy="30" rx="9" ry="12" fill="#a07a3a" opacity=".1" />
      <rect x="12" y="12" width="76" height="116" rx="2" fill="none" stroke="#7a5a28" strokeWidth=".6" opacity=".6" />
      {/* cantos de filigrana */}
      {[
        [13.5, 13.5, 1, 1],
        [86.5, 13.5, -1, 1],
        [13.5, 126.5, 1, -1],
        [86.5, 126.5, -1, -1],
      ].map(([x, y, sx, sy], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${sx * (sy > 0 ? 0.36 : 0.5)} ${sy * (sy > 0 ? 0.36 : 0.5)})`}>
          {/* pedido 202: relevo — sombra embaixo, ouro e luz em cima */}
          <path d={CORNER} fill="none" stroke="#2a1a06" strokeOpacity=".55" strokeWidth="3.2" strokeLinecap="round" transform="translate(0.9 1.2)" />
          <path d={CORNER} fill="none" stroke={FUND.goldLo} strokeWidth="2.6" strokeLinecap="round" />
          <path d={CORNER} fill="none" stroke={`url(#${u('g')})`} strokeWidth="1.5" strokeLinecap="round" />
          <path d={CORNER} fill="none" stroke="#fff6d8" strokeOpacity=".75" strokeWidth=".45" strokeLinecap="round" transform="translate(-0.4 -0.5)" />
          <circle cx="4" cy="4" r="2.4" fill={FUND.wax} stroke={FUND.goldLo} strokeWidth=".8" />
        </g>
      ))}
      {/* pedido 204: topo limpo atrás do título */}
      <rect x="14" y="13" width="72" height="26" rx="3" fill={`url(#${u('plate')})`} />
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
      <text x="50" y="25.4" textAnchor="middle" fontSize="6.4" fontWeight="900" fill={`url(#${u('tg')})`} stroke="#141a3a" strokeWidth=".55" paintOrder="stroke" strokeLinejoin="round" fontFamily="Georgia, serif" letterSpacing="0.5">
        ATA DE FUNDAÇÃO
      </text>
      <text x="50" y="31.6" textAnchor="middle" fontSize="3.7" fontWeight="700" fill="#2e2210" fontStyle="italic" fontFamily="Georgia, serif" letterSpacing="0.3">
        Clube do Truco · Anno MMXXVI
      </text>
      <path d="M26 34.6 H44 M56 34.6 H74" stroke={`url(#${u('g')})`} strokeWidth=".8" />
      <path d="M50 32.4 L52.2 34.6 L50 36.8 L47.8 34.6 Z" fill={FUND.gold} />
      {/* linhas da ata manuscrita */}
      <g stroke="#4a3a1e" strokeWidth=".45" opacity=".42" fill="none" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M18 ${42 + i * 4.6} q3 -1.4 6 0 t6 0 t6 -0.4 t6 0.3 t6 0 t6 -0.2 t6 0 ${i % 3 === 2 ? '' : 't6 0 t6 0.2'}`} />
        ))}
      </g>
      {/* fitas e selo */}
      {/* pedido 158: marca redonda de onde o selo vai bater (o lacre cobre por completo) */}
      <g className="fdb-mark" fill="none" stroke={FUND.gold} strokeWidth=".6" strokeLinecap="round">
        <circle cx="50" cy="101" r="13" />
        <path d="M44 108 C46 102 54 104 56 93" />
      </g>
      {/* pedido 157: o selo carimba ("puf") depois que as assinaturas terminam */}
      <g className="fdb-seal">
        {/* pedido 159: as fitas entram junto com o selo, no mesmo carimbo */}
        <path d="M42 104 L36 126 L41.5 123 L45.5 128 L49 106 Z M58 104 L64 126 L58.5 123 L54.5 128 L51 106 Z" fill="#2a1a06" opacity=".35" transform="translate(1.2 1.6)" />
        <path d="M42 104 L36 126 L41.5 123 L45.5 128 L49 106 Z M58 104 L64 126 L58.5 123 L54.5 128 L51 106 Z" fill={FUND.night2} stroke={FUND.gold} strokeWidth=".6" />
        <path d="M43.8 106 L39 123 M56.2 106 L61 123" stroke="#4a5a9a" strokeWidth=".7" opacity=".6" />
        <ellipse cx="51.4" cy="104" rx="18" ry="16.6" fill="#2a1a06" opacity=".4" />
        <g transform="translate(50 101) scale(0.4)">
          <WaxSealInner uid={uid} />
        </g>
        <g clipPath={`url(#${u('sealc')})`}>
          <rect className="fdb-gloss" x="26" y="78" width="8" height="46" fill="#fff" opacity=".55" transform="rotate(25 50 101)" />
          <ellipse cx="43" cy="92" rx="5" ry="2.2" fill="#fff" opacity=".55" transform="rotate(-32 43 92)" />
        </g>
        <g className="fdb-puf" fill="none" stroke="#f3d98b" strokeWidth=".5" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M50 80 L50 76.5" transform={`rotate(${a} 50 101)`} />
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
        [3.5, 3.5, 0],
        [96.5, 136.5, 2.6],
        [57, 91, 4.4],
      ].map(([x, y, d], i) => (
        <path key={'gl' + i} className="fdb-glint" style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y}px` }} d={`M${x} ${y - 4} L${x + 0.8} ${y - 0.8} L${x + 4} ${y} L${x + 0.8} ${y + 0.8} L${x} ${y + 4} L${x - 0.8} ${y + 0.8} L${x - 4} ${y} L${x - 0.8} ${y - 0.8} Z`} fill="#fffbe8" />
      ))}
      {/* brilho percorrendo o ouro */}
      <g clipPath={`url(#${u('gold')})`}>
        <rect className="fdb-shine" x="-40" y="-10" width="22" height="160" fill={`url(#${u('s')})`} transform="rotate(18 50 70)" style={{ mixBlendMode: 'screen' }} />
      </g>
      {/* pedido 204: pontas de metal dourado nos cantos */}
      {[
        [0, 0, 1, 1],
        [100, 0, -1, 1],
        [0, 140, 1, -1],
        [100, 140, -1, -1],
      ].map(([x, y, sx, sy], i) => (
        <g key={'tip' + i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
          <path d="M0.6 0.6 H17 L13.4 4.2 H4.2 V13.4 L0.6 17 Z" fill="#05081a" opacity=".5" transform="translate(.5 .7)" />
          <path d="M0.6 0.6 H17 L13.4 4.2 H4.2 V13.4 L0.6 17 Z" fill={`url(#${u('tg')})`} stroke="#5a3c0c" strokeWidth=".4" />
          <path d="M2 2 H14.2 M2 2 V14.2" stroke="#fff6d8" strokeWidth=".45" opacity=".8" />
          <circle cx="3.1" cy="3.1" r="1.2" fill="#fff4c4" stroke="#5a3c0c" strokeWidth=".35" />
        </g>
      ))}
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
      {/* pedido 204: objetos da mesa da fundação (cantos) e fita com lacre na borda */}
      <svg className="f204-ink" viewBox="0 0 60 50">
        <ellipse cx="22" cy="44" rx="17" ry="4" fill="#000" opacity=".45" />
        <path d="M8 40 Q8 28 14 26 H30 Q36 28 36 40 Q36 44 22 44 Q8 44 8 40Z" fill="#141a3a" stroke="#d9b45e" strokeWidth="1.4" />
        <path d="M14 26 Q14 21 18 20 H26 Q30 21 30 26Z" fill="#1d2a58" stroke="#d9b45e" strokeWidth="1.2" />
        <rect x="17" y="17" width="10" height="3.5" rx="1" fill="#d9b45e" stroke="#5a3c0c" strokeWidth=".6" />
        <path d="M11 34 H33" stroke="#fff2c0" strokeWidth=".8" opacity=".5" />
        <ellipse cx="16" cy="30" rx="3" ry="1.4" fill="#fff" opacity=".25" />
        <g className="f204-quill">
          <path d="M22 18 L50 2" stroke="#5a3c0c" strokeWidth="1.2" />
          <path d="M28 14.6 C34 6 44 2 52 1 C48 8 40 13 30 15.6Z" fill="#fff4c4" stroke="#b8903a" strokeWidth=".7" />
          <path d="M31 14 C37 9 43 6 50 3" stroke="#b8903a" strokeWidth=".5" fill="none" />
          <path d="M22 18 L25 16.4" stroke="#d9b45e" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
      <svg className="f204-candle" viewBox="0 0 40 70">
        <ellipse cx="20" cy="66" rx="14" ry="3.4" fill="#000" opacity=".45" />
        <path d="M6 64 Q6 58 20 58 Q34 58 34 64Z" fill="url(#f204g)" stroke="#5a3c0c" strokeWidth=".8" />
        <path d="M17 58 V44 H23 V58Z" fill="url(#f204g)" stroke="#5a3c0c" strokeWidth=".7" />
        <path d="M12 44 Q20 40 28 44Z" fill="url(#f204g)" stroke="#5a3c0c" strokeWidth=".7" />
        <rect x="15.5" y="22" width="9" height="20" rx="1.5" fill="#f6ecd6" stroke="#c9b48a" strokeWidth=".6" />
        <path d="M17 26 Q16 32 18 34" stroke="#e2d3b2" strokeWidth="1" fill="none" />
        <path d="M20 22 V19" stroke="#2a1a06" strokeWidth=".8" />
        <g className="f204-flame">
          <ellipse cx="20" cy="13" rx="7" ry="9" fill="#ffcf6a" opacity=".25" />
          <path d="M20 4 C24 10 24 15 20 19 C16 15 16 10 20 4Z" fill="#ffd36a" />
          <path d="M20 9 C22 12 22 15 20 17.4 C18 15 18 12 20 9Z" fill="#fff6d8" />
        </g>
        <defs>
          <linearGradient id="f204g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff0bd" />
            <stop offset=".5" stopColor="#d9b45e" />
            <stop offset="1" stopColor="#8a6418" />
          </linearGradient>
        </defs>
      </svg>
      <svg className="f204-ribbon" viewBox="0 0 70 50">
        <path d="M18 0 H52 V8 H18Z" fill="#8a0f1c" stroke="#d9b45e" strokeWidth=".8" />
        <path d="M27 6 L20 44 L26 39 L30 46 L34 10Z M43 6 L50 44 L44 39 L40 46 L36 10Z" fill="#a3122c" stroke="#d9b45e" strokeWidth=".8" />
        <path d="M28 12 L23 38 M42 12 L47 38" stroke="#ff8a9c" strokeWidth=".7" opacity=".5" />
        <circle cx="35" cy="13" r="10" fill="#000" opacity=".35" transform="translate(1 1.6)" />
        <circle cx="35" cy="13" r="10" fill="#b3121f" stroke="#4a0410" strokeWidth="1.2" />
        <circle cx="35" cy="13" r="7.4" fill="none" stroke="#e2b84f" strokeWidth="1.2" />
        <path d="M30 16 L29 9.5 L32.2 12 L35 7.6 L37.8 12 L41 9.5 L40 16Z" fill="#e2b84f" stroke="#4a0410" strokeWidth=".5" />
        <ellipse className="f204-wax-gl" cx="31.5" cy="8.6" rx="3.4" ry="1.5" fill="#fff" opacity=".5" transform="rotate(-30 31.5 8.6)" />
      </svg>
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
