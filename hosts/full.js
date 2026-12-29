/* Turns an invented example into a complete website: offer, story, guide, questions, a calculator and the plan behind it.
   The words live in full/<id>.js and are loaded only when someone opens that example. */
globalThis.FULLSITE = (e, F, root) => {
  const T = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; }, add = (n, ...k) => { n.append(...k); return n; };
  const home = [...root.children].filter(n => !n.matches('.made,footer')), page = T('div', 'pg'); page.hidden = true; root.querySelector('.made').after(page);
  const c = F.calc, single = ['Nights', 'Days', ''].includes(c.unit), nav = T('nav', 'fn'); nav.setAttribute('aria-label', 'Pages of ' + e.name);
  const sec = (h, ...k) => add(T('section'), T('h2', '', h), ...k), li = l => add(T('ul', 'dots'), ...l.map(x => T('li', '', x)));
  /* ---- the calculator: it counts, and shows what the owner would receive. Nothing is sent. ---- */
  const calc = () => {
    const n = c.items.map(() => 0), on = c.extras.map(x => !!x[3]); let pick = 0, q = c.min || 1; /* an extra with a fourth value always counts */ const out = T('output', 'tot'), msg = T('pre', 'msg'); msg.hidden = true;
    const units = () => single ? q : n.reduce((a, b) => a + b, 0), money = v => c.cur + v.toLocaleString('en-US');
    const lines = () => { const u = units(), l = single ? [[c.items[pick][0] + (c.unit ? `, ${q} ${(q === 1 ? c.unit.slice(0, -1) : c.unit).toLowerCase()}` : ''), c.items[pick][1] * q]] : c.items.map((i, k) => [i[0] + ' × ' + n[k], i[1] * n[k], n[k]]).filter(i => i[2]); return l.concat(c.extras.map((x, k) => on[k] ? [x[0], x[1] * (x[2] ? u : 1)] : 0).filter(Boolean)); };
    const draw = () => { const l = lines(), sum = l.reduce((a, b) => a + b[1], 0); out.textContent = units() ? 'Together ' + money(sum) : 'Choose something first'; msg.textContent = `To ${e.name}\n\n` + l.map(x => `${x[0]}: ${x[1] ? money(x[1]) : 'free'}`).join('\n') + `\n\nTogether: ${money(sum)}`; send.disabled = !units(); };
    const step = (label, get, set, min) => { const v = T('b', 'v', String(get())), b = (t, d) => { const x = T('button', 'st', t); x.type = 'button'; x.setAttribute('aria-label', (d > 0 ? 'More: ' : 'Less: ') + label); x.onclick = () => { const w = get() + d; if (w < min || d > 0 && units() >= c.max) return; set(w); v.textContent = w; draw(); }; return x; }; v.setAttribute('aria-live', 'polite'); return add(T('span', 'stp'), b('−', -1), v, b('+', 1)); };
    const box = T('div', 'calc'), send = T('button', 'cta', 'See what the owner receives'); send.type = 'button'; send.onclick = () => { msg.hidden = false; msg.scrollIntoView({ block: 'nearest' }); };
    const row = (...k) => add(T('div', 'rw'), ...k), check = (type, name, text, price, f, yes, fixed) => { const l = T('label', 'rw'), i = T('input'); i.type = type; i.name = name; i.checked = yes; i.disabled = !!fixed; i.onchange = () => { f(i.checked); draw(); }; return add(l, i, T('span', 'gr', text), T('b', '', price)); };
    if (single) { box.append(...c.items.map((i, k) => check('radio', 'item', i[0], money(i[1]), () => { pick = k; }, !k))); if (c.unit) box.append(row(T('span', 'gr', c.unit), step(c.unit, () => q, v => { q = v; }, c.min || 1))); }
    else { n[0] = 1; box.append(...c.items.map((i, k) => row(T('span', 'gr', i[0]), T('b', '', money(i[1])), step(i[0], () => n[k], v => { n[k] = v; }, 0)))); }
    box.append(...c.extras.map((x, k) => check('checkbox', 'x' + k, x[0], x[1] ? money(x[1]) : 'free', v => { on[k] = v; }, on[k], x[3])), out, send, msg, T('p', 'hint', c.note + ' This is an example, so nothing is sent.')); draw(); return box;
  };
  const first = F.nav[0], P = {
    [first]: () => [T('h1', '', first), ...(F.pic ? [add(T('div', 'pp'), (({ src, ...o }) => window.PICSET(Object.assign(T('img'), o), src, '100vw'))(F.pic))] : []), ...F.offer.map(o => { const s = T('section', 'of'); return add(s, add(T('div'), T('h2', '', o.n), T('p', 'pr', o.p)), add(T('div'), T('p', '', o.t), li(o.f))); })],
    [F.nav[1]]: () => [T('h1', '', F.story[0]), add(T('section', 'rd'), ...F.story.slice(1).map(p => T('p', '', p)))],
    [F.nav[2]]: () => [T('h1', '', F.guide[0]), ...F.guide[1].map(([h, p]) => add(T('section', 'rd'), T('h2', '', h), T('p', '', p)))],
    Questions: () => [T('h1', '', 'People ask'), add(T('section', 'rd'), ...F.qa.map(([q, a], k) => { const d = add(T('details'), T('summary', '', q), T('p', '', a)); d.open = !k; return d; }))],
    [c.title]: () => [T('h1', '', c.title), add(T('section', 'rd'), calc())],
    'The plan': () => { const p = F.plan, b = T('a', 'cta', 'Back to Largus'); b.href = './#hero'; return [T('h1', '', 'The plan behind ' + e.name), add(T('section', 'rd'), T('p', '', 'This page is for you, not for the customers of this example. Every draft we make comes with a plan like this.')), sec('Who it is for', li(p.who)), sec('Words they may search', T('p', '', 'These are our own ideas. We check them with real search numbers before we build on them.'), li(p.words)), sec('The first month', li(p.first)), sec('What we need from the owner', li(p.need)), sec('Honestly', T('p', '', p.honest), b)]; }
  };
  const go = k => { for (const b of nav.children) { const on = b.dataset.k === k; if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); if (on) nav.scrollTo({ left: b.offsetLeft - 60 }); } const h = k === 'Home'; for (const n of home) n.hidden = !h; page.hidden = h; page.replaceChildren(...(h ? [] : P[k]())); if (!h) { const n = Object.keys(P), nx = n[n.indexOf(k) + 1]; if (nx) page.append(add(T('section', 'nx'), but(nx, 'Next: ' + nx, 'cta'))); const t = page.querySelector('h1'); t.tabIndex = -1; t.focus({ preventScroll: true }); } scrollTo({ top: 0, behavior: 'instant' }); };
  const but = (k, t, cls) => { const b = T('button', cls || '', t || k); b.type = 'button'; b.dataset.k = k; b.onclick = () => go(k); return b; };
  nav.append(but('Home'), ...Object.keys(P).map(k => but(k))); root.querySelector('.made').after(nav); nav.firstChild.setAttribute('aria-current', 'page');
  const more = add(T('section', 'more'), T('h2', '', 'Look around'), add(T('div', 'mg'), ...Object.keys(P).map(k => but(k)))); home.at(-1).after(more); home.push(more);
  if (e.id !== 'evergreen') for (const b of root.querySelectorAll('button.cta')) if (b.textContent === e.act) b.onclick = () => go(c.title);
};
