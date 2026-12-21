/**
 * Pedido 82: identidade visual do Kit Fundador — carta antiga de fundação do clube:
 * papel de ata, verde-esmeralda e dourado, selo de cera vermelho "F" e marcas de "edição beta".
 * Animações só com transform/opacity.
 */
import type React from 'react';

/** Selo de cera "F" (coordenadas centradas em 0,0; raio ~40). */
export function WaxSeal({ size = 80, className = '', label = true }: { size?: number; className?: string; label?: boolean }) {
  return (
    <svg className={`wax-seal ${className}`} width={size} height={size} viewBox="-50 -50 100 100" aria-hidden>
      <defs>
        <radialGradient id="ws-wax" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#e0314d" />
          <stop offset="0.55" stopColor="#a3122c" />
          <stop offset="1" stopColor="#5a0614" />
        </radialGradient>
      </defs>
      {/* borda irregular da cera derretida */}
      <path
        d="M0 -44 C10 -46 16 -40 24 -38 C34 -36 38 -28 42 -20 C47 -10 44 0 46 8 C47 18 40 24 36 32 C30 40 22 42 12 45 C2 48 -6 44 -14 44 C-24 44 -30 38 -36 32 C-43 24 -46 16 -45 6 C-44 -4 -47 -12 -42 -20 C-37 -29 -30 -36 -20 -40 C-12 -43 -8 -42 0 -44 Z"
        fill="url(#ws-wax)"
        stroke="#4a0410"
        strokeWidth="2"
      />
      <circle r="29" fill="none" stroke="#5a0614" strokeWidth="3" opacity=".7" />
      <circle r="29" fill="none" stroke="#ff9aa8" strokeWidth="1.2" opacity=".55" transform="translate(-1 -1)" />
      {label && (
        <>
          <path d="M-9 -15 L11 -15 M-9 -15 L-9 16 M-9 0 L7 0" stroke="#ffe0e4" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M-9 -15 L11 -15 M-9 -15 L-9 16 M-9 0 L7 0" stroke="#5a0614" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".35" transform="translate(1.5 1.5)" />
        </>
      )}
      <ellipse cx="-14" cy="-22" rx="9" ry="5" fill="#fff" opacity=".22" transform="rotate(-30 -14 -22)" />
    </svg>
  );
}

