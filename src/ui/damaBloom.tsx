/**
 * Pedidos 104–105: abertura da Primeira Dama — "Rosa que floresce" (rosa de lado, com caule).
 * Uma vez por partida (antes da 1ª distribuição):
 *  1. pétalas caem pela mesa toda e rodopiam;
 *  2. o caule se desenha de baixo pra cima em ouro rosé (stroke-dashoffset, como a constelação) e as folhas brotam;
 *  3. as pétalas voam até o topo do caule e se encaixam uma a uma; cada uma ganha o contorno ouro rosé ao encaixar;
 *  4. a rosa completa dá um brilho e "Primeira Dama" aparece embaixo;
 *  5. a rosa se desfaz em pétalas suaves que ficam de fundo.
 * Só transform/opacity/dashoffset com keyframes fixos (sem var() dentro deles), sem blur.
 * Sem `lead` (mãos seguintes, efeitos reduzidos): só o estado final — pétalas soltas, bem suaves.
 */
import { useId, type CSSProperties } from 'react';

/** duração da abertura (ms, depois do atraso inicial) */
export const DAMA_INTRO_MS = 7400;

const f1 = (n: number) => Math.round(n * 100) / 100;
const rnd = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** pétalas que caem (posições em % da mesa toda; o grupo desce, gira em volta do centro e some no alto do caule) */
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

/* ------------------------------------------------------------ desenho (viewBox 0 0 200 300) */
/** pétalas da flor, de trás para a frente: [contorno, centro (origem do voo)] */
const PETALS: [string, number, number][] = [
  // de trás: as duas pétalas altas que abrem para os lados
  ['M64 72 C50 50 66 28 94 32 C104 34 108 42 104 50 C90 48 74 56 64 72 Z', 84, 48],
  ['M136 72 C150 50 134 28 106 30 C96 32 94 40 98 48 C110 46 126 56 136 72 Z', 118, 46],
  // miolo (taça de cima com a espiral)
  ['M76 60 C78 42 122 42 124 60 C118 72 82 72 76 60 Z', 100, 56],
  // taça de dentro
  ['M80 62 C86 78 114 78 120 62 C126 76 118 94 100 96 C82 94 74 76 80 62 Z', 100, 80],
  // laterais que abraçam a taça
  ['M62 68 C48 92 60 122 94 130 C80 112 72 90 84 72 C76 64 68 62 62 68 Z', 72, 98],
  ['M138 68 C152 92 140 122 106 130 C120 112 128 90 116 72 C124 64 132 62 138 68 Z', 128, 98],
  // pétala da frente (a tigela) e a dobra virada por cima dela
  ['M70 90 C72 116 88 134 100 136 C112 134 128 116 130 90 C118 104 82 104 70 90 Z', 100, 118],
  ['M70 90 C84 102 104 104 120 96 C110 110 88 112 76 102 Z', 96, 102],
];
const SPIRAL = 'M100 52 C108 52 110 60 102 62 C94 64 91 56 97 54 C100 53 102 56 100 57';
const STEM = 'M100 136 C97 170 104 205 99 240 C96 262 99 280 101 298';
/** folhas: ponto onde nascem no caule, contorno e nervura (desenhados a partir do ponto, para brotar dele) */
const LEAVES: { at: [number, number]; d: string; vein: string }[] = [
  { at: [100, 176], d: 'M0 0 C14 -16 38 -20 54 -14 C44 4 20 10 0 0 Z', vein: 'M0 0 C18 -6 36 -10 54 -14' },
  { at: [101, 214], d: 'M0 0 C-14 -16 -40 -18 -56 -10 C-44 8 -18 12 0 0 Z', vein: 'M0 0 C-18 -4 -38 -8 -56 -10' },
];
/** sépalas sob a flor */
const SEPALS = ['M96 134 C86 140 74 142 64 138 C74 134 86 130 96 134 Z', 'M104 134 C114 140 126 142 136 138 C126 134 114 130 104 134 Z', 'M100 134 C98 142 99 148 101 152 C103 146 103 140 100 134 Z'];

/** ritmo da abertura (s) */
const T = { stem: 0.5, leaf: 1.45, sepal: 1.6, petal: 1.9, step: 0.27, shine: 4.25, name: 4.45, out: 6.1 };

