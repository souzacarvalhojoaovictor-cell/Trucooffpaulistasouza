/**
 * Arte do ícone do app (direção Cassino Clássico), em SVG 512×512.
 * Três opções: 'leque' (Zap em leque), 'monograma' (T dourado com paus), 'ficha' (ficha de cassino com paus).
 * full: quadrado cheio sem transparência (iOS/maskable); o conteúdo fica dentro da zona segura.
 */
const CLUB = (cx, cy, s, fill) => {
  // paus: três círculos + haste, em caixa de ~s de altura
  const r = s * 0.24;
  return `<g fill="${fill}">
    <circle cx="${cx}" cy="${cy - s * 0.2}" r="${r}"/>
    <circle cx="${cx}" cy="${cy + s * 0.04}" r="${r * 0.55}"/>
    <circle cx="${cx - s * 0.25}" cy="${cy + s * 0.1}" r="${r}"/>
    <circle cx="${cx + s * 0.25}" cy="${cy + s * 0.1}" r="${r}"/>
    <path d="M${cx} ${cy - s * 0.12} C ${cx - s * 0.02} ${cy + s * 0.25}, ${cx - s * 0.1} ${cy + s * 0.42}, ${cx - s * 0.2} ${cy + s * 0.5} L ${cx + s * 0.2} ${cy + s * 0.5} C ${cx + s * 0.1} ${cy + s * 0.42}, ${cx + s * 0.02} ${cy + s * 0.25}, ${cx} ${cy - s * 0.12} Z"/>
  </g>`;
};

const DEFS = `
<defs>
  <radialGradient id="felt" cx="50%" cy="42%" r="70%">
    <stop offset="0" stop-color="#1f6e4c"/>
    <stop offset="0.55" stop-color="#0f3d2e"/>
    <stop offset="1" stop-color="#05170f"/>
  </radialGradient>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" stitchTiles="stitch"/>
    <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.5 0"/>
    <feComposite in2="SourceGraphic" operator="in"/>
  </filter>
  <linearGradient id="gold" x1="0" y1="0" x2="0.35" y2="1">
    <stop offset="0" stop-color="#fff2c2"/>
    <stop offset="0.25" stop-color="#f3d98b"/>
    <stop offset="0.55" stop-color="#c9a04a"/>
    <stop offset="0.8" stop-color="#8a6a25"/>
    <stop offset="1" stop-color="#e8c873"/>
  </linearGradient>
  <linearGradient id="goldDeep" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f6dc8e"/>
    <stop offset="0.5" stop-color="#b8892f"/>
    <stop offset="1" stop-color="#6e5018"/>
  </linearGradient>
  <linearGradient id="ivory" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fffaf0"/>
    <stop offset="1" stop-color="#ead9b6"/>
  </linearGradient>
  <linearGradient id="wine" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#a42a3a"/>
    <stop offset="1" stop-color="#5a1220"/>
  </linearGradient>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#ffd76a" stop-opacity="0.75"/>
    <stop offset="1" stop-color="#ffd76a" stop-opacity="0"/>
  </radialGradient>
  <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity="0.55"/>
  </filter>
  <filter id="emboss" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0" dy="-2" stdDeviation="0.5" flood-color="#fff6d0" flood-opacity="0.7"/>
    <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity="0.6"/>
  </filter>
  <pattern id="backPat" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="18" height="18" fill="none"/>
    <path d="M0 9h18M9 0v18" stroke="#e3c47a" stroke-opacity="0.35" stroke-width="2"/>
  </pattern>
</defs>`;

