/**
 * Pedido 135: decoração da home por evento, discreta. Só transform/opacity nas animações;
 * com efeitos reduzidos tudo fica parado. Sem evento, a home fica limpa (não renderiza nada).
 *  - natal: neve leve em 3 camadas, neve acumulada no pé da tela, boneco de neve com mão de truco,
 *    montinhos de neve nos botões e gorro de Papai Noel numa carta do fundo (os dois últimos via classes no .screen);
 *  - reveillon: confete dourado e fogos discretos;
 *  - carnaval: serpentina e confete.
 */
import { useEffect, useState } from 'react';

export type DecorKind = 'natal' | 'reveillon' | 'carnaval' | 'anonovo' | 'feliz';

/** Pedido 192: data no horário de Brasília (UTC−3, sem horário de verão), qualquer que seja o fuso do aparelho. */
export function brt(now: Date): { y: number; m: number; d: number } {
  const t = new Date(now.getTime() - 3 * 3600 * 1000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
}
/** Virada do ano em Brasília: 01/01 00:00 BRT = 03:00 UTC. */
export function newYearAt(year: number): Date {
  return new Date(Date.UTC(year, 0, 1, 3, 0, 0));
}
/** Pedido 192: decoração da home por data (Brasília): Natal até 25/12 23:59; Ano Novo (contagem) de 26/12 a 31/12;
 *  comemoração "Feliz <ano>" de 01/01 a 07/01; depois, normal. */
export function seasonDecor(now: Date): 'natal' | 'anonovo' | 'feliz' | null {
  const { m, d } = brt(now);
  if (m === 11 && d <= 25) return 'natal';
  if (m === 11) return 'anonovo';
  if (m === 0 && d <= 7) return 'feliz';
  return null;
}

/** Carnaval: do sábado à quarta-feira de cinzas (terça = Páscoa − 47 dias). */
export function carnavalActive(now: Date): boolean {
  const y = now.getFullYear();
  // algoritmo de Meeus para a Páscoa
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  const tue = new Date(y, month - 1, day - 47);
  const start = new Date(tue.getFullYear(), tue.getMonth(), tue.getDate() - 3);
  const end = new Date(tue.getFullYear(), tue.getMonth(), tue.getDate() + 2);
  return now >= start && now < end;
}

export function decorFor(_evPhase: 'natal' | 'reveillon' | 'fora', now: Date): DecorKind | null {
  // pedido 192: a decoração segue a data de Brasília (não depende de publicar no dia)
  const s = seasonDecor(now);
  if (s) return s;
  return carnavalActive(now) ? 'carnaval' : null;
}

/** Flocos em 3 camadas (longe, meio, perto): poucos e lentos. */
function SnowLayers() {
  const layers = [
    { n: 7, size: 5, dur: 26, op: 0.35 },
    { n: 5, size: 8, dur: 19, op: 0.5 },
    { n: 3, size: 12, dur: 14, op: 0.7 },
  ];
  return (
    <div className="hd-snow" aria-hidden>
      {layers.map((L, li) =>
        Array.from({ length: L.n }, (_, i) => (
          <i
            key={`${li}-${i}`}
            className={`hd-flake hd-l${li}`}
            style={{ left: `${(i * 53 + li * 17) % 100}%`, width: L.size, height: L.size, opacity: L.op, animationDuration: `${L.dur + (i % 3) * 3}s`, animationDelay: `${-((i * 7.3 + li * 3.1) % L.dur)}s` }}
          />
        )),
      )}
    </div>
  );
}

/** Boneco de neve no estilo do jogo (contorno escuro), de gorro e segurando 3 cartas em leque. */
function Snowman() {
  const ink = '#1a1410';
  // pedido 137: maior, afundado num monte de neve com sombra; traço grosso como os avatares; leque de 3 cartas claro
  const cards: [string, string, string][] = [['A', '♣', ink], ['7', '♥', '#c8202f'], ['3', '♠', ink]];
  return (
    <svg className="hd-snowman" viewBox="0 0 120 130" aria-hidden>
      <defs>
        <radialGradient id="hdBody" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.7" stopColor="#eef4fc" />
          <stop offset="1" stopColor="#c9d8ec" />
        </radialGradient>
        <linearGradient id="hdMound" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d7e3f3" />
        </linearGradient>
      </defs>
      {/* sombra no chão */}
      <ellipse cx="64" cy="124" rx="50" ry="5.5" fill="rgba(20,40,80,.32)" />
      {/* braço esquerdo (galho) segurando o leque */}
      <path d="M50 80 L30 70 M36 73 L33 64" stroke="#5a3a1e" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      {/* corpo */}
      <circle cx="66" cy="94" r="27" fill="url(#hdBody)" stroke={ink} strokeWidth="3.2" />
      <circle cx="66" cy="54" r="19" fill="url(#hdBody)" stroke={ink} strokeWidth="3.2" />
      <circle cx="66" cy="84" r="2.6" fill={ink} />
      <circle cx="66" cy="96" r="2.6" fill={ink} />
      {/* rosto */}
      <ellipse cx="59.5" cy="52" rx="2.3" ry="2.8" fill={ink} />
      <ellipse cx="72.5" cy="52" rx="2.3" ry="2.8" fill={ink} />
      <path d="M66 56.5 L80 59.5 L66 61 Z" fill="#f08a24" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M58 64 Q66 69 74 64" stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="56" cy="59" r="3" fill="#ff9aa8" opacity="0.55" />
      <circle cx="76" cy="59" r="3" fill="#ff9aa8" opacity="0.55" />
      {/* cachecol */}
      <path d="M48 70 Q66 77 84 70 L84 76 Q66 83 48 76 Z" fill="#c8202f" stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M76 77 L80 92 L73 92 L71 78 Z" fill="#c8202f" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
      {/* gorro de Papai Noel */}
      <path d="M48 41 Q52 16 76 19 Q88 23 94 38 Q76 33 48 41 Z" fill="#d3222f" stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M46 41 Q66 33 86 38 L86 45 Q66 39 46 47 Z" fill="#fff" stroke={ink} strokeWidth="2.3" strokeLinejoin="round" />
      <circle cx="95" cy="39" r="5.5" fill="#fff" stroke={ink} strokeWidth="2.3" />
      {/* braço direito */}
      <path d="M90 82 L106 72 M101 75 L104 66" stroke="#5a3a1e" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      {/* leque de 3 cartas na mão esquerda */}
      <g transform="translate(28 66)">
        {cards.map(([r, su, col], i) => (
          <g key={i} transform={`rotate(${(i - 1) * 20}) translate(-10 -34)`}>
            <rect width="20" height="28" rx="2.6" fill="#fffaf0" stroke={ink} strokeWidth="1.8" />
            <text x="3.2" y="8.6" fontSize="7.5" fontWeight="800" fill={col} fontFamily="system-ui, sans-serif">{r}</text>
            <text x="10" y="21" textAnchor="middle" fontSize="12" fill={col}>{su}</text>
          </g>
        ))}
      </g>
      {/* monte de neve onde ele está afundado */}
      <path d="M8 124 Q10 112 24 110 Q30 101 44 104 Q52 99 62 103 Q74 98 84 104 Q98 100 104 108 Q116 110 118 124 Z" fill="url(#hdMound)" stroke="#9fb6d4" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M24 111 Q32 104 43 106 M62 104 Q73 100 83 105" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.9" />
    </svg>
  );
}

/** Neve acumulada no pé da tela: montes com volume em 3 camadas, contorno irregular e brilho. */
function SnowGround() {
  return (
    <svg className="hd-ground" viewBox="0 0 390 56" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="hdG1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9e5f4" /><stop offset="1" stopColor="#b9cbe3" /></linearGradient>
        <linearGradient id="hdG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f6fd" /><stop offset="1" stopColor="#d3e0f1" /></linearGradient>
        <linearGradient id="hdG3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e6eef9" /></linearGradient>
      </defs>
      <path d="M0 22 Q18 10 40 16 Q62 4 92 14 Q118 8 140 17 Q170 6 204 15 Q232 9 258 18 Q290 5 322 14 Q352 8 372 16 Q384 12 390 14 L390 56 L0 56 Z" fill="url(#hdG1)" />
      <path d="M0 32 Q24 20 52 28 Q78 18 108 27 Q136 22 160 30 Q190 16 226 27 Q252 21 280 29 Q312 18 344 27 Q370 22 390 26 L390 56 L0 56 Z" fill="url(#hdG2)" stroke="rgba(150,175,210,.6)" strokeWidth="1" />
      <path d="M0 42 Q16 34 36 39 Q58 31 84 40 Q110 35 132 41 Q160 30 194 40 Q218 35 244 42 Q270 33 300 40 Q330 34 356 41 Q376 37 390 39 L390 56 L0 56 Z" fill="url(#hdG3)" stroke="rgba(160,185,220,.55)" strokeWidth="1" />
      <path d="M58 32 Q70 30 80 33 M162 31 Q176 27 188 30 M282 30 Q296 27 306 30 M40 40 Q50 37 58 39 M200 39 Q212 36 222 39 M308 39 Q320 36 332 38" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.95" />
      {[[30, 47], [96, 50], [150, 46], [214, 51], [262, 47], [338, 50], [120, 37], [246, 36]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.1" fill="#fff" opacity="0.9" />
      ))}
    </svg>
  );
}

