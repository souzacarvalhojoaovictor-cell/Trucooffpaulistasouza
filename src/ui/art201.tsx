/**
 * Pedido 201: versos e mesas que estavam "sem graça", refeitos seguindo a escada de raridade.
 * Épico = arte própria com acabamento (relevo/metal) e um movimento discreto;
 * Lendário = cena completa do tema com animação própria. Tudo animado só com transform/opacity.
 */
import { useId } from 'react';

const frame = (color: string, inner = 0.5) => (
  <g fill="none" stroke={color} strokeWidth="1.4">
    <rect x="4" y="4" width="92" height="132" rx="5" />
    <rect x="7" y="7" width="86" height="126" rx="3" strokeOpacity={inner} strokeDasharray="3 2" />
  </g>
);

/** Épico · Rio de Lava: basalto rachado com rios de lava acesa pulsando e brasas subindo. */
export function LavaBack() {
  const u = useId().replace(/:/g, '');
  const cracks = [
    'M10 20 L30 34 L26 52 L44 66 L40 86 L58 98 L54 120 L70 134',
    'M90 14 L72 30 L76 46 L60 58 L66 76 L50 90',
    'M8 92 L24 100 L22 116 L38 126',
    'M92 96 L78 108 L84 124',
    'M30 34 L46 28 L60 36 L72 30',
  ];
  return (
    <svg className="vk-back th-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id={`lv-bg${u}`} cx="50%" cy="55%" r="75%">
          <stop offset="0" stopColor="#3a1a12" />
          <stop offset="1" stopColor="#120807" />
        </radialGradient>
        <linearGradient id={`lv-hot${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3a0" />
          <stop offset=".45" stopColor="#ffb020" />
          <stop offset="1" stopColor="#ff4a10" />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#lv-bg${u})`} />
      {/* placas de basalto */}
      <g fill="#24120d" stroke="#3b1f16" strokeWidth=".6">
        <path d="M12 22 L28 34 L24 50 L8 44Z" />
        <path d="M32 36 L58 38 L62 56 L44 64 L28 52Z" />
        <path d="M66 32 L88 18 L92 44 L78 50 L74 44Z" />
        <path d="M46 68 L64 60 L80 74 L68 92 L54 90Z" />
        <path d="M10 60 L24 56 L38 70 L36 88 L14 90Z" />
        <path d="M60 102 L84 98 L90 122 L74 132 L58 122Z" />
        <path d="M14 104 L34 108 L36 124 L16 130Z" />
      </g>
      <g className="lv-glow" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {cracks.map((d, i) => (
          <path key={`g${i}`} d={d} stroke="#ff5a10" strokeOpacity=".45" strokeWidth="5" />
        ))}
      </g>
      <g fill="none" stroke={`url(#lv-hot${u})`} strokeLinecap="round" strokeLinejoin="round">
        {cracks.map((d, i) => (
          <path key={i} d={d} strokeWidth={i < 2 ? 2.2 : 1.4} />
        ))}
      </g>
      <circle className="lv-core" cx="50" cy="70" r="10" fill="#ffb020" opacity=".35" />
      {[18, 36, 58, 74, 86].map((x, i) => (
        <circle key={i} className="lv-ember" cx={x} cy="132" r={i % 2 ? 0.9 : 1.3} fill="#ffcf5a" style={{ animationDelay: `${-i * 0.8}s` }} />
      ))}
      {frame('#c46a2a', 0.45)}
    </svg>
  );
}

