/* The Keeper: the maintenance bot. He checks pages and records himself, without Claude and without internet. */
window.Keeper = {
  /* s: ok, fix (Studio can repair it), you (only the owner knows) */
  page(html, c) {
    const d = new DOMParser().parseFromString(html, 'text/html'), t = d.body.textContent.replace(/\s+/g, ' '), r = [], add = (s, x) => r.push({ s, x }), all = q => [...d.querySelectorAll(q)];
    const holes = [...new Set((t.match(/\[[^\]]{3,160}\]/g) || []))]; holes.length ? add('you', 'Still to fill in: ' + holes.join(' ')) : add('ok', 'No open places left.');
    html.length > 30000 ? add('fix', 'The page has ' + html.length.toLocaleString('en') + ' characters; 30,000 is the most.') : add('ok', html.length.toLocaleString('en') + ' characters, within 30,000.');
    const base = [[/^<!doctype html/i.test(html.trim()), 'a doctype'], [d.title.trim(), 'a title'], [d.querySelector('meta[name=viewport]'), 'the setting for phones'], [all('h1').length === 1, 'exactly one main heading'], [d.documentElement.lang, 'the language of the page']].filter(x => !x[0]).map(x => x[1]); base.length ? add('fix', 'Missing: ' + base.join(', ') + '.') : add('ok', 'Title, main heading, language and phone setting are there.');
    const out = all('script,form,iframe,object,embed,link[rel=stylesheet]').length + all('img').filter(i => !/^(photo:\d+|data:)/.test(i.getAttribute('src') || '')).length + (/@import|url\(\s*['"]?https?:/i.test(html) ? 1 : 0); out ? add('fix', 'It uses scripts, forms or files from elsewhere (' + out + ').') : add('ok', 'Safe: no scripts, forms or outside files.');
    const alt = all('img').filter(i => !i.getAttribute('alt')).length + all('svg').filter(s => s.getAttribute('role') === 'img' && !s.getAttribute('aria-label')).length; alt ? add('fix', alt + ' pictures have no description for blind visitors.') : add('ok', 'Every picture has a description.');
    const dead = all('a[href^="#"]').filter(a => a.getAttribute('href').length > 1 && !d.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)))).length; dead ? add('fix', dead + ' links go nowhere.') : add('ok', 'Every link on the page arrives.');
    const contact = all('a[href^="mailto:"],a[href^="tel:"],a[href*="wa.me"]').length || /\[[^\]]*(e-?mail|phone|whatsapp|number)[^\]]*\]/i.test(t); contact ? add('ok', 'There is a way to reach you.') : add('fix', 'There is no way to reach you.');
    if (all('a[href*="example.com"]').length) add('you', 'The contact button still goes to an example address.');
    const big = t.match(/\b(the best|world[- ]class|number one|#1|unbeatable|guaranteed?|perfect for everyone|only \d+ (left|rooms? left)|book now before|selling fast)\b/i); big ? add('fix', 'A claim you cannot prove or a push: “' + big[0] + '”.') : add('ok', 'No boasting and no pressure.');
    const brand = t.match(/\b(waldorf|astoria|hilton|marriott|ritz|hyatt|four seasons|airbnb)\b/i); brand ? add('fix', 'It names another brand: “' + brand[0] + '”.') : add('ok', 'No other brand is used.');
    /★|⭐|\b5 stars\b/i.test(t) ? add('you', 'There are stars or reviews. Keep only real ones, with permission.') : add('ok', 'No invented reviews.');
    if (c?.kind === 'stay') { const p = String(c.facts?.price || '').match(/\d+/)?.[0]; if (p) t.replace(/(\d),(?=\d{3})/g, '$1').includes(p) ? add('ok', 'Your price of $' + p + ' is on the page.') : add('fix', 'Your price of $' + p + ' is not on the page.'); /permit|licen[cs]e|certificate|registration/i.test(t) ? add('ok', 'There is a place for your permit number.') : add('fix', 'There is no place for the permit number.'); /tax/i.test(t) ? add('ok', 'Taxes are mentioned.') : add('fix', 'Taxes are not mentioned.'); }
    return r;
  },
  /* The records of a company. Returns what to mend. */
  books(c, items) {
    const r = [], mend = [], add = (s, x) => r.push({ s, x }), stuck = items.filter(i => i.state === 'work'), broken = items.filter(i => ['wait', 'yes'].includes(i.state) && !i.text && !i.html), old = items.filter(i => i.state === 'yes' && i.html && Date.now() - i.on > 30 * 864e5), wait = items.filter(i => i.state === 'wait' && Date.now() - i.at > 7 * 864e5);
    for (const i of stuck.concat(broken)) mend.push([i.id, { state: 'todo' }]); add(mend.length ? 'fixed' : 'ok', mend.length ? mend.length + ' pieces of work were stuck or empty. They are back in line.' : 'No work is stuck.');
    old.length ? add('you', 'Your website is over 30 days old. Check the prices, times and photos, and tap Change it if something moved.') : add('ok', 'No approved page is older than 30 days.'); wait.length ? add('you', wait.length + ' pieces have waited over a week for your decision.') : add('ok', 'Nothing has waited longer than a week.');
    return { r, mend };
  }
};
