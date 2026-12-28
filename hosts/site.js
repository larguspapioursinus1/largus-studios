/* Largus International. No libraries, no cookies, nothing stored. */
{
  const $ = i => document.getElementById(i), W = window.WORDS, ce = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  const TR = { house: ['Houses and villas', 1, 'The view from the pool, my cook, hardly anyone on the beach before nine'], guest: ['Guesthouses', 1, 'Breakfast on the veranda, ten minutes from the beach, I pick people up'], cars: ['Car rental', 0, 'Three small cars and a seven-seater, I bring them to the airport'], food: ['Restaurants and cafés', 0, 'Jerk chicken from the drum, my mother’s soup on Saturday, open late'], shop: ['Shops', 0, 'Handmade leather bags, repaired for free'], hair: ['Barbers and salons', 0, 'Fades, beards and curls, by appointment'], tours: ['Tours', 0, 'A river walk with lunch, groups of six at most'], funeral: ['Funeral homes', 0, 'We come day or night, and explain every cost first'], other: ['Something else', 0, 'I repair phones while you wait'] };
  let trade = 'house';

  /* ---- his voice: one player for the walk-through and the questions ---- */
  const A = new Audio(); A.preload = 'none'; let after = null, token = 0, now = '';
  const say = (k, done) => { const me = ++token; after = () => { if (me === token) done?.(); }; now = k; A.src = 'voice/' + k + '.mp3'; return A.play().catch(e => { if (me === token && e.name !== 'AbortError') fail(); }); };
  const hush = () => { token++; after = null; A.pause(); }; A.onended = () => after?.(); const fail = () => { if (on) { on = false; show('Tap to try again', 'The sound did not start. Check your volume or connection.'); } };

  /* ---- the walk-through: one switch, always at the bottom ---- */
  let greeted = false; const STEPS = () => [['hero', greeted ? 'yes' : 'intro'], ['hero', 'see-' + trade], ['example', 'example'], ['price', 'price'], ['how', 'how'], ['hero', 'start']]; let on = false, at = 0, begun = false, heard = false;
  function show(lab, cap) { $('ic').setAttribute('d', on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4v16l13-8z'); $('go').setAttribute('aria-pressed', on); $('lab').textContent = lab; $('cap').textContent = cap; $('skip').hidden = !on; $('barw').hidden = !on; on ? w2.start() : w2.stop(); $('bm').hidden = on && innerWidth < 560; }
  function step(scroll) { const s = STEPS(); if (at >= s.length) { on = false; begun = false; at = 0; $('line').firstChild.style.width = 0; show('Hear it again', 'Or tap Make mine to begin'); return; } const [id, k] = s[at]; show('Largus is speaking', W[k]); if (scroll) { const e = $(id); id === 'hero' ? scrollTo({ top: 0 }) : e.scrollIntoView(); } say(k, () => { at++; step(true); }); }
  $('go').onclick = () => { if (on) { on = false; A.pause(); show('Go on', 'Paused. Tap to hear the rest.'); return; } on = heard = true; if (begun && A.src && !A.ended && A.currentTime > 0) { show('Largus is speaking', W[STEPS()[at][1]]); A.play().catch(fail); } else { begun = true; step(true); } };
  $('skip').onclick = () => { hush(); at++; step(true); };
  A.ontimeupdate = () => { if (begun) $('line').firstChild.style.width = (at + (A.duration ? A.currentTime / A.duration : 0)) / STEPS().length * 100 + '%'; };
  const quiet = () => { if (on) $('go').click(); else hush(); begun = false; at = 0; $('line').firstChild.style.width = 0; show('Walk through with Largus', 'He tells you everything in one minute'); };

  /* ---- the welcome. Browsers keep a page silent until the first tap, so he asks in writing too ---- */
  const hi = $('hi'), level = () => +(window.LEVELS[now]?.[A.currentTime * 20 | 0] || 0) / 9, live = () => !A.paused && !A.ended;
  const w1 = LargusWave($('hiw'), level, live), w2 = LargusWave($('barw'), level, live), w3 = LargusWave($('askw'), level, live);
  const leave = () => { if (hi.open) hi.close(); };
  $('yes').onclick = () => { greeted = greeted && A.ended; hush(); leave(); begun = false; at = 0; on = false; $('go').click(); };
  $('no').onclick = () => { hush(); leave(); }; hi.onclose = () => { w1.stop(); document.body.classList.remove('door'); if (!on) { hush(); show('Walk through with Largus', 'I am here whenever you need me'); $('go').focus({ preventScroll: true }); } };
  if (!location.hash) { document.body.classList.add('door'); hi.showModal(); w1.start(); now = 'hello'; A.src = 'voice/hello.mp3'; A.play().then(() => { greeted = true; }).catch(() => { }); }

  /* ---- what is your business ---- */
  $('pick').append(...Object.entries(TR).map(([k, t]) => { const b = ce('button', { type: 'button', textContent: t[0] }); b.dataset.k = k; b.onclick = () => { trade = k; scene(); b.scrollIntoView({ inline: 'center', block: 'nearest' }); if (on && at <= 1) { at = 1; step(false); } }; return b; }));
  const scene = () => { $('see').textContent = W['see-' + trade]; for (const b of $('pick').children) b.setAttribute('aria-pressed', b.dataset.k === trade); }; scene();
  const bar = () => $('top').classList.toggle('s', scrollY > innerHeight * .72); addEventListener('scroll', bar, { passive: true }); bar();

  /* ---- the questions, one per screen ---- */
  const v = {}; let i = 0, sound = false;
  const list = () => { const s = TR[trade][1]; return ['trade', ...(s ? ['status'] : []), 'name', 'place', ...(s ? ['size'] : []), 'special', 'price', 'rules', 'contact', 'done']; };
  const voiceOf = k => { const s = TR[trade][1]; return { status: 'q-status', name: s ? 'q-name-stay' : 'q-name', place: 'q-city', size: 'q-size', special: 'ask-' + trade, price: s ? 'q-price-stay' : 'q-price', rules: s ? 'q-rules-stay' : 'q-rules', contact: 'q-contact', done: 'done' }[k]; };
  const field = (k, tag, ph, max, more = {}) => { const e = ce(tag, { id: 'v-' + k, placeholder: ph, maxLength: max, value: v[k] || '', ...more }); e.oninput = () => { v[k] = e.value; }; return e; };
  const lab = (k, t) => { const l = ce('label', { textContent: t }); l.htmlFor = 'v-' + k; return l; };
  const opts = (l, f) => ce('div', { className: 'opts' }, ...l.map(([k, t]) => { const b = ce('button', { type: 'button', textContent: t }); b.onclick = () => f(k); return b; }));
  const text = () => { const s = TR[trade][1], r = [['business', TR[trade][0]], ['status', s ? v.status || 'hosting' : ''], ['name', v.name], ['place', v.place], ...(s ? [['kind of place', v.what], ['guests', v.guests], ['bedrooms', v.beds], ['bathrooms', v.baths]] : []), ['special', v.special], ['price', v.price], ['rules', v.rules], ['contact', v.contact]]; return 'Hello Jawad,\n\nplease make a first draft for my business.\n\n' + r.filter(x => x[1]?.trim()).map(([k, x]) => k + ': ' + x.trim().replace(/\s*\n\s*/g, ' ')).join('\n'); };
  const band = () => { $('askb').hidden = !sound; sound && $('ask').open ? w3.start() : w3.stop(); };
  function draw() {
    const q = list(), k = q[i], s = TR[trade][1], box = $('q'), t = W[voiceOf(k)]; box.replaceChildren(); $('n').textContent = k === 'done' ? 'Ready' : i + 1 + ' of ' + (q.length - 1); $('pr').firstChild.style.width = i / (q.length - 1) * 100 + '%'; $('back').hidden = !i; $('nx').hidden = k === 'trade' || k === 'status' || k === 'done'; $('snd').textContent = sound ? 'Voice: on' : 'Voice: off'; $('snd').setAttribute('aria-pressed', sound); band();
    if (k === 'trade') box.append(ce('h2', { textContent: 'What is your business?' }), opts(Object.entries(TR).map(([a, b]) => [a, b[0]]), a => { trade = a; scene(); i++; draw(); }));
    if (k === 'status') box.append(ce('h2', { textContent: t }), opts([['hosting', 'I rent out already'], ['not hosting yet', 'I have a place, not renting yet'], ['still looking', 'I am still looking for a place']], a => { v.status = a; i++; draw(); }));
    if (k === 'name') box.append(lab(k, t), field(k, 'input', s ? 'Morning Tide' : 'The name on the door', 80));
    if (k === 'place') box.append(lab(k, t), field(k, 'input', 'Ocho Rios, Jamaica', 80), ce('p', { id: 'bad', hidden: true, textContent: 'Largus needs this one, for the rules and the setting.' }));
    if (k === 'size') box.append(lab('what', t), field('what', 'input', 'A whole house with a pool', 80), ce('div', { className: 'tri' }, ...[['guests', 'Guests', '8'], ['beds', 'Bedrooms', '4'], ['baths', 'Bathrooms', '3']].map(([a, b, c]) => ce('div', {}, lab(a, b), field(a, 'input', c, 4, { inputMode: 'decimal' })))));
    if (k === 'special') box.append(lab(k, t), field(k, 'textarea', TR[trade][2], 1500, { rows: 5 }));
    if (k === 'price') box.append(lab(k, t), field(k, 'input', s ? 'US$185 a night, cleaning US$60' : 'From US$45 a day', 200));
    if (k === 'rules') box.append(lab(k, t), field(k, 'textarea', s ? 'No smoking, one dog is fine, five steps to the door' : 'Tuesday to Saturday, nine to six, card and cash', 1000, { rows: 4 }));
    if (k === 'contact') box.append(lab(k, t), field(k, 'input', 'Email address or WhatsApp number', 120));
    if (k === 'done') { const x = text(), a = ce('a', { className: 'btn', textContent: 'Send by email', href: 'mailto:larguspapioursinus1@gmail.com?subject=' + encodeURIComponent('A draft for ' + (v.name || v.place)) + '&body=' + encodeURIComponent(x) }), c = ce('button', { type: 'button', className: 'btn o', textContent: 'Copy' }); c.onclick = async () => { try { await navigator.clipboard.writeText(x); c.textContent = 'Copied'; } catch { c.textContent = 'Select the text by hand'; } }; const m = ce('p', { id: 'mail', textContent: x }), d = ce('div', { className: 'two' }, a, c); d.style.margin = '0 0 16px'; box.append(ce('h2', { textContent: 'Your answers are ready' }), d, m, ce('p', { className: 'note', textContent: 'Goes to larguspapioursinus1@gmail.com. Add photos to the email if you have them. Nothing is sent until you do it.' })); box.lastChild.style.marginTop = '14px'; }
    if (sound && voiceOf(k)) say(voiceOf(k)); else hush(); if (matchMedia('(hover:hover)').matches) box.querySelector('input,textarea')?.focus(); box.scrollTop = 0;
  }
  function open(known) { sound = heard || sound; heard = false; quiet(); i = known ? 1 : 0; $('ask').showModal(); draw(); }
  let chosen = false; $('pick').addEventListener('click', () => { chosen = true; }); for (const b of document.querySelectorAll('[data-mine]')) b.onclick = () => open(chosen);
  $('f').onsubmit = e => { e.preventDefault(); if (list()[i] === 'place' && !v.place?.trim()) { $('bad').hidden = false; $('v-place').focus(); return; } if (i < list().length - 1) { i++; draw(); } }; $('back').onclick = () => { i--; draw(); };
  $('snd').onclick = () => { sound = !sound; $('snd').textContent = sound ? 'Voice: on' : 'Voice: off'; $('snd').setAttribute('aria-pressed', sound); const k = voiceOf(list()[i]); sound && k ? say(k) : hush(); band(); }; $('x').onclick = () => $('ask').close(); $('ask').onclose = () => { w3.stop(); hush(); }; addEventListener('pagehide', hush);
}
