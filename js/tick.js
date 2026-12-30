// One frame loop for the whole page.
export const state = { paused: false, still: document.documentElement.classList.contains('still') };
const jobs = new Set(); let last = performance.now();
export const every = fn => { jobs.add(fn); return () => jobs.delete(fn); };
export const near = (el, margin = 300) => { const r = el.getBoundingClientRect(); return r.bottom > -margin && r.top < innerHeight + margin; };
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
// A short buzz on phones that can do it, and only once the visitor has touched the page: before that browsers refuse it and fill the console with warnings.
export const buzz = ms => { try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(ms); } catch {} };
function loop(now) { const dt = Math.min(64, now - last); last = now; for (const fn of jobs) fn(now, dt); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
