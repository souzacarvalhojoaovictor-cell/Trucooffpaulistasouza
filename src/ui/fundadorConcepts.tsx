/**
 * Pedido 89 item 4 — três conceitos de mesa + moldura do Fundador (protótipo para escolha).
 *  A) Clube de cavalheiros: nogueira entalhada, tampo de couro azul gravado, cantoneiras de latão,
 *     luminária pendente acendendo o brasão no feltro, relógio de bolso, charuto e copo.
 *  B) Art déco: mármore negro com filetes de ouro em degraus, leques nos cantos e medalhão déco
 *     no centro que gira e acende em camadas.
 *  C) Ata/sinete: encadernação de couro com costura dourada e cantoneiras de metal, selo de cera
 *     gigante gravado no feltro com a ata se escrevendo em volta, pena e tinteiro, fita marcadora.
 * Escolha (só no desenvolvimento): localStorage "truco-offline:fund-conceito" = A | B | C.
 */
import { useId, type CSSProperties } from 'react';
import { FUND, WaxSeal } from './fundadorArt';

export type FundConcept = 'A' | 'B' | 'C';
export function fundConcept(): FundConcept | null {
  try {
    const v = localStorage.getItem('truco-offline:fund-conceito');
    return v === 'A' || v === 'B' || v === 'C' ? v : null;
  } catch {
    return null;
  }
}

const n = (k: number) => Array.from({ length: k }, (_, i) => i);
const v = (o: Record<string, string | number>) => o as CSSProperties;

function Gold({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={FUND.goldHi} />
      <stop offset="0.5" stopColor={FUND.gold} />
      <stop offset="1" stopColor={FUND.goldLo} />
    </linearGradient>
  );
}

/* ================================================================== A — Clube de cavalheiros */
function CrestA() {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="fca-crest" viewBox="-100 -110 200 220" aria-hidden>
      <defs>
        <Gold id={`ga${u}`} />
      </defs>
      <g fill="none" stroke={`url(#ga${u})`} strokeLinejoin="round" strokeLinecap="round">
        {/* escudo */}
        <path className="fca-draw" pathLength={100} d="M0 -70 C26 -60 48 -62 60 -66 C62 -10 52 38 0 78 C-52 38 -62 -10 -60 -66 C-48 -62 -26 -60 0 -70 Z" strokeWidth="2.6" />
        <path className="fca-draw d2" pathLength={100} d="M0 -58 C22 -50 40 -52 50 -55 C51 -8 43 30 0 64 C-43 30 -51 -8 -50 -55 C-40 -52 -22 -50 0 -58 Z" strokeWidth="1" />
        {/* partição e naipes */}
        <path className="fca-draw d3" pathLength={100} d="M0 -58 V64 M-50 -2 H50" strokeWidth="1" />
        {/* coroa */}
        <path className="fca-draw d2" pathLength={100} d="M-30 -78 L-34 -100 L-18 -88 L0 -106 L18 -88 L34 -100 L30 -78 Z" strokeWidth="2" />
        {/* louros */}
        {n(7).map((i) => (
          <g key={i}>
            <ellipse cx={-70 + i * 2} cy={-30 + i * 15} rx="9" ry="3.4" transform={`rotate(${-60 + i * 12} ${-70 + i * 2} ${-30 + i * 15})`} strokeWidth="1.2" className="fca-leaf" style={v({ animationDelay: `${0.2 * i}s` })} />
            <ellipse cx={70 - i * 2} cy={-30 + i * 15} rx="9" ry="3.4" transform={`rotate(${60 - i * 12} ${70 - i * 2} ${-30 + i * 15})`} strokeWidth="1.2" className="fca-leaf" style={v({ animationDelay: `${0.2 * i}s` })} />
          </g>
        ))}
        {/* faixa */}
        <path className="fca-draw d3" pathLength={100} d="M-70 86 Q0 104 70 86 L64 98 L72 106 Q0 122 -72 106 L-64 98 Z" strokeWidth="1.4" />
      </g>
      <g fill={`url(#ga${u})`} opacity=".85">
        <path d="M-25 -40 C-30 -46 -40 -42 -36 -34 C-34 -30 -25 -24 -25 -24 C-25 -24 -16 -30 -14 -34 C-10 -42 -20 -46 -25 -40 Z" />
        <path d="M25 -46 L34 -32 L25 -20 L16 -32 Z" />
        <path d="M-25 14 C-34 22 -38 30 -30 34 C-28 35 -26 34 -25 32 L-28 44 H-22 L-25 32 C-24 34 -22 35 -20 34 C-12 30 -16 22 -25 14 Z" />
        <circle cx="21" cy="22" r="6" />
        <circle cx="29" cy="22" r="6" />
        <circle cx="25" cy="14" r="6" />
        <path d="M23 24 L20 40 H30 L27 24 Z" />
      </g>
      <text x="0" y="105" textAnchor="middle" fontSize="11" fontFamily="Georgia, serif" fontWeight="900" letterSpacing="3" fill={FUND.goldHi} opacity=".8">
        MMXXVI
      </text>
    </svg>
  );
}

