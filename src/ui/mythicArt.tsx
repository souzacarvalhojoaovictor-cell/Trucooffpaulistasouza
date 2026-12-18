/**
 * Arte dos itens MÍTICOS (pedido 55): as animações mais caprichadas do jogo.
 * Paleta: carmim, ouro e brilho prismático (arco-íris passando por cima).
 */
import type { CSSProperties } from 'react';
import iconData from '../generated/icons.json';
import { avatarUrl } from '../state/catalog';
import { RIVALS } from '../state/rivals';

const ICONS = (iconData as { icons: Record<string, string> }).icons;
const Ico = ({ name, x, y, size, color, className }: { name: string; x: number; y: number; size: number; color: string; className?: string }) => (
  <svg className={className} x={x} y={y} width={size} height={size} viewBox="0 0 512 512" style={{ color }} dangerouslySetInnerHTML={{ __html: ICONS[name] ?? '' }} />
);

/** Verso mítico "Panteão dos Rivais": os 10 rivais em medalhões girando em volta da coroa de louros. */
export function PantheonBack() {
  return (
    <svg className="vk-back th-back myth-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id="pt-bg" cx="0.5" cy="0.45" r="0.85">
          <stop offset="0" stopColor="#8a0f26" />
          <stop offset="0.6" stopColor="#3a0410" />
          <stop offset="1" stopColor="#120006" />
        </radialGradient>
        <linearGradient id="pt-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="0.5" stopColor="#f0c040" />
          <stop offset="1" stopColor="#8a5a10" />
        </linearGradient>
        <clipPath id="pt-clip">
          <circle r="7" />
        </clipPath>
      </defs>
      <rect width="100" height="140" fill="url(#pt-bg)" />
      {/* raios dourados girando devagar */}
      <g className="pt-rays" transform="translate(50 70)">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d="M0 0 L3 -80 L-3 -80 Z" fill="#ffd76a" fillOpacity={i % 2 ? 0.05 : 0.11} transform={`rotate(${i * 22.5})`} />
        ))}
      </g>
      {/* anel de medalhões dos rivais */}
      <g transform="translate(50 70)">
        <g className="pt-ring">
          <circle r="33" fill="none" stroke="url(#pt-gold)" strokeWidth="0.8" strokeDasharray="2 2" />
          {RIVALS.map((r, i) => {
            const a = (i / RIVALS.length) * Math.PI * 2 - Math.PI / 2;
            return (
              <g key={r.id} transform={`translate(${(Math.cos(a) * 33).toFixed(2)} ${(Math.sin(a) * 33).toFixed(2)})`}>
                <g className="pt-medal">
                  <circle r="8.4" fill="#2a0610" stroke="url(#pt-gold)" strokeWidth="1.6" />
                  <image href={avatarUrl(r.avatar)} x="-7" y="-7" width="14" height="14" clipPath="url(#pt-clip)" />
                </g>
              </g>
            );
          })}
        </g>
        <Ico name="laurel-crown" x={-17} y={-17} size={34} color="#ffd76a" className="pt-crown" />
      </g>
      <text x="50" y="128" textAnchor="middle" fontSize="6.4" fontWeight="800" fill="url(#pt-gold)" letterSpacing="1.2" fontFamily="Georgia, serif">
        PANTEÃO
      </text>
      <g fill="none" stroke="url(#pt-gold)" strokeWidth="1.5">
        <rect x="4" y="4" width="92" height="132" rx="5" />
        <rect x="7" y="7" width="86" height="126" rx="3" strokeOpacity="0.55" strokeDasharray="3 2" />
      </g>
    </svg>
  );
}

/** Mesa mítica "Galeria das Lendas": quadros dourados nas bordas e holofote passando. */
export function GaleriaFx() {
  const frames = [
    [8, 10, 'crown'],
    [38, 6, 'laurel-crown'],
    [70, 10, 'imperial-crown'],
    [6, 74, 'laurels-trophy'],
    [80, 76, 'cut-diamond'],
  ] as const;
  return (
    <div className="tbfx galeria" aria-hidden>
      <i className="gl-spot" />
      {frames.map(([x, y, ic], i) => (
        <span key={i} className="gl-frame" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.9}s` } as CSSProperties}>
          <span dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 512 512">${ICONS[ic] ?? ICONS['laurel-crown'] ?? ''}</svg>` }} />
        </span>
      ))}
      <MythicDust n={14} />
    </div>
  );
}

/** Poeira prismática que sobe devagar: camada de toda mesa mítica. */
export function MythicDust({ n = 16 }: { n?: number }) {
  return (
    <div className="myth-dust" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37 + 7) % 100}%`, animationDelay: `${-(i * 1.13) % 7}s`, animationDuration: `${6 + (i % 5)}s`, ['--h' as string]: `${(i * 47) % 360}deg` } as CSSProperties} />
      ))}
    </div>
  );
}
