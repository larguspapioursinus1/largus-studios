/* One Largus, three ways of speaking: Butler, Easy and Street. The visitor chooses; the site never guesses from who someone is.
   Any page may load this file. With words.js and styles.js before it, he also has his recordings.
   LargusVoice.list               the styles: [{ id, n, d }]
   LargusVoice.style              the chosen id; choose(id) changes it and tells every picker on the page
   LargusVoice.text(k), url(k), level(k, s)   what he says for a recorded line, its file, and how loud he is at second s
   LargusVoice.say(text), stop()  reads any text with the voices of the visitor's own device; resolves true when he finished
   LargusVoice.picker(f)          a row of three buttons; f(id) runs after a choice
   The choice stays in this open tab only (sessionStorage) and is gone when it closes. */
{
  const list = [{ id: 'butler', n: 'Butler', d: 'British, composed, at your service' }, { id: 'easy', n: 'Easy', d: 'Warm and plain' }, { id: 'street', n: 'Street', d: 'Sharp suit, easy talk' }], KEY = 'largus-style', DIR = { butler: 'voice/', easy: 'voice/easy/', street: 'voice/street/' };
  let style = 'butler', turn = 0; try { const s = sessionStorage.getItem(KEY); if (list.some(x => x.id === s)) style = s; } catch { }
  const extra = () => globalThis.LARGUS_STYLES?.[style], SY = globalThis.speechSynthesis, rows = new Set();
  const text = k => extra()?.words[k] ?? globalThis.WORDS?.[k], url = k => DIR[style] + k + '.mp3', level = (k, s) => +((extra()?.levels || globalThis.LEVELS || {})[k]?.[s * 20 | 0] || 0) / 9;
  /* the device decides which voices exist; a Jamaican one comes first when somebody asks for Street or Easy and the device has it */
  const WANT = { butler: [/Daniel|George|Ryan|Arthur|UK English Male/i, /GB/i, 1, .95], easy: [/Guy|Alex|Aaron|Andrew|US English/i, /US/i, 1, 1], street: [/Eric|Christopher|Evan|Fred|US English/i, /US/i, .92, 1.04] };
  const stop = () => { turn++; SY?.cancel(); };
  const say = t => { stop(); const me = turn; if (!SY || !t) return Promise.resolve(false); return new Promise(ok => { const [name, land, pitch, rate] = WANT[style], u = new SpeechSynthesisUtterance(t), v = SY.getVoices().filter(x => /^en/i.test(x.lang)), male = v.filter(x => !/female|samantha|zira|karen|moira|tessa|aria|jenny/i.test(x.name)); u.voice = (style !== 'butler' && v.find(x => /^en.JM/i.test(x.lang))) || v.find(x => land.test(x.lang) && name.test(x.name)) || v.find(x => name.test(x.name)) || male.find(x => land.test(x.lang)) || male[0] || v[0] || null; u.lang = u.voice?.lang || (style === 'butler' ? 'en-GB' : 'en-US'); u.pitch = pitch; u.rate = rate; const end = () => ok(me === turn); u.onend = u.onerror = end; SY.speak(u); setTimeout(end, 2500 + t.length * 95); }); };
  const mark = r => { for (const b of r.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.style === style); };
  const choose = id => { if (!list.some(x => x.id === id)) return false; style = id; try { sessionStorage.setItem(KEY, id); } catch { } rows.forEach(mark); return true; };
  const picker = f => { const r = document.createElement('div'); r.className = 'styles'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'How Largus speaks'); for (const s of list) { const b = document.createElement('button'); b.type = 'button'; b.dataset.style = s.id; b.title = s.d; b.textContent = s.n; b.onclick = () => { choose(s.id); f?.(s.id); }; r.append(b); } rows.add(r); mark(r); return r; };
  globalThis.LargusVoice = { list, get style() { return style; }, choose, text, url, level, say, stop, picker };
}
