import { Bag } from '../icons.jsx';

export default function BagButton({ app, style }) {
  const s = app.state, n = s.bag.length, off = s.screen === 'bag';
  return (
    <button ref={(el) => { app.bagEl = el; }} className="round bag-button" onClick={app.goBag} aria-label={n ? `Bag, ${n} ${n === 1 ? 'box' : 'boxes'}` : 'Bag, empty'} style={{ ...style, opacity: off ? 0 : 1, visibility: off ? 'hidden' : 'visible', pointerEvents: off || s.screen === 'packing' ? 'none' : 'auto' }}>
      <Bag />
      {n > 0 && <span className="badge">{n}</span>}
    </button>
  );
}
