/* The iridescent sine waves of Largus AI, number for number from the original app (IridescentWaveCanvas), here moved by the loudness of his own recordings.
   LargusWave(canvas, level, live): level() is 0 to 1, live() says whether he speaks. */
window.LargusWave = (c, level, live) => {
  const C = '#22d3ee', B = '#3b82f6', V = '#a855f7', P = '#ec4899', G = '#facc15', COL = [[C, B, V, P, G], [P, G, C, B, V], [B, V, P, G, C], [G, P, V, B, C], [C, B, V, P], [B, C, G, P]];
  const N = [12, 14, 14, 10, 10, 10], F = [2.25, 3.1, 2.68, 3.55, 1.92, 4.1], S = [1.02, -.88, 1.28, -1.16, .74, .96], PH = [0, 1.15, 2.35, 3.6, 4.85, 5.7], A = [.64, .78, .9, .66, .5, .42], SP = [.28, .34, .38, .24, .22, .18], n = 110, T = 6.2831853;
  const env = u => Math.pow(Math.max(0, Math.sin(Math.PI * u)), 1.6), E = Array.from({ length: n + 1 }, (_, i) => env(i / n)); let seed = 1337; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const D = Array.from({ length: 96 }, () => ({ u: .08 + rnd() * .84, b: Math.min(5, rnd() * 6 | 0), j: (rnd() - .5) * .12, s: 1.4 + rnd() * 2.4, v: .45 + rnd() * 1.25, p: rnd() * T, c: [C, B, V, P, G][Math.min(4, rnd() * 5 | 0)] }));
  const g = c.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let W = 0, H = 0, time = 0, ph = 0, en = .55, sp = .75, last = 0, raf = 0, skip = 3, slow = 0, good = 0, fixed = false, sh = [], axis, lv = 0;
  function size() { const d = Math.min(skip > 2 ? 1 : skip > 1 ? 1.5 : 2, devicePixelRatio || 1), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (!w || w === W && h === H) return; W = c.width = w; H = c.height = h; const gr = s => { const x = g.createLinearGradient(0, 0, W, 0); s.forEach(([o, k]) => x.addColorStop(o, k)); return x; }; sh = COL.map(k => gr(k.map((x, i) => [i / (k.length - 1), x]))); axis = gr([[0, '#22d3ee00'], [.2, '#22d3ee47'], [.5, '#ffffff80'], [.8, '#ec489947'], [1, '#3b82f600']]); }
  function draw(dt) {
    size(); if (!W) return; time += dt; const on = live(); lv += ((on ? level() : 0) - lv) * .45; const d = Math.max(lv, Math.max(0, .45 + .55 * Math.sin(time * 7.2) * Math.cos(time * 2.8)) * .3);
    en += ((on ? .7 + d * .48 : .68 + .16 * (.5 + .5 * Math.sin(time * 3.4)) * .44) - en) * .16; sp += ((on ? 1.35 + d * .55 : .92) - sp) * .08; ph += dt * sp; const m = H * .4 * en * (on ? .72 + lv * .5 : .8), mid = H / 2, k = Math.max(1, W / 1000);
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let b = 0; b < 6; b++) { g.strokeStyle = sh[b]; const line = f => { g.beginPath(); for (let i = 0; i <= n; i += 1) g.lineTo(W * i / n, mid + f(i)); g.stroke(); };
      g.lineWidth = Math.max(6, H * .055); g.globalAlpha = Math.max(.08, Math.min(.3, .14 + en * .08)) * .8; line(i => Math.sin(i / n * T * F[b] + ph * S[b] + PH[b]) * m * A[b] * E[i]);
      for (let s = 0; s < N[b]; s += skip) { const o = (s / (N[b] - 1) - .5) * 2, q = 1 - Math.abs(o) * .46; g.lineWidth = (s === N[b] >> 1 ? 2.2 : 1.25) * k; g.globalAlpha = Math.max(.05, Math.min(.85, (1 - Math.abs(o) * .7) * (.3 + en * .24))); line(i => { const a = i / n * T; return (Math.sin(a * F[b] + ph * S[b] + PH[b] + o * SP[b] * 2.35) + Math.cos(a * F[b] * .5 - ph * S[b] * .42 + PH[b]) * .14) * m * A[b] * q * E[i]; }); } }
    for (const x of D) { const r = Math.sin(x.u * T * F[x.b] + ph * S[x.b] + PH[x.b]), z = (.35 + .65 * Math.sin(time * x.v * 2.8 + x.p)) * Math.pow(Math.abs(r), 1.3); if (z < .24) continue; const e = env(x.u); g.fillStyle = x.c; g.globalAlpha = Math.max(.1, Math.min(.9, z * (.45 + en * .35))); g.beginPath(); g.arc(x.u * W, mid + r * m * A[x.b] * e + x.j * H * e, x.s * k * .8, 0, T); g.fill(); }
    g.globalAlpha = .48; g.strokeStyle = axis; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, mid); g.lineTo(W, mid); g.stroke();
  }
  /* Starts light. Only a device that keeps up gets the full picture; a slow one gets fewer lines and fewer frames. */
  const tick = t => {
    raf = requestAnimationFrame(tick); const gap = t - last; if (last && skip > 1 && gap < (skip > 2 ? 62 : 30)) return;
    const dt = last ? Math.min(.08, gap / 1000) : .016, late = last && gap > (skip > 2 ? 110 : skip > 1 ? 55 : 30); last = t;
    if (late) { good = 0; if (++slow > 3) { slow = 0; if (skip === 1) fixed = true; if (skip < 5) { skip++; W = 0; } } } else if (++good > 50) { good = slow = 0; if (skip > 1 && !fixed) { skip--; W = 0; } }
    draw(dt);
  };
  return { start() { if (raf) return; last = 0; if (still) { skip = 1; draw(.016); return; } raf = requestAnimationFrame(tick); }, stop() { cancelAnimationFrame(raf); raf = 0; } };
};
