// The card pops out of the page, flies to the middle and turns over: the map is its back. Closing plays it backwards.
// The card (from) is copied into the dialog, so it can fly above everything; its place on the page stays empty meanwhile.
const IN = 'cubic-bezier(.5,0,.8,.4)', OUT = 'cubic-bezier(.2,.8,.25,1)', SPRING = 'cubic-bezier(.3,1.7,.5,1)';
const run = (el, frames, duration, easing) => el.animate(frames, { duration, easing, fill: 'both' }).finished.catch(() => {}); // a cancelled one just ends
const middle = (r) => [r.x + r.width / 2, r.y + r.height / 2];

const POPPED = { translate: '0 -12px', scale: 1.045, boxShadow: '0 34px 70px rgba(0,0,0,.65), 0 0 54px rgba(255,210,63,.4)' };
const FLAT = { translate: '0 0', scale: 1, boxShadow: '0 0 0 rgba(0,0,0,0), 0 0 0 rgba(0,0,0,0)' };
export const lift = (from, time = 260) => run(from, [POPPED], time, SPRING); // starts from wherever the mouse has put it
export function settle(from) { // the card drops back into its place
  from.classList.remove('away'); from.getAnimations().forEach((a) => a.cancel()); from.animate([POPPED, FLAT], { duration: 300, easing: IN });
}

export async function flip(d, box, from, open) {
  const R = box.getBoundingClientRect(), r = from.getBoundingClientRect(), w = from.offsetWidth, h = from.offsetHeight, [x, y] = middle(r), [u, v] = middle(R), g = from.cloneNode(true);
  g.classList.remove('away'); g.classList.add('ghost'); g.inert = true; g.style.setProperty('--p', getComputedStyle(from).getPropertyValue('--p'));
  Object.assign(g.style, { left: x - w / 2 + 'px', top: y - h / 2 + 'px', width: w + 'px', height: h + 'px' }); d.append(g); from.classList.add('away');
  const at = (dx, dy, turn, k) => ({ transform: `perspective(1800px) translate3d(${dx}px,${dy}px,0) rotateY(${turn}deg) scale(${k})` });
  const start = at(0, 0, 0, r.width / w), side = at(u - x, v - y, 90, Math.min(R.width / w, R.height / h) * 0.85), far = at(0, 0, -90, 0.86), flat = at(0, 0, 0, 1);
  if (open) { await run(g, [start, side], 420, IN); g.remove(); box.classList.remove('wait'); await run(box, [far, flat], 460, OUT); } else {
    g.style.visibility = 'hidden'; await run(box, [flat, far], 240, IN); box.classList.add('wait'); g.style.visibility = ''; await run(g, [side, start], 340, OUT); g.remove();
  }
}
