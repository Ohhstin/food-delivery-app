import { useState } from 'react';
import { DISH, EXTRA, SMALL, boxTotal, money } from '../menu.js';
import { rise } from '../motion.js';
import { Back } from '../icons.jsx';

const Row = ({ img, name, qty, price }) => (
  <div className="line"><span className="thumb"><img src={img} alt="" /></span><b>{name}{qty > 1 && <i> ×{qty}</i>}</b><span>{money(price)}</span></div>
);

export default function BagScreen({ app }) {
  const { bag } = app.state, any = bag.length > 0, [viewIn] = useState(() => rise(0, 14));
  return (
    <div className="bag" ref={viewIn}>
      <button className="round back" onClick={app.back} aria-label="Back"><Back /></button>
      <h1>{any ? 'Boxed up,' : 'Your bag'}<br /><span>{any ? 'in your bag' : 'is empty'}</span></h1>
      <div className="boxes">
        {[...bag].reverse().map((b) => (
          <div key={b.key} className="bag-box">
            <Row img={SMALL[b.main]} name={DISH[b.main].n} price={DISH[b.main].p} />
            {b.extras.map((g) => <Row key={g.id} img={SMALL[g.id]} name={EXTRA[g.id].n} qty={g.q} price={EXTRA[g.id].p * g.q} />)}
            <button className="link" onClick={() => app.removeBox(b.key)}>Remove box</button>
          </div>
        ))}
      </div>
      <div className="bag-foot">
        {any && <div className="total"><span>Total</span><strong>{money(bag.reduce((t, b) => t + boxTotal(b), 0))}</strong></div>}
        <button className="pill big" onClick={app.goMenu}>{any ? 'Add another plate' : 'See the menu'}</button>
      </div>
    </div>
  );
}
