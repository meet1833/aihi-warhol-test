// The opening. The camera, one eye up close, then the two eyes, in squares that switch on and off. At 100 the squares fill in, she winks with one eye, and the two eyes fly up to the top centre of the page while the title page comes in under them: the logo rises and the red curtain drops in behind it.
import { BODY, DOTS, STUDIOS } from './logo.js';
const COLS = 5, ROWS = 4, LAST = 2700, FILL = 260, WINK = [430, 510, 660, 750], GO = 960, FLY = 760;
export function intro(done, first) {
  const root = document.documentElement, box = document.getElementById('load'); if (!root.classList.contains('intro')) return done(); scrollTo(0, 0);
  const mark = document.getElementById('load-logo'); if (mark) mark.innerHTML = `<path d="${BODY}${DOTS}${STUDIOS}"/>`;
  const c = document.getElementById('load-c'), x = c.getContext('2d'), n = document.getElementById('load-n'), line = document.getElementById('load-l'), dpr = Math.min(2, devicePixelRatio || 1), T = Math.round(Math.min(innerWidth * .82 / COLS, innerHeight * .46 / ROWS, Math.max(92, innerWidth * .064)));
  c.width = COLS * T * dpr; c.height = ROWS * T * dpr; c.style.width = COLS * T + 'px'; c.style.height = ROWS * T + 'px';
  const pics = [0, 1, 2, 3].map(i => Object.assign(new Image(), { src: `media/warhol/load-${i}.webp` })), rest = [...pics.map(i => i.decode()), first?.ready ?? 0]; let ready = 0; rest.forEach(p => Promise.resolve(p).then(() => ready++, () => ready++)); document.fonts.ready.then(() => ready++);
  const on = Array.from({ length: COLS * ROWS }, () => Math.random() < .5), last = on.map(() => Math.random()); let start = performance.now(), flip = 0, p = 0, over = false, end = 0;
  const ok = i => i.complete && i.naturalWidth;
  const draw = (k, test) => { x.clearRect(0, 0, c.width, c.height); const i = pics[k]; if (!ok(i)) return; const s = T * dpr, w = i.naturalWidth / COLS, h = i.naturalHeight / ROWS; for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) if (test(r * COLS + q, r)) x.drawImage(i, q * w, r * h, w, h, q * s, r * s, s + 1, s + 1); };
  const wink = w => { x.clearRect(0, 0, c.width, c.height); if (ok(pics[2])) x.drawImage(pics[2], 0, 0, c.width, c.height); if (w > 0 && ok(pics[3])) { x.globalAlpha = w; x.drawImage(pics[3], 0, 0, c.width, c.height); x.globalAlpha = 1; } }; // both eyes whole; w is how far the one eye has shut
  // the way out. fly: the eyes shrink and travel to where the header's logo sits, then fade. Without it (a press or a key) the opening just clears.
  const leave = fly => { if (over) return; over = true; root.classList.remove('intro'); box.style.display = 'block'; box.classList.add('out'); removeEventListener('keydown', skip); done();
    if (!fly) { c.remove(); setTimeout(() => box.remove(), 420); return; }
    const r = c.getBoundingClientRect(), to = document.querySelector('.nav__logo'), ty = to?.offsetHeight ? to.offsetTop + to.offsetHeight / 2 : 34 /* where the logo rests: the header is still sliding in, so its rect would be off the top */, base = getComputedStyle(c).transform, k = Math.max(.16, Math.min(.5, 150 / r.width));
    c.style.transition = `transform ${FLY}ms cubic-bezier(.62,0,.18,1),opacity ${FLY * .34}ms ${FLY * .66}ms linear`; c.getBoundingClientRect();
    c.style.transform = `translate(${innerWidth / 2 - (r.left + r.width / 2)}px,${ty - (r.top + r.height / 2)}px) ${base === 'none' ? '' : base} scale(${k})`; c.style.opacity = 0; setTimeout(() => box.remove(), FLY + 60); };
  const skip = () => leave(); box.addEventListener('pointerdown', skip); addEventListener('keydown', skip);
  const step = now => { if (over) return; const t = now - start, all = rest.length + 1; p = Math.min(t / LAST, t > 5200 ? 1 : ready / all + .12, 1); n.textContent = Math.round(p * 100) + ' %'; line.style.transform = `scaleX(${p})`;
    if (p < 1) { if (now - flip > 55) { flip = now; for (let i = 0; i < 3; i++) { const j = Math.random() * on.length | 0; on[j] = Math.random() < .45 + p * .5; } draw(Math.min(2, p * 3 | 0), i => on[i]); } }
    else { end ||= now; const e = now - end; if (e < FILL) draw(2, i => on[i] || last[i] < e / FILL); /* last[i]: when square i comes on for good */
      else { const [a, b, d, f] = WINK; wink(e < a ? 0 : e < b ? (e - a) / (b - a) : e < d ? 1 : e < f ? 1 - (e - d) / (f - d) : 0); if (e > GO) return leave(true); } } requestAnimationFrame(step); }; requestAnimationFrame(step);
}
