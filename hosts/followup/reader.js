/* Largus Follow-Up, reading and writing. Reads the text of an audit report and proposes audit points,
   writes letters and reports from what is in the file, and answers questions in plain words.
   It works with rules that can be read here, not with a language model: it cannot invent a fact.
   Whatever it proposes is a draft until a person says yes. */
{
  const LF = globalThis.LF, { KINDS, PROOF, STATES, fmt } = LF;

  /* ---- reading ---- */
  const WORDS = {
    documents: /\b(no|without|missing|lack of|absence of|not (provided|presented|seen|produced|available)|unsupported|unsubstantiated|unvouched|not substantiated)\b[^.]{0,60}\b(documents?|documentation|receipts?|vouchers?|invoices?|records?|evidence|files?|support)|supporting documents?|unsupported expenditure|\b(obtain|retain|keep|provide|locate|attach|present|file)\w*\b[^.]{0,40}\b(receipts?|vouchers?|invoices?|documents?|documentation|evidence)\b/gi,
    reconcile: /reconcil\w*|unreconciled|does? not agree|did not agree|differences? between|discrepanc\w*|variance between|suspense account/gi,
    late: /\b(overdue|outstanding|late|not (been )?(submitted|tabled|prepared|laid)|backlog|failed to submit)\b[^.]{0,70}\b(accounts?|statements?|reports?|returns?)|(accounts?|statements?|reports?)[^.]{0,50}\b(not (been )?submitted|in arrears|outstanding|overdue)/gi,
    overpaid: /overpa(id|y\w*)|paid (twice|in excess|more than)|duplicate payments?|excess payments?|salary[^.]{0,30}(resign|terminat|left)/gi,
    contract: /\b(contracts?|contractors?|variations?|guarantees?|performance (bond|security)|completion|delayed (works|projects?)|abandoned|cost overruns?)\b/gi,
    uncollected: /uncollected|arrears of revenue|revenue arrears|tax arrears|receivables?|not collected|unpaid (fees|rent|taxes|loans)|owed to the/gi,
    assets: /\b(idle|fixed assets?|asset registers?|inventor(y|ies)|vehicles?|equipment|obsolete|stock ?counts?|not in use|could not be located)\b/gi,
    buying: /procure\w*|tender\w*|single[- ]sourc\w*|direct contract\w*|quotations?|split\w* (of )?(orders?|contracts?|purchases?)|without competition/gi,
    systems: /\b(passwords?|user access|access rights|backups?|software|information systems?|cyber\w*|IT (controls?|systems?)|disaster recovery)\b/gi
  };
  const SHOULD = /\b(should|must|recommend\w*|is advised|are advised|needs? to|ought to|is required to|are required to|is urged|are urged|we expect)\b/i, WEIGHT = { documents: 2, reconcile: 3, late: 3, overpaid: 3, uncollected: 3, buying: 1.6, systems: 2, assets: 1.5, contract: 1 };
  const CUR = { 'J$': 'JMD', JMD: 'JMD', 'TT$': 'TTD', TTD: 'TTD', 'G$': 'GYD', GYD: 'GYD', 'BDS$': 'BBD', BBD: 'BBD', 'BZ$': 'BZD', BZD: 'BZD', 'B$': 'BSD', BSD: 'BSD', 'EC$': 'XCD', XCD: 'XCD', RWF: 'RWF', FRW: 'RWF', 'US$': 'USD', USD: 'USD', SRD: 'SRD', HTG: 'HTG', EUR: 'EUR', '€': 'EUR', $: '' };
  function amounts(t) {
    const out = [], re = /(J\$|TT\$|G\$|BDS\$|BZ\$|EC\$|US\$|B\$|€|\$|\b(?:JMD|TTD|GYD|BBD|BZD|BSD|XCD|RWF|FRW|USD|SRD|HTG|EUR)\b)\s?(\d[\d,. ]*\d|\d)\s*(billion|million|thousand|bn|mn|m|k)?\b/gi; let m;
    while (m = re.exec(t)) { const n = LF.num(m[2].replace(/ /g, '')), f = { billion: 1e9, bn: 1e9, million: 1e6, mn: 1e6, m: 1e6, thousand: 1e3, k: 1e3 }[(m[3] || '').toLowerCase()] || 1; if (n) out.push({ n: Math.round(n * f * 100) / 100, cur: CUR[m[1].toUpperCase()] ?? CUR[m[1]] ?? '', raw: m[0].trim() }); }
    return out;
  }
  function kindOf(t) {
    const s = {}; for (const k in WORDS) { const m = t.match(WORDS[k]); if (m) s[k] = { v: m.length * WEIGHT[k], words: [...new Set(m.map(x => x.toLowerCase().trim()))].slice(0, 4) }; }
    const b = Object.entries(s).sort((a, c) => c[1].v - a[1].v)[0]; return b ? { kind: b[0], words: b[1].words, sure: !Object.entries(s)[1] || b[1].v > 1.4 * (Object.values(s).map(x => x.v).sort((a, c) => c - a)[1] || 0) } : { kind: 'other', words: [], sure: false };
  }
  const NUMBER = /^\s*(?:(?:recommendation|finding|observation|paragraph|para|rec)\s*(?:no\.?|#)?\s*)?(?:(\d{1,3}(?:\.\d{1,3}){1,3})[.):–-]?\s+|(\d{1,3}|[a-z]|[ivx]{1,4})\s*[.):–-]\s+)/i;
  /** Cuts a report into pieces and keeps the pieces in which the auditor asks for something. */
  function readReport(src, today) {
    const t = String(src).replace(/\r\n?/g, '\n').replace(/-\n(?=[a-z])/g, '').slice(0, 400000), blocks = []; let cur = null, heading = '';
    for (const raw of t.split('\n')) { const l = raw.trim(); if (!l) { if (cur) { blocks.push(cur); cur = null; } continue; } const no = l.match(NUMBER), bullet = /^[•●▪*–-]\s+/.test(l), head = l.length < 90 && !/[.;:,]$/.test(l) && !no && !bullet && /^[A-Z]/.test(l) && !SHOULD.test(l); if (head && !cur) { heading = l; continue; } if (no || bullet) { if (cur) blocks.push(cur); cur = { no: no ? no[1] || no[2] : '', head: heading, t: l.replace(NUMBER, '').replace(/^[•●▪*–-]\s+/, '') }; } else if (cur) cur.t += ' ' + l; else cur = { no: '', head: heading, t: l }; }
    if (cur) blocks.push(cur); const out = [];
    blocks.forEach((b, i) => {
      if (!SHOULD.test(b.t) || b.t.length < 25) return; const sent = b.t.match(/[^.!?]+(?:\.(?=\d)[^.!?]+)*[.!?]*/g) || [b.t], ask = sent.filter(x => SHOULD.test(x)).join(' ').trim(), before = b.t.length < 220 && blocks[i - 1] && !SHOULD.test(blocks[i - 1].t) && blocks[i - 1].head === b.head ? blocks[i - 1].t : '', all = [b.head, before, b.t].join(' '), k = kindOf(all), am = amounts(all), top = am.sort((x, y) => y.n - x.n)[0];
      let title = ask.replace(/^(accordingly|therefore|as such|in this regard|consequently),?\s*/i, '').replace(/^(we|the auditor general|audit|the office)\s+(strongly )?recommends?\s+(that\s+)?/i, '').replace(/^it is recommended that\s+/i, '').replace(/^that\s+/i, '').replace(/\s+/g, ' ').trim(); title = title[0]?.toUpperCase() + title.slice(1); if (title.length > 110) title = title.slice(0, 110).replace(/\s\S*$/, '') + '…';
      const w = all.match(/within\s+(\d{1,3}|one|two|three|six|twelve)\s+(day|week|month)s?/i), by = all.match(/\b(?:by|before|no later than)\s+(\d{1,2}(?:st|nd|rd|th)?\s+[A-Z][a-z]+,?\s+\d{4}|[A-Z][a-z]+\s+\d{1,2},?\s+\d{4})/); let due = ''; if (by) due = LF.date(by[1].replace(/(\d)(st|nd|rd|th)/, '$1')); else if (w) due = LF.addDays(today, ({ one: 1, two: 2, three: 3, six: 6, twelve: 12 }[w[1].toLowerCase()] || +w[1]) * { day: 1, week: 7, month: 30 }[w[2].toLowerCase()]);
      const year = (all.match(/\b(20\d\d)\s?[\/–-]\s?(?:20)?(\d\d)\b/) || [])[0] || (all.match(/\b20\d\d\b/) || [])[0] || '', risk = top && top.n >= 1e8 || /\b(serious|significant|urgent|immediately|material|persistent|repeated)\b/i.test(all) ? 'high' : top && top.n < 1e6 ? 'low' : 'medium';
      out.push({ no: b.no, title, text: (before ? before + ' ' : '') + b.t, head: b.head, kind: k.kind, words: k.words, sure: k.sure, amount: top ? top.n : null, cur: top ? top.cur : '', raw: top?.raw || '', others: am.length - (top ? 1 : 0), due, year: year.replace(/\s/g, ''), risk });
    });
    return out;
  }

  /* ---- writing. Every sentence comes from the file. Empty places stay visible as [ … ]. ---- */
  const nice = d => d ? new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '[ date ]', who = (s, id) => s.people[id]?.name || '[ name ]', list = l => l.map(x => '- ' + x).join('\n');
  const seal = s => `Log: ${s.log.length} entries, code ${LF.short(s.head)}`;
  const WRITE = {
    reply: { name: 'Answer to the auditor', about: 'For one point: what was wrong, what is done, what is still open', one: true, make: (s, d, p) => { const m = LF.missing(p), done = p.steps.filter(x => x.done), good = p.proof.filter(x => x.ok === 'yes'); return `${s.org}\n${nice(d)}\n\nTo: the auditor\nAbout: ${p.id}, ${p.title}${p.source ? '\nReport: ' + p.source : ''}\n\n${p.text ? 'You found:\n' + p.text + '\n\n' : ''}Where we stand: ${STATES[p.state].name.toLowerCase()}.\nResponsible: ${p.owner ? who(s, p.owner) : 'nobody yet'}. Ready by: ${nice(p.due)}.${p.moved ? ` The date was moved ${p.moved === 1 ? 'once' : p.moved + ' times'}.` : ''}\n\nThe cause\n${p.cause || '[ not established yet ]'}\n\nWhat we did\n${done.length ? list(done.map(x => `${x.t} (${nice(x.done)})`)) : '- Nothing is finished yet.'}\n\nProof you can see\n${good.length ? list(good.map(x => `${PROOF[x.type]}: ${x.name}, checked by ${who(s, x.checker)}${x.print ? ', fingerprint ' + LF.short(x.print) : ''}`)) : '- No proof has been checked yet.'}\n${p.amount ? `\nThe amount\n- In question: ${fmt(p.amount, p.cur)}\n${list(Object.entries(p.money).map(([k, v]) => `${LF.MONEY[k]}: ${fmt(v, p.cur)}`)) || '- Nothing is explained yet.'}\n` : ''}\nWhat is still open\n${p.state === 'closed' ? '- Nothing.' : m.length ? list(m) : '- The approval.'}\n\nHow we will know that it stays fixed\n${p.stay || '[ not agreed yet ]'}\n\n[ name and signature ]\n\n${seal(s)}`; } },
    committee: { name: 'Page for the committee', about: 'One page with honest numbers, also when they are not good', make: (s, d) => { const f = LF.figures(s, d), top = Object.values(s.points).filter(p => LF.late(p, d)).sort((a, b) => a.due < b.due ? -1 : 1).slice(0, 8); return `${s.org}\nAudit points on ${nice(d)}\n\n${f.fixed} of ${f.all} points are fixed (${f.rate ?? 0}%).\n\n- Still open: ${f.open}, of which ${f.late} late\n- Waiting for approval: ${f.waiting}\n- Without a responsible person: ${f.nobody}\n- Risk accepted, so not fixed: ${f.accepted}\n- Seen before or opened again: ${f.again}\n- Date moved to later: ${f.moved}${f.median === null ? '' : `\n- Half of the fixed points took ${f.median} days or less`}\n\nMoney in question${Object.entries(f.money).map(([c, m]) => `\n${c}: ${fmt(m.total)} in total. Received back ${fmt(m.recovered)}, put right in the records ${fmt(m.corrected)}, proven after all ${fmt(m.proven)}, written off ${fmt(m.off)}, not explained yet ${fmt(m.open)}.`).join('') || '\nNo amounts were filled in.'}\n\nOldest late points\n${top.length ? list(top.map(p => `${p.id}, ${p.title}: ${LF.daysBetween(p.due, d)} days late, ${p.owner ? who(s, p.owner) : 'nobody responsible'}`)) : '- None.'}\n\nHow to read this\nAn amount in question is not a loss. A point counts as fixed only after somebody who did not work on it has approved the proof.\n\n${seal(s)}`; } },
    reminder: { name: 'Friendly reminders', about: 'One short message for each person with late or waiting work', make: (s, d) => { const by = {}; for (const { p, next } of LF.today(s, d, '')) if (p.owner && p.state !== 'submitted') (by[p.owner] ||= []).push({ p, next }); return Object.entries(by).map(([id, l]) => `To: ${who(s, id)}\n\nHello ${who(s, id).split(' ')[0]},\n\nThese points are waiting for you:\n${list(l.slice(0, 6).map(({ p, next }) => `${p.id}, ${p.title}. ${p.due ? LF.late(p, d) ? `It was due on ${nice(p.due)}.` : `Ready by ${nice(p.due)}.` : ''} Next: ${next}`))}${l.length > 6 ? `\n…and ${l.length - 6} more.` : ''}\n\nAre you stuck? Tell me what you need. That helps more than a new date.\n\n[ your name ]`).join('\n\n----------\n\n') || 'Nobody has open work at the moment.'; } },
    request: { name: 'Ask a supplier for papers', about: 'For one point: a polite letter that accuses nobody', one: true, make: (s, d, p) => `${s.org}\n${nice(d)}\n\nTo: [ supplier ]\nAbout: copies for our records, ${p.id}\n\nDear [ name ],\n\nWe are putting our records in order${p.year ? ' for ' + p.year : ''}. We cannot find these papers on our side:\n${list(p.need.filter(n => !p.proof.some(x => x.type === n && x.ok === 'yes')).filter(n => ['invoice', 'contract', 'receipt', 'letter'].includes(n)).map(n => PROOF[n])) || '- [ which papers ]'}\n\nCould you send us a copy before [ date ]? If you think that we already have them, please tell us when and to whom they were sent.\n\nThis is a question about our own records, not about your work.\n\nThank you for your help.\n\n[ name, job and phone number ]` },
    pilot: { name: 'Pilot result', about: 'Compares the start with today, for the decision after 90 days', make: (s, d) => { const f = LF.figures(s, d), start = s.log[0]?.day, half = s.log.length ? LF.addDays(start, 30) : d, mid = LF.replay(s.log.filter(e => e.day <= half)).state, g = LF.figures(mid, half), early = LF.daysBetween(start || d, d) < 45; return `${s.org}\nPilot of Largus Follow-Up: ${nice(start)} to ${nice(d)}\n\n${early ? 'It is too early for a conclusion. This page becomes useful after about 90 days.\n\n' : ''}Measure                         After 30 days    Today\nPoints in the file              ${String(g.all).padEnd(16)} ${f.all}\nFixed                           ${String(g.fixed).padEnd(16)} ${f.fixed}\nWithout a responsible person    ${String(g.nobody).padEnd(16)} ${f.nobody}\nLate                            ${String(g.late).padEnd(16)} ${f.late}\n\nWhat this does not prove\n- Points may also have been fixed without this program.\n- Money that was put right in the records was not earned or saved.\n- A small office and a short time say little about a whole ministry.\n\nQuestions for the decision\n- Did people open it without being asked?\n- Which step still happens on paper?\n- Would the auditor accept this proof?\n\n${seal(s)}`; } }
  };

  /* ---- words that nobody explains to a new colleague ---- */
  const TERMS = {
    'audit point': 'Something the auditor found, together with what has to change. Some offices say finding, observation or recommendation.',
    'recommendation': 'What the auditor asks you to do. It is finished when it works, not when a letter was sent.',
    'reconciliation': 'Putting two lists about the same money side by side, for example the bank and your books, and explaining every difference.',
    'voucher': 'The form that allows a payment. It says who asked, who checked and who approved.',
    'unsupported': 'There is no paper that proves why the money was spent. It may have been a good purchase. Nobody can show it.',
    'unreconciled': 'Two records do not agree yet. That is not the same as money that is gone.',
    'arrears': 'Money that should have been paid already, either by you or to you.',
    'variation': 'A change to a contract after it was signed: more work, more time or more money. It needs approval before the work is done.',
    'performance guarantee': 'A promise from a bank to pay you if the supplier does not finish. It has an end date, and after that it is worth nothing.',
    'retention': 'A part of the price that you keep back until the repairs after delivery are done.',
    'single source': 'Buying from one supplier without asking others. It can be allowed, for example in an emergency, but the reason must be on paper.',
    'splitting': 'Cutting one purchase into small ones to stay under a limit. Two small orders are not always splitting, so ask before you conclude.',
    'suspense account': 'A waiting room for amounts that nobody could place yet. It should be empty most of the time.',
    'disclaimer': 'The auditor cannot give an opinion, because too much could not be checked.',
    'qualified opinion': 'The accounts are right, except for the things that the auditor names.',
    'clean opinion': 'The auditor believes that the accounts give a fair picture. It does not say that all money was well spent.',
    'value for money': 'Did we get something useful for a fair price, on time? This is a different question from: are the books right?',
    'internal audit': 'Auditors who work inside the office and help before the outside auditor comes.',
    'segregation of duties': 'The person who asks is not the one who approves, and the one who pays is not the one who checks. It also protects honest people.',
    'root cause': 'The reason behind the reason. Ask why until the answer is something that you can change.',
    'write-off': 'Deciding that a debt will never come in. It needs approval, and it is not a way to tidy up.',
    'fingerprint': 'A long number made from a file. If one letter in the file changes, the number is different. The file itself is not in this program.',
    'materiality': 'How large a mistake must be before it changes the picture.',
    'commitment': 'Money that you promised to spend and have not paid yet.',
    'procurement plan': 'A list of what you will buy this year and when. Most emergencies are plans that came too late.'
  };
  /* ---- asking Largus ---- */
  function ask(s, q, d, me) {
    const t = q.toLowerCase().trim(); if (!t) return { say: 'Ask me something, for example: what is late?' }; const pts = Object.values(s.points), id = pts.find(p => t.replace(/[^a-z0-9]/g, ' ').split(' ').join(' ').includes(p.id.toLowerCase().replace(/[^a-z0-9]/g, ' ').trim()) && p.id.length > 1), L = l => l.slice(0, 8).map(p => ({ id: p.id, t: `${p.id}, ${p.title}` })), n = (k, w) => k === 1 ? '1 ' + w : k + ' ' + w + 's';
    if (/fraud|steal|stole|theft|thief|corrupt|guilty|suspect|criminal|who did/.test(t)) return { say: 'I cannot tell you that, and nobody should decide it from a list. A strange line can have an honest reason. Collect the papers and give them to internal audit or to the body that the law names for this. Do not question the person yourself.' };
    if (id) { const m = LF.missing(id); if (/miss|need|still|open|proof/.test(t)) return { say: m.length ? 'This is still needed:\n' + list(m) : 'Nothing is missing. It can be sent for approval.', links: L([id]) }; return { say: `${id.title}. ${STATES[id.state].name}${id.owner ? ', with ' + who(s, id.owner) : ', nobody is responsible yet'}${id.due ? ', ready by ' + nice(id.due) : ''}. Next: ${LF.next(s, id, me, d)}`, links: L([id]) }; }
    const term = Object.keys(TERMS).sort((a, b) => b.length - a.length).find(k => t.includes(k) || k.length > 7 && t.includes(k.slice(0, -2))); if (term && /what|mean|explain|is an?\b|difference|\?$/.test(t) || t === term) return { say: TERMS[term] };
    if (/late|overdue|behind/.test(t)) { const l = pts.filter(p => LF.late(p, d)).sort((a, b) => a.due < b.due ? -1 : 1); return { say: l.length ? `${n(l.length, 'point')} ${l.length === 1 ? 'is' : 'are'} late. The oldest first:` : 'Nothing is late.', links: L(l) }; }
    if (/nobody|no one|without (a )?(person|owner)|unassigned/.test(t)) { const l = pts.filter(p => LF.left(p) && !p.owner); return { say: l.length ? `${n(l.length, 'point')} without a responsible person:` : 'Every open point has somebody.', links: L(l) }; }
    if (/money|amount|how much|recover/.test(t)) { const f = LF.figures(s, d).money; return { say: Object.entries(f).map(([c, m]) => `${c}: ${fmt(m.total)} in question, ${fmt(m.recovered)} received back, ${fmt(m.open)} not explained yet.`).join('\n') || 'No amounts are filled in.', note: 'An amount in question is not a loss.' }; }
    if (/first|next|today|do now|start|busy/.test(t)) { const l = LF.today(s, d, me); return { say: l.length ? `Start with ${l[0].p.id}. ${l[0].next}` : 'There is nothing waiting for you.', links: L(l.map(x => x.p)) }; }
    if (/how many|percent|rate|progress|how are we|status/.test(t)) { const f = LF.figures(s, d); return { say: f.all ? `${f.fixed} of ${f.all} are fixed, that is ${f.rate}%. ${f.late} are late and ${f.nobody} have nobody responsible.` : 'There are no audit points yet.' }; }
    if (/again|before|repeat/.test(t)) { const l = pts.filter(p => p.repeat || p.again); return { say: l.length ? 'These came back:' : 'No point is marked as seen before.', links: L(l) }; }
    if (/wait|approv/.test(t)) { const l = pts.filter(p => p.state === 'submitted'); return { say: l.length ? 'Waiting for approval:' : 'Nothing is waiting for approval.', links: L(l) }; }
    const person = Object.values(s.people).find(p => p.name.toLowerCase().split(' ').some(w => w.length > 2 && t.split(/\W+/).includes(w))); if (person) { const l = pts.filter(p => LF.left(p) && p.owner === person.id); return { say: l.length ? `${person.name} has ${n(l.length, 'open point')}:` : `${person.name} has no open points.`, links: L(l) }; }
    const hit = LF.similar(s, { id: '', title: q, text: '' }, .3); if (hit.length) return { say: 'Do you mean one of these?', links: L(hit.map(x => x.p)) }; if (term) return { say: TERMS[term] };
    return { say: 'I do not know that. I only know what is in this file. Try: what is late, what do I do first, what is missing for a point, or what does a word mean.', unknown: true };
  }
  Object.assign(LF, { readReport, amounts, kindOf, WRITE, TERMS, ask, nice });
}
