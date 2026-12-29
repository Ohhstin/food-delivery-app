import { NavIcon } from '../icons.jsx';

export default function Nav({ app }) {
  const s = app.state, here = s.screen === 'home' ? 'home' : s.saved ? 'saved' : 'menu';
  return (
    <div className="nav-wrap">
      <nav className="nav" aria-label="Main">
        {[['home', 'Home', app.goHome], ['menu', 'Menu', app.goMenu], ['saved', 'Saved', app.goSaved], ['bag', 'Bag', app.goBag]].map(([id, name, go]) => (
          <button key={id} className="nav-item" onClick={go} aria-label={name} aria-current={here === id ? 'page' : undefined}>
            <NavIcon id={id} />
            {here === id && <span>{name}</span>}
          </button>
        ))}
      </nav>
    </div>
  );
}
