export const EASE = 'cubic-bezier(.22,1,.36,1)';
export const SPRING = 'cubic-bezier(.34,1.3,.64,1)';
const quiet = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
export const calm = () => !!quiet && quiet.matches;

// a ref that plays an entrance once, when the element first mounts
export const enter = (frames, opts) => (el) => {
  if (!el || el.__in || calm()) return;
  el.__in = true;
  el.animate(frames, { easing: EASE, fill: 'backwards', ...opts });
};
export const rise = (delay, dy) => enter([{ opacity: 0, translate: `0 ${dy}px` }, { opacity: 1, translate: '0 0' }], { duration: 700, delay });

export const pop = (el, from = 1.07) => { if (el && !calm()) el.animate([{ scale: from }, { scale: 1 }], { duration: 420, easing: EASE }); };

// sampled arc, so one element carries position, size and lift
export function arc(a, b, lift, spin = 0) {
  const k = [], N = 30, e = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  for (let i = 0; i <= N; i++) {
    const t = e(i / N), u = Math.sin(Math.PI * t);
    k.push({ transform: `translate(${a.x + (b.x - a.x) * t}px, ${a.y + (b.y - a.y) * t - lift * u}px) rotate(${spin * (1 - t) + (b.r || 0) * t}deg) scale(${(a.s + (b.s - a.s) * t) * (1 + 0.1 * u)})` });
  }
  return k;
}
