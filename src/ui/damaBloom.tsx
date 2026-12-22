/**
 * Pedido 104: abertura da Primeira Dama — "Rosa que floresce".
 * Uma vez por partida (antes da 1ª distribuição): pétalas caem, rodopiam e se juntam no centro; forma-se uma rosa
 * grande de ouro rosé que abre camada por camada; aberta, aparece "Primeira Dama"; depois a rosa se desfaz em pétalas
 * que ficam como fundo suave da mesa. Só transform/opacity (keyframes fixos, sem var() dentro deles), sem blur.
 * Sem `lead` (mãos seguintes, efeitos reduzidos): só o estado final — pétalas soltas, bem suaves.
 */
import { useId, type CSSProperties } from 'react';

/** duração da abertura (ms, depois do atraso inicial) */
export const DAMA_INTRO_MS = 6400;

const f1 = (n: number) => Math.round(n * 100) / 100;
const rnd = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** pétalas que caem (posições em % da mesa; o grupo inteiro desce, gira em volta do centro e encolhe até ele) */
const FALL = Array.from({ length: 27 }, (_, i) => ({
  g: i % 3,
  x: 6 + rnd(i, 1) * 88,
  y: 4 + rnd(i, 2) * 70,
  r: Math.round(rnd(i, 3) * 360),
  s: 0.8 + rnd(i, 4) * 0.7,
  spin: i % 2 ? 'a' : 'b',
}));

/** pétalas do fundo final (a rosa se desfaz nelas) */
const REST = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2 + rnd(i, 5) * 0.5;
  const d = 22 + rnd(i, 6) * 26;
  return { g: i % 3, x: 50 + Math.cos(a) * d, y: 50 + Math.sin(a) * d * 1.05, r: Math.round(rnd(i, 7) * 360), s: 0.7 + rnd(i, 8) * 0.6 };
});

/** anéis da rosa (de dentro para fora): raio, nº de pétalas, giro */
const RINGS: [number, number, number][] = [
  [15, 4, 20],
  [25, 5, 0],
  [36, 6, 30],
  [48, 7, 8],
  [60, 8, 26],
];
/** pétala de rosa: base estreita no miolo, borda larga com leve bico no meio (a ponta "virada") */
const petal = (r: number) => {
  const w = r * 0.58;
  const b = r * 0.18;
  return `M0 ${f1(-b)} C${f1(w * 0.9)} ${f1(-r * 0.3)} ${f1(w * 1.05)} ${f1(-r * 0.92)} ${f1(w * 0.35)} ${f1(-r * 1.04)} Q0 ${f1(-r * 0.96)} ${f1(-w * 0.35)} ${f1(-r * 1.04)} C${f1(-w * 1.05)} ${f1(-r * 0.92)} ${f1(-w * 0.9)} ${f1(-r * 0.3)} 0 ${f1(-b)} Z`;
};
/** dobra clara na borda de cada pétala */
const rim = (r: number) => {
  const w = r * 0.58;
  return `M${f1(w * 0.86)} ${f1(-r * 0.78)} C${f1(w * 0.7)} ${f1(-r * 0.98)} ${f1(w * 0.2)} ${f1(-r * 1.0)} 0 ${f1(-r * 0.95)} C${f1(-w * 0.2)} ${f1(-r * 1.0)} ${f1(-w * 0.7)} ${f1(-r * 0.98)} ${f1(-w * 0.86)} ${f1(-r * 0.78)}`;
};

export function DamaBloom({ lead }: { lead?: number }) {
  const uid = useId().replace(/:/g, '');
  const intro = lead !== undefined;
  const L = (lead ?? 0) / 1000;
  const d = (s: number): CSSProperties => (intro ? { animationDelay: `${f1(L + s)}s` } : {});
  return (
    <div className={`dbloom ${intro ? 'intro' : ''}`} aria-hidden>
      {/* 1. queda + rodopio até o centro (3 grupos com atrasos diferentes) */}
      {intro &&
        [0, 1, 2].map((g) => (
          <div key={'f' + g} className={`db-fall g${g}`} style={d(g * 0.16)}>
            {FALL.filter((p) => p.g === g).map((p, i) => (
              <i key={i} className="db-at" style={{ left: `${f1(p.x)}%`, top: `${f1(p.y)}%`, transform: `rotate(${p.r}deg) scale(${f1(p.s)})` }}>
                <b className={`db-p spin-${p.spin}`} style={d(g * 0.16)} />
              </i>
            ))}
          </div>
        ))}
      {/* 2–3. a rosa se forma e abre camada por camada; aberta, o nome */}
      {intro && (
        <div className="db-rose" style={d(5.0)}>
          <i className="db-glow" style={d(1.9)} />
          <svg viewBox="-72 -72 144 144">
            <defs>
              {/* sombreado pela distância do miolo (todas as camadas juntas dão a profundidade) */}
              <radialGradient id={`dbp${uid}`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="66">
                <stop offset="0" stopColor="#4a1222" />
                <stop offset="0.3" stopColor="#8e3a4c" />
                <stop offset="0.62" stopColor="#d88e8a" />
                <stop offset="0.86" stopColor="#f6c6b0" />
                <stop offset="1" stopColor="#ffe6d2" />
              </radialGradient>
              <linearGradient id={`dbe${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffe9c9" />
                <stop offset="0.5" stopColor="#e0a77e" />
                <stop offset="1" stopColor="#9a5a4a" />
              </linearGradient>
            </defs>
            {RINGS.map((ring, k) => [ring, k] as const).reverse().map(([[r, n, rot], k]) => (
              <g key={k} className={`db-ring r${k}`} style={d(1.5 + k * 0.32)}>
                {Array.from({ length: n }, (_, i) => (
                  <g key={i} transform={`rotate(${f1(rot + (i * 360) / n)})`}>
                    <path d={petal(r)} fill={`url(#dbp${uid})`} stroke="#5a1a28" strokeOpacity=".55" strokeWidth=".7" />
                    <path d={rim(r)} fill="none" stroke={`url(#dbe${uid})`} strokeWidth={k === 4 ? 1.6 : 1.2} strokeLinecap="round" />
                  </g>
                ))}
              </g>
            ))}
            {/* miolo em espiral */}
            <g className="db-ring core" style={d(1.5)}>
              <path d="M0 -7 C6 -7 8 -1 5 3 C2 7 -5 6 -6 1 C-7 -3 -3 -5 0 -3 C2 -2 2 1 0 1" fill="#9c4f5a" stroke="#ffe0c8" strokeWidth="1" strokeLinecap="round" />
            </g>
          </svg>
          <b className="db-name" style={d(3.35)}>
            Primeira Dama
          </b>
        </div>
      )}
      {/* 4. a rosa se desfaz em pétalas que ficam de fundo (estado parado da mesa) */}
      {[0, 1, 2].map((g) => (
        <div key={'r' + g} className="db-rest" style={d(5.0 + g * 0.14)}>
          {REST.filter((p) => p.g === g).map((p, i) => (
            <i key={i} className="db-at" style={{ left: `${f1(p.x)}%`, top: `${f1(p.y)}%`, transform: `rotate(${p.r}deg) scale(${f1(p.s)})` }}>
              <b className="db-p" />
            </i>
          ))}
        </div>
      ))}
    </div>
  );
}
