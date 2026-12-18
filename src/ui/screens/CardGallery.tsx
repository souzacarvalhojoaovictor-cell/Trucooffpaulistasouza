/** Página só de desenvolvimento (/dev/cartas): todos os versos e frentes, para conferir bordas. */
import { CardBack, CardView } from '../CardView';
import { itemsOf } from '../../state/catalog';
import type { Card } from '../../engine/cards';

const C = (rank: Card['rank'], suit: Card['suit']) => ({ rank, suit }) as Card;

export function CardGallery() {
  const backs = itemsOf('back');
  const fronts = itemsOf('front');
  return (
    <div className="screen card-gallery" style={{ padding: 10, overflow: 'auto', height: '100%' }}>
      <h3>Versos ({backs.length})</h3>
      <div className="cg-grid backs">
        {backs.map((b) => (
          <figure key={b.id}>
            <div className="cg-card">
              <CardBack back={b.id} light />
            </div>
            <figcaption>{b.name}</figcaption>
          </figure>
        ))}
      </div>
      <h3>Frentes ({fronts.length})</h3>
      {fronts.map((f) => (
        <div key={f.id} className="cg-row">
          <b>{f.name}</b>
          <div className="cg-grid">
            {[C('K', 'o'), C('J', 'p'), C('7', 'c'), C('A', 'e')].map((c, i) => (
              <div key={i} className="cg-card">
                <CardView card={c} front={f.id} still />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
