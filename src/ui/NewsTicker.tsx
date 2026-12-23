import { memo, useLayoutEffect, useRef } from 'react';
import type { EventNews } from '../state/event';

/** Pedido 123: letreiro de notícias da tela inicial (rola da direita para a esquerda, como rodapé de jornal).
 *  Cor temática pelo evento em curso; com efeitos reduzidos o texto fica parado. */
type Props = { items: EventNews[]; onOpen: () => void; reduced?: boolean; badge?: boolean };
const PX_PER_S = 55;

/** Pedido 165: rolagem fluida — só transform (translate3d) num laço contínuo com o texto duplicado,
 *  velocidade constante (duração medida uma vez pela largura) e sem re-render enquanto rola (memo pelo conteúdo). */
export const NewsTicker = memo(NewsTickerInner, (a, b) =>
  a.reduced === b.reduced && a.badge === b.badge && a.items.length === b.items.length && a.items.every((x, i) => x.text === b.items[i].text && x.phase === b.items[i].phase && x.current === b.items[i].current));

function NewsTickerInner({ items, onOpen, reduced, badge }: Props) {
  const runRef = useRef<HTMLSpanElement>(null);
  const trackRef = useRef<HTMLSpanElement>(null);
  const sig = items.map((i) => i.text).join('|');
  // pedido 174: mede a largura UMA vez (de novo só se o texto mudar) e grava direto no elemento — sem estado,
  // sem re-render. Larguras em px inteiros (o laço emenda exato) e a animação só começa depois de medida.
  useLayoutEffect(() => {
    const run = runRef.current, track = trackRef.current;
    if (!run || !track || reduced) return;
    track.classList.remove('go');
    track.style.removeProperty('--nt-w');
    const w = Math.ceil(run.getBoundingClientRect().width);
    if (!w) return;
    track.style.setProperty('--nt-w', `${w}px`);
    track.style.setProperty('--nt-dur', `${Math.max(8, w / PX_PER_S).toFixed(2)}s`);
    void track.offsetWidth; // reinicia do zero quando o texto muda
    track.classList.add('go');
  }, [sig, reduced]);
  if (!items.length) return null;
  const theme = (items.find((i) => i.current) ?? items[0]).phase;
  const line = items.map((i, k) => (
    <span key={k} className={`nt-item nt-${i.phase}`}>
      <i className="nt-dot" aria-hidden />
      {i.text}
    </span>
  ));
  return (
    <button className={`news-ticker nt-theme-${theme} ${reduced ? 'still' : ''}`} onClick={() => onOpen()} aria-label={items.map((i) => i.text).join('. ')}>
      <span className="nt-track" aria-hidden ref={trackRef}>
        <span className="nt-run" ref={runRef}>{line}</span>
        {!reduced && <span className="nt-run">{line}</span>}
      </span>
      {badge && <span className="dot-new" aria-label="Prêmio do evento para resgatar" />}
    </button>
  );
}
