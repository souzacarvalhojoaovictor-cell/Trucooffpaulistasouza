import type { EventNews } from '../state/event';

/** Pedido 123: letreiro de notícias da tela inicial (rola da direita para a esquerda, como rodapé de jornal).
 *  Cor temática pelo evento em curso; com efeitos reduzidos o texto fica parado. */
export function NewsTicker({ items, onOpen, reduced, badge }: { items: EventNews[]; onOpen: () => void; reduced?: boolean; badge?: boolean }) {
  if (!items.length) return null;
  const theme = (items.find((i) => i.current) ?? items[0]).phase;
  const line = items.map((i, k) => (
    <span key={k} className={`nt-item nt-${i.phase}`}>
      <i className="nt-dot" aria-hidden />
      {i.text}
    </span>
  ));
  return (
    <button className={`news-ticker nt-theme-${theme} ${reduced ? 'still' : ''}`} onClick={onOpen} aria-label={items.map((i) => i.text).join('. ')}>
      <span className="nt-track" aria-hidden>
        <span className="nt-run">{line}</span>
      </span>
      {badge && <span className="dot-new" aria-label="Prêmio do evento para resgatar" />}
    </button>
  );
}