function PocketWatch() {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="fca-watch" viewBox="-40 -52 80 92" aria-hidden>
      <defs>
        <Gold id={`gw${u}`} />
        <radialGradient id={`gd${u}`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#e6d6aa" />
        </radialGradient>
      </defs>
      <path d="M0 -36 C-4 -44 4 -44 0 -36 M-2 -48 a3 3 0 1 0 4 0" fill="none" stroke={`url(#gw${u})`} strokeWidth="2.4" />
      <path d="M2 -48 C20 -60 40 -40 34 -20" fill="none" stroke={`url(#gw${u})`} strokeWidth="1.4" strokeDasharray="2 1.4" />
      <circle r="34" fill={`url(#gw${u})`} stroke="#3a2a0c" strokeWidth="1" />
      <circle r="28" fill={`url(#gd${u})`} stroke={FUND.goldLo} strokeWidth="1" />
      {n(12).map((i) => (
        <path key={i} d="M0 -26 V-22" stroke={FUND.night} strokeWidth={i % 3 ? 1 : 2} transform={`rotate(${i * 30})`} />
      ))}
      <path d="M0 0 L0 -14" stroke={FUND.night} strokeWidth="2.2" strokeLinecap="round" transform="rotate(-50)" />
      <path d="M0 0 L0 -20" stroke={FUND.night} strokeWidth="1.5" strokeLinecap="round" transform="rotate(70)" />
      <g className="fca-tick">
        <path d="M0 4 L0 -23" stroke={FUND.wax} strokeWidth=".9" strokeLinecap="round" />
      </g>
      <circle r="2" fill={FUND.wax} />
      <ellipse cx="-12" cy="-14" rx="10" ry="5" fill="#fff" opacity=".25" transform="rotate(-35 -12 -14)" />
    </svg>
  );
}

