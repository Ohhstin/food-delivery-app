import { useState } from 'react';
import { CATEGORIES, DISH, MENU_ORDER, SMALL, money } from '../menu.js';
import { rise } from '../motion.js';
import { Grid, Heart, Search } from '../icons.jsx';

export default function Menu({ app }) {
  const s = app.state, q = s.q.trim().toLowerCase(), [viewIn] = useState(() => rise(0, 14));
  const shown = MENU_ORDER.filter((id) => (s.saved ? s.fav[id] : (s.cat === 'all' || DISH[id].c === s.cat) && (!q || `${DISH[id].n} ${DISH[id].k}`.toLowerCase().includes(q))));
  return (
    <div className="view" ref={viewIn}>
      <div className="page">
        <div className="menu-head">
          <h1>{s.saved ? 'Saved' : 'Menu'}</h1>
          {!s.saved && (
            <label className="search">
              <Search />
              <input type="search" enterKeyHint="search" aria-label="Search the menu" placeholder="Search the menu" value={s.q} onChange={(e) => app.setState({ q: e.target.value })} />
            </label>
          )}
        </div>
        {!s.saved && (
          <div className="cats">
            {CATEGORIES.map(([id, name, img]) => (
              <button key={id} aria-pressed={s.cat === id} onClick={() => app.setState({ cat: id })}>
                <span>{img ? <img src={SMALL[img]} alt="" /> : <Grid />}</span>
                {name}
              </button>
            ))}
          </div>
        )}
        <div className="grid">
          {shown.map((id) => (
            <div key={id} className="dish">
              <button className="dish-open" onClick={(e) => app.open(id, e.currentTarget.querySelector('img'))}>
                <img src={SMALL[id]} alt="" />
                <b>{DISH[id].n}</b>
                <small>{DISH[id].k}</small>
                <strong>{money(DISH[id].p)}</strong>
              </button>
              <button className="heart" aria-pressed={!!s.fav[id]} aria-label={(s.fav[id] ? 'Unsave ' : 'Save ') + DISH[id].n} onClick={() => app.save(id)}><Heart on={!!s.fav[id]} /></button>
            </div>
          ))}
        </div>
        {!shown.length && <p className="empty">{s.saved ? 'Tap the heart on a dish to save it here.' : 'Nothing on the menu matches that.'}</p>}
      </div>
    </div>
  );
}
