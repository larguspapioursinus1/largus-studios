/* Jack of all trades: the page. CV and letter from the visitor's own words, answers from jack-law.js, and the tools of the whole team through jack-team.js.
   Fixed rules, no AI, no network. Test: python3 tests/test_jack.py */
{
  const $ = i => document.getElementById(i), ce = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; }, T = globalThis.TIDY, P = globalThis.JACK_PRESS, LAW = globalThis.JACK_LAW, KEY = 'jack-cv';
  const one = s => String(s || '').replace(/\s+/g, ' ').trim(), many = s => String(s || '').split(/\n|[,;](?!\d)/).map(x => one(x).replace(/^[-–*•]\s*/, '').replace(/[.]$/, '')).filter(Boolean);
  /* only capitals and spaces are put right. Names of companies and schools stay as typed. */
  const up = s => { const t = one(s); return t && T.line(t); }, dot = s => { const t = up(s); return t && !/[.!?…]$/.test(t) ? t + '.' : t; };
  const KIND = { jobs: [['what', 'Your job', 'Waiter'], ['where', 'Where', 'Name of the business, town'], ['from', 'From', 'March 2021'], ['to', 'Until', 'now'], ['did', 'What did you do there? One thing on each line', 'Served 40 guests a night\nClosed the cash register']], schools: [['what', 'Diploma or course', 'CXC, 5 subjects'], ['where', 'School', ''], ['from', 'From', '2015'], ['to', 'Until', '2020']] }, ONE = ['name', 'title', 'phone', 'email', 'town', 'link', 'about', 'skills', 'langs', 'papers', 'refs', 'co', 'who', 'post', 'why', 'proof', 'start'];
  let n = 0;
  function add(k, v = {}, focus) {
    const id = k + ++n, box = ce('div', { className: 'item' }), g = ce('div', { className: 'g2' });
    for (const [f, l, ph] of KIND[k]) { const e = ce(f === 'did' ? 'textarea' : 'input', { id: id + f, placeholder: ph, maxLength: f === 'did' ? 1500 : 160, value: v[f] || '' }); if (f === 'did') e.rows = 4; e.dataset.f = f; const lab = ce('label', { textContent: l }); lab.htmlFor = e.id; g.append(ce('div', { className: 'f' + (f === 'did' ? ' wide' : '') }, lab, e)); }
    const act = (t, label, f) => { const b = ce('button', { type: 'button', className: 'btn o', textContent: t }); b.setAttribute('aria-label', label); b.onclick = f; return b; }, kind = k === 'jobs' ? 'job' : 'school';
    box.append(g, ce('div', { className: 'b2' }, act('Move up', `Move this ${kind} up`, e => { if (box.previousElementSibling) { box.previousElementSibling.before(box); draw(); e.target.focus(); } }), act('Remove', `Remove this ${kind}`, () => { box.remove(); draw(); $(k === 'jobs' ? 'addjob' : 'addschool').focus(); }))); $(k).append(box); if (focus) g.querySelector('input').focus(); return box;
  }
  const items = k => [...$(k).children].map(b => Object.fromEntries([...b.querySelectorAll('[data-f]')].map(e => [e.dataset.f, e.value]))).filter(o => Object.values(o).some(x => x.trim()));
  const read = () => ({ ...Object.fromEntries(ONE.map(k => [k, $(k).value])), paper: $('paper').value, jobs: items('jobs'), schools: items('schools') });
  const span = o => [up(o.from), /^(now|present|today|current)$/i.test(one(o.to)) ? 'now' : one(o.to)].filter(Boolean).join(' – ');
  const contact = v => [[one(v.phone), one(v.email)], [T.place(v.town), one(v.link)]].map(x => x.filter(Boolean).join('  |  ')).filter(Boolean).map(x => ['line', x]);

  function cv(v) {
    const b = [['name', T.words(v.name)], ['sub', up(v.title)], ...contact(v)], sec = (h, l) => { if (l.length) b.push(['h', h], ...l); };
    sec('Profile', one(v.about) ? [['p', dot(v.about)]] : []);
    sec('Work', v.jobs.flatMap(j => [['row', up(j.what) || one(j.where), span(j)], ...(one(j.what) && one(j.where) ? [['dim', one(j.where)]] : []), ...j.did.split('\n').map(x => up(x.replace(/^\s*[-–*•]\s*/, ''))).filter(Boolean).map(x => ['li', x])]));
    sec('School and training', v.schools.flatMap(s => [['row', up(s.what) || one(s.where), span(s)], ...(one(s.what) && one(s.where) ? [['dim', one(s.where)]] : [])]));
    sec('Skills', many(v.skills).map(x => ['li', up(x)])); const list = s => many(s).map(up).join(', ');
    sec('Languages', list(v.langs) ? [['p', list(v.langs)]] : []); sec('Licences and certificates', list(v.papers) ? [['p', list(v.papers)]] : []); sec('References', v.refs.split('\n').map(one).filter(Boolean).map(x => ['p', x]));
    return b.filter(x => x[1]);
  }
  const day = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), low = s => { const t = one(s); return /^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t; };
  function letter(v) {
    const co = one(v.co), role = one(v.post) || one(v.title), j = v.jobs[0], job = j && one(j.what) ? `${/^(now|present|today|current)$/i.test(one(j.to)) ? 'I work' : one(j.to) ? 'I worked' : 'My latest job was'} ${one(j.to) ? 'as ' : ''}${low(j.what)}${one(j.where) ? ' at ' + one(j.where) : ''}.` : '', st = one(v.start).replace(/[.]$/, ''), soon = /^(now|right away|immediately|at once|today|tomorrow|next |on |in |from |after )/i.test(st);
    return [['name', T.words(v.name)], ...contact(v), ['gap'], ['p', day()], ['p', co], ['gap'], ['p', `Dear ${T.words(v.who) || (co ? 'team of ' + co : 'reader')},`], ['gap'], ['p', role ? `I would like to work${co ? ' at ' + co : ' for you'} as ${low(role)}.` : ''], ['p', one(v.why) ? dot(v.why) : ''], ['p', [job, one(v.proof) ? dot(v.proof) : ''].filter(Boolean).join(' ')], ['p', st ? (soon ? `I can start ${low(st)}.` : `I can start: ${st}.`) : ''], ['p', 'I would be glad to come and talk with you. My CV is with this letter.'], ['gap'], ['p', 'Kind regards,'], ['gap'], ['p', T.words(v.name)]].filter(x => x[0] === 'gap' || x[1]);
  }
  /* what a reader would miss. He points, the person decides. */
  function tips(v) {
    const t = [], tip = (w, id) => t.push([w, id]), mail = one(v.email);
    if (!one(v.name)) tip('Your name is missing', 'name'); if (!one(v.phone) && !mail) tip('There is no phone number or email, so nobody can call you', 'phone'); if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) tip('Your email address does not look right', 'email'); if (!one(v.title)) tip('Say which job you want', 'title'); if (!v.jobs.length && !v.schools.length) tip('Add a job, a school or a course', 'addjob');
    [...$('jobs').children].forEach(b => { const q = f => b.querySelector(`[data-f=${f}]`), w = one(q('what').value); if (!w && !one(q('where').value)) return; if (!one(q('from').value)) tip(`Say when you worked as ${low(w) || 'this'}`, q('from').id); if (!q('did').value.trim()) tip(`Say what you did as ${low(w) || 'this'}`, q('did').id); });
    if (!one(v.skills)) tip('Add what you are good at', 'skills'); if (/\b(date of birth|born on|married|single|divorced|religion|trn|passport (?:no|number))\b/i.test([v.about, v.skills, v.papers, v.refs].join(' '))) tip('Leave out your age, marriage, religion and ID numbers', 'about'); return t;
  }
  let dirty = false, kept = false; const store = f => { try { return f(localStorage); } catch { return undefined; } };
  function draw() {
    const v = read(), t = tips(v); P.view(one(v.name) || cv(v).length ? [...(one(v.name) ? [] : [['name', 'Your name']]), ...cv(v)] : [['name', 'Your name'], ['p', 'Your CV grows here while you type.']], $('cvp')); P.view(letter(v), $('lep'));
    $('tips').replaceChildren(...(t.length ? t.map(([w, id]) => { const b = ce('button', { type: 'button', textContent: w }); b.onclick = () => $(id).focus(); return ce('li', {}, b); }) : [ce('li', { textContent: 'It is complete. Read it once more, and let someone you trust read it too.' })]));
    dirty = [...ONE.map(k => v[k]), ...v.jobs, ...v.schools].some(x => typeof x === 'string' ? x.trim() : x); if (kept) $('kept').textContent = store(s => (s.setItem(KEY, JSON.stringify(v)), 1)) ? 'Kept on this device.' : 'This browser does not let me keep it. Download it before you go.'; for (const m of document.querySelectorAll('[data-msg]')) m.hidden = true;
  }
  const fill = v => { for (const k of ONE) $(k).value = v[k] || ''; if (v.paper) $('paper').value = v.paper; for (const k of ['jobs', 'schools']) { $(k).replaceChildren(); for (const o of v[k]?.length ? v[k] : [{}]) add(k, o); } };
  $('addjob').onclick = () => { add('jobs', {}, true); draw(); }; $('addschool').onclick = () => { add('schools', {}, true); draw(); };
  for (const f of ['cf', 'lf']) { $(f).oninput = e => { if (e.target.id !== 'keep') draw(); }; $(f).onsubmit = e => e.preventDefault(); } $('paper').onchange = draw;
  $('keep').onchange = () => { kept = $('keep').checked; if (kept) draw(); else { store(s => s.removeItem(KEY)); $('kept').textContent = 'Taken off this device.'; } };
  let sure = 0; $('wipe').onclick = () => { if (!sure) { $('wipe').textContent = 'Tap again to empty everything'; sure = setTimeout(() => { sure = 0; $('wipe').textContent = 'Empty everything'; }, 4000); return; } clearTimeout(sure); sure = 0; $('wipe').textContent = 'Empty everything'; kept = $('keep').checked = false; store(s => s.removeItem(KEY)); fill({}); draw(); $('kept').textContent = 'Everything is empty, and nothing is kept.'; $('name').focus(); };
  addEventListener('beforeunload', e => { if (dirty && !kept && !saved) e.preventDefault(); }); let saved = false; addEventListener('input', () => { saved = false; });

  for (const b of document.querySelectorAll('[data-out]')) b.onclick = async () => {
    const L = !!b.closest('#letter'), v = read(), blocks = L ? letter(v) : cv(v), msg = b.closest('section').querySelector('[data-msg]'), say = (t, bad) => { msg.hidden = false; msg.className = bad ? 'bad' : 'dim'; msg.textContent = t; };
    if (!one(v.name)) { say('Fill in your name first.', true); $('name').focus(); return; } if (L && !one(v.why) && !one(v.proof)) { say('First tell why you want this job, or what you can do.', true); $('why').focus(); return; }
    const title = T.words(v.name) + (L ? ', letter' : ', CV'), file = (T.words(v.name).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'My') + (L ? '-letter' : '-CV'), o = { paper: v.paper, title };
    if (b.dataset.out === 'copy') { try { await navigator.clipboard.writeText(P.text(blocks)); say('Copied.'); saved = true; } catch { say('I could not copy it. Select the text by hand.', true); } return; }
    if (b.dataset.out === 'pdf') { const m = P.missing(blocks); if (m.length) { say(`My PDF letters do not have ${m.slice(0, 5).join(' ')}. Choose “Save as PDF” in the print window, or use Word.`); document.body.classList.toggle('pl', L); setTimeout(() => print(), 300); return; } }
    P.save(P[b.dataset.out](blocks, o), file + '.' + b.dataset.out); saved = true; say('Look in your downloads for ' + file + '.' + b.dataset.out);
  };
  $('goto').onclick = () => $('cvr').scrollIntoView(); new IntersectionObserver(e => { $('goto').hidden = !e.at(-1).isIntersecting; }).observe($('cf'));

  /* ---- the law ---- */
  const link = (t, u) => ce('a', { textContent: t, href: u, target: '_blank', rel: 'noopener noreferrer' });
  const hear = e => { const b = ce('button', { type: 'button', className: 'btn o sm', textContent: 'Read it to me' }); b.onclick = async () => { if (b.textContent === 'Stop') { LargusVoice.stop(); b.textContent = 'Read it to me'; return; } b.textContent = 'Stop'; await LargusVoice.say([e.a, ...(e.li || []), e.c].filter(Boolean).join('. ').replace(/([.:!?])\. /g, '$1 ')); b.textContent = 'Read it to me'; }; return b; };
  const law = e => { const o = LAW.offices[e.o], cp = ce('button', { type: 'button', className: 'btn o sm', textContent: 'Copy this answer' }); cp.onclick = async () => { try { await navigator.clipboard.writeText(LAW.say(e)); cp.textContent = 'Copied'; } catch { cp.textContent = 'Select the text by hand'; } setTimeout(() => { cp.textContent = 'Copy this answer'; }, 2500); };
    return [ce('p', { textContent: e.a }), ...(e.li ? [ce('ul', {}, ...e.li.map(x => ce('li', { textContent: x })))] : []), ...(e.c ? [ce('p', { textContent: e.c })] : []), ce('p', {}, 'Source: ', link(`${e.l[0]}, ${e.s}`, e.l[1]), ...(e.m ? [' and ', link(...e.m)] : [])), ce('p', {}, 'Ask for help: ', link(o[0], o[2]), '. ' + o[1]), ce('p', { className: 'dim', textContent: 'We read this on ' + new Date(LAW.checked).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) + '.' }), ce('div', { className: 'b2' }, ...(e.go ? [ce('button', { type: 'button', className: 'btn sm', textContent: e.go[1], onclick: () => open(e.go[0]) })] : []), cp, ...(globalThis.LargusVoice ? [hear(e)] : []))]; };
  $('lawg').append(...LAW.groups.flatMap(g => [ce('h3', { textContent: g }), ...LAW.list.filter(e => e.g === g).map(e => ce('details', {}, ce('summary', { textContent: e.q }), ce('div', {}, ...law(e))))]));

  /* ---- what does this person need? ---- */
  const J = globalThis.JACK_TEAM;
  /* #letter is the cover letter, so the letter for government records has its own address */
  const ADDR = id => id === 'letter' ? 'records' : id;
  const open = (id, pre) => { at('#' + ADDR(id)); const f = J.form(id, pre, open); show('I can do that here. Answer what you know.', f); f.querySelector('input,textarea,select')?.focus({ preventScroll: true }); };
  const pick = (id, pre) => { const b = ce('button', { type: 'button' }, ce('b', { textContent: J.name(id) })); b.onclick = () => open(id, pre); return b; };
  $('others').append(...J.jobs.filter(j => J.has(j[0]) && !['access', 'consulent', 'probator'].includes(j[0])).map(j => pick(j[0])), ce('a', { href: 'jamaica.html' }, ce('b', { textContent: 'See the Jamaica directory' })));
  /* one job on the screen at a time */
  const only = id => { for (const k of ['answer', 'cv', 'letter', 'law', 'more']) $(k).hidden = k !== id; for (const b of document.querySelectorAll('[data-go]')) b.dataset.go === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); };
  const at = h => { try { if (location.hash !== h) history.replaceState(null, '', h || location.pathname); } catch { } };
  const go = (id, h) => { only(id); at('#' + id); $(id).scrollIntoView(); $(h).focus({ preventScroll: true }); }, WHERE = { cv: ['cv', 'cvh'], letter: ['letter', 'leh'], law: ['law', 'lah'], more: ['more', 'moh'] }, say = t => { $('say').textContent = t; };
  for (const b of document.querySelectorAll('[data-go]')) b.onclick = () => go(...WHERE[b.dataset.go]);
  const show = (t, ...k) => { const a = $('answer'); say(t); only(k.length ? 'answer' : ''); a.replaceChildren(...k); if (k.length) { a.scrollIntoView({ block: 'start' }); a.focus({ preventScroll: true }); } };
  const answer = () => {
    const t = one($('need').value).toLowerCase().replace(/’/g, "'"); if (!t) { $('need').focus(); return; }
    if (/\b(kill (?:myself|me|him|her)|suicid\w*|want to die|beat(?:s|ing)? me|rap(?:ed?|ing)|shoot|stabb?\w*|in danger)\b/.test(t)) { show('This is not for a bot. If someone is in danger now, call 119 for the police, or 110 for an ambulance, in Jamaica. Somewhere else? Call your own emergency number.'); return; }
    /* a letter to the boss you have is not a letter for a job you want */
    if (!/\b(cover|motivation|application) letter\b|\bappl(?:y|ying)\b/.test(t) && J.find(t)[0] === 'boss') { open('boss'); return; }
    if (/\b(cover|motivation|application) letter\b|letter.*\b(job|employer|apply\w*)\b/.test(t)) { say('Good. Tell me why you want it, and I put it in order.'); go(...WHERE.letter); return; }
    if (/\b(cv|c\.v|resume|résumé|curriculum|(?:need|want|get|find|looking for|apply for|applying for) (?:a |an |me a )?(?:new )?(?:job|work))\b/.test(t)) { say('A CV, then. Start with your name.'); go('cv', 'name'); return; }
    const hit = LAW.find(t), l = hit.length ? hit : LAW.about(t); if (l.length) { show(l.length > 1 ? 'I found more than one answer.' : 'Here is what the law says.', ce('h2', { textContent: 'Jack’s answer' }), ...l.slice(0, 3).map(x => ce('div', { className: 'law-a' }, ce('h3', { textContent: x.q }), ...law(x)))); return; }
    const raw = one($('need').value), m = J.find(t); if (m.length === 1) { open(m[0], J.first(m[0], raw)); return; }
    if (m.length) { show('I can do this in more than one way. Which one?', ce('h2', { textContent: 'What do you need most?' }), ce('div', { className: 'cards' }, ...m.map(k => pick(k, J.first(k, raw))))); return; }
    show('I cannot do that one yet, and I will not pretend.', ce('h2', { textContent: 'Ask for it' }), ce('p', { textContent: 'This opens an email to Jawad with your question in it. You send it yourself. He reads what people ask for, and decides what Jack learns next.' }), ce('div', { className: 'two' }, ce('a', { className: 'btn', textContent: 'Email my question', href: 'mailto:larguspapioursinus1@gmail.com?subject=' + encodeURIComponent('Jack cannot do this yet') + '&body=' + encodeURIComponent(one($('need').value)) }), ce('button', { type: 'button', className: 'btn o', textContent: 'See what he can do', onclick: () => go(...WHERE.more) })));
  };
  $('ask').onsubmit = e => { e.preventDefault(); answer(); };

  /* his voice and his style come from voices.js, when the page has it */
  if (globalThis.LargusVoice?.picker) $('say').before(ce('div', { className: 'vo' }, ce('span', { textContent: 'His voice' }), LargusVoice.picker(() => LargusVoice.say('I am Jack. This is how I sound when I read an answer to you.'))));
  const old = store(s => JSON.parse(s.getItem(KEY) || 'null')); $('paper').value = /-(US|CA|JM|MX|PH)$/i.test(navigator.language) || /Jamaica|America/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '') ? 'Letter' : 'A4';
  kept = $('keep').checked = !!old; fill(old || {}); draw(); document.documentElement.classList.add('ready'); /* Largus sends people here with their own words: jack.html#ask=... */
  const to = () => { const k = location.hash.slice(1); if (k.startsWith('ask=')) { let w = ''; try { w = one(decodeURIComponent(k.slice(4))).slice(0, 300); } catch { } at(''); if (w) { $('need').value = w; answer(); } } else if (Object.hasOwn(WHERE, k)) go(...WHERE[k]); else if (k === 'records') open('letter'); else if (J.has(k)) open(k); }; to(); addEventListener('hashchange', to);
}