export function DamaBloom({ lead }: { lead?: number }) {
  const uid = useId().replace(/:/g, '');
  const intro = lead !== undefined;
  const L = (lead ?? 0) / 1000;
  const d = (s: number): CSSProperties => (intro ? { animationDelay: `${f1(L + s)}s` } : {});
  const id = (s: string) => `${s}${uid}`;
  return (
    <div className={`dbloom ${intro ? 'intro' : ''}`} aria-hidden>
      {/* 1. queda + rodopio pela mesa toda (3 grupos com atrasos diferentes) */}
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
      {intro && (
        <div className="db-rose" style={d(T.out)}>
          <svg viewBox="0 6 200 290">
            <defs>
              {/* ouro rosé metálico (contorno, caule) */}
              <linearGradient id={id('rg')} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff0dc" />
                <stop offset="0.3" stopColor="#f2bf9e" />
                <stop offset="0.55" stopColor="#c47a62" />
                <stop offset="0.75" stopColor="#f6cfb4" />
                <stop offset="1" stopColor="#9a5644" />
              </linearGradient>
              {/* pétalas: a cor das pétalas que caem */}
              <linearGradient id={id('pf')} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffd9c8" />
                <stop offset="0.5" stopColor="#e39a9c" />
                <stop offset="1" stopColor="#a35464" />
              </linearGradient>
              <linearGradient id={id('in')} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8a3a4c" />
                <stop offset="1" stopColor="#d88e94" />
              </linearGradient>
              {/* folhas: ouro rosé escuro, translúcido */}
              <linearGradient id={id('lf')} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#c98a6e" stopOpacity="0.55" />
                <stop offset="1" stopColor="#6e2e34" stopOpacity="0.55" />
              </linearGradient>
              <radialGradient id={id('sh')}>
                <stop offset="0" stopColor="#fff1e2" stopOpacity="0.75" />
                <stop offset="0.35" stopColor="#f6b9a0" stopOpacity="0.35" />
                <stop offset="1" stopColor="#f6b9a0" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* 4. brilho da rosa completa (atrás) */}
            <circle className="db-shine" cx="100" cy="76" r="100" fill={`url(#${id('sh')})`} style={d(T.shine)} />
            {/* 2. caule de baixo pra cima + folhas brotando */}
            <path className="db-stem" pathLength={1} d={STEM} fill="none" stroke={`url(#${id('rg')})`} strokeWidth="4.2" strokeLinecap="round" style={d(T.stem)} />
            {LEAVES.map((l, i) => (
              <g key={'l' + i} transform={`translate(${l.at[0]} ${l.at[1]})`}>
                <g className="db-leaf" style={d(T.leaf + i * 0.2)}>
                  <path d={l.d} fill={`url(#${id('lf')})`} stroke={`url(#${id('rg')})`} strokeWidth="2.2" strokeLinejoin="round" />
                  <path d={l.vein} fill="none" stroke={`url(#${id('rg')})`} strokeWidth="1.2" strokeLinecap="round" />
                </g>
              </g>
            ))}
            <g transform="translate(100 136) scale(1.28) translate(-100 -136)">
            {SEPALS.map((s, i) => (
              <g key={'s' + i} transform="translate(100 134)">
                <g className="db-leaf" style={d(T.sepal + i * 0.08)}>
                  <path d={s} transform="translate(-100 -134)" fill={`url(#${id('lf')})`} stroke={`url(#${id('rg')})`} strokeWidth="1.8" strokeLinejoin="round" />
                </g>
              </g>
            ))}
            {/* 3. as pétalas voam até o topo do caule e se encaixam uma a uma; o contorno de ouro rosé vem ao encaixar */}
            {PETALS.map(([p, cx, cy], i) => (
              <g key={'p' + i} transform={`translate(${cx} ${cy})`}>
                <g className={`db-pet k${i}`} style={d(T.petal + i * T.step)}>
                  <g transform={`translate(${-cx} ${-cy})`}>
                    <path d={p} fill={`url(#${id(i === 2 ? 'in' : 'pf')})`} />
                    <path className="db-edge" pathLength={1} d={p} fill="none" stroke={`url(#${id('rg')})`} strokeWidth="2.2" strokeLinejoin="round" style={d(T.petal + i * T.step + 0.45)} />
                    {i === 2 && <path className="db-edge" pathLength={1} d={SPIRAL} fill="none" stroke={`url(#${id('rg')})`} strokeWidth="2" strokeLinecap="round" style={d(T.petal + i * T.step + 0.5)} />}
                  </g>
                </g>
              </g>
            ))}
            {/* faísca no alto da rosa quando completa */}
            <g transform="translate(124 40)">
              <path className="db-spark" d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" fill="#fff4e6" style={d(T.shine + 0.1)} />
            </g>
            </g>
          </svg>
          <b className="db-name" style={d(T.name)}>
            Primeira Dama
          </b>
        </div>
      )}
      {/* 5. a rosa se desfaz em pétalas que ficam de fundo (estado parado da mesa) */}
      {[0, 1, 2].map((g) => (
        <div key={'r' + g} className="db-rest" style={d(T.out + g * 0.14)}>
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
