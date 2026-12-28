import { $, $$, clamp, reduce, toast } from '../lib/helpers.js';
import { SEC, closeModal, modalOpen, openModal } from '../components/Modal/modal.js';
import { bus } from '../lib/bus.js';

/* ---------- server room game ---------- */
const PAL={h:'#3b2a1f',s:'#e0ac7e',e:'#14121f',m:'#b5835c',r:'#e85d4a',w:'#f4f1e8',b:'#2f4a8a',k:'#14121f',n:'#24304a',Y:'#ffd23f',l:'#e85d4a',B:'#f4f1e8'};
const TOP=['...hhhhhh...','..hhhhhhhh..','..hsssssss..','..ssessess..','..ssssssss..','...ssmmss...','....ssss....','..nnnnnnnn..','.nnnlnnlnnn.','.nnnnllnnnn.','.snnnBBnnns.','.sYYYYYYYYs.','..nnnnnnnn..','..bbbbbbbb..','..bbbbbbbb..'];
const STAND=TOP.concat(['..bbb..bbb..','..bbb..bbb..','..bbb..bbb..','..kkk..kkk..','.kkkk..kkkk.']);
const WALK=TOP.concat(['.bbb...bbb..','.bbb...bbb..','bbb.....bbb.','kkk.....kkk.','kkkk....kkkk']);
const mk=(rows,flip)=>{const c=document.createElement('canvas');c.width=24;c.height=40;const x=c.getContext('2d');rows.forEach((row,y)=>[...row].forEach((ch,i)=>{if(ch==='.')return;x.fillStyle=PAL[ch];x.fillRect((flip?11-i:i)*2,y*2,2,2)}));return c};
const SPR={s1:mk(STAND,0),s0:mk(STAND,1),w1:mk(WALK,0),w0:mk(WALK,1)};
const hash=n=>{n=Math.sin(n*12.9898)*43758.5453;return n-Math.floor(n)};
const cv=$('#cv'),ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;const scr=$('#scr'),bub=$('#bub');
const R=[['about','ABOUT'],['skills','SKILLS'],['work','WORK'],['ship','PIPELINE'],['contact','HIRE ME']].map(([id,n],i)=>({id,n,x:22+i*60,w:36}));
let px=148,dir=1,mv=false,target=null,auto=-1,near=-1,started=false,inc=null,nextInc=0,xp=0,inView=true;const keys={L:false,R:false};const visited=new Set();
const f=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
function ghud(){$('#gRacks').textContent=visited.size+'/5';$('#gXp').textContent='XP '+xp}
function gmsg(t,alarm){const m=$('#gmsg');m.textContent=t;m.classList.toggle('alarm',!!alarm);$('#nav').classList.toggle('alarm',!!alarm);$('#health').textContent=alarm?'1 incident open':'all systems operational'}
function start(){if(started)return;started=true;$('#playOv').remove();nextInc=performance.now()+8000;scr.focus({preventScroll:true});gmsg('Walk to a rack and press E, or click one.')}
function openRack(i){
  if(inc&&inc.rack===i){inc=null;gmsg('Nice find! Keep exploring the other racks.')}
  nextInc=performance.now()+8000;
  const r=R[i];if(!visited.has(r.id)){visited.add(r.id);xp+=100;toast(`+100 XP · rack ${r.n} explored`);if(visited.size===5)setTimeout(()=>toast('All racks explored · the HIRE ME rack is where this ends well'),2700)}
  ghud();openModal(SEC[r.id][0],SEC[r.id][1]())}
