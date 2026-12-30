// One woman in ten strips. Swipe right to left and the strips under the pointer turn, one by one, into the next style. Nobody gets to pick which.
import { STYLES } from './data.js'; import { every, near, state, clamp, buzz } from './tick.js';
const N = 10, S = 1080, ALL = STYLES.length;
export function faces() {
  const sec = document.getElementById('faces'), c = document.getElementById('strips'), g = c.getContext('2d'), box = document.getElementById('face-b'), word = document.getElementById('style'), num = document.getElementById('style-n'), pics = []; document.getElementById('style-of').textContent = ALL;
  let cur = 0, next = 1, front = N, going = false, auto = 0, hi = -1, touched = -1e9, idle = 0, seen = false, loaded = false, dirty = true, down = null, swiped = false; const st = Array.from({ length: N }, () => ({ now: 0, old: 0, at: -1e9 }));
  const load = () => { if (loaded) return; loaded = true; STYLES.forEach((_, i) => { const p = pics[i] = Object.assign(new Image(), { src: `media/warhol/her-${i}.webp` }); p.decode().then(() => { p.ok = true; dirty = true; }, () => {}); }); }; new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '1500px 0px' }).observe(sec);
  const turn = (i, late = 0) => { const s = st[i]; if (s.now === next) return; s.old = s.now; s.now = next; s.at = performance.now() + (state.still ? -1e6 : late); dirty = true; };
  const begin = at => { if (going || !pics[(cur + 1) % ALL]?.ok) return false; next = (cur + 1) % ALL; going = true; front = at; for (let i = N - 1, k = 0; i >= Math.floor(at); i--, k++) turn(i, k * 18); word.textContent = STYLES[next]; num.textContent = next + 1; buzz(8); return true; };
  const push = at => { while (front > at && front > 0) { front = Math.max(at, Math.ceil(front) - 1); turn(clamp(Math.floor(front), 0, N - 1)); } if (front <= .5) end(); };
  const end = () => { if (!going) return; let k = 0; for (let i = N - 1; i >= 0; i--) if (st[i].now !== next) turn(i, k++ * 26); cur = next; going = false; auto = 0; front = N; hi = -1; };
  const sweep = () => { if (auto || !begin(N)) return; auto = performance.now(); };
  // hi is the furthest right the pointer has been since the last change: a swipe has to start from there.
  const move = e => { const r = box.getBoundingClientRect(), at = clamp((e.clientX - r.left) / r.width) * N; touched = performance.now(); if (auto) return; if (!going) { hi = Math.max(hi, at); if (hi >= 3.4 && hi - at > .7 && begin(hi)) { swiped = true; push(at); } return; } if (at > front + 2.2) { end(); hi = at; return; } push(at); };
  box.addEventListener('pointermove', move); box.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; swiped = false; if (e.pointerType === 'touch') { end(); hi = -1; } move(e); }); for (const n of ['pointerleave', 'pointercancel', 'pointerup']) box.addEventListener(n, e => { if (n !== 'pointerup' || e.pointerType === 'touch') { if (!auto) end(); hi = -1; } });
  box.addEventListener('click', e => { touched = performance.now(); if (swiped || down && e.detail && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return; sweep(); }); box.addEventListener('dragstart', e => e.preventDefault());
  every(t => { if (!near(sec, 40) || !loaded) return; const live = !state.still && !state.paused; if (!seen && near(box, -200)) { seen = true; idle = t + 5000; } // the first portrait stays until it has been looked at
    if (auto) { const k = state.still ? 1 : (t - auto) / 620; push(N * (1 - clamp(k))); } else if (going && t - touched > 700) end(); else if (live && seen && !going && t - touched > 3400 && t > idle) { idle = t + 3000; sweep(); }
    if (!dirty) return; let busy = false; const w = S / N; st.forEach((s, i) => { const k = clamp((t - s.at) / 260), e = 1 - Math.pow(1 - k, 3), a = pics[s.old], b = pics[s.now], x = i * w; if (k < 1) busy = true; if (a?.ok && k < 1) g.drawImage(a, x, 0, w, S, x, 0, w, S); if (b?.ok && e > 0) { const h = S * e, y = i % 2 ? S - h : 0; g.drawImage(b, x, y, w, h, x, y, w, h); } }); dirty = busy; });
  return { sweep, get style() { return cur; }, get going() { return going; }, get front() { return front; } };
}
