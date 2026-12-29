import { useRef, useState } from 'react';
import { ADDRESS, DISH, HOME_DISHES, IMG, SMALL, money } from '../menu.js';
import { rise } from '../motion.js';
import { Pin } from '../icons.jsx';

export default function Home({ app }) {
  const hero = useRef(null), [viewIn] = useState(() => rise(0, 14));
  return (
    <div className="view" ref={viewIn}>
      <div className="page">
        <div className="address">
          <span className="round"><Pin /></span>
          <div><small>Delivering to</small><strong>{ADDRESS}</strong></div>
        </div>
        <div className="hero">
          <h1>Your plate,<br /><span>your way</span></h1>
          <div className="hero-card">
            <img className="hero-plate" src={IMG.plate} alt="" />
            <img className="hero-food" ref={hero} src={IMG.whole} alt="Whole charcoal-grilled chicken on a white plate, seen from above" />
            <div className="hero-foot">
              <div><b>Charcoal chicken</b><span>From {money(DISH.quarter.p)}</span></div>
              <button className="pill" onClick={() => app.open('whole', hero.current)}>Pick your plate</button>
            </div>
          </div>
        </div>
        <div className="row-head">
          <h2>Also from the kitchen</h2>
          <button className="link" onClick={app.goMenu}>See menu</button>
        </div>
        <div className="shelf">
          {HOME_DISHES.map((id) => (
            <button key={id} className="shelf-card" onClick={(e) => app.open(id, e.currentTarget.querySelector('img'))}>
              <img src={SMALL[id]} alt="" />
              <span><b>{DISH[id].n}</b><span>{money(DISH[id].p)}</span></span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
