// N5 · traceroute dead end, shown for any address that doesn't exist.
import { useEffect, useRef } from 'react';
import useScrollLock from '../StatusScreen/useScrollLock';

const HOPS = [
  '<span class="xy">$</span> traceroute deepam@prod/this-page',
  ' 1  <span class="xmu">deepam@prod</span>    <span class="xok"><i class="xbd">●</i> home</span>',
  ' 2  <span class="xmu">~/work</span>         <span class="xok"><i class="xbd">●</i> projects</span>',
  ' 3  <span class="xmu">~/process</span>      <span class="xok"><i class="xbd">●</i> delivery pipeline</span>',
  ' 4  <span class="xmu">~/stack</span>        <span class="xok"><i class="xbd">●</i> tools</span>',
  ' 5  <span class="xr">* * *</span>          <span class="xr">/this-page not found</span>',
];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function NotFound({ onHome }) {
  useScrollLock();
  const term = useRef(null);

  useEffect(() => {
    const box = term.current;
    box.innerHTML = '';
    const timers = HOPS.map((h, i) => setTimeout(() => {
      const d = document.createElement('div');
      d.innerHTML = h;
      box.append(d);
    }, reduce ? 0 : i * 520));
    return () => timers.forEach(clearTimeout);
  }, []);

  const home = (e) => { e.preventDefault(); onHome(); };

  return (
    <div className="xs" id="xs404" role="alert"><div className="xctr"><span className="xpill"><i className="xdot r"></i>{"404 · page not found"}</span>
      <div className="x404">{"4"}<span>{"0"}</span>{"4"}</div>
      <div className="xterm"><div className="xtbd" id="xsTb" ref={term}></div></div>
      <p className="xsub" style={{ marginTop: "16px" }}>{"The route to this page ends here. Let's get you back on a known path."}</p>
      <div className="xacts"><a className="xbtn" href="/" id="xsHome" onClick={home}>{"← Back home"}</a></div>
    </div></div>
  );
}
