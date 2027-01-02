/* Jack's hands: the tools of the whole team, used from one place. The tools themselves live in team-tools.js and are not copied here.
   JACK_TEAM.find(words) gives the jobs that fit, run(id, answers) does one job, form(id, pre, open) makes the questions and shows the work. */
{
  const ce = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; }, D = globalThis.LARGUS_DIRECTORY;
  /* id, what the visitor gets, the words that lead there. The first that fits comes first. */
  const JOBS = [
    ['consulent', 'Object to a Dutch government decision', /\b(dutch|netherlands|holland|besluit|bezwaar)\b(?!.*\bwoo\b)/], ['access', 'Count the days of a Dutch Woo request', /\bwoo\b/],
    ['grants', 'Check my hurricane grant papers', /\b(grants?|hurricane|melissa|fasst|tools of trade)\b/], ['deadline', 'Count the days of a records request', /\b(?:how long|days|deadline|late)\b.*\b(?:records?|request|authority|ministry)\b|\b(?:records?|request|authority|ministry)\b.*\b(?:how long|days|deadline|late)\b/],
    ['checker', 'Check my records request', /\bcheck\b.*\brequest\b/], ['score', 'Keep score of who answers', /\b(?:which|keep|count)\b.*\b(?:authorit\w+|ministr\w+)\b.*\b(?:answers?|score|on time)\b/], ['letter', 'Get records from the government', /\b(records?|access to information|government documents?|public authority)\b/],
    ['desk', 'Ask about records or grants', /\b(tribunal|internal review)\b/], ['interviewer', 'Report a problem', /\b(report (?:a|the|an) |street ?lights?|potholes?|water (?:lock|supply)|garbage|dump)\b/],
    ['service', 'Answer a complaint', /\b(complain\w*|angry customer|unhappy customer|bad review|apologi[sz]e)\b/], ['bpo', 'Clean up my call notes', /\bcall notes?\b|\bnotes? (?:of|from) (?:the|a|my) call\b/], ['majordomo', 'Put my notes in order', /\b(my notes|to-?do|reminders?|notes? (?:are|is) a mess)\b/],
    ['polder', 'Know what tax to set aside', /\b(gct|vat|household|tax(?:es)?|nis|nht|set aside|money apart)\b/], ['bookkeeper', 'Know what I really earn', /\b(profit|earn(?:ing)?s?|break ?even|price (?:my|for)|what (?:do i|should i) charge)\b/], ['ceo', 'Know what to do first', /\b(what (?:do i|to) do first|first today|priorit\w+|too much to do|plan my (?:day|week))\b/],
    ['keeper', 'Check a web page', /\bcheck\b.*\b(?:web ?site|web ?page|page|site)\b|\b(?:web ?site|web ?page|site) (?:is )?(?:broken|slow|wrong)\b/], ['studio', 'Plan a website', /\b(web ?site|web ?page|home ?page)\b/], ['film', 'Make a short video', /\b(videos?|tik ?tok|reels?|storyboard|youtube|shorts)\b/],
    ['herald', 'Check a post or advert', /\b(post|advert(?:isement)?s?|flyers?|caption|instagram|facebook)\b/], ['exec', 'Say why people should choose me', /\b(choose me|stand out|promise|slogan|marketing|rivals?|competitors?)\b/], ['legatus', 'Write to a new customer', /\b((?:new|more|find|get) (?:\w+ )?(?:customers?|clients?|guests?)|first letter|more sales|customers)\b/],
    ['appmaker', 'Set out an app or a bot', /\b(apps?|bots?|agents?)\b/], ['scouter', 'Follow a subject', /\b(follow (?:the )?(?:news|a|one)|news (?:on|about)|tenders?|subsid\w+|keep an eye)\b/], ['bibliotheek', 'Make quiz cards', /\b(quiz|study|exams?|cxc|csec|homework|flash ?cards?|learn(?:ing)? (?:for|my))\b/],
    ['probator', 'Tell what is wrong with this website', /\b(stuck|(?:this|your) (?:web ?site|site|page))\b/], ['scout', 'Find something, or study a market', /\b(rent|hire|find|buy|where can|looking for|market|sell|repair|fix)\b/]];
  const has = id => Object.hasOwn(globalThis.TOOLS, id), on = (id, k, v) => TOOLS[id].on ? TOOLS[id].on(k, v) : true;
  const find = t => { const s = String(t).toLowerCase(); return JOBS.filter(j => has(j[0]) && j[2].test(s)).slice(0, 3).map(j => j[0]); }, name = id => JOBS.find(j => j[0] === id)?.[1] || TOOLS[id].t;
  /* "rent a bike in Negril" already answers two questions */
  const first = (id, t) => { if (id !== 'scout') return {}; const s = String(t).trim().replace(/[.!?]+$/, ''), m = /^(.*\S) (?:in|near|around) ([^,]+(?:,.+)?)$/i.exec(s); return m ? { what: m[1], where: m[2] } : { what: s }; };
  function run(id, a = {}) {
    if (!has(id)) throw new Error('No such job: ' + id); const v = Object.fromEntries(TOOLS[id].f.map(f => [f[0], (Array.isArray(a[f[0]]) ? a[f[0]].join('\n') : String(a[f[0]] ?? '')).trim()]));
    for (const k in v) if (!on(id, k, v)) v[k] = ''; const r = TOOLS[id].make(v); if (r.miss) return { miss: r.miss };
    const more = r.more?.[1] || []; r.whole = [r.text, ...(r.places || []).map(e => '\n' + D.say(e)), ...(more.length ? ['\n' + r.more[0], ...more.map(e => '\n' + D.say(e))] : []), ...(r.after ? ['\n' + r.after] : [])].join('\n'); return r;
  }
  let n = 0;
  function form(id, pre = {}, open = () => { }) {
    const T = TOOLS[id], at = `jt${++n}-`, q = k => box.querySelector(`[data-k="${k}"]`), fields = ce('div', { className: 'g2' }), out = ce('div', { className: 'tout', hidden: true, tabIndex: -1 }), bad = ce('p', { className: 'bad', hidden: true }); bad.setAttribute('role', 'alert');
    fields.append(...T.f.map(([k, l, kind, eg, opts]) => {
      if (kind === 'many') { const s = ce('fieldset', { className: 'f wide' }, ce('legend', { textContent: l }), ...opts.map(o => ce('label', { className: 'ck' }, ce('input', { type: 'checkbox', value: o }), ce('span', { textContent: o })))); s.dataset.k = k; return s; }
      const i = ce(kind === 'pick' ? 'select' : kind === 'area' ? 'textarea' : 'input', { id: at + k }); i.dataset.k = k; if (kind === 'pick') i.append(...opts.map(o => ce('option', { textContent: o }))); else { if (eg) i.placeholder = eg; i.maxLength = kind === 'area' ? 1000000 : kind === 'num' ? 40 : 240; if (kind === 'area') i.rows = 5; if (kind === 'num') i.inputMode = 'decimal'; if (kind === 'date') i.type = 'date'; if (pre[k]) i.value = pre[k]; }
      const b = ce('label', { textContent: l }); b.htmlFor = i.id; return ce('div', { className: 'f' + (['wide', 'area', 'pick'].includes(kind) ? ' wide' : '') }, b, i); }));
    const raw = ([k, , kind]) => kind === 'many' ? [...q(k).querySelectorAll('label:not([hidden]) :checked')].map(i => i.value) : q(k).value, all = () => Object.fromEntries(T.f.map(f => [f[0], raw(f)]));
    const fit = () => { const v = Object.fromEntries(Object.entries(all()).map(([k, x]) => [k, Array.isArray(x) ? x.join('\n') : x])); for (const [k, , kind] of T.f) { const o = on(id, k, v); q(k).closest('.f').hidden = !o; if (kind === 'many') for (const l of q(k).querySelectorAll('label')) l.hidden = typeof o === 'function' && !o(l.querySelector('input').value); } };
    const link = ([t, u]) => { const a = ce('a', { textContent: t, href: u }), m = /^team\.html#(\w+)$/.exec(u); if (m && has(m[1])) { a.href = '#' + (m[1] === 'letter' ? 'records' : m[1]); a.onclick = e => { e.preventDefault(); open(m[1]); }; } else if (/^https:/.test(u)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; };
    const place = e => ce('div', { className: 'pl' }, ce('b', { textContent: e.n + (e.all ? '' : ', ' + e.town) }), ce('span', { textContent: e.what + '.' + (e.at ? ' ' + e.at + '.' : '') + (e.ask ? ' ' + e.ask : '') }), ce('div', { className: 'go' }, ...(e.tel ? [link(['Call ' + e.tel, 'tel:' + e.tel.replace(/[^+\d]/g, '')])] : []), link([D.site(e), e.src])));
    const box = ce('form', { className: 'job', noValidate: true }, ce('h2', { textContent: T.t }), ce('p', { textContent: T.p }), fields, bad, ce('button', { className: 'btn', textContent: T.go }), out); box.onchange = fit; fit();
    box.onsubmit = e => {
      e.preventDefault(); const r = run(id, all()); bad.hidden = !r.miss; out.hidden = !!r.miss; if (r.miss) { bad.textContent = r.miss[1]; const f = q(r.miss[0]); (f.matches('fieldset') ? f.querySelector('input') : f).focus(); return; }
      /* only the part that should leave the page; a heading, which ends a line, points to what follows it */
      const x = !r.send ? r.whole : r.send.endsWith('\n') ? r.whole.slice(r.whole.indexOf(r.send) + r.send.length) : r.send, body = r.mail ? x.replace(/^To: .*\n(?:Subject: .*\n)?\n*/, '') : x, cp = ce('button', { type: 'button', className: 'btn o sm', textContent: 'Copy' }), more = r.more?.[1] || [];
      cp.onclick = async () => { try { await navigator.clipboard.writeText(r.whole); cp.textContent = 'Copied'; } catch { cp.textContent = 'Select the text by hand'; } setTimeout(() => { cp.textContent = 'Copy'; }, 2500); };
      const send = encodeURIComponent(x).length < 6000 ? [ce('a', { className: 'btn o sm', textContent: 'WhatsApp', target: '_blank', rel: 'noopener noreferrer', href: 'https://wa.me/?text=' + encodeURIComponent(x) }), ce('a', { className: 'btn o sm', textContent: 'Email', href: `mailto:${r.mail?.to || ''}?subject=${encodeURIComponent(r.mail?.subject || T.t)}&body=${encodeURIComponent(body)}` })] : [];
      const swap = r.swap ? [ce('button', { type: 'button', className: 'btn o sm', textContent: r.swap[0], onclick: () => { q('what').value = r.swap[1].what; box.requestSubmit(); } })] : [];
      out.replaceChildren(ce('div', { className: 'res', textContent: r.text }), ...(r.places || []).map(place), ...(more.length ? [ce('p', { textContent: r.more[0] }), ...more.map(place)] : []), ...(r.after ? [ce('p', { textContent: r.after })] : []), ...(r.links?.length ? [ce('div', { className: 'lk' }, ...r.links.map(link))] : []), ...(r.note ? [ce('p', { className: 'dim', textContent: r.note })] : []), ce('div', { className: 'two' }, cp, ...send, ...swap), ...(send.length ? [ce('p', { className: 'dim', textContent: 'WhatsApp and Email open with the text in it. You read it and press Send yourself.' })] : [])); out.scrollIntoView({ block: 'nearest' }); out.focus({ preventScroll: true });
    };
    return box;
  }
  globalThis.JACK_TEAM = { jobs: JOBS, has, find, name, first, run, form };
}
