import { $, $$, reduce } from '../../lib/helpers.js';

/* pipeline run + skill bars on scroll */
let running=false;
function runPipe(){if(running)return;running=true;const st=$$('.stg'),pp=$('.pipe');pp.classList.remove('done');st.forEach((s,i)=>{s.classList.remove('on','run');s.style.setProperty('--i',i)});$('#runtxt').textContent='running…';
  st.forEach((s,i)=>{setTimeout(()=>s.classList.add('run'),reduce?0:300+i*520);setTimeout(()=>{s.classList.remove('run');s.classList.add('on');if(i===st.length-1){running=false;pp.classList.add('done');$('#runtxt').textContent=`run #${2024+Math.floor(Math.random()*900)} · ✓ all 6 stages passed`}},reduce?0:300+i*520+380)})}
$('#rerun').addEventListener('click',runPipe);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;
  if(e.target.id==='ship')runPipe();
  if(e.target.id==='stack')$$('.skt .lv').forEach((g,gi)=>[...g.querySelectorAll('i')].forEach((x,k)=>{if(k<+g.dataset.l)setTimeout(()=>x.classList.add('f'),reduce?0:gi*80+k*90)}));
  io.unobserve(e.target)}),{threshold:.3});
io.observe($('#ship'));io.observe($('#stack'));
