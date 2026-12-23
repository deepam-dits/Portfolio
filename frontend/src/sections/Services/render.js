import { $, esc } from '../../lib/helpers.js';
import { CAPS } from '../../config/site-data.js';

$('#caps').innerHTML=CAPS.map(([id,t,d,li,ic])=>`<div class="cap"><div class="ch"><span>svc/${id}</span><em>healthy</em></div><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${ic}</svg></div><h3>${esc(t)}</h3><p>${esc(d)}</p><ul>${li.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
