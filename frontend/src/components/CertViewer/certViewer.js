import { $, esc } from '../../lib/helpers.js';
import { CAREER, CERTS, ME, SKT } from '../../config/site-data.js';

{const d=$('#certDlg'),B=$('#cdB');
 const show=(i,tap)=>{const [n,o,y,u]=CERTS[i];$('#cdT').textContent=n;$('#cdS').textContent=o+' · '+y;
   B.innerHTML=!u||u==='#'?'<div class="ph">Certificate image will appear here.</div>':/\.pdf($|[?#])/i.test(u)?`<iframe src="${esc(u)}#toolbar=0&navpanes=0" title="${esc(n)}"></iframe>`:`<img src="${esc(u)}" alt="${esc(n)} certificate" draggable="false">`;
   $('#cdD').hidden=true;d.classList.toggle('tap',tap);d.showModal()};
 // resume: same viewer, every page drawn from the PDF itself, plus a Download button
 const showResume=async tap=>{$('#cdT').textContent='Resume';$('#cdS').textContent='PDF';$('#cdD').href=ME.resume;$('#cdD').hidden=false;
   B.innerHTML='<div class="ph" role="status">Opening resume…</div>';const mine=B.firstChild; // still there later = nothing else was opened meanwhile
   d.classList.toggle('tap',tap);d.showModal();B.scrollTop=0;
   try{const {pdfPages}=await import('../../lib/pdfPages.js');
     for await(const {canvas,total} of pdfPages(ME.resume,'Resume')){if(!mine.isConnected||!d.open)return;
       mine.before(canvas);mine.hidden=true;$('#cdS').textContent='PDF · '+total+(total===1?' page':' pages')}
     mine.remove()}
   catch(e){if(!mine.isConnected)return;mine.hidden=false;mine.textContent="The preview couldn't load. Use the Download button above."}};
 $('#resumeBtn2').addEventListener('click',e=>showResume(e.detail>0));
 // e.detail is 0 when the keyboard pressed the button and 1+ for a tap or click: only keyboard users get the
 // yellow focus ring on the close button when the viewer opens (CertViewer.css)
 $('#certs').addEventListener('click',e=>{const b=e.target.closest('.cdl')||(matchMedia('(hover:none),(max-width:1000px)').matches&&e.target.closest('.cert')?.querySelector('.cdl'));if(b)show(+b.dataset.ci,e.detail>0)});
 d.addEventListener('keydown',()=>d.classList.remove('tap'));
 $('#cdX').addEventListener('click',()=>d.close());
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
 B.addEventListener('contextmenu',e=>e.preventDefault())}
$('#skRows').innerHTML=SKT.map(([n,l,v])=>`<tr><td class="t">${esc(n)}</td><td>${esc(l)}</td><td class="lv" data-l="${v}">${'<i>■</i>'.repeat(5)}<span class="lvt ${v>=4?'a':''}">${v>=4?'Advanced':'Proficient'}</span></td></tr>`).join('');
$('#tl').innerHTML=CAREER.map(([s,t,w,d])=>`<div class="ti${s==='now'?' q':''}"><i>${s==='now'?'…':'✓'}</i><div class="cd"><div class="w">${esc(w)}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></div>`).join('');