function Confetti({ colors, n, serpentina }: { colors: string[]; n: number; serpentina?: boolean }) {
  return (
    <div className="hd-confetti" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} className="hd-conf" style={{ left: `${(i * 37) % 100}%`, background: colors[i % colors.length], animationDuration: `${12 + (i % 4) * 3}s`, animationDelay: `${-((i * 2.9) % 14)}s` }} />
      ))}
      {serpentina &&
        Array.from({ length: 4 }, (_, i) => (
          <svg key={`s${i}`} className="hd-serp" viewBox="0 0 20 60" style={{ left: `${12 + i * 24}%`, animationDelay: `${-i * 4}s`, color: colors[(i + 1) % colors.length] }}>
            <path d="M10 0 C18 8 2 14 10 22 C18 30 2 36 10 44 C18 52 2 56 10 60" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        ))}
    </div>
  );
}

function SoftFireworks() {
  return (
    <div className="hd-fw" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="hd-burst" style={{ left: `${18 + i * 31}%`, top: `${14 + (i % 2) * 14}%`, animationDelay: `${i * 2.3}s` }}>
          {Array.from({ length: 10 }, (_, k) => (
            <i key={k} style={{ transform: `rotate(${k * 36}deg)` }} />
          ))}
        </span>
      ))}
    </div>
  );
}