/** Épico · Aurora Boreal: céu polar, cortinas de aurora ondulando, montanhas e pinheiros. */
export function AuroraBack() {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="vk-back th-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`au-sky${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#020a1c" />
          <stop offset=".6" stopColor="#06213a" />
          <stop offset="1" stopColor="#0b2f3f" />
        </linearGradient>
        <linearGradient id={`au-a${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b14dff" stopOpacity="0" />
          <stop offset=".35" stopColor="#b14dff" stopOpacity=".55" />
          <stop offset=".7" stopColor="#30ffb0" stopOpacity=".85" />
          <stop offset="1" stopColor="#30ffb0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`au-b${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#40c4ff" stopOpacity="0" />
          <stop offset=".5" stopColor="#40e0d0" stopOpacity=".7" />
          <stop offset="1" stopColor="#7cff9a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#au-sky${u})`} />
      {[[12, 14], [30, 8], [52, 18], [78, 10], [90, 28], [22, 40], [66, 36], [44, 6]].map(([x, y], i) => (
        <circle key={i} className="au-star" cx={x} cy={y} r={i % 3 ? 0.5 : 0.8} fill="#fff" style={{ animationDelay: `${-i * 0.6}s` }} />
      ))}
      <g className="au-curtain a">
        <path d="M-10 30 C10 20 25 46 45 34 S80 18 110 36 L110 92 C80 70 60 96 40 80 S5 70 -10 90Z" fill={`url(#au-a${u})`} />
      </g>
      <g className="au-curtain b">
        <path d="M-10 52 C20 36 34 62 56 50 S90 40 110 56 L110 100 C86 84 66 104 44 92 S10 86 -10 100Z" fill={`url(#au-b${u})`} />
      </g>
      <path d="M0 112 L18 92 L28 102 L44 82 L60 104 L72 94 L100 116 L100 140 L0 140Z" fill="#0d2233" />
      <path d="M40 86 L44 82 L48 87 Z M68 97 L72 94 L75 98Z" fill="#e8f4ff" opacity=".8" />
      <g fill="#061520">
        {[8, 20, 34, 52, 66, 80, 92].map((x, i) => (
          <path key={i} d={`M${x} ${126 - (i % 2) * 4} l4 0 l-4 -12 l-4 12z M${x} ${120 - (i % 2) * 4} l3 0 l-3 -9 l-3 9z`} />
        ))}
        <rect x="0" y="126" width="100" height="14" />
      </g>
      {frame('#bfe9ff', 0.4)}
    </svg>
  );
}

/** Lendário · Cofre de Ouro: porta de cofre em ouro, segredo girando, rebites e brilho passando. */
export function CofreBack() {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="vk-back th-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`cf-plate${u}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a5414" />
          <stop offset=".3" stopColor="#f3d98b" />
          <stop offset=".5" stopColor="#c99a3a" />
          <stop offset=".75" stopColor="#f6e2a2" />
          <stop offset="1" stopColor="#6e4a10" />
        </linearGradient>
        <radialGradient id={`cf-door${u}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff3c0" />
          <stop offset=".45" stopColor="#d9ac48" />
          <stop offset="1" stopColor="#7a5414" />
        </radialGradient>
        <radialGradient id={`cf-dial${u}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#4a4a52" />
          <stop offset="1" stopColor="#16161a" />
        </radialGradient>
        <clipPath id={`cf-clip${u}`}>
          <rect width="100" height="140" rx="6" />
        </clipPath>
      </defs>
      <g clipPath={`url(#cf-clip${u})`}>
        <rect width="100" height="140" fill={`url(#cf-plate${u})`} />
        {/* placas com relevo */}
        <g fill="none" stroke="#7a5414" strokeOpacity=".55" strokeWidth=".8">
          <rect x="10" y="10" width="80" height="120" rx="4" />
          <rect x="13" y="13" width="74" height="114" rx="3" stroke="#fff3c0" strokeOpacity=".5" />
        </g>
        {Array.from({ length: 14 }, (_, i) => {
          const pts = [[14, 14 + i * 8.6], [86, 14 + i * 8.6]];
          return pts.map(([x, y], k) => <circle key={`${i}-${k}`} cx={x} cy={y} r="1.1" fill="#fff3c0" stroke="#7a5414" strokeWidth=".5" />);
        })}
        {/* porta */}
        <circle cx="50" cy="70" r="31" fill="#6e4a10" />
        <circle cx="50" cy="70" r="29" fill={`url(#cf-door${u})`} stroke="#7a5414" strokeWidth="1" />
        <circle cx="50" cy="70" r="24" fill="none" stroke="#7a5414" strokeOpacity=".6" strokeWidth=".8" />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x="48.6" y="42" width="2.8" height="5" rx="1" fill="#8a6418" transform={`rotate(${i * 45} 50 70)`} />
        ))}
        {/* manivela */}
        <g stroke="#7a5414" strokeWidth="2.6" strokeLinecap="round">
          <path d="M50 70 L50 52 M50 70 L65.6 79 M50 70 L34.4 79" />
        </g>
        <g fill="#fff3c0" stroke="#7a5414" strokeWidth=".6">
          <circle cx="50" cy="52" r="2.2" />
          <circle cx="65.6" cy="79" r="2.2" />
          <circle cx="34.4" cy="79" r="2.2" />
        </g>
        {/* segredo */}
        <g className="cf-dial" style={{ transformOrigin: '50px 70px' }}>
          <circle cx="50" cy="70" r="9" fill={`url(#cf-dial${u})`} stroke="#f3d98b" strokeWidth="1" />
          {Array.from({ length: 20 }, (_, i) => (
            <path key={i} d="M50 61.6 V63.4" stroke="#f3d98b" strokeWidth={i % 5 ? 0.4 : 0.8} transform={`rotate(${i * 18} 50 70)`} />
          ))}
          <circle cx="50" cy="70" r="2.4" fill="#f3d98b" />
        </g>
        <path d="M50 58.6 L48.6 56 H51.4Z" fill="#ff5a5a" />
        {/* moedas no rodapé */}
        <g fill="#f6e2a2" stroke="#7a5414" strokeWidth=".5">
          <ellipse cx="26" cy="118" rx="5" ry="1.8" />
          <ellipse cx="26" cy="116" rx="5" ry="1.8" />
          <ellipse cx="26" cy="114" rx="5" ry="1.8" />
          <ellipse cx="74" cy="118" rx="5" ry="1.8" />
          <ellipse cx="74" cy="116" rx="5" ry="1.8" />
        </g>
        <text x="50" y="27" textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontWeight="900" fontSize="7" letterSpacing="1.5" fill="#6e4a10">
          COFRE
        </text>
        <rect className="cf-shine" x="-40" y="-10" width="22" height="160" fill="#fff" opacity=".35" transform="skewX(-18)" />
      </g>
      {frame('#7a5414', 0.35)}
    </svg>
  );
}

