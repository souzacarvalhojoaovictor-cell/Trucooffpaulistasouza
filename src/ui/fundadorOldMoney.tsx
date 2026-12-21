/**
 * Pedido 90 — Mesa e moldura do Fundador, conceito "quiet luxury / old money" (protótipo estático).
 * Mesmas técnicas da mesa da Primeira Dama: camadas, gradientes, texturas (feTurbulence), luz de um lado
 * e objetos com volume e sombra. Paleta: azul-marinho, creme, ouro fosco, nogueira, couro; lacre só no selo.
 * Escolha (só no desenvolvimento): localStorage "truco-offline:fund-conceito" = Q.
 */
import { useId } from 'react';

export function fundOldMoney(): boolean {
  try {
    return localStorage.getItem('truco-offline:fund-conceito') === 'Q';
  } catch {
    return false;
  }
}

const n = (k: number) => Array.from({ length: k }, (_, i) => i);
const uidOf = (s: string) => s.replace(/:/g, '');

/* ouro fosco/envelhecido: pouca diferença entre luz e sombra, sem branco */
function MatteGold({ id, angle = 'diag' }: { id: string; angle?: 'diag' | 'h' }) {
  const p = angle === 'h' ? { x1: '0', y1: '0', x2: '1', y2: '0' } : { x1: '0', y1: '0', x2: '1', y2: '1' };
  return (
    <linearGradient id={id} {...p}>
      <stop offset="0" stopColor="#dcc791" />
      <stop offset="0.35" stopColor="#bfa165" />
      <stop offset="0.7" stopColor="#937640" />
      <stop offset="1" stopColor="#6c5428" />
    </linearGradient>
  );
}

