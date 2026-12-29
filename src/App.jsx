import { Component } from 'react';
import { BRAND, DISH, EXTRA, IMG, SIZES, group, isChicken, totalOf } from './menu.js';
import { PLATE, measure, spot } from './layout.js';
import { EASE, SPRING, arc, calm, pop } from './motion.js';
import { parse, pathOf, titleOf } from './routes.js';
import Home from './screens/Home.jsx';
import Menu from './screens/Menu.jsx';
import Stage from './screens/Stage.jsx';
import BagScreen from './screens/Bag.jsx';
import Nav from './parts/Nav.jsx';
import Toast from './parts/Toast.jsx';
import BagButton from './parts/BagButton.jsx';

const STORE = 'sumac.v1';
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE)) || {};
    const bag = (d.bag || []).filter((b) => DISH[b.main]).map((b, i) => ({ key: i + 1, main: b.main, extras: (b.extras || []).filter((g) => EXTRA[g.id] && g.q > 0) }));
    const fav = Object.fromEntries(Object.keys(d.fav || {}).filter((id) => DISH[id] && d.fav[id]).map((id) => [id, true]));
    return { bag, fav };
  } catch { return { bag: [], fav: {} }; }
}

// the page itself, not the visual viewport, so pinch zoom and the keyboard don't move things
const size = () => ({ W: document.documentElement.clientWidth, H: document.documentElement.clientHeight });

const RESET = { phase: '', flyers: [], toast: false, landing: false };

export default class App extends Component {
  state = { screen: 'home', from: 'home', main: 'whole', tab: 'sides', adds: [], cat: 'all', q: '', saved: false, ...RESET, ...load(), ...(parse(location.pathname) || {}), ...size() };

  timers = [];
  uid = 0;
  fid = 0;
  plates = {}; // plate images by dish
  foods = {}; // food images by dish
  items = {}; // extras on the plate by uid