function CigarGlass() {
  return (
    <svg className="fca-cigar" viewBox="0 0 120 80" aria-hidden>
      {/* cinzeiro de cristal e charuto */}
      <ellipse cx="38" cy="56" rx="32" ry="12" fill="#1a2547" stroke={FUND.gold} strokeWidth="1.4" />
      <ellipse cx="38" cy="53" rx="24" ry="7" fill="#070b1a" />
      <rect x="18" y="47" width="44" height="7" rx="3.5" fill="#6a3a1a" transform="rotate(-12 40 50)" />
      <rect x="44" y="45" width="7" height="7" fill={FUND.wax} transform="rotate(-12 40 50)" />
      <rect x="49" y="45" width="2" height="7" fill={FUND.gold} transform="rotate(-12 40 50)" />
      <circle cx="18" cy="54" r="3" fill="#ff7a3a" className="fca-ember" />
      {n(3).map((i) => (
        <path key={i} className="fca-smoke" style={v({ animationDelay: `${i * 1.3}s` })} d="M16 50 C10 40 22 34 14 24 C8 16 18 10 14 2" fill="none" stroke="#d8dce8" strokeWidth="2.2" strokeLinecap="round" />
      ))}
      {/* copo de uísque */}
      <path d="M82 30 L86 72 H110 L114 30 Z" fill="rgba(200,220,255,.18)" stroke="#e8eef8" strokeWidth="1.2" />
      <path d="M84 50 L86 70 H110 L112 50 Z" fill="#c07a20" opacity=".85" />
      <rect x="90" y="44" width="9" height="9" fill="rgba(255,255,255,.55)" transform="rotate(14 94 48)" />
      <path className="fca-glint" d="M87 34 L89 66" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function LampA() {
  return (
    <svg className="fca-lamp" viewBox="0 0 120 60" aria-hidden>
      <path d="M60 0 V14" stroke={FUND.goldLo} strokeWidth="2" />
      <path d="M30 40 Q60 6 90 40 Z" fill="#0b5d3b" stroke={FUND.gold} strokeWidth="2" />
      <path d="M30 40 H90" stroke={FUND.goldHi} strokeWidth="3" />
      <ellipse cx="60" cy="42" rx="22" ry="4" fill="#fff6d0" className="fca-bulb" />
    </svg>
  );
}

export function TableConceptA() {
  return (
    <div className="tbfx fc fca" aria-hidden>
      <i className="fca-leather" />
      <i className="fca-tool" />
      <i className="fca-cone" />
      <CrestA />
      <LampA />
      <PocketWatch />
      <CigarGlass />
      <i className="fca-wood" />
      {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
        <i key={c} className={`fca-brass ${c}`}>
          <b />
          <b />
        </i>
      ))}
      <span className="fca-plaque">CLUBE DOS FUNDADORES · MMXXVI</span>
    </div>
  );
}

