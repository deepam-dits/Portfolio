import { $$ } from '../../lib/helpers.js';

/* nav highlight */
{const secs=[...document.querySelectorAll('section[id]')],links=$$('.links a, .mmenu a');let tk=0;
 const upd=()=>{tk=0;const y=innerHeight*0.35;let cur=null;for(const s of secs){const r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y){cur=s.id;break}}
   links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+cur))};
 addEventListener('scroll',()=>{if(!tk)tk=requestAnimationFrame(upd)},{passive:true});addEventListener('resize',upd);upd()}
