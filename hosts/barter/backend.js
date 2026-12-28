/* The address of the Largus members sheet (a Google Apps Script web app). Empty means: everything goes by email, as before.
   This address is not a secret: through it people can only add a sign-up, never read one. */
globalThis.LARGUS_BACKEND = '';
/* Sends one sign-up. Resolves to { ok, number } or { ok: false, why }. */
globalThis.LargusSend = async o => {
  if (!globalThis.LARGUS_BACKEND) return { ok: false, why: 'Not connected yet.' }; const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
  try { const r = await fetch(globalThis.LARGUS_BACKEND, { method: 'POST', body: JSON.stringify({ ...o, consent: true }), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', referrerPolicy: 'no-referrer', signal: c.signal }), j = await r.json(); return j && typeof j.ok === 'boolean' ? j : { ok: false, why: 'I got a strange answer. Send it by email instead.' }; } catch { return { ok: false, why: 'I could not reach Largus. Send it by email instead.' }; } finally { clearTimeout(t); }
};
/* A send button that says what happened. ask() returns the sign-up, or a text about what is missing. */
globalThis.LargusButton = (b, say, ask) => { b.onclick = async () => { const o = ask(); if (typeof o === 'string') { say(o, false); return; } b.disabled = true; const w = b.textContent; b.textContent = 'Sending…'; const r = await globalThis.LargusSend(o); if (r.ok) { b.textContent = 'Sent'; say(`Largus has it. Your number is ${r.number}. ${r.again ? 'We already had this one.' : 'Jawad answers you himself.'}`, true); } else { b.disabled = false; b.textContent = w; say(r.why, false); } }; return b; };
globalThis.LARGUS_REACH = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || /^\+?[\d\s().-]{7,20}$/.test(v);
