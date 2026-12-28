/* Largus Barter. He matches what people give with what others need: two people, or a circle of three.
   It is plain counting, no AI, so every match can be explained. */
window.BARTER = (() => {
  const KINDS = ['Computers and websites', 'Repairs and tools', 'Moving and transport', 'Cooking and food', 'Hair and beauty', 'Cleaning', 'Garden', 'Lessons and language', 'Paperwork and letters', 'Photos and film', 'Clothes and sewing', 'Furniture and things', 'Music and events', 'Something else'];
  const low = s => (s || '').trim().toLowerCase(), near = (a, b) => low(a.town) && low(a.town).split(',')[0] === low(b.town).split(',')[0] ? 0 : 1, fits = (g, n) => g === n && g !== 'Something else';
  const ok = p => p && KINDS.includes(p.give) && KINDS.includes(p.need) && p.give !== p.need;
  const forMe = (me, list) => { const l = list.filter(ok), pairs = l.filter(p => fits(p.give, me.need) && fits(me.give, p.need)).sort((a, b) => near(me, a) - near(me, b)), rings = []; for (const a of l) if (fits(a.give, me.need)) for (const b of l) if (b !== a && fits(b.give, a.need) && fits(me.give, b.need)) rings.push([a, b]); rings.sort((x, y) => near(me, x[0]) + near(me, x[1]) - near(me, y[0]) - near(me, y[1])); return { pairs, rings }; };
  const all = list => { const l = list.filter(ok), pairs = [], rings = []; l.forEach((a, i) => l.forEach((b, j) => { if (i < j && fits(a.give, b.need) && fits(b.give, a.need)) pairs.push([a, b]); l.forEach((c, k) => { if (i < j && i < k && j !== k && fits(a.give, b.need) && fits(b.give, c.need) && fits(c.give, a.need)) rings.push([a, b, c]); }); })); return { pairs, rings }; };
  /* reads the sign-up emails back, for the desk of the person who introduces people */
  const read = t => t.split(/(?=Largus Community sign-up)/).filter(x => /^Largus Community sign-up/.test(x)).map(x => { const g = k => (x.match(new RegExp('^' + k + ': *(.+)$', 'mi')) || [])[1]?.trim() || ''; return { name: g('name'), town: g('town'), give: g('I give'), giveText: g('what exactly'), need: g('I need'), needText: g('what I need exactly'), reach: g('reach me'), wants: g('I want to') }; });
  return { KINDS, forMe, all, read, ok };
})();