export function FrameConceptA() {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="fund-ornate fc-frame" viewBox="-60 -60 120 120" aria-hidden>
      <defs>
        <Gold id={`fa${u}`} />
        <linearGradient id={`fw${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a3418" />
          <stop offset="0.5" stopColor="#2a160a" />
          <stop offset="1" stopColor="#4a2a12" />
        </linearGradient>
      </defs>
      <circle r="54" fill="none" stroke={`url(#fw${u})`} strokeWidth="9" />
      <circle r="54" fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="9" strokeDasharray="1.2 2.2" />
      <circle r="58.4" fill="none" stroke={`url(#fa${u})`} strokeWidth="1.4" />
      <circle r="49.6" fill="none" stroke={`url(#fa${u})`} strokeWidth="1.4" />
      <circle className="fc-glint" r="58.4" fill="none" stroke="#fffbe8" strokeWidth="1.8" strokeDasharray="8 360" />
      {[45, 135, 225, 315].map((a) => (
        <g key={a} transform={`rotate(${a}) translate(0 -54)`}>
          <rect x="-6" y="-5.5" width="12" height="11" rx="1.5" fill={`url(#fa${u})`} stroke="#3a2a0c" strokeWidth=".7" />
          <circle r="1.3" fill="#3a2a0c" />
        </g>
      ))}
      <g transform="translate(0 -56)">
        <path d="M-12 4 C-12 -6 -6 -12 0 -12 C6 -12 12 -6 12 4 Z" fill={`url(#fa${u})`} stroke="#3a2a0c" strokeWidth=".8" />
        <path d="M-7 1 L-8 -7 L-3 -3 L0 -9 L3 -3 L8 -7 L7 1 Z" fill={FUND.wax} stroke={FUND.goldLo} strokeWidth=".5" />
      </g>
      <g transform="translate(0 56)">
        <rect x="-18" y="-5" width="36" height="10" rx="1.5" fill={`url(#fa${u})`} stroke="#3a2a0c" strokeWidth=".8" />
        <text y="2.6" textAnchor="middle" fontSize="6.2" fontWeight="900" fontFamily="Georgia, serif" fill="#3a2a0c" letterSpacing=".8">
          FUNDADOR
        </text>
      </g>
    </svg>
  );
}

/* ================================================================== B — Art déco */
function MedallionB() {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="fcb-medal" viewBox="-100 -100 200 200" aria-hidden>
      <defs>
        <Gold id={`gb${u}`} />
      </defs>
      <g className="fcb-rays">
        {n(24).map((i) => (
          <path key={i} d="M0 -96 L4 -62 L-4 -62 Z" fill={`url(#gb${u})`} transform={`rotate(${i * 15})`} className="fcb-ray" style={v({ animationDelay: `${(i % 12) * 0.25}s` })} />
        ))}
      </g>
      <g className="fcb-ring1" fill="none" stroke={`url(#gb${u})`}>
        <circle r="60" strokeWidth="1.6" />
        <circle r="56" strokeWidth=".6" strokeDasharray="6 3 1 3" />
        {n(8).map((i) => (
          <path key={i} d="M0 -60 L6 -52 L0 -44 L-6 -52 Z" transform={`rotate(${i * 45})`} strokeWidth="1.2" fill={FUND.night} />
        ))}
      </g>
      <g className="fcb-ring2" fill="none" stroke={`url(#gb${u})`} strokeWidth="1">
        {n(12).map((i) => (
          <path key={i} d="M0 -40 L10 -30 L0 -20" transform={`rotate(${i * 30})`} />
        ))}
        <circle r="40" />
      </g>
      <g className="fcb-core">
        <circle r="18" fill={FUND.night} stroke={`url(#gb${u})`} strokeWidth="2" />
        <path d="M0 -12 L10 0 L0 12 L-10 0 Z" fill={`url(#gb${u})`} />
        <circle r="3" fill={FUND.wax} />
      </g>
    </svg>
  );
}

function FanB({ cls }: { cls: string }) {
  const u = useId().replace(/:/g, '');
  return (
    <svg className={`fcb-fan ${cls}`} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <Gold id={`gf${u}`} />
      </defs>
      {n(9).map((i) => (
        <path key={i} className="fcb-fan-ray" style={v({ animationDelay: `${i * 0.18}s` })} d={`M0 0 L${Math.cos((i * 10 * Math.PI) / 180) * 96} ${Math.sin((i * 10 * Math.PI) / 180) * 96}`} stroke={`url(#gf${u})`} strokeWidth="1.4" />
      ))}
      {[30, 50, 70].map((r) => (
        <path key={r} d={`M${r} 0 A${r} ${r} 0 0 1 0 ${r}`} fill="none" stroke={`url(#gf${u})`} strokeWidth="1.2" />
      ))}
      <path d="M0 0 L22 0 A22 22 0 0 1 0 22 Z" fill={`url(#gf${u})`} opacity=".9" />
      <circle cx="9" cy="9" r="3" fill={FUND.wax} />
    </svg>
  );
}

export function TableConceptB() {
  return (
    <div className="tbfx fc fcb" aria-hidden>
      <i className="fcb-felt" />
      <MedallionB />
      <i className="fcb-towers l" />
      <i className="fcb-towers r" />
      <FanB cls="tl" />
      <FanB cls="br" />
      <i className="fcb-marble" />
      <i className="fcb-steps" />
      <i className="fcb-shine" />
    </div>
  );
}