function update(dt,now){
  if(!started||modalOpen)return;
  let v=0;if(keys.L)v=-1;else if(keys.R)v=1;
  else if(target!==null){const d=target-px;if(Math.abs(d)<1.5){target=null;if(auto>=0){const a=auto;auto=-1;openRack(a)}}else v=Math.sign(d)}
  if(keys.L||keys.R){target=null;auto=-1}
  px=clamp(px+v*72*dt,4,292);mv=v!==0;if(v)dir=v;
  const c=px+12;let n=-1;R.forEach((r,i)=>{if(Math.abs(c-(r.x+r.w/2))<22)n=i});
  if(n!==near){near=n;if(!inc&&n>=0)gmsg(`Rack ${R[n].n}. Press E to open it.`)}
  if(n>=0){bub.hidden=false;bub.textContent=R[n].n;const w=scr.clientWidth,h=bub.offsetWidth/2+2;const at=c/320*w,x=clamp(at,h,w-h);bub.style.left=x+'px';bub.style.setProperty('--off',clamp(at-x,8-h,h-8)+'px')}else bub.hidden=true;
  if(keys.L||keys.R||target!==null)nextInc=now+8000;
  if(!inc&&now>nextInc){const opts=R.map((r,i)=>i).filter(i=>i!==near&&!visited.has(R[i].id));
    if(opts.length){const r=opts[Math.floor(Math.random()*opts.length)];inc={rack:r};gmsg(`Rack ${R[r].n} is blinking. Walk over and press E to see what's inside.`)}else nextInc=now+1e9}
}
const PN={ceil:'#1d1a2f',wall:'#2b2645',strip:'#262140',tray:'#4d4670',beam:.07,base:'#14121f',floor:'#3a3456',fl:'#332e4c',cab:'#3d3760',lbl:'#f4f1e8',vis:'#7cf29a',near:'#ffd23f'};
const PD={ceil:'#cfcae2',wall:'#ebe8f4',strip:'#dcd8ea',tray:'#a9a2c6',beam:.22,base:'#6e6890',floor:'#c7c2db',fl:'#b5afcc',cab:'#9a94b5',lbl:'#2b2645',vis:'#1d8a4a',near:'#a8780a'};
let day=false,flickUntil=0;
const LB=$('#rackLbls');LB.innerHTML=R.map(r=>`<span style="left:${(r.x+r.w/2)/320*100}%"></span>`).join('');
const lbEls=[...LB.children];let lbKey='';
function syncLbl(d){const key=d+'|'+near+'|'+(inc?inc.rack:-1)+'|'+[...visited].join(',');if(key===lbKey)return;lbKey=key;LB.classList.toggle('day',d);
  R.forEach((r,i)=>{const isI=inc&&inc.rack===i,v=visited.has(r.id);lbEls[i].className=isI?'hint':v?'vis':near===i?'near':'';lbEls[i].textContent=(v&&!isI?'✓ ':'')+r.n})}
function draw(t){
  const nowms=performance.now();let d=day;if(nowms<flickUntil)d=Math.floor(nowms/70)%2===0?day:!day;const P=d?PD:PN;
  f(P.ceil,0,0,320,8);f(P.wall,0,8,320,96);for(let x=0;x<320;x+=32)f(P.strip,x,8,2,96);f(P.tray,0,8,320,3);
  ctx.globalAlpha=P.beam;ctx.fillStyle='#fff1b8';for(let x=52;x<320;x+=120){ctx.beginPath();ctx.moveTo(x-3,11);ctx.lineTo(x+3,11);ctx.lineTo(x+34,104);ctx.lineTo(x-34,104);ctx.fill()}ctx.globalAlpha=1;
  for(let x=52;x<320;x+=120)f(d?'#fff6d0':'#6e6890',x-6,11,12,2);
  f(P.base,0,102,320,5);f(P.floor,0,107,320,73);for(let y=124;y<180;y+=18)f(P.fl,0,y,320,2);for(let x=0;x<320;x+=32)f(P.fl,x,107,2,73);
  ctx.font='6px "Press Start 2P", monospace';ctx.textAlign='center';
  R.forEach((r,i)=>{const isI=inc&&inc.rack===i,fl=isI&&Math.floor(t*4)%2===0;
    f(P.cab,r.x+17,11,2,25);f(d?'rgba(40,30,70,.25)':'#0f0d18',r.x+3,39,r.w,66);f(fl?'#ff6b5a':near===i?'#ffd23f':'#4d4670',r.x,36,r.w,66);f('#14121f',r.x+3,39,r.w-6,60);
    for(let k=0;k<5;k++){const uy=42+k*11;f('#25213a',r.x+5,uy,r.w-10,8);const h=hash(Math.floor(t*(reduce?0:3))+i*7+k*13);
      f(isI?'#ff6b5a':h>.85?'#ffd23f':h>.2?'#7cf29a':'#2b5f3c',r.x+8,uy+3,2,2);f(h>.5?'#7fb2ff':'#3d3760',r.x+12,uy+3,2,2);f('#3d3760',r.x+16,uy+3,r.w-22,1)}
  });
  syncLbl(d);
  f(d?'rgba(40,30,70,.25)':'rgba(11,10,18,.45)',Math.round(px)+3,170,18,3);
  ctx.drawImage(SPR[(mv&&Math.floor(t*8)%2===0?'w':'s')+(dir>0?1:0)],Math.round(px),132);
}
$('#lightBtn').addEventListener('click',e=>{e.stopPropagation();day=!day;const b=e.currentTarget;b.setAttribute('aria-pressed',day);b.textContent=day?'☾ Lights off':'☀ Lights on'});
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;update(dt,now);if(inView)draw(now/1000);requestAnimationFrame(loop)}
new IntersectionObserver(es=>{inView=es[0].isIntersecting},{threshold:.1}).observe(scr);
$('#playGo').addEventListener('click',e=>{e.stopPropagation();start()});
$('#playBtn').addEventListener('click',()=>{$('#game').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});start()});
// yellow glow on the game card (look in Hero.css, .game.playing), every screen: on only after a press of one of the
// card's buttons (Lights on/off, PLAY, ◀, ▶, E), the hero's "Play the server room" button, or a game key; off after a click or tap outside the card and its rack popup.
// Clicks anywhere else inside them (the game screen, the header) leave it as it is.
// The buttons count on click, so a keyboard press of a focused one counts too. The pad buttons also count the moment
// they're pressed, as ◀ and ▶ are held down to walk (they can't scroll the page: touch-action:none in Hero.css).
// Off uses pointerup, not pointerdown: a finger scrolling the page on a phone or tablet ends in pointercancel, so a
// swipe isn't a tap outside. Not focus: closing a rack popup gives focus back to whatever had it, maybe outside.
// All in the capture phase, so no other handler can stop them.
{const g=$('#game'),lit=s=>e=>{if(e.target.closest?.(s))g.classList.add('playing')};
 document.addEventListener('click',lit('#lightBtn,#playGo,#playBtn,.pad button'),true);
 document.addEventListener('pointerdown',lit('.pad button'),true);
 document.addEventListener('pointerup',e=>{if(!e.target.closest?.('#game,#modal'))g.classList.remove('playing')},true)}
