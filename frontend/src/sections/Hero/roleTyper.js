import { $, esc, reduce } from '../../lib/helpers.js';
import { ME, ROLE, SKILLS_T } from '../../config/site-data.js';

{const rt=$('#roleTx'),rv=$('#roleVar');
  const SEQ=[['$ROLE',ROLE],...SKILLS_T.map(x=>['$SKILLS',x])].map(([v,x])=>v+' → '+x);
  const show=t=>{const k=t.indexOf(' → ');if(k<0){rv.textContent=t;rt.textContent=''}else{rv.textContent=t.slice(0,k+3);rt.textContent=t.slice(k+3)}};
  if(reduce){show(SEQ[0])}
  else{let si=0,cur='',wasDel=false;
    const tick=()=>{const tgt=SEQ[si];
      if(!tgt.startsWith(cur)){cur=cur.slice(0,-1);show(cur);wasDel=true;return setTimeout(tick,35)}
      if(wasDel){wasDel=false;return setTimeout(tick,350)}
      if(cur.length<tgt.length){cur=tgt.slice(0,cur.length+1);show(cur);return setTimeout(tick,65+Math.random()*50)}
      si=(si+1)%SEQ.length;setTimeout(tick,si===1?2200:1500)};
    setTimeout(tick,800)}}
$('#resumeBtn2').href=ME.resume;
$('#clinks').innerHTML=[['Email',ME.email,'mailto:'+ME.email],['Phone',ME.phone,'tel:'+ME.phone.replace(/\s/g,'')],['GitHub',ME.github.replace('https://',''),ME.github],['LinkedIn',ME.linkedin.replace('https://www.',''),ME.linkedin]].map(([a,b,h])=>`<a href="${esc(h)}">${a}<span>${esc(b)}</span></a>`).join('');
