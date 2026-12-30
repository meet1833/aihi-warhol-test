// The eye sticker and the pointer everyone looks at. (Picking stickers up lives in peel.js.)
import { every, state, clamp } from './tick.js';
export const mouse = { x: innerWidth / 2, y: innerHeight / 2, t: -1e9, touch: false };
for (const n of ['pointermove', 'pointerdown']) addEventListener(n, e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = performance.now(); mouse.touch = e.pointerType === 'touch'; }, { passive: true });
export const fresh = (ms = 4000) => performance.now() - mouse.t < ms;
export class Eye {
  constructor(el, iris) { this.el = el; const p = 'media/warhol/eye-', i = (n, c = '') => `<img class="${c}" src="${p}${n}.webp" alt="" draggable="false">`; el.innerHTML = `${i('base')}<span class="eye__ball"><b></b></span>${i('print')}${i('base-shut', 'shut')}${i('print-shut', 'shut')}`; if (iris) el.style.setProperty('--iris', iris); this.b = el.querySelector('b'); this.x = this.y = 0; }
  look(x, y, dt) { const k = 1 - Math.exp(-dt / 90); this.x += (x - this.x) * k; this.y += (y - this.y) * k; this.b.style.transform = `translate(${(this.x * 74).toFixed(1)}%,${(this.y * 24).toFixed(1)}%)`; }
  at(dt, flip) { const r = this.el.getBoundingClientRect(), dx = mouse.x - r.left - r.width / 2, dy = mouse.y - r.top - r.height / 2; if (!fresh()) return this.look(0, 0, dt); this.look(clamp(dx / 420, -1, 1) * (flip ? -1 : 1), clamp(dy / 320, -1, 1), dt); }
  blink(ms = 130) { this.el.classList.add('blink'); clearTimeout(this.w); this.w = setTimeout(() => this.el.classList.remove('blink'), ms); }
}
export function eyes() {
  const l = new Eye(document.querySelector('.eye--l'), '#fb4e2b'), r = new Eye(document.querySelector('.eye--r'), '#fb4e2b'), root = document.documentElement; let next = 3000;
  every((t, dt) => { if (!root.classList.contains('past') || innerWidth < 701) return; l.at(dt); r.at(dt, true); if (t > next && !state.paused && !state.still) { next = t + 3200 + Math.random() * 3600; l.blink(); r.blink(); } });
  return { l, r };
}
