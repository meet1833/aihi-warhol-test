// One bullet hole in paper, drawn from a number.
export const dice = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const REACH = 4.4; // how far a hole's creases run, in hole radii
// One hole, drawn once. Radius 1 is the hole itself; everything outside it is torn or bent paper.
export function hole(seed, r, d) {
  const c = document.createElement('canvas'), k = r * d, g = c.getContext('2d'), R = dice(seed), T = Math.PI * 2; c.width = c.height = Math.ceil(REACH * 2 * k); g.setTransform(k, 0, 0, k, REACH * k, REACH * k); g.lineCap = g.lineJoin = 'round';
  const at = (a, l) => [Math.cos(a) * l, Math.sin(a) * l], blob = (n, lo, hi) => { g.beginPath(); for (let i = 0; i < n; i++) g[i ? 'lineTo' : 'moveTo'](...at(i / n * T, lo + R() * (hi - lo))); g.closePath(); };
  const glow = (x, y, a, b, ink, o) => { const q = g.createRadialGradient(x, y, a, x, y, b); q.addColorStop(0, `rgba(${ink},${o})`); q.addColorStop(1, `rgba(${ink},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, b, 0, T); g.fill(); };
  glow(.35, .45, .6, 3.1, '0,0,0', .5); glow(-.5, -.6, .5, 2.4, '255,250,240', .3); // the dent
  const spin = R() * T, tears = Array.from({ length: 4 + (R() * 3 | 0) }, (_, i, a) => ({ a: spin + (i + R() * .55) / (4.6 + R()) * T, l: 1.7 + R() * 1.1 }));
  for (let i = 0; i < 11; i++) { const a = i < tears.length ? tears[i].a : R() * T, l = 2.3 + R() * 1.9, p = [at(a, .9), at(a + (R() - .5) * .16, l * .55), at(a + (R() - .5) * .26, l)]; for (const [o, ink, w] of [[.05, 'rgba(0,0,0,.42)', .075], [-.03, 'rgba(255,250,242,.5)', .05]]) { g.strokeStyle = ink; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], n) => g[n ? 'lineTo' : 'moveTo'](x + o, y + o)); g.stroke(); } } // creases
  const wedge = (t, grow, ink) => { g.fillStyle = ink; g.beginPath(); g.moveTo(...at(t.a - .3 - grow, .8)); g.lineTo(...at(t.a - .05 - grow * .2, t.l * .62)); g.lineTo(...at(t.a + .05, t.l + grow * 1.6)); g.lineTo(...at(t.a + .09 + grow * .2, t.l * .6)); g.lineTo(...at(t.a + .3 + grow, .8)); g.fill(); };
  tears.forEach(t => wedge(t, .15, '#fbf4ea')); const rim = g.createRadialGradient(0, 0, .8, 0, 0, 1.6); rim.addColorStop(0, '#cdbfb1'); rim.addColorStop(.45, '#fffaf2'); rim.addColorStop(1, '#efe5d9'); g.fillStyle = rim; blob(46, 1.08, 1.5); g.fill();
  g.strokeStyle = 'rgba(255,251,244,.85)'; g.lineWidth = .035; for (let i = 0; i < 70; i++) { const a = R() * T, l = 1.2 + R() * .22; g.beginPath(); g.moveTo(...at(a, l)); g.lineTo(...at(a + (R() - .5) * .2, l + .12 + R() * .3)); g.stroke(); } // fibres
  g.fillStyle = '#000'; blob(30, .86, 1.06); g.fill(); tears.forEach(t => wedge(t, 0, '#000')); glow(.3, .34, 0, .8, '58,44,38', .55);
  tears.forEach((t, i) => { const n = tears[(i + 1) % tears.length], gap = ((n.a - t.a) % T + T) % T, m = t.a + gap / 2, h = Math.min(.46, gap * .36), l = 1.5 + R() * .62, tip = at(m + (R() - .5) * .3, l), [x1, y1] = at(m - h, 1), [x2, y2] = at(m + h, 1), q = g.createLinearGradient(...at(m, .85), ...tip); q.addColorStop(0, '#8d8075'); q.addColorStop(.32, '#fffaf2'); q.addColorStop(1, '#dccfc1'); g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = .32 * k; g.shadowOffsetX = .1 * k; g.shadowOffsetY = .16 * k; g.fillStyle = q; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(...at(m - h * .8, l * .82), ...tip); g.quadraticCurveTo(...at(m + h * .9, l * .78), x2, y2); g.quadraticCurveTo(...at(m, .84), x1, y1); g.fill(); g.restore(); }); // the paper that bent outwards
  return c;
}
