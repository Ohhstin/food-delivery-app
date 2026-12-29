import { useEffect, useRef, useState } from 'react';
import { DISH, EXTRA, IMG, SIZES, SMALL, TABS, group, isChicken, money } from '../menu.js';
import { boxed as inBox, mainSpot, spot } from '../layout.js';
import { EASE, SPRING, calm, enter, rise } from '../motion.js';
import { Back } from '../icons.jsx';
import Box from '../parts/Box.jsx';
import Price from '../parts/Price.jsx';

const GARNISH = [['ketchup', 26, 162, 54], ['chilli', 362, 156, 58], ['slaw', 12, 326, 58], ['salad', 370, 326, 58]];

export default function Stage({ app, L, total }) {
  const s = app.state, still = calm(), tr = (v) => (still ? 'none' : v), main = DISH[s.main], chicken = isChicken(s.main);
  const pick = s.screen === 'pick', packing = s.screen === 'packing', zone = L.zone[s.screen], panel = L.panel[s.screen], S = L.S;
  const boxed = inBox(s.phase), sealed = s.phase === 'fly', ring = chicken ? SIZES : [s.main], cur = ring.indexOf(s.main);
  const [on] = useState(() => ({
    panel: rise(160, 90), title: rise(260, -8), name: rise(420, 16), price: rise(490, 16), a: rise(560, 18), b: rise(640, 18), a2: rise(560, 18), b2: rise(640, 18),
    garnish: GARNISH.map((_, i) => enter([{ scale: 0, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 620, delay: 620 + i * 90, easing: SPRING })),
    plate: Object.fromEntries(Object.keys(DISH).map((id) => [id, enter([{ opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1 }], { duration: 820 })])),
  }));

  // the name changes with the size, the tray changes with the tab
  const name = useRef(null), tray = useRef(null), was = useRef({ main: s.main, tab: s.tab });
  useEffect(() => {
    const o = was.current; was.current = { main: s.main, tab: s.tab };
    if (still) return;
    if (o.main !== s.main) name.current?.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 520, easing: EASE });
    if (o.tab !== s.tab && tray.current) [...tray.current.children].forEach((el, i) => el.animate([{ opacity: 0, translate: '18px 0' }, { opacity: 1, translate: '0 0' }], { duration: 480, delay: i * 40, easing: EASE, fill: 'backwards' }));
  }, [s.main, s.tab, still]);

  const at = ({ l, t, w, h }) => ({ left: l, top: t, width: w, height: h });
  const contents = [main.n, ...group(s.adds).map((g) => EXTRA[g.id].n.toLowerCase() + (g.q > 1 ? ` ×${g.q}` : ''))].join(', ');
  const vars = { '--tile': `${S.tile}px`, '--cta': `${S.cta}px`, '--price': `${S.price}px`, '--price-size': `${S.fs}px`, '--g2': `${S.g2}px`, '--g3': `${S.g3}px` };

  return (
    <div className="stage" ref={(el) => { app.stage = el; }} style={vars}>
      <div className="stage-in" style={{ height: L.stageH }}>
        <div className="panel" ref={on.panel} style={{ ...at(panel), borderRadius: panel.r, transition: tr(['left', 'width', 'top', 'height', 'border-radius'].map((p) => `${p} 820ms ${EASE}`).join(', ')) }} />

        <div className="zone" style={{ zIndex: sealed ? 30 : L.wide ? 0 : 3, transform: `translate(${zone.x}px, ${zone.y}px) scale(${zone.p})`, transition: tr(`transform 820ms ${EASE}`) }}>
          {chicken && !packing && GARNISH.map(([id, x, y, w], i) => (
            <img key={id} ref={on.garnish[i]} src={SMALL[id]} alt="" className="garnish" style={{ left: x, top: y, width: w, height: w, opacity: pick ? 1 : 0, transform: pick ? `rotate(${cur * 30}deg)` : 'scale(0)', transition: tr(`transform 700ms ${EASE}, opacity 400ms ease`) }} />
          ))}
          <div onPointerDown={app.swipe.start} onPointerUp={app.swipe.end}>
            {ring.map((id, i) => {
              const o = i - cur, me = o === 0, far = Math.abs(o) > 1;
              const pos = pick ? (me ? 'translate(0px, 8px) scale(.93)' : `translate(${o * L.side}px, ${far ? 248 : 188}px) scale(${far ? 0.3 : 0.47})`) : me ? 'translate(0px, 0px) scale(1)' : `translate(${o * 420}px, 220px) scale(.4)`;
              return (
                <div key={id} className="plate" style={{ zIndex: me ? 4 : 3, transform: pos, opacity: me || (pick && !far) ? 1 : 0, visibility: me || pick ? 'visible' : 'hidden', pointerEvents: pick && !far ? 'auto' : 'none', transition: tr(`transform 820ms ${EASE}, opacity 500ms ease, visibility 500ms`) }}>
                  <img ref={(el) => { app.plates[id] = el; on.plate[id](el); }} src={IMG.plate} alt="" draggable="false" className="plate-img" style={{ opacity: me && packing ? 0 : 1, transform: me && packing ? 'scale(.94)' : 'scale(1)', transition: tr(`opacity 460ms ease, transform 620ms ${EASE}`) }} />
                  <img ref={(el) => { app.foods[id] = el; }} src={IMG[id]} alt={me ? `${DISH[id].n} on a white plate` : ''} draggable="false" className="food" style={{ transform: me && !pick ? mainSpot(s.adds, s.phase, DISH[id].z) : `translate(0px, 0px) scale(${DISH[id].z})`, opacity: me && (s.landing || sealed) ? 0 : 1, transition: tr(s.landing || sealed ? 'none' : `transform ${boxed ? 900 : 760}ms ${EASE}`) }} />
                  {pick && !me && !far && <button className="plate-hit" onClick={() => app.size(id)} aria-label={`Choose ${DISH[id].n.toLowerCase()}`} />}
                </div>
              );
            })}
          </div>
          {s.adds.map((a, i) => {
            const p = spot(a, s.adds, s.phase), k = p.w / 140;
            return (
              <button key={a.uid} ref={(el) => { app.items[a.uid] = el; }} className="item" disabled={packing} onClick={() => app.drop(a.uid)} aria-label={`Remove ${EXTRA[a.id].n.toLowerCase()}`}
                style={{ zIndex: p.z, opacity: a.landed && !sealed ? 1 : 0, transform: `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg) scale(${k}, ${k * p.sq})`, transition: tr(a.landed && !sealed ? `transform ${boxed ? 860 : 720}ms ${EASE} ${s.phase === 'pack' ? 80 * (i + 1) : 0}ms` : 'none') }}>
                <img src={IMG[a.id]} alt="" draggable="false" />
              </button>
            );
          })}
          {packing && s.phase && <Box app={app} phase={s.phase} />}
        </div>

        <button className="round back" onClick={app.back} aria-label="Back" style={{ left: L.edge, opacity: packing ? 0 : 1, visibility: packing ? 'hidden' : 'visible' }}><Back /></button>
        <h1 className="stage-title" ref={on.title} style={{ width: L.titleW }}>{pick ? 'Pick your plate' : packing ? 'Packing' : main.n}</h1>

        {pick ? (
          <div className="dock" key="pick" style={at(L.dock.pick)}>
            <div className="dock-in">
              <div ref={(el) => { name.current = el; on.name(el); }}>
                <h2>{main.n}</h2>
                <p>{main.s}</p>
              </div>
              <div className="pick-price" ref={on.price}><Price value={total} /></div>
              <div className="sizes" ref={on.a}>
                {SIZES.map((id) => (
                  <button key={id} className="tile" aria-pressed={s.main === id} onClick={() => app.size(id)}>
                    <span><img src={SMALL[id]} alt="" style={{ width: `${72 * DISH[id].z}%`, height: `${72 * DISH[id].z}%` }} /></span>
                    {DISH[id].short}
                  </button>
                ))}
              </div>
              <button className="pill cta" ref={on.b} onClick={app.customise}>Choose sides</button>
            </div>
          </div>
        ) : (
          <div className="dock" key="build" style={at(L.dock.build)}>
            <div className="dock-in">
              <div className="sum" style={{ transform: packing ? `translate(0px, ${L.priceShift}px)` : 'none', transition: tr(`transform 820ms ${EASE}`) }}>
                <Price value={total} live />
                <p>{packing ? contents : s.adds.length ? 'Tap anything on the plate to remove it' : main.s}</p>
              </div>
              <div className="build" inert={packing} style={{ opacity: packing ? 0 : 1, transform: packing ? 'translate(0px, 40px)' : 'none', transition: tr(`opacity 460ms ease, transform 620ms ${EASE}`) }}>
                <div className="tabs" ref={on.a2}>
                  {TABS.map(([id, label]) => <button key={id} aria-pressed={s.tab === id} onClick={() => app.setTab(id)}>{label}</button>)}
                  <span>{s.adds.length ? `${s.adds.length} added` : 'Tap to add'}</span>
                </div>
                <div className="tray" ref={tray}>
                  {Object.keys(EXTRA).filter((id) => EXTRA[id].t === s.tab).map((id) => {
                    const n = s.adds.filter((a) => a.id === id).length, x = EXTRA[id], size = s.tab === 'sauces' ? 64 : s.tab === 'drinks' ? 80 : 75;
                    return (
                      <button key={id} className={'tile' + (n ? ' on' : '')} onClick={(e) => app.add(id, e)} aria-label={`Add ${x.n.toLowerCase()}, ${money(x.p)}${n ? `, ${n} added` : ''}`}>
                        <span><img src={SMALL[id]} alt="" draggable="false" style={{ width: `${size}%`, height: `${size}%` }} /></span>
                        {n > 0 && <i className="badge">{n}</i>}
                        {x.n}
                        <small>${x.p}</small>
                      </button>
                    );
                  })}
                </div>
                <button className="pill cta" ref={on.b2} onClick={app.pack}>Add to bag <span>{money(total)}</span></button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
