/* The Largus waves. window.waveMode: 0 rest, 1 waiting for you, 2 at work, 3 speaking. */
window.waveMode = 0;
{
  const c = document.getElementById('wave'), g = c.getContext('2d'), C = ['#22d3ee', '#3b82f6', '#a855f7', '#ec4899', '#facc15'];
  const F = [2.25, 3.1, 2.68, 3.55, 1.92, 4.1], S = [1.02, -.88, 1.28, -1.16, .74, .96], P = [0, 1.15, 2.35, 3.6, 4.85, 5.7], A = [.64, .78, .9, .66, .5, .42], O = [[0, 1, 2, 3, 4], [3, 4, 0, 1, 2], [1, 2, 3, 4, 0], [4, 3, 2, 1, 0], [0, 1, 2, 3], [1, 0, 4, 3]];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches; let w = 0, h = 0, t = 0, ph = 2, en = .5, sp = .5, last = 0, seen = true;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); draw(); };
  function draw() {
    g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; const gap = Math.max(120, Math.min(200, innerWidth * .2)), mid = 72 + gap / 2, amp = gap * .62 * en, n = 80;
    for (let b = 0; b < 6; b++) { const gr = g.createLinearGradient(0, 0, w, 0); O[b].forEach((k, i) => gr.addColorStop(i / (O[b].length - 1), C[k])); g.strokeStyle = gr; g.lineWidth = 1.1;
      for (let s = 0; s < 7; s++) { const o = (s / 6 - .5) * 2; g.globalAlpha = (1 - Math.abs(o) * .7) * (.3 + en * .3); g.beginPath();
        for (let i = 0; i <= n; i++) { const u = i / n, e = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 1.6), a = u * 6.2832, y = (Math.sin(a * F[b] + ph * S[b] + P[b] + o * .7) + Math.cos(a * F[b] * .5 - ph * S[b] * .42 + P[b]) * .14) * amp * A[b] * (1 - Math.abs(o) * .46) * e; i ? g.lineTo(u * w, mid + y) : g.moveTo(0, mid + y); } g.stroke(); } }
    g.globalAlpha = 1;
  }
  function tick(x) { if (!seen) return; const d = Math.min(.05, (x - last) / 1000); last = x; t += d; const m = window.waveMode; en += ((m === 2 ? .85 + .12 * Math.sin(t * 4.8) : m === 3 ? .95 + .2 * Math.sin(t * 7) : m === 1 ? .62 : .45) - en) * .06; sp += ((m === 2 ? 1.7 : m === 3 ? 1.6 : .5) - sp) * .06; ph += d * sp; draw(); requestAnimationFrame(tick); }
  const ro = new ResizeObserver(size); ro.observe(c); size();
  if (!still) { const io = new IntersectionObserver(e => { const was = seen; seen = e[0].isIntersecting; if (seen && !was) requestAnimationFrame(tick); }); io.observe(c); requestAnimationFrame(tick); }
}
