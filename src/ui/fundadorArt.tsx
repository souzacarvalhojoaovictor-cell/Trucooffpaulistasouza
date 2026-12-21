/**
 * Identidade visual do Kit Fundador (pedido 82, refeita no pedido 83):
 * azul-meia-noite (quase preto) + dourado envelhecido + lacre vermelho — contrasta com o feltro verde
 * e com o vinho/rosé da Primeira Dama. Selo de cera orgânico com emblema (coroa sobre cartas cruzadas)
 * e "FUNDADOR · MMXXVI" em volta. Todo SVG usa ids únicos por instância (useId).
 * Animações só com transform/opacity/stroke-dashoffset.
 */
import { Border96, border96, Felt95, felt95 } from './fundadorFelt95';
import { useId } from 'react';
import type React from 'react';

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
        <g key={i} transform={`translate(${x} ${y}) scale(${sx * 0.5} ${sy * 0.5})`}>
          <path d={CORNER} fill="none" stroke={FUND.goldLo} strokeWidth="2.4" strokeLinecap="round" />
          <path d={CORNER} fill="none" stroke={`url(#${u('g')})`} strokeWidth="1.3" strokeLinecap="round" />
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
      {/* roseta de guilhoché girando atrás do selo */}
      <g className="fdb-rose" fill="none" stroke={FUND.goldLo} strokeWidth=".3" opacity=".55">
        {Array.from({ length: 18 }, (_, i) => (
          <ellipse key={i} cx="50" cy="96" rx="19" ry="7" transform={`rotate(${i * 10} 50 96)`} />
        ))}
        <circle cx="50" cy="96" r="19.5" stroke={FUND.gold} strokeWidth=".6" />
      </g>
      {/* fitas e selo */}
      <path d="M43 98 L36 125 L42 121 L46 127 L49 100 Z M57 98 L64 125 L58 121 L54 127 L51 100 Z" fill={FUND.night2} stroke={FUND.gold} strokeWidth=".6" />
      <g transform="translate(50 96) scale(0.3)">
        <WaxSealInner uid={uid} />
      </g>
      <g clipPath={`url(#${u('sealc')})`}>
        <rect className="fdb-gloss" x="30" y="80" width="6" height="34" fill="#fff" opacity=".35" transform="rotate(25 50 96)" />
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
      <g transform="translate(64 117) rotate(-10)" opacity=".75">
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

/* canto ornamentado da mesa (folhagem dourada), para o canto superior esquerdo de uma caixa 60x60 */
function TableCorner() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden>
      <path d="M4 56 V14 Q4 4 14 4 H56" fill="none" stroke="#3a2a0c" strokeWidth="5" strokeLinecap="round" />
      <path d="M4 56 V14 Q4 4 14 4 H56" fill="none" stroke={FUND.gold} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M12 44 C10 28 16 18 30 14 C24 20 22 26 24 32 C18 30 14 36 12 44 Z" fill={FUND.gold} stroke="#3a2a0c" strokeWidth="1" />
      <path d="M44 12 C28 10 18 16 14 30 C20 24 26 22 32 24 C30 18 36 14 44 12 Z" fill={FUND.goldHi} stroke="#3a2a0c" strokeWidth="1" opacity=".95" />
      <circle cx="14" cy="14" r="5.5" fill={FUND.wax} stroke="#3a2a0c" strokeWidth="1.2" />
      <circle cx="12.5" cy="12.5" r="1.8" fill="#ff9aac" opacity=".7" />
      <circle cx="46" cy="8" r="1.8" fill={FUND.goldHi} />
      <circle cx="8" cy="46" r="1.8" fill={FUND.goldHi} />
    </svg>
  );
}

/** Mesa "Salão do Clube": feltro azul-meia-noite, borda de madeira escura com marchetaria dourada,
 *  cantos de filigrana, placa de latão "Fundado em 2026", luz de luminária de clube e poeira
 *  flutuando no facho; o brilho passando no centro continua. */
export function FundadorTableFx() {
  const f95 = felt95();
  const b96 = border96();
  return (
    <div className={`tbfx fundador-table ${f95 ? 'f95-on' : ''} ${b96 ? 'b96-on' : ''}`} aria-hidden>
      <i className="fund-felt" />
      {f95 && <Felt95 v={f95} />}
      <i className="fund-lamp" />
      <i className="fund-lamp-core" />
      <i className="fund-sweep" />
      {Array.from({ length: 10 }, (_, i) => (
        <i
          key={i}
          className="fund-mote"
          style={{ left: `${30 + ((i * 37) % 40)}%`, top: `${12 + ((i * 53) % 60)}%`, animationDelay: `${-(i * 1.3) % 7}s` } as React.CSSProperties}
        />
      ))}
      <i className="fund-wood" />
      <i className="fund-inlay" />
      <i className="fund-filet" />
      {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
        <span key={c} className={`fund-orn ${c}`}>
          <TableCorner />
        </span>
      ))}
      <span className="fund-plaque">
        <i />
        FUNDADO EM 2026
        <i />
      </span>
      {b96 && <Border96 v={b96} />}
    </div>
  );
}

