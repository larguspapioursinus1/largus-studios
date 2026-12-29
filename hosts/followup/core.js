/* Largus Follow-Up, the heart: people, audit points, rules and a log that shows tampering.
   Everything that happens is an event. The state is rebuilt from the events, so there is one truth.
   Each event carries the fingerprint of the one before it. Changing an old event breaks every later one.
   Pure code: no screen, no storage, no network. Tested in test/core.test.mjs. */
{
  const LF = globalThis.LF = globalThis.LF || {};

  /* ---- fingerprints: SHA-256, checked in the tests against the one in Node ---- */
  const K = new Uint32Array(64), H0 = new Uint32Array(8);
  { const frac = x => ((x - Math.floor(x)) * 4294967296) >>> 0; let n = 0, p = 2; while (n < 64) { let prime = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) { prime = false; break; } if (prime) { if (n < 8) H0[n] = frac(Math.sqrt(p)); K[n++] = frac(Math.cbrt(p)); } p++; } }
  const bytesOf = v => typeof v === 'string' ? new TextEncoder().encode(v) : v instanceof Uint8Array ? v : new Uint8Array(v);
  function sha256(v) {
    const m = bytesOf(v), len = m.length, size = ((len + 8 >> 6) + 1) << 6, b = new Uint8Array(size), w = new Uint32Array(64), h = H0.slice(), dv = new DataView(b.buffer);
    b.set(m); b[len] = 0x80; dv.setUint32(size - 8, Math.floor(len / 536870912)); dv.setUint32(size - 4, (len << 3) >>> 0);
    const r = (x, n) => x >>> n | x << 32 - n;
    for (let o = 0; o < size; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2]; w[i] = w[i - 16] + (r(a, 7) ^ r(a, 18) ^ a >>> 3) + w[i - 7] + (r(c, 17) ^ r(c, 19) ^ c >>> 10); }
      let [A, B, C, D, E, F, G, H] = h;
      for (let i = 0; i < 64; i++) { const t1 = H + (r(E, 6) ^ r(E, 11) ^ r(E, 25)) + (E & F ^ ~E & G) + K[i] + w[i] | 0, t2 = (r(A, 2) ^ r(A, 13) ^ r(A, 22)) + (A & B ^ A & C ^ B & C) | 0; H = G; G = F; F = E; E = D + t1 | 0; D = C; C = B; B = A; A = t1 + t2 | 0; }
      [A, B, C, D, E, F, G, H].forEach((x, i) => { h[i] += x; });
    }
    return [...h].map(x => x.toString(16).padStart(8, '0')).join('');
  }
  /* the same object always gives the same text, whatever the order of its fields */
  const canon = v => v === null || typeof v !== 'object' ? JSON.stringify(v ?? null) : Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  const short = h => h.slice(0, 12).toUpperCase().replace(/(.{4})(?=.)/g, '$1-');

  /* ---- dates are plain days, year-month-day, without a clock or a time zone ---- */
  const isDay = d => /^\d{4}-\d\d-\d\d$/.test(d || '') && !isNaN(Date.parse(d + 'T00:00:00Z')) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d;
  const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
  const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

  /* ---- who may do what ---- */
  const ROLES = {
    junior: { name: 'Junior or intern', does: 'Collects proof and does the steps. Cannot check their own proof and cannot close anything.', can: ['step', 'proof', 'note', 'submit'] },
    officer: { name: 'Responsible officer', does: 'Owns points, gives out work, checks proof that somebody else collected.', can: ['add', 'edit', 'assign', 'step', 'proof', 'check', 'note', 'submit', 'cause', 'money'] },
    approver: { name: 'Approver', does: 'Accepts or sends back finished work. The only role that can close a point.', can: ['add', 'edit', 'assign', 'step', 'check', 'note', 'close', 'return', 'reopen', 'accept', 'withdraw', 'cause', 'money', 'people'] },
    auditor: { name: 'Auditor or committee', does: 'Reads everything and can leave a note. Changes nothing.', can: ['note'] }
  };
  const STATES = {
    open: { name: 'Not started', left: true }, working: { name: 'In progress', left: true }, submitted: { name: 'Waiting for approval', left: true }, returned: { name: 'Sent back', left: true },
    closed: { name: 'Fixed', left: false }, accepted: { name: 'Risk accepted, not fixed', left: false }, withdrawn: { name: 'Withdrawn', left: false }
  };
  const PROOF = {
    invoice: 'Invoice', contract: 'Contract or purchase order', receipt: 'Signed receipt of goods or work', payment: 'Payment voucher', bank: 'Bank statement', recon: 'Signed reconciliation', letter: 'Signed letter or minute',
    ledger: 'Ledger extract', submission: 'Proof of submission', recovery: 'Proof of money received', count: 'Signed stock or asset count', approval: 'Written approval', policy: 'New rule or procedure', test: 'Test that the fix works', photo: 'Photo with date and place', other: 'Other document'
  };

  /* ---- the kinds of audit points. Chosen from what keeps coming back in the audit reports we read. ----
     need: proof before anyone can close it. steps: a first plan, which people may change. why: questions for the real cause.
     stay: how to know that it stays fixed. */
  const KINDS = {
    documents: { name: 'Missing documents', short: 'Spending or goods without the papers that prove them', need: ['payment', 'receipt', 'test'],
      steps: ['List every item without papers: date, supplier, amount and voucher number', 'Search the file room, the shared drive and the mailbox of the person who paid', 'Ask the supplier for a certified copy of what is still missing', 'Write down what cannot be found, and who searched where', 'Agree on one place where new papers are filed, on the day of payment'],
      why: ['Could someone pay without the papers being attached?', 'Did the papers exist and get lost, or did they never exist?', 'Who was away when this happened, and who took over?'], stay: 'Take twenty new payments at random after two months. All papers must be there.' },
    reconcile: { name: 'Records do not match', short: 'Bank, ledger or stock figures that were never compared or do not agree', need: ['bank', 'recon', 'test'],
      steps: ['Get the bank statement or count for the period and the ledger for the same dates', 'Match everything with the same reference and amount', 'Sort what is left: timing, typing error, missing entry, unknown', 'Correct the entries, with approval for each one', 'Have the result signed by the maker and by a second person'],
      why: ['Who should do this every month, and do they know it?', 'Which report do they need, and can they get it themselves?', 'What was the last month that did agree?'], stay: 'The reconciliation of the next three months is signed within the deadline.' },
    late: { name: 'Late accounts or reports', short: 'Statements that should have been handed in already', need: ['submission', 'letter'],
      steps: ['List every year that is missing and what already exists for it', 'Start with the oldest year, because its closing figures open the next', 'Name one person for each year, with a date', 'Tell the auditor the plan in writing', 'Hand in each year when it is ready, not all together'],
      why: ['Is it people, records or software that is missing?', 'Which opening balance is stopping the rest?', 'Has anyone asked for help or for more time in writing?'], stay: 'The next statement is on time without a reminder.' },
    overpaid: { name: 'Paid too much', short: 'Salaries, pensions, suppliers or benefits paid above what was due', need: ['ledger', 'letter', 'recovery', 'test'],
      steps: ['Work out each overpayment again from the original papers', 'Let a second person repeat the calculation', 'Tell the person or supplier in writing, with the calculation and how to object', 'Agree on repayment that people can carry', 'Repair the step where the change was reported too late'],
      why: ['How many days passed between the change and the message to payroll?', 'Does anyone compare who left with who was paid?', 'Did the system allow a payment above the contract?'], stay: 'Compare three months of leavers with the payroll. Nobody is paid after the last day.' },
    contract: { name: 'Contract problems', short: 'Delays, extra work without approval, expired guarantees or missing files', need: ['contract', 'approval', 'receipt'],
      steps: ['Put the contract, all changes and all payments in one file', 'Compare paid with contracted, and planned dates with real ones', 'Check until when each guarantee and insurance is valid', 'Decide on each open change: approve, refuse or settle', 'Plan one short check every month until delivery'],
      why: ['Who was allowed to order extra work, and who did?', 'Were the drawings or requirements finished before signing?', 'Did anyone get a warning before the guarantee ran out?'], stay: 'No payment without an approved change, checked over the next five payments.' },
    uncollected: { name: 'Money not collected', short: 'Taxes, fees, rent or loans that people still owe', need: ['ledger', 'letter', 'recovery'],
      steps: ['Clean the list: remove doubles, paid items and wrong names', 'Sort by age and amount, and mark what is in dispute', 'Send a clear letter with the amount, the reason and how to object', 'Offer a payment plan, and write it down', 'Ask for approval before anything is written off'],
      why: ['Is the list itself right?', 'Did people ever get a bill at the right address?', 'Who follows up after the first letter?'], stay: 'New bills are paid or followed up within sixty days, for three months in a row.' },
    assets: { name: 'Assets missing or idle', short: 'Equipment, vehicles, land or stock that cannot be found or is not used', need: ['count', 'photo', 'ledger'],
      steps: ['Print the register and walk past every item with two people', 'Mark: found, moved, broken, missing', 'Look for items that exist but are not on the list', 'Decide for each idle item: use, repair, lend, sell or scrap', 'Update the register and give each item one responsible person'],
      why: ['Who tells the register when something moves?', 'Was the item bought before the building, power or staff were ready?', 'When was the last full count?'], stay: 'A surprise count of twenty items in three months. All are where the register says.' },
    buying: { name: 'Buying rules not followed', short: 'No competition, split orders or purchases outside the plan', need: ['approval', 'policy', 'test'],
      steps: ['Collect the request, the quotes, the choice and the approval', 'Check for other orders to the same supplier around that date', 'Ask the buyer for the reason in writing', 'Report what needs approval afterwards, openly', 'Make a buying plan for the things you need every year'],
      why: ['Was it really urgent, or planned too late?', 'Do buyers know the limits by heart?', 'Can the system show earlier orders to the same supplier?'], stay: 'Check all orders of the next quarter just under the limit.' },
    systems: { name: 'Computer or access problems', short: 'Shared passwords, no copies, or software that was bought and is not used', need: ['policy', 'test'],
      steps: ['List who has access and what they need it for', 'Close the accounts of people who left', 'Give everyone their own account and a second step at sign-in', 'Restore a backup as a test, and time it', 'Decide what to do with software that nobody uses'],
      why: ['Who removes access when somebody leaves?', 'When was a backup last restored for real?', 'Were the users asked before it was bought?'], stay: 'Repeat the access check and the restore after three months.' },
    other: { name: 'Something else', short: 'A point that fits none of the others', need: ['letter', 'test'],
      steps: ['Write in one sentence what has to be different', 'Ask the auditor which proof is enough', 'Name one person and one date'], why: ['What made this possible?', 'What would have shown it earlier?'], stay: 'Agree with the auditor how you will show that it stays fixed.' }
  };
  const RISK = { high: 'High', medium: 'Medium', low: 'Low' };
  const MONEY = { recovered: 'Money received back', corrected: 'Put right in the records', proven: 'Proven after all', off: 'Written off with approval' };

  /* ---- a new, empty case file ---- */
  const START = () => ({ org: '', country: 'other', cur: '', people: {}, points: {}, log: [], head: '0'.repeat(64) });
  const fail = t => { throw new Error(t); };
  const text = (v, max, label) => { const s = String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').trim(); if (label && !s) fail('Please fill in: ' + label + '.'); return s.slice(0, max); };
  const ident = (v, label) => { const s = text(v, 24, label); return /^[\p{L}\p{N}][\p{L}\p{N} ._\/-]*$/u.test(s) && !(s in {}) ? s : fail('Use only letters, numbers, dots and dashes for: ' + label + '.'); };
  const amount = v => { if (v === '' || v === null || v === undefined) return null; const n = Number(v); if (!Number.isFinite(n) || n < 0 || n > 1e15) fail('This amount is not a number I can use.'); return Math.round(n * 100) / 100; };
  const day = (v, label) => isDay(v) ? v : fail('Please choose a real date for: ' + label + '.');

  /* ---- what each event changes. Nothing else may change the state. ---- */
  const APPLY = {
    file: (s, e) => { s.org = e.org; s.country = e.country; s.cur = e.cur; },
    person: (s, e) => { s.people[e.id] = { id: e.id, name: e.name, role: e.role, active: e.active !== false }; },
    point: (s, e) => { s.points[e.id] = { id: e.id, no: Object.keys(s.points).length + 1, title: e.title, text: e.text, source: e.source, year: e.year, unit: e.unit, kind: e.kind, risk: e.risk, amount: e.amount, cur: e.cur || s.cur, due: e.due, owner: e.owner || '', state: 'open', added: e.day, need: [...KINDS[e.kind].need], steps: KINDS[e.kind].steps.map((t, i) => ({ id: 's' + (i + 1), t, done: '' })), proof: [], notes: [], cause: '', stay: '', money: {}, tries: 0, moved: 0, repeat: e.repeat || '' }; },
    edit: (s, e) => { Object.assign(s.points[e.id], e.set); },
    assign: (s, e) => { const p = s.points[e.id]; if (p.due && e.due && e.due > p.due) p.moved++; p.owner = e.owner; p.due = e.due; if (p.state === 'open') p.state = 'working'; },
    step: (s, e) => { const p = s.points[e.id]; if (e.add) p.steps.push({ id: e.step, t: e.add, done: '' }); else { const x = p.steps.find(q => q.id === e.step); x.done = e.done ? e.day : ''; x.by = e.done ? e.who : ''; } if (p.state === 'open') p.state = 'working'; },
    proof: (s, e) => { const p = s.points[e.id]; p.proof.push({ id: e.proof, type: e.type, name: e.name, note: e.note, print: e.print, size: e.size, by: e.who, day: e.day, ok: '', checker: '' }); if (p.state === 'open') p.state = 'working'; },
    check: (s, e) => { const x = s.points[e.id].proof.find(q => q.id === e.proof); x.ok = e.ok ? 'yes' : 'no'; x.checker = e.who; x.why = e.why; },
    cause: (s, e) => { Object.assign(s.points[e.id], { cause: e.cause, stay: e.stay }); },
    money: (s, e) => { s.points[e.id].money = { ...e.money }; },
    note: (s, e) => { s.points[e.id].notes.push({ t: e.text, by: e.who, day: e.day }); },
    submit: (s, e) => { const p = s.points[e.id]; p.state = 'submitted'; p.sent = e.who; p.sentDay = e.day; p.tries++; },
    return: (s, e) => { const p = s.points[e.id]; p.state = 'returned'; p.back = e.why; },
    close: (s, e) => { const p = s.points[e.id]; p.state = 'closed'; p.done = e.day; p.closer = e.who; },
    accept: (s, e) => { const p = s.points[e.id]; p.state = 'accepted'; p.done = e.day; p.closer = e.who; p.back = e.why; p.review = e.review; },
    withdraw: (s, e) => { const p = s.points[e.id]; p.state = 'withdrawn'; p.done = e.day; p.closer = e.who; p.back = e.why; },
    reopen: (s, e) => { const p = s.points[e.id]; p.state = 'working'; p.back = e.why; p.done = ''; p.closer = ''; p.again = (p.again || 0) + 1; }
  };

  /* ---- what is still missing before a point can be closed. The answer is always a list in plain words. ---- */
  function missing(p) {
    const out = [];
    for (const n of p.need) { const have = p.proof.filter(x => x.type === n); if (!have.some(x => x.ok === 'yes')) out.push(have.some(x => !x.ok) ? `${PROOF[n]}: is here, but nobody has checked it yet` : have.length ? `${PROOF[n]}: was refused, so a better one is needed` : `${PROOF[n]}: still to be added`); }
    if (!p.cause) out.push('The real cause is not written down yet');
    if (!p.stay) out.push('Nobody wrote how we will know that it stays fixed');
    if (p.amount) { const sum = Object.values(p.money).reduce((a, b) => a + b, 0); if (sum + .005 < p.amount) out.push(`Of ${fmt(p.amount, p.cur)}, ${fmt(p.amount - sum, p.cur)} is not explained yet`); }
    return out;
  }
  const fmt = (n, c) => (c ? c + ' ' : '') + Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

  /* ---- the rules. An action is checked here before it becomes an event. ---- */
  function guard(s, who, action, a) {
    const p = a.id && s.points[a.id], me = s.people[who];
    if (action === 'file' || action === 'person' && !Object.values(s.people).some(x => x.role === 'approver')) { if (Object.keys(s.people).length && action === 'file' && me?.role !== 'approver') fail('Only an approver can change the file itself.'); }
    else { if (!me || !me.active) fail('Choose who you are first.'); const need = { point: 'add', person: 'people' }[action] || action; if (!ROLES[me.role].can.includes(need)) fail(`${ROLES[me.role].name} cannot do this. ${need === 'close' ? 'Only an approver can close a point.' : 'Ask an officer or an approver.'}`); }
    if (a.id && action !== 'point' && action !== 'person' && !p) fail('I cannot find this point.');
    const live = p && STATES[p.state].left;
    if (p && !live && !['note', 'reopen'].includes(action)) fail('This point is closed. Reopen it first.');
    if (p && p.state === 'submitted' && ['step', 'proof', 'check', 'cause', 'money', 'edit', 'submit'].includes(action) && !(action === 'check')) fail('This point is waiting for approval. It has to be sent back before it can change.');
    switch (action) {
      case 'file': return { org: text(a.org, 120, 'the name of your office'), country: text(a.country, 20) || 'other', cur: text(a.cur, 5).toUpperCase() };
      case 'person': { if (!ROLES[a.role]) fail('Choose a role.'); const old = s.people[a.id]; if (old && old.role === 'approver' && (a.role !== 'approver' || a.active === false) && Object.values(s.people).filter(x => x.role === 'approver' && x.active).length < 2) fail('There must always be at least one approver.'); return { id: ident(a.id, 'a short name'), name: text(a.name, 80, 'the name'), role: a.role, active: a.active !== false }; }
      case 'point': { if (s.points[a.id]) fail('This number is already used.'); if (!KINDS[a.kind]) fail('Choose what kind of point it is.'); if (!RISK[a.risk]) fail('Choose how serious it is.'); if (a.owner && !s.people[a.owner]) fail('I do not know this person.'); if (a.repeat && !s.points[a.repeat]) fail('I cannot find the earlier point.'); return { id: ident(a.id, 'a number'), title: text(a.title, 160, 'a short title'), text: text(a.text, 4000), source: text(a.source, 200), year: text(a.year, 9), unit: text(a.unit, 120), kind: a.kind, risk: a.risk, amount: amount(a.amount), cur: text(a.cur, 5).toUpperCase(), due: a.due ? day(a.due, 'ready by') : '', owner: a.owner || '', repeat: a.repeat || '' }; }
      case 'edit': { const set = {}; for (const k of ['title', 'text', 'source', 'year', 'unit']) if (k in a.set) set[k] = text(a.set[k], k === 'text' ? 4000 : 200, k === 'title' ? 'a short title' : ''); if ('risk' in a.set) set.risk = RISK[a.set.risk] ? a.set.risk : fail('Choose how serious it is.'); if ('amount' in a.set) set.amount = amount(a.set.amount); if ('repeat' in a.set) set.repeat = a.set.repeat && a.set.repeat !== p.id && s.points[a.set.repeat] ? a.set.repeat : ''; return { id: p.id, set, why: text(a.why, 400, 'why you change it') }; }
      case 'assign': { const o = s.people[a.owner]; if (!o || !o.active) fail('Choose who takes this on.'); if (o.role === 'auditor') fail('An auditor cannot be responsible for the fix.'); const due = day(a.due, 'ready by'), later = p.due && due > p.due; return { id: p.id, owner: a.owner, due, why: text(a.why, 400, later ? 'why the date moves' : '') }; }
      case 'step': { if (a.add) return { id: p.id, step: 's' + (p.steps.length + 1), add: text(a.add, 240, 'the step') }; if (!p.steps.some(x => x.id === a.step)) fail('I cannot find this step.'); return { id: p.id, step: a.step, done: !!a.done }; }
      case 'proof': if (!PROOF[a.type]) fail('Choose what kind of proof it is.'); if (a.print && !/^[0-9a-f]{64}$/.test(a.print)) fail('The fingerprint of the file is not right.'); return { id: p.id, proof: 'p' + (p.proof.length + 1), type: a.type, name: text(a.name, 160, 'the name or place of the document'), note: text(a.note, 600), print: a.print || '', size: a.size | 0 };
      case 'check': { const x = p.proof.find(q => q.id === a.proof); if (!x) fail('I cannot find this proof.'); if (x.by === who) fail('You added this proof yourself. Somebody else has to check it.'); return { id: p.id, proof: x.id, ok: !!a.ok, why: text(a.why, 400, a.ok ? '' : 'what is wrong with it') }; }
      case 'cause': return { id: p.id, cause: text(a.cause, 1200, 'the real cause'), stay: text(a.stay, 800, 'how you will know that it stays fixed') };
      case 'money': { const m = {}; let sum = 0; for (const k in MONEY) { const v = amount(a.money?.[k] ?? ''); if (v) { m[k] = v; sum += v; } } if (p.amount === null) fail('Fill in the amount of the point first.'); if (sum > p.amount + .005) fail(`Together this is more than the ${fmt(p.amount, p.cur)} of this point.`); return { id: p.id, money: m }; }
      case 'note': return { id: p.id, text: text(a.text, 1200, 'your note') };
      case 'submit': { if (!p.owner) fail('Nobody is responsible yet. Assign the point first.'); const m = missing(p); if (m.length) fail('Not ready yet. ' + m[0] + '.'); return { id: p.id }; }
      case 'return': if (p.state !== 'submitted') fail('This point is not waiting for approval.'); return { id: p.id, why: text(a.why, 600, 'what has to be better') };
      case 'close': { if (p.state !== 'submitted') fail('The work has to be sent for approval first.'); const m = missing(p); if (m.length) fail('This cannot be closed yet. ' + m[0] + '.'); if (p.sent === who || p.owner === who || p.proof.some(x => x.by === who)) fail('You worked on this point yourself. Another approver has to close it.'); return { id: p.id }; }
      case 'accept': return { id: p.id, why: text(a.why, 800, 'why the risk is accepted'), review: day(a.review, 'look at it again on') };
      case 'withdraw': return { id: p.id, why: text(a.why, 800, 'why the point is withdrawn, and who agreed') };
      case 'reopen': if (live) fail('This point is still open.'); return { id: p.id, why: text(a.why, 600, 'why it is opened again') };
      default: fail('I do not know this action.');
    }
  }

  const body = e => { const { hash, ...rest } = e; return canon(rest); };
  const seal = (prev, e) => sha256(prev + body(e));
  /** Does one thing. Returns the event, or throws an Error with a sentence for the user. */
  function act(s, who, action, input, now) {
    const clean = guard(s, who, action, input || {}), d = now.slice(0, 10), last = s.log.at(-1);
    if (!isDay(d)) fail('The clock of this device is not right.'); if (last && now < last.at) fail('The clock of this device is behind the last entry. Set the date and time first.');
    const e = { n: s.log.length + 1, at: now, day: d, who: who || '', do: action, ...clean }; e.hash = seal(s.head, e); APPLY[action](s, e); s.log.push(e); s.head = e.hash; return e;
  }
  /** Rebuilds everything from the events and says exactly where a log was changed. */
  function replay(log) {
    const s = START(); let prev = s.head;
    for (let i = 0; i < log.length; i++) {
      const e = log[i]; if (e.n !== i + 1) return { ok: false, at: i + 1, why: `Entry ${i + 1} is missing or in the wrong place.`, state: s };
      if (seal(prev, e) !== e.hash) return { ok: false, at: e.n, why: `Entry ${e.n} was changed after it was written.`, state: s };
      if (!APPLY[e.do]) return { ok: false, at: e.n, why: `Entry ${e.n} is of a kind I do not know. This file may come from a newer version.`, state: s };
      try { APPLY[e.do](s, e); } catch { return { ok: false, at: e.n, why: `Entry ${e.n} does not fit the entries before it.`, state: s }; }
      s.log.push(e); s.head = prev = e.hash;
    }
    return { ok: true, state: s };
  }

  /* ---- figures for the report. Amounts in different currencies are never added together. ---- */
  const left = p => STATES[p.state].left, late = (p, today) => left(p) && !!p.due && p.due < today;
  function figures(s, today) {
    const all = Object.values(s.points), count = all.filter(p => p.state !== 'withdrawn'), fixed = count.filter(p => p.state === 'closed'), open = count.filter(left), days = fixed.map(p => daysBetween(p.added, p.done)).sort((a, b) => a - b);
    const age = { 'Under 90 days': 0, '90 days to 1 year': 0, '1 to 3 years': 0, 'Over 3 years': 0 }; for (const p of open) { const base = /^\d{4}/.test(p.year) && +p.year.slice(0, 4) < +p.added.slice(0, 4) ? p.year.slice(0, 4) + '-12-31' : p.added, d = daysBetween(base, today); age[d < 90 ? 'Under 90 days' : d < 365 ? '90 days to 1 year' : d < 1096 ? '1 to 3 years' : 'Over 3 years']++; }
    const money = {}; for (const p of count) if (p.amount) { const m = money[p.cur || '?'] ||= { total: 0, open: 0, recovered: 0, corrected: 0, proven: 0, off: 0 }; m.total += p.amount; let sum = 0; for (const k in p.money) { m[k] += p.money[k]; sum += p.money[k]; } m.open += Math.max(0, p.amount - sum); }
    const by = f => { const o = {}; for (const p of count) { const k = f(p) || 'Not filled in', x = o[k] ||= { all: 0, fixed: 0, late: 0 }; x.all++; if (p.state === 'closed') x.fixed++; if (late(p, today)) x.late++; } return o; };
    return { all: count.length, fixed: fixed.length, open: open.length, accepted: count.filter(p => p.state === 'accepted').length, withdrawn: all.length - count.length, waiting: open.filter(p => p.state === 'submitted').length, late: open.filter(p => late(p, today)).length, nobody: open.filter(p => !p.owner).length, moved: count.filter(p => p.moved).length, again: count.filter(p => p.again || p.repeat).length, rate: count.length ? Math.round(fixed.length / count.length * 1000) / 10 : null, median: days.length ? days[Math.floor((days.length - 1) / 2)] : null, age, money, kinds: by(p => KINDS[p.kind].name), units: by(p => p.unit), years: by(p => p.year) };
  }
  /** What comes first today: high risk and late first, then what waits for somebody. */
  function today(s, d, who) {
    const me = s.people[who], score = p => (late(p, d) ? 100 + Math.min(60, daysBetween(p.due, d) / 7) : p.due ? Math.max(0, 40 - daysBetween(d, p.due)) : 25) + { high: 60, medium: 25, low: 0 }[p.risk] + (p.state === 'submitted' ? 20 : 0) + (p.owner ? 0 : 30);
    return Object.values(s.points).filter(left).filter(p => !me || me.role === 'approver' || me.role === 'auditor' || p.owner === who || !p.owner && me.role === 'officer' || p.proof.some(x => !x.ok && x.by !== who) && me.role === 'officer').map(p => ({ p, score: score(p), next: next(s, p, who, d) })).sort((a, b) => b.score - a.score || a.p.no - b.p.no);
  }
  /** One next step, in one sentence. */
  function next(s, p, who, d) {
    const name = id => s.people[id]?.name || 'someone';
    if (!left(p)) return p.state === 'accepted' ? `Look at this risk again on ${p.review}.` : 'Nothing. This point is finished.';
    if (p.state === 'submitted') return p.sent === who ? 'Wait for the approver.' : 'An approver reads the proof and decides.';
    if (!p.owner) return 'Choose who is responsible, and by when.';
    if (p.state === 'returned') return `Repair what was sent back: ${p.back}`;
    const x = p.proof.find(q => !q.ok); if (x) return x.by === who ? `Ask a colleague to check “${x.name}”.` : `Check “${x.name}”, which ${name(x.by)} added.`;
    const st = p.steps.find(q => !q.done); if (st) return st.t + '.'; const m = missing(p); return m.length ? m[0] + '.' : 'Everything is here. Send it for approval.';
  }

  /* ---- did we see this before? It only suggests. A person decides. ---- */
  const STOP = new Set('the a an of and or to in for with on at by from was were is are not no be been have has had that this these those it its as which there their they we our should must will would could per all any did do does into than then'.split(' '));
  const stem = w => w.length > 5 ? w.replace(/(ations?|ments?|ings?|ies|ed|es|s)$/, '') : w.replace(/s$/, ''), bag = t => new Set((t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]{3,}/g) || []).filter(w => !STOP.has(w)).map(stem));
  function similar(s, q, min = .34) {
    const a = bag(q.title + ' ' + (q.text || '')); if (a.size < 2) return [];
    return Object.values(s.points).filter(p => p.id !== q.id).map(p => { const b = bag(p.title + ' ' + p.text); let same = 0; for (const w of a) if (b.has(w)) same++; let v = same / Math.min(a.size, b.size || 1) * .6 + same / (a.size + b.size - same || 1) * .4; if (q.kind && q.kind === p.kind) v += .08; if (q.unit && p.unit && q.unit.toLowerCase() === p.unit.toLowerCase()) v += .1; return { p, v: Math.min(1, v), words: [...a].filter(w => b.has(w)).slice(0, 6) }; }).filter(x => x.v >= min && x.words.length > 1).sort((x, y) => y.v - x.v).slice(0, 3);
  }

  /* ---- a locked copy for the memory stick or the mail: AES-GCM with a password of the user ---- */
  const b64 = u => { let r = ''; const v = new Uint8Array(u); for (let i = 0; i < v.length; i += 8192) r += String.fromCharCode(...v.subarray(i, i + 8192)); return btoa(r); }, un64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  const key = async (pw, salt) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 310000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  async function lock(s, pw) { if (String(pw || '').length < 10) fail('Choose a password of at least ten characters.'); const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pw, salt), new TextEncoder().encode(JSON.stringify(s.log))); return JSON.stringify({ app: 'largus-follow-up', v: 1, salt: b64(salt), iv: b64(iv), data: b64(data) }); }
  async function unlock(file, pw) {
    let o; try { o = JSON.parse(file); } catch { fail('This is not a copy made by Largus Follow-Up.'); } if (o?.app !== 'largus-follow-up') fail('This is not a copy made by Largus Follow-Up.'); if (o.v !== 1) fail('This copy comes from a newer version.');
    let log; try { log = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(o.iv) }, await key(pw, un64(o.salt)), un64(o.data)))); } catch { fail('The password is not right, or the file is damaged.'); }
    const r = replay(log); if (!r.ok) fail('The copy opens, but its log is not whole. ' + r.why); return r.state;
  }
  Object.assign(LF, { sha256, canon, short, isDay, daysBetween, addDays, ROLES, STATES, PROOF, KINDS, RISK, MONEY, START, act, replay, missing, figures, today, next, similar, lock, unlock, fmt, left, late, text });
}
