import { useLayoutEffect, useRef } from 'react';
import { money } from '../menu.js';
import { EASE, calm } from '../motion.js';

// rolls up when the total grows, down when it shrinks
export default function Price({ value, live }) {
  const last = useRef(value), now = useRef(null), old = useRef(null);
  useLayoutEffect(() => {
    const from = last.current; last.current = value;
    if (from === value || calm()) return;
    const up = value > from ? 1 : -1;
    old.current.textContent = money(from);
    now.current.animate([{ opacity: 0, translate: `0 ${22 * up}px`, filter: 'blur(5px)' }, { opacity: 1, translate: '0 0', filter: 'blur(0)' }], { duration: 520, easing: EASE });
    old.current.animate([{ opacity: 1, translate: '0 0', filter: 'blur(0)' }, { opacity: 0, translate: `0 ${-22 * up}px`, filter: 'blur(5px)' }], { duration: 380, easing: 'ease-out' });
  }, [value]);
  return (
    <div className="price">
      <span ref={old} aria-hidden="true" style={{ opacity: 0 }} />
      <span ref={now} aria-live={live ? 'polite' : undefined}>{money(value)}</span>
    </div>
  );
}
