import { ME } from '../config/site-data.js';


const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const days=Math.max(0,Math.floor((Date.now()-new Date(ME.since))/864e5));
let tT;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>e.classList.remove('on'),2600)};
// Browsers allow navigator.clipboard only on https or localhost, so on plain http (a phone on the same Wi-Fi) the older way is used.
const copyText=async t=>{try{await navigator.clipboard.writeText(t);return true}catch(e){}
  const back=document.activeElement,a=document.createElement('textarea');a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';document.body.append(a);a.select();a.setSelectionRange(0,t.length);
  let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();back?.focus?.({preventScroll:true});return ok};

export { $, $$, clamp, copyText, days, esc, reduce, toast };
