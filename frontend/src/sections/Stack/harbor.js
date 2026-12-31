import { $, esc, reduce } from '../../lib/helpers.js';
import { SKT } from '../../config/site-data.js';
import { LOGO } from '../../config/logos.js';
import { TOOLS } from './tools.js';

/* ---------- tool list ---------- */
const tools = SKT.map(([name, layer, level]) => { const [logo, color, ink, use] = TOOLS[name]; return { name, layer, level, color, ink, use, d: LOGO[logo], path: new Path2D(LOGO[logo]) }; });
const list = $('#hbT');
list.innerHTML = tools.map((t, i) => `<li><button type="button" data-tool="${i}" aria-pressed="false"><span class="hb-l" style="background:${t.color};color:${t.ink}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${t.d}"/></svg></span><span><b>${esc(t.name)}</b><small>${esc(t.use)}</small></span><span class="hb-v" role="img" aria-label="level ${t.level} of 5">${[1, 2, 3, 4, 5].map((n) => `<i${n <= t.level ? ' class="f"' : ''}></i>`).join('')}</span></button></li>`).join('');
const rows = [...list.querySelectorAll('button')];

/* ---------- harbor ----------
   A crane carries one container at a time over the ship. A drop lands in the bay below it, or falls into the sea.
   Once every tool is on board the ship leaves, and the crane is faster for the next one. A container that hangs too long drops by itself.
   Three misses end the game, and so do two containers that dropped by themselves. A click outside the card pauses it. */
const cv = $('#hbC'), view = cv.getContext('2d'), scr = $('#hbScr'), over = $('#hbO'), drop = $('#hbDrop'), msg = $('#hbM');
const BAYS = 3, TIERS = 4, TRIES = 3, SLIPS = 2, RAIL = 26;
// the two looks of the picture; the button in the header switches between them
const NIGHT = {
  sky: [[0, '#0d0a22'], [0.5, '#2a1d4d'], [0.8, '#643a68'], [1, '#b5655f']], stars: 70, orb: [0.3, '#f3efff', 'rgba(214,205,255,.32)', 'rgba(214,205,255,0)'],
  far: '#3a2952', near: '#1f1737', windows: 'rgba(255,214,120,.9)', dark: 0.55, cranes: '#1b1433', sea: ['rgba(38,28,72,.88)', '#0f0b24'], glint: 'rgba(222,214,255,.65)', wave: 'rgba(200,192,255,.13)',
  hull: '#3d3478', edge: '#6358ab', bridge: '#c4bddd', shade: '#9d95bf', glass: '#1a1433', rope: 'rgba(222,216,246,.75)', beam: 'rgba(255,226,122,.14)',
};
const DAY = {
  sky: [[0, '#7fa9ee'], [0.45, '#b7c6f7'], [0.8, '#ffdcc8'], [1, '#fff1c9']], stars: 0, orb: [0.62, '#fffdf0', 'rgba(255,236,170,.6)', 'rgba(255,236,170,0)'],
  far: '#b8b0dc', near: '#8c86bd', windows: 'rgba(255,255,255,.6)', dark: 0.68, cranes: '#6a639c', sea: ['rgba(104,146,214,.86)', '#40639f'], glint: 'rgba(255,250,220,.9)', wave: 'rgba(255,255,255,.34)',
  hull: '#2a2350', edge: '#4a4080', bridge: '#fbf9ff', shade: '#d8d1ec', glass: '#2f2850', rope: 'rgba(28,22,52,.85)', beam: 'rgba(255,255,255,.3)',
};
const START = 0.6, PER_SHIP = 0.35, PER_BOX = 0.015, TOP = 2.8; // crane speed: slow at first, a clear step up with every ship that leaves
const WARN = 3; // seconds of countdown before a hanging container drops by itself
let c = view, W = 0, H = 0, g = {}, back = null, boxes = [], hull = null, inView = false, last = 0, time = 0;
let look = NIGHT, paused = false, hang = 0, record = false, beat = 0; // beat: the best score when this game started
let state = 'idle', bays = [[0, 1, 2, 9], [3, 4, 5], [6, 7, 8]], queue = [], phase = 0, box = null, bits = [], words = [];
let score = 0, best = 0, streak = 0, misses = 0, slips = 0, ships = 0, sail = 0, glow = -1;
try { best = +localStorage.getItem('harbor-best') || 0; } catch (e) { /* private window: no best score */ }