export function FrameConceptB() {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="fund-ornate fc-frame" viewBox="-60 -60 120 120" aria-hidden>
      <defs>
        <Gold id={`fb${u}`} />
      </defs>
      <g className="fcb-frame-rays">
        {n(16).map((i) => (
          <path key={i} d="M0 -59 L1.6 -64 L-1.6 -64 Z" fill={`url(#fb${u})`} transform={`rotate(${i * 22.5})`} className="fcb-fray" style={v({ animationDelay: `${(i % 8) * 0.2}s` })} />
        ))}
      </g>
      <circle r="54" fill="none" stroke="#0b0b10" strokeWidth="8" />
      <circle r="54" fill="none" stroke={`url(#fb${u})`} strokeWidth="1.2" strokeDasharray="10 2 2 2" />
      <circle r="58" fill="none" stroke={`url(#fb${u})`} strokeWidth="1.6" />
      <circle r="50" fill="none" stroke={`url(#fb${u})`} strokeWidth="1.6" />
      <circle className="fc-glint" r="58" fill="none" stroke="#fffbe8" strokeWidth="2" strokeDasharray="6 360" />
      {/* coroa em degraus no alto */}
      <path d="M-16 -54 V-60 H-10 V-66 H-4 V-72 H4 V-66 H10 V-60 H16 V-54 Z" fill={`url(#fb${u})`} stroke="#3a2a0c" strokeWidth=".6" />
      <path d="M0 -70 L3 -64 L0 -58 L-3 -64 Z" fill={FUND.wax} />
      {/* leques nos lados */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 56} 0) scale(${s} 1)`}>
          {n(5).map((i) => (
            <path key={i} d={`M0 0 L10 ${-12 + i * 6}`} stroke={`url(#fb${u})`} strokeWidth="1.4" />
          ))}
          <circle r="3" fill={FUND.wax} stroke={FUND.goldHi} strokeWidth=".8" />
        </g>
      ))}
      <path d="M-12 54 H12 L8 60 H-8 Z" fill={`url(#fb${u})`} />
    </svg>
  );
}

/* ================================================================== C — Ata / sinete */
const ATA = 'Aos vinte e um de dezembro do ano de dois mil e vinte e seis, reunidos os sócios, fica fundado o Clube do Truco · ';
function SealC() {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="fcc-center" viewBox="-110 -110 220 220" aria-hidden>
      <defs>
        <path id={`pc${u}`} d="M0 -92 A92 92 0 1 1 -0.1 -92" />
        <Gold id={`gc${u}`} />
      </defs>
      <g className="fcc-text-spin">
        <text fontSize="9.6" fontFamily="Georgia, serif" fontStyle="italic" fill={FUND.goldHi} letterSpacing=".6">
          <textPath href={`#pc${u}`} className="fcc-write">
            {ATA}
          </textPath>
        </text>
      </g>
      <circle r="80" fill="none" stroke={`url(#gc${u})`} strokeWidth=".8" strokeDasharray="1 3" opacity=".7" />
      {/* selo gravado no feltro (relevo) */}
      <g className="fcc-emboss">
        <g transform="scale(1.35)">
          <WaxSealOutline />
        </g>
      </g>
    </svg>
  );
}
function WaxSealOutline() {
  return (
    <g fill="none" strokeLinejoin="round">
      <path d="M0 -50 C14 -52 22 -44 34 -40 C46 -34 52 -20 50 -6 C54 8 48 22 40 32 C32 44 16 50 2 50 C-14 52 -28 46 -38 36 C-50 26 -54 10 -50 -4 C-54 -20 -44 -34 -32 -42 C-22 -48 -12 -50 0 -50 Z" stroke="#000" strokeOpacity=".45" strokeWidth="3" transform="translate(1.2 1.6)" />
      <path d="M0 -50 C14 -52 22 -44 34 -40 C46 -34 52 -20 50 -6 C54 8 48 22 40 32 C32 44 16 50 2 50 C-14 52 -28 46 -38 36 C-50 26 -54 10 -50 -4 C-54 -20 -44 -34 -32 -42 C-22 -48 -12 -50 0 -50 Z" stroke="#7d8cc4" strokeOpacity=".5" strokeWidth="2" />
      <circle r="34" stroke="#7d8cc4" strokeOpacity=".4" strokeWidth="1.4" />
      <circle r="30" stroke="#000" strokeOpacity=".35" strokeWidth="1" />
      <path d="M-14 -6 L-16 -20 L-7 -13 L0 -24 L7 -13 L16 -20 L14 -6 Z M-12 0 H12 M-8 12 C-8 4 8 4 8 12 C8 18 0 22 0 22 C0 22 -8 18 -8 12 Z" stroke="#7d8cc4" strokeOpacity=".5" strokeWidth="1.6" />
    </g>
  );
}

