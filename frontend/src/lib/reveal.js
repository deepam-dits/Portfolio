import { $, reduce } from './helpers.js';

const STEP=90; // ms between items that arrive together
const zoom=(el,from,delay)=>el.animate([from,{opacity:1,scale:'1'}],{duration:700,delay,easing:'cubic-bezier(.3,1.4,.5,1)',fill:'backwards'});

/* ---------- page entrance: the first section always comes in before the ones below it ---------- */
const HERO=['.hero .avail','.hero h1','.hero .role','.hero .lead','.hero .ctas','.hero .game'];
const HERO_FIRST=750; // ms the sections below stay hidden, so the first section is in place before they show
function enterHero(){
  $('#nav').animate([{opacity:0,translate:'0 -8px'},{opacity:1,translate:'0 0'}],{duration:800,easing:'ease'});
  HERO.map($).filter(Boolean).forEach((el,i)=>zoom(el,{opacity:0,scale:'.86'},(i+1)*STEP));
}

/* ---------- scroll effect, once per page load ----------
   Content waits dimmed and slightly small (.rv in effects.css), never hidden, so the next section is never a blank
   area. Each heading and card zooms to full size as it scrolls into view. */
const GROUPS='#caps,#workGrid,#pipe,#certs,#tl,.cg>div'; // their children animate one by one
const items=()=>[...document.querySelectorAll('.sec > .wrap > *')].flatMap(el=>el.matches(GROUPS)?[...el.children]:[el]);
const isStep=el=>el.matches('.ti'); // timeline step: its card zooms, its tick and line draw in (Experience.css)
const target=el=>isStep(el)?el.querySelector('.cd'):el;
function watchSections(){
  const io=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach(({target:el},n)=>{
    io.unobserve(el);
    const t=target(el),{opacity,scale}=getComputedStyle(t);
    t.classList.add('in');
    zoom(t,{opacity,scale},n*STEP);
    if(isStep(el)){el.style.setProperty('--d',n*STEP+'ms');el.classList.add('on')}
  }),{rootMargin:'0px 0px -12% 0px'});
  items().forEach(el=>io.observe(el));
}

function startPage(){
  const body=document.body;
  if(reduce){items().filter(isStep).forEach(el=>el.classList.add('on'));body.classList.add('go','below');return}
  items().forEach(el=>target(el).classList.add('rv'));
  body.classList.add('go');
  enterHero();
  // the rest follows the first section, or shows at once if the visitor is already scrolling
  const showBelow=()=>{removeEventListener('scroll',showBelow);if(body.classList.contains('below'))return;body.classList.add('below');watchSections()};
  // (an empty animation as the timer: it starts on the same frame as the first section's, however busy the page is)
  body.animate([],HERO_FIRST).onfinish=showBelow;
  addEventListener('scroll',showBelow,{passive:true});
}

export { startPage };
