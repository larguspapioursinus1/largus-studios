/* Largus Follow-Up, the practice office. An invented ministry with invented suppliers and lists.
   Mistakes are planted on purpose, with an answer key, and so are harmless lines that only look wrong.
   It is used in three places: to try the program, to train juniors, and to test the checks.
   The numbers come from a fixed series, so the same seed always gives the same office. */
{
  const LF = globalThis.LF;
  const dice = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const A = ['Blue Gate', 'Palm Row', 'Old Harbour Lane', 'Three Rivers', 'High Meadow', 'Sandstone', 'Northern Star', 'Lime Tree', 'Copper Hill', 'Quiet Bay', 'Redwood', 'Silver Creek', 'Morning Side', 'Windmill', 'Coral Point', 'Green Valley', 'Stone Bridge', 'Long Field'], B = ['Supplies Ltd', 'Building Co', 'Office Services', 'Transport', 'Engineering Ltd', 'Medical Supplies', 'Electrical', 'Printing'];
  function practice(seed = 7, plant = true) {
    const r = dice(seed), pick = l => l[Math.floor(r() * l.length)], int = (a, b) => a + Math.floor(r() * (b - a + 1)), key = [], traps = [], P = [], K = [], C = [], S = [], W = [];
    const firms = A.map((a, i) => a + ' ' + B[(i * 3 + seed) % B.length]), day = n => LF.addDays('2026-04-01', n), limit = 3000000; let v = 1000, inv = 4000, ref = 700100;
    /* contracts */
    for (let i = 0; i < 24; i++) { const start = int(0, 150), len = int(60, 200), value = int(12, 160) * 100000 + int(1, 99) * 317; C.push({ contract: `C-26-${String(101 + i)}`, supplier: firms[i % firms.length], value: value, changes: i % 7 === 3 ? Math.round(value * .08) : 0, award: day(i * 6), end: day(i * 6 + len + 40), guarantee: day(i * 6 + len + 75), method: value > limit ? 'Open tender' : 'Three quotes', start }); }
    const paid = new Map(), add = (c, amount, date, more = {}) => { const row = { voucher: `PV${String(++v).padStart(6, '0')}`, date, supplier: c.supplier, amount, invoice: `INV-${inv += int(3, 9)}`, contract: c.contract, receipt: `GR${int(10000, 99999)}`, bankref: 'T' + (ref += int(1, 4)), ...more }; P.push(row); paid.set(c.contract, (paid.get(c.contract) || 0) + amount); return row; };
    for (let n = 0; n < 210; n++) { const c = C[n % 24], room = c.value * .92 - (paid.get(c.contract) || 0), amount = Math.max(8500, Math.round(c.value * (.05 + r() * .055)) + int(1, 97)); if (amount < room) { const span = LF.daysBetween(c.award, c.end); add(c, amount, LF.addDays(c.award, int(10, Math.max(12, span)))); } }
    /* harmless lines that look wrong: rent, two alike instalments with clearly different invoices, an extension */
    const rent = { contract: 'C-26-180', supplier: 'Market Square Properties', value: 5400000, changes: 0, award: '2026-04-01', end: '2027-03-31', guarantee: '2027-04-30', method: 'Lease' }; C.push(rent); for (let m = 4; m < 12; m++) traps.push(add(rent, 450000, `2026-${String(m).padStart(2, '0')}-05`).voucher);
    const c5 = C[5]; if (c5.value * .92 - (paid.get(c5.contract) || 0) > 0) { traps.push(add(c5, 61250, '2026-07-02', { invoice: 'INV-8810' }).voucher, add(c5, 61250, '2026-08-19', { invoice: 'INV-9377' }).voucher); }
    /* the bank: the same payments one to four days later, plus nothing else */
    P.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.voucher < b.voucher ? -1 : 1).forEach((p, i) => { p.voucher = `PV${String(1001 + i).padStart(6, '0')}`; });
    /* stock and payroll */
    const items = ['Roof sheets', 'Tarpaulins', 'Water tanks', 'Food packages', 'Blankets', 'Generators', 'Mattresses', 'Hygiene kits', 'Cement bags', 'Lamps'], places = ['North store', 'South store', 'Harbour store']; for (const i of items) for (const p of places) { const got = int(12, 90) * 10, out = Math.round(got * (.4 + r() * .5)); S.push({ item: i, place: p, received: got, issued: out, left: got - out, signed: out }); }
    for (let s = 1; s <= 60; s++) { const pay = int(900, 3400) * 100, acc = `ACC${600000 + s * 137}`; for (const m of ['2026-07', '2026-08', '2026-09']) W.push({ staff: `S${1000 + s}`, amount: pay, month: m + '-25', account: acc, left: s % 20 === 0 ? '2026-10-31' : '' }); }
    const plantIt = (id, say, f) => { const hit = f(); key.push({ id, say, find: [].concat(hit) }); };
    if (plant) {
      const normal = P.filter(p => p.contract !== 'C-26-180' && !['INV-8810', 'INV-9377'].includes(p.invoice)), take = i => normal[i * 9 + 4], copy = (p, o) => { const q = { ...p, voucher: `PV${String(1001 + P.length).padStart(6, '0')}`, bankref: 'T' + (ref += 3), ...o }; P.push(q); return q; };
      plantIt('twice', 'One invoice was paid a second time, five weeks later', () => { const p = take(1), q = copy(p, { date: LF.addDays(p.date, 34) }); return [p.voucher, q.voucher]; });
      plantIt('twice', 'One invoice was paid twice with the supplier written differently', () => { const p = take(2), q = copy(p, { date: LF.addDays(p.date, 12), supplier: p.supplier.toUpperCase().replace(' LTD', '') , invoice: p.invoice.replace('-', ' ') }); return [p.voucher, q.voucher]; });
      plantIt('almost', 'One invoice was paid again after two digits were swapped', () => { const p = take(3), d = p.invoice.slice(-4); const x = d[0] === d[1] ? d.slice(0, 2) + d[3] + d[2] : d[1] + d[0] + d.slice(2), q = copy(p, { date: LF.addDays(p.date, 20), invoice: 'INV-' + x }); return [p.voucher, q.voucher]; });
      plantIt('papers', 'A payment has no signed receipt', () => { const p = take(4); p.receipt = ''; return p.voucher; });
      plantIt('papers', 'A payment has no contract number', () => { const p = take(5); p.contract = 'N/A'; return p.voucher; });
      plantIt('papers', 'A payment has no invoice and no receipt', () => { const p = take(6); p.invoice = 'missing'; p.receipt = '-'; return p.voucher; });
      plantIt('unknown', 'A payment was booked on a contract that does not exist', () => { const p = take(7); p.contract = 'C-26-777'; return p.voucher; });
      plantIt('over', 'One contract was paid above its agreed value', () => { const c = C[10], t = P.filter(p => p.contract === c.contract).reduce((a, p) => a + p.amount, 0), q = copy(P.find(p => p.contract === c.contract), { amount: Math.round(c.value + c.changes - t + 284500), invoice: 'INV-7711', date: LF.addDays(c.award, 60) }); return P.filter(p => p.contract === c.contract).map(p => p.voucher).concat(q.voucher); });
      plantIt('after', 'A payment was made five months after the contract ended', () => { const p = P.find(q => q.contract === C[0].contract && !key.some(k => k.find.includes(q.voucher))); p.date = LF.addDays(C[0].end, 152); return p.voucher; });
      plantIt('guarantee', 'A bank guarantee ends before the work does', () => { C[14].guarantee = LF.addDays(C[14].end, -47); return C[14].contract; });
      plantIt('split', 'Three orders to one supplier within two days, each just under the limit', () => ['2026-08-11', '2026-08-11', '2026-08-13'].map((d, i) => { const c = { contract: `C-26-${190 + i}`, supplier: 'Quick Corner Trading', value: [2950000, 2890000, 2975000][i], changes: 0, award: d, end: '2026-12-15', guarantee: '2027-01-31', method: 'Direct' }; C.push(c); return c.contract; }));
      plantIt('stock', 'Forty tarpaulins are neither given out nor in the store', () => { const s = S.find(x => x.item === 'Tarpaulins' && x.place === 'South store'); s.left -= 40; return 'Tarpaulins, South store'; });
      plantIt('unsigned', 'Food packages were given out without signatures', () => { const s = S.find(x => x.item === 'Food packages' && x.place === 'Harbour store'); s.signed -= 65; return 'Food packages, Harbour store'; });
      plantIt('gone', 'Somebody was paid for two months after leaving', () => { const l = W.filter(w => w.staff === 'S1012'); l.forEach(w => { w.left = '2026-07-15'; }); return 'S1012'; });
      plantIt('account', 'Two staff numbers are paid into the same account', () => { const a = W.find(w => w.staff === 'S1033').account; W.filter(w => w.staff === 'S1047').forEach(w => { w.account = a; }); return ['S1033', 'S1047']; });
      plantIt('doublepay', 'One person got the same salary twice in September', () => { W.push({ ...W.find(w => w.staff === 'S1021' && w.month === '2026-09-25') }); return 'S1021'; });
    }
    P.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    for (const p of P) K.push({ date: LF.addDays(p.date, 1 + Math.floor(r() * 4)), bankref: r() < .12 ? '' : p.bankref, amount: p.amount, text: 'Transfer ' + p.supplier.split(' ').slice(0, 2).join(' ') });
    if (plant) {
      plantIt('gaps', 'One voucher number is missing from the list', () => { const i = P.findIndex(p => +p.voucher.slice(2) >= 1040 && +p.voucher.slice(2) < 1190 && p.contract !== 'C-26-180' && p.contract !== C[10].contract && !key.some(k => k.find.includes(p.voucher))), p = P[i], no = +p.voucher.slice(2), pv = n => 'PV' + String(n).padStart(6, '0'); P.splice(i, 1); const j = K.findIndex(k => k.bankref === p.bankref || k.amount === p.amount && Math.abs(LF.daysBetween(k.date, p.date)) < 5); K.splice(j, 1); return [pv(no - 1), pv(no + 1)]; });
      plantIt('notbooks', 'The bank paid something that is not in the books', () => { K.push({ date: '2026-08-20', bankref: 'T999001', amount: 387450.5, text: 'Transfer unknown' }); return 'T999001'; });
      plantIt('notbank', 'A payment is in the books and never reached the bank', () => { const p = P.find(q => q.date > '2026-06-15' && q.contract !== 'C-26-180' && !key.some(k => k.find.includes(q.voucher))), j = K.findIndex(k => k.bankref === p.bankref || !k.bankref && k.amount === p.amount && Math.abs(LF.daysBetween(k.date, p.date)) < 5); K.splice(j, 1); return p.voucher; });
    }
    K.sort((a, b) => a.date < b.date ? -1 : 1);
    const T = (cols, rows) => LF.csv([Object.values(cols), ...rows.map(x => Object.keys(cols).map(k => x[k] ?? ''))]);
    return { limit, key, traps, files: { payments: T({ voucher: 'Voucher', date: 'Payment date', supplier: 'Supplier', amount: 'Amount', invoice: 'Invoice', contract: 'Contract', receipt: 'Goods received', bankref: 'Bank ref' }, P), bank: T({ date: 'Value date', bankref: 'Reference', text: 'Description', amount: 'Debit' }, K), contracts: T({ contract: 'Contract no', supplier: 'Supplier', value: 'Contract value', changes: 'Approved changes', award: 'Award date', end: 'End date', guarantee: 'Guarantee until', method: 'Method' }, C), stock: T({ item: 'Item', place: 'Place', received: 'Received', issued: 'Issued', left: 'Counted', signed: 'Signed for' }, S), payroll: T({ staff: 'Staff no', month: 'Pay date', amount: 'Net pay', account: 'Bank account', left: 'Last day' }, W) } };
  }
  /** Compares what the checks found with the answer key: found, missed, and questions about lines that are fine. */
  function mark(pr, found) {
    const ids = f => f.lines.flatMap(l => [l.voucher, l.bankref, l.contract && !l.voucher ? l.contract : '', l.staff, l.item && l.place ? l.item + ', ' + l.place : '']).filter(Boolean), used = new Set(), hits = pr.key.map(k => { const f = found.filter(x => x.id === k.id && ids(x).some(i => k.find.includes(i))); f.forEach(x => used.add(x)); return { ...k, ok: f.length > 0 }; });
    return { hits, found: hits.filter(h => h.ok).length, all: hits.length, extra: found.filter(f => !used.has(f)), trap: found.filter(f => ids(f).some(i => pr.traps.includes(i))) };
  }
  Object.assign(LF, { practice, mark });
}