/** Fundo de feltro + vinheta + borda dourada. */
function base(full) {
  const r = full ? 0 : 112;
  return `
  <rect width="512" height="512" rx="${r}" fill="url(#felt)"/>
  <rect width="512" height="512" rx="${r}" fill="#000" filter="url(#grain)" opacity="0.55"/>
  <rect width="512" height="512" rx="${r}" fill="url(#vig)"/>
  <rect x="26" y="26" width="460" height="460" rx="${full ? 92 : 90}" fill="none" stroke="url(#gold)" stroke-width="14"/>
  <rect x="42" y="42" width="428" height="428" rx="${full ? 78 : 76}" fill="none" stroke="#e3c47a" stroke-opacity="0.45" stroke-width="2.5"/>`;
}
const VIG = `<defs><radialGradient id="vig" cx="50%" cy="45%" r="65%"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.6"/></radialGradient></defs>`;

function card(x, y, w, h, rot, inner) {
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h})" filter="url(#shadow)">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.1}" ${inner.back ? 'fill="url(#wine)"' : 'fill="url(#ivory)"'} stroke="${inner.back ? '#e3c47a' : '#c9a04a'}" stroke-width="${inner.zap ? 6 : 3}"/>
    ${inner.body}
  </g>`;
}

function leque() {
  const W = 196, H = 274, X = 256 - W / 2 + 14, Y = 104;
  const back = (rot) =>
    card(X, Y, W, H, rot, {
      back: true,
      body: `<rect x="${X + 12}" y="${Y + 12}" width="${W - 24}" height="${H - 24}" rx="10" fill="url(#backPat)" stroke="#e3c47a" stroke-opacity="0.6" stroke-width="2"/>`,
    });
  const idx = (tx, ty, rot) => `<g transform="translate(${tx} ${ty}) rotate(${rot})">
      <text x="0" y="0" text-anchor="middle" font-family="Playfair Display" font-weight="900" font-size="58" fill="#121512">4</text>
      ${CLUB(0, 26, 32, '#121512')}
    </g>`;
  const zapBody = `
    ${idx(X + 32, Y + 54, 0)}
    ${idx(X + W - 32, Y + H - 54, 180)}
    ${CLUB(X + W / 2, Y + H / 2 + 4, 118, '#121512')}`;
  return `
    <ellipse cx="270" cy="250" rx="200" ry="180" fill="url(#glow)"/>
    ${back(-26)}${back(-13)}
    ${card(X, Y, W, H, 8, { zap: true, body: zapBody })}
    <g transform="translate(392 112)">
      <path d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7 Z" fill="#fff4c8"/>
    </g>`;
}

function monograma() {
  return `
    <ellipse cx="256" cy="256" rx="180" ry="180" fill="url(#glow)" opacity="0.45"/>
    <circle cx="256" cy="256" r="168" fill="#0b2a1e" stroke="url(#gold)" stroke-width="8"/>
    <circle cx="256" cy="256" r="152" fill="none" stroke="#e3c47a" stroke-opacity="0.4" stroke-width="2" stroke-dasharray="3 7"/>
    <g filter="url(#emboss)">
      <text x="256" y="356" text-anchor="middle" font-family="Playfair Display" font-weight="900" font-size="300" fill="url(#goldDeep)" stroke="#fff0b8" stroke-opacity="0.5" stroke-width="2">T</text>
    </g>
    <g filter="url(#emboss)">${CLUB(256, 300, 88, 'url(#wine)')}</g>
`;
}

function ficha() {
  // ficha de cassino: anel vinho com listras marfim, centro de feltro com paus dourado
  const stripes = Array.from({ length: 8 }, (_, i) => {
    const a = (i * 45 * Math.PI) / 180;
    const x = 256 + Math.cos(a) * 160, y = 256 + Math.sin(a) * 160;
    return `<rect x="${x - 15}" y="${y - 30}" width="30" height="60" rx="5" fill="#f5ebd7" transform="rotate(${i * 45 + 90} ${x} ${y})"/>`;
  }).join('');
  return `
    <g filter="url(#shadow)">
      <circle cx="256" cy="256" r="192" fill="url(#wine)" stroke="url(#gold)" stroke-width="8"/>
      ${stripes}
      <circle cx="256" cy="256" r="124" fill="url(#felt)" stroke="url(#gold)" stroke-width="8"/>
      <circle cx="256" cy="256" r="108" fill="none" stroke="#e3c47a" stroke-opacity="0.55" stroke-width="2" stroke-dasharray="2 6"/>
    </g>
    <g filter="url(#emboss)">${CLUB(256, 250, 150, 'url(#goldDeep)')}</g>`;
}

// ---- opções novas (pedido 50) ----
const HEART = (cx, cy, s, fill) => `<path fill="${fill}" d="M${cx} ${cy + s * 0.45} C ${cx - s * 0.6} ${cy + s * 0.05}, ${cx - s * 0.55} ${cy - s * 0.45}, ${cx - s * 0.25} ${cy - s * 0.45} C ${cx - s * 0.08} ${cy - s * 0.45}, ${cx} ${cy - s * 0.3}, ${cx} ${cy - s * 0.2} C ${cx} ${cy - s * 0.3}, ${cx + s * 0.08} ${cy - s * 0.45}, ${cx + s * 0.25} ${cy - s * 0.45} C ${cx + s * 0.55} ${cy - s * 0.45}, ${cx + s * 0.6} ${cy + s * 0.05}, ${cx} ${cy + s * 0.45} Z"/>`;
const DIAMOND = (cx, cy, s, fill) => `<path fill="${fill}" d="M${cx} ${cy - s * 0.5} L ${cx + s * 0.36} ${cy} L ${cx} ${cy + s * 0.5} L ${cx - s * 0.36} ${cy} Z"/>`;
const SPADE = (cx, cy, s, fill) => `<g fill="${fill}"><path d="M${cx} ${cy - s * 0.5} C ${cx - s * 0.6} ${cy - s * 0.05}, ${cx - s * 0.55} ${cy + s * 0.35}, ${cx - s * 0.25} ${cy + s * 0.35} C ${cx - s * 0.1} ${cy + s * 0.35}, ${cx - s * 0.03} ${cy + s * 0.25}, ${cx} ${cy + s * 0.15} C ${cx + s * 0.03} ${cy + s * 0.25}, ${cx + s * 0.1} ${cy + s * 0.35}, ${cx + s * 0.25} ${cy + s * 0.35} C ${cx + s * 0.55} ${cy + s * 0.35}, ${cx + s * 0.6} ${cy - s * 0.05}, ${cx} ${cy - s * 0.5} Z"/><path d="M${cx} ${cy + s * 0.1} C ${cx - s * 0.02} ${cy + s * 0.3}, ${cx - s * 0.08} ${cy + s * 0.42}, ${cx - s * 0.18} ${cy + s * 0.5} L ${cx + s * 0.18} ${cy + s * 0.5} C ${cx + s * 0.08} ${cy + s * 0.42}, ${cx + s * 0.02} ${cy + s * 0.3}, ${cx} ${cy + s * 0.1} Z"/></g>`;
const SUIT = { p: CLUB, c: HEART, e: SPADE, o: DIAMOND };
const INK = { p: '#121512', e: '#121512', c: '#b3202f', o: '#c0392b' };
/** Carta de frente com índice e naipe grande. */
function face(x, y, w, h, rot, rank, suit, opt = {}) {
  const f = INK[suit];
  const body = `
    <text x="${x + w * 0.17}" y="${y + h * 0.2}" text-anchor="middle" font-family="Playfair Display" font-weight="900" font-size="${w * 0.27}" fill="${f}">${rank}</text>
    ${SUIT[suit](x + w * 0.17, y + h * 0.3, w * 0.15, f)}
    ${SUIT[suit](x + w / 2, y + h * 0.56, w * 0.56, f)}`;
  return card(x, y, w, h, rot, { zap: opt.zap, body });
}
/** Raios dourados atrás. */
const RAYS = (cx, cy, r, n = 16, op = 0.35) => `<g opacity="${op}">${Array.from({ length: n }, (_, i) => `<path d="M${cx} ${cy} L ${cx + Math.cos(((i * 360) / n - 4) * Math.PI / 180) * r} ${cy + Math.sin(((i * 360) / n - 4) * Math.PI / 180) * r} L ${cx + Math.cos(((i * 360) / n + 4) * Math.PI / 180) * r} ${cy + Math.sin(((i * 360) / n + 4) * Math.PI / 180) * r} Z" fill="#ffd76a"/>`).join('')}</g>`;
const SPARK = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7 Z" fill="#fff4c8"/>`;

/** Opção A: o Zap sozinho, em pé, com raios e brilho. */
function zap() {
  const W = 220, H = 308;
  return `
    ${RAYS(256, 250, 230, 18, 0.3)}
    <ellipse cx="256" cy="256" rx="190" ry="190" fill="url(#glow)" opacity="0.8"/>
    ${face(256 - W / 2, 102, W, H, -6, '4', 'p', { zap: true })}
    ${SPARK(392, 120, 1.1)}${SPARK(128, 392, 0.7)}`;
}
/** Opção B: as 4 manilhas em leque (Zap, Copas, Espadilha, Pica-fumo). */
function manilhas() {
  const W = 150, H = 212, X = 256 - W / 2, Y = 126;
  return `
    <ellipse cx="256" cy="270" rx="210" ry="170" fill="url(#glow)" opacity="0.6"/>
    ${face(X, Y, W, H, -36, '4', 'o')}
    ${face(X, Y, W, H, -12, 'A', 'e')}
    ${face(X, Y, W, H, 12, '7', 'c')}
    ${face(X, Y, W, H, 36, '4', 'p', { zap: true })}
    <rect x="120" y="392" width="272" height="44" rx="22" fill="url(#wine)" stroke="url(#gold)" stroke-width="4"/>
    <text x="256" y="424" text-anchor="middle" font-family="Playfair Display" font-weight="900" font-size="30" letter-spacing="3" fill="url(#gold)">MANILHAS</text>`;
}
/** Opção C: o grito "TRUCO!" num balão dourado sobre a mesa, com cartas atrás. */
function grito() {
  const W = 130, H = 182;
  return `
    ${RAYS(256, 236, 240, 20, 0.22)}
    ${face(120, 236, W, H, -18, '7', 'c')}
    ${face(262, 236, W, H, 18, '4', 'p', { zap: true })}
    <g filter="url(#shadow)">
      <path d="M96 128 Q96 84 140 84 L372 84 Q416 84 416 128 L416 208 Q416 252 372 252 L300 252 L256 300 L240 252 L140 252 Q96 252 96 208 Z" fill="url(#wine)" stroke="url(#gold)" stroke-width="8"/>
    </g>
    <g filter="url(#emboss)">
      <text x="256" y="196" text-anchor="middle" font-family="Playfair Display" font-weight="900" font-size="72" letter-spacing="1" fill="url(#gold)" textLength="280" lengthAdjust="spacingAndGlyphs">TRUCO!</text>
    </g>
    ${SPARK(420, 92, 0.8)}`;
}

// ---- ícone de Natal (pedido 51): a mesma ficha, enfeitada ----
const SNOWFLAKE = (x, y, r, op = 0.9) => `<g transform="translate(${x} ${y})" stroke="#ffffff" stroke-opacity="${op}" stroke-width="${r * 0.16}" stroke-linecap="round">${[0, 60, 120].map((a) => `<g transform="rotate(${a})"><path d="M0 ${-r} V${r}"/><path d="M${-r * 0.3} ${-r * 0.7} L0 ${-r * 0.45} L${r * 0.3} ${-r * 0.7}"/><path d="M${-r * 0.3} ${r * 0.7} L0 ${r * 0.45} L${r * 0.3} ${r * 0.7}"/></g>`).join('')}</g>`;
const SNOWS = (op = 0.8) => [[96, 120, 12], [418, 104, 10], [440, 300, 8], [78, 330, 9], [400, 424, 11], [120, 430, 7], [256, 56, 7]].map(([x, y, r]) => SNOWFLAKE(x, y, r, op)).join('');
const HAT = (x, y, w, rot = -18) => `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#shadow)">
  <path d="M${-w * 0.5} 0 C ${-w * 0.35} ${-w * 0.55}, ${w * 0.1} ${-w * 0.95}, ${w * 0.62} ${-w * 0.62} C ${w * 0.3} ${-w * 0.55}, ${w * 0.38} ${-w * 0.25}, ${w * 0.5} 0 Z" fill="#d42a3a"/>
  <path d="M${-w * 0.2} ${-w * 0.45} C ${0} ${-w * 0.7}, ${w * 0.3} ${-w * 0.8}, ${w * 0.55} ${-w * 0.62}" fill="none" stroke="#8e1420" stroke-width="${w * 0.05}" opacity="0.6"/>
  <circle cx="${w * 0.66}" cy="${-w * 0.62}" r="${w * 0.13}" fill="#fff"/>
  <rect x="${-w * 0.58}" y="${-w * 0.1}" width="${w * 1.16}" height="${w * 0.24}" rx="${w * 0.12}" fill="#fff"/>
</g>`;
const HOLLY = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#shadow)">
  <path d="M0 0 C -20 -6, -40 -4, -62 -18 C -56 -8, -60 2, -66 8 C -54 8, -48 14, -46 24 C -36 14, -22 10, 0 0 Z" fill="#2f8a4a" stroke="#174d28" stroke-width="2"/>
  <path d="M0 0 C 20 -6, 40 -4, 62 -18 C 56 -8, 60 2, 66 8 C 54 8, 48 14, 46 24 C 36 14, 22 10, 0 0 Z" fill="#2f8a4a" stroke="#174d28" stroke-width="2"/>
  <circle cx="-9" cy="-6" r="10" fill="#d42a3a"/><circle cx="9" cy="-6" r="10" fill="#c0202f"/><circle cx="0" cy="8" r="10" fill="#e0384a"/>
  <circle cx="-12" cy="-9" r="3" fill="#fff" opacity="0.7"/><circle cx="6" cy="-9" r="3" fill="#fff" opacity="0.7"/>
</g>`;
/** Ficha com cores trocadas (anel e listras) e naipe opcional. */
function chip({ ring = 'url(#wine)', stripe = '#f5ebd7', center = 'url(#felt)', club = 'url(#goldDeep)' } = {}) {
  const stripes = Array.from({ length: 8 }, (_, i) => {
    const a = (i * 45 * Math.PI) / 180;
    const x = 256 + Math.cos(a) * 160, y = 256 + Math.sin(a) * 160;
    return `<rect x="${x - 15}" y="${y - 30}" width="30" height="60" rx="5" fill="${stripe}" transform="rotate(${i * 45 + 90} ${x} ${y})"/>`;
  }).join('');
  return `<g filter="url(#shadow)">
      <circle cx="256" cy="256" r="192" fill="${ring}" stroke="url(#gold)" stroke-width="8"/>
      ${stripes}
      <circle cx="256" cy="256" r="124" fill="${center}" stroke="url(#gold)" stroke-width="8"/>
      <circle cx="256" cy="256" r="108" fill="none" stroke="#e3c47a" stroke-opacity="0.55" stroke-width="2" stroke-dasharray="2 6"/>
    </g>
    <g filter="url(#emboss)">${CLUB(256, 250, 150, club)}</g>`;
}
/** Natal 1: a ficha de sempre com gorro de Papai Noel no paus e neve. */
function natalGorro() {
  return `${SNOWS()}${chip()}${HAT(262, 166, 92, -12)}`;
}
/** Natal 2: ficha com listras vermelho-e-branco (bengala doce), azevinho no topo e neve. */
function natalAzevinho() {
  const stripes = Array.from({ length: 16 }, (_, i) => `<path d="M256 256 L ${256 + Math.cos((i * 22.5 * Math.PI) / 180) * 200} ${256 + Math.sin((i * 22.5 * Math.PI) / 180) * 200} L ${256 + Math.cos(((i * 22.5 + 11.25) * Math.PI) / 180) * 200} ${256 + Math.sin(((i * 22.5 + 11.25) * Math.PI) / 180) * 200} Z" fill="#fff"/>`).join('');
  return `${SNOWS()}
    <g filter="url(#shadow)">
      <clipPath id="ringClip"><circle cx="256" cy="256" r="192"/></clipPath>
      <circle cx="256" cy="256" r="192" fill="#c0202f"/>
      <g clip-path="url(#ringClip)">${stripes}</g>
      <circle cx="256" cy="256" r="192" fill="none" stroke="url(#gold)" stroke-width="8"/>
      <circle cx="256" cy="256" r="124" fill="url(#felt)" stroke="url(#gold)" stroke-width="8"/>
      <circle cx="256" cy="256" r="108" fill="none" stroke="#e3c47a" stroke-opacity="0.55" stroke-width="2" stroke-dasharray="2 6"/>
    </g>
    <g filter="url(#emboss)">${CLUB(256, 250, 150, 'url(#goldDeep)')}</g>
    ${HOLLY(256, 76, 1.25)}`;
}
/** Natal 3: a ficha vira bola de árvore (presilha dourada e fita) com neve caindo. */
function natalBola() {
  return `${SNOWS(0.9)}
    <path d="M256 40 Q 236 60 256 78 Q 276 60 256 40" fill="none" stroke="url(#gold)" stroke-width="5"/>
    <rect x="230" y="76" width="52" height="28" rx="6" fill="url(#gold)" stroke="#8a6a25" stroke-width="2"/>
    <path d="M236 84 h40 M236 91 h40 M236 98 h40" stroke="#8a6a25" stroke-width="1.5" opacity="0.6"/>
    <g transform="translate(256 276) scale(0.84) translate(-256 -256)">${chip({ ring: '#1c6b3e', stripe: '#f5ebd7', center: '#0b2a1e', club: 'url(#goldDeep)' })}</g>
    <ellipse cx="196" cy="196" rx="34" ry="18" transform="rotate(-40 196 196)" fill="#fff" opacity="0.18"/>`;
}

const ART = { leque, monograma, ficha, zap, manilhas, grito, natalGorro, natalAzevinho, natalBola };

function iconSvg(variant, { full = true } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${DEFS}${VIG}${base(full)}${ART[variant]()}</svg>`;
}