/** Ano Novo: brilhos dourados parados que cintilam (só opacity/transform). */
function Sparkles() {
  const pts = [[8, 12], [22, 30], [86, 10], [72, 26], [14, 58], [90, 52], [6, 82], [94, 70], [50, 6], [36, 64], [64, 78]];
  return (
    <div className="hd-sparkles" aria-hidden>
      {pts.map(([x, y], i) => (
        <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.7) % 4}s` }} />
      ))}
    </div>
  );
}

/** Comemoração (01/01–07/01): fogos grandes e coloridos concentrados no topo. */
function BigFireworks() {
  const C = ['#ffd76a', '#ff6b8b', '#7ad8ff', '#b7f28a', '#d7a2ff', '#ffb35c', '#fff1b8', '#ff6b8b', '#7ad8ff'];
  const P: [number, number][] = [[14, 8], [50, 4], [84, 9], [30, 17], [70, 16], [8, 26], [92, 25], [40, 28], [62, 27]];
  return (
    <div className="hd-fw hd-fw-big" aria-hidden>
      {P.map(([x, y], i) => (
        <span key={i} className="hd-burst" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.67) % 6}s`, ['--fw' as string]: C[i] }}>
          {Array.from({ length: 16 }, (_, k) => (
            <i key={k} style={{ transform: `rotate(${k * 22.5}deg)` }} />
          ))}
          <b />
        </span>
      ))}
    </div>
  );
}

