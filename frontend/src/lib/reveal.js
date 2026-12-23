import { reduce } from './helpers.js';

/* ---------- entrance + reveal ---------- */
if(!reduce){
  ['#nav','.hero .avail','.hero h1','.hero .role','.hero .lead','.hero .ctas','.hero .game'].forEach((q,i)=>{const el=document.querySelector(q);if(el){el.classList.add('en');el.style.setProperty('--i',i)}});
  const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.querySelectorAll(':scope > .rv').forEach(c=>c.classList.add('in'));io.unobserve(x.target)}}),{threshold:0,rootMargin:'-15% 0px -22% 0px'});
  document.querySelectorAll('.sec > .wrap').forEach(w=>{[...w.children].forEach((c,i)=>{c.classList.add('rv');c.style.setProperty('--i',Math.min(i,4))});io.observe(w)});
}
const startPage=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add('go')));

export { startPage };
