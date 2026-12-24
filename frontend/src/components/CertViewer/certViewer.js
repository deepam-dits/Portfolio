import { $, esc } from '../../lib/helpers.js';
import { CAREER, CERTS, SKT } from '../../config/site-data.js';

{const d=$('#certDlg'),B=$('#cdB');
 const show=(i,tap)=>{const [n,o,y,u]=CERTS[i];$('#cdT').textContent=n;$('#cdS').textContent=o+' · '+y;
   B.innerHTML=!u||u==='#'?'<div class="ph">Certificate image will appear here.</div>':/\.pdf($|[?#])/i.test(u)?`<iframe src="${esc(u)}#toolbar=0&navpanes=0" title="${esc(n)}"></iframe>`:`<img src="${esc(u)}" alt="${esc(n)} certificate" draggable="false">`;
   d.classList.toggle('tap',tap);d.showModal()};
 // e.detail is 0 when the keyboard pressed the button and 1+ for a tap or click: only keyboard users get the
 // yellow focus ring on the close button when the viewer opens (CertViewer.css)
 $('#certs').addEventListener('click',e=>{const b=e.target.closest('.cdl')||(matchMedia('(hover:none),(max-width:1000px)').matches&&e.target.closest('.cert')?.querySelector('.cdl'));if(b)show(+b.dataset.ci,e.detail>0)});
 d.addEventListener('keydown',()=>d.classList.remove('tap'));
 $('#cdX').addEventListener('click',()=>d.close());
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
 B.addEventListener('contextmenu',e=>e.preventDefault())}
$('#skRows').innerHTML=SKT.map(([n,l,v])=>`<tr><td class="t">${esc(n)}</td><td>${esc(l)}</td><td class="lv" data-l="${v}">${'<i>■</i>'.repeat(5)}<span class="lvt ${v>=4?'a':''}">${v>=4?'Advanced':'Proficient'}</span></td></tr>`).join('');
$('#tl').innerHTML=CAREER.map(([s,t,w,d],n)=>`<div class="ti${s==='next'?' q':''}" style="--d:${n*.45}s"><i>${s==='next'?'…':'✓'}</i><div class="cd"><div class="w">${esc(w)}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></div>`).join('');
new IntersectionObserver((es,o)=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('on');o.disconnect()}}),{threshold:.1}).observe($('#tl'));
