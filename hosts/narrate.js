/* Largus tells the visitor about this page, and can read the questions aloud. He speaks only after a tap.
   Voice: the visitor's own device, deep and calm (pitch 0.82, rate 0.96), as on Largus International. */
{
  const S = window.speechSynthesis, $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const pick = () => { const v = S.getVoices(), en = v.filter(x => /^en/i.test(x.lang)); for (const r of [/en[-_]JM/i, /\b(guy|davis|tony|andrew|christopher|eric|david|daniel|george|ryan|aaron|arthur|male)\b/i]) { const m = en.find(x => r.test(x.lang) || r.test(x.name) && !/female/i.test(x.name)); if (m) return m; } return en[0] || null; };
  const STEPS = [
    ['imagine', () => 'Good day. I am Largus. Imagine this with me. ' + $('see').textContent],
    ['wait', () => 'This is what they could see. Morning Tide is an example, a villa in Jamaica that we made up. Open it full size, and walk through it as a guest would. Then think of your own business in its place.'],
    ['visit', () => 'It goes in four steps. You answer a few easy questions. You see a draft, free. You say yes, or no, or change it. Then it goes online, where anyone can open it.'],
    ['start', () => 'We do this for houses and guesthouses, and also for car rental, cafés, shops, barbers, tours, funeral homes, and whatever you do. Now it is your turn. I will read the questions to you. Take your time.']];
  let on = false, i = 0, turn = 0, watch = 0, asks = false, bar, cap;
  const state = t => { window.talking = t; if (t) window.waveMode = 3; else if (window.waveMode === 3) window.waveMode = 1; if (bar) bar.classList.toggle('live', t); };
  const hush = () => { turn++; clearTimeout(watch); try { S.cancel(); } catch { } state(false); };
  function speak(text, done) {
    hush(); const me = turn, parts = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text], v = pick(); let k = 0, started = false;
    const mute = () => { if (me !== turn) return; state(false); if (cap && on) $('narmute').hidden = false; }; watch = setTimeout(() => { if (!started) mute(); }, 4000);
    const say = () => { if (me !== turn) return; if (k >= parts.length) { state(false); if (done) watch = setTimeout(() => { if (me === turn) done(); }, 700); return; } const u = new SpeechSynthesisUtterance(parts[k++].trim()); if (v) u.voice = v; u.lang = v?.lang || 'en-US'; u.pitch = .82; u.rate = .96; u.onstart = () => { if (me === turn) { started = true; clearTimeout(watch); state(true); } }; u.onend = () => { if (me === turn && started) say(); }; u.onerror = () => mute(); S.speak(u); }; say();
  }
  const label = () => { $('tell').textContent = on ? 'Stop Largus' : 'Let Largus tell you'; $('tell').setAttribute('aria-pressed', on); $('askme').textContent = asks ? 'Stop reading aloud' : 'Let Largus read the questions'; $('askme').setAttribute('aria-pressed', asks); };
  function stop() { hush(); on = false; bar.hidden = true; document.body.classList.remove('narrating'); label(); }
  function next() { if (++i >= STEPS.length) { stop(); asks = true; label(); read(); } else play(); }
  function play() { const [id, text] = STEPS[i], t = text(); $('narmute').hidden = true; cap.textContent = t; $('narnext').textContent = i === STEPS.length - 1 ? 'Begin' : 'Next'; if (id === 'start') $('mine').click(); (id === 'wait' ? $('wh') : $(id)).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: id === 'start' ? 'center' : 'start' }); speak(t, next); }
  /* The question that is on the screen now */
  function read() { if (!asks) return; const q = [...document.querySelectorAll('#stay>div[id$="-q"]')].find(x => !x.hidden), l = q?.querySelector('label'); if (l) speak(l.textContent.replace(/\s+/g, ' ')); }
  if (S) {
    bar = document.createElement('section'); bar.id = 'nar'; bar.hidden = true; bar.setAttribute('aria-label', 'Largus speaks'); bar.innerHTML = '<div class="in"><div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div><p id="narcap"></p><p id="narmute" hidden>This device has no English voice ready. Read along and tap Next.</p></div><div class="row"><button id="narnext">Next</button><button id="narstop">Stop</button></div></div>'; document.body.append(bar); cap = $('narcap');
    $('tell').hidden = $('askme').hidden = false; $('narnext').onclick = () => { hush(); next(); }; $('narstop').onclick = stop;
    $('tell').onclick = () => { if (on) { stop(); return; } asks = false; on = true; i = 0; bar.hidden = false; document.body.classList.add('narrating'); label(); play(); };
    $('askme').onclick = () => { asks = !asks; if (on) stop(); label(); asks ? read() : hush(); };
    $('trades').addEventListener('click', e => { if (on && i === 0 && e.target.closest('button')) setTimeout(play); });
    $('start').addEventListener('submit', () => { if (on) stop(); setTimeout(() => { if (document.querySelector('dialog[open]') || $('start').hidden) { asks = false; hush(); label(); } else read(); }, 60); }); $('wback').addEventListener('click', () => setTimeout(read, 60)); $('trade').addEventListener('change', () => setTimeout(read, 60));
    addEventListener('keydown', e => { if (e.key === 'Escape' && on) stop(); }); addEventListener('pagehide', hush); S.getVoices(); label();
  }
}
