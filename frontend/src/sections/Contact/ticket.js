import { sendTicket } from '../../api/client';
import { $, $$, reduce } from '../../lib/helpers.js';
import { ME } from '../../config/site-data.js';

/* ---------- ticket ---------- */
{const dd=$('#dd'),b=$('#ddb'),l=$('#ddl'),it=[...l.children];let a=0;
 const mark=i=>{a=i;it.forEach((x,k)=>x.classList.toggle('act',k===i))};
 const open=o=>{dd.classList.toggle('open',o);l.hidden=!o;b.setAttribute('aria-expanded',o);if(o){mark(it.findIndex(x=>x.getAttribute('aria-selected')==='true'));l.focus({preventScroll:true})}};
 const pick=i=>{it.forEach((x,k)=>x.setAttribute('aria-selected',k===i));$('#ddv').textContent=$('#cpri').value=it[i].textContent;open(false);b.focus({preventScroll:true})};
 b.addEventListener('click',()=>open(l.hidden));
 it.forEach((x,i)=>{x.addEventListener('click',()=>pick(i));x.addEventListener('mousemove',()=>mark(i))});
 l.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();mark((a+1)%it.length)}else if(e.key==='ArrowUp'){e.preventDefault();mark((a-1+it.length)%it.length)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(a)}else if(e.key==='Escape'||e.key==='Tab'){open(false);if(e.key==='Escape')b.focus()}});
 b.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open(true)}});
 document.addEventListener('click',e=>{if(!dd.contains(e.target))open(false)})}
{const LEN={IN:[10,10,'[6-9][0-9]{9}'],US:[10,10],GB:[10,10],CA:[10,10],AU:[9,9],DE:[10,11],NL:[9,9],IE:[9,9],FR:[9,9],AE:[9,9],SA:[9,9],QA:[8,8],SG:[8,8],NZ:[8,10],JP:[10,10],MY:[9,10],PL:[9,9],SE:[7,9],CH:[9,9],ZA:[9,9]};
 const setLen=c=>{const [mn,mx,pt]=LEN[c]||[6,15],ph=$('#cphone');ph.maxLength=mx;ph.pattern=pt||`[0-9]{${mn},${mx}}`;ph.dataset.need=mn===mx?`${mx} digits`:`${mn}–${mx} digits`;
   if(ph.value.length>mx)ph.value=ph.value.slice(0,mx);ph.placeholder='9876543210'.slice(0,mx).padEnd(mn,'0');window.__chk&&ph.value&&__chk(ph)};
 setLen('IN');
 const CC=[['India','IN','+91'],['United States','US','+1'],['United Kingdom','GB','+44'],['Canada','CA','+1'],['Australia','AU','+61'],['Germany','DE','+49'],['Netherlands','NL','+31'],['Ireland','IE','+353'],['France','FR','+33'],['United Arab Emirates','AE','+971'],['Saudi Arabia','SA','+966'],['Qatar','QA','+974'],['Singapore','SG','+65'],['New Zealand','NZ','+64'],['Japan','JP','+81'],['Malaysia','MY','+60'],['Poland','PL','+48'],['Sweden','SE','+46'],['Switzerland','CH','+41'],['South Africa','ZA','+27']];
 const dd=$('#ccd'),b=$('#ccb'),l=$('#ccl');l.innerHTML=CC.map(([n,c,d],i)=>`<li role="option" aria-selected="${i===0}">${n}<b>${d}</b></li>`).join('');const it=[...l.children];let a=0;
 const mark=i=>{a=i;it.forEach((x,k)=>x.classList.toggle('act',k===i));it[i].scrollIntoView({block:'nearest'})};
 const open=o=>{dd.classList.toggle('open',o);l.hidden=!o;b.setAttribute('aria-expanded',o);if(o){mark(it.findIndex(x=>x.getAttribute('aria-selected')==='true'));l.focus({preventScroll:true})}};
 const pick=i=>{it.forEach((x,k)=>x.setAttribute('aria-selected',k===i));$('#ccv').textContent=CC[i][1]+' '+CC[i][2];$('#ccode').value=CC[i][2];setLen(CC[i][1]);open(false);$('#cphone').focus({preventScroll:true})};
 b.addEventListener('click',()=>open(l.hidden));
 it.forEach((x,i)=>{x.addEventListener('click',()=>pick(i));x.addEventListener('mousemove',()=>{if(a!==i){a=i;it.forEach((y,k)=>y.classList.toggle('act',k===i))}})});
 l.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();mark((a+1)%it.length)}else if(e.key==='ArrowUp'){e.preventDefault();mark((a-1+it.length)%it.length)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(a)}else if(e.key==='Escape'||e.key==='Tab'){open(false);if(e.key==='Escape')b.focus()}else if(/^[a-z]$/i.test(e.key)){const k=CC.findIndex(c=>c[0][0].toLowerCase()===e.key.toLowerCase());if(k>=0)mark(k)}});
 b.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open(true)}});
 document.addEventListener('click',e=>{if(!dd.contains(e.target))open(false)})}
{let lock=0;$('#cform').addEventListener('invalid',e=>{e.preventDefault();const el=e.target;el.classList.remove('bad');void el.offsetWidth;el.classList.add('bad');el.setAttribute('aria-invalid','true');setTimeout(()=>{el.classList.remove('bad');el.removeAttribute('aria-invalid')},900);
  if(Date.now()-lock<300)return;lock=Date.now();el.focus({preventScroll:true});const sb=$('#csub');sb.classList.remove('bad');void sb.offsetWidth;sb.classList.add('bad');setTimeout(()=>sb.classList.remove('bad'),600)},true)}
