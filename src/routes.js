import { DISH, isChicken } from './menu.js';

export function parse(path) {
  const [a, id, c] = path.split('/').filter(Boolean);
  if (!a) return { screen: 'home', saved: false };
  if (a === 'menu') return { screen: 'menu', saved: false };
  if (a === 'saved') return { screen: 'menu', saved: true };
  if (a === 'bag') return { screen: 'bag' };
  if (a === 'plate' && Object.hasOwn(DISH, id)) return { screen: isChicken(id) && c !== 'sides' ? 'pick' : 'custom', main: id };
  return null;
}

export function pathOf(s) {
  if (s.screen === 'home') return '/';
  if (s.screen === 'menu') return s.saved ? '/saved' : '/menu';
  if (s.screen === 'bag') return '/bag';
  if (s.screen === 'pick') return `/plate/${s.main}`;
  if (s.screen === 'custom') return `/plate/${s.main}${isChicken(s.main) ? '/sides' : ''}`;
  return null; // packing is a moment, not a place
}

export function titleOf(s) {
  if (s.screen === 'menu') return s.saved ? 'Saved' : 'Menu';
  if (s.screen === 'bag') return 'Your bag';
  if (s.screen === 'pick') return 'Pick your plate';
  if (s.screen === 'custom' || s.screen === 'packing') return DISH[s.main].n;
  return '';
}
