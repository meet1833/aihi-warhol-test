// Work: a masonry wall of films set in voxel blocks. Each column climbs by itself at its own pace. Nothing ever lies on a film.
import { FILMS } from './data.js'; import { linker } from './films.js'; import { every, near, state } from './tick.js';
const POS = { rizta: '42% 50%', teen: '40% 50%' }, RATIO = { wide: 9 / 16, square: 1, tall: 5 / 4 }, INKS = ['#fb4e2b', '#a9e3cf', '#f7cf3d', '#ef7fae', '#f39a2c', '#58bdb6'], PACE = [1, .74, 1.16, .86];
// The voxel scenes between the films: which film each one follows, and its shape (height over width).
const SCENES = [{ after: 1, src: 'media/warhol/vox-0.webp', r: 4 / 3 }, { after: 3, src: 'media/warhol/vox-1.webp', r: 2 / 3 }, { after: 5, src: 'media/warhol/vox-2.webp', r: 1 }, { after: 8, src: 'media/warhol/vox-3.webp', r: 5 / 4 }, { after: 10, src: 'media/warhol/vox-4.webp', r: 1 }];
// The word WORK, built from cubes: every filled square is a cube with a front, a top and a right side.
const MAP = ['10001 01110 11110 10001', '10001 10001 10001 10010', '10001 10001 10001 10100', '10101 10001 11110 11000', '10101 10001 10100 10100', '11011 10001 10010 10010', '10001 01110 10001 10001'];
const sign = el => { const q = 10, d = 7, out = []; MAP.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '1') return; const X = x * q, Y = y * q + d, at = (a, b) => MAP[b]?.[a] === '1';
  if (!at(x, y - 1)) out.unshift(`<path d="M${X} ${Y}l${d} ${-d}h${q}l${-d} ${d}z" fill="#ffc2a8"/>`); if (!at(x + 1, y)) out.unshift(`<path d="M${X + q} ${Y}l${d} ${-d}v${q}l${-d} ${d}z" fill="#8f2412"/>`);
  out.push(`<path d="M${X} ${Y}h${q}v${q}h${-q}z" fill="${(x * 7 + y * 5) % 4 ? '#fb4e2b' : '#ff6a45'}" stroke="#d63c1c" stroke-width=".7"/>`); })); el.innerHTML = `<svg viewBox="0 0 ${MAP[0].length * q + d} ${MAP.length * q + d}" aria-hidden="true">${out.join('')}</svg>`; };
