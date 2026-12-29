// The plate, the food on it and the box share one 440-wide space called the zone.
// measure() works out where that zone, the white panel and the controls go for a window size.
import { EXTRA } from './menu.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const PLATE = { x: 220, y: 284 };

const ROOMY = { tight: false, price: 54, fs: 46, tile: 72, cta: 64, g1: 26, g2: 34, g3: 20 };
const SHORT = { tight: true, price: 40, fs: 34, tile: 52, cta: 48, g1: 10, g2: 8, g3: 8 };
const TIGHT = { tight: true, price: 48, fs: 42, tile: 62, cta: 56, g1: 14, g2: 14, g3: 14 };

export function measure(W, H) {
  return W >= 860 || (W >= 640 && W > H * 1.25) ? wide(W, H) : narrow(W, H);
}

// plate on the left, controls in a panel on the right
function wide(W, H) {
  const short = H < 600, S = H < 460 ? SHORT : short ? TIGHT : ROOMY, m = short ? 12 : 24, T = m, top = T + 44 + (short ? 8 : 20);
  const pw = Math.round(clamp(W * 0.34, 320, 480)), aw = W - pw - m, ah = H - top - m, cy = top + ah / 2;
  const at = (p, c) => ({ p, x: aw / 2 - PLATE.x * p, y: cy - c * p });
  const rect = { l: aw, t: top, w: pw, h: ah, r: short ? 32 : 44 };
  return {
    wide: true, S, T, edge: m, page: Math.max(40, (W - 1240) / 2 + 40), titleW: aw, side: 250, stageH: H,
    zone: { pick: at(Math.min(aw / 600, ah / 430, 1.7), 338), custom: at(Math.min(aw / 430, ah / 372, 1.75), 287), packing: at(Math.min(aw / 340, ah / 470, 1.75), 368) },
    panel: { pick: rect, custom: rect, packing: rect },
    dock: { pick: rect, build: rect },
    priceShift: (S.g2 + 44 + 18 + S.tile + 43 + S.g3 + S.cta) / 2,
  };
}

// one column: plate on top, controls underneath
function narrow(W, H) {
  const tight = H < 800, S = tight ? TIGHT : ROOMY, T = tight ? 12 : 16, top = T + 44 + (tight ? 6 : 8);
  const build = S.g1 + S.price + 26 + S.g2 + 44 + 18 + S.tile + 43 + S.g3 + S.cta + (tight ? 24 : 32);
  const pick = S.g1 + 58 + (tight ? 8 : 12) + S.price + (tight ? 14 : 18) + S.tile + 25 + (tight ? 16 : 22) + S.cta + (tight ? 44 : 96);
  const need = Math.max(build, pick), p = clamp((H - top - need) / 340, 0.5, Math.min(W / 440, 1.3));
  const slack = Math.max(0, H - top - need - 340 * p), y0 = top + Math.min(slack * 0.35, 30), stageH = Math.max(H, top + need + 340 * p);
  const zone = { p, x: W / 2 - PLATE.x * p, y: y0 - 114 * p }, dockT = y0 + 340 * p + S.g1, col = Math.min(W, 480), pw = Math.min(W - 40, 336);

  const q = clamp((H - top - S.price - 26 - 82) / 470, 0.5, Math.min(W / 400, 1.25)), spare = Math.max(0, H - top - S.price - 108 - 470 * q);
  const box = { p: q, x: W / 2 - PLATE.x * q, y: top + 4 + spare * 0.3 - 142 * q }, priceT = box.y + 592 * q + (tight ? 18 : 30), boxT = box.y + 446 * q;
  const edge = tight ? 8 : 12, wideRect = { l: (W - col) / 2 + edge, w: col - edge * 2 };
  return {
    wide: false, S, T, edge: 20, page: 20, titleW: W, side: W / 2 / p + 30, stageH,
    zone: { pick: zone, custom: zone, packing: box },
    panel: {
      pick: { l: (W - pw) / 2, t: y0 + 138 * p, w: pw, h: stageH - (tight ? 10 : 24) - y0 - 138 * p, r: tight ? 104 : 168 },
      custom: { ...wideRect, t: y0 + 216 * p, h: stageH - edge - y0 - 216 * p, r: tight ? 36 : 44 },
      packing: { ...wideRect, t: boxT, h: Math.min(stageH - edge, priceT + S.price + 100) - boxT, r: tight ? 36 : 44 },
    },
    dock: { pick: { l: (W - 320) / 2, t: dockT, w: 320 }, build: { ...wideRect, t: dockT } },
    priceShift: priceT - dockT,
  };
}