/* ------------------------------------------------------------------ objetos */
function Tumbler() {
  const u = uidOf(useId());
  const body = 'M14 18 L18 74 A22 7.5 0 0 0 62 74 L66 18 A26 9 0 0 1 14 18 Z';
  return (
    <svg className="om-obj om-glass" viewBox="0 0 92 96" aria-hidden>
      <defs>
        <filter id={`gb${u}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" /></filter>
        <filter id={`gs${u}`}><feGaussianBlur stdDeviation="0.7" /></filter>
        <linearGradient id={`gw${u}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
          <stop offset="0.12" stopColor="#c8d6f0" stopOpacity="0.1" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.86" stopColor="#c8d6f0" stopOpacity="0.12" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient id={`gl${u}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a3a0a" />
          <stop offset="0.3" stopColor="#c27420" />
          <stop offset="0.55" stopColor="#d9902e" />
          <stop offset="1" stopColor="#6a3008" />
        </linearGradient>
        <radialGradient id={`gt${u}`} cx="0.38" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#f3bd62" />
          <stop offset="0.6" stopColor="#c47a22" />
          <stop offset="1" stopColor="#8a4610" />
        </radialGradient>
        <clipPath id={`gc${u}`}><path d={body} /></clipPath>
      </defs>
      {/* sombra no feltro e a luz âmbar atravessando o cristal */}
      <ellipse cx="54" cy="84" rx="31" ry="9" fill="#000" opacity="0.55" filter={`url(#gb${u})`} />
      <ellipse cx="64" cy="82" rx="15" ry="5" fill="#ffae45" opacity="0.32" filter={`url(#gb${u})`} />
      {/* parede de trás */}
      <ellipse cx="40" cy="18" rx="26" ry="9" fill="#dfe8ff" opacity="0.06" />
      {/* uísque */}
      <path d="M16.5 46 L18 74 A22 7.5 0 0 0 62 74 L63.5 46 A23.5 8.2 0 0 1 16.5 46 Z" fill={`url(#gl${u})`} opacity="0.88" />
      <ellipse cx="40" cy="46" rx="23.5" ry="8.2" fill={`url(#gt${u})`} />
      <ellipse cx="40" cy="46" rx="23.5" ry="8.2" fill="none" stroke="#ffe0a8" strokeWidth="0.6" opacity="0.7" />
      {/* gelo */}
      <g opacity="0.85">
        <path d="M30 38 L44 35 L49 44 L36 48 Z" fill="#eef4ff" opacity="0.35" stroke="#fff" strokeWidth="0.6" strokeOpacity="0.7" />
        <path d="M30 38 L36 48 L36 51 L30 41 Z" fill="#cfe0ff" opacity="0.25" />
        <path d="M33 39 L42 37.5" stroke="#fff" strokeWidth="0.8" opacity="0.8" strokeLinecap="round" />
      </g>
      {/* corpo de cristal lapidado */}
      <path d={body} fill={`url(#gw${u})`} />
      <g clipPath={`url(#gc${u})`} stroke="#fff" fill="none">
        {n(11).map((i) => (
          <path key={'v' + i} d={`M${17 + i * 4.6} 22 L${19.5 + i * 4.1} 56`} strokeWidth="0.45" opacity={0.12 + (i % 3) * 0.06} />
        ))}
        {n(14).map((i) => (
          <path key={'d' + i} d={`M${6 + i * 5} 56 L${18 + i * 5} 76 M${18 + i * 5} 56 L${6 + i * 5} 76`} strokeWidth="0.5" opacity="0.28" />
        ))}
        <path d="M14 56 L66 56" strokeWidth="0.6" opacity="0.4" />
      </g>
      {/* fundo grosso */}
      <path d="M18 74 A22 7.5 0 0 0 62 74 L62 78 A22 7.5 0 0 1 18 78 Z" fill="#e8f0ff" opacity="0.16" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.5" />
      {/* borda */}
      <ellipse cx="40" cy="18" rx="26" ry="9" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.6" />
      <ellipse cx="40" cy="18.6" rx="24.4" ry="8" fill="none" stroke="#fff" strokeWidth="0.5" opacity="0.22" />
      {/* reflexos da luminária (vem da esquerda) */}
      <path d="M19.5 23 L22 70" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.5" filter={`url(#gs${u})`} />
      <path d="M24.5 24 L26 48" stroke="#fff" strokeWidth="0.9" strokeLinecap="round" opacity="0.4" />
      <path d="M20 13.5 C26 10.5 34 9.4 40 9.4" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.75" />
    </svg>
  );
}

function PocketWatch() {
  const u = uidOf(useId());
  /* corrente: pontos ao longo de uma curva de Bézier, elos alternando de frente e de lado */
  const P = [
    [40, 22],
    [22, 8],
    [6, 30],
    [14, 52],
  ];
  const at = (t: number) => {
    const m = 1 - t;
    const k = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t];
    return [0, 1].map((c) => k.reduce((s, w, i) => s + w * P[i][c], 0));
  };
  const links = n(17).map((i) => {
    const t = (i + 0.5) / 17;
    const [x, y] = at(t);
    const [x2, y2] = at(Math.min(1, t + 0.01));
    return { x, y, a: (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI, side: i % 2 === 1 };
  });
  return (
    <svg className="om-obj om-watch" viewBox="0 0 110 104" aria-hidden>
      <defs>
        <filter id={`wb${u}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6" /></filter>
        <radialGradient id={`wc${u}`} cx="0.32" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#e0cc96" />
          <stop offset="0.45" stopColor="#b89a5c" />
          <stop offset="0.85" stopColor="#7d6232" />
          <stop offset="1" stopColor="#58431f" />
        </radialGradient>
        <radialGradient id={`wd${u}`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#f7f0de" />
          <stop offset="0.7" stopColor="#ece1c3" />
          <stop offset="1" stopColor="#d6c59b" />
        </radialGradient>
        <linearGradient id={`wg${u}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <MatteGold id={`wm${u}`} />
      </defs>
      {/* sombras: caixa e corrente */}
      <circle cx="66" cy="66" r="31" fill="#000" opacity="0.55" filter={`url(#wb${u})`} />
      <path d={`M40 22 C22 8 6 30 14 52`} transform="translate(2.5 3.5)" stroke="#000" strokeWidth="2.6" fill="none" opacity="0.4" filter={`url(#wb${u})`} />
      {/* corrente */}
      {links.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.a})`}>
          {l.side ? (
            <rect x="-2.4" y="-0.55" width="4.8" height="1.1" rx="0.55" fill={`url(#wm${u})`} stroke="#4f3c1b" strokeWidth="0.25" />
          ) : (
            <ellipse rx="2.5" ry="1.45" fill="none" stroke={`url(#wm${u})`} strokeWidth="0.95" />
          )}
        </g>
      ))}
      {/* barra em T na ponta */}
      <g transform="translate(14 53) rotate(14)">
        <rect x="-6" y="-1.1" width="12" height="2.2" rx="1.1" fill={`url(#wm${u})`} stroke="#4f3c1b" strokeWidth="0.3" />
        <circle cx="-6" r="1.5" fill={`url(#wm${u})`} />
        <circle cx="6" r="1.5" fill={`url(#wm${u})`} />
      </g>
      <g transform="translate(60 60)">
        {/* coroa, pendente e argola */}
        <g transform="rotate(-38)">
          <ellipse cx="0" cy="-41" rx="7.6" ry="6.2" fill="none" stroke={`url(#wm${u})`} strokeWidth="2.2" />
          <rect x="-2.8" y="-34" width="5.6" height="5" fill={`url(#wm${u})`} />
          <rect x="-4.4" y="-38.5" width="8.8" height="5.6" rx="1.4" fill={`url(#wm${u})`} stroke="#58431f" strokeWidth="0.3" />
          {n(7).map((i) => (
            <path key={i} d={`M${-3.6 + i * 1.2} -38.2 V-33.2`} stroke="#58431f" strokeWidth="0.35" />
          ))}
        </g>
        {/* caixa */}
        <circle r="30" fill={`url(#wc${u})`} stroke="#4f3c1b" strokeWidth="0.6" />
        {/* guilhochê do aro */}
        <g stroke="#5b4520" strokeWidth="0.32" opacity="0.6" fill="none">
          {n(84).map((i) => (
            <path key={i} d="M0 -26.8 Q0.9 -28.1 0 -29.4" transform={`rotate(${i * (360 / 84)})`} />
          ))}
        </g>
        <circle r="26.4" fill="none" stroke="#4f3c1b" strokeWidth="0.8" />
        <circle r="25.8" fill="none" stroke="#e8d6a4" strokeWidth="0.35" opacity="0.55" />
        {/* mostrador de esmalte creme envelhecido */}
        <circle r="25.4" fill={`url(#wd${u})`} />
        <circle r="22.6" fill="none" stroke="#2b2a33" strokeWidth="0.25" />
        <circle r="21" fill="none" stroke="#2b2a33" strokeWidth="0.18" />
        {n(60).map((i) => (
          <path key={i} d={i % 5 ? 'M0 -21 V-22.6' : 'M0 -20.4 V-22.6'} stroke="#24232c" strokeWidth={i % 5 ? 0.25 : 0.6} transform={`rotate(${i * 6})`} />
        ))}
        {[
          ['XII', 0, -15.6],
          ['III', 16.2, 1.8],
          ['VI', 0, 19.2],
          ['IX', -16.2, 1.8],
        ].map(([t, x, y]) => (
          <text key={t} x={x} y={y} fontSize="5" fontFamily="Georgia, 'Times New Roman', serif" fill="#1f1e27" textAnchor="middle">
            {t}
          </text>
        ))}
        <text y="-7.4" fontSize="2.3" fontFamily="Georgia, serif" fill="#3a3640" textAnchor="middle" letterSpacing="0.3">
          CLUBE · MMXXVI
        </text>
        {/* pequenos segundos */}
        <circle cy="10.6" r="5" fill="#efe4c8" stroke="#2b2a33" strokeWidth="0.25" />
        {n(12).map((i) => (
          <path key={i} d="M0 6.2 V7" stroke="#2b2a33" strokeWidth="0.25" transform={`rotate(${i * 30} 0 10.6)`} />
        ))}
        <path d="M0 10.6 L2.6 7.6" stroke="#1d2f6b" strokeWidth="0.45" strokeLinecap="round" />
        {/* ponteiros de aço azulado (10:10) */}
        <g fill="#1d2f6b" stroke="#1d2f6b" strokeLinecap="round">
          <g transform="rotate(-58)">
            <path d="M0 2 L0 -9" strokeWidth="1.1" />
            <circle cy="-10.6" r="1.6" fill="none" strokeWidth="0.6" />
            <path d="M0 -12.2 L0 -14" strokeWidth="0.7" />
          </g>
          <g transform="rotate(58)">
            <path d="M0 3 L0 -14" strokeWidth="0.8" />
            <circle cy="-15.4" r="1.3" fill="none" strokeWidth="0.5" />
            <path d="M0 -16.8 L0 -20.5" strokeWidth="0.5" />
          </g>
          <circle r="1.5" />
        </g>
        <circle r="0.55" fill="#c9ab6a" />
        {/* cristal: reflexo largo e um fio de luz */}
        <path d="M-22 -8 A23 23 0 0 1 -6 -22.4 L-4 -18 A18 18 0 0 0 -17 -5.5 Z" fill={`url(#wg${u})`} opacity="0.55" />
        <circle r="25.2" fill="none" stroke="#fff" strokeWidth="0.4" opacity="0.25" />
      </g>
    </svg>
  );
}