export function room(openFilm) {
  const work = document.getElementById('work'), grid = document.getElementById('grid'), link = linker(openFilm), tiles = []; sign(document.getElementById('work-w'));
  FILMS.forEach((f, i) => {
    const a = link(document.createElement('a'), f), pos = POS[f.slug] || '50% 50%'; a.className = 'vox'; a.dataset.slug = f.slug; a.style.setProperty('--ink', INKS[i % INKS.length]); a.setAttribute('aria-label', `Watch ${f.title}, ${f.kind}`);
    a.innerHTML = `<span class="vox__b"><span class="vox__pic"><img src="media/posters/${f.slug}.jpg" alt="" loading="lazy" decoding="async" draggable="false" style="object-position:${pos}"><video muted loop playsinline preload="none" style="object-position:${pos}"></video></span><b><span>${f.title}</span><i>${f.kind}</i></b></span>`; tiles.push({ el: a, r: RATIO[f.shape] || RATIO.wide, slug: f.slug, v: a.querySelector('video') });
    SCENES.filter(s => s.after === i).forEach(s => { const e = document.createElement('div'); e.className = 'vox vox--art'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = `<span class="vox__b"><span class="vox__pic"><img src="${s.src}" alt="" loading="lazy" decoding="async" draggable="false"></span></span>`; tiles.push({ el: e, r: s.r }); }); });
  tiles.forEach(t => { t.pic = t.el.querySelector('.vox__pic'); grid.append(t.el); });
  let cols = [], H = 0, hold = false, seek = null, seen = false, speed = 1, fed = 0, began = 0;
  // Every block is a whole number of cubes wide and high, so no cube is ever cut. Each film goes to the column that is shortest so far.
  const lay = () => { const cs = getComputedStyle(grid), q = parseFloat(cs.getPropertyValue('--cu')), gap = q * (innerWidth < 701 ? 2 : 3), W = grid.clientWidth, still = state.still; let n = W < 701 ? 2 : W < 1700 ? 3 : 4;
    const spots = cols.map(c => c.s / (c.T || 1));
    for (; ; n--) { const w = Math.floor((W - (n - 1) * gap - q) / n / q) * q, step = (W - w - q) / (n - 1); cols = Array.from({ length: n }, (_, k) => ({ T: 0, s: 0, x: Math.round(k * step), list: [] }));
      grid.style.setProperty('--w', w + 'px'); tiles.forEach(t => { const f = t.v ? 2 * q : 0; t.pic.style.height = Math.round((w - f) * t.r / q) * q + 'px'; }); tiles.forEach(t => { t.h = t.el.offsetHeight; });
      tiles.forEach(t => { const c = cols.reduce((a, b) => b.T < a.T - 1 ? b : a); t.y = c.T; t.c = c; c.list.push(t); c.T += t.h + gap; }); H = innerHeight; if (n === 2 || still || cols.every(c => c.T > H + Math.max(...c.list.map(t => t.h)) + q)) break; }
    H = still ? Math.max(...cols.map(c => c.T)) : Math.min(innerHeight, ...cols.map(c => c.T - Math.max(...c.list.map(t => t.h)) - q)); grid.style.height = H + 'px'; cols.forEach((c, k) => { c.s = (spots[k] ?? [0, .06, .03, .09][k]) * c.T; });
    if (still) tiles.forEach(t => { t.el.style.transform = `translate3d(${t.c.x}px,${t.y}px,0)`; }); };
  lay(); let wide = innerWidth, high = innerHeight; addEventListener('resize', () => { if (innerWidth === wide && Math.abs(innerHeight - high) < 120) return; wide = innerWidth; high = innerHeight; lay(); }); document.fonts?.ready.then(lay);
  if (state.still) return { get cols() { return cols.length; } };
  // Resting the pointer on a film stops the wall so it can be read and clicked. Tabbing to one brings it to the middle.
  tiles.filter(t => t.v).forEach(t => { const e = t.el; e.addEventListener('pointerenter', p => { if (p.pointerType !== 'touch') hold = true; }); e.addEventListener('pointerleave', () => { hold = false; }); e.addEventListener('focus', () => { if (e.matches(':focus-visible')) { grid.scrollTop = 0; seek = t; } }); e.addEventListener('blur', () => { if (seek === t) seek = null; }); });
  every((t, dt) => {
    if (!near(work, 1600)) return; const show = near(grid, 60);
    // Films are fetched before the wall comes into view, one at a time, so scrolling never waits for them.
    if (t - fed > 240) { const next = tiles.find(q => q.v && !q.fed && (q.at === undefined || q.at < H * 1.4 && q.at + q.h > -40)); if (next) { fed = t; next.fed = true; next.el.querySelector('img').loading = 'eager'; next.v.preload = 'auto'; next.v.src = `media/loops/${next.slug}.mp4`; } }
    if (!show) { if (seen) { seen = false; tiles.forEach(q => q.v?.pause()); } if (tiles[0].at !== undefined) return; } else seen = true;
    speed += ((hold || state.paused || seek ? 0 : 1) - speed) * (1 - Math.exp(-dt / 220));
    cols.forEach((c, k) => { if (show) c.s += speed * PACE[k] * Math.min(H, 1000) * .042 * dt / 1000; if (seek?.c === c) { let d = (seek.y + seek.h / 2 - H / 2 - c.s) % c.T; if (d > c.T / 2) d -= c.T; if (d < -c.T / 2) d += c.T; c.s += d * (1 - Math.exp(-dt / 170)); } c.s = (c.s % c.T + c.T) % c.T; const low = -Math.max(...c.list.map(q => q.h)) - 40;
      c.list.forEach(q => { q.at = ((q.y - c.s - low) % c.T + c.T) % c.T + low; const on = q.at + q.h > -40 && q.at < H + 20; if (q.on !== on) { q.on = on; q.el.style.visibility = on ? '' : 'hidden'; } if (on) q.el.style.transform = `translate3d(${c.x}px,${q.at.toFixed(2)}px,0)`; if (!q.v) return;
        const r = Math.min(H, q.at + q.h) - Math.max(0, q.at), play = show && !state.paused && r > q.h * .2; if (play && q.fed && q.v.paused && t - began > 120) { began = t; q.v.play().catch(() => {}); } else if (!play && !q.v.paused) q.v.pause(); if (play && q.v.readyState >= 3 && !q.v.paused) q.v.classList.add('on'); }); });
  });
  return { get cols() { return cols.length; }, get tiles() { return tiles; } };
}
