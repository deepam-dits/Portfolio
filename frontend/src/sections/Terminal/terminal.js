import { $, days, esc, reduce } from '../../lib/helpers.js';
import { ME, SK, WORK } from '../../config/site-data.js';

/* ---------- terminal ---------- */
const out=$('#tout'),inp=$('#tin');const hist=[];let hp=0;
const print=(h,c)=>{const d=document.createElement('div');if(c)d.className=c;d.innerHTML=h;out.appendChild(d);out.scrollTop=out.scrollHeight};
const pad=(s,n)=>String(s).padEnd(n);const sfx=()=>Math.random().toString(16).slice(2,7);
const go=id=>setTimeout(()=>document.getElementById(id).scrollIntoView({behavior:reduce?'auto':'smooth'}),500);
const CMDS={
 help:()=>`commands:
  whoami              who runs this box
  skills              installed tooling
  projects            kubectl get deployments
  terraform plan      preview a change
  uptime              time in production
  reboot              restart this terminal
  contact             open a ticket
  sudo hire           you know you want to
  clear · history`,
 whoami:()=>`Deepam · DevOps Engineer at Ditstek Innovations (since Apr 2024)
focus: AWS, GitHub Actions, Terraform, Docker, cloud cost`,
 skills:()=>SK.map(([n,l,t])=>pad(n,16)+'■'.repeat(l)+'□'.repeat(5-l)+'  '+t).join('\n'),
 projects:()=>pad('NAME',18)+pad('STATUS',10)+'GOAL\n'+WORK.map(w=>pad(w.n.toLowerCase().replace(/\s+/g,'-'),18)+pad(w.s==='bld'?'Building':'Running',10)+w.goal).join('\n'),
 'terraform plan':()=>`Terraform will perform the following actions:

  # team.yours will be updated in-place
  ~ resource "team" "yours" {
      + devops_engineer = "deepam"
      + pipelines       = "green"
      ~ cloud_bill      = "surprising" -> "predictable"
      ~ on_call_stress  = "high" -> "low"
    }

Plan: 1 to add, 3 to change, 0 to destroy.
Run "sudo hire" to apply.`,
 uptime:()=>`up ${days} days in production, load average: 0.42 0.38 0.35`,
 contact:()=>{go('contact');return 'email: '+ME.email+'\nopening the ticket form…'},
 'sudo hire':()=>{setTimeout(()=>{document.getElementById('contact').scrollIntoView({behavior:reduce?'auto':'smooth'});$('#cname').focus({preventScroll:true})},900);return '[sudo] password for recruiter: ********\nApply complete! Resources: 1 engineer added, 0 destroyed.\nopening the ticket form…'},
 history:()=>hist.map((h,i)=>pad(i+1,4)+h).join('\n')||'(empty)',
 ls:()=>'about.txt  projects/  skills/  how-i-ship.yml',
 sudo:()=>'usage: sudo hire',exit:()=>'there is no escape from on-call.'};
function run(raw){const c=raw.trim().replace(/\s+/g,' ');if(!c)return;hist.push(c);hp=hist.length;print('<span class="p">$</span> '+esc(c));
  if(c==='clear'){out.innerHTML='';return}const k=c.toLowerCase();
  if(k==='reboot'||k==='sudo reboot'){inp.disabled=true;print('Broadcast message from root@deepam-prod:\nThe system is going down for reboot NOW!','m');
    setTimeout(()=>{out.innerHTML='';print('[  OK  ] Started deepam-prod services.\n[  OK  ] Reached target Multi-User System.','m')},reduce?200:900);
    setTimeout(()=>{out.innerHTML='';hist.length=0;hp=0;welcome();inp.disabled=false;inp.focus({preventScroll:true})},reduce?400:1900);return}
  if(/^rm\s+-rf/.test(k))return print('rm: permission denied · protected by RBAC and backups. nice try.','r');
  if(/^kubectl delete/.test(k))return print('Error: admission webhook denied the request: not on my watch.','r');
  const fn=CMDS[k]||(k==='kubectl get deployments'?CMDS.projects:null);
  if(fn)print(esc(fn()));else print(esc(c.split(' ')[0])+': command not found · try "help"','r')}
{const cur=document.querySelector('.tcur'),cv=document.createElement('canvas').getContext('2d');let tm;
 const place=()=>{const cs=getComputedStyle(inp);cv.font=cs.fontSize+' '+cs.fontFamily;const pos=inp.selectionEnd??inp.value.length;
   const x=cv.measureText(inp.value.slice(0,pos)).width-inp.scrollLeft;cur.style.left=Math.max(0,Math.min(x,inp.clientWidth-9))+'px';
   cur.classList.add('typing');clearTimeout(tm);tm=setTimeout(()=>cur.classList.remove('typing'),500)};
 ['input','keyup','click','focus','select'].forEach(ev=>inp.addEventListener(ev,()=>requestAnimationFrame(place)));
 inp.addEventListener('keydown',()=>requestAnimationFrame(place));
 document.fonts&&document.fonts.ready.then(place)}
$('#tform').addEventListener('submit',e=>{e.preventDefault();run(inp.value);inp.value='';inp.dispatchEvent(new Event('input'))});
inp.addEventListener('keydown',e=>{if(e.key==='ArrowUp'&&hp>0){hp--;inp.value=hist[hp];e.preventDefault()}else if(e.key==='ArrowDown'){hp=Math.min(hist.length,hp+1);inp.value=hist[hp]||'';e.preventDefault()}
  else if(e.key==='Tab'&&inp.value){const m=Object.keys(CMDS).concat('clear','reboot').filter(x=>x.startsWith(inp.value.toLowerCase()));if(m.length){e.preventDefault();if(m.length===1)inp.value=m[0];else print(m.join('   '),'m')}}});
$('#term').addEventListener('mouseup',e=>{if(e.button!==0||e.target.closest('a,button'))return;setTimeout(()=>{const sel=getSelection();if(!sel||sel.isCollapsed||!$('#term').contains(sel.anchorNode))inp.focus({preventScroll:true})},0)});
$('#term').style.cursor='text';
const welcome=()=>print('Welcome to deepam-prod\nType "help" to list commands. Tab completes, ↑ ↓ walk history.','m');welcome();
$('#quick').innerHTML=['whoami','skills','projects','terraform plan','sudo hire'].map(q=>`<button type="button">${esc(q)}</button>`).join('');
$('#quick').addEventListener('click',e=>{const b=e.target.closest('button');if(b)run(b.textContent)});