$('#cphone').addEventListener('input',e=>{const v=e.target.value.replace(/\D/g,'').slice(0,e.target.maxLength>0?e.target.maxLength:15);if(v!==e.target.value)e.target.value=v});
{const TYPO=['gmail.com','yahoo.com','outlook.com','hotmail.com','icloud.com','live.com','rediffmail.com','proton.me','protonmail.com','yahoo.co.in'];
 const dist=(a,b)=>{const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return m[b.length]};
 const msg=el=>{if(el.id==='cmail'){const v=el.value.trim();el.setCustomValidity('');if(!el.validity.valid)return 'Enter a valid email, like name@company.com';
     const d=v.split('@')[1].toLowerCase();if(!TYPO.includes(d)){const g=TYPO.find(t=>dist(d,t)<=2);if(g){el.setCustomValidity('typo');return `Did you mean @${g}?`}}return ''}
   if(el.id==='cphone'){if(!el.validity.valid)return $('#ccv').textContent.startsWith('IN')?'Enter a 10-digit mobile number starting with 6–9':`Enter ${el.dataset.need} for this country`;return ''}return ''};
 const hint={cmail:$('#hMail'),cphone:$('#hPhone')};
 window.__chk=(el,jig)=>{const m=msg(el);el.classList.toggle('err',!!m);if(hint[el.id])hint[el.id].textContent=m;if(m&&jig){el.classList.remove('jig');void el.offsetWidth;el.classList.add('jig')}return !m};
 ['cmail','cphone'].forEach(id=>{const el=$('#'+id);el.addEventListener('blur',()=>{if(el.value.trim())__chk(el,true)});
   el.addEventListener('input',()=>{if(el.classList.contains('err'))__chk(el)})});
 $('#cform').addEventListener('submit',e=>{const bad=['cmail','cphone'].map(id=>$('#'+id)).filter(el=>el.value.trim()&&!__chk(el));if(bad.length){e.preventDefault();e.stopImmediatePropagation();
   const sb=$('#csub');sb.classList.remove('bad');void sb.offsetWidth;sb.classList.add('bad');setTimeout(()=>sb.classList.remove('bad'),600);bad[0].focus({preventScroll:true})}},true)}
$('#cform').addEventListener('submit',async e=>{e.preventDefault();
  const f=e.target,n=$('#cname').value.trim(),em=$('#cmail').value.trim(),ph=$('#ccode').value+' '+$('#cphone').value.trim(),p=$('#cpri').value,m=$('#cmsg').value.trim();
  const sb=$('#csub'),st=$('#csubT'),r=$('#cres');r.textContent='';r.className='res';sb.className='sb';void sb.offsetWidth;sb.classList.add('go');const wt=setTimeout(()=>sb.classList.add('wait'),reduce?0:650);
  const t0=Date.now();let ok=false,fail=null;
  try{
    const res=await sendTicket({name:n,email:em,phone:ph,priority:p,message:m,website:($('#cweb')||{}).value||''});
    ok=res.ok&&res.body.ok===true;if(!ok)fail=res.body}catch(_){}
  await new Promise(z=>setTimeout(z,Math.max(0,(reduce?100:1500)-(Date.now()-t0))));
  clearTimeout(wt);sb.classList.remove('wait');
  if(ok){f.classList.add('sent');sb.classList.add('done');st.textContent='Ticket sent';r.classList.add('ok');r.textContent=`Thanks ${n.split(/\s+/)[0]}, ticket received. I'll reply at ${em}.`;f.reset();['hMail','hPhone'].forEach(h=>$('#'+h).textContent='');$$('#cform .err').forEach(x=>x.classList.remove('err'));$('#ccv').textContent='IN +91';[...$('#ccl').children].forEach((x,k)=>x.setAttribute('aria-selected',k===0));$('#ddv').textContent=$('#cpri').value=$('#ddl').children[0].textContent;[...$('#ddl').children].forEach((x,k)=>x.setAttribute('aria-selected',k===0))}
  else{sb.classList.remove('go');void sb.offsetWidth;sb.classList.add('bad');st.textContent='Couldn\'t send';
    // always say why under the button (bad address, too many attempts, mail trouble, no connection)
    const why=fail&&typeof fail.detail==='string'?fail.detail:fail?'Couldn\'t send the ticket. Please try again in a moment.':'Couldn\'t reach the server. Check your connection and try again.';
    r.classList.add('err');r.textContent=why;
    // the server refused the email address itself: also mark that field
    if(fail&&fail.field==='email'){const el=$('#cmail');el.classList.add('err');$('#hMail').textContent=why;el.classList.remove('jig');void el.offsetWidth;el.classList.add('jig');el.focus({preventScroll:true})}}
  setTimeout(()=>{sb.className='sb';st.textContent='Create ticket'},ok?4000:1600)});