  // ---- lifecycle
  componentDidMount() {
    addEventListener('resize', this.resize);
    addEventListener('popstate', this.pop);
    history.replaceState({ d: history.state?.d || 0 }, '', pathOf(this.state) + location.search);
    this.title();
    const warm = () => Object.values(IMG).forEach((src) => { new Image().src = src; });
    this.later(() => (window.requestIdleCallback ? requestIdleCallback(warm) : warm()), 600);
  }
  componentWillUnmount() {
    removeEventListener('resize', this.resize);
    removeEventListener('popstate', this.pop);
    this.stop();
  }
  componentDidUpdate(_, o) {
    const s = this.state;
    if (o.bag !== s.bag || o.fav !== s.fav) {
      try { localStorage.setItem(STORE, JSON.stringify({ fav: s.fav, bag: s.bag.map(({ main, extras }) => ({ main, extras })) })); } catch { /* private mode: the bag lasts as long as the tab */ }
    }
    if (o.screen !== s.screen || o.main !== s.main || o.saved !== s.saved) this.sync(o, s);
  }
  resize = () => this.setState(size());
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); }
  stop() { this.timers.forEach(clearTimeout); this.timers = []; }

  // ---- address bar and back button
  title() { const t = titleOf(this.state); document.title = t ? `${t} · ${BRAND}` : BRAND; }
  sync(o, s) {
    this.title();
    const path = pathOf(s);
    if (!path || path === location.pathname) return;
    const d = history.state?.d || 0;
    // changing size, or landing in the bag after packing, takes the place of the current page
    if ((o.screen === 'pick' && s.screen === 'pick') || o.screen === 'packing') history.replaceState({ d }, '', path);
    else history.pushState({ d: d + 1 }, '', path);
  }
  pop = () => {
    this.stop();
    const to = parse(location.pathname) || { screen: 'home' };
    this.setState((s) => ({ ...RESET, ...to, adds: to.screen === 'custom' && to.main === s.main ? s.adds.map((a) => ({ ...a, landed: true })) : [] }));
  };
  go = (screen, extra) => { this.stop(); this.setState({ ...RESET, screen, ...extra }); };
  back = () => {
    const s = this.state;
    if (s.screen === 'bag' && this.packed) { this.packed = false; return this.go('home'); }
    if (history.state?.d > 0) return history.back();
    if (s.screen === 'custom' && isChicken(s.main)) return this.go('pick', { adds: [], tab: 'sides' });
    this.go(s.from === 'menu' ? 'menu' : 'home');
  };
  goHome = () => this.go('home');
  goMenu = () => this.go('menu', { saved: false });
  goSaved = () => this.go('menu', { saved: true });
  goBag = () => { this.packed = false; this.go('bag'); };

  // ---- flying food
  layout() { return measure(this.state.W, this.state.H); }
  toRoot(zone, x, y) { return { x: zone.x + x * zone.p, y: zone.y + y * zone.p - (this.stage?.scrollTop || 0) }; }
  fly(id, el, to, ms, done) {
    const q = el.getBoundingClientRect(), key = 'f' + ++this.fid, h = to.w / 2;
    const b = { x: to.x - h, y: to.y - h, s: 1, r: to.r || 0 };
    const f = { key, img: IMG[id], w: to.w, end: `translate(${b.x}px, ${b.y}px) rotate(${b.r}deg)` };
    let over = false, on = false;
    f.finish = () => { if (over) return; over = true; this.setState((s) => ({ flyers: s.flyers.filter((x) => x.key !== key), ...done(s) })); };
    f.ref = (node) => {
      if (!node || on) return; on = true;
      node.animate(arc({ x: q.left + q.width / 2 - h, y: q.top + q.height / 2 - h, s: q.width / to.w }, b, 46, -10), { duration: ms, easing: 'linear' }).onfinish = f.finish;
    };
    return f;
  }

  open = (id, el) => {
    this.stop();
    const chicken = isChicken(id), screen = chicken ? 'pick' : 'custom';
    const next = { ...RESET, screen, from: this.state.screen, main: id, adds: [], tab: 'sides' };
    if (calm() || !el) return this.setState(next);
    const zone = this.layout().zone[screen], c = this.toRoot(zone, PLATE.x, chicken ? 292 : PLATE.y), w = 240 * (chicken ? 0.93 : 1) * DISH[id].z * zone.p;
    this.setState({ ...next, landing: true, flyers: [this.fly(id, el, { ...c, w }, 820, () => { this.later(() => pop(this.foods[id], 1.05), 0); return { landing: false }; })] });
  };
  size = (id) => { if (id !== this.state.main && !(performance.now() - this.swiped < 80)) this.setState({ main: id }); };
  swipe = {
    start: (e) => { this.sx = e.clientX; },
    end: (e) => {
      const s = this.state, d = e.clientX - (this.sx ?? e.clientX); this.sx = null;
      if (s.screen !== 'pick' || Math.abs(d) < 36) return;
      const n = SIZES[SIZES.indexOf(s.main) + (d < 0 ? 1 : -1)];
      if (n) this.size(n);
      this.swiped = performance.now();
    },
  };
  customise = () => { this.state.flyers.forEach((f) => f.finish()); this.setState({ screen: 'custom', tab: 'sides' }); };
  setTab = (tab) => this.setState({ tab });

  add = (id, ev) => {
    const s = this.state; if (s.screen !== 'custom') return;
    const a = { uid: ++this.uid, id, landed: calm() }, adds = [...s.adds, a];
    if (a.landed) return this.setState((n) => ({ adds: [...n.adds, a] }));
    const img = ev.currentTarget.querySelector('img'), t = spot(a, adds, ''), zone = this.layout().zone.custom;
    img.animate([{ scale: 0.82 }, { scale: 1 }], { duration: 420, easing: EASE });
    const f = this.fly(id, img, { ...this.toRoot(zone, PLATE.x + t.x, PLATE.y + t.y), w: t.w * zone.p, r: t.r }, 720, (n) => {
      this.later(() => { pop(this.items[a.uid]); this.plates[n.main]?.animate([{ scale: 1 }, { scale: 0.988 }, { scale: 1 }], { duration: 360, easing: 'ease-out' }); }, 0);
      return { adds: n.adds.map((x) => (x.uid === a.uid ? { ...x, landed: true } : x)) };
    });
    this.setState((n) => ({ adds: [...n.adds, a], flyers: [...n.flyers, f] }));
  };
  drop = (uid) => {
    if (this.state.phase) return;
    const el = this.items[uid], gone = () => this.setState((n) => ({ adds: n.adds.filter((x) => x.uid !== uid) }));
    if (!el || calm()) return gone();
    el.animate([{ opacity: 1, scale: 1, translate: '0 0' }, { opacity: 0, scale: 0.7, translate: '0 60px' }], { duration: 300, easing: 'ease-in' }).onfinish = gone;
  };

  // ---- box, pack, close, fly to the bag
  pack = () => {
    const s = this.state; if (s.phase || s.screen !== 'custom') return; this.stop();
    const adds = s.adds.map((a) => ({ ...a, landed: true }));
    const done = () => {
      this.packed = true;
      this.setState((n) => ({ ...RESET, bag: [...n.bag, { key: Date.now(), main: n.main, extras: group(n.adds) }], screen: 'bag', toast: true, adds: [] }));
      this.later(this.hideToast, 3000);
    };
    if (calm()) return this.setState({ adds, screen: 'packing' }, done);
    const t1 = 760, t2 = t1 + 1000 + Math.min(adds.length, 9) * 80, t3 = t2 + 1150;
    this.setState({ adds, flyers: [], landing: false, screen: 'packing', phase: 'box' });
    this.later(() => this.setState({ phase: 'pack' }), t1);
    this.later(() => this.setState({ phase: 'close' }), t2);
    this.later(() => {
      this.setState({ phase: 'fly' });
      const { zone } = this.layout(), z = zone.packing, r = this.bagEl.getBoundingClientRect(), scroll = this.stage?.scrollTop || 0;
      const to = { x: (r.left + r.width / 2 - z.x) / z.p - 220, y: (r.top + r.height / 2 + scroll - z.y) / z.p - 490, s: 0.1 / Math.max(1, z.p), r: 8 };
      const frames = arc({ x: 0, y: 0, s: 1 }, to, 60).map((f, i, l) => ({ ...f, opacity: i > l.length - 4 ? (l.length - 1 - i) / 3 : 1 }));
      [this.boxBack, this.boxFront].forEach((el) => el?.animate(frames, { duration: 980, easing: 'linear', fill: 'forwards' }));
      this.later(() => this.bagEl?.animate([{ scale: 1 }, { scale: 1.16 }, { scale: 1 }], { duration: 460, easing: SPRING }), 900);
      this.later(done, 1080);
    }, t3);
  };
  hideToast = () => {
    const el = this.toastEl, end = () => this.setState({ toast: false });
    if (!el || !el.isConnected || calm()) return end();
    el.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -30px' }], { duration: 380, easing: 'ease-in' }).onfinish = end;
  };
  removeBox = (key) => this.setState((n) => ({ toast: false, bag: n.bag.filter((b) => b.key !== key) }));
  save = (id) => this.setState((n) => ({ fav: { ...n.fav, [id]: !n.fav[id] } }));

  render() {
    const s = this.state, L = this.layout(), stage = s.screen === 'pick' || s.screen === 'custom' || s.screen === 'packing', browsing = s.screen === 'home' || s.screen === 'menu';
    return (
      <main className={'app' + (L.wide ? ' wide' : '') + (L.S.tight ? ' tight' : '')} style={{ '--top': `${L.T}px`, '--edge': `${L.page}px` }}>
        {s.screen === 'home' && <Home app={this} />}
        {s.screen === 'menu' && <Menu key={s.saved ? 'saved' : 'menu'} app={this} />}
        {stage && <Stage app={this} L={L} total={totalOf(s.main, s.adds)} />}
        {s.screen === 'bag' && <BagScreen app={this} />}
        <BagButton app={this} style={stage && L.wide ? { right: L.edge } : undefined} />
        {browsing && <Nav app={this} />}
        {s.flyers.map((f) => <img key={f.key} ref={f.ref} src={f.img} alt="" className="flyer" style={{ width: f.w, height: f.w, transform: f.end }} />)}
        {s.toast && s.bag.length > 0 && <Toast app={this} box={s.bag[s.bag.length - 1]} />}
      </main>
    );
  }
}
