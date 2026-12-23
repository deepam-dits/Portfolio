// M2 · status page shown to every visitor while maintenance is switched on.
import { useEffect, useRef } from 'react';
import useScrollLock from '../StatusScreen/useScrollLock';

const DAYS = 30;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Maintenance({ backBy }) {
  useScrollLock();
  const bars = useRef(null);

  useEffect(() => {
    const box = bars.current;
    box.innerHTML = Array.from({ length: DAYS }, (_, i) => `<i class="${i === DAYS - 1 ? 'w' : ''}"></i>`).join('') + '<b class="xnow"></b>';
    const days = [...box.querySelectorAll('i')];
    const cursor = box.querySelector('.xnow');
    let k = 0;
    let tick;
    const start = setTimeout(() => {
      tick = setInterval(() => {
        if (k >= days.length) { clearInterval(tick); return; }
        days[k].classList.add('on');
        cursor.style.left = `calc(${((k + 0.5) / days.length) * 100}% - 1px)`;
        k++;
      }, reduce ? 1 : 70);
    }, 300);
    return () => { clearTimeout(start); clearInterval(tick); };
  }, []);

  const eta = backBy || new Date(Date.now() + 30 * 60000).toTimeString().slice(0, 5);

  return (
    <div className="xs" id="xsM2" role="alert"><div className="xsp"><span className="xpill"><i className="xdot"></i>{"scheduled maintenance"}</span>
      <div className="xbig">{"deepam@prod is getting an upgrade."}</div>
      <p className="xsub" style={{ margin: "0" }}>{"Every page is paused for a short planned update. Expected back by "}<b className="xy" id="xsEta">{eta}</b>{"."}</p>
      <div className="xcomp">
        <div><span>{"All pages"}</span><span className="xst"><i className="xdot"></i>{"maintenance"}</span></div>
        <div><span>{"Server-room game"}</span><span className="xst"><i className="xdot"></i>{"maintenance"}</span></div>
        <div><span>{"Interactive terminal"}</span><span className="xst"><i className="xdot"></i>{"maintenance"}</span></div>
        <div><span>{"Contact by email"}</span><span className="xst"><i className="xdot"></i>{"maintenance"}</span></div>
      </div>
      <div className="xbars" id="xsBars" title="last 30 days" ref={bars}></div>
      <div className="xm xd" style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginTop: "6px" }}><span>{"30 days ago"}</span><span>{"today · maintenance window"}</span></div>
      <div className="xtl"><p><b>{"update · just now"}</b>{"Deploying the new version."}</p><p><b>{"started · 10 min ago"}</b>{"Maintenance window opened, traffic paused."}</p></div>
    </div></div>
  );
}
