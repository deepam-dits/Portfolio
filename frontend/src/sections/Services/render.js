import { $, esc, reduce } from '../../lib/helpers.js';
import { CAPS } from '../../config/site-data.js';
import { SCREENS } from './screens.js';

/* ---------- workbench: tabs on the left, the examples of that tab in one row, one working screen below ---------- */
const tabs = $('#wbT'), picks = $('#wbX'), main = $('#wbM'), scr = $('#wbS'), go = $('#wbGo'), say = $('#wbSay');
const caps = CAPS.filter(([id]) => SCREENS[id]), last = caps.map(() => 0), done = new Set(); // last example opened in each tab; examples that were played to the end
let now = 0, turn = 0;
const example = () => SCREENS[caps[now][0]][last[now]];

tabs.innerHTML = caps.map(([id, t, , , ic], i) => `<button type="button" role="tab" id="wbt-${id}" aria-controls="wbM" data-i="${i}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg><span>${esc(t)}</span></button>`).join('');

// What an example gets to work with. Everything it waits for is dropped as soon as another one or another run starts.
function tools(mine) {
  const live = () => mine === turn;
  return {
    scr, say: (t, tone = '') => { if (!live()) return; say.textContent = t; say.className = tone; if (tone === 'good') { done.add(example()); ticks(); } },
    label: (t, off = false) => { if (live()) { go.textContent = t; go.setAttribute('aria-disabled', off); } },
    wait: (ms) => new Promise((ok) => setTimeout(() => { if (live()) ok(); }, reduce ? 0 : ms)),
  };
}
function ticks() { SCREENS[caps[now][0]].forEach((x, n) => picks.children[n].classList.toggle('done', done.has(x))); }
function show(i, x = last[i]) {
  now = i; last[i] = x; const [id, t, d, li] = caps[i], s = example(), k = tools(++turn);
  [...tabs.children].forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; });
  main.setAttribute('aria-labelledby', 'wbt-' + id);
  tabs.scrollTo({ left: tabs.children[i].offsetLeft - 40, behavior: reduce ? 'auto' : 'smooth' }); // phones: one row that scrolls sideways
  picks.innerHTML = SCREENS[id].map((e, n) => `<button type="button" data-x="${n}" aria-pressed="${n === x}">${esc(e.name)}</button>`).join(''); ticks();
  $('#wbH').textContent = t; $('#wbP').textContent = d;
  $('#wbD').innerHTML = li.map((e) => `<li>${esc(e)}</li>`).join('');
  for (const key of Object.keys(scr.dataset)) delete scr.dataset[key];
  scr.innerHTML = s.html(); k.label(s.action); k.say(s.hint); s.ready?.(k);
}
go.addEventListener('click', () => { if (go.getAttribute('aria-disabled') !== 'true') example().run(tools(++turn)); });
picks.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; show(now, +b.dataset.x); picks.children[last[now]].focus({ preventScroll: true }); });
tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
tabs.addEventListener('keydown', (e) => {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!step) return;
  e.preventDefault(); show((now + step + caps.length) % caps.length); tabs.children[now].focus();
});
show(0);
// the first example plays once by itself when it comes into view, so it's clear that the window works
new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); if (turn === 1 && !reduce) setTimeout(() => { if (turn === 1) go.click(); }, 900); } }, { threshold: 0.6 }).observe(scr);
