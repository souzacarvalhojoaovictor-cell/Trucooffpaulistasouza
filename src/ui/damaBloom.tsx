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
export const DAMA_INTRO_MS = 6000;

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
/** pétalas da flor (pedido 106: mais finas, assimétricas), de trás para a frente:
 *  [contorno, centro (origem do voo), sombra na dobra (mesmo tom, mais escuro) ou ''] */
const PETALS: [string, number, number, string][] = [
  // de trás: as duas pétalas altas que abrem para os lados (a esquerda mais alta)
  ['M72 66 C63 46 73 25 96 23 C104 25 106 33 102 41 C90 41 80 51 72 66 Z', 86, 42, 'M74 62 C70 50 76 36 92 30 C84 40 80 50 74 62 Z'],
  ['M130 60 C140 43 131 23 111 22 C101 24 100 31 104 39 C114 39 124 47 130 60 Z', 116, 40, 'M128 56 C130 46 126 34 116 28 C122 38 126 46 128 56 Z'],
  // miolo (taça de cima com a espiral)
  ['M84 48 C86 34 116 31 120 45 C116 56 88 58 84 48 Z', 102, 45, ''],
  // taça de dentro (o botão)
  ['M84 50 C88 66 114 66 120 47 C126 64 118 82 102 86 C86 84 78 66 84 50 Z', 102, 68, 'M86 54 C92 63 112 63 119 51 C114 62 92 66 86 54 Z'],
  // pétalas finas que abraçam o botão (a da esquerda mais longa)
  ['M70 60 C57 80 63 107 97 119 C82 105 77 84 86 64 C80 57 74 55 70 60 Z', 76, 90, 'M86 64 C77 84 81 104 97 119 C83 109 76 88 81 68 Z'],
  ['M132 55 C144 75 137 101 109 116 C120 100 124 81 118 61 C124 55 129 52 132 55 Z', 126, 86, 'M118 61 C124 81 120 100 109 116 C117 101 119 82 114 63 Z'],
  // pétala da frente (envolve a base, mais cheia à esquerda) e a dobra virada por cima dela
  ['M74 84 C77 106 91 120 104 122 C117 118 128 102 128 80 C116 94 90 96 74 84 Z', 101, 106, 'M80 97 C92 107 111 105 125 91 C120 106 100 114 84 105 Z'],
  ['M74 84 C88 94 106 96 122 88 C112 100 92 104 80 96 Z', 98, 92, ''],
];
/** Pedido 107, opção B — rosa de cartoon (pétalas sobrepostas, bordas dobradas): [contorno, centro, dobra clara] */
const PETALS_B: [string, number, number, string][] = [
  ['M60 60 C54 30 80 14 100 24 C120 14 146 30 140 60 C128 48 72 48 60 60 Z', 100, 40, 'M63 54 C64 34 84 24 100 30 C116 24 136 34 137 54 C126 42 114 37 100 39 C86 37 74 42 63 54 Z'],
  ['M80 50 C80 34 120 34 120 50 C120 64 80 64 80 50 Z', 100, 48, ''],
  ['M76 52 C78 74 122 74 124 52 C114 64 86 64 76 52 Z', 100, 62, 'M76 52 C86 60 114 60 124 52 C116 58 106 61 100 61 C92 61 82 58 76 52 Z'],
  ['M60 56 C46 72 52 102 84 112 C72 96 70 76 79 55 C72 50 65 51 60 56 Z', 70, 82, 'M60 56 C65 51 72 50 79 55 C72 57 66 58 60 56 Z'],
  ['M140 56 C154 72 148 102 116 112 C128 96 130 76 121 55 C128 50 135 51 140 56 Z', 130, 82, 'M140 56 C135 51 128 50 121 55 C128 57 134 58 140 56 Z'],
  ['M66 72 C68 100 86 118 100 118 C114 118 132 100 134 72 C120 88 80 88 66 72 Z', 100, 100, 'M66 72 C80 88 120 88 134 72 C128 86 114 94 100 94 C86 94 72 86 66 72 Z'],
  ['M66 72 C60 70 56 64 58 57 C63 64 68 68 75 69 Z', 64, 66, ''],
];
const SPIRAL_B = 'M100 42 C108 42 110 50 102 52 C94 53 92 45 99 44';
const SPIRAL = 'M102 42 C109 42 111 49 104 51 C97 53 94 46 100 44 C102 43 104 46 102 47';
/** caule desenhado de BAIXO pra cima (o traço nasce no pé) */
const STEM = 'M101 236 C99 222 96 206 99 190 C103 168 98 144 100 121';
/** folhas: ponto onde nascem no caule, contorno e nervura (desenhados a partir do ponto, para brotar dele) */
const LEAVES: { at: [number, number]; d: string; vein: string }[] = [
  { at: [100, 166], d: 'M0 0 C10 -14 30 -21 48 -17 C41 -2 21 7 0 0 Z', vein: 'M0 0 C16 -6 32 -12 48 -17' },
  { at: [99, 198], d: 'M0 0 C-10 -12 -32 -17 -48 -11 C-39 4 -17 8 0 0 Z', vein: 'M0 0 C-16 -4 -32 -8 -48 -11' },
];
/** sépalas sob a flor */
const SEPALS = ['M96 120 C87 126 76 128 66 124 C76 120 87 116 96 120 Z', 'M104 120 C113 126 124 128 134 124 C124 120 113 116 104 120 Z', 'M100 120 C98 128 99 134 101 138 C103 132 103 126 100 120 Z'];