/** Moldura "Selo de Fundação": aro de ouro ornamentado com filete gravado e contas, folhagem nos
 *  lados, o selo de cera embaixo e um brilho passando pelo ouro (sem texto girando). */
export function FundadorFrameFx() {
  const uid = useId().replace(/:/g, '');
  return (
    <>
      <svg className="fund-ornate" viewBox="-60 -60 120 120" aria-hidden>
        <defs>
          <linearGradient id={`fo-g${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={FUND.goldHi} />
            <stop offset="0.5" stopColor={FUND.gold} />
            <stop offset="1" stopColor={FUND.goldLo} />
          </linearGradient>
        </defs>
        <mask id={`fo-m${uid}`} maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120">
          <circle r="54.5" fill="none" stroke="#fff" strokeWidth="5" />
        </mask>
        {/* aro: azul-meia-noite, ouro com contas gravadas e filetes */}
        <circle r="54.5" fill="none" stroke={FUND.night} strokeWidth="7.5" />
        <circle r="54.5" fill="none" stroke={`url(#fo-g${uid})`} strokeWidth="5" />
        <circle r="54.5" fill="none" stroke={FUND.goldLo} strokeWidth="1.1" strokeDasharray="0.01 3.4" strokeLinecap="round" />
        <circle r="50.6" fill="none" stroke={FUND.night} strokeWidth="1.6" />
        <circle r="58.4" fill="none" stroke={FUND.goldLo} strokeWidth=".8" />
        {/* brilho correndo pelo ouro (só dentro do aro, por baixo dos ornamentos) */}
        <g mask={`url(#fo-m${uid})`}>
          <circle className="fund-glint" r="54.5" fill="none" stroke="#fffbe8" strokeWidth="6" strokeDasharray="10 332.4" strokeLinecap="round" />
          <circle className="fund-glint g2" r="54.5" fill="none" stroke="#fff2c0" strokeWidth="6" strokeDasharray="4 338.4" strokeLinecap="round" opacity=".7" />
        </g>
        {/* rebites de ouro */}
        {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((a) => (
          <circle key={a} cx={Math.sin((a * Math.PI) / 180) * 54.5} cy={-Math.cos((a * Math.PI) / 180) * 54.5} r="1.5" fill={FUND.goldHi} stroke={FUND.goldLo} strokeWidth=".5" />
        ))}
        {/* ornamentos fixos: crista no alto e flores-de-lis de volutas nos lados */}
        {[0, -90, 90].map((a) => (
          <g key={a} transform={`rotate(${a}) translate(0 -55)`}>
            <path d="M0 -1 C-4 -6 -10 -8 -15 -5 C-17 -3 -16 0 -13 0 C-11 0 -10 -2 -12 -3 C-9 -4 -5 -2 -3 2 Z" fill={`url(#fo-g${uid})`} stroke={FUND.goldLo} strokeWidth=".6" />
            <path d="M0 -1 C4 -6 10 -8 15 -5 C17 -3 16 0 13 0 C11 0 10 -2 12 -3 C9 -4 5 -2 3 2 Z" fill={`url(#fo-g${uid})`} stroke={FUND.goldLo} strokeWidth=".6" />
            <path d="M-6 3 C-9 6 -13 5 -14 3 C-11 4 -8 2 -6 0 Z M6 3 C9 6 13 5 14 3 C11 4 8 2 6 0 Z" fill={FUND.goldHi} stroke={FUND.goldLo} strokeWidth=".5" />
            <path d="M0 -12 C-2.6 -9 -2.6 -6 0 -3 C2.6 -6 2.6 -9 0 -12 Z" fill={`url(#fo-g${uid})`} stroke={FUND.goldLo} strokeWidth=".6" />
            <path d="M-3.4 -1.5 L0 -6.5 L3.4 -1.5 L0 3.4 Z" fill={FUND.wax} stroke={FUND.goldHi} strokeWidth=".7" />
            <path d="M-1.2 -3 L0 -4.8 L1 -3.2" stroke="#ffd0d6" strokeWidth=".5" fill="none" opacity=".8" />
          </g>
        ))}
      </svg>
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
    </>
  );
}
