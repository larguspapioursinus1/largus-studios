/* Largus Probator 2: he helps while someone is still on the page. Three versions, only with ?probator=1, 2 or 3.
   1 Whisper: one line and one button.  2 Guide: a card with choices, and he points at the nearest working button.
   3 Hands-on: he makes the page calmer himself, says so, and can put it back.
   Each visitor can also adjust the page to his own taste: with the Adjust button, in his own words to Largus,
   or because Probator notices it (zooming in, asking to hear it again). It lasts until the page closes.
   He changes only this open page. He never fills in, sends or deletes anything. */
globalThis.PROBATOR = (() => {
  const mode = +(location.search.match(/[?&]probator=([123])\b/) || [])[1] || 0; if (!mode) return null;
  const WAIT = 10000 /* for trying out; 30000 for real visitors */, GAP = 8000, MOST = 6, done = new Set(); let api, box = null, last = -GAP, shown = 0, quiet = false, idle = Date.now(), dead = [], turns = [], y0 = scrollY, dir = 0;
  const el = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
  document.head.append(el('style', { textContent: `
#pb{position:fixed;z-index:20;left:50%;top:68px;transform:translateX(-50%);width:min(440px,calc(100vw - 24px));background:#080d14;color:#fff;border:2px solid #facc15;border-radius:12px;padding:12px 14px;font:16px/1.4 Inter,system-ui,sans-serif;box-shadow:0 8px 30px #0006}
#pb.flow{position:static;transform:none;width:100%;margin-top:18px;box-shadow:none}#pb p{margin:0;color:#fff;font-size:16px}#pb small{display:block;color:#facc15;font-size:14px;font-weight:600;margin-bottom:2px}
#pb div{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#pb button{font:inherit;font-weight:600;font-size:15px;min-height:44px;padding:0 14px;border-radius:6px;border:1px solid #4a5664;background:none;color:#fff;cursor:pointer}#pb button.y{background:#fff;color:#080d14;border-color:#fff}
#pb.v1{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 14px}#pb.v1 p{flex:1}#pb.v1 small{display:none}#pb.v1 div{margin:0;flex-wrap:nowrap}#pb.v1 button.n{width:44px;padding:0;font-size:20px;border:0}#pb :focus-visible{outline:3px solid #7dd3fc;outline-offset:2px}
#pbar{position:fixed;z-index:6;right:10px;flex-direction:row-reverse;top:66px;display:flex;gap:8px}#pbar button{font:600 15px/1 Inter,system-ui,sans-serif;min-height:44px;padding:0 14px;border-radius:22px;border:2px solid #facc15;background:#080d14;color:#fff;cursor:pointer}
#adj{position:fixed;z-index:21;left:50%;top:64px;transform:translateX(-50%);width:min(440px,calc(100vw - 20px));max-height:calc(100dvh - 76px);overflow:auto;background:#080d14;color:#fff;border:2px solid #facc15;border-radius:12px;padding:14px;font:16px/1.35 Inter,system-ui,sans-serif}#adj h2{font-size:21px;margin:0 0 4px;color:#fff}#adj p{margin:0 0 10px;color:#c5d0da;font-size:15px}#adj div{display:grid;gap:8px}#adj button{font:inherit;font-weight:600;color:#fff;background:#1a232f;border:1px solid #4a5664;border-radius:8px;min-height:46px;padding:6px 12px;display:flex;justify-content:space-between;align-items:center;gap:12px;text-align:left;cursor:pointer}#adj button[aria-checked]:after{content:"Off";color:#b9c5d0}#adj button[aria-checked=true]{background:#fff;color:#080d14}#adj button[aria-checked=true]:after{content:"On";color:#080d14}#adj .z{justify-content:center;margin-top:10px;width:100%}#adj :focus-visible{outline:3px solid #7dd3fc;outline-offset:2px}.tip button{font:inherit;font-weight:600;background:none;border:0;padding:10px 0;color:inherit;text-decoration:underline;cursor:pointer}
.big1 #talk .r{zoom:.84}.calm #pbar{top:auto;bottom:calc(98px + env(safe-area-inset-bottom,0px))}.tour #pbar{display:none}#adjt{display:block}
.big1 main .sec,.big1 .hero .t,.big1 footer,.big1 #talk,.big1 #q{zoom:1.2}
.strong{--ink:#000;--dim:#1d242c;--line:#5b6570;--soft:#fff}.strong .hero img{filter:brightness(.45)}.strong .note,.strong .tip,.strong #ack{color:#1d242c!important}.strong .btn.o{border-color:#000;border-width:2px}.strong #map .o,.strong #qa .o,.strong #spot .o,.strong #vwbar .o,.strong #hi .o{border-color:#fff}.strong #see,.strong .pick button{color:#fff}
.still *{animation:none!important;transition:none!important}html:has(.still){scroll-behavior:auto}.still canvas{visibility:hidden}
.calm #barterbot,.calm #how,.calm #plan,.calm header a,.calm #cards>:nth-child(n+2),.calm .big>:nth-child(n+2),.calm .hero a.btn{display:none}.calm #cards,.calm .big{display:block}.calm #cards>*{width:100%;max-width:560px}.calm .in{font-size:19px}.calm *{animation:none!important}` }));
  const point = e => { if (!e) return; const o = e.style.outline, f = e.style.outlineOffset; e.style.outline = '4px solid #facc15'; e.style.outlineOffset = '4px'; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); setTimeout(() => { e.style.outline = o; e.style.outlineOffset = f; }, 5000); };
  const near = (from, x, y) => { const d = from.ownerDocument, w = d.defaultView, root = from.closest('dialog') || d; let best = null, m = 1e9; for (const b of root.querySelectorAll('button,a[href]')) { if (b.closest('#pb,#pbar') || b.closest('dialog') !== from.closest('dialog')) continue; const r = b.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > w.innerHeight || r.right < 0 || r.left > w.innerWidth || !b.checkVisibility?.({ visibilityProperty: true })) continue; const q = d.elementFromPoint(Math.max(1, Math.min(w.innerWidth - 2, r.x + r.width / 2)), Math.max(1, Math.min(w.innerHeight - 2, r.y + r.height / 2))); if (q && !b.contains(q)) continue; const k = Math.hypot(x - Math.max(r.left, Math.min(x, r.right)), y - Math.max(r.top, Math.min(y, r.bottom))); if (k < m) { m = k; best = b; } } return best; };
  const label = b => { const t = (b.querySelector('b') || b).textContent.trim().replace(/\s+/g, ' ') || b.getAttribute('aria-label') || 'this button'; return t.length > 34 ? t.slice(0, 32).trim() + '…' : t; };
  const close = () => { box?.remove(); box = null; };
  /* choices: [text, what happens]. The first one is the advice. */
  function show(key, line, choices, inside) {
    if (quiet || box || adj || !api || shown >= MOST || done.has(key) || Date.now() - last < GAP || (api.busy() && !key.startsWith('like'))) return false; done.add(key); shown++; last = Date.now(); api.rec('Probator helped: ' + line);
    const use = (t, f) => () => { api.rec('chose “' + t + '”'); close(); idle = last = Date.now(); f(); };
    const list = mode === 1 ? choices.slice(0, 1) : choices, b = list.map(([t, f], n) => el('button', { type: 'button', textContent: t, className: n ? '' : 'y', onclick: use(t, f) }));
    b.push(mode === 1 ? el('button', { type: 'button', className: 'n', textContent: '×', ariaLabel: 'Close this tip', onclick: close }) : el('button', { type: 'button', textContent: 'No help, thanks', onclick: () => { quiet = true; api.rec('wants no help'); close(); } }));
    box = el('div', { id: 'pb', className: 'v' + mode + (inside ? ' flow' : '') }, el('p', {}, el('small', { textContent: 'Probator' }), line), el('div', {}, ...b)); box.setAttribute('role', 'status'); if (inside?.id === 'rep') inside.after(box); else (inside || api.top()).append(box); shut(); if (inside) box.scrollIntoView({ block: 'nearest' }); return true;
  }
  const bar = el('div', { id: 'pbar' }, el('button', { type: 'button', id: 'adjust', textContent: 'Adjust', onclick: () => panel() }));
  const full = () => { document.body.classList.remove('calm'); document.getElementById('calm')?.remove(); api.rec('put the whole page back'); };
  const calm = () => { if (document.body.classList.contains('calm')) return; document.body.classList.add('calm'); bar.append(el('button', { type: 'button', id: 'calm', textContent: 'Show everything', onclick: full })); scrollTo({ top: 0, behavior: 'instant' }); };
  /* ---- what someone likes. [name, is it on, switch it, the words that ask for it] ---- */
  const flip = c => on => document.body.classList.toggle(c, on), has = c => () => document.body.classList.contains(c);
  const LIKE = {
    big: ['Bigger text', has('big1'), flip('big1'), /(big|larg)(ger)? (text|letters|font)|(text|letters).*(small|bigger|larger)|can('?t|not) read|too small|zoom/],
    calm: ['Calmer page', has('calm'), on => on ? calm() : full(), /calm|too much|too (busy|full)|simpl(er|ify)|less on/],
    slow: ['Slower voice', () => api.rate() < 1, on => api.rate(on ? .82 : 1), /slow(er|ly)|too fast|(speak|talk).*slow/],
    mute: ['Voice off, text only', () => !api.voice(), on => api.voice(!on), /be quiet|silent|silence|mute|voice off|no voice|stop talking|only text|text only/],
    strong: ['Stronger contrast', has('strong'), flip('strong'), /contrast|too (light|pale|dim)|clearer (text|colou?rs)/],
    still: ['Less movement', has('still'), flip('still'), /less mov|stop.*(mov|animat)|dizzy|animation/],
  };
  let adj = null; const shut = () => { adj?.remove(); adj = null; };
  const set = (k, on) => { if (LIKE[k][1]() === on) return; LIKE[k][2](on); api.rec((on ? 'switched on: ' : 'switched off: ') + LIKE[k][0]); };
  function panel() {
    close(); if (adj) { shut(); return; } const row = Object.keys(LIKE).map(k => { const b = el('button', { type: 'button', textContent: LIKE[k][0], onclick: () => { set(k, !LIKE[k][1]()); b.setAttribute('aria-checked', LIKE[k][1]()); } }); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', LIKE[k][1]()); return b; });
    const all = el('button', { type: 'button', className: 'z', textContent: 'Put everything back', onclick: () => { for (const k in LIKE) set(k, false); shut(); } }), ok = el('button', { type: 'button', className: 'z', textContent: 'Done', onclick: shut });
    adj = el('div', { id: 'adj' }, el('h2', { textContent: 'The way you like it' }), el('p', { textContent: 'It changes right away, only for you, until you close the page.' }), el('div', {}, ...row), ok, all); adj.setAttribute('role', 'group'); adj.setAttribute('aria-label', 'Adjust the page'); api.top().append(adj); row[0].focus();
  }
  /* In his own words: “bigger text”, “speak slower”, “that is too much”. “Normal voice” or “put it back” undoes. */
  const want = s => {
    if (!api || s.length > 60 || /\b(website|page for|my (shop|business|site|customers|guests)|price|cost|pay|dollars?|a month)\b|[$€£]|^(i|we) (run|own|sell|rent|make|offer|teach)\b|^(i|we) have an?\b/.test(s)) return false;
    if (/put (it|everything) back|undo|back to normal|^normal/.test(s)) { for (const k in LIKE) set(k, false); return 'All back'; }
    if (/^(adjust|settings|preferences)/.test(s)) { panel(); return 'Choose'; }
    const k = Object.keys(LIKE).find(k => LIKE[k][3].test(s)); if (!k) return false; if (LIKE[k][1]()) return 'Already on'; set(k, true); return 'Done';
  };
  /* He notices it. Hands-on does it and says so, the others ask first. */
  const notice = (k, did, ask) => { if (!api || LIKE[k][1]()) return; const n = LIKE[k][0]; if (mode === 3) { if (show('like ' + k, did, [['Good', () => { }], ['Put it back', () => set(k, false)]])) set(k, true); } else show('like ' + k, ask, [[n, () => set(k, true)], ['More choices', panel]]); };
  let again = 0; document.addEventListener('click', e => { if (e.target.id === 'again' && e.target.textContent === 'Pause' && ++again === 2) setTimeout(() => { last = -GAP; notice('slow', 'You wanted to hear it again, so Largus speaks a little slower now.', 'Shall Largus speak a little slower?'); }, 50); });
  visualViewport?.addEventListener('resize', () => { if (visualViewport.scale > 1.25) notice('big', 'You zoomed in, so I made the text bigger.', 'Is the text too small?'); });
  const much = key => { if (document.body.classList.contains('calm') || done.has(key)) return; if (mode === 3) { if (show(key, 'I made the page shorter, with one thing at a time. The rest is not gone.', [['Good', () => { }], ['Put it back', full]])) calm(); } else show(key, 'Is it a lot at once? I can show one thing at a time.', [['Make it calmer', calm], ['Show me the map', () => api.map()]]); };
  const onTap = (from, x, y) => {
    const n = Date.now(); dead = dead.filter(t => n - t < 12000); dead.push(n); if (dead.length < 2) return; const b = near(from, x, y); if (!b) return; const t = label(b), ok = show('dead ' + api.at(), mode === 1 ? `Nothing to tap there. Try “${t}”.` : `Nothing happens there. “${t}” is the nearest button that works.`, [['Show me', () => point(b)], ['Show me the map', () => api.map()]]); if (ok) { dead = []; if (mode > 1) point(b); }
  };
  const stuck = () => {
    const q = api.question(); if (q) {
      if (q.k === 'done') return; if (q.full) { show('next ' + q.k, 'Finished? Then tap Next.', [['Next', q.next]], q.box); return; }
      if (!q.field) { show('q ' + q.k, 'Not sure? Choose what comes closest. You can change it at the end.', [['All right', () => { }]], q.box); return; }
      const c = q.k === 'place' ? [['I will fill it in', () => q.field.focus()]] : [['Skip this one', q.next], ['I will fill it in', () => q.field.focus()]]; show('q ' + q.k, q.k === 'name' ? 'Use the name your customers know. No name yet? Leave it empty.' : q.field.placeholder ? `For example: ${q.field.placeholder.replace(/\.$/, '')}.${q.k === 'place' ? '' : ' You can also leave it empty.'}` : 'You can leave this empty.', c, q.box); return;
    }
    const n = api.talk(); if (n) { const ok = show('talk ' + n.at, `Not sure what to choose? Next I suggest “${n.name}”.`, [[n.name, n.go], ['Show me the map', () => api.map()]], n.box); if (ok && mode === 3) point(n.chip()); }
  };
  for (const t of ['pointerdown', 'keydown', 'input', 'wheel', 'touchmove']) addEventListener(t, () => { idle = Date.now(); }, { passive: true, capture: true });
  addEventListener('scroll', () => { const d = scrollY - y0; if (Math.abs(d) < 350) return; const s = Math.sign(d), n = Date.now(); y0 = scrollY; if (s === dir || !api || api.guided()) { dir = s; return; } dir = s; turns = turns.filter(t => n - t < 25000); turns.push(n); if (turns.length > 3) { turns = []; much('scroll'); } }, { passive: true });
  setInterval(() => { if (api && !document.hidden && api.busy()) { idle = Date.now(); return; } if (api && !document.hidden && Date.now() - idle > WAIT) stuck(); }, 1000);
  return { mode, start: a => { api = a; document.body.append(bar); const t = document.querySelector('#ask .tip'); t?.append(' ', el('button', { type: 'button', textContent: 'Adjust the page', onclick: panel })); document.querySelector('#talk .lost')?.after(el('button', { type: 'button', className: 'lost', id: 'adjt', textContent: 'Adjust the page to your taste', onclick: panel })); }, want, tap: onTap, close: () => { close(); shut(); }, on: (k, d) => { if (k === 'unknown') setTimeout(() => show('unknown', 'Largus has no answer to that yet. Jawad can answer you himself.', [['Email my question', () => api.mail()], ['Common questions', () => api.ask()]]), 1200); if (k === 'toomuch') { done.delete('told'); last = -GAP; much('told'); } } };
})();
