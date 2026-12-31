import { $, esc, reduce } from '../../lib/helpers.js';
import { CAPS } from '../../config/site-data.js';
import { SCREENS } from './screens.js';

/* ---------- workbench: tabs on the left, one working screen on the right ---------- */
const tabs = $('#wbT'), main = $('#wbM'), scr = $('#wbS'), go = $('#wbGo'), say = $('#wbSay');
const caps = CAPS.filter(([id]) => SCREENS[id]);
let now = 0, turn = 0, seen = false;

tabs.innerHTML = caps.map(([id, t, , , ic], i) => `<button type="button" role="tab" id="wbt-${id}" aria-controls="wbM" data-i="${i}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg><span>${esc(t)}</span></button>`).join('');

// What a screen gets to work with. Everything it waits for is dropped as soon as another tab or run starts.
function tools(mine) {
  const live = () => mine === turn;
  return {
    scr, live, say: (t, tone = '') => { if (live()) { say.textContent = t; say.className = tone; } },
    label: (t, off = false) => { if (live()) { go.textContent = t; go.setAttribute('aria-disabled', off); } },
    wait: (ms) => new Promise((done) => setTimeout(() => { if (live()) done(); }, reduce ? 0 : ms)),
  };
}
function show(i) {
  now = i; const [id, t, d, li] = caps[i], s = SCREENS[id], k = tools(++turn);
  [...tabs.children].forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; });
  main.setAttribute('aria-labelledby', 'wbt-' + id);
  tabs.scrollTo({ left: tabs.children[i].offsetLeft - 40, behavior: reduce ? 'auto' : 'smooth' }); // phones: one row that scrolls sideways
  $('#wbH').textContent = t; $('#wbP').textContent = d;
  $('#wbD').innerHTML = li.map((x) => `<li>${esc(x)}</li>`).join('');
  scr.className = 'wb-scr s-' + id; delete scr.dataset.plan; delete scr.dataset.leak; scr.innerHTML = s.html();
  k.label(s.action); k.say(s.hint); s.ready?.(k);
}
go.addEventListener('click', () => { if (go.getAttribute('aria-disabled') !== 'true') SCREENS[caps[now][0]].run(tools(++turn)); });
tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
tabs.addEventListener('keydown', (e) => {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!step) return;
  e.preventDefault(); show((now + step + caps.length) % caps.length); tabs.children[now].focus();
});
show(0);
// the first screen plays once by itself when it comes into view, so it's clear that the window works
new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); if (!seen && now === 0 && !reduce) { seen = true; setTimeout(() => { if (now === 0 && turn === 1) go.click(); }, 900); } } }, { threshold: 0.6 }).observe(scr);
