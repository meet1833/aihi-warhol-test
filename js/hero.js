// The first screen: an opera curtain drawn to the two sides of the stage, the logo in front of it, and four letters that open like windows.
import { BODY, DOTS, STUDIOS } from './logo.js'; import { every, near, state } from './tick.js';
const S = BODY.match(/M[^M]*/g), LET = [[S[2] + S[3], 0, 160, 300, 362, 'let-0', 'xMidYMid'], [S[4], 334, 146, 104, 377, 'let-1', 'xMidYMid'], [S[0], 465, 0, 305, 523, 'let-2', 'xMidYMin'], [S[1], 799, 145, 123, 378, 'let-3', 'xMidYMid']];
export const logos = () => document.querySelectorAll('[data-logo]').forEach(s => { s.innerHTML = `<path fill-rule="evenodd" d="${BODY}${DOTS}${STUDIOS}"/>`; });
export function hero() {
  const big = document.getElementById('big'), sec = document.getElementById('top'), red = document.getElementById('red'), pic = red?.querySelector('img') /* the velvet */, root = document.documentElement;
  big.innerHTML = LET.map(([d], i) => `<clipPath id="lt${i}"><path clip-rule="evenodd" d="${d}"/></clipPath>`).join('') + LET.map(([d, x, y, w, h, pic, fit], i) => `<g class="let"><path class="gl" d="${d}"/><path fill-rule="evenodd" d="${d}"/><g clip-path="url(#lt${i})"><image href="media/warhol/${pic}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${fit} slice"/></g></g>`).join('') + `<path d="${DOTS}"/><path fill-rule="evenodd" d="${STUDIOS}"/>`;
  const lets = [...big.querySelectorAll('.let')]; let open = -1, over = false, next = 0; const show = i => { if (i === open) return; lets[open]?.classList.remove('on'); open = i; lets[i]?.classList.add('on'); };
  lets.forEach((l, i) => { l.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { over = true; show(i); } }); l.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') { over = false; show(-1); next = performance.now() + 1800; } }); l.addEventListener('click', () => { show(i); next = performance.now() + 3200; }); });
  const ready = pic ? pic.decode().then(() => {}, () => {}) : Promise.resolve(); let live = null; // ready: the curtain is decoded, so the opening can show it at once
  every(t => { const lively = near(sec, 0) && !state.still && !state.paused; if (lively !== live) red?.classList.toggle('sway', live = lively); // the curtain only sways while it is on screen
    if (!lively || over) return; if (root.classList.contains('intro')) next = t + 1700; // after the opening the logo arrives whole: the first window waits until the curtain is down
    else if (t > next) { next = t + (open < 0 ? 1500 : 900); show(open < 0 ? hero.n = ((hero.n ?? 1) + 1) % 4 : -1); } });
  return { place: () => {}, show, ready };
}
