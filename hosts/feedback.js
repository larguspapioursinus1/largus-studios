/* The quality loop under every result. The visitor says whether it was right. If not, Probator writes the report and the visitor sends it.
   Nothing leaves the page before that. LargusLoop(place, look): look() returns { tool, answers: [[question, answer]], result, swap }. */
globalThis.LargusLoop = (box, look) => {
  const ce = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; }, id = 'loop-' + Math.random().toString(36).slice(2, 7), MAIL = 'larguspapioursinus1@gmail.com';
  const q = ce('p', { id, textContent: 'Is this what you wanted?', style: 'font-weight:600;margin:26px 0 0' }), yes = ce('button', { type: 'button', className: 'btn o', textContent: 'Yes' }), no = ce('button', { type: 'button', className: 'btn o', textContent: 'No' }), row = ce('div', { className: 'two', role: 'group', style: 'margin-top:10px' }, yes, no), said = ce('p', { role: 'status', style: 'margin:12px 0 0' }), more = ce('div', { hidden: true });
  row.setAttribute('aria-labelledby', id); box.replaceChildren(q, row, said, more); let report = '';
  const reset = () => { row.hidden = false; more.hidden = true; more.replaceChildren(); said.textContent = ''; said.className = ''; };
  yes.onclick = () => { row.hidden = true; more.hidden = true; said.textContent = 'Good. Nothing was sent.'; };
  no.onclick = () => {
    const now = look(), area = ce('textarea', { id: id + 'a', rows: 3, maxLength: 800, placeholder: 'I wanted to rent a bike, not to sell one' }), lab = ce('label', { textContent: 'What did you expect?' }), make = ce('button', { type: 'button', className: 'btn', textContent: 'Write the report' }), done = ce('div', { hidden: true }), swap = [];
    lab.htmlFor = area.id; if (now.swap) swap.push(ce('button', { type: 'button', className: 'btn', textContent: now.swap[0].replace(/^No, /, '').replace(/^i/, 'I'), onclick: now.swap[1] }));
    row.hidden = true; said.textContent = 'Sorry. Help us repair it.'; more.hidden = false; more.replaceChildren(...(swap.length ? [ce('p', { textContent: 'Did he turn it around? Then try again at once:', style: 'margin:12px 0 8px' }), ...swap] : []), ce('div', { className: 'f', style: 'margin-top:20px' }, lab, area), make, done); area.focus({ preventScroll: true });
    make.onclick = () => {
      const x = area.value.trim(); if (!x) { said.className = 'bad'; said.textContent = 'What did you expect? One line is enough.'; area.focus(); return; } said.className = ''; said.textContent = 'Read it, and take out what we should not see. Then send it.';
      report = [`Quality report: ${now.tool}`, '', 'expected: ' + x, ...(now.answers.length ? ['', 'what I filled in:', ...now.answers.map(([a, b]) => `${a} ${String(b).replace(/\s+/g, ' ').slice(0, 200)}`)] : []), ...(now.result ? ['', 'what I got:', now.result.slice(0, 700)] : []), '', 'page: ' + location.pathname.split('/').pop() + location.hash].join('\n');
      const t = ce('textarea', { id: id + 'r', rows: 9, value: report, style: 'margin-top:6px' }), tl = ce('label', { textContent: 'Your report, for larguspapioursinus1@gmail.com', style: 'margin-top:18px' }), mail = ce('a', { className: 'btn', textContent: 'Send by email', target: '_top' }), cp = ce('button', { type: 'button', className: 'btn o', textContent: 'Copy' }), ok = ce('p', { role: 'status', style: 'margin:12px 0 0' }), row2 = ce('div', { className: 'two' }, mail, cp); tl.htmlFor = t.id;
      const link = () => { mail.href = `mailto:${MAIL}?subject=${encodeURIComponent('Quality report: ' + now.tool)}&body=${encodeURIComponent(t.value)}`; }; t.oninput = link; link();
      cp.onclick = async () => { try { await navigator.clipboard.writeText(t.value); ok.textContent = 'Copied.'; } catch { t.select(); ok.textContent = 'Copy the selected text.'; } };
      if (globalThis.LARGUS_BACKEND) { const b = ce('button', { type: 'button', className: 'btn', textContent: 'Send to Largus' }); mail.classList.add('o'); row2.prepend(b); LargusButton(b, (m, good) => { ok.textContent = good ? m.replace('Jawad answers you himself.', 'Jawad reads it.') : m; ok.className = good ? '' : 'bad'; }, () => ({ kind: 'Quality', found: t.value.slice(0, 2000), asked: x, words: now.answers.map(a => a[1]).join(' | ').slice(0, 800), steps: now.tool })); }
      done.replaceChildren(tl, t, row2, ok); done.hidden = false; make.hidden = true; done.scrollIntoView({ block: 'nearest' });
    };
  };
  return { reset };
};
