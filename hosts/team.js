/* The Team pages: the whole team, one team, or one member with his tool. The choice is in the address, such as team.html#scout. */
{
  const $ = i => document.getElementById(i), ce = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; }, C = globalThis.CREW, MAIL = 'larguspapioursinus1@gmail.com';
  const card = (href, b, s, i) => ce('a', { href }, ce('b', { textContent: b }), ce('span', { textContent: s }), ...(i ? [ce('i', { textContent: i })] : [])), member = k => card('#' + k, C[k].n, C[k].m, 'Try: ' + TOOLS[k].t);
  const copy = async (b, x) => { const w = b.dataset.w ||= b.textContent; try { await navigator.clipboard.writeText(x); b.textContent = 'Copied'; } catch { b.textContent = 'Select the text by hand'; } setTimeout(() => { b.textContent = w; }, 2500); };
  const CITIZEN = () => TEAMS.some(t => ['public', 'jamaica'].includes(t.id) && t.who.includes(cur)) || ['majordomo', 'probator'].includes(cur);
  let cur = '', result = '', made = '', last = null; const loop = LargusLoop($('loop'), () => last);
  /* these tools hold things about people, so their answers never go into a quality report by themselves */
  const PRIVATE = () => CITIZEN() && cur !== 'probator' || ['bpo', 'keeper', 'service', 'polder', 'bookkeeper'].includes(cur);

  $('teams').append(ce('a', { href: '#all', textContent: 'Everyone' }), ...TEAMS.map(t => ce('a', { href: '#' + t.id, textContent: t.n })));
  $('need').append(ce('option', { value: '', textContent: 'Choose' }), ...TEAMS.map(t => ce('optgroup', { label: t.n }, ...t.who.map(k => ce('option', { value: k, textContent: C[k].need }))))); $('need').onchange = () => { if ($('need').value) location.hash = $('need').value; };
  $('groups').append(...TEAMS.map(t => ce('div', { className: 'grp' }, ce('h2', {}, ce('a', { href: '#' + t.id, textContent: t.n })), ce('p', { textContent: t.d }), ce('div', { className: 'cards' }, ...t.who.map(member), ...t.products.map(([n, d, u]) => card(u, n, d))))));
  $('flow').append(...FLOW.map(k => ce('li', {}, ce('a', { href: '#' + k, textContent: C[k].n }))));

  const on = (k, v) => TOOLS[cur].on ? TOOLS[cur].on(k, v) : true, raw = ([k, , kind]) => kind === 'many' ? [...$('t-' + k).querySelectorAll('label:not([hidden]) :checked')].map(i => i.value).join('\n') : $('t-' + k).value.trim(), all = () => Object.fromEntries(TOOLS[cur].f.map(f => [f[0], raw(f)]));
  const val = () => { const v = all(); for (const k in v) if (!on(k, v)) v[k] = ''; return v; };
  /* a question that does not belong to the choice above it stays away */
  const fit = () => { const v = all(); for (const [k, , kind] of TOOLS[cur].f) { const o = on(k, v); $('t-' + k).closest('.f').hidden = !o; if (kind === 'many') for (const l of $('t-' + k).querySelectorAll('label')) l.hidden = typeof o === 'function' && !o(l.querySelector('input').value); } };
  function tool() {
    const T = TOOLS[cur]; $('tt').textContent = T.t; $('tp').textContent = T.p; $('tgo').textContent = T.go; $('res').hidden = true; result = '';
    $('tnote').textContent = 'Works in this page, by fixed rules and without AI. Nothing you type here is stored, and nothing is sent unless you send it yourself.';
    $('fields').replaceChildren(...T.f.map(([k, l, kind, eg, opts]) => { if (kind === 'many') return ce('fieldset', { id: 't-' + k, className: 'f wide' }, ce('legend', { textContent: l }), ...opts.map(o => ce('label', { className: 'ck' }, ce('input', { type: 'checkbox', value: o }), ce('span', { textContent: o })))); if (kind === 'pick') { const i = ce('select', { id: 't-' + k }, ...opts.map(o => ce('option', { textContent: o }))), b = ce('label', { textContent: l }); b.htmlFor = i.id; return ce('div', { className: 'f wide' }, b, i); } const i = ce(kind === 'area' ? 'textarea' : 'input', { id: 't-' + k, placeholder: eg || '' }); if (kind === 'area') { i.rows = 7; i.maxLength = 1000000; } else { i.maxLength = kind === 'num' ? 40 : 240; if (kind === 'num') i.inputMode = 'decimal'; if (kind === 'date') i.type = 'date'; } const b = ce('label', { textContent: l }); b.htmlFor = i.id; return ce('div', { className: 'f' + (kind === 'wide' || kind === 'area' ? ' wide' : '') }, b, i); })); fit();
  }
  $('fields').onchange = fit;
  /* his work leaves only by the visitor's own hand: WhatsApp or the mail app opens with the text in it, and he presses Send there */
  const share = r => { const x = !r.send ? result : r.send.endsWith('\n') ? result.slice(result.indexOf(r.send) + r.send.length) : r.send, body = r.mail ? x.replace(/^To: .*\n(?:Subject: .*\n)?\n*/, '') : x, fits = encodeURIComponent(x).length < 6000; $('twa').hidden = $('tmail').hidden = !fits; $('twa').href = 'https://wa.me/?text=' + encodeURIComponent(x); $('tmail').href = `mailto:${r.mail?.to || ''}?subject=${encodeURIComponent(r.mail?.subject || C[cur].n + ': ' + TOOLS[cur].t)}&body=${encodeURIComponent(body)}`; $('topen').hidden = !/\[[^\]]+\]/.test(x); };
  $('tf').onsubmit = e => {
    e.preventDefault(); const r = TOOLS[cur].make(val()), o = $('out'); $('res').hidden = false; $('tshare').hidden = !!r.miss;
    if (r.miss) { result = ''; o.replaceChildren(ce('span', { className: 'bad', textContent: r.miss[1] })); $('t-' + r.miss[0]).focus(); return; }
    const D = globalThis.LARGUS_DIRECTORY, out = ([t, u]) => { const a = ce('a', { textContent: t, href: u }); if (/^https:/.test(u)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; };
    const place = e => ce('div', { className: 'pl' }, ce('b', { textContent: e.n + (e.all ? '' : ', ' + e.town) }), ce('span', { textContent: e.what + '.' + (e.at ? ' ' + e.at + '.' : '') + (e.ask ? ' ' + e.ask : '') }), ce('div', { className: 'go' }, ...(e.tel ? [out(['Call ' + e.tel, 'tel:' + e.tel.replace(/[^+\d]/g, '')])] : []), out([D.site(e), e.src])));
    const all = r.places || [], extra = r.more?.[1] || []; result = [r.text, ...all.map(e => '\n' + D.say(e)), ...(extra.length ? ['\n' + r.more[0], ...extra.map(e => '\n' + D.say(e))] : []), ...(r.after ? ['\n' + r.after] : [])].join('\n');
    const swap = r.swap ? () => { $('t-what').value = r.swap[1].what; $('tf').requestSubmit(); $('res').scrollIntoView({ block: 'start' }); } : null; last = { tool: C[cur].n, answers: PRIVATE() ? [] : TOOLS[cur].f.map(f => [f[1], raw(f)]).filter(a => a[1]), result: PRIVATE() ? '' : result, swap: swap && [r.swap[0], swap] };
    o.replaceChildren(r.text, ...all.map(place), ...(extra.length ? [ce('p', { textContent: r.more[0], style: 'margin:18px 0 0' }), ...extra.map(place)] : []), ...(r.after ? [ce('p', { textContent: r.after, style: 'margin:18px 0 6px' })] : []), ...(r.links || []).map(out), ...(r.note ? [ce('p', { className: 'dim', textContent: r.note, style: 'margin:14px 0 0' })] : [])); share(r); loop.reset(); $('res').scrollIntoView({ block: 'nearest' });
  };
  $('tcopy').onclick = () => copy($('tcopy'), result);

  $('of').onsubmit = e => {
    e.preventDefault(); const g = i => $(i).value.trim().replace(/\s+/g, ' '), reach = g('reach'), miss = !g('job') ? ['job', 'What should he do?'] : !g('biz') && !CITIZEN() ? ['biz', 'What is your business?'] : !g('place') ? ['place', 'Where is it?'] : !g('name') ? ['name', 'What is your first name?'] : reach && LARGUS_ODD(reach) ? ['reach', LARGUS_ODD(reach)] : reach && !LARGUS_REACH(reach) ? ['reach', 'Use an email address or phone number, or leave it empty.'] : !$('yes').checked ? ['yes', 'Please tick the box if you agree.'] : null;
    $('bad').hidden = !miss; $('done').hidden = true; if (miss) { $('bad').textContent = miss[1]; $(miss[0]).focus(); return; }
    /* business and place on lines of their own, so that the back office can read them */
    made = ['Work for ' + C[cur].n, '', 'task: ' + g('job'), 'business: ' + (TIDY.line(g('biz')) || 'none, a private person'), 'place: ' + TIDY.place(g('place')), 'contact person: ' + TIDY.words(g('name')), 'contact: ' + (reach || 'this email address'), ...(result && !['keeper', 'bpo', 'majordomo'].includes(cur) ? ['', 'From his tool:', result.slice(0, 900)] : [])].join('\n');
    $('txt').textContent = made; $('send').href = `mailto:${MAIL}?subject=${encodeURIComponent('Work for ' + C[cur].n)}&body=${encodeURIComponent(made)}`; $('went').hidden = true; $('done').hidden = false; $('done').scrollIntoView({ block: 'nearest' });
  };
  $('copy').onclick = () => copy($('copy'), made);
  if (globalThis.LARGUS_BACKEND) { $('now').hidden = false; $('send').classList.add('o'); LargusButton($('now'), (t, ok) => { $('went').hidden = false; $('went').textContent = t; $('went').className = ok ? '' : 'bad'; }, () => LARGUS_REACH($('reach').value.trim()) ? { kind: 'Team', name: $('name').value.trim(), town: $('place').value.trim(), reach: $('reach').value.trim(), text: made } : 'Fill in an email address or phone number first.'); }

  function show(moved) {
    const h = decodeURIComponent(location.hash.slice(1)), m = Object.hasOwn(C, h) ? C[h] : null, t = TEAMS.find(t => t.id === h || m && t.who.includes(h));
    $('home').hidden = !!t; $('team').hidden = !t || !!m; $('one').hidden = !m; $('role').hidden = !m; for (const a of $('teams').children) a.hash === '#' + (t?.id || 'all') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    $('h').textContent = m ? m.n : t ? t.n : 'The team'; $('lead').textContent = m ? m.m : t ? t.d : Object.keys(C).length + ' bots with clear jobs, and one person who decides. Choose one and try him.'; document.title = $('h').textContent + ' | Largus International'; $('need').value = m ? h : '';
    if (t && !m) { $('members').replaceChildren(...t.who.map(member)); $('members').parentElement.hidden = !t.who.length; $('prods').hidden = !t.products.length; $('plist').replaceChildren(...t.products.map(([n, d, u]) => card(u, n, d))); }
    if (m) { $('role').textContent = m.t; if (cur !== h) { cur = h; tool(); $('done').hidden = $('bad').hidden = true; } $('does').replaceChildren(...m.does.map(x => ce('li', { textContent: x }))); $('nowcan').textContent = `On this page he does one part of it, straight away: “${TOOLS[cur].t}”. For the rest, give him the job below. Jawad answers what we can do for you now.`; $('may').textContent = m.may; $('you').textContent = m.you; $('to').textContent = m.to + '.'; $('oh').textContent = 'Give ' + m.n + ' a job'; $('bizl').textContent = CITIZEN() ? 'Your business, if you have one' : 'Your business'; $('care').hidden = !CITIZEN(); }
    if (moved) { scrollTo(0, 0); $('h').focus({ preventScroll: true }); }
  }
  addEventListener('hashchange', () => show(true)); show(false); document.documentElement.classList.add('ready');
}
