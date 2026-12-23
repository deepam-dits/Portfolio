// Docker-build loader. Shown once, on a visitor's first visit; click or any key skips it.
import { useEffect, useRef } from 'react';

const STEPS = ['FROM node:20-alpine', 'COPY package*.json ./', 'RUN npm ci', 'COPY . .', 'RUN npm run build', 'EXPOSE 443'];
const FINISH_MS = 3250;

export default function Loader({ onDone }) {
  const root = useRef(null);

  useEffect(() => {
    const boot = root.current;
    const log = boot.querySelector('#dlog');
    const timer = boot.querySelector('#btt');
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const add = (html) => { const d = document.createElement('div'); d.innerHTML = html; log.append(d); };
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      boot.classList.add('out');
      try { localStorage.setItem('booted', '1'); } catch (e) { /* storage blocked */ }
      try { sessionStorage.setItem('booted', '1'); } catch (e) { /* storage blocked */ }
      onDone();
      setTimeout(() => boot.remove(), 600);
    };

    boot.querySelector('#runYr').textContent = new Date().getFullYear();
    at(0, () => add('<span class="y">$</span> docker build -t deepam/portfolio .'));
    STEPS.forEach((c, i) => {
      at(280 + i * 380, () => add(`<span class="m">Step ${i + 1}/6 :</span> ${c}`));
      at(280 + i * 380 + 200, () => add(`<span class="d"> ---> ${Math.random().toString(16).slice(2, 10)}</span>`));
    });
    at(2650, () => add('<span class="ok">Successfully tagged deepam/portfolio:latest</span>'));
    at(2950, () => add('<span class="y">$</span> docker run -p 443:443 deepam/portfolio <span class="ok">✓ up</span>'));
    for (let k = 0; k * 100 < FINISH_MS; k++) at(k * 100, () => { timer.textContent = `⏱ ${(k / 10).toFixed(1)}s`; });
    at(FINISH_MS, () => {
      boot.querySelector('#bwd').classList.add('ok');
      timer.textContent = `⏱ ${(FINISH_MS / 1000).toFixed(1)}s`;
      boot.querySelector('#btm').classList.add('fin');
      boot.querySelector('#bwho').classList.add('on');
    });
    at(FINISH_MS + 1600, end);

    boot.addEventListener('click', end);
    addEventListener('keydown', end, { once: true });
    return () => { timers.forEach(clearTimeout); removeEventListener('keydown', end); };
  }, [onDone]);

  return (
    <div id="boot" role="status" aria-label="Loading" ref={root}>
      <div className="bx">
        <div className="wf"><i className="wd" id="bwd"></i><span>{"workflow: "}<b>{"deploying-portfolio"}</b></span><span className="sep">{" · "}</span><span>{"run #"}<span id="runYr">{"2026"}</span><span className="sep">{" · "}</span>{"triggered on visit"}</span></div>
        <div className="bmid"><div className="dlog" id="dlog" aria-hidden="true"></div></div>
        <div className="tm" id="btm"><span className="tt" id="btt">{"⏱ 0.0s"}</span><span className="ck"><span className="ok">{"✓ all checks passed · deployed"}</span></span></div>
        <div className="who" id="bwho">{"Status: 200 OK. Ready to keep yours that way."}</div>
        <small>{"click to skip"}</small>
      </div>
    </div>
  );
}

export const isFirstVisit = () => {
  let seen = false;
  try { seen = localStorage.getItem('booted') === '1'; } catch (e) { /* storage blocked */ }
  try { seen = seen || sessionStorage.getItem('booted') === '1'; } catch (e) { /* storage blocked */ }
  return !seen;
};
