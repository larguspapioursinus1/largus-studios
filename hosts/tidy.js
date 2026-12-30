/* How Largus puts someone's words in order. He never adds or guesses facts: only capitals, spaces, commas and lists. */
globalThis.TIDY = (() => {
  const one = s => String(s ?? '').replace(/[ \t\u00a0]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/ +([,.;:!?])/g, '$1').replace(/([,;])(?=\p{L})/gu, '$1 ').replace(/([!?])\1+/g, '$1').trim();
  const calm = s => { const l = s.match(/\p{L}/gu) || []; return l.length > 8 && l.every(c => c === c.toUpperCase() && c !== c.toLowerCase()) ? s.toLowerCase() : s; }, up = s => s.replace(/^([^\p{L}\d]*)(\p{L})/u, (m, a, b) => a + b.toUpperCase());
  const I = s => s.replace(/(^|[\s(])i(?=(?:'m|’m|'ve|’ve|'ll|’ll)?[\s,.!?)]|$)/g, '$1I');
  const mail = s => /@|https?:|www\./.test(s), line = s => { const t = one(s).replace(/\n+/g, ' '); return mail(t) ? t : up(I(calm(t))); };
  const words = s => { const t = one(s).replace(/\n+/g, ' '); return t && (t === t.toLowerCase() || t === t.toUpperCase()) && !mail(t) ? t.toLowerCase().replace(/(^|[\s\-(&])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/ (And|Of|The|De|Van|Der|Den|En|Du|La|Le)(?= )/g, m => m.toLowerCase()) : t; };
  const place = s => words(s).replace(/,?\s+(nl|uk|usa|us)$/i, (m, c) => ', ' + c.toUpperCase());
  /* a list only when the person wrote one: separate lines, bullets, semicolons, or three short things with commas */
  const list = s => { let p = one(s).split(/\n+|;\s*|\s*[•·]\s*/).map(x => x.replace(/^[-–*]\s+|^\d+[.)]\s+/, '').trim()).filter(Boolean); if (p.length === 1 && !/[.!?]\s+\p{Lu}/u.test(p[0]) && !/\d,\d/.test(p[0])) { const c = p[0].replace(/[.]$/, '').split(/,\s+(?:and\s+)?/).filter(Boolean); if (c.length > 2 && c.every(x => x.split(' ').length <= 9)) p = c; else if (c.length === 2 && / and /.test(c[1]) && c.every(x => x.split(' ').length <= 9)) p = [c[0], ...c[1].split(/ and (.+)/).slice(0, 2)]; } return p.map(line); };
  const lower = s => /^\p{Lu}(\p{Ll}| )/u.test(s) && !/^(I|Dutch|English|French|German|Spanish|Instagram|TikTok|YouTube|WhatsApp)\b/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
  /* "2k", "2 thousand" and "1.5 million" are amounts, not a 2 */
  const amount = s => String(s ?? '').replace(/(\d) (?=\d{3}\b)/g, '$1').replace(/(\d[\d.,]*) ?(k|grand|thousand|duizend|mil|hundred|honderd|million|miljoen)\b/gi, (m, n, u) => { const x = Number(/^\d{1,3}(?:[.,]\d{3})+$/.test(n) ? n.replace(/[.,]/g, '') : n.replace(',', '.')); return Number.isFinite(x) ? String(Math.round(x * ({ k: 1e3, grand: 1e3, thousand: 1e3, duizend: 1e3, mil: 1e3, hundred: 100, honderd: 100 }[u.toLowerCase()] || 1e6) * 100) / 100) : m; });
  const per = s => /\b(?:a|per) (?:month|maand)\b/i.test(s || '') ? '' : /\b(?:a|an|per|each|every|one) (day|week|year)\b|\b(daily|weekly|yearly)\b|\bper (dag|jaar)\b/i.exec(s || '')?.slice(1).find(Boolean) || '';
  return { amount, per, line, words, place, list, lower };
})();
