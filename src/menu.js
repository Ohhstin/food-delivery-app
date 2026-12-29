// Everything on the menu. Change names, prices and copy here.
const urls = (files) => Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.webp', ''), url]));

export const BRAND = 'Sumac';
export const ADDRESS = '18 Orchard Lane';

export const IMG = urls(import.meta.glob('./img/*.webp', { eager: true, query: '?url', import: 'default' }));
export const SMALL = urls(import.meta.glob('./img/small/*.webp', { eager: true, query: '?url', import: 'default' }));

// p: price, c: category, z: how big the food sits on the plate
export const DISH = {
  quarter: { n: 'Quarter chicken', short: 'Quarter', s: 'Leg and thigh, serves one', k: 'Charcoal grill', c: 'grill', p: 14, z: 0.8 },
  half: { n: 'Half chicken', short: 'Half', s: 'Breast, wing and leg, serves two', k: 'Charcoal grill', c: 'grill', p: 24, z: 1 },
  whole: { n: 'Whole chicken', short: 'Whole', s: 'The full bird, serves four', k: 'Charcoal grill', c: 'grill', p: 42, z: 1 },
  burger: { n: 'Chicken burger', s: 'Crispy thigh, sesame bun', k: 'Kitchen', c: 'burgers', p: 11, z: 0.84 },
  wraps: { n: 'Chicken wraps', s: 'Grilled chicken, soft flatbread', k: 'Kitchen', c: 'wraps', p: 12, z: 0.9 },
  biryani: { n: 'Chicken biryani', s: 'Spiced rice, slow cooked', k: 'Kitchen', c: 'rice', p: 13, z: 0.92 },
};
export const SIZES = ['quarter', 'half', 'whole'];
export const MENU_ORDER = ['whole', 'burger', 'half', 'biryani', 'wraps', 'quarter'];
export const HOME_DISHES = ['burger', 'biryani', 'wraps'];
export const CATEGORIES = [['all', 'All'], ['grill', 'Grill', 'whole'], ['burgers', 'Burgers', 'burger'], ['wraps', 'Wraps', 'wraps'], ['rice', 'Rice', 'biryani']];

// t: which tab it lives in, k: size nudge on the plate
export const EXTRA = {
  naan: { n: 'Naan', t: 'sides', p: 3, k: 1.06 },
  fries: { n: 'Fries', t: 'sides', p: 5 },
  salad: { n: 'Salad', t: 'sides', p: 6 },
  corn: { n: 'Corn', t: 'sides', p: 4 },
  slaw: { n: 'Slaw', t: 'sides', p: 4, k: 0.94 },
  cola: { n: 'Cola', t: 'drinks', p: 3 },
  zero: { n: 'Zero', t: 'drinks', p: 3 },
  orange: { n: 'Orange', t: 'drinks', p: 3 },
  lemon: { n: 'Lemon', t: 'drinks', p: 3 },
  garlic: { n: 'Garlic', t: 'sauces', p: 1 },
  mint: { n: 'Mint', t: 'sauces', p: 1 },
  bbq: { n: 'BBQ', t: 'sauces', p: 1 },
  ketchup: { n: 'Ketchup', t: 'sauces', p: 1 },
  chilli: { n: 'Chilli', t: 'sauces', p: 1 },
};
export const TABS = [['sides', 'Sides'], ['drinks', 'Drinks'], ['sauces', 'Sauces']];

export const money = (n) => '$' + n.toFixed(2);
export const isChicken = (id) => SIZES.includes(id);
export const group = (adds) => {
  const out = [];
  adds.forEach((a) => { const g = out.find((x) => x.id === a.id); if (g) g.q++; else out.push({ id: a.id, q: 1 }); });
  return out;
};
export const totalOf = (main, adds) => DISH[main].p + adds.filter((a) => a.landed).reduce((t, a) => t + EXTRA[a.id].p, 0);
export const boxTotal = (box) => DISH[box.main].p + box.extras.reduce((t, g) => t + EXTRA[g.id].p * g.q, 0);