/** Só a ficha (fundo transparente), para a tela de abertura. */
function chipSvg(size = 512, variant = 'ficha') {
  const art = variant.startsWith('natal') ? ART[variant] : ficha;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 40 432 432" width="${size}" height="${size}">${DEFS}${VIG}${art()}</svg>`;
}

/** Tela de abertura: feltro com vinheta, ficha e o logo. Tamanho em pixels reais. */
function splashHtml(w, h, fonts, variant = 'ficha') {
  const u = Math.min(w, h * 0.6);
  return `<style>${fonts}
    html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden}
    body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${u * 0.05}px;
      background:radial-gradient(ellipse at 50% 42%,#1f6e4c 0%,#0f3d2e 50%,#05170f 100%)}
    .t{font-family:'Playfair Display';font-weight:900;font-size:${u * 0.2}px;line-height:1;letter-spacing:${u * 0.01}px;
      background:linear-gradient(180deg,#fff2c2,#f3d98b 30%,#c9a04a 60%,#8a6a25);-webkit-background-clip:text;color:transparent;
      filter:drop-shadow(0 ${u * 0.008}px ${u * 0.012}px rgba(0,0,0,.6))}
    .s{font-family:'Playfair Display';font-style:italic;font-weight:700;font-size:${u * 0.055}px;color:#f5ebd7;opacity:.85;letter-spacing:${u * 0.006}px}
    .c{margin-bottom:${u * 0.03}px}
  </style><div class="c">${chipSvg(Math.round(u * 0.5), variant)}</div><div class="t">TRUCO</div><div class="s">Paulista · Offline</div>`;
}

module.exports = { iconSvg, chipSvg, splashHtml, VARIANTS: Object.keys(ART) };
