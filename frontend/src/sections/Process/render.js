import { $, esc } from '../../lib/helpers.js';
import { PIPE } from '../../config/site-data.js';

$('#pipe').innerHTML=PIPE.map(([n,t,d,tool])=>`<div class="stg"><div class="node"><b>${n}</b></div><div class="k">stage: ${esc(t.toLowerCase())}</div><h3>${esc(t)}</h3><p>${esc(d)}</p><span class="tool">${esc(tool)}</span></div>`).join('');
