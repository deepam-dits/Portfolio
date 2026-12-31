import { $, reduce } from '../../lib/helpers.js';

/* ---------- live network behind every section ----------
   Dots drift, lines join the ones close together, and packets travel along the lines.
   Each section has its own colour, and a click or tap on an empty spot sends a pulse through the network.
   The canvas is fixed and only as big as the screen, so it costs the same however long the page is. */
const LINK=150,CURSOR=190,EDGE=80; // px: longest line, reach of the cursor, how far dots go past the screen before they wrap
const DRIFT=.25;                   // share of the page scroll the network follows
const PULSE=620,FAR=760;             // px per second a pulse grows, and how far it gets
const COLOR={top:[255,210,63],do:[127,178,255],work:[255,179,71],ship:[124,242,154],stack:[180,140,242],exp:[124,224,224],shell:[124,242,154],contact:[255,210,63]}; // by section id
const cv=$('#netbg'),c=cv.getContext('2d'),mouse={x:-999,y:-999};
let W=0,H=0,dots=[],packets=[],pulses=[],color=[...COLOR.top],goal=COLOR.top,last=0,scrolled=scrollY;

const newDot=()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*14,vy:(Math.random()-.5)*14,green:Math.random()<.18});
const line=(ax,ay,bx,by,color)=>{c.strokeStyle=color;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke()};
const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const soft=(x,y,r,rgb,a)=>{dot(x,y,r*2.4,`rgba(${rgb},${a*.3})`);dot(x,y,r,`rgba(${rgb},${a})`)}; // a point with a halo; LiveBackground.css blurs the whole picture
const wrap=(v,size)=>v<-EDGE?v+size+2*EDGE:v>size+EDGE?v-size-2*EDGE:v;

function resize(){
  const w=cv.clientWidth,h=cv.clientHeight,q=1;if(!w||!h)return;
  dots.forEach(p=>{p.x*=w/W;p.y*=h/H});W=w;H=h; // keep the same dots, so turning a phone doesn't restart the picture
  cv.width=W*q;cv.height=H*q;c.setTransform(q,0,0,q,0,0);
  const n=Math.min(100,Math.round(W*H/14000));dots.length=Math.min(dots.length,n);while(dots.length<n)dots.push(newDot());
  packets=[];draw(0);
}
function draw(dt){
  const dy=(scrollY-scrolled)*DRIFT;scrolled=scrollY;c.clearRect(0,0,W,H);
  color=color.map((v,i)=>v+(goal[i]-v)*Math.min(1,dt*2.5));const rgb=color.map(Math.round).join(',');
  const glow=c.createRadialGradient(W/2,H*1.05,0,W/2,H*1.05,Math.max(W*.6,H*.7));glow.addColorStop(0,`rgba(${rgb},.2)`);glow.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=glow;c.fillRect(0,0,W,H);
  pulses=pulses.filter(p=>(p.r+=dt*PULSE)<FAR);
  c.lineWidth=2;for(const p of pulses){c.strokeStyle=`rgba(${rgb},${.45*(1-p.r/FAR)})`;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.stroke()}c.lineWidth=2;
  const lit=(x,y)=>pulses.reduce((s,p)=>Math.max(s,(1-Math.abs(Math.hypot(x-p.x,y-p.y)-p.r)/70)*(1-p.r/FAR)),0); // 0 to 1: how strongly a passing pulse lights this spot
  for(const p of dots){p.x=wrap(p.x+p.vx*dt,W);p.y=wrap(p.y+p.vy*dt-dy%H,H)}
  const near=[];
  dots.forEach((a,i)=>{for(let j=i+1;j<dots.length;j++){const b=dots[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d>=LINK)continue;
    near.push([a,b]);const s=lit((a.x+b.x)/2,(a.y+b.y)/2);line(a.x,a.y,b.x,b.y,s>.05?`rgba(${rgb},${.3+s*.7})`:`rgba(127,120,190,${.4*(1-d/LINK)})`)}});
  for(const p of dots){
    const d=Math.hypot(p.x-mouse.x,p.y-mouse.y);if(d<CURSOR)line(p.x,p.y,mouse.x,mouse.y,`rgba(${rgb},${.5*(1-d/CURSOR)})`);
    const s=lit(p.x,p.y);soft(p.x,p.y,(p.green?3.6:3)+s*2.5,s>.05?rgb:p.green?'124,242,154':'150,143,200',s>.05?1:p.green?.8:.62);
  }
  if(dt&&near.length&&packets.length<7&&Math.random()<.06){const [a,b]=near[Math.floor(Math.random()*near.length)];packets.push({a,b,t:0})}
  packets=packets.filter(k=>{const {a,b}=k;k.t+=dt*1.1;if(k.t>1||Math.hypot(a.x-b.x,a.y-b.y)>LINK*1.5)return false;soft(a.x+(b.x-a.x)*k.t,a.y+(b.y-a.y)*k.t,3.4,rgb,1);return true});
}
// An empty spot has only the page behind it: no link, button, field or picture, no words under the pointer, and no box
// (anything with its own fill between the spot and its section), so new cards are covered without a list to keep up to date.
function isEmpty({target:el,clientX:x,clientY:y}){
  if(!el.closest||el.closest('a,button,input,textarea,label,dialog,svg,canvas,img'))return false;
  if([...el.childNodes].some(n=>n.nodeType===3&&n.data.trim())){
    const words=document.createRange();words.selectNodeContents(el);
    if([...words.getClientRects()].some(r=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom))return false;
  }
  for(let e=el;e&&!e.matches('section,main,body,html');e=e.parentElement){
    const {backgroundColor,backgroundImage}=getComputedStyle(e);
    if(backgroundImage!=='none'||!/^(transparent|rgba\(.*, 0\))$/.test(backgroundColor))return false;
  }
  return true;
}
function frame(t){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(t-last)/1000);last=t;
  if(!document.hidden&&!document.querySelector('dialog[open]'))draw(dt); // rests while a dialog covers the page
}
new ResizeObserver(resize).observe(cv);
if(!reduce){ // reduced motion: a still picture
  requestAnimationFrame(frame);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)goal=COLOR[e.target.id]||COLOR.top}),{rootMargin:'-45% 0px -54% 0px'}); // the section in the middle of the screen
  document.querySelectorAll('main section').forEach(s=>io.observe(s));
  // pointerup, not pointerdown: a finger that scrolls the page ends in pointercancel, so only real taps send a pulse
  addEventListener('pointerup',e=>{if(isEmpty(e))pulses=[...pulses.slice(-3),{x:e.clientX,y:e.clientY,r:0}]});
  if(matchMedia('(hover:hover)').matches){
    addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
    document.documentElement.addEventListener('pointerleave',()=>{mouse.x=-999});
  }
}