/** Verso "Ata de Fundação": papel antigo, moldura esmeralda, selo de cera e carimbo "edição beta". */
export function FundadorBack() {
  return (
    <svg className="vk-back th-back fundador-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id="fdb-paper" cx="0.5" cy="0.45" r="0.8">
          <stop offset="0" stopColor="#fbf3dc" />
          <stop offset="0.7" stopColor="#ecdcae" />
          <stop offset="1" stopColor="#c9ad6a" />
        </radialGradient>
        <linearGradient id="fdb-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff2c0" />
          <stop offset="0.5" stopColor="#d4a640" />
          <stop offset="1" stopColor="#8a6418" />
        </linearGradient>
        <radialGradient id="fdb-wax" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#e0314d" />
          <stop offset="0.6" stopColor="#a3122c" />
          <stop offset="1" stopColor="#5a0614" />
        </radialGradient>
        <linearGradient id="fdb-shine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3fe0a0" stopOpacity="0" />
          <stop offset="0.5" stopColor="#c8ffe6" stopOpacity="0.45" />
          <stop offset="1" stopColor="#3fe0a0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill="url(#fdb-paper)" />
      {/* linhas de ata manuscrita */}
      <g stroke="#6a5328" strokeWidth="0.5" opacity=".35">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M20 ${34 + i * 5} q8 -1 16 0 t16 0 t16 0 t12 0`} fill="none" />
        ))}
      </g>
      {/* moldura esmeralda com cantos dourados */}
      <rect x="4" y="4" width="92" height="132" rx="4" fill="none" stroke="#0f5a3e" strokeWidth="4" />
      <rect x="9" y="9" width="82" height="122" rx="2" fill="none" stroke="url(#fdb-gold)" strokeWidth="1.2" />
      {[[9, 9], [91, 9], [9, 131], [91, 131]].map(([x, y], i) => (
        <path key={i} d="M-4 0 L0 -4 L4 0 L0 4 Z" transform={`translate(${x} ${y})`} fill="url(#fdb-gold)" stroke="#0f5a3e" strokeWidth=".6" />
      ))}
      <text x="50" y="24" textAnchor="middle" fontSize="6.4" fontWeight="900" fill="#0f5a3e" fontFamily="Georgia, serif" letterSpacing="0.6">
        ATA DE FUNDAÇÃO
      </text>
      <path d="M26 27 L74 27" stroke="url(#fdb-gold)" strokeWidth="0.8" />
      {/* fita esmeralda e selo de cera */}
      <path d="M44 86 L38 112 L44 108 L48 114 Z M56 86 L62 112 L56 108 L52 114 Z" fill="#0f5a3e" stroke="#062a1c" strokeWidth=".6" />
      <g transform="translate(50 86)">
        <path d="M0 -15 C4 -16 6 -13 9 -12 C13 -11 14 -7 15 -4 C17 0 15 4 15 7 C14 11 10 13 7 15 C3 17 -2 16 -5 16 C-9 15 -12 12 -14 9 C-16 5 -16 1 -15 -3 C-14 -8 -11 -12 -7 -14 C-4 -15 -3 -15 0 -15 Z" fill="url(#fdb-wax)" stroke="#4a0410" strokeWidth=".8" />
        <circle r="9.5" fill="none" stroke="#5a0614" strokeWidth="1.1" opacity=".7" />
        <path d="M-3 -5 L4 -5 M-3 -5 L-3 5.5 M-3 0 L2.5 0" stroke="#ffe0e4" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>
      {/* carimbo "edição beta" torto */}
      <g transform="translate(70 120) rotate(-14)" opacity=".8">
        <rect x="-17" y="-5" width="34" height="10" rx="1.5" fill="none" stroke="#0f5a3e" strokeWidth="1" />
        <text x="0" y="2.4" textAnchor="middle" fontSize="5" fontWeight="900" fill="#0f5a3e" fontFamily="Georgia, serif" letterSpacing="0.5">
          EDIÇÃO BETA
        </text>
      </g>
      <text x="22" y="124" fontSize="4.2" fill="#6a5328" fontStyle="italic" fontFamily="Georgia, serif" opacity=".8">
        est. 2026
      </text>
      <rect className="fdb-shine" x="-60" y="-10" width="40" height="160" fill="url(#fdb-shine)" transform="rotate(18 50 70)" />
    </svg>
  );
}

/** Mesa "Salão do Clube": feltro esmeralda, moldura dourada gravada, selos de cera nos cantos,
 *  inscrição bem suave no centro e um brilho esmeralda passando. Centro livre para as cartas. */
export function FundadorTableFx() {
  return (
    <div className="tbfx fundador-table" aria-hidden>
      <i className="fund-frame" />
      <svg className="fund-crest" viewBox="-80 -80 160 160" aria-hidden>
        <defs>
          <path id="fund-arc-top" d="M-58 0 A58 58 0 0 1 58 0" />
          <path id="fund-arc-bot" d="M-58 0 A58 58 0 0 0 58 0" />
        </defs>
        <g fill="none" stroke="#e2bd5a" strokeLinecap="round">
          <circle r="70" strokeWidth="0.8" strokeDasharray="1 5" />
          <circle r="64" strokeWidth="0.6" />
          <circle r="48" strokeWidth="0.6" />
        </g>
        <text fontSize="9" fontWeight="900" letterSpacing="3" fill="#e2bd5a" fontFamily="Georgia, serif">
          <textPath href="#fund-arc-top" startOffset="50%" textAnchor="middle">
            CLUBE DO TRUCO
          </textPath>
        </text>
        <text fontSize="8" fontWeight="800" letterSpacing="3" fill="#e2bd5a" fontFamily="Georgia, serif" dy="8">
          <textPath href="#fund-arc-bot" startOffset="50%" textAnchor="middle">
            FUNDADO NA BETA
          </textPath>
        </text>
        <path d="M-12 -18 L14 -18 M-12 -18 L-12 22 M-12 2 L9 2" stroke="#e2bd5a" strokeWidth="5" strokeLinecap="round" fill="none" />
      </svg>
      {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
        <WaxSeal key={c} size={46} className={`fund-corner ${c}`} />
      ))}
      <i className="fund-sweep" />
      {Array.from({ length: 8 }, (_, i) => (
        <i
          key={i}
          className="fund-mote"
          style={{ left: `${(i * 37 + 7) % 100}%`, top: `${(i * 53 + 11) % 100}%`, animationDelay: `${-(i * 1.3) % 7}s` } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

/** Moldura "Selo de Fundação": marcas de edição beta girando no aro e o selo de cera embaixo. */
export function FundadorFrameFx() {
  return (
    <>
      <i className="fund-ring" aria-hidden>
        {Array.from({ length: 3 }, (_, k) => (
          <b key={k} style={{ ['--k' as string]: k } as React.CSSProperties}>
            BETA
          </b>
        ))}
      </i>
      <i className="fund-frame-seal" aria-hidden>
        <WaxSeal size={64} />
      </i>
    </>
  );
}
