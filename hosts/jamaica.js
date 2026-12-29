/* The page of the Jamaica directory. The addresses are in jamaica-directory.js. */
{
  const $ = i => document.getElementById(i), ce = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; }, D = LARGUS_DIRECTORY, MAIL = 'larguspapioursinus1@gmail.com';
  const KIND = [['', 'Everything'], ['bicycle', 'A bicycle'], ['motorbike', 'A motorbike or scooter'], ['car', 'A car'], ['room', 'A place to stay'], ['office', 'A government office']], towns = [...new Set(D.entries.flatMap(e => [e.town, ...(e.also || [])]))].sort();
  $('kind').append(...KIND.map(([value, textContent]) => ce('option', { value, textContent }))); $('town').append(ce('option', { value: '', textContent: 'The whole island' }), ...towns.map(t => ce('option', { value: t, textContent: t })));
  const out = (t, u) => { const a = ce('a', { textContent: t, href: u }); if (/^https:/.test(u)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; };
  function draw() {
    const k = $('kind').value, t = $('town').value, l = D.entries.filter(e => (!k || (k === 'office' ? e.act.includes('office') : e.thing.includes(k))) && (!t || e.all || e.town === t || (e.also || []).includes(t))).sort((a, b) => !!a.all - !!b.all || a.town.localeCompare(b.town) || a.n.localeCompare(b.n));
    $('count').textContent = l.length ? l.length + (l.length === 1 ? ' address' : ' addresses') : 'No address for this yet. Choose the whole island, or tell Scout.';
    $('list').replaceChildren(...l.map(e => ce('div', { className: 'pl' }, ce('h3', { textContent: e.n }), ce('span', { textContent: `${e.town}. ${e.what}.${e.at ? ' ' + e.at + '.' : ''}` }), ...(e.ask ? [ce('span', { className: 'dim', textContent: e.ask })] : []), ce('div', { className: 'go' }, ...(e.tel ? [out('Call ' + e.tel, 'tel:' + e.tel.replace(/[^+\d]/g, ''))] : []), out(D.site(e), e.src)))));
    loop.reset();
  }
  const loop = LargusLoop($('loop'), () => ({ tool: 'Jamaica directory', answers: [['I am looking for:', $('kind').selectedOptions[0].textContent], ['In:', $('town').selectedOptions[0].textContent]], result: $('count').textContent }));
  $('when').textContent = 'We looked up these addresses on ' + new Date(D.checked + 'T12:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '. Phone numbers change, so tell us when one is wrong.'; $('kind').onchange = $('town').onchange = draw; draw();
  let made = ''; $('af').onsubmit = e => {
    e.preventDefault(); const g = i => $(i).value.trim().replace(/\s+/g, ' '), miss = !g('biz') ? ['biz', 'What is the name of the business?'] : !g('at') ? ['at', 'In which town is it?'] : !g('what') ? ['what', 'What do you offer, or what should change?'] : !$('yes').checked ? ['yes', 'Please tick the box if you agree.'] : null;
    $('bad').hidden = !miss; $('done').hidden = true; if (miss) { $('bad').textContent = miss[1]; $(miss[0]).focus(); return; }
    made = ['For the Jamaica directory', '', 'business: ' + TIDY.line(g('biz')), 'where: ' + TIDY.place(g('at')), 'offers, or should change: ' + TIDY.line(g('what')), 'website: ' + (g('site') || 'none'), 'phone or email to show: ' + (g('reach') || 'none')].join('\n');
    $('txt').textContent = made; $('send').href = `mailto:${MAIL}?subject=${encodeURIComponent('Jamaica directory')}&body=${encodeURIComponent(made)}`; $('done').hidden = false; $('done').scrollIntoView({ block: 'nearest' });
  };
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(made); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Select the text by hand'; } setTimeout(() => { $('copy').textContent = 'Copy'; }, 2500); };
  document.documentElement.classList.add('ready');
}