// before the game starts, a click or tap on the screen around the PLAY button does nothing: only the button starts it
scr.addEventListener('click',e=>{if(!started)return;const r=cv.getBoundingClientRect(),ix=(e.clientX-r.left)/r.width*320;
  const i=R.findIndex(r=>ix>=r.x-4&&ix<=r.x+r.w+4);
  if(i>=0){target=R[i].x+R[i].w/2-12;auto=i;if(Math.abs(target-px)<1.5){target=null;auto=-1;openRack(i)}}else{target=clamp(ix-12,4,292);auto=-1}});
const interact=()=>{if(!started)return start();if(near>=0)openRack(near);else gmsg('Walk up to a rack first.')};
$$('.pad button').forEach(b=>{const k=b.dataset.k;if(k==='E'){b.addEventListener('click',interact);return}
  const on=e=>{e.preventDefault();if(!started)start();keys[k]=true;target=null},off=()=>{keys[k]=false};
  b.addEventListener('pointerdown',on);['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,off))});
// the keys work only while the game screen has focus, so a mouse or touch press of a card button hands focus back to it.
// Capture phase: runs before E opens a rack, so closing the rack returns to the screen too. detail 0 = keyboard press, left alone.
{const back=e=>{if(started&&(e.type==='pointerup'||e.detail>0)&&document.activeElement.closest('.pad button,#lightBtn'))scr.focus({preventScroll:true})};
 document.addEventListener('pointerup',back,true);document.addEventListener('click',back,true)}
addEventListener('keydown',e=>{
  if(modalOpen){if(e.key==='Escape')closeModal();return}
  if(document.activeElement!==scr)return;const k=e.key,glow=()=>$('#game').classList.add('playing');
  if(!started&&(k==='Enter'||k===' ')){e.preventDefault();start();glow();return}
  if(k==='ArrowLeft'||k==='a'||k==='A'){keys.L=true;e.preventDefault()}
  else if(k==='ArrowRight'||k==='d'||k==='D'){keys.R=true;e.preventDefault()}
  else if(k==='e'||k==='E'||k==='Enter'||k===' '||k==='ArrowUp'){e.preventDefault();interact()}
  else return;
  glow()});
addEventListener('keyup',e=>{const k=e.key;if(k==='ArrowLeft'||k==='a'||k==='A')keys.L=false;if(k==='ArrowRight'||k==='d'||k==='D')keys.R=false});
addEventListener('blur',()=>{keys.L=keys.R=false});
ghud();requestAnimationFrame(loop);

bus.keys=keys;bus.deferIncident=ms=>{nextInc=performance.now()+ms};
