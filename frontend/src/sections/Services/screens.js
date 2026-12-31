// The working examples of the workbench: four for each part of the job, keyed by the service id in site-data.js (CAPS).
// name: text of the example button. action: text of the run button. hint: line under the screen. html(): what it shows first. run(k): what the button does.
// k: { scr, say(text, tone), label(text, off), wait(ms) } from render.js. An example is done when it says something with the tone 'good'.
const one = (k, s) => k.scr.querySelector(s), all = (k, s) => [...k.scr.querySelectorAll(s)];
const code = (s) => s.replace(/("[^"]*")/g, '<q>$1</q>').replace(/^(\s*)(resource|module|lifecycle|name|on|run|uses|env)\b/gm, '$1<b>$2</b>').replace(/(#.*)$/gm, '<s>$1</s>');
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

/* ---- a table that is checked row by row. bad: [row, column, text once it is fixed] ---- */
const table = ({ cols, widths, rows, bad, foot = '', check, found, fix, fixing, fixed, gone, after, ...rest }) => ({
  ...rest,
  html: () => `<div class="tb" style="--c:${widths}"><div class="tb-r tb-h">${cols.map((c) => `<span>${c}</span>`).join('')}</div>${rows.map((r) => `<div class="tb-r" data-r>${r.map((c) => `<span>${c}</span>`).join('')}</div>`).join('')}${foot}</div>`,
  async run(k) {
    const cell = ([r, c]) => all(k, '[data-r]')[r].children[c];
    if (k.scr.dataset.found) {
      delete k.scr.dataset.found; k.label(fixing, true);
      for (const b of bad) { cell(b).className = 'fixed'; if (gone) cell(b).parentElement.classList.add('gone'); else cell(b).textContent = b[2]; await k.wait(420); }
      after?.(k); k.say(fixed, 'good'); k.label('Start over'); return;
    }
    k.scr.innerHTML = this.html(); k.label('Checking…', true); k.say(check);
    for (const [r, e] of all(k, '[data-r]').entries()) { e.classList.add('scan'); await k.wait(400); e.classList.remove('scan'); e.classList.add('seen'); bad.filter((b) => b[0] === r).forEach((b) => { cell(b).className = 'bad'; }); }
    k.scr.dataset.found = 1; k.say(found, 'bad'); k.label(fix);
  },
});

/* ==== environments ==== */
const CHECKS = ['app answers', 'database reachable', 'disk and memory'];
const machine = (n, em, small, strong, checks, i) => `<div class="en-c" data-e="${i}"><header><b>${n}</b><em>${em}</em></header>
    <div class="en-u"><i></i><i></i><i></i><span></span><span></span></div><div class="en-u"><i></i><i></i><i></i><span></span><span></span></div>
    <div class="en-v"><small>${small}</small><strong>${strong}</strong></div><ul>${checks.map((c) => `<li class="ok">${c}</li>`).join('')}</ul></div>`;
const ENVS = [['Dev', 'dev'], ['Staging', 'staging'], ['Production', 'prod']];
const release = { // one version moves from dev to production, and only healthy steps let it on
  name: 'Release a version', action: 'Release v2.4', hint: 'A new version is tested in dev, proven in staging, then released.',
  html: () => `<div class="en">${ENVS.map(([n, id], i) => machine(n, 'healthy', id, 'v2.3', CHECKS, i)).join('')}</div>`,
  async run(k) {
    k.scr.innerHTML = this.html(); k.label('Releasing…', true);
    for (const i of [0, 1, 2]) {
      const c = one(k, `[data-e="${i}"]`), li = [...c.querySelectorAll('li')], em = c.querySelector('em');
      c.classList.add('busy'); em.textContent = 'updating'; li.forEach((e) => { e.className = ''; });
      k.say(`${ENVS[i][0]}: v2.4 is starting. Health checks decide if it stays.`); await k.wait(700);
      c.querySelector('strong').textContent = 'v2.4';
      for (const e of li) { e.className = 'try'; await k.wait(380); e.className = 'ok'; }
      c.classList.remove('busy'); c.classList.add('new'); em.textContent = 'healthy'; await k.wait(420);
    }
    k.say('Live in production, and every environment is healthy.', 'good'); k.label('Release again');
  },
};
const failover = { // one of three servers dies: visitors move to the others, a new one takes its place
  name: 'A server fails', action: 'Break server B', hint: 'Three servers share the visitors. Break one and see who notices.',
  html: () => `<div class="lb"><div class="lb-t"><small>visitors</small>${times(3, (i) => `<i data-t="${i}" style="flex-grow:1"><b></b><b></b><b></b></i>`)}</div>
    <div class="en">${['A', 'B', 'C'].map((n, i) => machine('Server ' + n, 'healthy', 'traffic', '33%', ['answers in time', 'health check'], i)).join('')}</div></div>`,
  async run(k) {
    k.scr.innerHTML = this.html(); k.label('Watching…', true);
    const c = all(k, '.en-c'), b = c[1], em = b.querySelector('em'), li = [...b.querySelectorAll('li')];
    const share = (...p) => p.forEach((v, i) => { one(k, `[data-t="${i}"]`).style.flexGrow = v / 100; c[i].querySelector('strong').textContent = v + '%'; });
    await k.wait(300); b.classList.add('down'); em.textContent = 'no answer'; li[0].className = 'no'; k.say('Server B stopped answering.', 'bad');
    for (const n of [1, 2, 3]) { li[1].className = 'try'; li[1].textContent = `health check ${n} of 3`; await k.wait(520); }
    li[1].className = 'no'; share(50, 0, 50); k.say('Three checks failed, so visitors now go to A and C only.', 'warn'); await k.wait(1300);
    b.classList.remove('down'); b.classList.add('busy'); em.textContent = 'starting'; li[0].className = 'try'; li[1].className = ''; k.say('A fresh server starts in its place, from the same image.'); await k.wait(1300);
    li[0].className = 'ok'; li[1].className = 'try'; await k.wait(600); li[1].className = 'ok'; li[1].textContent = 'health check'; b.classList.remove('busy'); b.classList.add('new'); em.textContent = 'healthy'; share(33, 33, 33);
    k.say('Back to three healthy servers. No visitor saw an error page.', 'good'); k.label('Break it again');
  },
};
const DB = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/></svg>';
const SAFE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4" width="17" height="15" rx="2"/><circle cx="12" cy="11.5" r="3.5"/><path d="M12 8v1.5M12 13.5V15M8.5 11.5H10M14 11.5h1.5M7 19v2M17 19v2"/></svg>';
const backup = { // a backup only counts when it was restored
  name: 'Back up and restore', action: 'Run tonight’s backup', hint: 'A backup is only worth something once it has been restored.',
  html: () => `<div class="fl"><div class="fl-n"><div class="on">${DB}<b>Database</b><small>live</small></div><i></i><div>${SAFE}<b>Backup</b><small>empty</small></div><i></i><div>${DB}<b>Test copy</b><small>empty</small></div></div>
    <ul>${['Every table is there', 'The newest order is there', 'The app starts on the copy'].map((t) => `<li><i class="st"></i>${t}</li>`).join('')}</ul></div>`,
  async run(k) {
    k.scr.innerHTML = this.html(); k.label('Working…', true); const [, safe, copy] = all(k, '.fl-n>div'), [a, b] = all(k, '.fl-n>i'), li = all(k, 'li .st');
    k.say('02:00. The database is copied and locked away.'); a.className = 'go'; await k.wait(1300); safe.className = 'on'; safe.lastChild.textContent = 'encrypted';
    k.say('Now the part most people skip: restoring it.'); b.className = 'go'; await k.wait(1300); copy.className = 'on'; copy.lastChild.textContent = 'restored';
    for (const e of li) { e.className = 'st run'; await k.wait(520); e.className = 'st ok'; }
    k.say('Restored and checked, so this backup can be trusted.', 'good'); k.label('Run it again');
  },
};
const settings = table({
  name: 'Find a wrong setting', action: 'Compare environments', hint: 'Same app, own settings for each environment. One of them is wrong.',
  cols: ['Setting', 'Dev', 'Staging', 'Prod'], widths: '1.2fr 1fr 1fr 1fr',
  rows: [['Database', 'dev-db', 'prod-db', 'prod-db'], ['Log level', 'debug', 'info', 'warn'], ['Emails', 'test box', 'test box', 'real'], ['Servers', '1', '1', '3'], ['Debug page', 'on', 'off', 'off']],
  bad: [[0, 2, 'stage-db']], check: 'Every setting is compared across the three environments.', found: 'Staging writes into the production database. One test could change real data.',
  fix: 'Fix the setting', fixing: 'Fixing…', fixed: 'Staging has its own database again, and a test can’t touch real data.',
});

/* ==== ci/cd ==== */
const JOBS = [['Build', '14s', ['npm ci', 'npm run build', '✓ build finished']], ['Test', '22s', ['npm test', '✓ all tests passed']], ['Image', '31s', ['docker build -t api:4f1c .', 'docker push api:4f1c', '✓ image pushed']], ['Deploy', '18s', ['rolling out api:4f1c', 'waiting for health check', '✓ live, no downtime']]];
// a workflow run with its log. broken: { job, lines, say, fix, commit }: the first run stops at that job, the next one passes
const pipeline = ({ commit, good, again, broken, ...rest }) => ({
  ...rest,
  html: (title = commit) => `<div class="ci"><div class="ci-h"><i class="st"></i><b>${title}</b><small>main · 4f1c</small></div>
    <ol>${JOBS.map(([n, t]) => `<li><i class="st"></i><b>${n}</b><small data-t="${t}">waiting</small></li>`).join('')}</ol><pre aria-hidden="true"><span class="dim">Waiting for a push…</span></pre></div>`,
  async run(k) {
    const fails = broken && !k.scr.dataset.found; delete k.scr.dataset.found;
    k.scr.innerHTML = this.html(broken && !fails ? broken.commit : commit); k.label('Running…', true);
    const log = one(k, 'pre'), head = one(k, '.ci-h .st'), li = all(k, 'li'); log.textContent = ''; head.className = 'st run';
    const line = (t) => { const e = document.createElement('span'), c = t[0] === '✓' ? 'yes' : t[0] === '✕' ? 'nope' : ''; e.className = c; e.textContent = (c || t[0] === ' ' ? '' : '$ ') + t; log.append(e); log.scrollTop = log.scrollHeight; };
    for (const [i, [n, t, lines]] of JOBS.entries()) {
      const stop = fails && i === broken.job; li[i].firstChild.className = 'st run'; li[i].lastChild.textContent = 'running'; k.say(`${n} is running.`);
      for (const l of stop ? broken.lines : lines) { line(l); await k.wait(480); }
      li[i].firstChild.className = stop ? 'st no' : 'st ok'; li[i].lastChild.textContent = stop ? 'failed' : t;
      if (stop) { li.slice(i + 1).forEach((e) => { e.lastChild.textContent = 'skipped'; }); head.className = 'st no'; k.scr.dataset.found = 1; k.say(broken.say, 'bad'); k.label(broken.fix); return; }
      li[i].classList.add('ok');
    }
    head.className = 'st ok'; k.say(good, 'good'); k.label(again);
  },
});
const push = pipeline({ name: 'Push and ship', action: 'Push a commit', hint: 'Every push runs the same four jobs. If one fails, nothing ships.', commit: 'Fix login timeout', good: 'Shipped in under two minutes, with nobody copying files by hand.', again: 'Push another commit' });
const redTest = pipeline({
  name: 'A test fails', action: 'Push a mistake', hint: 'This commit has a mistake in it. See how far it gets.', commit: 'Change order total', good: 'The fix passed every job and went live. The mistake never did.', again: 'Start over',
  broken: { job: 1, lines: ['npm test', '✕ order total', '  expected 120, got 102', '✕ 1 test failed'], say: 'Stopped at the tests. Nothing was deployed, so no visitor ever sees it.', fix: 'Push the fix', commit: 'Fix order total' },
});
const canary = { // a few visitors get the new version first
  name: 'Release to a few first', action: 'Release to 10%', hint: 'A new version meets 1 in 10 visitors before it meets everyone.',
  html: () => `<div class="ca">${[['v2.3', 'now live', 100], ['v2.4', 'new', 0]].map(([v, s, p]) => `<div class="ca-r"><b>${v}</b><small>${s}</small><div><i style="width:${p}%"></i></div><em>${p}%</em></div>`).join('')}
    <div class="ca-e"><header>Errors on the new version</header><div>${times(24, () => '<i></i>')}<u></u></div></div></div>`,
  async run(k) {
    const second = !!k.scr.dataset.found; delete k.scr.dataset.found; k.scr.innerHTML = this.html(); k.label('Releasing…', true);
    const rows = all(k, '.ca-r'), bars = all(k, '.ca-e div i'); let n = 0;
    const share = (p) => [100 - p, p].forEach((v, i) => { rows[i].querySelector('i').style.width = v + '%'; rows[i].querySelector('em').textContent = v + '%'; });
    const errors = async (list) => { for (const h of list) { const e = bars[n++]; e.style.height = h + '%'; e.className = h > 45 ? 'bad' : 'on'; await k.wait(150); } };
    share(10); k.say('1 in 10 visitors now gets v2.4. The errors are watched.'); await k.wait(500);
    if (!second) {
      await errors([8, 10, 7, 12, 34, 62, 88]); share(0); rows[1].classList.add('no'); k.scr.dataset.found = 1;
      k.say('Errors jumped, so everyone is back on v2.3 by itself. Most visitors never noticed.', 'bad'); k.label('Release the fix'); return;
    }
    await errors([8, 10, 7, 9, 11, 8]); share(50); k.say('Quiet. Now half of the visitors.'); await errors([9, 7, 10, 8, 11, 9]); share(100); rows[1].classList.add('ok'); await errors([8, 9, 7, 8]);
    k.say('Everyone is on v2.4, and it was proven on real traffic first.', 'good'); k.label('Start over');
  },
};
const PLAN = [['Install', 0, 3, 0, 0.5], ['Lint', 3, 1, 0.5, 1], ['Tests', 4, 5, 0.5, 2.5], ['Build', 9, 3, 0.5, 2.5], ['Image', 12, 3, 3, 1]]; // name, start and length before, start and length after (minutes)
const faster = {
  name: 'Make it faster', action: 'Speed it up', hint: 'One job waits for the next, and every run downloads the same packages again.',
  html: () => `<div class="ga"><div class="ga-l">${PLAN.map(([n, s, l]) => `<div><b>${n}</b><span><i style="left:${s / 15 * 100}%;width:${l / 15 * 100}%"></i></span></div>`).join('')}</div>
    <div class="ga-x"><span>0</span><span>5</span><span>10</span><span>15 min</span></div><p>Waiting for each push: <strong>15 min</strong></p></div>`,
  async run(k) {
    if (one(k, '.ga').classList.contains('quick')) k.scr.innerHTML = this.html(); k.label('Changing…', true); const bars = all(k, '.ga i'), total = one(k, 'strong');
    const set = (i, s, l) => { bars[i].style.left = s / 15 * 100 + '%'; bars[i].style.width = l / 15 * 100 + '%'; };
    k.say('First, packages are kept between runs, so installing takes seconds.'); set(0, 0, 0.5); PLAN.slice(1).forEach(([, s, l], i) => set(i + 1, s - 2.5, l)); total.textContent = '12.5 min'; await k.wait(1500);
    k.say('Then the jobs that don’t need each other run side by side.'); PLAN.forEach(([, , , s, l], i) => set(i, s, l)); one(k, '.ga').classList.add('quick'); total.textContent = '4 min'; await k.wait(1100);
    k.say('From 15 minutes to 4, on every push, for the whole team.', 'good'); k.label('Show it again');
  },
};

/* ==== cloud cost ==== */
// the load of a day against the size that is paid for. Each EC2 size costs twice the one before
const LOAD = [20, 17, 15, 14, 15, 19, 27, 38, 50, 58, 62, 64, 60, 63, 66, 68, 65, 60, 55, 49, 42, 35, 28, 23];
const SIZES = [['medium', 50, 1], ['large', 100, 2], ['xlarge', 200, 4]], TOP = 212; // name, what it can carry, price
let CW = 600, CH = 190; // size of the picture, taken from the space there is
const X = (h) => h * CW / 23, Y = (v) => CH - v / TOP * (CH - 8);
const rightSize = {
  name: 'Right-size a server', action: 'Right-size it', hint: 'Drag the size. The dashed line is what you pay for, the filled shape is what you use.',
  html() {
    const s = document.querySelector('#wbS'); CW = Math.max(240, s.clientWidth - 38); CH = Math.max(120, s.clientHeight - 136);
    const curve = LOAD.map((v, h) => `${h ? 'L' : 'M'}${X(h).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    return `<div class="co"><svg viewBox="0 0 ${CW} ${CH + 22}" role="img" aria-label="Server load over one day compared with the size that is paid for">
    <rect class="idle" width="${CW}"/><path class="use" d="${curve}L${CW} ${CH}L0 ${CH}Z"/><path class="top" d="${curve}"/><path class="cap" d="M0 0H${CW}"/><text class="cn" x="8"></text>
    <path class="ax" d="M0 ${CH}H${CW}"/>${['00:00', '06:00', '12:00', '18:00', '23:00'].map((t, i) => `<text class="hr" x="${[0, X(6), X(12), X(18), CW][i]}" y="${CH + 18}" text-anchor="${i ? (i === 4 ? 'end' : 'middle') : 'start'}">${t}</text>`).join('')}</svg>
    <label><span>Instance size</span><input type="range" min="0" max="2" step="1" value="2"><span class="co-n">${SIZES.map(([n]) => `<i>${n}</i>`).join('')}</span></label>
    <div class="co-b"><span>Monthly bill</span><div><i></i></div><b></b></div></div>`;
  },
  ready(k) { one(k, 'input').addEventListener('input', () => this.set(k, +one(k, 'input').value)); this.set(k, 2, true); },
  set(k, i, quiet) {
    const [n, cap, price] = SIZES[i], peak = Math.max(...LOAD), y = Y(cap), box = one(k, '.co'), idle = one(k, '.idle');
    box.dataset.s = cap < peak ? 'low' : cap > peak * 2 ? 'big' : 'right';
    one(k, 'input').value = i; one(k, 'input').setAttribute('aria-valuetext', n);
    idle.setAttribute('y', y); idle.setAttribute('height', CH - y); one(k, '.cap').style.transform = `translateY(${y}px)`;
    const label = one(k, '.cn'); label.textContent = `paid for: ${n}`; label.setAttribute('y', y < 30 ? y + 18 : y - 8);
    all(k, '.co-n i').forEach((e, q) => e.classList.toggle('on', q === i));
    one(k, '.co-b i').style.width = price / 4 * 100 + '%'; one(k, '.co-b b').textContent = price + '×';
    if (quiet) return;
    k.label(this.action);
    if (cap < peak) k.say('Too small: the busy hours need more than this server has, so users wait.', 'bad');
    else if (cap > peak * 2) k.say('Too big: most of this server is idle, and you still pay for it.', 'warn');
    else k.say('Right size: room for the busy hours, for half the bill.', 'good');
  },
  async run(k) {
    // a new turn: the slider has to talk through it
    const old = one(k, 'input'), box = old.cloneNode(); box.value = old.value; old.replaceWith(box); box.addEventListener('input', () => this.set(k, +box.value));
    for (let i = +box.value; i !== 1;) { i += i > 1 ? -1 : 1; this.set(k, i); await k.wait(750); }
    this.set(k, 1);
  },
};
const leftovers = table({
  name: 'Clear the leftovers', action: 'Find what is idle', hint: 'Things nobody uses any more still show up on the bill every month.',
  cols: ['Resource', 'In use', 'A month'], widths: '1.9fr .8fr .8fr',
  rows: [['API server', '62%', '$61'], ['Old test server', '0%', '$61'], ['Disk without a server', '0%', '$20'], ['Database', '48%', '$70'], ['Idle load balancer', '0%', '$18'], ['Last year’s snapshots', '0%', '$14']],
  bad: [[1, 1], [2, 1], [4, 1], [5, 1]], gone: true, foot: '<div class="tb-f"><span>Monthly bill</span><strong>$244</strong></div>',
  check: 'Every resource is checked: is anything still using it?', found: 'Four of these do nothing at all, and cost $113 a month.', fix: 'Remove the leftovers', fixing: 'Removing…',
  after: (k) => { one(k, '.tb-f strong').textContent = '$131'; one(k, '.tb-f').classList.add('less'); }, fixed: 'From $244 to $131 a month, and nobody misses a thing.',
});
const nights = { // seven days, 24 hours
  name: 'Switch off at night', action: 'Work hours only', hint: 'The dev servers run all week. Each square is one hour that is paid for.',
  html: () => `<div class="we"><div class="we-g">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<div><b>${d}</b>${times(24, (h) => `<i data-h="${h}"></i>`)}</div>`).join('')}</div>
    <div class="we-x"><span>00:00</span><span>08:00</span><span>16:00</span><span>24:00</span></div><div class="co-b"><span>Paid hours</span><div><i style="width:100%"></i></div><b>168</b></div></div>`,
  async run(k) {
    k.scr.innerHTML = this.html(); k.label('Scheduling…', true); k.say('Off at 20:00, back on at 08:00, and off all weekend.');
    const days = all(k, '.we-g>div'); let left = 168; const bar = one(k, '.co-b i'), n = one(k, '.co-b b');
    for (let h = 0; h < 24; h++) { days.forEach((d, i) => { if (i > 4 || h < 8 || h > 19) { d.children[h + 1].className = 'off'; left--; } }); n.textContent = left; bar.style.width = left / 1.68 + '%'; await k.wait(90); }
    one(k, '.we').classList.add('less'); k.say('60 hours a week in place of 168: 64% less for the same work.', 'good'); k.label('Show it again');
  },
};
const BUDGET = 320, SPEND = [['Servers', 46], ['Storage', 22], ['Data transfer', 100]]; // what the extra money goes to (% of the bar)
const spent = (d, late) => Math.min(d, 10) * 9 + Math.max(0, Math.min(d, 15) - 10) * 17 + Math.max(0, d - 15) * late; // dollars by the end of day d
const budget = {
  name: 'Catch a cost spike', action: 'Play the month', hint: 'An alert watches where the month is heading, not only what was spent.',
  html: () => `<div class="bu"><div class="bu-c">${times(30, () => '<i></i>')}<u><span>budget $${BUDGET}</span></u></div><div class="we-x"><span>day 1</span><span>day 15</span><span>day 30</span></div>
    <div class="bu-w">${SPEND.map(([n]) => `<div><small>${n}</small><span><i></i></span></div>`).join('')}</div></div>`,
  async run(k) {
    const bars = all(k, '.bu-c i'), H = (v) => v / 440 * 100 + '%', why = all(k, '.bu-w i');
    if (k.scr.dataset.found) {
      delete k.scr.dataset.found; k.label('Fixing…', true); why[2].style.width = '24%'; why[2].className = ''; await k.wait(500);
      bars.slice(15).forEach((b, i) => { b.style.height = H(spent(i + 16, 9)); b.className = 'next'; }); one(k, '.bu-c').classList.add('ok'); await k.wait(500);
      k.say('Files now stay in one region, and the month ends inside the budget.', 'good'); k.label('Start over'); return;
    }
    k.scr.innerHTML = this.html(); k.label('Playing…', true); k.say('Each bar is the bill so far.'); const b = all(k, '.bu-c i');
    for (let d = 1; d <= 15; d++) { b[d - 1].style.height = H(spent(d, 0)); b[d - 1].className = 'past'; await k.wait(110); }
    for (let d = 16; d <= 30; d++) { b[d - 1].style.height = H(spent(d, 17)); b[d - 1].className = spent(d, 17) > BUDGET ? 'over' : 'next'; await k.wait(35); }
    all(k, '.bu-w i').forEach((e, i) => { e.style.width = SPEND[i][1] + '%'; if (i === 2) e.className = 'bad'; });
    k.scr.dataset.found = 1; k.say('Day 15: heading for 34% over budget. Data transfer is the reason.', 'bad'); k.label('Fix the cause');
  },
};

/* ==== infrastructure as code: a file, a terminal, and what gets built ==== */
// stages: what each press of the button does. out: [line, part, new state of that part]
const terraform = ({ file = 'main.tf', hcl, parts, start = [], stages, ...rest }) => ({
  ...rest,
  html: () => `<div class="tf"><div class="tf-f"><header>${file}</header><pre>${hcl.split('\n').map((l) => `<span>${code(l) || ' '}</span>`).join('')}</pre></div>
    <div class="tf-p"><header>terminal</header><div class="tf-o"><span class="dim">$ _</span></div><div class="tf-r">${parts.map((n, i) => `<i class="${start[i] || ''}">${n}</i>`).join('')}</div></div></div>`,
  async run(k) {
    const n = +k.scr.dataset.n || 0, s = stages[n]; if (!n) k.scr.innerHTML = this.html();
    const o = one(k, '.tf-o'), p = all(k, '.tf-r i'); o.innerHTML = ''; k.label(s.busy, true); k.say(s.first || (n ? 'The plan is carried out, one part after the other.' : 'The file is compared with what is really there.'));
    for (const [line, i, state] of s.out) {
      if (state === 'made') { p[i].className = 'make'; await k.wait(560); }
      if (state) p[i].className = state;
      o.insertAdjacentHTML('beforeend', `<span>${line}</span>`); o.scrollTop = o.scrollHeight; await k.wait(380);
    }
    k.scr.dataset.n = (n + 1) % stages.length; k.say(s.say, s.tone); k.label(s.next);
  },
});
const build = terraform({
  name: 'Build from a file', action: 'terraform plan', hint: 'The file on the left describes the servers. Nothing is clicked together by hand.', parts: ['Network', 'Firewall', 'Server'],
  hcl: `resource "aws_instance" "api" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t3.medium"
  subnet_id     = aws_subnet.app.id
}

resource "aws_security_group" "api" {
  ingress { from_port = 443 }
}

resource "aws_subnet" "app" {
  cidr_block = "10.0.1.0/24"
}`,
  stages: [
    { busy: 'Planning…', out: [['$ terraform plan'], ['<b>+</b> aws_subnet.app', 0, 'plan'], ['<b>+</b> aws_security_group.api', 1, 'plan'], ['<b>+</b> aws_instance.api', 2, 'plan'], ['Plan: 3 to add, 0 to destroy.']], say: 'The plan lists every change first. Someone reviews it before it runs.', next: 'Approve and apply' },
    { busy: 'Applying…', out: [['$ terraform apply'], ['<b>✓</b> aws_subnet.app', 0, 'made'], ['<b>✓</b> aws_security_group.api', 1, 'made'], ['<b>✓</b> aws_instance.api', 2, 'made']], say: 'Built from the file. The same file builds the next environment the same way.', tone: 'good', next: 'Plan again' }],
});
const drift = terraform({
  name: 'Undo a manual change', action: 'Check for changes', hint: 'Someone changed the firewall by hand last night. The file still knows how it should be.', file: 'firewall.tf', parts: ['Port 443', 'Port 22'], start: ['made', ''],
  hcl: `resource "aws_security_group" "api" {
  name = "api"

  # the website, open to everyone
  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # nothing else is open
}`,
  stages: [
    { busy: 'Comparing…', out: [['$ terraform plan'], ['<u>~</u> aws_security_group.api'], ['<em>-</em> port 22, open to everyone', 1, 'wrong'], ['Plan: 1 to change.']], say: 'Found it: port 22 is open to the whole internet, and the file never said so.', tone: 'bad', next: 'Put it back' },
    { busy: 'Applying…', out: [['$ terraform apply'], ['<b>✓</b> port 22 closed', 1, 'made'], ['<b>✓</b> matches the file again']], say: 'Back to what was agreed. Next time, the change starts in the file.', tone: 'good', next: 'Start over' }],
});
const modules = terraform({
  name: 'One recipe, three places', action: 'Plan all three', hint: 'The same recipe builds every environment. Only the size changes.', file: 'environments.tf', parts: ['Dev', 'Staging', 'Prod'],
  hcl: `module "dev" {
  source  = "./app"
  servers = 1
}
module "staging" {
  source  = "./app"
  servers = 1
}
module "prod" {
  source  = "./app"
  servers = 3
}`,
  stages: [
    { busy: 'Planning…', out: [['$ terraform plan'], ['<b>+</b> module.dev, 4 parts', 0, 'plan'], ['<b>+</b> module.staging, 4 parts', 1, 'plan'], ['<b>+</b> module.prod, 6 parts', 2, 'plan'], ['Plan: 14 to add, 0 to destroy.']], say: 'One recipe, three environments. What works in staging is built the same way in prod.', next: 'Build all three' },
    { busy: 'Building…', out: [['$ terraform apply'], ['<b>✓</b> dev, 1 server', 0, 'made'], ['<b>✓</b> staging, 1 server', 1, 'made'], ['<b>✓</b> prod, 3 servers', 2, 'made']], say: 'Three environments from one recipe. A fourth would take three more lines.', tone: 'good', next: 'Start over' }],
});
const guarded = terraform({
  name: 'Stop a costly mistake', action: 'Plan a rename', hint: 'Someone only wants to rename the database. The plan shows what that really means.', file: 'database.tf', parts: ['Database', 'Its data'], start: ['made', 'made'],
  hcl: `resource "aws_db_instance" "main" {
  # the name was "orders"
  identifier     = "orders-new"
  engine         = "postgres"
  instance_class = "db.t3.medium"

  lifecycle {
    prevent_destroy = true
  }
}`,
  stages: [
    { busy: 'Planning…', out: [['$ terraform plan'], ['<em>-/+</em> aws_db_instance.main', 0, 'wrong'], ['  delete, then create again', 1, 'wrong'], ['<em>Error: it may not be destroyed</em>']], say: 'That new name would delete the database and all its data. The lock stopped it.', tone: 'bad', next: 'Plan it safely' },
    { busy: 'Planning again…', out: [['$ terraform plan'], ['<u>~</u> tags.name = "orders-new"', 0, 'plan'], ['Plan: 1 to change, 0 to destroy.'], ['$ terraform apply'], ['<b>✓</b> label changed', 0, 'made'], ['<b>✓</b> every row still there', 1, 'made']], say: 'The team gets the new name, and no data was ever at risk.', tone: 'good', next: 'Start over' }],
});

/* ==== security ==== */
// a pull request is stopped by its checks, then fixed. stops: number of the check that fails, bad: number of the line
const review = ({ file, lines, gates, stops, bad, fixedLine, found, fix, good, ...rest }) => ({
  ...rest,
  html: () => `<div class="se"><div class="se-d"><header>${file}</header><pre>${lines.map((l, i) => `<span class="${l[0] === '+' ? 'add' : ''}${i === bad ? ' key' : ''}">${l.replace(/^\+/, '<u>+</u>')}</span>`).join('')}</pre></div>
    <div class="se-c"><header>Checks</header><ul>${gates.map(([n, d]) => `<li><i class="st"></i><b>${n}</b><small>${d}</small></li>`).join('')}</ul><div class="se-m">Merge waits for the checks</div></div></div>`,
  async run(k) {
    const second = !!k.scr.dataset.found; delete k.scr.dataset.found; if (!second) k.scr.innerHTML = this.html();
    const li = all(k, 'li'), bar = one(k, '.se-m'), st = (i, c) => { li[i].firstChild.className = 'st ' + c; };
    if (second) { const a = one(k, '.key'); a.classList.remove('leak'); a.classList.add('fixed'); a.innerHTML = fixedLine.replace(/^\+/, '<u>+</u>'); }
    li.forEach((_, i) => st(i, '')); bar.className = 'se-m'; bar.textContent = 'Checks are running'; k.label('Checking…', true); k.say('Every change goes through the same checks.');
    for (const i of gates.keys()) {
      st(i, 'run'); await k.wait(700);
      if (i === stops && !second) { st(i, 'no'); one(k, '.key').classList.add('leak'); bar.className = 'se-m no'; bar.textContent = '✕ Merge blocked'; k.scr.dataset.found = 1; k.say(found, 'bad'); k.label(fix); return; }
      st(i, 'ok');
    }
    bar.className = 'se-m ok'; bar.textContent = '✓ Ready to merge'; k.say(good, 'good'); k.label('Start over');
  },
});
const secret = review({
  name: 'A password in the code', action: 'Run the checks', hint: 'Someone left a password in the code. Watch what happens to the merge button.', file: 'deploy.yml',
  lines: ['env:', '  REGION: us-east-1', '+ DB_USER: api', '+ DB_PASSWORD: "hunter2"'], bad: 3, stops: 0, fixedLine: '+ DB_PASSWORD: ${{ secrets.DB }}',
  gates: [['Secret scan', 'no keys in the code'], ['Image scan', 'no known critical holes'], ['Access review', 'only the rights it needs']],
  found: 'Stopped: a password in the code. It never reaches production.', fix: 'Use the secret store', good: 'The password now lives in the secret store, and the change can ship.',
});
const image = review({
  name: 'Holes in an image', action: 'Scan the image', hint: 'The app is fine, but it is packed on top of something old.', file: 'Dockerfile',
  lines: ['FROM node:16', 'WORKDIR /app', '+ COPY . .', '+ RUN npm ci --omit=dev', '+ USER node', 'CMD ["node", "server.js"]'], bad: 0, stops: 1, fixedLine: 'FROM node:22-alpine',
  gates: [['Secret scan', 'no keys in the image'], ['Image scan', 'no known critical holes'], ['Runs without root', 'the app can’t take over']],
  found: 'Stopped: the old base image gets no more fixes and has critical holes.', fix: 'Move to a newer base', good: 'Same app on a small, current base. The holes are gone before it ships.',
});
const RIGHTS = ['Read files', 'Write logs', 'Change files', 'Delete files', 'Start servers', 'Stop servers', 'Databases', 'User accounts', 'Encryption keys', 'Domains', 'Billing', 'Networks'], NEEDED = 2;
const rights = {
  name: 'Too many rights', action: 'See what it can do', hint: 'A small app reads files and writes logs. Its key can do rather more.',
  html: (open = true) => `<div class="se"><div class="se-d"><header>policy.json</header><pre><span>{</span><span>  "Effect": "Allow",</span>${open ? '<span class="key">  "Action": "*"</span>' : '<span class="add fixed">  "Action": [</span><span class="add fixed">    "s3:GetObject",</span><span class="add fixed">    "logs:PutLogEvents" ]</span>'}<span>}</span></pre></div>
    <div class="pv"><header>What this key can do</header><div>${RIGHTS.map((r) => `<i>${r}</i>`).join('')}</div></div></div>`,
  async run(k) {
    if (k.scr.dataset.found) {
      delete k.scr.dataset.found; k.scr.innerHTML = this.html(false); k.label('Cutting…', true); const t = all(k, '.pv i'); t.forEach((e, i) => { e.className = i < NEEDED ? 'yes' : 'no'; });
      for (const e of t.slice(NEEDED).reverse()) { e.className = 'cut'; await k.wait(110); }
      k.say('Two rights, not twelve. A stolen key can now do almost nothing.', 'good'); k.label('Start over'); return;
    }
    k.scr.innerHTML = this.html(); k.label('Checking…', true); k.say('One star in the policy means: everything.');
    for (const [i, e] of all(k, '.pv i').entries()) { e.className = i < NEEDED ? 'yes' : 'no'; await k.wait(130); }
    one(k, '.key').classList.add('add', 'leak'); k.scr.dataset.found = 1; k.say('It needs two of these. The other ten are a gift to whoever steals the key.', 'bad'); k.label('Cut it down');
  },
};
const CALLS = [['198.51.100.7', 22, 0], ['203.0.113.40', 443, 1], ['192.0.2.15', 22, 0], ['10.8.0.4', 22, 2], ['198.51.1.90', 22, 0], ['203.0.113.8', 443, 1]], WHO = ['stranger', 'visitor', 'me, on the VPN']; // addresses kept free for examples
const door = {
  name: 'An open door', action: 'Watch who knocks', hint: 'The login port of this server is open to the whole internet.',
  html: (open = true) => `<div class="se fw"><div class="se-d"><header>Firewall</header><div class="fw-r"><b>443</b><span>website</span><em>everyone</em></div><div class="fw-r ${open ? 'risk' : 'shut'}"><b>22</b><span>server login</span><em>${open ? 'everyone' : 'VPN only'}</em></div></div>
    <div class="se-c"><header>Who comes in</header><ol></ol></div></div>`,
  async run(k) {
    const second = !!k.scr.dataset.found; delete k.scr.dataset.found; k.scr.innerHTML = this.html(!second); k.label('Watching…', true); k.say(second ? 'Port 22 now answers only to the VPN.' : 'Bots try every address on the internet, all day.');
    for (const [ip, port, who] of CALLS) {
      const bad = !who && !second, stop = !who && second; one(k, 'ol').insertAdjacentHTML('beforeend', `<li class="${bad ? 'no' : stop ? 'stop' : 'ok'}"><b>${ip}</b><small>${WHO[who]} · port ${port}</small><em>${stop ? 'blocked' : 'let in'}</em></li>`); await k.wait(420);
    }
    if (second) { k.say('Strangers are turned away. Visitors and I still get in.', 'good'); k.label('Start over'); return; }
    k.scr.dataset.found = 1; k.say('Three strangers reached the login page of the server.', 'bad'); k.label('Close the door');
  },
};

export const SCREENS = {
  environments: [release, failover, backup, settings], 'ci-cd': [push, redTest, canary, faster], 'cloud-cost': [rightSize, leftovers, nights, budget],
  iac: [build, drift, modules, guarded], security: [secret, image, rights, door],
};