// plate layouts by number of different sides: main [x, y, scale], then each side [x, y, size]
export const LAY = [
  { m: [0, 0, 1], s: [] },
  { m: [58, 0, 0.84], s: [[-84, -14, 140]] },
  { m: [60, -4, 0.8], s: [[-78, -72, 126], [-72, 68, 116]] },
  { m: [62, -14, 0.76], s: [[-68, -90, 112], [-106, 16, 106], [-34, 100, 106]] },
  { m: [64, -22, 0.72], s: [[-58, -98, 102], [-114, -10, 98], [-82, 84, 98], [18, 116, 96]] },
  { m: [58, -30, 0.66], s: [[-48, -112, 94], [-116, -46, 92], [-112, 44, 92], [-42, 110, 92], [52, 114, 90]] },
];
const DRINK = [[176, 112], [-178, 116], [128, 146], [-130, 150]];
const SAUCE = [[124, -110], [158, -56], [168, 6], [76, -146], [24, -149]];
// the same, packed into the box
export const BOX = {
  m: [[14, -30, 0.84], [64, -36, 0.74], [66, -36, 0.72], [76, -38, 0.6], [78, -38, 0.58], [78, -38, 0.56]],
  s: [[], [[-68, -22, 132]], [[-70, -54, 114], [-72, 26, 106]], [[-84, -56, 98], [-84, 22, 96], [0, -54, 90]], [[-88, -60, 88], [-88, 14, 86], [-8, -58, 86], [-10, 12, 82]], [[-96, -66, 76], [-96, -6, 76], [-94, 50, 74], [-20, -58, 84], [-22, 10, 82]]],
  d: [[66, 46], [-46, 50], [62, 26], [-48, 28]],
  q: [[-6, 50], [12, 18], [-24, 30], [6, -6], [28, 44]],
};
const BOX_Y = 194;
export const boxed = (phase) => phase === 'pack' || phase === 'close' || phase === 'fly';
export const sideCount = (adds) => new Set(adds.filter((a) => EXTRA[a.id].t === 'sides').map((a) => a.id)).size;

// where the main dish sits, relative to the plate centre
export function mainSpot(adds, phase, z) {
  const n = sideCount(adds);
  if (boxed(phase)) { const [x, y, k] = BOX.m[n]; return `translate(${x}px, ${BOX_Y + y}px) scale(${k * z}, ${k * z * 0.82})`; }
  const [x, y, k] = LAY[n].m; return `translate(${x}px, ${y}px) scale(${k * z})`;
}

// where one extra sits, relative to the plate centre
export function spot(a, adds, phase) {
  const t = EXTRA[a.id].t, ids = [...new Set(adds.filter((x) => EXTRA[x.id].t === t).map((x) => x.id))], i = ids.indexOf(a.id);
  const copy = Math.min(adds.filter((x) => x.id === a.id).findIndex((x) => x.uid === a.uid), 3), inBox = boxed(phase);
  if (t === 'sides') {
    if (inBox) { const p = BOX.s[ids.length][i]; return { x: p[0] + copy * 3, y: BOX_Y + p[1] - copy * 4, w: p[2], r: copy * 16, sq: 0.8, z: 4 }; }
    const p = LAY[ids.length].s[i]; return { x: p[0] + copy * 7, y: p[1] - copy * 7, w: p[2] * (EXTRA[a.id].k || 1), r: copy * 24, sq: 1, z: 5 };
  }
  if (t === 'drinks') {
    if (inBox) { const p = BOX.d[i]; return { x: p[0], y: BOX_Y + p[1] - copy * 5, w: 104, r: 90, sq: 1, z: 5 }; }
    const p = DRINK[i]; return { x: p[0] - Math.sign(p[0]) * copy * 16, y: p[1] + copy * 9, w: 128, r: 0, sq: 1, z: 6 + copy };
  }
  if (inBox) { const p = BOX.q[i]; return { x: p[0] + copy * 4, y: BOX_Y + p[1] - copy * 3, w: 34, r: 0, sq: 0.84, z: 5 }; }
  const p = SAUCE[i]; return { x: p[0] - copy * 9, y: p[1] + copy * 11, w: 52, r: 0, sq: 1, z: 6 };
}
