// The opening. The camera, one eye up close, then the two eyes, in squares that switch on and off. At 100 the squares fill in, she winks with one eye, and the two eyes fly up to the top centre of the page and stay there while the title page comes in under them: the logo rises and the red curtain drops in behind it.
import { BODY, DOTS, STUDIOS } from './logo.js'; import { EYE_Y } from './look.js';
const LOAD_Y = (282 + EYE_Y * 300) / 752 /* the same row in load-2.webp: the resting pair is rows 282 to 582 of it (B in tools/round8/eyes.py) */, COLS = 5, ROWS = 4, LAST = 2700, FILL = 260, WINK = [430, 510, 660, 750], GO = 960, FLY = 760;
export function intro(done, first) {
  const root = document.documentElement, box = document.getElementById('load'), eyes = document.getElementById('eyes'), logo = document.querySelector('.nav__logo');
  // where the eyes rest: the middle of the header, read from layout because the header may still be sliding in
  const spot = () => { const on = logo?.offsetHeight, phone = innerWidth <= 700; return { x: on && phone ? logo.offsetLeft + logo.offsetWidth / 2 : root.clientWidth / 2, y: on ? logo.offsetTop + logo.offsetHeight / 2 : 34, w: on && phone ? logo.offsetWidth * 1.3 : 150 }; }, // on a phone the middle of the header is taken by the links, so the pair sits in the gap where the logo goes
    put = () => { const s = spot(); eyes.style.left = s.x + 'px'; eyes.style.top = s.y + 'px'; eyes.style.width = s.w + 'px'; }, rest = now => { if (!eyes) return; put(); eyes.classList.toggle('now', !!now); eyes.classList.add('on'); if (now) requestAnimationFrame(() => requestAnimationFrame(() => eyes.classList.remove('now'))); };
  addEventListener('resize', () => { if (eyes?.classList.contains('on')) put(); }); document.fonts.addEventListener?.('loadingdone', () => { if (eyes?.classList.contains('on')) put(); }); // on a narrow phone the spot moves with the width of the menu's words
  if (!root.classList.contains('intro')) { rest(); return done(); } scrollTo(0, 0);
  const mark = document.getElementById('load-logo'); if (mark) mark.innerHTML = `<path d="${BODY}${DOTS}${STUDIOS}"/>`;
  const c = document.getElementById('load-c'), x = c.getContext('2d'), n = document.getElementById('load-n'), line = document.getElementById('load-l'), dpr = Math.min(2, devicePixelRatio || 1), T = Math.round(Math.min(innerWidth * .82 / COLS, innerHeight * .46 / ROWS, Math.max(92, innerWidth * .064)));
  c.width = COLS * T * dpr; c.height = ROWS * T * dpr; c.style.width = COLS * T + 'px'; c.style.height = ROWS * T + 'px';
  const pics = [0, 1, 2, 3].map(i => Object.assign(new Image(), { src: `media/warhol/load-${i}.webp` })), wait = [...pics.map(i => i.decode()), first?.ready ?? 0]; let ready = 0; wait.forEach(p => Promise.resolve(p).then(() => ready++, () => ready++)); document.fonts.ready.then(() => ready++);
  const on = Array.from({ length: COLS * ROWS }, () => Math.random() < .5), last = on.map(() => Math.random()); let start = performance.now(), flip = 0, p = 0, over = false, end = 0;
  const ok = i => i.complete && i.naturalWidth;
  const draw = (k, test) => { x.clearRect(0, 0, c.width, c.height); const i = pics[k]; if (!ok(i)) return; const s = T * dpr, w = i.naturalWidth / COLS, h = i.naturalHeight / ROWS; for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) if (test(r * COLS + q, r)) x.drawImage(i, q * w, r * h, w, h, q * s, r * s, s + 1, s + 1); };
  const wink = w => { x.clearRect(0, 0, c.width, c.height); if (ok(pics[2])) x.drawImage(pics[2], 0, 0, c.width, c.height); if (w > 0 && ok(pics[3])) { x.globalAlpha = w; x.drawImage(pics[3], 0, 0, c.width, c.height); x.globalAlpha = 1; } }; // both eyes whole; w is how far the one eye has shut
  // the way out. fly: the eyes shrink and travel to the middle of the header, where the still pair takes over from the canvas. Without it (a press or a key) the opening just clears and the pair fades in.
  const leave = fly => { if (over) return; over = true; root.classList.remove('intro'); box.style.display = 'block'; box.classList.add('out'); removeEventListener('keydown', skip); done();
    if (!fly) { c.remove(); rest(); setTimeout(() => box.remove(), 420); return; }
    const r = c.getBoundingClientRect(), base = getComputedStyle(c).transform, to = spot(), ew = to.w, k = ew / r.width, ty = to.y + ew * 191 / 600 * (EYE_Y - .5) - r.height * k * (LOAD_Y - .5); // so the eyes in the shrinking picture meet the eyes of the resting pair, not just the two frames' middles
    c.style.transition = `transform ${FLY}ms cubic-bezier(.62,0,.18,1)`; c.getBoundingClientRect();
    c.style.transform = `translate(${to.x - (r.left + r.width / 2)}px,${ty - (r.top + r.height / 2)}px) ${base === 'none' ? '' : base} scale(${k})`; setTimeout(() => { rest(true); box.remove(); }, FLY + 40); };
  const skip = () => leave(); box.addEventListener('pointerdown', skip); addEventListener('keydown', skip);
  const step = now => { if (over) return; const t = now - start, all = wait.length + 1; p = Math.min(t / LAST, t > 5200 ? 1 : ready / all + .12, 1); n.textContent = Math.round(p * 100) + ' %'; line.style.transform = `scaleX(${p})`;
    if (p < 1) { if (now - flip > 55) { flip = now; for (let i = 0; i < 3; i++) { const j = Math.random() * on.length | 0; on[j] = Math.random() < .45 + p * .5; } draw(Math.min(2, p * 3 | 0), i => on[i]); } }
    else { end ||= now; const e = now - end; if (e < FILL) draw(2, i => on[i] || last[i] < e / FILL); /* last[i]: when square i comes on for good */
      else { const [a, b, d, f] = WINK; wink(e < a ? 0 : e < b ? (e - a) / (b - a) : e < d ? 1 : e < f ? 1 - (e - d) / (f - d) : 0); if (e > GO) return leave(true); } } requestAnimationFrame(step); }; requestAnimationFrame(step);
}
