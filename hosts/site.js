/* Largus International. No libraries, no cookies, nothing stored. */
{
  const $ = i => document.getElementById(i), W = window.WORDS, ce = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  const TR = { house: ['Houses and villas', 1, 'The view from the pool, my cook, hardly anyone on the beach before nine'], guest: ['Guesthouses', 1, 'Breakfast on the veranda, ten minutes from the beach, I pick people up'], cars: ['Car rental', 0, 'Three small cars and a seven-seater, I bring them to the airport'], food: ['Restaurants and cafés', 0, 'Jerk chicken from the drum, my mother’s soup on Saturday, open late'], shop: ['Shops', 0, 'Handmade leather bags, repaired for free'], hair: ['Barbers and salons', 0, 'Fades, beards and curls, by appointment'], tours: ['Tours', 0, 'A river walk with lunch, groups of six at most'], funeral: ['Funeral homes', 0, 'We come day or night, and explain every cost first'], other: ['Something else', 0, 'I repair phones while you wait'] };
  let trade = 'house', chosen = false;

  /* ---- his voice: one player for the talk and the questions ---- */
  const A = new Audio(); A.preload = 'none'; let after = null, token = 0, now = '';
  const say = (k, done) => { const me = ++token; after = () => { if (me === token) done?.(); }; now = k; A.src = 'voice/' + k + '.mp3'; return A.play().catch(e => { if (me === token && e.name !== 'AbortError') { after = null; if (on) wait('The sound did not start. You can read along.'); } }); };
  const hush = () => { token++; after = null; A.pause(); }; A.onended = () => after?.();

  /* ---- the talk. He says one thing, asks, and waits as long as it takes. He never goes on by himself. ---- */
  let on = false, node = '', heard = false, voice = true, slow = 0; const seen = new Set(), v = {}, trail = [];
  const PLACE = { example: 'example', price: 'price', how: 'how' };
  const QA = [['a-free', 'Is it really free?', /\bfree\b|gratis|pay (now|first|up)|deposit|registered/], ['a-like', 'If I do not like it?', /(not|n't|don.t) like|change it|unhappy|refuse|say no/], ['a-photos', 'Do I need photos?', /photo|picture|image/], ['a-airbnb', 'And Airbnb?', /airbnb|booking\.com|vrbo|platform/], ['a-more', 'More customers?', /more (customer|guest|booking|client|sale)|promise|guarantee|google/], ['a-person', 'Are you real?', /real person|human|robot|computer|\bai\b|who are you|jawad/], ['a-data', 'My details?', /detail|data|privacy|store|cookie|safe/]];
  const TOP = { example: ['Examples', /example|sample|show me|look like/], price: ['The price', /cost|price|much|dollar|expensive|month/], how: ['How it works', /how (does|do|long|will)|work|step|begin|start/] };
  const KIND = [['guest', /guest ?house|hostel|\bb ?(and|&) ?b\b|hotel|lodge/], ['house', /house|villa|apartment|airbnb|cabin|condo|home to rent/], ['cars', /\bcars?\b|vehicle|rental/], ['food', /restaurant|caf|food|\bbar\b|bakery|kitchen|cook/], ['hair', /barber|salon|hair|nail|beauty/], ['tours', /tour|guide|trip|excursion/], ['funeral', /funeral|morgue|mortuary/], ['shop', /shop|store|sell|boutique/]];
  const stay = () => TR[trade][1];
  const more = () => [...Object.keys(TOP).filter(k => k !== node).map(k => [(seen.has(k) ? '✓ ' : '') + TOP[k][0], () => tell(k)]), ['A question', () => tell('ask')], ['Make mine, free', () => open(true), 1], ...(trail.length ? [['One step back', () => { const k = trail.pop(); tell(k, 'step'); }]] : [])];
  const online = (k, t) => { v.online = t; tell(k); };
  function replies(k) {
    if (k === 'yes') return Object.entries(TR).map(([a, t]) => [t[0], () => choose(a)]);
    if (k.startsWith('see-')) return [['I have a website', () => online('r-site', 'a website')], ['Social media only', () => online('r-social', 'social media')], ['Nothing yet', () => online('r-none', 'nothing yet')]];
    if (k === 'ask') return [...QA.filter(q => q[0] !== 'a-airbnb' || stay()).map(q => [q[1], () => tell(q[0])]), ['No questions', () => tell('start')]];
    const m = more(); if (k === 'example') m.unshift(...window.EX[trade].map(e => [e.name, () => view(e), 1])); if (k === 'a-unknown') m.unshift(['Email my question', 'mailto:larguspapioursinus1@gmail.com?subject=A%20question&body=' + encodeURIComponent(asked), 1]); return m;
  }
  let asked = '';
  const chip = ([t, f, strong]) => { const c = strong ? 'main' : ''; if (typeof f === 'string') return ce('a', { textContent: t, href: f, className: c, }); const b = ce('button', { type: 'button', textContent: t, className: c }); b.onclick = f; return b; };
  const state = t => { $('st').textContent = t; };
  function wait(t) { clearTimeout(slow); $('again').textContent = 'Say it again'; $('again').hidden = !voice; state(t || 'Your turn'); slow = setTimeout(() => state('Take your time. I am here.'), 30000); }
  function speak(k = node) { clearTimeout(slow); if (!voice) { hush(); wait(); return; } $('again').hidden = false; $('again').textContent = 'Pause'; state('Speaking'); say(k, () => wait()); }
  function tell(k, how) {
    stopEar(); if (!how && node && node !== k) trail.push(node); on = true; node = k; seen.add(k); heard = voice; document.body.classList.add('tour'); $('idle').hidden = true; $('talk').hidden = false; $('barw').hidden = false; w2.start();
    $('cap').textContent = k === 'example' ? 'Here are three examples for a business like yours. We made them up. Open one. To come back, tap three times, or tap Back to Largus.' : W[k]; $('rep').replaceChildren(...replies(k).map(chip)); $('talk').scrollTop = 0; $('own').value = ''; $('own').placeholder = k === 'yes' ? 'Or tell me in your own words' : 'Or ask me anything';
    if (PLACE[k]) $(PLACE[k]).scrollIntoView(); else if (k === 'yes' || k.startsWith('see-')) scrollTo({ top: 0 });
    if (how === 'back') { speak('back'); if (!voice) state('Welcome back'); } else speak();
  }
  function rest(lab, cap) { stopEar(); clearTimeout(slow); hush(); on = false; document.body.classList.remove('tour'); $('talk').hidden = true; $('idle').hidden = false; w2.stop(); $('barw').hidden = true; $('lab').textContent = lab; $('cap0').textContent = cap; }
  const choose = a => { trade = a; chosen = true; scene(); tell('see-' + a); };
  /* His answers are recorded, so he matches words. What he does not know, he says. */
  function understand(t) {
    asked = t.trim(); const s = asked.toLowerCase(); if (!s) return;
    if (/^(go |one step |step )?back$|return/.test(s) && trail.length) return tell(trail.pop(), 'step');
    const one = window.EX[trade].find(e => s.includes(e.name.toLowerCase().replace(/^the /, ''))); if (one) return view(one);
    if (node === 'yes') { const k = KIND.find(x => x[1].test(s)); if (k) return choose(k[0]); }
    if (node.startsWith('see-')) { if (/nothing|none|^no\b|not yet/.test(s)) return online('r-none', 'nothing yet'); if (/instagram|facebook|social|tiktok|whatsapp/.test(s)) return online('r-social', 'social media'); if (/^yes|website|site/.test(s)) return online('r-site', 'a website'); }
    const q = QA.find(x => x[2].test(s)); if (q) return tell(q[0]); const p = Object.keys(TOP).find(k => TOP[k][1].test(s)); if (p) return tell(p);
    if (/make mine|ready|^yes/.test(s)) return open(true); if (/^no\b|bye|thank/.test(s)) return tell('start');
    if (node === 'yes') return choose('other'); tell('a-unknown');
  }
  /* ---- his ear: the browser's own speech recognition, only after a tap ---- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let ear = null;
  const stopEar = () => { if (ear) { const e = ear; ear = null; e.b.textContent = 'Speak'; e.b.setAttribute('aria-pressed', false); e.r.onresult = e.r.onend = e.r.onerror = null; try { e.r.abort(); } catch { } } };
  function listen(b, got, note) {
    if (ear) { ear.r.stop(); return; } hush(); const r = new SR(); r.lang = /^en/i.test(navigator.language) ? navigator.language : 'en-US'; r.interimResults = true; r.continuous = true; let all = ''; ear = { r, b }; b.textContent = 'Done'; b.setAttribute('aria-pressed', true); note('I am listening. Tap Done when you have finished.');
    r.onresult = e => { all = [...e.results].map(x => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim(); got(all, false); };
    r.onerror = e => { note(e.error === 'not-allowed' ? 'The microphone is not allowed. You can type instead.' : 'I did not hear you. Try again, or type.'); stopEar(); };
    r.onend = () => { stopEar(); note(all ? '' : 'I did not hear you. Try again, or type.'); if (all) got(all, true); }; try { r.start(); } catch { stopEar(); }
  }
  $('mic').hidden = $('micn').hidden = !SR;
  $('mic').onclick = () => { clearTimeout(slow); $('again').textContent = 'Say it again'; listen($('mic'), (t, end) => { $('own').value = t; if (end) understand(t); }, t => state(t || 'Your turn')); };
  $('own').onfocus = () => { if (!A.paused) { hush(); } wait(); }; $('ownf').onsubmit = e => { e.preventDefault(); understand($('own').value); };
  $('again').onclick = () => { if ($('again').textContent === 'Pause') { A.pause(); clearTimeout(slow); $('again').textContent = 'Go on'; state('Paused'); } else if ($('again').textContent === 'Go on') { $('again').textContent = 'Pause'; state('Speaking'); A.play().catch(() => wait()); } else { stopEar(); speak(); } };
  $('vo').onclick = () => { voice = heard = !voice; $('vo').textContent = voice ? 'Voice: on' : 'Voice: off'; $('vo').setAttribute('aria-pressed', voice); speak(); };
  $('end').onclick = () => { rest('Go on with Largus', 'Or tap three times anywhere'); $('go').focus({ preventScroll: true }); };
  $('go').onclick = () => tell(node || 'yes', 'step');
  new ResizeObserver(() => { document.body.style.paddingBottom = $('bar').offsetHeight + 'px'; }).observe($('bar'));

  /* ---- the welcome. Browsers keep a page silent until the first tap, so he asks in writing too ---- */
  const hi = $('hi'), level = () => +(window.LEVELS[now]?.[A.currentTime * 20 | 0] || 0) / 9, live = () => !A.paused && !A.ended;
  const w1 = LargusWave($('hiw'), level, live), w2 = LargusWave($('barw'), level, live), w3 = LargusWave($('askw'), level, live);
  const leave = () => { if (hi.open) hi.close(); };
  $('yes').onclick = () => { on = true; leave(); tell('yes'); };
  $('no').onclick = leave; hi.onclose = () => { w1.stop(); document.body.classList.remove('door'); if (!on) { rest('Talk with Largus', 'I am here whenever you need me'); $('go').focus({ preventScroll: true }); } };
  if (!location.hash) { document.body.classList.add('door'); hi.showModal(); w1.start(); now = 'hello'; A.src = 'voice/hello.mp3'; A.play().catch(() => { }); }

  /* ---- what is your business ---- */
  $('pick').append(...Object.entries(TR).map(([k, t]) => { const b = ce('button', { type: 'button', textContent: t[0] }); b.dataset.k = k; b.onclick = () => { trade = k; scene(); b.scrollIntoView({ inline: 'center', block: 'nearest' }); }; return b; }));
  const scene = () => { $('see').textContent = W['see-' + trade]; for (const b of $('pick').children) b.setAttribute('aria-pressed', b.dataset.k === trade); $('exh').textContent = 'Three examples: ' + TR[trade][0].toLowerCase(); $('kind').value = trade; $('cards').replaceChildren(...window.EX[trade].map(e => { const b = ce('button', { type: 'button', className: 'card' }), p = ce('span', { className: 'pic' }); if (e.img) p.append(ce('img', { src: e.img, alt: '', loading: 'lazy' })); else p.innerHTML = EXART(e); b.append(p, ce('b', { textContent: e.name }), ce('span', { textContent: e.head })); b.onclick = () => view(e); return b; })); };
  $('kind').append(...Object.entries(TR).map(([k, t]) => ce('option', { value: k, textContent: t[0] }))); $('kind').onchange = () => { trade = $('kind').value; chosen = true; scene(); }; scene();
  const bar = () => $('top').classList.toggle('s', scrollY > innerHeight * .72); addEventListener('scroll', bar, { passive: true }); bar();

  /* ---- the way back. An example and the questions open on top of the talk, so his place is kept.
     Back button of the phone, Esc, the button or three taps anywhere: all return to the same point. ---- */
  const vw = $('vw'), ask = $('ask'); let swap = false; history.scrollRestoration = 'manual'; if (history.state?.l) history.replaceState(null, '');
  const over = d => { stopEar(); hush(); wait(); if (!history.state?.l) history.pushState({ l: 1 }, ''); if (!d.open) d.showModal(); };
  const resume = () => { if (node) tell(node, 'back'); else rest('Talk with Largus', 'I am here whenever you need me'); };
  const closed = () => { if (swap) { swap = false; return; } if (history.state?.l) history.back(); resume(); };
  addEventListener('popstate', () => { for (const d of [vw, ask]) if (d.open) d.close(); });
  const comeback = () => { if (hi.open) return; if (vw.open) vw.close(); else if (ask.open) ask.close(); else tell(node || 'yes', node ? 'back' : ''); };
  const triple = doc => { let n = 0, t = 0, x = 0, y = 0; doc.addEventListener('pointerup', e => { if (e.button || e.target.closest?.('input,textarea,select,button,a,summary,label')) { n = 0; return; } n = e.timeStamp - t < 600 && Math.hypot(e.clientX - x, e.clientY - y) < 60 ? n + 1 : 1; t = e.timeStamp; x = e.clientX; y = e.clientY; if (n === 3) { n = 0; doc.getSelection()?.removeAllRanges(); comeback(); } }); };
  triple(document);
  let cur = null;
  function frame(url, name) {
    const f = ce('iframe', { title: name, src: url }); f.onload = () => { const d = f.contentDocument; if (!d) return; triple(d); d.addEventListener('keydown', e => { if (e.key === 'Escape') vw.close(); });
      d.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a) return; const h = a.getAttribute('href'); if (h.startsWith('#')) { e.preventDefault(); d.getElementById(h.slice(1))?.scrollIntoView(); } else if (/^\.\//.test(h)) { e.preventDefault(); vw.close(); } else if (/\.html/.test(h)) { e.preventDefault(); frame(h, a.textContent); } }); };
    $('vwf').replaceChildren(f); $('vwn').textContent = name;
  }
  function view(e) { cur = e; over(vw); $('vwb').textContent = node ? 'Back to Largus' : 'Back'; $('vwx').hidden = !e.id; frame(e.href || 'example.html?e=' + e.id, e.name); }
  $('vwb').onclick = () => vw.close(); $('vwx').onclick = () => { const l = window.EX[trade]; view(l[(l.indexOf(cur) + 1) % l.length]); }; $('vwm').onclick = () => { swap = true; vw.close(); open(true); };
  vw.onclose = () => { $('vwf').replaceChildren(); closed(); };
  $('plan').onclick = () => view({ href: 'plan.html', name: 'The plan behind Morning Tide' });

  /* ---- the questions, one per screen ---- */
  let i = 0, sound = false, lastq = '';
  const list = () => { const s = TR[trade][1]; return ['trade', ...(s ? ['status'] : []), 'name', 'place', ...(s ? ['size'] : []), 'special', 'price', 'rules', 'contact', 'done']; };
  const voiceOf = k => { const s = TR[trade][1]; return { status: 'q-status', name: s ? 'q-name-stay' : 'q-name', place: 'q-city', size: 'q-size', special: 'ask-' + trade, price: s ? 'q-price-stay' : 'q-price', rules: s ? 'q-rules-stay' : 'q-rules', contact: 'q-contact', done: 'done' }[k]; };
  const field = (k, tag, ph, max, more = {}) => { const e = ce(tag, { id: 'v-' + k, placeholder: ph, maxLength: max, value: v[k] || '', ...more }); e.oninput = () => { v[k] = e.value; }; return e; };
  const lab = (k, t) => { const l = ce('label', { textContent: t }); l.htmlFor = 'v-' + k; return l; };
  const opts = (l, f) => ce('div', { className: 'opts' }, ...l.map(([k, t]) => { const b = ce('button', { type: 'button', textContent: t }); b.onclick = () => f(k); return b; }));
  const text = () => { const s = TR[trade][1], r = [['business', TR[trade][0]], ['status', s ? v.status || 'hosting' : ''], ['online now', v.online], ['name', v.name], ['place', v.place], ...(s ? [['kind of place', v.what], ['guests', v.guests], ['bedrooms', v.beds], ['bathrooms', v.baths]] : []), ['special', v.special], ['price', v.price], ['rules', v.rules], ['contact', v.contact]]; return 'Hello Jawad,\n\nplease make a first draft for my business.\n\n' + r.filter(x => x[1]?.trim()).map(([k, x]) => k + ': ' + x.trim().replace(/\s*\n\s*/g, ' ')).join('\n'); };
  const band = () => { $('askb').hidden = !sound; sound && $('ask').open ? w3.start() : w3.stop(); };
  const note = t => { $('hear').textContent = t; };
  /* He shows that he heard the last answer, and that an empty one is fine. */
  const ack = (k, next) => { const x = (v[k] || '').trim(), c = x.length > 40 ? '' : x; if (!k || next === 'done') return ''; if (k === 'trade') return TR[trade][0] + '. Good.'; if (k === 'status') return v.status === 'still looking' ? 'No hurry. We can prepare it already.' : 'Good.'; if (k === 'name') return c ? c + '. Thank you.' : 'No name yet. That can wait.'; if (k === 'place') return c + '. Thank you.'; if (k === 'size') return v.what || v.guests ? 'Thank you.' : 'We can fill that in later.'; return x ? 'Thank you, I have it.' : 'That can wait.'; };
  function draw() {
    const q = list(), k = q[i], s = TR[trade][1], box = $('q'); lastq = k; const t = W[voiceOf(k)]; stopEar(); note(''); box.replaceChildren(ce('p', { id: 'ack', textContent: ack(q[i - 1], k) })); $('n').textContent = k === 'done' ? 'Ready' : i + 1 + ' of ' + (q.length - 1); $('pr').firstChild.style.width = i / (q.length - 1) * 100 + '%'; $('back').hidden = !i; $('nx').hidden = k === 'trade' || k === 'status' || k === 'done'; $('ears').hidden = $('nx').hidden; $('micq').hidden = !SR; $('snd').textContent = sound ? 'Voice: on' : 'Voice: off'; $('snd').setAttribute('aria-pressed', sound); band();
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
  function open(known) { sound = heard || sound; heard = false; const l = list(), k = l.indexOf(lastq); i = k > 0 ? k : known ? 1 : 0; over(ask); $('x').textContent = node ? 'Back to Largus' : 'Close'; draw(); }
  $('pick').addEventListener('click', () => { chosen = true; }); for (const b of document.querySelectorAll('[data-mine]')) b.onclick = () => open(chosen);
  $('f').onsubmit = e => { e.preventDefault(); if (list()[i] === 'place' && !v.place?.trim()) { $('bad').hidden = false; $('v-place').focus(); return; } if (i < list().length - 1) { i++; draw(); } }; $('back').onclick = () => { i--; draw(); };
  $('micq').onclick = () => { const e = $('q').querySelector('input,textarea'), had = e.value.trim(); listen($('micq'), t => { e.value = (had ? had + ' ' : '') + t; e.oninput(); }, note); }; $('snd').onclick = () => { sound = !sound; $('snd').textContent = sound ? 'Voice: on' : 'Voice: off'; $('snd').setAttribute('aria-pressed', sound); const k = voiceOf(list()[i]); sound && k ? say(k) : hush(); band(); }; $('x').onclick = () => $('ask').close(); ask.onclose = () => { stopEar(); w3.stop(); hush(); closed(); }; addEventListener('pagehide', () => { stopEar(); hush(); });
}
