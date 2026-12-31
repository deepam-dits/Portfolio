// The five screens of the workbench, keyed by the service id in site-data.js (CAPS).
// action: text of the button. hint: line under the screen. html(): what it shows first. run(k): what the button does.
// k: { scr, say(text, tone), label(text, off), wait(ms), live() } from render.js
const one = (k, s) => k.scr.querySelector(s), all = (k, s) => [...k.scr.querySelectorAll(s)];
const code = (s) => s.replace(/("[^"]*")/g, '<q>$1</q>').replace(/^(\s*)(resource|name|on|run|uses|env)\b/gm, '$1<b>$2</b>').replace(/(#.*)$/gm, '<s>$1</s>');

/* ---- environments: one version moves from dev to production, and only healthy steps let it on ---- */
const ENVS = [['Dev', 'dev'], ['Staging', 'staging'], ['Production', 'prod']], CHECKS = ['app answers', 'database reachable', 'disk and memory'];
const environments = {
  action: 'Release v2.4', hint: 'A new version is tested in dev, proven in staging, then released.',
  html: () => `<div class="en">${ENVS.map(([n, id], i) => `<div class="en-c" data-e="${i}"><header><b>${n}</b><em>healthy</em></header>
    <div class="en-u"><i></i><i></i><i></i><span></span><span></span></div><div class="en-u"><i></i><i></i><i></i><span></span><span></span></div>
    <div class="en-v"><small>${id}</small><strong>v2.3</strong></div><ul>${CHECKS.map((c) => `<li class="ok">${c}</li>`).join('')}</ul></div>`).join('')}</div>`,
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

/* ---- ci/cd: a workflow run with its log ---- */
const JOBS = [['Build', '14s', ['npm ci', 'npm run build', '✓ build finished']], ['Test', '22s', ['npm test', '✓ all tests passed']], ['Image', '31s', ['docker build -t api:4f1c .', 'docker push api:4f1c', '✓ image pushed']], ['Deploy', '18s', ['rolling out api:4f1c', 'waiting for health check', '✓ live, no downtime']]];
const cicd = {
  action: 'Push a commit', hint: 'Every push runs the same four jobs. If one fails, nothing ships.',
  html: () => `<div class="ci"><div class="ci-h"><i class="st"></i><b>Fix login timeout</b><small>main · 4f1c</small></div>
    <ol>${JOBS.map(([n, t]) => `<li><i class="st"></i><b>${n}</b><small data-t="${t}">waiting</small></li>`).join('')}</ol><pre aria-hidden="true"><span class="dim">Waiting for a push…</span></pre></div>`,
  async run(k) {
    k.scr.innerHTML = this.html(); k.label('Running…', true);
    const log = one(k, 'pre'), head = one(k, '.ci-h .st'), li = all(k, 'li'); log.textContent = ''; head.className = 'st run';
    const line = (t) => { const e = document.createElement('span'); e.className = t[0] === '✓' ? 'yes' : ''; e.textContent = (t[0] === '✓' ? '' : '$ ') + t; log.append(e); log.scrollTop = log.scrollHeight; };
    for (const [i, [n, t, lines]] of JOBS.entries()) {
      li[i].firstChild.className = 'st run'; li[i].lastChild.textContent = 'running'; k.say(`${n} is running.`);
      for (const l of lines) { line(l); await k.wait(480); }
      li[i].firstChild.className = 'st ok'; li[i].classList.add('ok'); li[i].lastChild.textContent = t;
    }
    head.className = 'st ok'; k.say('Shipped in under two minutes, with nobody copying files by hand.', 'good'); k.label('Push another commit');
  },
};

/* ---- cloud cost: the load of a day against the size that is paid for. Each EC2 size costs twice the one before ---- */
const LOAD = [20, 17, 15, 14, 15, 19, 27, 38, 50, 58, 62, 64, 60, 63, 66, 68, 65, 60, 55, 49, 42, 35, 28, 23];
const SIZES = [['medium', 50, 1], ['large', 100, 2], ['xlarge', 200, 4]], TOP = 212; // name, what it can carry, price
let CW = 600, CH = 190; // size of the picture, taken from the space there is
const X = (h) => h * CW / 23, Y = (v) => CH - v / TOP * (CH - 8);
const cost = {
  action: 'Right-size it', hint: 'Drag the size. The dashed line is what you pay for, the filled shape is what you use.',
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

/* ---- infrastructure as code: write, plan, approve, apply ---- */
const HCL = `resource "aws_instance" "api" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t3.medium"
  subnet_id     = aws_subnet.app.id
}

resource "aws_security_group" "api" {
  ingress { from_port = 443 }
}

resource "aws_subnet" "app" {
  cidr_block = "10.0.1.0/24"
}`;
const PARTS = [['aws_subnet.app', 'Network'], ['aws_security_group.api', 'Firewall'], ['aws_instance.api', 'Server']];
const iac = {
  action: 'terraform plan', hint: 'The file on the left describes the servers. Nothing is clicked together by hand.',
  html: () => `<div class="tf"><div class="tf-f"><header>main.tf</header><pre>${HCL.split('\n').map((l) => `<span>${code(l) || ' '}</span>`).join('')}</pre></div>
    <div class="tf-p"><header>terminal</header><div class="tf-o"><span class="dim">$ _</span></div><div class="tf-r">${PARTS.map(([, n]) => `<i>${n}</i>`).join('')}</div></div></div>`,
  async run(k) {
    const out = (h) => one(k, '.tf-o').insertAdjacentHTML('beforeend', `<span>${h}</span>`);
    if (k.scr.dataset.plan !== 'ready') {
      k.scr.innerHTML = this.html(); one(k, '.tf-o').innerHTML = ''; k.label('Planning…', true);
      out('$ terraform plan'); await k.wait(600);
      for (const [i, [p]] of PARTS.entries()) { out(`<b>+</b> ${p}`); all(k, '.tf-r i')[i].className = 'plan'; await k.wait(380); }
      out('Plan: 3 to add, 0 to destroy.'); k.scr.dataset.plan = 'ready';
      k.say('The plan lists every change first. Someone reviews it before it runs.'); k.label('Approve and apply'); return;
    }
    k.scr.dataset.plan = ''; k.label('Applying…', true); one(k, '.tf-o').innerHTML = ''; out('$ terraform apply');
    for (const [i, [p]] of PARTS.entries()) { all(k, '.tf-r i')[i].className = 'make'; await k.wait(650); all(k, '.tf-r i')[i].className = 'made'; out(`<b>✓</b> ${p}`); const o = one(k, '.tf-o'); o.scrollTop = o.scrollHeight; }
    k.say('Built from the file. The same file builds the next environment the same way.', 'good'); k.label('Plan again');
  },
};

/* ---- security: a pull request with a key in the code is stopped, then fixed ---- */
const GATES = [['Secret scan', 'no keys in the code'], ['Image scan', 'no known critical holes'], ['Access review', 'only the rights it needs']];
const security = {
  action: 'Run the checks', hint: 'Someone left a password in the code. Watch what happens to the merge button.',
  html: () => `<div class="se"><div class="se-d"><header>deploy.yml</header><pre><span>env:</span><span>  REGION: ap-south-1</span><span class="add"><u>+</u> DB_USER: api</span><span class="add key"><u>+</u> DB_PASSWORD: "hunter2"</span></pre></div>
    <div class="se-c"><header>Checks</header><ul>${GATES.map(([n, d]) => `<li><i class="st"></i><b>${n}</b><small>${d}</small></li>`).join('')}</ul><div class="se-m">Merge waits for the checks</div></div></div>`,
  async run(k) {
    const fix = k.scr.dataset.leak === 'found';
    if (!fix) k.scr.innerHTML = this.html();
    const li = all(k, 'li'), bar = one(k, '.se-m'), st = (i, c) => { li[i].firstChild.className = 'st ' + c; };
    if (fix) { const a = one(k, '.key'); a.classList.remove('leak'); a.classList.add('fixed'); a.innerHTML = '<u>+</u> DB_PASSWORD: ${{ secrets.DB }}'; k.scr.dataset.leak = ''; }
    li.forEach((_, i) => st(i, '')); bar.className = 'se-m'; bar.textContent = 'Checks are running'; k.label('Checking…', true); k.say('Every change goes through the same checks.');
    for (const i of [0, 1, 2]) {
      st(i, 'run'); await k.wait(700);
      if (!i && !fix) {
        st(0, 'no'); one(k, '.key').classList.add('leak'); bar.className = 'se-m no'; bar.textContent = '✕ Merge blocked'; k.scr.dataset.leak = 'found';
        k.say('Stopped: a password in the code. It never reaches production.', 'bad'); k.label('Move it to the secret store'); return;
      }
      st(i, 'ok');
    }
    bar.className = 'se-m ok'; bar.textContent = '✓ Ready to merge'; k.say('The password now lives in the secret store, and the change can ship.', 'good'); k.label('Start over');
  },
};

export const SCREENS = { environments, 'ci-cd': cicd, 'cloud-cost': cost, iac, security };
