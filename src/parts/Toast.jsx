import { DISH } from '../menu.js';
import { EASE, calm } from '../motion.js';
import { Check } from '../icons.jsx';

const SMALL = 'inset(0 35% 38px 35% round 18px)';

export default function Toast({ app, box }) {
  const n = box.extras.reduce((t, g) => t + g.q, 0);
  const ref = (el) => {
    app.toastEl = el;
    if (!el || el.__in || calm()) return;
    el.__in = true;
    el.animate([{ clipPath: SMALL, translate: '0 -40px', opacity: 0 }, { clipPath: SMALL, translate: '0 -10px', opacity: 1, offset: 0.3 }, { clipPath: 'inset(0 0 0 0 round 36px)', translate: '0 0', opacity: 1 }], { duration: 820, easing: EASE });
    el.firstElementChild.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration: 900 });
  };
  return (
    <div ref={ref} role="status" className="toast">
      <div>
        <span className="toast-box"><i /></span>
        <span className="toast-text"><b>Added to your bag</b><span>{DISH[box.main].n}{n > 0 && ` with ${n} ${n === 1 ? 'extra' : 'extras'}`}</span></span>
        <span className="toast-tick"><Check /></span>
      </div>
    </div>
  );
}