/** ritmo da abertura (s) */
// pedido 107: abertura de ~6 s (queda e encaixe mais rápidos); o caule só começa depois da queda
const T = { stem: 0.85, leaf: 1.45, sepal: 1.55, petal: 1.6, step: 0.16, shine: 3.15, name: 3.3, out: 4.6 };

/** pedido 107: folha com 2 opções da flor (chave de teste; A = em traço, B = cartoon) */
function florVar(): 'A' | 'B' {
  try {
    return localStorage.getItem('truco-offline:flor107') === 'B' ? 'B' : 'A';
  } catch {
    return 'A';
  }
}

export function DamaBloom({ lead }: { lead?: number }) {
  const v = florVar();
  const uid = useId().replace(/:/g, '');
  const intro = lead !== undefined;
  const L = (lead ?? 0) / 1000;
  const d = (s: number): CSSProperties => (intro ? { animationDelay: `${f1(L + s)}s` } : {});
  const id = (s: string) => `${s}${uid}`;
  return (
    <div className={`dbloom ${intro ? 'intro' : ''} db-v${v}`} aria-hidden>
      {/* 1. queda + rodopio pela mesa toda (3 grupos com atrasos diferentes) */}
      {intro &&
        [0, 1, 2].map((g) => (
          <div key={'f' + g} className={`db-fall g${g}`} style={d(g * 0.1)}>
            {FALL.filter((p) => p.g === g).map((p, i) => (
              <i key={i} className="db-at" style={{ left: `${f1(p.x)}%`, top: `${f1(p.y)}%`, transform: `rotate(${p.r}deg) scale(${f1(p.s)})` }}>
                <b className={`db-p spin-${p.spin}`} style={d(g * 0.1)} />
              </i>
            ))}
          </div>
        ))}
      {intro && (
        <div className="db-rose" style={d(T.out)}>
          <svg viewBox="0 14 200 226">
            <defs>
              {/* ouro rosé metálico (contorno, caule) */}
              <linearGradient id={id('rg')} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff6e6" />
                <stop offset="0.22" stopColor="#f2b996" />
                <stop offset="0.42" stopColor="#8e4a3c" />
                <stop offset="0.6" stopColor="#f8d6bc" />
                <stop offset="0.8" stopColor="#b46a54" />
                <stop offset="1" stopColor="#ffe9d6" />
              </linearGradient>
              <linearGradient id={id('st')} gradientUnits="userSpaceOnUse" x1="95" y1="0" x2="105" y2="0">
                <stop offset="0" stopColor="#7e3c30" />
                <stop offset="0.4" stopColor="#ffe6d0" />
                <stop offset="0.6" stopColor="#e9a888" />
                <stop offset="1" stopColor="#6e3028" />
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
              <linearGradient id={id('pb')} x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0" stopColor="#f7a9b9" />
                <stop offset="0.55" stopColor="#d9607e" />
                <stop offset="1" stopColor="#962b4a" />
              </linearGradient>
              <radialGradient id={id('sh')}>
                <stop offset="0" stopColor="#fff1e2" stopOpacity="0.75" />
                <stop offset="0.35" stopColor="#f6b9a0" stopOpacity="0.35" />
                <stop offset="1" stopColor="#f6b9a0" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* 4. brilho da rosa completa (atrás) */}
            <circle className="db-shine" cx="100" cy="66" r="92" fill={`url(#${id('sh')})`} style={d(T.shine)} />
            {/* 2. caule de baixo pra cima + folhas brotando */}
            <path className="db-stem" pathLength={1} d={STEM} fill="none" stroke={`url(#${id('st')})`} strokeWidth="5" strokeLinecap="round" style={d(T.stem)} />
            {LEAVES.map((l, i) => (
              <g key={'l' + i} transform={`translate(${l.at[0]} ${l.at[1]})`}>
                <g className="db-leaf" style={d(T.leaf + i * 0.2)}>
                  <path d={l.d} fill={`url(#${id('lf')})`} stroke={`url(#${id('rg')})`} strokeWidth="2.8" strokeLinejoin="round" />
                  <path d={l.vein} fill="none" stroke={`url(#${id('rg')})`} strokeWidth="1.2" strokeLinecap="round" />
                </g>
              </g>
            ))}
            <g transform="translate(100 120) rotate(-7) scale(1.3) translate(-100 -120)">
            {SEPALS.map((s, i) => (
              <g key={'s' + i} transform="translate(100 120)">
                <g className="db-leaf" style={d(T.sepal + i * 0.08)}>
                  <path d={s} transform="translate(-100 -120)" fill={`url(#${id('lf')})`} stroke={`url(#${id('rg')})`} strokeWidth="2.4" strokeLinejoin="round" />
                </g>
              </g>
            ))}
            {/* 3. as pétalas voam até o topo do caule e se encaixam uma a uma; o contorno de ouro rosé vem ao encaixar */}
            {v === 'A' &&
              PETALS.map(([p, cx, cy], i) => (
                <g key={'p' + i} transform={`translate(${cx} ${cy})`}>
                  <g className={`db-pet k${i}`} style={d(T.petal + i * T.step)}>
                    <g transform={`translate(${-cx} ${-cy})`}>
                      {/* A: a pétala chega cheia e vira traço — o preenchimento fica leve e translúcido */}
                      <path className="db-fillp" d={p} fill={`url(#${id('pf')})`} style={d(T.petal + i * T.step + 0.35)} />
                      <path className="db-edge" pathLength={1} d={p} fill="none" stroke={`url(#${id('rg')})`} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" style={d(T.petal + i * T.step + 0.3)} />
                      {i === 2 && <path className="db-edge" pathLength={1} d={SPIRAL} fill="none" stroke={`url(#${id('rg')})`} strokeWidth="2.8" strokeLinecap="round" style={d(T.petal + i * T.step + 0.4)} />}
                    </g>
                  </g>
                </g>
              ))}
            {v === 'B' &&
              PETALS_B.map(([p, cx, cy, fold], i) => (
                <g key={'p' + i} transform={`translate(${cx} ${cy})`}>
                  <g className={`db-pet k${i}`} style={d(T.petal + i * T.step)}>
                    <g transform={`translate(${-cx} ${-cy})`}>
                      <path d={p} fill={`url(#${id(i === 1 ? 'in' : 'pb')})`} />
                      {fold && <path d={fold} fill="#ffd3dc" />}
                      <path className="db-edge" pathLength={1} d={p} fill="none" stroke={`url(#${id('rg')})`} strokeWidth="2.4" strokeLinejoin="round" style={d(T.petal + i * T.step + 0.3)} />
                      {fold && <path d={fold} fill="none" stroke="#a8455e" strokeWidth="0.9" opacity=".7" />}
                      {i === 1 && <path className="db-edge" pathLength={1} d={SPIRAL_B} fill="none" stroke={`url(#${id('rg')})`} strokeWidth="2.2" strokeLinecap="round" style={d(T.petal + i * T.step + 0.4)} />}
                    </g>
                  </g>
                </g>
              ))}
            {/* faísca no alto da rosa quando completa */}
            <g transform="translate(122 30)">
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
