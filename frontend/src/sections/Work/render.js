import { $, esc, reduce } from '../../lib/helpers.js';
import { WORK } from '../../config/site-data.js';
import { mini, openMap } from '../../components/ProjectMap/projectMap.js';
import { CATS } from './categories.js';

const kind = Object.fromEntries(CATS.map((c) => [c[0], c])), grid = $('#workGrid'), bar = $('#wk'), say = $('#wkSay');
const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const POP = '<path d="M14 4h6v6M20 4l-7.5 7.5M10 20H4v-6M4 20l7.5-7.5"/>';

/* ---------- the cards. pj is the place on the page, pj-c the card that pops out of it ---------- */
const html = (w, i) => `<article class="pj" data-w="${i}" style="--p:${w.c}"><div class="pj-c">
  <div class="pj-bar"><span>deploy/${esc(w.n.toLowerCase().replace(/\s+/g, '-'))}</span><span class="badge ${w.s === 'bld' ? 'b' : ''}"><i></i>${w.s === 'bld' ? 'Building' : 'Running'}</span></div>
  <div class="pj-m">${mini(w.n)}</div>
  <div class="pj-b"><div class="pj-h"><span class="pi">${w.i}</span><div><h3>${esc(w.n)}</h3><div class="rl">${esc(w.r)}</div></div></div>
    <p class="goal">${esc(w.goal)}</p><ul class="did">${w.did.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><div class="tags">${w.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
    <div class="pj-f"><div class="kinds">${w.cat.map((c) => `<span class="kind" style="--k:${kind[c][3]}">${icon(kind[c][4])}${esc(kind[c][1])}</span>`).join('')}</div><button type="button" class="wgo" aria-label="Open the map of ${esc(w.n)}">${icon(POP)}Open the map</button></div></div>
</div></article>`;
grid.innerHTML = WORK.map(html).join('');
const cards = [...grid.children];

/* ---------- kinds of work ---------- */
let cat = 'all';
const GRID = '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>';
const count = (n) => `${n} ${n === 1 ? 'project' : 'projects'}`;
const choice = (id, name, n, color, ic) => `<button type="button" data-c="${id}" style="--k:${color}">${icon(ic)}<b>${esc(name)}</b><small>${id === 'dev' ? 'Python · Go' : count(n)}</small></button>`;
bar.innerHTML = choice('all', 'All projects', WORK.length, 'var(--yel)', GRID) + CATS.map(([id, n, , color, ic]) => choice(id, n, WORK.filter((w) => w.cat.includes(id)).length, color, ic)).join('');
function filter(move) {
  [...bar.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === cat));
  say.textContent = cat === 'all' ? 'A project can belong to more than one kind of work.' : kind[cat][2];
  cards.forEach((c, i) => { c.hidden = cat !== 'all' && !WORK[i].cat.includes(cat); });
  if (move && !reduce) cards.filter((c) => !c.hidden).forEach((c, n) => c.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: n * 60, easing: 'ease-out', fill: 'backwards' }));
}
bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { cat = b.dataset.c; filter(true); } });
filter(false);

/* ---------- a click pops the card out and opens its map ---------- */
const face = (i) => (cards[i].hidden ? null : cards[i].firstElementChild);
grid.addEventListener('click', (e) => { const c = e.target.closest('.pj'); if (c && !String(getSelection())) openMap(+c.dataset.w, face); });
