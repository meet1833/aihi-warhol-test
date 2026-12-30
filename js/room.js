// Work: a masonry wall of films in voxel blocks, each in one quiet material, with voxel objects from a film set standing between them on a faint grid.
// Each column climbs by itself, and a column can be grabbed and thrown. The four letters of the heading can be grabbed and thrown too; they find their way home. Nothing ever lies on a film.
import { FILMS } from './data.js'; import { linker } from './films.js'; import { every, near, state, clamp } from './tick.js';
// one material for each block: bone, brick, ochre, sage, denim, stone
const POS = { rizta: '42% 50%', teen: '40% 50%' }, RATIO = { wide: 9 / 16, square: 1, tall: 5 / 4 }, INKS = ['#e6dccf', '#c5503c', '#d6ae45', '#8db3a0', '#6f8fb8', '#b9a79b'], PACE = [1, .74, 1.16, .86];
// The voxel objects between the films: which film each one follows, and its shape (height over width).
const SCENES = [{ after: 1, src: 'media/warhol/obj-0.webp', r: 1.45 }, { after: 3, src: 'media/warhol/obj-4.webp', r: 1.09 }, { after: 5, src: 'media/warhol/obj-2.webp', r: .58 }, { after: 8, src: 'media/warhol/obj-1.webp', r: 1.45 }, { after: 10, src: 'media/warhol/obj-3.webp', r: 1.45 }];
// The word WORK, one letter at a time, built from small bone-white cubes: every cell of a letter is four cubes, each a touch lighter or darker than the next, with a lit top and a shaded side.
const MAP = ['10001 01110 11110 10001', '10001 10001 10001 10010', '10001 10001 10001 10100', '10101 10001 11110 11000', '10101 10001 10100 10100', '11011 10001 10010 10010', '10001 01110 10001 10001'];
const tone = (c, k) => '#' + c.map(v => Math.round(clamp(v * k, 0, 255)).toString(16).padStart(2, '0')).join(''), BONE = [236, 226, 213];
const sign = el => { const q = 5, d = 6, line = 'stroke="#000" stroke-opacity=".5" stroke-width=".45"'; el.innerHTML = [0, 1, 2, 3].map(n => { const out = [], at = (a, b) => a >= 0 && a < 10 && MAP[b >> 1]?.[n * 6 + (a >> 1)] === '1';
  for (let y = 0; y < 14; y++) for (let x = 0; x < 10; x++) { if (!at(x, y)) continue; const X = x * q, Y = y * q + d, k = ((x * 7 + y * 13 + n * 5) * 2654435761 >>> 0) % 100 / 100;
    if (!at(x, y - 1)) out.unshift(`<path d="M${X} ${Y}l${d} ${-d}h${q}l${-d} ${d}z" fill="${tone(BONE, 1.05 + k * .03)}" ${line}/>`, `<path d="M${X + d / 2} ${Y - d / 2}h${q}" ${line}/>`); if (!at(x + 1, y)) out.unshift(`<path d="M${X + q} ${Y}l${d} ${-d}v${q}l${-d} ${d}z" fill="${tone(BONE, .5 + k * .08)}" ${line}/>`, `<path d="M${X + q + d / 2} ${Y - d / 2}v${q}" ${line}/>`);
    out.push(`<path d="M${X} ${Y}h${q}v${q}h${-q}z" fill="${tone(BONE, .8 + k * .16)}" ${line}/>`, `<path d="M${X + .9} ${Y + 3.6}v-2.7h2.7" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".5"/>`); }
  return `<span class="wl"><svg viewBox="-1 -1 ${10 * q + d + 2} ${14 * q + d + 2}" aria-hidden="true">${out.join('')}</svg></span>`; }).join(''); };