const rect = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
const bayX = (i) => g.bx + i * (g.cw + g.gap) + g.cw / 2;
const topY = (n) => g.deck - n * g.ch;
const swing = () => { const mid = bayX(1), reach = g.cw * 1.5 + g.gap; return { x: mid + Math.sin(phase) * reach, lean: Math.cos(phase) * -0.1 }; };
const speed = () => Math.min(TOP, START + ships * PER_SHIP + (tools.length - queue.length) * PER_BOX);
const patience = () => Math.max(5, 10 - ships); // seconds a container may hang
const tell = (t) => { msg.textContent = t; };

function resize() {
  const w = scr.clientWidth, h = scr.clientHeight, q = Math.min(2, devicePixelRatio); if (!w || !h) return;
  W = w; H = h; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); c.imageSmoothingQuality = 'high';
  const cw = Math.min(146, W * 0.2, H * 0.27), ch = cw * 0.4, gap = 4, sea = H * 0.87, deck = sea - ch * 0.62, bridge = cw * 0.85;
  const length = bridge + BAYS * cw + 2 * gap + cw * 0.45, x = (W - length) / 2;
  g = { cw, ch, gap, sea, deck, bridge, length, x, bx: x + bridge, rope: Math.min(H * 0.17, deck - TIERS * ch - RAIL - ch - 16) };
  back = scenery(q); hull = picture(W, H, q, paintShip); boxes = tools.map((t) => picture(cw, ch, q, () => paintBox(t))); draw();
}
// Paints something once into its own picture. The browser snaps words to whole pixels, so a name painted again on every frame
// would jump about on a ship that moves by less than a pixel; inside a picture it stays where it is. At least twice the size keeps it sharp.
function picture(w, h, q, paint) {
  const o = document.createElement('canvas'), k = Math.max(2, q); o.width = Math.ceil(w * k); o.height = Math.ceil(h * k);
  c = o.getContext('2d'); c.scale(o.width / w, o.height / h); paint(); c = view; return o;
}
// Sky, town and far cranes never move, so they are painted once per size and look
function scenery(q) {
  const o = document.createElement('canvas'); o.width = W * q; o.height = H * q; const b = o.getContext('2d'); b.scale(q, q);
  const sky = b.createLinearGradient(0, 0, 0, g.sea); look.sky.forEach(([p, k]) => sky.addColorStop(p, k));
  b.fillStyle = sky; b.fillRect(0, 0, W, g.sea + 4);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < look.stars; i++) { b.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.6})`; const r = 0.5 + rnd(); b.beginPath(); b.arc(rnd() * W, RAIL + 6 + rnd() * g.sea * 0.5, r, 0, 7); b.fill(); }
  const [high, face, halo, none] = look.orb, sx = W * 0.8, sy = H * high, sun = b.createRadialGradient(sx, sy, 0, sx, sy, H * 0.4); sun.addColorStop(0, face); sun.addColorStop(0.1, face); sun.addColorStop(0.12, halo); sun.addColorStop(1, none); // sun or moon
  b.fillStyle = sun; b.fillRect(0, 0, W, g.sea);
  for (const [color, tall, wide] of [[look.far, 0.2, 0.05], [look.near, 0.13, 0.07]]) for (let x = -10; x < W;) {
    const w = W * wide * (0.6 + rnd()), h = H * tall * (0.4 + rnd()); b.fillStyle = color; b.fillRect(x, g.sea - h, w, h);
    if (color === look.near) for (let y = g.sea - h + 6; y < g.sea - 8; y += 9) for (let u = x + 5; u < x + w - 5; u += 8) if (rnd() > look.dark) { b.fillStyle = look.windows; b.fillRect(u, y, 3, 4); }
    x += w + W * 0.012;
  }
  b.strokeStyle = look.cranes; b.lineWidth = 3; // two far cranes
  for (const [x, s] of [[W * 0.08, 1], [W * 0.93, -1]]) { const t = g.sea - H * 0.34; b.beginPath(); b.moveTo(x, g.sea); b.lineTo(x, t); b.moveTo(x + 16 * s, g.sea); b.lineTo(x + 16 * s, t); b.moveTo(x - 22 * s, t + 10); b.lineTo(x + 62 * s, t + 10); b.moveTo(x + 8 * s, t - 14); b.lineTo(x + 62 * s, t + 10); b.moveTo(x + 8 * s, t - 14); b.lineTo(x - 22 * s, t + 10); b.stroke(); }
  return o;
}
function container(i, x, y, turn = 0, light = '') { // x, y: middle of the top edge
  const { cw: w, ch: h } = g; c.save(); c.translate(x, y + h / 2); c.rotate(turn);
  if (light) { c.shadowColor = light; c.shadowBlur = 22; }
  c.drawImage(boxes[i], -w / 2, -h / 2, w, h); c.restore();
}
function paintBox(t) {
  const { cw: w, ch: h } = g; rect(0, 0, w, h, t.color);
  const rib = Math.max(5, w / 20); for (let i = rib; i < w - 3; i += rib) { rect(i, 3, rib * 0.38, h - 6, 'rgba(0,0,0,.17)'); rect(i + rib * 0.38, 3, 1, h - 6, 'rgba(255,255,255,.16)'); }
  rect(0, 0, w, 3, 'rgba(255,255,255,.35)'); rect(0, h - 3, w, 3, 'rgba(0,0,0,.35)'); rect(0, 0, 3, h, 'rgba(0,0,0,.2)'); rect(w - 3, 0, 3, h, 'rgba(0,0,0,.28)');
  for (const [i, j] of [[0, 0], [w - 6, 0], [0, h - 5], [w - 6, h - 5]]) rect(i, j, 6, 5, 'rgba(20,16,34,.75)');
  const s = h * 0.7, x0 = (w - s) / 2; rect(x0 - 6, h * 0.1, s + 12, h * 0.8, t.color); // the logo only, on a plain plate
  c.fillStyle = t.ink; c.translate(x0, (h - s) / 2); c.scale(s / 24, s / 24); c.fill(t.path);
}
function ship(dx, bob) {
  c.save(); c.translate(dx, bob); c.drawImage(hull, 0, 0, W, H);
  bays.forEach((stack, i) => stack.forEach((k, n) => container(k, bayX(i), topY(n + 1), 0, k === glow ? '#ffe27a' : '')));
  c.restore();
}
function paintShip() {
  const { x, length: L, deck, sea, bridge, ch, cw } = g, low = sea + ch * 0.5;
  // bridge, funnel and mast stand behind the containers
  const bw = bridge * 0.62, bt = deck - ch * 3.1, b0 = x + bridge * 0.2; rect(b0, bt, bw, deck - bt, look.bridge); rect(b0 + bw * 0.78, bt, bw * 0.22, deck - bt, look.shade); rect(b0 - bw * 0.12, bt - 5, bw * 1.24, 6, '#fff');
  rect(b0 + bw * 0.08, bt + ch * 0.25, bw * 0.84, ch * 0.34, look.glass); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) rect(b0 + bw * (0.14 + k * 0.27), bt + ch * (0.95 + r * 0.62), bw * 0.14, ch * 0.22, '#ffd98a');
  rect(b0 + bw * 0.2, bt - ch * 0.62, bw * 0.36, ch * 0.55, '#ffd23f'); rect(b0 + bw * 0.2, bt - ch * 0.62, bw * 0.36, ch * 0.16, '#2f2850'); rect(b0 + bw * 0.8, bt - ch * 0.9, 2, ch * 0.9, look.bridge);
  // hull
  const side = (top, color, inset) => { c.fillStyle = color; c.beginPath(); c.moveTo(x + inset, top); c.lineTo(x + L - inset * 0.4, top); c.quadraticCurveTo(x + L - cw * 0.2, low - ch * 0.2, x + L - cw * 0.34, low); c.lineTo(x + cw * 0.16, low); c.quadraticCurveTo(x + inset, low - ch * 0.2, x + inset, top); c.fill(); };
  side(deck, look.hull, 0); c.save(); c.beginPath(); c.rect(0, sea - ch * 0.02, W * 2, H); c.clip(); side(deck, '#d05846', 0); c.restore();
  rect(x + 2, deck, L - 4, 3, look.edge);
  c.fillStyle = '#f2f0fa'; c.font = `700 ${Math.max(10, ch * 0.22)}px "JetBrains Mono",monospace`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('DEEPAM-PROD', x + bridge * 0.35, deck + ch * 0.42);
  const from = Math.max(x + bridge, x + bridge * 0.35 + c.measureText('DEEPAM-PROD').width + 8); // the stripe starts after the name, also on phones
  rect(from, deck + ch * 0.2, x + bridge + cw * 2.6 - from, 3, '#ffd23f');
}
function water() {
  const s = c.createLinearGradient(0, g.sea, 0, H); s.addColorStop(0, look.sea[0]); s.addColorStop(1, look.sea[1]); c.fillStyle = s; c.fillRect(0, g.sea + 3, W, H);
  c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const y = g.sea + 8 + (i * 37 % Math.max(1, H - g.sea - 12)), len = 18 + i * 13 % 34, x = ((i * 97 + time * (8 + i % 5 * 4)) % (W + 80)) - 40, sun = Math.abs(x - W * 0.8) < W * 0.1; c.strokeStyle = sun ? look.glint : look.wave; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke(); }
}
function crane() {
  rect(0, RAIL - 16, W, 4, '#c99c1c'); rect(0, RAIL - 2, W, 5, '#ffd23f'); c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.beginPath(); for (let x = -8; x < W; x += 24) { c.moveTo(x, RAIL - 2); c.lineTo(x + 12, RAIL - 14); c.lineTo(x + 24, RAIL - 2); } c.stroke();
  if (state === 'idle' || state === 'over' || state === 'leave') return;
  const { x, lean } = swing(), held = state === 'aim', len = g.rope, ex = x + Math.sin(lean) * len, ey = RAIL + 6 + len;
  rect(x - 17, RAIL - 6, 34, 12, '#2a2350'); rect(x - 12, RAIL + 6, 24, 4, '#ffd23f');
  const w = g.cw * 0.42; c.strokeStyle = look.rope; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 9, RAIL + 9); c.lineTo(ex - w, ey - 7); c.moveTo(x + 9, RAIL + 9); c.lineTo(ex + w, ey - 7); c.stroke();
  rect(ex - w - 4, ey - 8, w * 2 + 8, 7, '#ffd23f');
  if (held && queue.length) { // a soft beam shows where it would land
    const left = patience() - hang, late = left < WARN;
    c.fillStyle = look.beam; c.fillRect(ex - g.cw / 2, ey + g.ch, g.cw, g.deck - ey - g.ch); container(queue[0], ex, ey, -lean * 0.5, late ? '#ff6b5a' : '');
    if (late) { // countdown between the ropes
      const my = RAIL + 4 + len * 0.55; c.fillStyle = '#e5483a'; c.beginPath(); c.arc((x + ex) / 2, my, 12, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.font = '700 15px "Inter Tight",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(Math.max(1, Math.ceil(left)), (x + ex) / 2, my + 1);
    }
  }
}
function draw() {
  if (!back) return; c.drawImage(back, 0, 0, W, H);
  const bob = reduce ? 0 : Math.sin(time * 1.3) * 1.6; ship(sail, bob); water(); crane();
  if (box) container(box.i, box.x, box.y, box.turn);
  for (const p of bits) { c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; for (const w of words) { c.globalAlpha = Math.min(1, w.life * 1.6); c.font = `700 ${w.size}px "Inter Tight",sans-serif`; c.lineWidth = 5; c.strokeStyle = 'rgba(30,22,58,.85)'; c.strokeText(w.t, w.x, w.y); c.fillStyle = w.color; c.fillText(w.t, w.x, w.y); }
  c.globalAlpha = 1;
}
const spray = (x, y, color, n, up) => { if (!reduce) for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * up - 40, r: 1.5 + Math.random() * 2.5, life: 1, color }); };
const word = (t, x, y, color = '#fff', size = 18) => words.push({ t, x, y, color, size, life: 1 });

function hud() {
  $('#hbN').textContent = `${bays.flat().length}/${tools.length}`; const s = $('#hbS'); s.textContent = `score ${score}${record ? ' · new best' : best ? ` · best ${best}` : ''}`; s.classList.toggle('new', record);
  const left = TRIES - misses, hearts = $('#hbL'); hearts.setAttribute('aria-label', `${left} tries left`); hearts.innerHTML = Array.from({ length: TRIES }, (_, i) => `<i${i < left ? ' class="f"' : ''}></i>`).join('');
  const on = new Set(bays.flat()), playing = !paused && state !== 'idle' && state !== 'over';
  rows.forEach((r, i) => { r.classList.toggle('in', on.has(i)); r.classList.toggle('next', playing && queue[0] === i && !on.has(i)); });
}
function newShip() {
  bays = Array.from({ length: BAYS }, () => []); queue = tools.map((_, i) => i).sort(() => Math.random() - 0.5); misses = 0; state = 'arrive'; sail = reduce ? 0 : -W; box = null; glow = -1; mark(-1); hud();
  if (ships) word(`Ship ${ships + 1} · faster`, W / 2, H * 0.4, '#ffe27a', Math.min(26, W * 0.065));
}
function start() {
  score = streak = slips = ships = 0; phase = -1.2; record = false; beat = best; play(); newShip(); tell('The ship is coming in.');
}
// The card glows only while a game is running
function play() { paused = false; over.hidden = true; drop.disabled = false; $('#hb').classList.add('playing'); scr.focus({ preventScroll: true }); }
function stop(title, note, button, isNew = false) {
  drop.disabled = true; $('#hb').classList.remove('playing'); $('#hbOt').textContent = title; $('#hbOt').classList.toggle('new', isNew); $('#hbOs').textContent = note; $('#hbPlay').textContent = button; over.hidden = false; hud();
}
function pause() { if (paused || state === 'idle' || state === 'over') return; paused = true; stop('Paused', `score ${score}`, '▶ RESUME'); }
function resume() { play(); hud(); }
const go = () => { if (paused) resume(); else start(); };
function add(points) {
  score += points; if (record || !beat || score <= beat) return;
  record = true; word('New best score!', W / 2, H * 0.42, '#ffe27a', Math.min(28, W * 0.07)); spray(W / 2, H * 0.42, '#ffe27a', 34, 260);
}
function next() { state = 'aim'; hang = 0; tell(`${tools[queue[0]].name}: ${tools[queue[0]].use}.`); hud(); }
function letGo() {
  if (state !== 'aim') return; const { x, lean } = swing(); state = 'fall';
  box = { i: queue[0], x: x + Math.sin(lean) * g.rope, y: RAIL + 6 + g.rope, vx: 0, vy: 40, turn: 0, spin: 0, lost: false };
}
function landed(i, off) {
  const id = queue.shift(), near = Math.abs(off) < g.cw * 0.09; bays[i].push(id); box = null; streak = near ? streak + 1 : 0;
  const won = (near ? 150 : 100) + Math.min(streak, 6) * 25; add(won); const y = topY(bays[i].length);
  word(near ? (streak > 1 ? `Perfect ×${streak}` : 'Perfect') : `+${won}`, bayX(i), y - 14, near ? '#ffe27a' : '#fff', near ? 21 : 17); spray(bayX(i), y + g.ch, near ? '#ffe27a' : '#cfc7e6', near ? 18 : 8, 120);
  if (!queue.length) { ships++; add((TRIES - misses) * 100); keep(); }
  if (slips >= SLIPS) end(); else if (queue.length) next(); else { state = 'leave'; hud(); tell(`Ship ${ships} is fully loaded and on its way. The next crane is faster.`); word('Ship fully loaded', W / 2, H * 0.3, '#7cf29a', Math.min(30, W * 0.07)); }
}
function lost() {
  spray(box.x, g.sea + 6, '#bfe3ff', 26, 300); box = null; streak = 0; misses++; hud();
  if (misses < TRIES && slips < SLIPS) { state = 'aim'; hang = 0; tell(`Splash. ${tools[queue[0]].name} gets another try.`); } else end();
}
function end() {
  state = 'over'; words = []; const why = slips >= SLIPS ? 'Two dropped by themselves' : 'Three fell into the sea'; record = score > beat; keep(); const sent = ships ? `${ships} ${ships === 1 ? 'ship' : 'ships'} sent` : '';
  if (record) { stop(`★ New best: ${score}`, [why, sent, beat && `old best ${beat}`].filter(Boolean).join(' · '), '↻ PLAY AGAIN', true); spray(W / 2, H * 0.3, '#ffe27a', 60, 320); } else stop(`${score} points`, [why, sent, `best ${best}`].filter(Boolean).join(' · '), '↻ PLAY AGAIN');
  tell(`${why}. ${record ? `New best score: ${score}.` : 'The harbor is closed for now.'}`);
}
const keep = () => { if (score > best) { best = score; try { localStorage.setItem('harbor-best', best); } catch (e) { /* private window */ } } };

function step(dt) {
  time += dt; phase += dt * speed();
  bits = bits.filter((p) => { p.life -= dt * 1.5; p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.life > 0; });
  words = words.filter((w) => { w.life -= dt * 0.75; w.y -= 24 * dt; return w.life > 0; });
  if (state === 'arrive') { sail += -sail * Math.min(1, dt * 3.2); if (Math.abs(sail) < 2) { sail = 0; next(); } }
  if (state === 'leave') { sail += (40 + Math.max(0, sail) * 1.9) * dt; if (sail > W || reduce) { newShip(); } }
  if (state === 'aim') {
    const was = patience() - hang; hang += dt; const left = patience() - hang;
    if (was >= WARN && left < WARN) tell(`${tools[queue[0]].name} is slipping. Drop it now!`);
    if (left <= 0) { slips++; word(slips < SLIPS ? 'Too slow! Once more ends the game' : 'Too slow!', W / 2, RAIL + g.rope + g.ch + 26, '#ff9d8f', Math.min(20, W * 0.05)); letGo(); }
  }
  if (state !== 'fall') return;
  const b = box, was = b.y; b.vy += 1500 * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.turn += b.spin * dt;
  if (b.lost) { if (b.y > g.sea) lost(); return; }
  const i = Math.max(0, Math.min(BAYS - 1, Math.round((b.x - bayX(0)) / (g.cw + g.gap)))), off = b.x - bayX(i), n = bays[i].length;
  const y = topY(n + 1), over1 = Math.abs(off) < g.cw * 0.95; if (b.y < y || was > y + g.ch) { if (b.y > g.sea) lost(); return; }
  if (Math.abs(off) < g.cw * 0.4 && n < TIERS) { landed(i, off); return; }
  if (over1) { b.lost = true; b.y = y; b.vy = -230; b.vx = (off || 1) > 0 ? 170 : -170; b.spin = Math.sign(b.vx) * 3.4; if (n >= TIERS) word('Bay is full', b.x, y - 14, '#ff9d8f'); }
}
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(0.04, (t - last) / 1000); last = t;
  if (paused || !inView || document.hidden || document.querySelector('dialog[open]') || (reduce && state === 'idle')) return; step(dt); draw();
}
function mark(i) { glow = i; document.querySelectorAll('[data-tool]').forEach((r) => r.setAttribute('aria-pressed', +r.dataset.tool === i)); if (!inView || reduce || paused) draw(); }

$('#hbPlay').addEventListener('click', go); drop.addEventListener('click', letGo);
scr.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; if (over.hidden) letGo(); else if (paused) resume(); });
scr.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button')) { e.preventDefault(); if (e.repeat) return; if (over.hidden) letGo(); else go(); } });
$('#hbLight').addEventListener('click', (e) => {
  const b = e.currentTarget, day = look === NIGHT; look = day ? DAY : NIGHT; b.setAttribute('aria-pressed', day); b.textContent = day ? '☾ Lights off' : '☀ Lights on'; resize();
  if (e.detail && over.hidden) scr.focus({ preventScroll: true }); // Space drops the container again, instead of pressing this button
});
// pointerup, like the server room: a finger that scrolls the page ends in pointercancel, so scrolling doesn't pause the game
document.addEventListener('pointerup', (e) => { if (!e.target.closest?.('#hb')) pause(); }, true);
// a tool in the list lights up its container on the ship
list.parentElement.addEventListener('click', (e) => { const b = e.target.closest('[data-tool]'); if (!b) return; const i = +b.dataset.tool; mark(glow === i ? -1 : i); });
new ResizeObserver(resize).observe(scr); new IntersectionObserver((es) => { inView = es[es.length - 1].isIntersecting; }).observe(scr);
document.fonts?.ready.then(resize); // the ship's name again, now in the right font
hud(); requestAnimationFrame(frame);
