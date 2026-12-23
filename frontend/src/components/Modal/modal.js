import { ME, PIPE, SK, WORK } from '../../config/site-data.js';
import { $, esc, reduce } from '../../lib/helpers.js';
import { bus } from '../../lib/bus.js';

/* ---------- modal ---------- */
let modalOpen=false,lastF=null,onClose=null;
const bars=n=>'■'.repeat(n)+'<i>'+'■'.repeat(5-n)+'</i>';
const SEC={
 about:['ABOUT',()=>`<p>I'm <b>Deepam</b>, a DevOps Engineer at Ditstek Innovations since April 2024.</p><ul><li>I set up and run dev, staging and production environments on AWS</li><li>I ship with GitHub Actions</li><li>I keep instance sizes and cloud costs under control</li><li>I'm studying for a B.Tech in Computer Science while working</li><li>Now: Terraform across AWS and Azure, and AI agents for ops</li></ul>`],
 skills:['SKILLS',()=>SK.map(([n,l,t,d])=>`<div class="row"><span>${esc(n)}</span><span class="bar">${bars(l)}</span><small>${esc(t)} · ${esc(d)}</small></div>`).join('')],
 work:['WORK',()=>WORK.map(w=>`<div class="card"><b>${esc(w.n)}</b> <span class="mu">${w.s==='bld'?'(building)':'(running)'}</span><p style="margin:4px 0">${esc(w.goal)}</p></div>`).join('')],
 ship:['HOW I SHIP',()=>`<ul>${PIPE.map(([,t,d])=>`<li><b>${esc(t)}</b>: ${esc(d)}</li>`).join('')}</ul>`],
 contact:['HIRE ME',()=>`<p>Hiring for a DevOps role? Let's talk.</p><ul><li>Email: ${esc(ME.email)}</li><li>GitHub: ${esc(ME.github.replace('https://',''))}</li><li>LinkedIn: ${esc(ME.linkedin.replace('https://www.',''))}</li></ul><button class="mbtn" data-go="contact">OPEN A TICKET ▸</button>`]};
let lockY=0;
function lockScroll(){lockY=scrollY;const b=document.body.style;b.position='fixed';b.top=-lockY+'px';b.left='0';b.right='0';b.width='100%';document.documentElement.style.overflow='hidden'}
function unlockScroll(){const b=document.body.style,h=document.documentElement.style;b.position=b.top=b.left=b.right=b.width='';h.overflow='';const sb=h.scrollBehavior;h.scrollBehavior='auto';scrollTo(0,lockY);h.scrollBehavior=sb}
function openModal(t,h,cb){$('#mt').textContent=t;$('#mb').innerHTML=h;if(!modalOpen)lockScroll();$('#modal').hidden=false;modalOpen=true;onClose=cb||null;lastF=document.activeElement;bus.keys.L=bus.keys.R=false;$('#mx').focus()}
function closeModal(){if(!modalOpen)return;bus.deferIncident&&bus.deferIncident(8000);$('#modal').hidden=true;modalOpen=false;unlockScroll();const f=onClose;onClose=null;if(lastF&&lastF.focus)lastF.focus({preventScroll:true});if(f)f()}
$('#mx').addEventListener('click',closeModal);
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal();const g=e.target.closest('[data-go]');if(g){closeModal();document.getElementById(g.dataset.go).scrollIntoView({behavior:reduce?'auto':'smooth'})}});

export { SEC, closeModal, modalOpen, openModal };