export function room(openFilm) {
  const work = document.getElementById('work'), grid = document.getElementById('grid'), link = linker(openFilm), tiles = []; sign(document.getElementById('work-w'));
  FILMS.forEach((f, i) => {
    const a = link(document.createElement('a'), f), pos = POS[f.slug] || '50% 50%'; a.className = 'vox'; a.draggable = false; a.dataset.slug = f.slug; a.style.setProperty('--ink', INKS[i % INKS.length]); a.setAttribute('aria-label', `Watch ${f.title}, ${f.kind}`);
    a.innerHTML = `<span class="vox__b"><span class="vox__pic"><img src="media/posters/${f.slug}.jpg" alt="" loading="lazy" decoding="async" draggable="false" style="object-position:${pos}"><video muted loop playsinline preload="none" style="object-position:${pos}"></video></span><b><span>${f.title}</span><i>${f.kind}</i></b></span>`; tiles.push({ el: a, r: RATIO[f.shape] || RATIO.wide, slug: f.slug, v: a.querySelector('video') });
    SCENES.filter(s => s.after === i).forEach(s => { const e = document.createElement('div'); e.className = 'vox vox--art'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = `<span class="vox__b"><span class="vox__pic"><img src="${s.src}" alt="" loading="lazy" decoding="async" draggable="false"></span></span>`; tiles.push({ el: e, r: s.r }); }); });
  tiles.forEach(t => { t.pic = t.el.querySelector('.vox__pic'); grid.append(t.el); });
  const L = [...work.querySelectorAll('.wl')].map(el => ({ el, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, held: false, t: -1e9, x0: 0, x1: 0, y0: 0, y1: 0, key: '' }));
  let cols = [], H = 0, hold = false, seek = null, seen = false, speed = 1, fed = 0, began = 0;
  // Every block is a whole number of cubes wide and high, so no cube is ever cut. Each film goes to the column that is shortest so far.
  const lay = () => { const cs = getComputedStyle(grid), q = parseFloat(cs.getPropertyValue('--cu')), gap = q * (innerWidth < 701 ? 2 : 3), W = grid.clientWidth, still = state.still; let n = W < 701 ? 2 : W < 1700 ? 3 : 4;
    const spots = cols.map(c => c.s / (c.T || 1));
    for (; ; n--) { const w = Math.floor((W - (n - 1) * gap - q) / n / q) * q, step = (W - w - q) / (n - 1); cols = Array.from({ length: n }, (_, k) => ({ T: 0, s: 0, x: Math.round(k * step), w: w + q, kick: 0, held: false, list: [] }));
      grid.style.setProperty('--w', w + 'px'); tiles.forEach(t => { const f = t.v ? 2 * q : 0; t.pic.style.height = Math.round((w - f) * t.r / q) * q + 'px'; }); tiles.forEach(t => { t.h = t.el.offsetHeight; });
      tiles.forEach(t => { const c = cols.reduce((a, b) => b.T < a.T - 1 ? b : a); t.y = c.T; t.c = c; c.list.push(t); c.T += t.h + gap; }); H = innerHeight; if (n === 2 || still || cols.every(c => c.T > H + Math.max(...c.list.map(t => t.h)) + q)) break; }
    H = still ? Math.max(...cols.map(c => c.T)) : Math.min(innerHeight, ...cols.map(c => c.T - Math.max(...c.list.map(t => t.h)) - q)); grid.style.height = H + 'px'; cols.forEach((c, k) => { c.s = (spots[k] ?? [0, .06, .03, .09][k]) * c.T; });
    if (still) tiles.forEach(t => { t.el.style.transform = `translate3d(${t.c.x}px,${t.y}px,0)`; });
    // how far each letter may travel: anywhere above the films, never over them
    L.forEach(l => { const e = l.el; l.x0 = 6 - e.offsetLeft; l.x1 = work.clientWidth - e.offsetLeft - e.offsetWidth - 6; l.y0 = 6 - e.offsetTop; l.y1 = Math.max(l.y0, grid.offsetTop - e.offsetTop - e.offsetHeight - 6); l.x = clamp(l.x, l.x0, l.x1); l.y = clamp(l.y, l.y0, l.y1); }); };
  lay(); let wide = innerWidth, high = innerHeight; addEventListener('resize', () => { if (innerWidth === wide && Math.abs(innerHeight - high) < 120) return; wide = innerWidth; high = innerHeight; lay(); }); document.fonts?.ready.then(lay);
  if (state.still) return { get cols() { return cols.length; } };
  // Resting the pointer on a film stops the wall so it can be read and clicked. Tabbing to one brings it to the middle.
  tiles.filter(t => t.v).forEach(t => { const e = t.el; e.addEventListener('pointerenter', p => { if (p.pointerType !== 'touch') hold = true; }); e.addEventListener('pointerleave', () => { hold = false; }); e.addEventListener('focus', () => { if (e.matches(':focus-visible')) { grid.scrollTop = 0; seek = t; } }); e.addEventListener('blur', () => { if (seek === t) seek = null; }); });
  // A column can be grabbed with the mouse and thrown up or down. A press that does not travel is still a click on the film.
  let grab = null, thrown = false; grid.addEventListener('dragstart', e => e.preventDefault());
  grid.addEventListener('pointerdown', p => { if (p.pointerType === 'touch' || p.button) return; const x = p.clientX - grid.getBoundingClientRect().left, c = cols.find(c => x >= c.x && x < c.x + c.w); if (c) grab = { c, y: p.clientY, y0: p.clientY, t: p.timeStamp, v: 0, moved: false, last: 0 }; });
  addEventListener('pointermove', p => { if (!grab) return; if (!grab.moved) { if (Math.abs(p.clientY - grab.y0) < 6) return; grab.moved = true; grab.c.held = true; grab.c.kick = 0; grid.classList.add('grabbing'); grab.y = p.clientY; grab.t = p.timeStamp; return; }
    const dy = p.clientY - grab.y, dt = Math.max(1, p.timeStamp - grab.t); grab.c.s -= dy; grab.v += (-dy / dt - grab.v) * .5; grab.y = p.clientY; grab.t = p.timeStamp; grab.last = performance.now(); });
  const free = () => { if (!grab) return; if (grab.moved) { grab.c.held = false; grab.c.kick = performance.now() - grab.last < 90 ? clamp(grab.v, -4, 4) : 0; thrown = true; setTimeout(() => { thrown = false; }, 0); grid.classList.remove('grabbing'); } grab = null; }; addEventListener('pointerup', free); addEventListener('pointercancel', free);
  grid.addEventListener('click', e => { if (thrown) { e.preventDefault(); e.stopPropagation(); } }, true);
  // The letters: drag one and let go, and it flies, bounces off the edges and spins. Left alone for a moment, it floats home.
  L.forEach(l => { const e = l.el; let px = 0, py = 0, pt = 0, last = 0;
    e.addEventListener('pointerdown', p => { if (p.button) return; try { e.setPointerCapture(p.pointerId); } catch {} l.held = true; l.vx = l.vy = l.va = 0; px = p.clientX; py = p.clientY; pt = p.timeStamp; last = 0; e.classList.add('held'); p.preventDefault(); });
    e.addEventListener('pointermove', p => { if (!l.held) return; const dt = Math.max(1, p.timeStamp - pt), dx = p.clientX - px, dy = p.clientY - py; l.x = clamp(l.x + dx, l.x0, l.x1); l.y = clamp(l.y + dy, l.y0, l.y1); l.vx += (dx / dt - l.vx) * .5; l.vy += (dy / dt - l.vy) * .5; px = p.clientX; py = p.clientY; pt = p.timeStamp; last = performance.now(); });
    const drop = () => { if (!l.held) return; l.held = false; e.classList.remove('held'); l.t = performance.now(); if (l.t - last > 90) l.vx = l.vy = 0; l.vx = clamp(l.vx, -5, 5); l.vy = clamp(l.vy, -5, 5); l.va = l.vx * .14; }; e.addEventListener('pointerup', drop); e.addEventListener('pointercancel', drop); });
  every((t, dt) => {
    if (!near(work, 1600)) return; const show = near(grid, 60);
    L.forEach(l => { if (!l.held) { if (Math.hypot(l.vx, l.vy) > .02) { const f = Math.exp(-dt / 1100); l.x += l.vx * dt; l.y += l.vy * dt; l.a += l.va * dt; l.vx *= f; l.vy *= f; l.va *= f; l.t = t;
          if (l.x < l.x0 || l.x > l.x1) { l.x = clamp(l.x, l.x0, l.x1); l.vx *= -.78; l.va *= -.6; } if (l.y < l.y0 || l.y > l.y1) { l.y = clamp(l.y, l.y0, l.y1); l.vy *= -.78; } }
        else if (t - l.t > 2400 && (l.x || l.y || l.a)) { const k = 1 - Math.exp(-dt / 320); l.a = (l.a % 360 + 540) % 360 - 180; l.x -= l.x * k; l.y -= l.y * k; l.a -= l.a * k; if (Math.abs(l.x) + Math.abs(l.y) + Math.abs(l.a) < .3) l.x = l.y = l.a = 0; } }
      const key = `translate3d(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px,0) rotate(${l.a.toFixed(2)}deg)`; if (key !== l.key) l.el.style.transform = l.key = key; });
    // Films are fetched before the wall comes into view, one at a time, so scrolling never waits for them.
    if (t - fed > 240) { const next = tiles.find(q => q.v && !q.fed && (q.at === undefined || q.at < H * 1.4 && q.at + q.h > -40)); if (next) { fed = t; next.fed = true; next.el.querySelector('img').loading = 'eager'; next.v.preload = 'auto'; next.v.src = `media/loops/${next.slug}.mp4`; } }
    if (!show) { if (seen) { seen = false; tiles.forEach(q => q.v?.pause()); } if (tiles[0].at !== undefined) return; } else seen = true;
    speed += ((hold || state.paused || seek ? 0 : 1) - speed) * (1 - Math.exp(-dt / 220));
    cols.forEach((c, k) => { if (show && !c.held) c.s += speed * PACE[k] * Math.min(H, 1000) * .042 * dt / 1000; if (c.kick) { c.s += c.kick * dt; c.kick *= Math.exp(-dt / 650); if (Math.abs(c.kick) < .01) c.kick = 0; }
      if (seek?.c === c) { let d = (seek.y + seek.h / 2 - H / 2 - c.s) % c.T; if (d > c.T / 2) d -= c.T; if (d < -c.T / 2) d += c.T; c.s += d * (1 - Math.exp(-dt / 170)); } c.s = (c.s % c.T + c.T) % c.T; const low = -Math.max(...c.list.map(q => q.h)) - 40;
      c.list.forEach(q => { q.at = ((q.y - c.s - low) % c.T + c.T) % c.T + low; const on = q.at + q.h > -40 && q.at < H + 20; if (q.on !== on) { q.on = on; q.el.style.visibility = on ? '' : 'hidden'; } if (on) q.el.style.transform = `translate3d(${c.x}px,${q.at.toFixed(2)}px,0)`; if (!q.v) return;
        const r = Math.min(H, q.at + q.h) - Math.max(0, q.at), play = show && !state.paused && r > q.h * .2; if (play && q.fed && q.v.paused && t - began > 120) { began = t; q.v.play().catch(() => {}); } else if (!play && !q.v.paused) q.v.pause(); if (play && q.v.readyState >= 3 && !q.v.paused) q.v.classList.add('on'); }); });
  });
  return { get cols() { return cols.length; }, get tiles() { return tiles; }, get letters() { return L; }, get lanes() { return cols; } };
}
