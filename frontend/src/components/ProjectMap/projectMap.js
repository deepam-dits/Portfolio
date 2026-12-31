import { $, esc, reduce } from '../../lib/helpers.js';
import { WORK } from '../../config/site-data.js';
import { ICON, KIND, MAPS } from '../../config/project-maps.js';
import { flip, lift, settle } from './popup.js';
import { hush, speak } from './voice.js';

const STEP_MS = 2600, BUILD_MS = 1300; // time on each step, and for the map to build itself first
const HINT = 'Tap any part of the map to see what it does.';
const icon = (i) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[i]}</svg>`;
const svgEl = (n, a = {}) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); return e; };

/* ---------- small live map on every project card ---------- */
export const mini = (name) => {
  const m = MAPS[name]; if (!m) return '';
  const at = (id) => [m.nodes[id][0] * 62 + 16, m.nodes[id][1] * 26 + 12];
  const path = (e) => { const [a, b] = e.split('>').map(at), x = (a[0] + b[0]) / 2; return `M${a}C${x} ${a[1]} ${x} ${b[1]} ${b}`; };
  const live = m.flows[0].slice(1).flatMap((s) => s[0]);
  const lines = m.edges.map((e) => `<path d="${path(e)}"/>`).join('');
  const packets = reduce ? '' : live.map((e, i) => `<circle r="2.4" class="fly"><animateMotion dur="2.4s" begin="${-i * 0.6}s" repeatCount="indefinite" path="${path(e)}"/></circle>`).join('');
  const parts = Object.keys(m.nodes).map((id) => { const [x, y] = at(id); return `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="4" style="--k:${KIND[m.nodes[id][2]]}"/>`; }).join('');
  const [w, h] = [0, 1].map((k) => Math.max(...Object.keys(m.nodes).map((id) => at(id)[k])) + [16, 12][k]); // the map sits in the middle, every map at the same scale
  return `<svg class="mm" viewBox="${(w - 280) / 2} ${(h - 76) / 2} 280 76" aria-hidden="true">${lines}${packets}${parts}</svg>`;
};
/* ---------- the map itself ---------- */
const d = $('#rm'), box = $('#rmW'), body = $('#rmBody'), board = $('#rmB'), list = $('#rmL'), go = $('#rmGo'), note = $('#rmN'), tabs = $('#rmF');
let m, project = 0, picked = null, flow = 0, step = -1, timer = 0, starting = 0, pos = {}, lines, drawn = '';

const sizeNow = () => board.clientWidth + 'x' + board.clientHeight;
const steps = () => m.flows[flow].slice(1);

// Places every part and line for the space there is. Narrow screens read top to bottom instead of left to right.
function draw(build) {
  const W = board.clientWidth, tall = W < 600, ids = Object.keys(m.nodes);
  const cols = Math.max(...ids.map((i) => m.nodes[i][0])) + 1, rows = Math.max(...ids.map((i) => m.nodes[i][1])) + 1;
  board.style.height = tall ? cols * 122 + 24 + 'px' : ''; const H = board.clientHeight;
  const padX = tall ? 6 : 12, padY = tall ? 26 : 12, cw = (W - padX * 2) / (tall ? rows : cols), ch = (H - padY - 10) / (tall ? cols : rows);
  const nw = Math.min(tall ? 112 : 142, cw - (tall ? 12 : 50)), nh = Math.min(94, ch - 32);
  const centre = (c, r) => [padX + ((tall ? r : c) + 0.5) * cw, padY + ((tall ? c : r) + 0.5) * ch];
  pos = {}; ids.forEach((i) => { pos[i] = centre(m.nodes[i][0], m.nodes[i][1]); });
  board.innerHTML = ''; board.classList.toggle('tall', tall);
  m.groups.forEach(([name, c1, r1, c2, r2]) => {
    const [x1, y1] = centre(c1, r1), [x2, y2] = centre(c2, r2), side = tall ? 4 : 8, e = document.createElement('div');
    e.className = 'rm-g'; e.innerHTML = `<span>${esc(name)}</span>`;
    e.style.cssText = `left:${x1 - nw / 2 - side}px;top:${y1 - nh / 2 - 23}px;width:${x2 - x1 + nw + side * 2}px;height:${y2 - y1 + nh + 30}px`; board.append(e);
  });
  lines = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'rm-e', 'aria-hidden': 'true' }); board.append(lines);
  m.edges.forEach((e, k) => {
    const [p, q] = e.split('>').map((i) => pos[i]), main = tall ? 1 : 0, half = [nw / 2, nh / 2], same = Math.abs(q[main] - p[main]) < 5, axis = same ? 1 - main : main;
    const s = Math.sign(q[axis] - p[axis]), u = [...p], v = [...q]; u[axis] += s * half[axis]; v[axis] -= s * half[axis]; // from the side of one part to the side of the next
    const c1 = [...u], c2 = [...v], bend = (v[axis] - u[axis]) / 2; c1[axis] += bend; c2[axis] -= bend;
    const path = svgEl('path', { d: `M${u}C${c1} ${c2} ${v}`, 'data-e': e, pathLength: 1 }); path.style.setProperty('--i', k); lines.append(path);
  });
  ids.forEach((i) => {
    const [c, , kind, ic, name, small] = m.nodes[i], b = document.createElement('button'); b.type = 'button'; b.className = 'rm-r'; b.dataset.n = i;
    b.innerHTML = `<i>${icon(ic)}</i><b>${esc(name)}</b><small>${esc(small)}</small>`;
    b.style.cssText = `left:${pos[i][0]}px;top:${pos[i][1]}px;width:${nw}px;height:${nh}px;--k:${KIND[kind]};--c:${c}`; board.append(b);
  });
  board.classList.toggle('build', !!build && !reduce);
  drawn = sizeNow();
}
// Lights up everything the flow has reached, with the current step brightest.
function paint() {
  const st = steps(), seen = new Set(st.slice(0, step + 1).flatMap((s) => s[0])), now = new Set(step >= 0 ? st[step][0] : []);
  lines.querySelectorAll('circle').forEach((c) => c.remove());
  lines.querySelectorAll('path').forEach((p) => {
    const e = p.dataset.e, on = seen.has(e), cur = now.has(e); p.classList.toggle('on', on); p.classList.toggle('now', cur);
    if (on && !reduce) for (let k = 0; k < (cur ? 3 : 1); k++) { const c = svgEl('circle', { r: cur ? 4.5 : 3 }); c.append(svgEl('animateMotion', { dur: cur ? '1.5s' : '2.4s', begin: `${-k * 0.5}s`, repeatCount: 'indefinite', path: p.getAttribute('d') })); lines.append(c); }
  });
  const lit = new Set([...seen].flatMap((e) => e.split('>'))), hot = new Set([...now].map((e) => e.split('>')[1]));
  board.querySelectorAll('.rm-r').forEach((r) => { r.classList.toggle('dim', step >= 0 && !lit.has(r.dataset.n)); r.classList.toggle('hot', hot.has(r.dataset.n)); });
  // failing parts turn red, repaired ones green
  const [, , down = [], up = []] = st[step] || [];
  board.querySelectorAll('.rm-r').forEach((r) => { r.classList.toggle('down', down.includes(r.dataset.n)); r.classList.toggle('up', up.includes(r.dataset.n)); });
  board.classList.toggle('failing', down.length > 0); board.classList.toggle('healed', up.length > 0);
  // phones: the map is taller than the screen, so follow the part that is lit
  if (hot.size && body.scrollHeight > body.clientHeight + 4) body.scrollTo({ top: Math.max(...[...hot].map((h) => pos[h][1])) - (body.clientHeight - $('#rmP').offsetHeight) * 0.6, behavior: reduce ? 'auto' : 'smooth' });
  [...list.children].forEach((li, i) => { li.className = i === step ? 'now' : i < step ? 'done' : ''; li.firstChild.setAttribute('aria-current', i === step ? 'step' : 'false'); });
}
const label = () => { go.textContent = timer ? '❚❚ Pause' : step >= steps().length - 1 ? '↻ Play again' : '▶ Play'; };
const stop = () => { clearInterval(timer); clearTimeout(starting); timer = 0; label(); };
function play(from) {
  stop(); step = reduce ? steps().length - 1 : from; paint();
  if (!reduce) timer = setInterval(() => { step++; paint(); if (step >= steps().length - 1) stop(); }, STEP_MS);
  label();
}
// auto: play the steps by itself (the voice guide moves them on its own)
function pick(i, wait = 0, auto = true) {
  flow = i; step = -1; info(null);
  [...tabs.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  tabs.scrollTo({ left: tabs.children[i].offsetLeft - tabs.offsetLeft - 40, behavior: reduce ? 'auto' : 'smooth' }); // phones: the buttons are one row that scrolls sideways
  list.innerHTML = steps().map((s, k) => `<li data-n="${k + 1}"><button type="button" data-s="${k}">${esc(s[1])}</button></li>`).join('');
  stop(); paint();
  if (!auto) return;
  if (wait) starting = setTimeout(() => play(0), wait); else play(0);
}
function info(id) {
  picked = id;
  board.querySelectorAll('.rm-r').forEach((r) => r.setAttribute('aria-pressed', r.dataset.n === id)); note.classList.toggle('full', !!id);
  lines.querySelectorAll('path').forEach((p) => p.classList.toggle('tie', !!id && p.dataset.e.split('>').includes(id)));
  if (!id) { note.textContent = HINT; return; }
  const [, , kind, , name, , what] = m.nodes[id]; note.style.setProperty('--k', KIND[kind]);
  const near = [...new Set(m.edges.map((e) => e.split('>')).filter((e) => e.includes(id)).flat())].filter((n) => n !== id).map((n) => m.nodes[n][4]);
  note.innerHTML = `<b>${esc(name)}</b>${esc(what)}<em>Connected to ${esc(near.join(', '))}</em><button type="button" class="rm-hear">Hear this part</button>`;
}
function load(i, build = true) {
  const w = WORK[i]; project = i; m = MAPS[w.n]; flow = 0;
  $('#rmT').textContent = w.n; $('#rmS').textContent = w.goal; $('#rmI').textContent = w.i; d.style.setProperty('--p', w.c);
  tabs.innerHTML = m.flows.map((f, i) => `<button type="button" data-f="${i}">${esc(f[0])}</button>`).join('');
  if (!d.open) d.showModal(); body.scrollTop = 0;
  draw(build); pick(0, reduce ? 0 : BUILD_MS, build);
  if (sizeNow() !== drawn) { draw(build); paint(); } // on tablets the step list, filled just now, takes some of the map's height
}
/* ---------- out of the card and back into it (popup.js) ---------- */
let home = null, from = null, moving = false, leaving = false;
const calm = (e) => e.getAnimations().forEach((a) => a.cancel());
// i: number of the project. find(i): the card on the page the map comes from, or null
export async function openMap(i, find) {
  if (d.open || moving) return; home = find; from = reduce ? null : home(i); leaving = false;
  if (!from) { document.documentElement.classList.add('rm-lock'); load(i); return; }
  moving = true; await lift(from); document.documentElement.classList.add('rm-lock'); box.classList.add('wait'); load(i, false);
  d.classList.remove('leave'); await flip(d, box, from, true); calm(box); moving = false; if (!d.open) return;
  if (leaving) { shut(); return; }
  pick(0); // the map is printed on the card already
}
async function shut() {
  if (moving) { leaving = true; return; } // still opening: close as soon as it has arrived
  endGuide(); stop(); const to = reduce ? null : home?.(project); if (!to) { d.close(); return; }
  if (to !== from) { if (from) settle(from); from = to; const r = to.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) to.scrollIntoView({ block: 'center', behavior: 'instant' }); moving = true; await lift(to, 1); if (!d.open) return; }
  moving = true; body.scrollTop = 0; d.classList.add('leave'); await flip(d, box, from, false); d.close();
}

/* ---------- voice guide: reads the map aloud and lights up each step as it speaks ---------- */
const caption = $('#rmS'), voiceBtn = $('#rmV');
function endGuide() {
  hush(); if (!d.classList.contains('talk')) return;
  d.classList.remove('talk'); caption.textContent = WORK[project].goal; voiceBtn.setAttribute('aria-pressed', false); voiceBtn.lastChild.textContent = 'Listen';
}
async function guide() {
  stop(); hush(); d.classList.add('talk'); voiceBtn.setAttribute('aria-pressed', true); voiceBtn.lastChild.textContent = 'Stop';
  const tell = (t) => { caption.textContent = t; return speak(t); };
  pick(0, 0, false); await tell(m.intro);
  for (let f = 0; f < m.flows.length; f++) {
    pick(f, 0, false); await tell(m.flows[f][0] + '.');
    for (let s = 0; s < steps().length; s++) { step = s; paint(); await tell(steps()[s][1]); }
  }
  await tell('That is the whole map. Tap any part to see what it does.'); label(); endGuide();
}
function turnTo(by) { // next or previous project that has a map
  endGuide(); stop(); let i = project; do i = (i + by + WORK.length) % WORK.length; while (!MAPS[WORK[i].n]); load(i);
}
voiceBtn.addEventListener('click', () => { if (d.classList.contains('talk')) endGuide(); else guide(); });
$('#rmL1').addEventListener('click', () => turnTo(-1)); $('#rmL2').addEventListener('click', () => turnTo(1));
// whatever the visitor starts by hand takes over from the guide
for (const e of [tabs, list, go]) e.addEventListener('click', endGuide, true);
note.addEventListener('click', (e) => { if (!e.target.closest('.rm-hear')) return; const id = board.querySelector('[aria-pressed=true]')?.dataset.n; if (id) { endGuide(); stop(); speak(`${m.nodes[id][4]}. ${m.nodes[id][6]}`); } });
d.addEventListener('keydown', (e) => {
  const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!by) return; e.preventDefault(); endGuide(); stop();
  step = Math.max(0, Math.min(steps().length - 1, step + by)); paint(); label();
});

$('#rmX').addEventListener('click', shut);
d.addEventListener('click', (e) => { if (e.target === d) shut(); });
d.addEventListener('cancel', (e) => { if (e.cancelable) { e.preventDefault(); shut(); } }); // a browser may insist on closing at once; the close event then cleans up
d.addEventListener('close', () => {
  endGuide(); stop(); d.querySelectorAll('.ghost').forEach((e) => e.remove()); calm(box); box.classList.remove('wait'); moving = false;
  if (from) { settle(from); from = null; }
  document.documentElement.classList.remove('rm-lock');
});
tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pick(+b.dataset.f); });
list.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { step = +b.dataset.s; stop(); paint(); } });
go.addEventListener('click', () => { if (timer) stop(); else play(step >= steps().length - 1 ? 0 : Math.max(0, step)); });
board.addEventListener('click', (e) => { const r = e.target.closest('.rm-r'); if (r) info(r.dataset.n); });
new ResizeObserver(() => { if (d.open && m && sizeNow() !== drawn) { const part = picked; draw(); paint(); if (part) info(part); } }).observe(board);