function QuillInk() {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="fcc-quill" viewBox="0 0 120 120" aria-hidden>
      <defs>
        <Gold id={`gq${u}`} />
      </defs>
      <ellipse cx="34" cy="96" rx="24" ry="7" fill="#000" opacity=".35" />
      <path d="M14 70 H54 L50 96 H18 Z" fill="#101830" stroke={`url(#gq${u})`} strokeWidth="1.6" />
      <ellipse cx="34" cy="70" rx="20" ry="5" fill="#070b1a" stroke={`url(#gq${u})`} strokeWidth="1.6" />
      <g className="fcc-feather">
        <path d="M36 70 C50 40 80 14 112 4 C96 22 82 40 60 56 C52 62 44 66 36 70 Z" fill="#f4efe2" stroke="#b8ac90" strokeWidth=".8" />
        <path d="M36 70 C56 48 80 24 110 6" fill="none" stroke="#8a7c5c" strokeWidth="1" />
      </g>
      {n(3).map((i) => (
        <circle key={i} className="fcc-drip" style={v({ animationDelay: `${i * 1.1}s` })} cx={74 + i * 9} cy={96 + (i % 2) * 6} r={2 + (i % 2)} fill={FUND.wax} />
      ))}
    </svg>
  );
}

export function TableConceptC() {
  return (
    <div className="tbfx fc fcc" aria-hidden>
      <i className="fcc-felt" />
      <SealC />
      <QuillInk />
      <i className="fcc-ribbon" />
      <i className="fcc-binding" />
      <i className="fcc-stitch" />
      {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
        <i key={c} className={`fcc-corner ${c}`} />
      ))}
      <i className="fcc-clasp" />
    </div>
  );
}

export function FrameConceptC() {
  const u = useId().replace(/:/g, '');
  return (
    <>
      <svg className="fund-ornate fc-frame" viewBox="-60 -60 120 120" aria-hidden>
        <defs>
          <Gold id={`fcg${u}`} />
          <linearGradient id={`fcl${u}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2a3a7a" />
            <stop offset="1" stopColor="#0a1024" />
          </linearGradient>
        </defs>
        <circle r="54" fill="none" stroke={`url(#fcl${u})`} strokeWidth="9" />
        <circle r="54" fill="none" stroke={`url(#fcg${u})`} strokeWidth="1" strokeDasharray="2.4 1.6" className="fcc-seam" />
        <circle r="58.6" fill="none" stroke="#070b1a" strokeWidth="1" />
        <circle className="fc-glint" r="54" fill="none" stroke="#fffbe8" strokeWidth="1.4" strokeDasharray="6 360" />
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a + 45}) translate(0 -54)`}>
            <path d="M-7 -6 H7 L5 6 H-5 Z" fill="#b9bfd0" stroke="#4a5068" strokeWidth=".8" />
            <circle cx="-3" cy="0" r="1" fill="#4a5068" />
            <circle cx="3" cy="0" r="1" fill="#4a5068" />
          </g>
        ))}
        {/* fita marcadora */}
        <path className="fcc-bookmark" d="M38 -40 L44 -12 L40 -16 L36 -10 Z" fill={FUND.wax} />
      </svg>
      <i className="fund-frame-seal" aria-hidden>
        <WaxSeal size={64} label={false} />
      </i>
    </>
  );
}