/** Lendário · Galáxia: espiral girando devagar, núcleo pulsando, estrelas piscando e estrela cadente. */
export function GalaxiaBack() {
  const u = useId().replace(/:/g, '');
  const stars = Array.from({ length: 26 }, (_, i) => [(i * 37) % 96 + 2, (i * 53) % 136 + 2, i % 4 === 0 ? 0.9 : 0.45]);
  return (
    <svg className="vk-back th-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id={`gx-bg${u}`} cx="50%" cy="50%" r="75%">
          <stop offset="0" stopColor="#1c0b3a" />
          <stop offset="1" stopColor="#04020c" />
        </radialGradient>
        <radialGradient id={`gx-core${u}`}>
          <stop offset="0" stopColor="#fff" />
          <stop offset=".25" stopColor="#ffd6ff" />
          <stop offset=".6" stopColor="#b46cff" stopOpacity=".6" />
          <stop offset="1" stopColor="#5a1fbf" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`gx-arm${u}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff7ad9" stopOpacity="0" />
          <stop offset=".5" stopColor="#c08cff" stopOpacity=".85" />
          <stop offset="1" stopColor="#6ad8ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#gx-bg${u})`} />
      <ellipse cx="22" cy="28" rx="22" ry="12" fill="#ff5ad0" opacity=".12" />
      <ellipse cx="80" cy="112" rx="24" ry="14" fill="#4ad0ff" opacity=".12" />
      {stars.map(([x, y, r], i) => (
        <circle key={i} className="gx-star" cx={x} cy={y} r={r} fill="#fff" style={{ animationDelay: `${-(i % 7) * 0.5}s` }} />
      ))}
      <g className="gx-spin" style={{ transformOrigin: '50px 70px' }}>
        {[0, 120, 240].map((a) => (
          <g key={a} transform={`rotate(${a} 50 70)`}>
            <path d="M50 70 C62 62 74 66 76 78 C78 92 62 100 48 96" fill="none" stroke={`url(#gx-arm${u})`} strokeWidth="7" strokeLinecap="round" opacity=".55" />
            <path d="M50 70 C62 62 74 66 76 78 C78 92 62 100 48 96" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1" strokeLinecap="round" strokeDasharray="0.5 3.5" />
          </g>
        ))}
      </g>
      <circle className="gx-core" cx="50" cy="70" r="16" fill={`url(#gx-core${u})`} />
      <g className="gx-shoot">
        <path d="M70 18 L92 8" stroke="#fff" strokeWidth=".9" strokeLinecap="round" />
        <circle cx="70" cy="18" r="1" fill="#fff" />
      </g>
      {frame('#c9a8ff', 0.45)}
    </svg>
  );
}

/* ------------------------------------------------------------------ mesas ------------------------------------------------------------------ */