/** Canto do Ano Novo (no lugar do boneco): duas taças brindando na frente de um leque de cartas "2027". */
function NewYearCorner({ year }: { year: number }) {
  const ink = '#1a1410';
  const digits = String(year).split('');
  const flute = (
    <>
      <path d="M-8 0 L8 0 Q7.2 24 1.6 34 L1.6 55 Q2 58 10 60 L-10 60 Q-2 58 -1.6 55 L-1.6 34 Q-7.2 24 -8 0 Z" fill="rgba(255,255,255,.22)" stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M-7.2 7 L7.2 7 Q6.4 23 1.2 32 L-1.2 32 Q-6.4 23 -7.2 7 Z" fill="url(#nyWine)" />
      <path d="M-7.2 7 Q0 9.5 7.2 7" stroke="#fff6cf" strokeWidth="1.4" fill="none" />
      <path d="M-5 3 Q-5.4 16 -2.4 26" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity=".75" />
      <circle className="ny-bub" cx="-1.5" cy="26" r="1" fill="#fff8dc" />
      <circle className="ny-bub b2" cx="1.8" cy="24" r=".8" fill="#fff8dc" />
      <circle className="ny-bub b3" cx="0" cy="29" r=".9" fill="#fff8dc" />
    </>
  );
  return (
    <svg className="hd-snowman hd-nycorner" viewBox="0 0 120 130" aria-hidden>
      <defs>
        <linearGradient id="nyWine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a3" />
          <stop offset="1" stopColor="#e2a92e" />
        </linearGradient>
        <linearGradient id="nyCard" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#f1e3c0" />
        </linearGradient>
        <linearGradient id="nyGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset=".5" stopColor="#e7b84a" />
          <stop offset="1" stopColor="#9c6b14" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="124" rx="50" ry="5.5" fill="rgba(0,0,0,.32)" />
      {/* taças brindando */}
      <g transform="translate(74 34) rotate(14) scale(.92)">{flute}</g>
      <g transform="translate(93 34) rotate(-14) scale(.92)">{flute}</g>
      {/* leque de cartas com o ano */}
      <g transform="translate(40 126)">
        {digits.map((d, i) => (
          <g key={i} transform={`rotate(${(i - 1.5) * 21}) translate(-13 -54)`}>
            <rect width="26" height="38" rx="3" fill="url(#nyCard)" stroke={ink} strokeWidth="2" />
            <rect x="2.2" y="2.2" width="21.6" height="33.6" rx="2" fill="none" stroke="url(#nyGold)" strokeWidth="1.4" />
            <text x="4" y="17" fontSize="15" fontWeight="800" fill={i % 2 ? '#c8202f' : ink} fontFamily="Oswald, system-ui, sans-serif">{d}</text>
          </g>
        ))}
      </g>
      {/* tim-tim: estrela e respingos */}
      <g className="ny-clink" transform="translate(83.5 27)">
        <path d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z" fill="#fff4c2" stroke="#e2a92e" strokeWidth="1" />
        <path d="M-6 -11 Q-9 -16 -12 -15 M6 -11 Q9 -16 12 -15 M0 -12 L0 -18" stroke="#ffe08a" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <circle cx="-13" cy="-9" r="1.4" fill="#ffe08a" />
        <circle cx="13" cy="-9" r="1.4" fill="#ffe08a" />
      </g>
    </svg>
  );
}

/** Chão do Ano Novo: brilho dourado e confete caído (no lugar da neve). */
function GoldGround() {
  const C = ['#ffd76a', '#f3c24a', '#fff1b8', '#e0a93a', '#ff6b8b', '#7ad8ff'];
  return (
    <div className="hd-gground" aria-hidden>
      {Array.from({ length: 26 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 97 + 1}%`, bottom: `${6 + ((i * 13) % 30)}px`, background: C[i % C.length], transform: `rotate(${(i * 47) % 180}deg)` }} />
      ))}
    </div>
  );
}

/** Pedido 192: faixa do Ano Novo — contagem regressiva até 01/01 00:00 (Brasília) ou "Feliz <ano>". */
export function NewYearBanner({ kind }: { kind: 'anonovo' | 'feliz' }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const { y, m } = brt(now);
  if (kind === 'feliz') {
    const year = m === 0 ? y : y + 1;
    return (
      <div className="ny-banner ny-feliz" role="status">
        <span className="ny-feliz-t">Feliz {year}!</span>
      </div>
    );
  }
  const target = newYearAt(y + 1);
  const left = Math.max(0, target.getTime() - now.getTime());
  const parts: [number, string][] = [
    [Math.floor(left / 86400000), 'dias'],
    [Math.floor((left % 86400000) / 3600000), 'horas'],
    [Math.floor((left % 3600000) / 60000), 'min'],
    [Math.floor((left % 60000) / 1000), 'seg'],
  ];
  return (
    <div className="ny-banner ny-count" role="timer" aria-label={`Faltam ${parts[0][0]} dias e ${parts[1][0]} horas para ${y + 1}`}>
      <small>Contagem para {y + 1}</small>
      <span className="ny-digits tabnum">
        {parts.map(([v, l], i) => (
          <span key={l} className="ny-cell">
            <b>{i === 0 ? v : String(v).padStart(2, '0')}</b>
            <em>{l}</em>
          </span>
        ))}
      </span>
    </div>
  );
}

/** Camada de fundo da home. `lite` (só para comparação): neve caindo + boneco. */
export function HomeDecor({ kind, lite = false }: { kind: DecorKind; lite?: boolean }) {
  if (kind === 'natal')
    return (
      <div className={`home-decor hd-natal ${lite ? 'hd-lite' : ''}`} aria-hidden>
        <SnowLayers />
        {!lite && <SnowGround />}
        <div className="hd-snowman-wrap">
          <Snowman />
        </div>
      </div>
    );
  if (kind === 'anonovo')
    return (
      <div className={`home-decor hd-ny hd-anonovo ${lite ? 'hd-lite' : ''}`} aria-hidden>
        <Sparkles />
        <Confetti colors={['#ffd76a', '#f3c24a', '#fff1b8', '#e8e8f0']} n={12} />
        {!lite && <GoldGround />}
        <div className="hd-snowman-wrap">
          <NewYearCorner year={brt(new Date()).y + 1} />
        </div>
      </div>
    );
  if (kind === 'feliz')
    return (
      <div className={`home-decor hd-ny hd-feliz ${lite ? 'hd-lite' : ''}`} aria-hidden>
        <SoftFireworks />
        <BigFireworks />
        <Confetti colors={['#ffd76a', '#ff6b8b', '#7ad8ff', '#b7f28a', '#fff1b8']} n={18} />
        {!lite && <GoldGround />}
        <div className="hd-snowman-wrap">
          <NewYearCorner year={brt(new Date()).y} />
        </div>
      </div>
    );
  if (kind === 'reveillon')
    return (
      <div className="home-decor hd-reveillon" aria-hidden>
        <Confetti colors={['#ffd76a', '#f3c24a', '#fff1b8', '#e0a93a']} n={14} />
        <SoftFireworks />
      </div>
    );
  return (
    <div className="home-decor hd-carnaval" aria-hidden>
      <Confetti colors={['#ff4f8b', '#ffd23f', '#3bceac', '#7b61ff', '#ff8c42']} n={16} serpentina />
    </div>
  );
}
