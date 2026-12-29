import { BRAND } from '../menu.js';
import { calm, enter } from '../motion.js';

const boxIn = enter([{ opacity: 0, translate: '0 130px' }, { opacity: 1, translate: '0 0' }], { duration: 820 });

function Lid({ open, style }) {
  return (
    <div className="lid" style={{ transform: `translateZ(48px) rotateX(${open ? 112 : 0}deg)`, ...style }}>
      <div className="lid-top kraft"><span>{BRAND}</span></div>
      <div className="lid-under kraft" />
      <div className="lid-lip kraft" />
    </div>
  );
}

// The box is drawn twice: the back half sits behind the food, the front half and closed lid in front.
export default function Box({ app, phase }) {
  const open = phase === 'box' || phase === 'pack' || !phase;
  return (
    <>
      <div ref={(el) => { app.boxBack = el; boxIn(el); }} className="box" style={{ zIndex: 2 }}>
        <div className="box-shadow" />
        <div className="box-3d">
          <div className="box-floor kraft" />
          <div className="box-back kraft" />
          <div className="box-left kraft" />
          <div className="box-right kraft" />
          <Lid open={open} style={{ visibility: open ? 'visible' : 'hidden' }} />
        </div>
      </div>
      <div ref={(el) => { app.boxFront = el; boxIn(el); }} className="box" style={{ zIndex: 7 }}>
        <div className="box-3d">
          <div className="box-front kraft" />
          <Lid open={open} style={{ visibility: open ? 'hidden' : 'visible', transition: calm() ? 'none' : 'transform 860ms cubic-bezier(.5,0,.2,1)' }} />
        </div>
      </div>
    </>
  );
}