/** Lampadinhas em volta da borda da mesa (letreiro de cassino / pisca-pisca). */
function EdgeBulbs({ n = 14, cls }: { n?: number; cls: string }) {
  const out: { l: string; t: string }[] = [];
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n;
    out.push({ l: `${f * 100}%`, t: '3%' }, { l: `${f * 100}%`, t: '97%' });
  }
  for (let i = 0; i < Math.round(n / 2); i++) {
    const f = (i + 0.5) / Math.round(n / 2);
    out.push({ l: '2.2%', t: `${8 + f * 84}%` }, { l: '97.8%', t: `${8 + f * 84}%` });
  }
  return (
    <>
      {out.map((p, i) => (
        <i key={i} className={cls} style={{ left: p.l, top: p.t, animationDelay: `${(i % 3) * -0.4}s` }} />
      ))}
    </>
  );
}

const chipStack = (x: number, y: number, colors: string[], key: string) => (
  <g key={key} transform={`translate(${x} ${y})`}>
    {colors.map((c, i) => (
      <g key={i} transform={`translate(0 ${-i * 2.4})`}>
        <ellipse cx="0" cy="0" rx="7" ry="2.6" fill={c} stroke="#00000055" strokeWidth=".4" />
        <ellipse cx="0" cy="-.4" rx="7" ry="2.6" fill={c} />
        <ellipse cx="0" cy="-.4" rx="4.4" ry="1.6" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth=".5" strokeDasharray="1.2 1.2" />
      </g>
    ))}
  </g>
);

/** Lendário · Cassino Real: trilho dourado com letreiro de lâmpadas, fichas nos cantos e roleta girando. */
export function CassinoFx() {
  return (
    <div className="tbfx cassino201" aria-hidden>
      <i className="cs-rail" />
      <EdgeBulbs n={16} cls="cs-bulb" />
      <svg className="cs-corner l" viewBox="0 0 40 30">
        {chipStack(12, 24, ['#c8102e', '#c8102e', '#1a1a1a', '#c8102e'], 'a')}
        {chipStack(27, 26, ['#1f5fb8', '#f3c969', '#1f5fb8'], 'b')}
      </svg>
      <svg className="cs-corner r" viewBox="0 0 40 40">
        <g className="cs-wheel" style={{ transformOrigin: '20px 20px' }}>
          <circle cx="20" cy="20" r="17" fill="#5a2a10" stroke="#f3c969" strokeWidth="1.4" />
          {Array.from({ length: 18 }, (_, i) => (
            <path key={i} d="M20 20 L20 4.5 A15.5 15.5 0 0 1 25.3 5.4Z" fill={i === 0 ? '#1f8a4d' : i % 2 ? '#c8102e' : '#1a1a1a'} transform={`rotate(${i * 20} 20 20)`} />
          ))}
          <circle cx="20" cy="20" r="8" fill="#7a4a1a" stroke="#f3c969" strokeWidth=".8" />
          <path d="M20 13 V27 M13 20 H27" stroke="#f3c969" strokeWidth="1.2" strokeLinecap="round" />
        </g>
        <circle className="cs-ball" cx="20" cy="6.5" r="1.4" fill="#fff" style={{ transformOrigin: '20px 20px' }} />
      </svg>
      <span className="cs-sign">CASSINO REAL</span>
    </div>
  );
}

/** Lendário · Salão Real: anel de joias (já existia) + cantoneiras de ouro, coroa no topo e brilho no veludo. */
export function RealezaFx() {
  return (
    <div className="tbfx realeza201" aria-hidden>
      <i className="rz-sheen" />
      {['tl', 'tr', 'bl', 'br'].map((c) => (
        <svg key={c} className={`rz-corner ${c}`} viewBox="0 0 30 30">
          <path d="M2 28 V8 Q2 2 8 2 H28" fill="none" stroke="#f3c969" strokeWidth="2" />
          <path d="M6 28 V10 Q6 6 10 6 H28" fill="none" stroke="#f3c969" strokeOpacity=".5" strokeWidth="1" />
          <path d="M9 9 C12 4 18 6 16 11 C14 15 9 13 11 10" fill="none" stroke="#f3c969" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="8" cy="8" r="1.8" fill="#ff5a7a" stroke="#f3c969" strokeWidth=".6" />
        </svg>
      ))}
      <svg className="rz-crown" viewBox="0 0 60 30">
        <path d="M8 26 L5 8 L18 17 L30 3 L42 17 L55 8 L52 26Z" fill="#f3c969" stroke="#8a6418" strokeWidth="1.2" strokeLinejoin="round" />
        <rect x="8" y="24" width="44" height="4" rx="1" fill="#e0b24a" stroke="#8a6418" strokeWidth="1" />
        <circle cx="30" cy="16" r="3" fill="#ff5a7a" />
        <circle cx="18" cy="20" r="2" fill="#5aa0ff" />
        <circle cx="42" cy="20" r="2" fill="#5aa0ff" />
        <circle className="rz-gem" cx="30" cy="3" r="2" fill="#fff" />
      </svg>
    </div>
  );
}

