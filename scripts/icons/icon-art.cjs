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

const ART = { leque, monograma, ficha };

function iconSvg(variant, { full = true } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${DEFS}${VIG}${base(full)}${ART[variant]()}</svg>`;
}

/** Só a ficha (fundo transparente), para a tela de abertura. */
function chipSvg(size = 512) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 40 432 432" width="${size}" height="${size}">${DEFS}${VIG}${ficha()}</svg>`;
}

/** Tela de abertura: feltro com vinheta, ficha e o logo. Tamanho em pixels reais. */
function splashHtml(w, h, fonts) {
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
  </style><div class="c">${chipSvg(Math.round(u * 0.5))}</div><div class="t">TRUCO</div><div class="s">Paulista · Offline</div>`;
}

module.exports = { iconSvg, chipSvg, splashHtml, VARIANTS: Object.keys(ART) };
