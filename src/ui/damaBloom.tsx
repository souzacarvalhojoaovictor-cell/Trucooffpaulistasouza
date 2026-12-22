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
  x: 4 + rnd(i, 1) * 92,
  y: 4 + rnd(i, 2) * 92,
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
          <div className="db-flower">
            <i className="db-glow" style={d(1.9)} />
            <svg viewBox="-72 -72 144 144">
              <defs>
                {/* ouro rosé metálico: sombra funda na base, corpo cobre-rosado, reflexo claro perto da borda */}
                <linearGradient id={`dbp${uid}`} x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0" stopColor="#2a0610" />
                  <stop offset="0.4" stopColor="#6a2232" />
                  <stop offset="0.62" stopColor="#a5534a" />
                  <stop offset="0.8" stopColor="#d4866c" />
                  <stop offset="0.88" stopColor="#f6c4a8" />
                  <stop offset="0.94" stopColor="#c27460" />
                  <stop offset="1" stopColor="#843e30" />
                </linearGradient>
                {/* brilho lateral (metal): um lado escurece, o outro reflete */}
                <linearGradient id={`dbs${uid}`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#2a0610" stopOpacity="0.55" />
                  <stop offset="0.45" stopColor="#2a0610" stopOpacity="0" />
                  <stop offset="0.68" stopColor="#fff4e8" stopOpacity="0.25" />
                  <stop offset="0.82" stopColor="#fff4e8" stopOpacity="0" />
                </linearGradient>
                <linearGradient id={`dbe${uid}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#fff1c8" />
                  <stop offset="0.5" stopColor="#f0c27a" />
                  <stop offset="1" stopColor="#b9803e" />
                </linearGradient>
                <radialGradient id={`dbc${uid}`} cx="0.45" cy="0.4" r="0.7">
                  <stop offset="0" stopColor="#7a2434" />
                  <stop offset="0.6" stopColor="#3a0814" />
                  <stop offset="1" stopColor="#1c0208" />
                </radialGradient>
              </defs>
              {RINGS.map((ring, k) => [ring, k] as const).reverse().map(([[r, n, rot], k]) => (
                <g key={k} className={`db-ring r${k}`} style={d(1.5 + k * 0.32)}>
                  {Array.from({ length: n }, (_, i) => (
                    <g key={i} transform={`rotate(${f1(rot + (i * 360) / n)})`}>
                      <path d={petal(r)} fill={`url(#dbp${uid})`} stroke="#d9a86a" strokeWidth=".8" />
                      <path d={petal(r)} fill={`url(#dbs${uid})`} />
                      <path d={rim(r)} fill="none" stroke={`url(#dbe${uid})`} strokeWidth={k === 4 ? 2.1 : 1.6} strokeLinecap="round" />
                    </g>
                  ))}
                </g>
              ))}
              {/* miolo escuro e fundo, espiral de ouro */}
              <g className="db-ring core" style={d(1.5)}>
                <circle r="11" fill={`url(#dbc${uid})`} stroke="#d9a86a" strokeWidth=".8" />
                <path d="M0 -6 C5 -6 7 -1 4.5 2.5 C2 6 -4.5 5.2 -5.4 1 C-6.2 -2.6 -2.8 -4.6 0 -2.8 C1.8 -1.8 1.8 0.8 0 0.8" fill="none" stroke="#f0c27a" strokeWidth="1.2" strokeLinecap="round" />
              </g>
            </svg>
          </div>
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
