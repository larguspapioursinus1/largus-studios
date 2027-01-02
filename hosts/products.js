/* Products: one search over every card on the page. A heading without matches goes away with its cards. */
{
  const $ = i => document.getElementById(i), secs = [...document.querySelectorAll('[data-s]')], items = s => [...s.querySelectorAll('[data-k]')], own = e => (e.textContent + ' ' + e.dataset.k).toLowerCase();
  const find = () => {
    const words = $('s').value.toLowerCase().match(/[\p{L}\d]+/gu)?.filter(w => !/^(i|a|an|the|my|me|to|for|of|need|want|make|with|help)$/.test(w)) || []; let n = 0;
    for (const s of secs) { let here = 0; for (const e of items(s)) { const ok = words.every(w => own(e).includes(w.length > 4 ? w.replace(/s$/, '') : w)); if (!s.hasAttribute('data-all')) e.hidden = !ok; if (ok) here++; } s.hidden = !here; n += here; }
    if (words.length) $('more').open = true;
    $('none').hidden = !!n; $('n').textContent = words.length ? n === 1 ? '1 match' : n + ' matches' : '';
  };
  $('s').oninput = find; if (location.hash) { const e = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (e?.closest('details')) e.closest('details').open = true; e?.scrollIntoView(); }
}