/** Lendário · Clareira da Lua: lua cheia no canto, pinheiros em volta, vaga-lumes e névoa (que já existia). */
export function ClareiraFx() {
  return (
    <div className="tbfx clareira201" aria-hidden>
      <i className="cl-moon" />
      <i className="cl-halo" />
      <svg className="cl-trees top" viewBox="0 0 200 20" preserveAspectRatio="none">
        <path d="M0 0 H200 V6 L196 14 L192 6 L186 18 L180 6 L172 12 L166 4 L158 16 L150 6 L140 14 L132 4 L124 12 L114 6 L104 16 L96 4 L86 12 L76 6 L66 18 L58 6 L48 14 L40 4 L30 16 L20 6 L12 14 L6 6 L0 12Z" fill="#06100c" />
      </svg>
      <svg className="cl-trees bot" viewBox="0 0 200 26" preserveAspectRatio="none">
        <path d="M0 26 H200 V16 L194 4 L188 16 L182 8 L176 18 L168 2 L160 18 L152 10 L144 20 L136 6 L128 18 L120 10 L112 20 L104 4 L96 18 L88 8 L80 20 L72 6 L64 18 L56 10 L48 20 L40 2 L32 18 L24 8 L16 20 L8 6 L0 16Z" fill="#06100c" />
      </svg>
      <div className="tbfx fog">
        <i />
        <i />
      </div>
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} className="cl-fly" style={{ left: `${6 + ((i * 41) % 88)}%`, top: `${14 + ((i * 29) % 72)}%`, animationDelay: `${-i * 0.9}s, ${-i * 1.3}s` }} />
      ))}
    </div>
  );
}

/** Lendário · Mesa de Natal: festão de pinheiro com pisca-pisca nas bordas, laços nos cantos e neve. */
export function NatalFx() {
  const bulbs = ['#ff4a4a', '#ffd24a', '#4ad0ff', '#7cff7a'];
  const row = (cls: string) => (
    <div className={`nt-garland ${cls}`}>
      {Array.from({ length: 16 }, (_, i) => (
        <i key={i} className="nt-bulb" style={{ left: `${3 + i * 6.2}%`, background: bulbs[i % 4], color: bulbs[i % 4], animationDelay: `${-(i % 4) * 0.35}s` }} />
      ))}
    </div>
  );
  return (
    <div className="tbfx natal201" aria-hidden>
      {row('top')}
      {row('bot')}
      {['tl', 'tr', 'bl', 'br'].map((c) => (
        <svg key={c} className={`nt-bow ${c}`} viewBox="0 0 30 24">
          <path d="M15 12 C8 2 1 6 4 12 C1 18 8 22 15 12Z M15 12 C22 2 29 6 26 12 C29 18 22 22 15 12Z" fill="#c8102e" stroke="#7a0a1a" strokeWidth=".8" />
          <path d="M14 13 L10 23 M16 13 L20 23" stroke="#c8102e" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="15" cy="12" r="2.6" fill="#e0b24a" stroke="#7a0a1a" strokeWidth=".6" />
        </svg>
      ))}
      <div className="tbfx snowfx">
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 31) % 100}%`, animationDelay: `${-(i * 1.3) % 9}s`, animationDuration: `${7 + (i % 4)}s` }} />
        ))}
      </div>
    </div>
  );
}

/** Épico · Porão Secreto: veludo capitonê azul-noite, cantoneiras de latão e luz de lampião tremulando. */
export function PoraoFx() {
  return (
    <div className="tbfx porao201" aria-hidden>
      <i className="pr-lamp" />
      {['tl', 'tr', 'bl', 'br'].map((c) => (
        <svg key={c} className={`pr-corner ${c}`} viewBox="0 0 24 24">
          <path d="M1 23 V4 Q1 1 4 1 H23 V7 H9 Q7 7 7 9 V23Z" fill="#b8893a" stroke="#5e4214" strokeWidth=".8" />
          <circle cx="4.5" cy="4.5" r="1.4" fill="#f3d98b" stroke="#5e4214" strokeWidth=".4" />
          <circle cx="16" cy="4" r="1" fill="#f3d98b" />
          <circle cx="4" cy="16" r="1" fill="#f3d98b" />
        </svg>
      ))}
    </div>
  );
}