function LedgerBook() {
  const u = uidOf(useId());
  return (
    <svg className="om-obj om-book" viewBox="0 0 136 116" aria-hidden>
      <defs>
        <filter id={`bb${u}`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.4" /></filter>
        {/* couro granulado iluminado pela esquerda */}
        <filter id={`lf${u}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n" />
          <feDiffuseLighting in="n" surfaceScale="1.4" lightingColor="#fff" result="l">
            <feDistantLight azimuth="225" elevation="58" />
          </feDiffuseLighting>
          <feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1="1.25" k2="0" k3="0" k4="0" result="m" />
          <feComposite in="m" in2="SourceAlpha" operator="in" />
        </filter>
        <linearGradient id={`bl${u}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6a3c20" />
          <stop offset="0.55" stopColor="#4a2814" />
          <stop offset="1" stopColor="#2c170b" />
        </linearGradient>
        <pattern id={`bp${u}`} width="1.4" height="1.4" patternUnits="userSpaceOnUse">
          <rect width="1.4" height="1.4" fill="#e9dcb9" />
          <rect width="1.4" height="0.45" fill="#bfae84" />
        </pattern>
        <pattern id={`bq${u}`} width="1.4" height="1.4" patternUnits="userSpaceOnUse">
          <rect width="1.4" height="1.4" fill="#e3d4ae" />
          <rect width="0.45" height="1.4" fill="#b8a679" />
        </pattern>
        <radialGradient id={`sw${u}`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#c42a3e" />
          <stop offset="0.55" stopColor="#8e1022" />
          <stop offset="1" stopColor="#4e0612" />
        </radialGradient>
        <radialGradient id={`si${u}`} cx="0.62" cy="0.68" r="0.75">
          <stop offset="0" stopColor="#a81a2e" />
          <stop offset="1" stopColor="#5a0814" />
        </radialGradient>
        <MatteGold id={`bm${u}`} />
      </defs>
      <g transform="rotate(-7 68 58)">
        <rect x="14" y="16" width="104" height="82" rx="4" fill="#000" opacity="0.6" filter={`url(#bb${u})`} />
        {/* contracapa e bloco de páginas (espessura para baixo/direita) */}
        <rect x="12" y="12" width="102" height="80" rx="3" fill="#2a150a" />
        <path d="M108 8 L111 11 L111 90 L14 90 L11 87 L108 87 Z" fill={`url(#bq${u})`} />
        <path d="M11 87 L108 87 L111 90 L14 90 Z" fill={`url(#bp${u})`} />
        <path d="M108 87 L111 90" stroke="#9a8760" strokeWidth="0.4" />
        {/* fita marcadora creme saindo de baixo */}
        <path d="M80 88 L80 104 L83 101 L86 104 L86 88 Z" fill="#e8dcbd" stroke="#b5a47c" strokeWidth="0.3" />
        <path d="M81.2 89 L81.2 101" stroke="#fff" strokeWidth="0.5" opacity="0.6" />
        {/* capa de couro */}
        <rect x="6" y="6" width="102" height="81" rx="3" fill={`url(#bl${u})`} filter={`url(#lf${u})`} />
        <rect x="6" y="6" width="102" height="81" rx="3" fill="none" stroke="#1c0d05" strokeWidth="0.8" />
        {/* lombada com nervuras */}
        <rect x="6" y="6" width="15" height="81" rx="3" fill="#1e0e06" opacity="0.42" />
        {[20, 36, 52, 68].map((y) => (
          <g key={y}>
            <rect x="6.5" y={y} width="14.5" height="2.6" rx="1.2" fill="#2a150a" />
            <path d={`M7 ${y + 0.4} H20.6`} stroke="#c9905f" strokeWidth="0.45" opacity="0.6" />
            <path d={`M7 ${y + 2.6} H20.6`} stroke="#000" strokeWidth="0.5" opacity="0.5" />
          </g>
        ))}
        <path d="M21 7 V86" stroke="#1a0b04" strokeWidth="0.9" />
        <path d="M22 7 V86" stroke="#a8724a" strokeWidth="0.4" opacity="0.5" />
        {/* gravação a seco (tom sobre tom) + um filete de ouro fosco */}
        <rect x="28.6" y="13.6" width="72" height="66" rx="1.5" fill="none" stroke="#a46d44" strokeWidth="0.55" opacity="0.45" />
        <rect x="28" y="13" width="72" height="66" rx="1.5" fill="none" stroke="#1a0a03" strokeWidth="0.9" opacity="0.7" />
        <rect x="31" y="16" width="66" height="60" rx="1" fill="none" stroke={`url(#bm${u})`} strokeWidth="0.55" opacity="0.75" />
        {[
          [31, 16],
          [97, 16],
          [31, 76],
          [97, 76],
        ].map(([x, y], i) => (
          <path key={i} d={`M${x - 2.4} ${y} L${x} ${y - 2.4} L${x + 2.4} ${y} L${x} ${y + 2.4} Z`} fill={`url(#bm${u})`} opacity="0.8" />
        ))}
        <text x="64" y="30" fontSize="5.2" fontFamily="Georgia, 'Times New Roman', serif" fill={`url(#bm${u})`} textAnchor="middle" letterSpacing="1.4" opacity="0.85">
          ATAS DO CLUBE
        </text>
        <path d="M50 33.5 H78" stroke={`url(#bm${u})`} strokeWidth="0.4" opacity="0.7" />
        {/* lacre: fitas creme por baixo e a cera com o F em relevo */}
        <path d="M60 56 L52 80 L56 78 L57 82 Z" fill="#e4d7b4" stroke="#a89670" strokeWidth="0.3" />
        <path d="M66 56 L76 79 L72 78 L72 82 Z" fill="#d9cba6" stroke="#a89670" strokeWidth="0.3" />
        <g transform="translate(64 55)">
          <ellipse cx="2" cy="3" rx="15" ry="13.5" fill="#000" opacity="0.45" filter={`url(#bb${u})`} />
          <path d="M0 -14 C5 -15 9 -12 12.5 -9.5 C15.5 -6 15 -1 14.6 2.5 C15 7 12 11 8 13 C4 15 -2 15.2 -6 13.4 C-10.5 11.5 -14 8 -14.6 3 C-15.2 -1.5 -14 -6 -11 -9.6 C-8 -12.6 -4.4 -13.6 0 -14 Z" fill={`url(#sw${u})`} />
          <circle r="9.6" fill={`url(#si${u})`} />
          <circle r="9.6" fill="none" stroke="#3a030c" strokeWidth="0.9" />
          <circle r="10.4" fill="none" stroke="#e05468" strokeWidth="0.45" opacity="0.45" />
          <text x="0.5" y="4.2" fontSize="12" fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic" fill="#3e040e" textAnchor="middle">
            F
          </text>
          <text x="0" y="3.6" fontSize="12" fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic" fill="#c3384c" textAnchor="middle" opacity="0.55">
            F
          </text>
          <path d="M-9 -9 C-6 -12 -1 -12.6 3 -11.6" stroke="#ff9aa8" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.5" />
        </g>
        {/* brilho do couro (luz da esquerda) */}
        <path d="M9 9 H70" stroke="#d9a272" strokeWidth="0.7" opacity="0.35" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function SignetRing() {
  const u = uidOf(useId());
  return (
    <svg className="om-obj om-ring" viewBox="0 0 60 50" aria-hidden>
      <defs>
        <filter id={`rb${u}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" /></filter>
        <MatteGold id={`rm${u}`} />
        <linearGradient id={`ri${u}`} x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#dcc791" />
          <stop offset="0.5" stopColor="#a1844c" />
          <stop offset="1" stopColor="#5c4622" />
        </linearGradient>
        <radialGradient id={`rf${u}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#d8c38c" />
          <stop offset="1" stopColor="#8a6e3a" />
        </radialGradient>
      </defs>
      <ellipse cx="31" cy="31" rx="21" ry="11" fill="#000" opacity="0.55" filter={`url(#rb${u})`} />
      {/* aro visto de cima, inclinado: parte de dentro mais escura */}
      <ellipse cx="26" cy="26" rx="17" ry="10.5" fill={`url(#rm${u})`} stroke="#4f3c1b" strokeWidth="0.4" />
      <ellipse cx="26.6" cy="26.4" rx="12.4" ry="7" fill={`url(#ri${u})`} />
      <ellipse cx="27" cy="27" rx="11.4" ry="6.2" fill="#0d1734" />
      <ellipse cx="27" cy="27" rx="11.4" ry="6.2" fill="none" stroke="#000" strokeWidth="0.6" opacity="0.5" />
      {/* chaton com o F gravado em baixo-relevo */}
      <g transform="translate(40 20) rotate(-18)">
        <ellipse rx="9.6" ry="8" fill="#5c4622" />
        <ellipse cy="-0.8" rx="9.2" ry="7.6" fill={`url(#rf${u})`} stroke="#4f3c1b" strokeWidth="0.4" />
        <ellipse cy="-0.8" rx="7.4" ry="6" fill="none" stroke="#6c5428" strokeWidth="0.5" />
        <text x="0.4" y="2.6" fontSize="9" fontFamily="Georgia, serif" fontStyle="italic" fill="#e3d3a4" textAnchor="middle" opacity="0.6">
          F
        </text>
        <text y="2.2" fontSize="9" fontFamily="Georgia, serif" fontStyle="italic" fill="#5a431c" textAnchor="middle">
          F
        </text>
      </g>
      <path d="M12 21 C15 17 21 15.6 26 15.6" stroke="#efe0b4" strokeWidth="0.9" fill="none" opacity="0.55" strokeLinecap="round" />
    </svg>
  );
}

function FountainPen() {
  const u = uidOf(useId());
  return (
    <svg className="om-obj om-pen" viewBox="0 0 40 176" aria-hidden>
      <defs>
        <filter id={`pb${u}`} x="-80%" y="-20%" width="260%" height="140%"><feGaussianBlur stdDeviation="2.2" /></filter>
        <linearGradient id={`pr${u}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#04060d" />
          <stop offset="0.22" stopColor="#27325a" />
          <stop offset="0.33" stopColor="#6c7aa6" />
          <stop offset="0.42" stopColor="#1f2950" />
          <stop offset="0.8" stopColor="#0a1026" />
          <stop offset="1" stopColor="#02040a" />
        </linearGradient>
        <linearGradient id={`pk${u}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#020204" />
          <stop offset="0.3" stopColor="#3a3a44" />
          <stop offset="0.45" stopColor="#101014" />
          <stop offset="1" stopColor="#020204" />
        </linearGradient>
        <MatteGold id={`pg${u}`} angle="h" />
      </defs>
      <rect x="18" y="12" width="15" height="160" rx="7" fill="#000" opacity="0.55" filter={`url(#pb${u})`} />
      <g transform="translate(-2 0)">
        {/* pena (ouro fosco) */}
        <path d="M14.6 149 L25.4 149 C25.4 156 23 162 20.4 168.5 L20 170 L19.6 168.5 C17 162 14.6 156 14.6 149 Z" fill={`url(#pg${u})`} stroke="#5c4622" strokeWidth="0.35" />
        <path d="M20 157 V169" stroke="#3b2c12" strokeWidth="0.45" />
        <circle cx="20" cy="156.4" r="0.9" fill="#3b2c12" />
        <path d="M16.4 151.5 C18 153 22 153 23.6 151.5 M17 154 C18 155 22 155 23 154" stroke="#6c5428" strokeWidth="0.3" fill="none" />
        {/* seção */}
        <rect x="14.6" y="131" width="10.8" height="19" rx="2.4" fill={`url(#pk${u})`} />
        <rect x="13.6" y="128.4" width="12.8" height="3" fill={`url(#pg${u})`} />
        {/* corpo de laca azul-marinho */}
        <rect x="13" y="66" width="14" height="63" rx="2.5" fill={`url(#pr${u})`} />
        {/* tampa encaixada no fim */}
        <rect x="12.4" y="8" width="15.2" height="64" rx="6.5" fill={`url(#pr${u})`} />
        <rect x="12.4" y="60" width="15.2" height="5" fill={`url(#pg${u})`} />
        <rect x="12.4" y="56.6" width="15.2" height="1.1" fill={`url(#pg${u})`} />
        <path d="M12.6 62.5 H27.4" stroke="#6c5428" strokeWidth="0.25" />
        <ellipse cx="20" cy="9.4" rx="5.4" ry="2.6" fill={`url(#pg${u})`} />
        {/* clipe */}
        <path d="M24.6 12 C27.5 12 28.4 14 28.4 16 L28.4 50 C28.4 52.6 27.6 54.4 26 54.4 C24.6 54.4 24.2 53 24.2 51 L24.2 14" fill={`url(#pg${u})`} stroke="#4f3c1b" strokeWidth="0.35" />
        <path d="M25.4 16 V49" stroke="#e8d7a6" strokeWidth="0.4" opacity="0.55" />
      </g>
    </svg>
  );
}

/* monograma do clube bordado tom sobre tom: entrelaçado C + F numa coroa de louros */
function Monogram() {
  const u = uidOf(useId());
  const leaf = (side: 1 | -1, i: number) => {
    const a = (-150 + i * 22) * (Math.PI / 180);
    const x = side * Math.cos(a) * 46;
    const y = Math.sin(a) * 38 * -1 + 4;
    const r = side * (-60 + i * 22);
    return <ellipse key={`${side}${i}`} cx={x} cy={y} rx="7" ry="2.6" strokeWidth="0.5" transform={`rotate(${r} ${x} ${y})`} />;
  };
  const art = (
    <>
      <g strokeLinecap="round">
        <path fill="none" d="M-40 34 C-52 10 -50 -18 -30 -36 M40 34 C52 10 50 -18 30 -36" strokeWidth="1.2" />
        {n(7).map((i) => leaf(-1, i))}
        {n(7).map((i) => leaf(1, i))}
        <path fill="none" d="M-40 34 C-20 40 20 40 40 34" strokeWidth="0.9" strokeDasharray="1.6 1.2" />
      </g>
      <text x="-6" y="12" fontSize="44" fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic" textAnchor="middle">
        C
      </text>
      <text x="8" y="16" fontSize="40" fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic" textAnchor="middle">
        F
      </text>
    </>
  );
  return (
    <svg className="om-mono" viewBox="-60 -50 120 100" aria-hidden>
      <defs>
        <filter id={`mf${u}`}><feGaussianBlur stdDeviation="0.35" /></filter>
      </defs>
      {/* relevo: sombra embaixo/direita, luz em cima/esquerda, linha do bordado */}
      <g fill="#050a1c" stroke="#050a1c" opacity="0.55" transform="translate(0.8 1)" filter={`url(#mf${u})`}>
        {art}
      </g>
      <g fill="#6d83c4" stroke="#6d83c4" opacity="0.16" transform="translate(-0.6 -0.7)">
        {art}
      </g>
      <g fill="#1d2c63" stroke="#2a3b7a" opacity="0.9">
        {art}
      </g>
      <g fill="none" stroke="#5a70b4" strokeWidth="0.35" strokeDasharray="0.9 0.7" opacity="0.4">
        {art}
      </g>
    </svg>
  );
}

export function TableOldMoney() {
  const u = uidOf(useId());
  return (
    <div className="tbfx om" aria-hidden>
      <svg className="om-defs" width="0" height="0" aria-hidden>
        <defs>
          <filter id={`wh${u}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.32" numOctaves="4" seed="11" />
            <feColorMatrix type="matrix" values="0.62 0 0 0 0.02  0.36 0 0 0 0.01  0.2 0 0 0 0.005  0 0 0 0 1" />
          </filter>
          <filter id={`wv${u}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.32 0.006" numOctaves="4" seed="5" />
            <feColorMatrix type="matrix" values="0.62 0 0 0 0.02  0.36 0 0 0 0.01  0.2 0 0 0 0.005  0 0 0 0 1" />
          </filter>
          <filter id={`fb${u}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="3" />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0" intercept="0.5" />
            </feComponentTransfer>
          </filter>
          {/* espinha de peixe: colunas de diagonais alternadas */}
          <pattern id={`hb${u}`} width="10" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 5 L5 0 M0 10 L5 5 M0 0 L5 -5" stroke="#9fb2ea" strokeWidth="0.6" />
            <path d="M5 0 L10 5 M5 -5 L10 0 M5 5 L10 10" stroke="#9fb2ea" strokeWidth="0.6" />
            <path d="M0.6 5 L5.6 0 M5.6 0 L10.6 5" stroke="#000" strokeWidth="0.5" opacity="0.8" />
          </pattern>
        </defs>
      </svg>
      {/* feltro: base, trama e fibra */}
      <i className="om-felt" />
      <svg className="om-weave" width="100%" height="100%">
        <rect width="100%" height="100%" fill={`url(#hb${u})`} />
      </svg>
      <svg className="om-fibre" width="100%" height="100%">
        <rect width="100%" height="100%" filter={`url(#fb${u})`} />
      </svg>
      <Monogram />
      {/* luz quente da luminária (esquerda, em cima) e penumbra do outro lado */}
      <i className="om-light" />
      <i className="om-shade" />
      {/* borda de nogueira em quatro réguas com meia-esquadria e filete de latão escovado */}
      {(['t', 'b', 'l', 'r'] as const).map((s) => (
        <i key={s} className={`om-wood ${s}`}>
          <svg width="100%" height="100%">
            <rect width="100%" height="100%" filter={`url(#${s === 't' || s === 'b' ? 'wh' : 'wv'}${u})`} />
          </svg>
        </i>
      ))}
      <i className="om-rail-shadow" />
      <i className="om-brass" />
      {/* objetos, sempre nas bordas e cantos */}
      <Tumbler />
      <PocketWatch />
      <LedgerBook />
      <SignetRing />
      <FountainPen />
    </div>
  );
}

/* ------------------------------------------------------------------ moldura */
export function FrameOldMoney() {
  const u = uidOf(useId());
  /* guilhochê: roseta de pequenos círculos sobrepostos dentro de cada aro */
  const guil = (r: number, k: number, rr: number) =>
    n(k).map((i) => {
      const a = (i / k) * Math.PI * 2;
      return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={rr} />;
    });
  return (
    <svg className="om-frame" viewBox="-60 -60 120 120" aria-hidden>
      <defs>
        <radialGradient id={`fg${u}`} cx="0.3" cy="0.25" r="0.95">
          <stop offset="0" stopColor="#dcc791" />
          <stop offset="0.45" stopColor="#b79a5f" />
          <stop offset="0.8" stopColor="#866b38" />
          <stop offset="1" stopColor="#5f4a22" />
        </radialGradient>
        <linearGradient id={`fe${u}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2c3f86" />
          <stop offset="0.45" stopColor="#15225a" />
          <stop offset="1" stopColor="#0a1238" />
        </linearGradient>
        <linearGradient id={`fh${u}`} x1="0" y1="0" x2="0.8" y2="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`co${u}`}><path d="M0 -54.6 A54.6 54.6 0 1 1 -0.01 -54.6 Z M0 -50.2 A50.2 50.2 0 1 0 0.01 -50.2 Z" clipRule="evenodd" /></clipPath>
        <clipPath id={`ci${u}`}><path d="M0 -46.6 A46.6 46.6 0 1 1 -0.01 -46.6 Z M0 -43.8 A43.8 43.8 0 1 0 0.01 -43.8 Z" clipRule="evenodd" /></clipPath>
      </defs>
      <g className="om-frame-rings">
        {/* aro externo de ouro fosco com guilhochê e bisel */}
        <circle r="52.4" fill="none" stroke={`url(#fg${u})`} strokeWidth="4.4" />
        <g clipPath={`url(#co${u})`} fill="none" stroke="#4f3c1b" strokeWidth="0.22" opacity="0.7">
          {guil(52.4, 96, 2.6)}
        </g>
        <circle r="54.6" fill="none" stroke="#3f2f14" strokeWidth="0.6" />
        <circle r="54" fill="none" stroke="#ead9a8" strokeWidth="0.35" opacity="0.6" />
        <circle r="50.2" fill="none" stroke="#3f2f14" strokeWidth="0.5" />
        {/* anel de esmalte azul-marinho */}
        <circle r="48.4" fill="none" stroke={`url(#fe${u})`} strokeWidth="3.6" />
        <circle r="48.4" fill="none" stroke={`url(#fh${u})`} strokeWidth="3.6" opacity="0.55" />
        {n(4).map((i) => (
          <path key={i} d="M0 -50 L1 -48.4 L0 -46.8 L-1 -48.4 Z" fill="#c8ad72" transform={`rotate(${45 + i * 90})`} />
        ))}
        {/* aro interno de ouro fosco, guilhochê mais fino */}
        <circle r="45.2" fill="none" stroke={`url(#fg${u})`} strokeWidth="2.8" />
        <g clipPath={`url(#ci${u})`} fill="none" stroke="#4f3c1b" strokeWidth="0.18" opacity="0.65">
          {guil(45.2, 120, 1.7)}
        </g>
        <circle r="46.6" fill="none" stroke="#3f2f14" strokeWidth="0.45" />
        <circle r="43.8" fill="none" stroke="#2a1f0c" strokeWidth="0.7" />
      </g>
      {/* brasão pequeno no topo */}
      <g transform="translate(0 -48.4)">
        <path d="M-6.8 -6.6 H6.8 V0.6 C6.8 5 3.6 7.4 0 9 C-3.6 7.4 -6.8 5 -6.8 0.6 Z" fill="#000" opacity="0.45" transform="translate(0.8 1.2)" />
        <path d="M-6.8 -6.6 H6.8 V0.6 C6.8 5 3.6 7.4 0 9 C-3.6 7.4 -6.8 5 -6.8 0.6 Z" fill={`url(#fg${u})`} stroke="#3f2f14" strokeWidth="0.45" />
        <path d="M-5.2 -5 H5.2 V0.4 C5.2 3.8 2.8 5.7 0 7 C-2.8 5.7 -5.2 3.8 -5.2 0.4 Z" fill={`url(#fe${u})`} />
        <text y="2.6" fontSize="7.2" fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic" fill="#cdb57d" textAnchor="middle">
          F
        </text>
        <path d="M-5.2 -5 H5.2 L-1 2 Z" fill="#fff" opacity="0.12" />
        {/* coroinha */}
        <path d="M-4.4 -6.6 L-5 -9.8 L-2.4 -8.2 L0 -10.6 L2.4 -8.2 L5 -9.8 L4.4 -6.6 Z" fill={`url(#fg${u})`} stroke="#3f2f14" strokeWidth="0.35" />
        {[-5, 0, 5].map((x) => (
          <circle key={x} cx={x} cy={x ? -10.2 : -11} r="0.75" fill="#d8c38c" stroke="#3f2f14" strokeWidth="0.2" />
        ))}
      </g>
    </svg>
  );
}
