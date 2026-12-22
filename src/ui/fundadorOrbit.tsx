/**
 * Pedido 98 — moldura do Fundador "Órbita da constelação" (opção 3B escolhida), combinando com a mesa "Noite da
 * Fundação": faixa de céu de meia-noite em volta do avatar, as estrelas do selo ligadas em zigue-zague por linhas de
 * ouro e a estrela de lacre com coroinha no alto. Animação (fundador.css, bloco "pedido 98"): ciclo de 12 s — as
 * estrelas acendem uma a uma, o traço dá a volta, o anel brilha ao fechar, fica aceso, esmaece e recomeça.
 */
import { useId } from 'react';


const pol = (a: number, r: number): [number, number] => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r];


const STEP = 0.4; // s entre uma estrela e a próxima

function Defs({ u }: { u: string }) {
  return (
    <>
      <linearGradient id={`g${u}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff0bd" />
        <stop offset="0.45" stopColor="#d9b45e" />
        <stop offset="1" stopColor="#7a5a1e" />
      </linearGradient>
      <radialGradient id={`wax${u}`}>
        <stop offset="0" stopColor="#ffe0e5" />
        <stop offset="0.3" stopColor="#ff4a62" />
        <stop offset="0.65" stopColor="#e0314d" stopOpacity="0.75" />
        <stop offset="1" stopColor="#a3122c" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`st${u}`}>
        <stop offset="0" stopColor="#fffbe8" />
        <stop offset="0.35" stopColor="#f0d98c" stopOpacity="0.85" />
        <stop offset="1" stopColor="#d1aa55" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`pearl${u}`} cx="38%" cy="32%" r="75%">
        <stop offset="0" stopColor="#fffaf0" />
        <stop offset="0.5" stopColor="#e4e2f2" />
        <stop offset="1" stopColor="#9aa6c8" />
      </radialGradient>
      <filter id={`bl${u}`} x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="1.2" />
      </filter>
    </>
  );
}

/** estrela de lacre no alto, com uma coroinha de ouro por cima */
function WaxStar({ u, y, big }: { u: string; y: number; big?: boolean }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <g className="fo-wax">
      <circle r={big ? 9 : 7.5} fill={`url(#wax${u})`} />
      <path d="M0 -8.5 L0.7 -0.7 L8.5 0 L0.7 0.7 L0 8.5 L-0.7 0.7 L-8.5 0 L-0.7 -0.7 Z" fill="#ffd0d8" opacity="0.9" />
      <circle r="1.8" fill="#fff0f2" />
      <path d="M-4.6 -7.2 L-5.2 -11.4 L-2.4 -9.4 L0 -12.6 L2.4 -9.4 L5.2 -11.4 L4.6 -7.2 Z" fill={`url(#g${u})`} stroke="#5a3a0c" strokeWidth="0.4" />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ 3B */
export function FundadorOrbit() {
  const u = useId().replace(/:/g, '');
  const R = 53;
  // sete estrelas do selo em volta (a de lacre no alto), ligadas por arcos de ouro
  const pts = [0, 52, 103, 154, 206, 257, 308];
  const dust = Array.from({ length: 46 }, (_, i) => ({ a: (i * 137.5) % 360, r: R - 4.6 + ((i * 7) % 10) * 0.95, s: 0.25 + ((i * 3) % 5) * 0.1, d: (i * 0.37) % 4 }));
  // raios alternados: a linha faz zigue-zague dentro da faixa, como uma constelação de verdade
  const rad = (i: number) => (i === 0 ? R : i % 2 ? R + 3.6 : R - 3.4);
  const P = (i: number) => pol(pts[i % pts.length], rad(i % pts.length));
  const seg = (i: number, t = 1) => {
    const [x1, y1] = P(i);
    const [x2, y2] = P(i + 1);
    return `M${x1} ${y1} L${x1 + (x2 - x1) * t} ${y1 + (y2 - y1) * t}`;
  };
  return (
    <svg className="fund-orbit" viewBox="-60 -60 120 120" aria-hidden>
      <defs>
        <Defs u={u} />
        <radialGradient id={`sky${u}`} cx="0" cy="0" r="60" gradientUnits="userSpaceOnUse">
          <stop offset="0.76" stopColor="#1d2a5c" />
          <stop offset="0.88" stopColor="#111a3d" />
          <stop offset="1" stopColor="#05070f" />
        </radialGradient>
        <linearGradient id={`neb${u}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a1838" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#34399a" stopOpacity="0" />
          <stop offset="1" stopColor="#1a4a80" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      {/* sombra (desenhada, não filtro) para descolar do fundo */}
      <circle r={R + 7.4} fill="none" stroke="#000" strokeWidth="3.4" opacity="0.35" />
      {/* faixa de céu */}
      <circle r={R} fill="none" stroke={`url(#sky${u})`} strokeWidth="12" />
      <circle r={R} fill="none" stroke={`url(#neb${u})`} strokeWidth="12" />
      {dust.map((d, i) => {
        const [x, y] = pol(d.a, d.r);
        // só 1 em 4 pisca (no máx. 12 animadas); o resto é parado
        return <circle key={i} className={i % 4 === 0 ? 'fo-dust' : undefined} cx={x} cy={y} r={d.s} fill="#e8ecff" opacity={i % 4 === 0 ? undefined : 0.7} style={i % 4 === 0 ? { animationDelay: `-${d.d}s` } : undefined} />;
      })}
      {/* aros de ouro finos (dentro e fora) */}
      <circle r={R + 6.2} fill="none" stroke={`url(#g${u})`} strokeWidth="1.3" />
      <circle r={R + 7.6} fill="none" stroke="#7a5a1e" strokeWidth="0.4" />
      <circle r={R - 6.2} fill="none" stroke={`url(#g${u})`} strokeWidth="1.3" />
      {/* graduação discreta no aro de fora (como um astrolábio) */}
      <circle r={R + 6.2} fill="none" stroke="#3a2406" strokeWidth="1.3" strokeDasharray="0.35 3.1" opacity="0.7" />
      {/* brilho do anel quando a volta fecha */}
      <g className="fo-halo" fill="none" stroke="#f0d98c" strokeLinecap="round" style={{ animationDelay: `${pts.length * STEP}s` }}>
        {pts.map((a, i) => (
          <g key={a}>
            <path d={seg(i)} strokeWidth="4.2" opacity="0.25" />
            <path d={seg(i)} strokeWidth="2.2" opacity="0.45" />
          </g>
        ))}
      </g>
      {/* linhas do selo, uma depois da outra, dando a volta */}
      <g fill="none" stroke="#f0d98c" strokeWidth="0.8" strokeLinecap="round">
        {pts.map((a, i) => (
          <g key={a} transform={`translate(${P(i)[0]} ${P(i)[1]}) rotate(${(Math.atan2(P(i + 1)[1] - P(i)[1], P(i + 1)[0] - P(i)[0]) * 180) / Math.PI})`}>
            <line className="fo-seg" x1="0" y1="0" x2={Math.hypot(P(i + 1)[0] - P(i)[0], P(i + 1)[1] - P(i)[1])} y2="0" style={{ animationDelay: `${i * STEP}s` }} />
          </g>
        ))}
      </g>
      {/* estrelas acendendo quando o traço chega */}
      {pts.map((a, i) => {
        if (i === 0) return null;
        const [x, y] = P(i);
        return (
          <g key={a} transform={`translate(${x} ${y})`}>
            <g className="fo-node" style={{ animationDelay: `${i * STEP}s` }}>
              <circle r="5.2" fill={`url(#st${u})`} />
              <circle r="1.25" fill="#fffbea" />
              {i % 3 === 1 && <path d="M0 -6 L0.4 -0.4 L6 0 L0.4 0.4 L0 6 L-0.4 0.4 L-6 0 L-0.4 -0.4 Z" fill="#fff6d6" opacity="0.85" />}
            </g>
          </g>
        );
      })}
      <WaxStar u={u} y={-R} big />
    </svg>
  );
}
