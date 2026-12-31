import { $ } from '../../lib/helpers.js';

/* ---------- live ticket: a paper copy of the form ---------- */
const ticket = $('#ltk'), form = $('#cform'), send = $('#csub'), priority = $('#ddv');
const fields = ['#cname', '#cmail', '#cphone', '#cmsg'].map($);

const put = (id, value, empty) => { const e = $(id); e.textContent = value || empty; e.classList.toggle('blank', !value); };
// bars of different widths that change with the text, like a real barcode (decoration only)
function barcode(text) {
  let h = 7;
  $('#ltkB').innerHTML = Array.from({ length: 34 }, (_, k) => { h = (h * 31 + text.charCodeAt(k % text.length)) % 9973; return `<i style="width:${1 + h % 4}px"></i>`; }).join('');
}
function update() {
  const sent = send.classList.contains('done'); // ticket.js marks the button while it shows "Ticket sent"
  ticket.classList.toggle('sent', sent);
  if (sent) { $('#ltkS').textContent = 'sent'; return; } // the form has just been cleared: keep the visitor's text under the stamp
  const [name, mail, phone, message] = fields.map((f) => f.value.trim()), any = name || mail || phone || message;
  const ready = fields.every((f) => f.value.trim() && f.validity.valid);
  put('#ltkN', name, 'your name'); put('#ltkM', message, 'Your message appears here as you type.');
  $('#ltkP').textContent = priority.textContent; ticket.dataset.p = priority.textContent.slice(0, 2);
  $('#ltkS').textContent = ready ? 'ready to send' : any ? 'writing…' : 'empty'; ticket.classList.toggle('ready', ready);
  barcode([name, mail, phone, message].join('|'));
}
form.addEventListener('input', update);
new MutationObserver(update).observe(priority, { childList: true, characterData: true, subtree: true });
new MutationObserver(update).observe(send, { attributeFilter: ['class'] });
update();
