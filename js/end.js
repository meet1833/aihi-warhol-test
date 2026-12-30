// The last screen: gives the stickers and the WhatsApp link their addresses. And, when nobody has touched anything for a while, the logo goes for a walk.
import { CONFIG } from './data.js'; import { BODY, DOTS, STUDIOS } from './logo.js'; import { every, near, state } from './tick.js';
export function foot() {
  const s = CONFIG.social || {}, web = u => (u = String(u || '').trim()) && (/^https?:\/\//i.test(u) ? u : 'https://' + u.replace(/^\/+/, '')), set = (a, to, tab) => { for (const n of ['href', 'target', 'rel', 'role', 'aria-disabled']) a.removeAttribute(n); if (!to) { a.setAttribute('role', 'link'); a.setAttribute('aria-disabled', 'true'); return; } a.href = to; if (tab) { a.target = '_blank'; a.rel = 'noopener'; } }, wa = document.getElementById('wa');
  // A sticker with no address yet stays on show but is not a link: no href, no new tab, and screen readers hear that it is switched off.
  if (wa) set(wa, CONFIG.whatsapp && 'https://wa.me/' + CONFIG.whatsapp, true); for (const a of document.querySelectorAll('.foot__stick a')) { const k = a.dataset.k; k === 'mail' ? set(a, CONFIG.email && 'mailto:' + CONFIG.email) : set(a, web(s[k]), true); }
}
export function idle(wait = 25000) {
  const c = document.getElementById('idle'), g = c.getContext('2d'), inks = ['#fb4e2b', '#ffe5d5', '#f7cf3d', '#a9e3cf', '#ef7fae', '#58bdb6'], logo = new Path2D(BODY + DOTS + STUDIOS); let last = performance.now(), on = false, x, y, vx, vy, k = 0; if (state.still) return { on: () => {} };
  const wake = () => { last = performance.now(); if (!on) return; on = false; c.classList.remove('on'); g.clearRect(0, 0, c.width, c.height); }; for (const n of ['pointermove', 'pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart']) addEventListener(n, wake, { passive: true });
  const begin = () => { on = true; c.width = innerWidth; c.height = innerHeight; c.classList.add('on'); x = innerWidth * .3; y = innerHeight * .3; vx = .26; vy = .2; };
  const work = document.getElementById('work'); // never over the films
  every((t, dt) => { if (work && near(work, 0)) { wake(); last = t; return; } if (!on) { if (t - last > wait && !state.paused && !document.hidden && !document.querySelector('dialog[open]') && !document.getElementById('cam-v')?.srcObject) begin(); return; } const w = Math.min(230, innerWidth * .4), h = w * .72; for (let i = 0; i < 2; i++) { x += vx * dt / 2; y += vy * dt / 2; if (x < 0 || x > innerWidth - w) { vx = Math.abs(vx) * (x < 0 ? 1 : -1); k++; } if (y < 0 || y > innerHeight - h) { vy = Math.abs(vy) * (y < 0 ? 1 : -1); k++; } g.fillStyle = inks[k % 6]; g.fillRect(x, y, w, h); g.lineWidth = 1.5; g.strokeStyle = '#000'; g.strokeRect(x, y, w, h); } g.save(); g.translate(x + w * .1, y + h * .115); g.scale(w * .8 / 923, w * .8 / 923); g.fillStyle = '#000'; g.fill(logo, 'evenodd'); g.restore(); });
  return { on: begin, off: wake, get live() { return on; } };
}
