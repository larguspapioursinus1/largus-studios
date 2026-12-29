/* Largus International. No libraries, no cookies, nothing stored. */
{
  const $ = i => document.getElementById(i), W = window.WORDS, ce = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  const TR = { house: ['Houses and villas', 1, 'The view from the pool, my cook, hardly anyone on the beach before nine'], guest: ['Guesthouses', 1, 'Breakfast on the veranda, ten minutes from the beach, I pick people up'], cars: ['Car rental', 0, 'Three small cars and a seven-seater, I bring them to the airport'], food: ['Restaurants and cafés', 0, 'Jerk chicken from the drum, my mother’s soup on Saturday, open late'], shop: ['Shops', 0, 'Handmade leather bags, repaired for free'], hair: ['Barbers and salons', 0, 'Fades, beards and curls, by appointment'], tours: ['Tours', 0, 'A river walk with lunch, groups of six at most'], funeral: ['Funeral homes', 0, 'We come day or night, and explain every cost first'], other: ['Something else', 0, 'I repair phones while you wait'] };
  /* someone who introduced this visitor, from a link like ?from=AF-ABC234; it only goes along in the visitor's own email */
  const FROM = (new URLSearchParams(location.search).get('from') || '').match(/^AF-[2-9A-HJ-NP-Z]{6}$/)?.[0] || '';
  let trade = 'house', chosen = false;

  /* ---- his voice: one player for the talk and the questions ---- */
  const A = new Audio(); A.preload = 'none'; let after = null, token = 0, now = '';
  const say = (k, done) => { const me = ++token; after = () => { if (me === token) done?.(); }; now = k; A.src = 'voice/' + k + '.mp3'; return A.play().catch(e => { if (me === token && e.name !== 'AbortError') { after = null; if (on) wait('The sound did not start. You can read along.'), Q.rec('error', 'his voice did not start'); } }); };
  const hush = () => { token++; after = null; A.pause(); }; A.onended = () => after?.();

  /* ---- the talk. He says one thing, asks, and waits as long as it takes. He never goes on by himself. ---- */
  let on = false, node = '', heard = false, voice = true, slow = 0; const seen = new Set(), v = {}, trail = [];
  const PLACE = { example: 'example', price: 'price', how: 'how' };
  const QA = [['a-barter', 'Swap, no money?', /barter|swap|trade with|no money|without money|exchange/], ['a-community', 'Community?', /communit|sign ?up|join|member/], ['a-free', 'Is it really free?', /\bfree\b|gratis|pay (now|first|up)|deposit|registered/], ['a-like', 'If I do not like it?', /(not|n't|don.t) like|change it|unhappy|refuse|say no/], ['a-photos', 'Do I need photos?', /photo|picture|image/], ['a-airbnb', 'And Airbnb?', /airbnb|booking\.com|vrbo|platform/], ['a-more', 'More customers?', /more (customer|guest|booking|client|sale)|promise|guarantee|google/], ['a-person', 'Are you real?', /real person|human|robot|computer|\bai\b|who are you|jawad/], ['a-data', 'My details?', /detail|data|privacy|store|cookie|safe/]];
  const TOP = { example: ['Examples', /example|sample|show me|look like/], price: ['The price', /cost|price|much|dollar|expensive|month/], how: ['How it works', /how (does|do|long|will)|work|step|begin|start/] };
  const KIND = [['guest', /guest ?house|hostel|\bb ?(and|&) ?b\b|hotel|lodge/], ['house', /house|villa|apartment|airbnb|cabin|condo|home to rent/], ['cars', /\bcars?\b|vehicle|rental/], ['food', /restaurant|caf|food|\bbar\b|bakery|kitchen|cook/], ['hair', /barber|salon|hair|nail|beauty/], ['tours', /tour|guide|trip|excursion/], ['funeral', /funeral|morgue|mortuary/], ['shop', /shop|store|sell|boutique/]];
  const stay = () => TR[trade][1];
  const more = () => [...Object.keys(TOP).filter(k => k !== node).map(k => [(seen.has(k) ? '✓ ' : '') + TOP[k][0], () => tell(k), k === next() ? 'sug' : 0]), ['A question', () => tell('ask')], ['Make mine, free', () => open(true), 1], ...(trail.length ? [['One step back', () => { const k = trail.pop(); Q.rec('step', 'went one step back'); tell(k, 'step'); }]] : [])];
  const online = (k, t) => { v.online = t; tell(k); };
  function replies(k) {
    if (k === 'yes') return Object.entries(TR).map(([a, t]) => [t[0], () => choose(a)]);
    if (k.startsWith('see-')) return [['I have a website', () => online('r-site', 'a website')], ['Social media only', () => online('r-social', 'social media')], ['Nothing yet', () => online('r-none', 'nothing yet')]];
    if (k === 'ask') return [...QA.filter(q => q[0] !== 'a-airbnb' || stay()).map(q => [q[1], () => tell(q[0])]), ['No questions', () => tell('start')]];
    const m = more(); if (k === 'example') m.unshift(...window.EX[trade].map(e => [e.name, () => view(e), 1])); if (k === 'a-barter') m.unshift(['Open LargusBarterBot', () => view(BB), 1]); if (k === 'a-community') m.unshift(['Open Community', () => view({ href: 'community.html', name: 'Community' }), 1]); if (k === 'a-unknown') m.unshift(['Email my question', 'mailto:larguspapioursinus1@gmail.com?subject=A%20question&body=' + encodeURIComponent(asked), 1]); return m;
  }
  let asked = '';
  const chip = ([t, f, strong]) => { const c = strong === 'sug' ? 'sug' : strong ? 'main' : ''; if (typeof f === 'string') return ce('a', { textContent: t, href: f, className: c, }); const b = ce('button', { type: 'button', textContent: t, className: c }); b.onclick = f; return b; };
  /* names in his words are links: a tap opens the page where the thing itself is */
  const BB = { href: 'barter.html', name: 'LargusBarterBot' }, LINKS = [[/LargusBarterBot|Largus Barter/, () => view(BB)], [/Community page/, () => view({ href: 'community.html', name: 'Community' })], [/Morning Tide/, () => view(window.EX.house[0])]];
  const speech = t => { for (const [r, f] of LINKS) { const m = t.match(r); if (m) { const b = ce('button', { type: 'button', className: 'hl', textContent: m[0] }); b.onclick = f; return [t.slice(0, m.index), b, t.slice(m.index + m[0].length)]; } } return [t]; };
  const state = t => { $('st').textContent = t; };
  function wait(t) { clearTimeout(slow); $('again').textContent = 'Say it again'; $('again').hidden = !voice; state(t || 'Your turn'); slow = setTimeout(() => { state('Take your time. I am here.'); if (on && !stack.length) Q.rec('slow', 'waited 30 seconds'); }, 30000); }
  function speak(k = node) { clearTimeout(slow); if (!voice) { hush(); wait(); return; } $('again').hidden = false; $('again').textContent = 'Pause'; state('Speaking'); say(k, () => wait()); }
  function tell(k, how) {
    window.PROBATOR?.close(); stopEar(); if (!how && node && node !== k) trail.push(node); on = true; node = k; seen.add(k); if (how !== 'back') Q.rec('talk', 'Largus said: ' + W[k].slice(0, 44) + '…'); heard = voice; document.body.classList.add('tour'); $('idle').hidden = true; $('talk').hidden = false; $('barw').hidden = false; w2.start();
    $('cap').replaceChildren(...speech(k === 'example' ? 'Here are three examples for a business like yours. We made them up. Open one. “Back to Largus” brings you back, and three taps show you the map.' : W[k])); $('rep').replaceChildren(...replies(k).map(chip)); $('talk').scrollTop = 0; $('own').value = ''; $('own').placeholder = k === 'yes' ? 'Or tell me in your own words' : 'Or ask me anything';
    if (PLACE[k]) $(PLACE[k]).scrollIntoView(); else if (k === 'yes' || k.startsWith('see-')) scrollTo({ top: 0 });
    if (how === 'back') { speak('back'); if (!voice) state('Welcome back'); } else speak();
  }
  function rest(lab, cap) { stopEar(); clearTimeout(slow); hush(); on = false; document.body.classList.remove('tour'); $('talk').hidden = true; $('idle').hidden = false; w2.stop(); $('barw').hidden = true; $('lab').textContent = lab; $('cap0').textContent = cap; }
  const choose = a => { trade = a; chosen = true; scene(); tell('see-' + a); };
  /* His answers are recorded, so he matches words. What he does not know, he says. */
  function understand(t) {
    asked = t.trim(); const s = asked.toLowerCase(); if (!s) return; const w = window.PROBATOR?.want(s); if (w) { $('own').value = ''; state(w); return; }
    if (/^(go |one step |step )?back$|return/.test(s) && trail.length) return tell(trail.pop(), 'step');
    const one = window.EX[trade].find(e => s.includes(e.name.toLowerCase().replace(/^the /, ''))); if (one) return view(one);
    if (node === 'yes') { const k = KIND.find(x => x[1].test(s)); if (k) return choose(k[0]); }
    if (node.startsWith('see-')) { if (/nothing|none|^no\b|not yet/.test(s)) return online('r-none', 'nothing yet'); if (/instagram|facebook|social|tiktok|whatsapp/.test(s)) return online('r-social', 'social media'); if (/^yes|website|site/.test(s)) return online('r-site', 'a website'); }
    const q = QA.find(x => x[2].test(s)); if (q) return tell(q[0]); const p = Object.keys(TOP).find(k => TOP[k][1].test(s)); if (p) return tell(p);
    if (/make mine|ready|^yes/.test(s)) return open(true); if (/^no\b|bye|thank/.test(s)) return tell('start');
    if (node === 'yes') return choose('other'); Q.rec('unknown', asked.slice(0, 120)); tell('a-unknown');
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
  $('end').onclick = () => { rest('Go on with Largus', 'Tap three times for the map'); $('go').focus({ preventScroll: true }); };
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
  const scene = () => { $('see').textContent = W['see-' + trade]; for (const b of $('pick').children) b.setAttribute('aria-pressed', b.dataset.k === trade); $('exh').textContent = 'Three examples: ' + TR[trade][0].toLowerCase(); $('kind').value = trade; $('cards').replaceChildren(...window.EX[trade].map(e => { const b = ce('button', { type: 'button', className: 'card' }), p = ce('span', { className: 'pic' }); if (e.img) p.append(ce('img', { src: e.img, alt: '', loading: 'lazy', style: 'object-position:' + (e.pos || '50% 50%') })); else p.innerHTML = EXART(e); b.append(p, ce('b', { textContent: e.name }), ce('span', { textContent: e.head })); b.onclick = () => view(e); return b; })); };
  $('signs').append(...Object.entries(TR).map(([k, t]) => { const b = ce('button', { type: 'button', textContent: t[0] }); b.onclick = () => { trade = k; chosen = true; scene(); $('example').scrollIntoView(); }; return b; }));
  $('kind').append(...Object.entries(TR).map(([k, t]) => ce('option', { value: k, textContent: t[0] }))); $('kind').onchange = () => { trade = $('kind').value; chosen = true; scene(); }; scene();
  const bar = () => $('top').classList.toggle('s', scrollY > innerHeight * .72); addEventListener('scroll', bar, { passive: true }); bar();

  /* ---- the way back. An example, the questions and the map open on top of the talk, so his place is kept.
     The phone's back button, Esc and the buttons all go one layer back. Three taps open the map. ---- */
  const vw = $('vw'), ask = $('ask'), map = $('map'), spot = $('spot'), qa = $('qa'), stack = [], quiet = new Set(); let pending = null; history.scrollRestoration = 'manual'; if (history.state?.l) history.replaceState(null, '');
  const over = d => { window.PROBATOR?.close(); stopEar(); hush(); wait(); if (d.open) return; stack.push(d); history.pushState({ l: stack.length }, ''); d.showModal(); };
  const layer = (d, after) => { d.onclose = () => { if (quiet.delete(d)) return; if (stack.at(-1) === d) { stack.pop(); history.back(); } after(); }; };
  addEventListener('popstate', () => { if (pending) { const f = pending; pending = null; f(); return; } while (stack.length > (history.state?.l || 0)) stack.pop().close(); });
  /* close everything, then do the next thing */
  const clear = f => { const n = stack.length; if (hi.open) { on = true; leave(); } if (!n) { f(); return; } for (const d of stack.splice(0).reverse()) { quiet.add(d); d.close(); } $('vwf').replaceChildren(); w3.stop(); hush(); pending = f; history.go(-n); };
  const resume = () => { if (node) tell(node, 'back'); else rest('Talk with Largus', 'I am here whenever you need me'); };

  /* ---- three taps: he numbers them where they land, then opens the map ---- */
  const ring = (x, y, n) => { const r = ce('div', { className: 'ring' }, ce('b', { textContent: n })); if (n === 2) r.append(ce('span', { textContent: 'Once more for the map' })); r.style.left = Math.max(104, Math.min(innerWidth - 104, x)) + 'px'; r.style.top = y + 'px'; (stack.at(-1) || (hi.open ? hi : document.body)).append(r); setTimeout(() => r.remove(), 1300); };
  const triple = doc => { let tp = 0, n = 0, t = 0, x = 0, y = 0; doc.addEventListener('pointerup', e => { if (map.open || spot.open || qa.open || e.button || e.target.closest?.('input,textarea,select,button,a,summary,label')) { n = 0; return; } n = e.timeStamp - t < 800 && Math.hypot(e.clientX - x, e.clientY - y) < 70 ? n + 1 : 1; t = e.timeStamp; x = e.clientX; y = e.clientY; if (n > 1) ring(x, y, n); else { clearTimeout(tp); const q = e.target; tp = setTimeout(() => { Q.tap(q); window.PROBATOR?.tap(q, e.clientX, e.clientY); }, 900); } if (n > 1) clearTimeout(tp); if (n === 3) { n = 0; doc.getSelection()?.removeAllRanges(); Q.rec('lost', 'tapped three times'); setTimeout(openMap, 260); } }); };

  /* ---- the map: every checkpoint, where you are, what is done, what he suggests ---- */
  const POINTS = [['yes', 'Your business', 'Tell Largus what you do'], ['example', 'Examples', 'Three websites like yours'], ['price', 'The price', 'From $20 a month, first draft free'], ['how', 'How it works', 'Four steps to going online'], ['ask', 'Questions', 'Photos, Airbnb, your details'], ['mine', 'Make mine', 'Seven short questions, then your draft']];
  const here = () => { const d = stack.find(x => x === vw || x === ask); if (d === vw && cur?.id) return 'example'; if (d === ask) return 'mine'; if (!node) return ''; if (node.startsWith('see-') || node.startsWith('r-')) return 'yes'; if (node.startsWith('a-')) return 'ask'; return node; };
  const next = () => { const h = here(), l = POINTS.map(p => p[0]).filter(k => k !== 'ask'), a = l.indexOf(h); return l.slice(a + 1).find(k => !seen.has(k)) || l.find(k => !seen.has(k) && k !== h) || 'mine'; };
  const spotName = () => { const d = stack.find(x => x === vw || x === ask); if (d === vw) return $('vwn').textContent; if (d === ask) return 'question ' + (i + 1) + ', “' + lastq + '”'; const p = POINTS.find(x => x[0] === here()); return p ? p[1] : 'the front page'; };
  function openMap() {
    const h = here(), s = next(); if (h) seen.add(h); $('mapw').textContent = 'You are at: ' + spotName();
    $('points').replaceChildren(...POINTS.map(([k, t, d], n) => { const c = k === h ? 'here' : k === s ? 'sug' : seen.has(k) ? 'done' : '', b = ce('button', { type: 'button', className: c }, ce('i', { textContent: c === 'done' ? '✓' : n + 1 }), ce('span', {}, ce('b', { textContent: t }), ce('small', { textContent: d }))); if (c) b.append(ce('em', { textContent: { here: 'You are here', sug: 'I suggest this', done: 'Seen' }[c] })); b.onclick = () => { Q.rec('map', 'went to ' + t); if (k === h) { map.close(); return; } clear(() => k === 'mine' ? open(chosen) : tell(k)); }; return ce('li', {}, b); }));
    $('mapgo').textContent = h ? 'Go on where I was' : 'Close the map'; over(map); if (voice) say('map');
  }
  layer(map, () => { hush(); if (!stack.length && node && on) { state('Your turn'); } });
  $('mapgo').onclick = () => map.close(); for (const b of document.querySelectorAll('[data-map]')) b.onclick = () => { Q.rec('map', 'opened with the button'); openMap(); };

  /* ---- markers on the page itself, one at a time ---- */
  const MARKS = [['pick', 'Choose your business here. The story and the examples follow your choice.'], ['cards', 'Three examples. Tap one to open it. On a phone, swipe sideways for more.'], ['price', 'This is what it costs. The first draft is free.'], ['go', 'This starts Largus. He asks, and waits for you.'], ['bm', 'Ready? This starts your free draft.']]; let mk = 0;
  function mark() {
    const [id, t] = MARKS[mk], e = id === 'price' ? $('price').querySelector('.big') : $(id); if (id === 'go' || id === 'bm') { } else if (id === 'pick') scrollTo({ top: 0, behavior: 'instant' }); else e.scrollIntoView({ block: 'start', behavior: 'instant' });
    if (id === 'price' || id === 'cards') scrollBy({ top: -30, behavior: 'instant' });
    const r = e.getBoundingClientRect(), b = $('hole'), top = Math.max(6, r.top - 8), bot = Math.min(innerHeight - 6, r.bottom + 8, top + innerHeight * .55), l = Math.max(6, r.left - 8), rt = Math.min(innerWidth - 6, r.right + 8); Object.assign(b.style, { top: top + 'px', left: l + 'px', width: rt - l + 'px', height: bot - top + 'px' }); $('dot').textContent = mk + 1;
    $('mt').textContent = t; $('mn').textContent = mk + 1 + ' of ' + MARKS.length; $('mx').textContent = mk === MARKS.length - 1 ? 'Done' : 'Next'; const c = $('mc'); c.style.top = c.style.bottom = 'auto'; if (top > innerHeight / 2) c.style.bottom = innerHeight - top + 26 + 'px'; else c.style.top = Math.min(bot + 18, innerHeight - c.offsetHeight - 12) + 'px';
  }
  $('mapmark').onclick = () => clear(() => { rest(node ? 'Go on with Largus' : 'Talk with Largus', 'Tap three times for the map'); mk = 0; Q.rec('map', 'asked for the markers'); setTimeout(() => { over(spot); mark(); $('mx').focus({ preventScroll: true }); }, 60); });
  $('mx').onclick = () => { mk++; if (mk < MARKS.length) mark(); else spot.close(); }; $('ms').onclick = () => spot.close(); layer(spot, () => { }); addEventListener('resize', () => { if (spot.open) mark(); });

  /* ---- Largus Probator, the quality bot. He notes where people get stuck, only in this open page.
     Nothing leaves the page unless the visitor reads the report and sends it. ---- */
  const Q = (() => {
    const log = [], t0 = Date.now(), watch = /[?&]qa\b/.test(location.search), at = () => hi.open ? 'the door' : spotName();
    const rec = (k, d, p) => { if (k !== 'help') window.PROBATOR?.on(k, d); log.push({ s: Math.round((Date.now() - t0) / 1000), k, d, at: p || at() }); if (log.length > 300) log.shift(); if (watch) { $('qab').hidden = false; $('qab').textContent = 'Probator: ' + log.length; } };
    const what = e => { const n = e.closest?.('svg,img') ? 'a picture' : (e.children.length > 2 ? '' : e.textContent || '').trim().slice(0, 32); return n ? (n === 'a picture' ? n : '“' + n + '”') : 'an empty spot'; };
    const count = k => Object.entries(log.filter(x => x.k === k).reduce((o, x) => { const q = k === 'dead' ? x.d + ' at ' + x.at : x.at; o[q] = (o[q] || 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1]);
    const times = n => n === 1 ? 'once' : n + ' times';
    const finds = () => { const f = []; for (const [p, n] of count('lost')) f.push(`Lost at ${p}, ${times(n)}. This place needs clearer directions.`); for (const [p, n] of count('dead')) if (n > 1) f.push(`Tapped ${times(n)} on ${p}, and nothing happened. It looks like a button, or should be one.`); for (const x of log) if (x.k === 'unknown') f.push(`Largus had no answer to: “${x.d}”. Record one.`); for (const [p, n] of count('quit')) f.push(`Left the questions at ${p}, ${times(n)}. Perhaps that question is too hard.`); for (const [p, n] of count('slow')) f.push(`Waited more than 30 seconds at ${p}, ${times(n)}. The choice may be unclear.`); for (const x of log) if (x.k === 'error') f.push(`Something broke at ${x.at}: ${x.d}`); return f; };
    const report = () => { const f = finds(), u = $('qt').value.trim(), c = [...$('qc').querySelectorAll('[aria-pressed=true]')].map(b => b.textContent); return ['Largus Probator, quality report', new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC, screen ' + innerWidth + ' x ' + innerHeight + ', ' + (navigator.userAgent.match(/(Android [\d.]+|iPhone|iPad|Windows|Mac OS X|Linux|CrOS)/) || ['other'])[0], '', ...(c.length ? ['Unclear: ' + c.join(', ')] : []), ...(u ? ['In my words: ' + u] : []), '', 'WHAT HE FOUND', ...(f.length ? f.map((x, n) => n + 1 + '. ' + x) : ['Nothing went wrong so far.']), '', 'STEP BY STEP', ...log.slice(-70).map(x => Math.floor(x.s / 60) + ':' + String(x.s % 60).padStart(2, '0') + '  ' + x.at + ': ' + (x.k === 'dead' ? 'tapped on ' + x.d + ', nothing there' : x.k === 'unknown' ? 'asked “' + x.d + '”' : x.d))].join('\n'); };
    addEventListener('error', e => rec('error', e.message)); addEventListener('unhandledrejection', e => rec('error', String(e.reason?.message || e.reason)));
    const parts = () => ({ kind: 'Quality', found: [...$('qc').querySelectorAll('[aria-pressed=true]')].map(b => 'Unclear: ' + b.textContent).concat(finds()).join('\n').slice(0, 1900), asked: log.filter(x => x.k === 'unknown').map(x => x.d).join('\n').slice(0, 950), words: $('qt').value.trim(), steps: report().split('STEP BY STEP\n')[1].slice(-2900) });
    return { parts, rec, tap: e => rec('dead', what(e)), report, watch, start: () => rec('visit', 'opened the website') };
  })();
  const fill = () => { const r = Q.report(); $('qr').textContent = r; $('qs').href = 'mailto:larguspapioursinus1@gmail.com?subject=' + encodeURIComponent('Quality report for Largus Probator') + '&body=' + encodeURIComponent(r.slice(0, 5000)); };
  $('qc').append(...['I did not know where to go', 'A word or sentence', 'A button did nothing', 'His voice', 'Too much at once'].map(t => { const b = ce('button', { type: 'button', textContent: t }); b.setAttribute('aria-pressed', false); b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); fill(); }; return b; }));
  if (window.LARGUS_BACKEND) { const w = ce('p', { hidden: true }), b = LargusButton(ce('button', { type: 'button', className: 'btn w', id: 'qn', textContent: 'Send to Largus' }), (t, ok) => { w.hidden = false; w.textContent = ok ? t.split('.')[0] + '. Thank you, this helps.' : t; }, () => { const p = Q.parts(); return p.found || p.asked || p.words ? p : 'Choose what was unclear, or write it down first.'; }); w.setAttribute('role', 'status'); w.id = 'qw'; $('qs').classList.replace('w', 'o'); $('qs').before(b); $('qs').parentNode.after(w); }
  $('qt').oninput = fill; $('qy').onclick = async () => { try { await navigator.clipboard.writeText(Q.report()); $('qy').textContent = 'Copied'; } catch { $('qy').textContent = 'Select the text by hand'; } setTimeout(() => { $('qy').textContent = 'Copy'; }, 2500); };
  const openQa = () => { if (qa.open) return; fill(); over(qa); }; $('mapqa').onclick = $('qab').onclick = openQa; $('qx').onclick = () => qa.close(); layer(qa, () => { if ([...$('qc').children].some(b => b.textContent === 'Too much at once' && b.getAttribute('aria-pressed') === 'true')) setTimeout(() => window.PROBATOR?.on('toomuch'), 200); });
  /* what Probator 2 may use to help. Without ?probator= he is not there. */
  window.PROBATOR?.start({ rate: r => { if (r) A.defaultPlaybackRate = A.playbackRate = r; return A.playbackRate; }, voice: x => { if (typeof x === 'boolean' && x !== voice) $('vo').click(); return voice; }, rec: d => Q.rec('help', d), at: () => spotName(), top: () => stack.at(-1) || (hi.open ? hi : document.body), map: openMap, busy: () => hi.open || map.open || spot.open || qa.open || !!ear || live(), guided: () => on || stack.length > 0, ask: () => clear(() => tell('ask')), mail: () => { location.href = 'mailto:larguspapioursinus1@gmail.com?subject=A%20question&body=' + encodeURIComponent(asked); },
    question: () => { if (stack.at(-1) !== ask) return null; const e = $('q').querySelector('input,textarea'); return { k: list()[i], field: e, full: !!e?.value.trim(), next: () => $('nx').click(), box: $('q') }; },
    talk: () => { if (!on || stack.length || !node) return null; const k = node === 'yes' ? '' : next(), name = k === 'mine' ? 'Make mine, free' : k ? TOP[k]?.[0] : ''; return name ? { at: node, name, box: $('rep'), go: () => k === 'mine' ? open(true) : tell(k), chip: () => [...$('rep').children].find(b => b.textContent.replace('✓ ', '') === name) } : null; } });
  triple(document); Q.start(); if (Q.watch) $('qab').hidden = false;
  let cur = null;
  function frame(url, name) {
    const f = ce('iframe', { title: name, src: url.split('#')[0] }); f.onload = () => { const d = f.contentDocument; if (!d) return; triple(d); if (url.includes('#')) d.getElementById(url.split('#')[1])?.scrollIntoView({ behavior: 'instant' }); d.addEventListener('keydown', e => { if (e.key === 'Escape') { if (map.open) map.close(); else vw.close(); } });
      d.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a) return; const h = a.getAttribute('href'); if (h.startsWith('#')) { e.preventDefault(); d.getElementById(h.slice(1))?.scrollIntoView(); } else if (/^\.\//.test(h)) { e.preventDefault(); vw.close(); } else if (/\.html/.test(h)) { e.preventDefault(); frame(h, a.textContent); } }); };
    $('vwf').replaceChildren(f); $('vwn').textContent = name;
  }
  function view(e) { cur = e; if (e.id) seen.add('example'); over(vw); $('vwb').textContent = node ? 'Back to Largus' : 'Back'; $('vwx').hidden = !e.id; frame(e.href || 'example.html?e=' + e.id, e.name); Q.rec('view', 'opened ' + e.name); }
  $('vwb').onclick = () => vw.close(); $('vwx').onclick = () => { const l = window.EX[trade]; view(l[(l.indexOf(cur) + 1) % l.length]); }; $('vwm').onclick = () => clear(() => open(true));
  layer(vw, () => { $('vwf').replaceChildren(); resume(); });
  for (const a of document.querySelectorAll('footer a[href^=com], footer a[href^=proof], footer a[href^="barter.html"], #barterbot a')) a.onclick = e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); view({ href: a.getAttribute('href'), name: a.closest('#barterbot') || a.getAttribute('href').startsWith('barter') ? 'LargusBarterBot' : a.textContent }); };
  $('ftalk').onclick = () => tell(node || 'yes', 'step'); $('fq').onclick = () => tell('ask'); $('fqa').onclick = openQa;
  $('plan').onclick = () => view({ href: 'plan.html', name: 'The plan behind Morning Tide' });

  /* ---- the questions, one per screen ---- */
  let i = 0, sound = false, lastq = '', fix = false;
  const list = () => { const s = TR[trade][1]; return ['trade', ...(s ? ['status'] : []), 'name', 'place', ...(s ? ['size'] : []), 'special', 'price', 'rules', 'contact', 'done']; };
  const voiceOf = k => { const s = TR[trade][1]; return { status: 'q-status', name: s ? 'q-name-stay' : 'q-name', place: 'q-city', size: 'q-size', special: 'ask-' + trade, price: s ? 'q-price-stay' : 'q-price', rules: s ? 'q-rules-stay' : 'q-rules', contact: 'q-contact', done: 'done' }[k]; };
  const field = (k, tag, ph, max, more = {}) => { const e = ce(tag, { id: 'v-' + k, placeholder: ph, maxLength: max, value: v[k] || '', ...more }); e.oninput = () => { v[k] = e.value; }; return e; };
  const lab = (k, t) => { const l = ce('label', { textContent: t }); l.htmlFor = 'v-' + k; return l; };
  const opts = (l, f) => ce('div', { className: 'opts' }, ...l.map(([k, t]) => { const b = ce('button', { type: 'button', textContent: t }); b.onclick = () => f(k); return b; }));
  /* Largus puts the answers in order before he shows or sends them. The facts stay exactly what the person wrote. */
  const T = globalThis.TIDY, many = x => T.list(x || ''), tidy = () => { for (const k of ['name']) if (v[k]) v[k] = T.words(v[k]); if (v.place) v.place = T.place(v.place); for (const k of ['what', 'price']) if (v[k]) v[k] = T.line(v[k]); };
  const order = go => { const s = TR[trade][1], l = [['trade', 'Business', [TR[trade][0]]], ...(s ? [['status', 'Now', [v.status || 'hosting']]] : []), ['name', 'Name', [v.name]], ['place', 'Place', [v.place]], ...(s ? [['size', 'Space', [v.what, [v.guests && v.guests + ' guests', v.beds && v.beds + ' bedrooms', v.baths && v.baths + ' bathrooms'].filter(Boolean).join(', ')]]] : []), ['special', 'What makes it yours', many(v.special)], ['price', 'Prices', many(v.price)], ['rules', 'Good to know', many(v.rules)], ['contact', 'Contact', [v.contact]]]; const d = ce('dl', { className: 'ord' }); for (const [k, t, a] of l) { const x = a.filter(y => y?.trim()), b = ce('button', { type: 'button', textContent: x.length ? 'Change' : 'Add' }); b.setAttribute('aria-label', (x.length ? 'Change: ' : 'Add: ') + t); b.onclick = () => go(k); d.append(ce('div', {}, ce('dt', { textContent: t }), ce('dd', {}, x.length > 1 ? ce('ul', {}, ...x.map(y => ce('li', { textContent: T.line(y) }))) : ce('span', { textContent: x[0] ? (k === 'contact' ? x[0] : T.line(x[0])) : 'Not given yet' })), b)); } return d; };
  const text = () => { tidy(); const s = TR[trade][1], r = [['business', TR[trade][0]], ['status', s ? v.status || 'hosting' : ''], ['online now', v.online], ['name', v.name], ['place', v.place], ...(s ? [['kind of place', v.what], ['guests', v.guests], ['bedrooms', v.beds], ['bathrooms', v.baths]] : []), ['special', many(v.special).join('; ')], ['price', many(v.price).join('; ')], ['rules', many(v.rules).join('; ')], ['contact', v.contact], ['introduced by', FROM]]; return 'Hello Jawad,\n\nplease make a first draft for my business.\n\n' + r.filter(x => x[1]?.trim()).map(([k, x]) => k + ': ' + x.trim().replace(/\s*\n\s*/g, ' ')).join('\n'); };
  const band = () => { $('askb').hidden = !sound; sound && $('ask').open ? w3.start() : w3.stop(); };
  const note = t => { $('hear').textContent = t; };
  /* He shows that he heard the last answer, and that an empty one is fine. */
  const ack = (k, next) => { const x = (v[k] || '').trim(), c = x.length > 40 ? '' : x; if (!k || next === 'done') return ''; if (k === 'trade') return TR[trade][0] + '. Good.'; if (k === 'status') return v.status === 'still looking' ? 'No hurry. We can prepare it already.' : 'Good.'; if (k === 'name') return c ? c + '. Thank you.' : 'No name yet. That can wait.'; if (k === 'place') return c + '. Thank you.'; if (k === 'size') return v.what || v.guests ? 'Thank you.' : 'We can fill that in later.'; return x ? 'Thank you, I have it.' : 'That can wait.'; };
  function draw() {
    window.PROBATOR?.close(); const q = list(), k = q[i], s = TR[trade][1], box = $('q'); lastq = k; const t = W[voiceOf(k)]; stopEar(); note(''); box.replaceChildren(ce('p', { id: 'ack', textContent: ack(q[i - 1], k) })); $('n').textContent = k === 'done' ? 'Ready' : i + 1 + ' of ' + (q.length - 1); $('pr').firstChild.style.width = i / (q.length - 1) * 100 + '%'; $('back').hidden = !i; $('nx').hidden = k === 'trade' || k === 'status' || k === 'done'; $('ears').hidden = $('nx').hidden; $('micq').hidden = !SR; $('snd').textContent = sound ? 'Voice: on' : 'Voice: off'; $('snd').setAttribute('aria-pressed', sound); band();
    if (k === 'trade') box.append(ce('h2', { textContent: 'What is your business?' }), opts(Object.entries(TR).map(([a, b]) => [a, b[0]]), a => { trade = a; scene(); i = fix ? list().length - 1 : i + 1; fix = false; draw(); }));
    if (k === 'status') box.append(ce('h2', { textContent: t }), opts([['hosting', 'I rent out already'], ['not hosting yet', 'I have a place, not renting yet'], ['still looking', 'I am still looking for a place']], a => { v.status = a; i = fix ? list().length - 1 : i + 1; fix = false; draw(); }));
    if (k === 'name') box.append(lab(k, t), field(k, 'input', s ? 'Morning Tide' : 'The name on the door', 80));
    if (k === 'place') box.append(lab(k, t), field(k, 'input', 'Ocho Rios, Jamaica', 80), ce('p', { id: 'bad', hidden: true, textContent: 'Largus needs this one, for the rules and the setting.' }));
    if (k === 'size') box.append(lab('what', t), field('what', 'input', 'A whole house with a pool', 80), ce('div', { className: 'tri' }, ...[['guests', 'Guests', '8'], ['beds', 'Bedrooms', '4'], ['baths', 'Bathrooms', '3']].map(([a, b, c]) => ce('div', {}, lab(a, b), field(a, 'input', c, 4, { inputMode: 'decimal' })))));
    if (k === 'special') box.append(lab(k, t), field(k, 'textarea', TR[trade][2], 1500, { rows: 5 }));
    if (k === 'price') box.append(lab(k, t), field(k, 'input', s ? 'US$185 a night, cleaning US$60' : 'From US$45 a day', 200));
    if (k === 'rules') box.append(lab(k, t), field(k, 'textarea', s ? 'No smoking, one dog is fine, five steps to the door' : 'Tuesday to Saturday, nine to six, card and cash', 1000, { rows: 4 }));
    if (k === 'contact') box.append(lab(k, t), field(k, 'input', 'Email address or WhatsApp number', 120), ce('p', { id: 'odd', hidden: true, role: 'alert', style: 'color:#b42318;font-weight:600;margin-top:10px' }));
    if (k === 'done') { const x = text(), a = ce('a', { className: 'btn', textContent: 'Send by email', href: 'mailto:larguspapioursinus1@gmail.com?subject=' + encodeURIComponent('A draft for ' + (v.name || v.place)) + '&body=' + encodeURIComponent(x) }), c = ce('button', { type: 'button', className: 'btn o', textContent: 'Copy' }); c.onclick = async () => { try { await navigator.clipboard.writeText(x); c.textContent = 'Copied'; } catch { c.textContent = 'Select the text by hand'; } }; const m = ce('p', { id: 'mail', textContent: x }), d = ce('div', { className: 'two' }, a, c), wen = ce('p', { hidden: true }); wen.setAttribute('role', 'status'); wen.style.cssText = 'font-weight:600;margin-bottom:14px'; d.style.margin = '0 0 16px'; if (window.LARGUS_BACKEND) { a.classList.add('o'); d.prepend(LargusButton(ce('button', { type: 'button', className: 'btn', textContent: 'Send to Largus' }), (t, ok) => { wen.hidden = false; wen.textContent = t; wen.style.color = ok ? '#0f7a3d' : '#b42318'; }, () => LARGUS_REACH((v.contact || '').trim()) ? { kind: 'Customer', name: (v.name || TR[trade][0]).trim(), town: (v.place || '').trim(), reach: v.contact.trim(), details: x, from: FROM } : 'Go back and fill in your email or phone number, or send it by email.')); } box.append(ce('h2', { textContent: 'Your answers are ready' }), ce('p', { textContent: 'I put them in order. Look if I understood you well.', style: 'margin-bottom:14px' }), order(k => { i = list().indexOf(k); fix = true; draw(); }), wen, d, ce('details', { style: 'margin-bottom:14px' }, ce('summary', { textContent: 'See the message exactly as it goes out', style: 'min-height:44px;cursor:pointer;font-weight:600' }), m), ce('p', { className: 'note', textContent: window.LARGUS_BACKEND ? 'When you send this, Jawad keeps it in his members list to make your draft and answer you. With email you can add photos.' : 'Goes to larguspapioursinus1@gmail.com. Add photos to the email if you have them. Nothing is sent until you do it.' })); box.lastChild.style.marginTop = '14px'; }
    if (sound && voiceOf(k)) say(voiceOf(k)); else hush(); if (matchMedia('(hover:hover)').matches) box.querySelector('input,textarea')?.focus(); box.scrollTop = 0;
  }
  function open(known) { sound = heard || sound; heard = false; const l = list(), k = l.indexOf(lastq); i = k > 0 ? k : known ? 1 : 0; seen.add('mine'); over(ask); Q.rec('view', 'opened Make mine'); $('x').textContent = node ? 'Back to Largus' : 'Close'; draw(); }
  $('pick').addEventListener('click', () => { chosen = true; }); for (const b of document.querySelectorAll('[data-mine]')) b.onclick = () => open(chosen);
  $('f').onsubmit = e => { e.preventDefault(); if (list()[i] === 'place' && !v.place?.trim()) { Q.rec('slow', 'left the place empty'); $('bad').hidden = false; $('v-place').focus(); return; } if (list()[i] === 'contact') { const h = LARGUS_ODD(v.contact); if (h && $('odd').textContent !== h) { $('odd').textContent = h; $('odd').hidden = false; $('v-contact').focus(); return; } } if (fix) { fix = false; i = list().length - 1; draw(); } else if (i < list().length - 1) { i++; draw(); } }; $('back').onclick = () => { i--; draw(); };
  $('micq').onclick = () => { const e = $('q').querySelector('input,textarea'), had = e.value.trim(); listen($('micq'), t => { e.value = (had ? had + ' ' : '') + t; e.oninput(); }, note); }; $('snd').onclick = () => { sound = !sound; $('snd').textContent = sound ? 'Voice: on' : 'Voice: off'; $('snd').setAttribute('aria-pressed', sound); const k = voiceOf(list()[i]); sound && k ? say(k) : hush(); band(); }; $('x').onclick = () => $('ask').close(); layer(ask, () => { stopEar(); w3.stop(); hush(); if (lastq !== 'done') Q.rec('quit', 'left the questions', 'question “' + lastq + '”'); resume(); }); addEventListener('pagehide', () => { stopEar(); hush(); });
}
