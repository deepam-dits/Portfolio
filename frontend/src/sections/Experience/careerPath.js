import { $, reduce } from '../../lib/helpers.js';

/* ---------- career path: the dot follows the scroll down the timeline ---------- */
const TAIL = 90; // px, longest tail behind the dot
const tl = $('#tl'), jobs = [...tl.querySelectorAll('.ti')], dot = document.createElement('div');
dot.className = 'tdot'; dot.setAttribute('aria-hidden', 'true');
jobs[0].append(dot); // inside the first job, so the last one stays the list's last child (Experience.css)

const middle = (job) => job.offsetTop + 14; // the job's circle on the line
let y = middle(jobs[0]), goal = y, frame = 0;

function move() {
  y += (goal - y) * (reduce ? 1 : 0.14);
  dot.style.transform = `translateY(${y}px)`;
  dot.style.setProperty('--tail', Math.min(TAIL, Math.max(0, y - middle(jobs[0]))) + 'px');
  const here = jobs.filter((job) => y >= middle(job) - 24).pop() || jobs[0];
  jobs.forEach((job) => job.classList.toggle('here', job === here));
  frame = Math.abs(goal - y) > 0.4 ? requestAnimationFrame(move) : 0;
}
function follow() {
  const r = tl.getBoundingClientRect();
  goal = Math.max(middle(jobs[0]), Math.min(middle(jobs[jobs.length - 1]), innerHeight * 0.55 - r.top));
  if (!frame) frame = requestAnimationFrame(move);
}
addEventListener('scroll', follow, { passive: true });
new ResizeObserver(follow).observe(tl);
