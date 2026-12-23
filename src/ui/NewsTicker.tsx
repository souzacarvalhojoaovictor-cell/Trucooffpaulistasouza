import { memo, useLayoutEffect, useRef, useState } from 'react';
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
  const [dur, setDur] = useState(0);
  const sig = items.map((i) => i.text).join('|');
  useLayoutEffect(() => {
    const w = runRef.current?.offsetWidth ?? 0;
    if (w) setDur(Math.max(8, w / PX_PER_S));
  }, [sig]);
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
      <span className="nt-track" aria-hidden style={dur ? ({ ['--nt-dur' as string]: `${dur.toFixed(2)}s` } as React.CSSProperties) : undefined}>
        <span className="nt-run" ref={runRef}>{line}</span>
        {!reduced && <span className="nt-run">{line}</span>}
      </span>
      {badge && <span className="dot-new" aria-label="Prêmio do evento para resgatar" />}
    </button>
  );
}
