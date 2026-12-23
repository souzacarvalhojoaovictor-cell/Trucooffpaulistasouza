/**
 * Pedido 135: decoração da home por evento, discreta. Só transform/opacity nas animações;
 * com efeitos reduzidos tudo fica parado. Sem evento, a home fica limpa (não renderiza nada).
 *  - natal: neve leve em 3 camadas, neve acumulada no pé da tela, boneco de neve com mão de truco,
 *    montinhos de neve nos botões e gorro de Papai Noel numa carta do fundo (os dois últimos via classes no .screen);
 *  - reveillon: confete dourado e fogos discretos;
 *  - carnaval: serpentina e confete.
 */
export type DecorKind = 'natal' | 'reveillon' | 'carnaval';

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

export function decorFor(evPhase: 'natal' | 'reveillon' | 'fora', now: Date): DecorKind | null {
  if (evPhase !== 'fora') return evPhase;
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
  return (
    <svg className="hd-snowman" viewBox="0 0 90 110" aria-hidden>
      {/* braço esquerdo (galho) */}
      <path d="M22 62 L6 52 M12 56 L8 48" stroke="#5a3a1e" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* corpo */}
      <circle cx="40" cy="80" r="24" fill="#f4f8ff" stroke={ink} strokeWidth="3" />
      <circle cx="40" cy="44" r="17" fill="#f4f8ff" stroke={ink} strokeWidth="3" />
      <circle cx="40" cy="72" r="2.4" fill={ink} />
      <circle cx="40" cy="83" r="2.4" fill={ink} />
      {/* rosto */}
      <circle cx="34" cy="42" r="2.2" fill={ink} />
      <circle cx="46" cy="42" r="2.2" fill={ink} />
      <path d="M40 46 L52 49 L40 50 Z" fill="#f08a24" stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M33 53 Q40 57 47 53" stroke={ink} strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* cachecol */}
      <path d="M25 58 Q40 64 55 58 L55 63 Q40 69 25 63 Z" fill="#c8202f" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
      {/* gorro de Papai Noel */}
      <path d="M24 32 Q30 10 54 14 Q62 18 64 30 Q50 26 24 32 Z" fill="#d3222f" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M22 32 Q40 25 58 30 L58 36 Q40 31 22 38 Z" fill="#fff" stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="66" cy="31" r="5" fill="#fff" stroke={ink} strokeWidth="2.2" />
      {/* braço direito + mão de truco (3 cartas em leque) */}
      <path d="M58 62 L70 54" stroke="#5a3a1e" strokeWidth="3" strokeLinecap="round" fill="none" />
      <g transform="translate(72 48)">
        {[-22, 0, 22].map((r, i) => (
          <g key={i} transform={`rotate(${r}) translate(-6 -18)`}>
            <rect width="12" height="17" rx="2" fill="#fbf6ea" stroke={ink} strokeWidth="1.6" />
            <text x="6" y="12" textAnchor="middle" fontSize="8" fontWeight="700" fill={i === 1 ? '#c8202f' : ink}>{['♣', '♥', '♠'][i]}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Neve acumulada no pé da tela, de ponta a ponta. */
function SnowGround() {
  return (
    <svg className="hd-ground" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden>
      <path d="M0 9 Q8 4 16 8 T32 7 T50 9 T68 6 T84 8 T100 6 L100 20 L0 20 Z" fill="#eef5ff" />
      <path d="M0 9 Q8 4 16 8 T32 7 T50 9 T68 6 T84 8 T100 6" fill="none" stroke="rgba(150,180,210,.55)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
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

/** Camada de fundo da home. `lite` (só para comparação): neve caindo + boneco. */
export function HomeDecor({ kind, lite = false }: { kind: DecorKind; lite?: boolean }) {
  if (kind === 'natal')
    return (
      <div className={`home-decor hd-natal ${lite ? 'hd-lite' : ''}`} aria-hidden>
        <SnowLayers />
        {!lite && <SnowGround />}
        <div className="hd-snowman-wrap">
          {lite && <i className="hd-mound" />}
          <Snowman />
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
