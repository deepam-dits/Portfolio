// Reads short sentences aloud with the voice built into the visitor's browser: free, nothing to download, nothing sent by this site.
// Where there is no voice, each sentence simply stays on the screen long enough to read.
const synth = window.speechSynthesis;
const RANK = [/natural/i, /google (uk|us) english/i, /samantha|daniel|karen|moira|aria|jenny|zira/i]; // clearest voices first
const readingTime = (text) => 1100 + text.split(/\s+/).length * 330; // ms
let voices = [], silent = !synth, current = null, turn = 0;

const load = () => { voices = synth.getVoices(); };
if (synth) { load(); synth.addEventListener?.('voiceschanged', load); }
function voice() {
  const english = voices.filter((v) => /^en\b/i.test(v.lang));
  for (const r of RANK) { const v = english.find((e) => r.test(e.name)); if (v) return v; }
  return english.find((v) => v.default) || english[0] || null;
}

// Stops at once. Whoever was waiting for speak() is never called back.
export function hush() { turn++; current = null; if (synth && (synth.speaking || synth.pending)) synth.cancel(); }

// Calls back with true when the sentence was heard, false when it could only be read.
export function speak(text) {
  const mine = ++turn;
  return new Promise((resolve) => {
    let started = false, over = false;
    const done = (heard) => { if (!over && mine === turn) { over = true; resolve(heard); } };
    const readOnly = () => setTimeout(() => done(false), readingTime(text));
    if (silent) { readOnly(); return; }
    const u = new SpeechSynthesisUtterance(text), v = voice(); if (v) u.voice = v; u.lang = v?.lang || 'en-US'; u.rate = 0.98;
    current = u; // kept, or Chrome can drop it before it has finished
    u.onstart = () => { started = true; }; u.onend = () => done(true);
    u.onerror = () => { if (mine === turn && !over && !started) { silent = true; readOnly(); } else done(false); };
    synth.speak(u);
    setTimeout(() => { if (!started && !over && mine === turn) { silent = true; synth.cancel(); readOnly(); } }, 3000); // no voice on this device
    setTimeout(() => { if (started) done(true); }, readingTime(text) * 3); // some browsers never report the end
  });
}
