// Work: the films, bare, in a masonry wall that climbs by itself. Under each film sits its name and what it is; nothing ever lies on a film.
// The order is set by hand: on a laptop one column of wide films, one of square ones and one of tall ones. A column can be grabbed with the mouse and thrown.
// The four letters of the heading can be grabbed and thrown too; they find their way home. One button stops the wall and lays every film out, still.
import { FILMS } from './data.js'; import { linker } from './films.js'; import { every, near, state, clamp } from './tick.js';
const POS = { rizta: '42% 50%', teen: '40% 50%' }, RATIO = { wide: 9 / 16, square: 1, tall: 5 / 4 };
// which films stand in which column, top to bottom, for three columns, two and one; and how fast each column climbs, in pixels a second
const ORDER = { 3: [['seltos', 'nambiar', 'victoris', 'oshompurno', 'spacer'], ['savdhaan', 'rizta', 'coffee'], ['jungle', 'creatine', 'teen']], 2: [['seltos', 'nambiar', 'victoris', 'coffee', 'spacer', 'oshompurno'], ['savdhaan', 'jungle', 'rizta', 'creatine', 'teen']], 1: [['seltos', 'jungle', 'savdhaan', 'victoris', 'teen', 'rizta', 'oshompurno', 'creatine', 'spacer', 'coffee', 'nambiar']] };
const SHARE = { 3: [5, 4, 3], 2: [5, 4], 1: [1] }, PACE = { 3: [18, 14, 22], 2: [18, 14], 1: [24] }, HOME = { wide: 0, square: 1, tall: 2 };
// The word WORK, one letter at a time, built from small bone-white cubes: every cell of a letter is four cubes, each a touch lighter or darker than the next, with a lit top and a shaded side.
const MAP = ['10001 01110 11110 10001', '10001 10001 10001 10010', '10001 10001 10001 10100', '10101 10001 11110 11000', '10101 10001 10100 10100', '11011 10001 10010 10010', '10001 01110 10001 10001'];
const tone = (c, k) => '#' + c.map(v => Math.round(clamp(v * k, 0, 255)).toString(16).padStart(2, '0')).join(''), BONE = [236, 226, 213];
const sign = el => { const q = 5, d = 6, line = 'stroke="#000" stroke-opacity=".5" stroke-width=".45"'; el.innerHTML = [0, 1, 2, 3].map(n => { const out = [], at = (a, b) => a >= 0 && a < 10 && MAP[b >> 1]?.[n * 6 + (a >> 1)] === '1';
  for (let y = 0; y < 14; y++) for (let x = 0; x < 10; x++) { if (!at(x, y)) continue; const X = x * q, Y = y * q + d, k = ((x * 7 + y * 13 + n * 5) * 2654435761 >>> 0) % 100 / 100;
    if (!at(x, y - 1)) out.unshift(`<path d="M${X} ${Y}l${d} ${-d}h${q}l${-d} ${d}z" fill="${tone(BONE, 1.05 + k * .03)}" ${line}/>`, `<path d="M${X + d / 2} ${Y - d / 2}h${q}" ${line}/>`); if (!at(x + 1, y)) out.unshift(`<path d="M${X + q} ${Y}l${d} ${-d}v${q}l${-d} ${d}z" fill="${tone(BONE, .5 + k * .08)}" ${line}/>`, `<path d="M${X + q + d / 2} ${Y - d / 2}v${q}" ${line}/>`);
    out.push(`<path d="M${X} ${Y}h${q}v${q}h${-q}z" fill="${tone(BONE, .8 + k * .16)}" ${line}/>`, `<path d="M${X + .9} ${Y + 3.6}v-2.7h2.7" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".5"/>`); }
  return `<span class="wl"><svg viewBox="-1 -1 ${10 * q + d + 2} ${14 * q + d + 2}" aria-hidden="true">${out.join('')}</svg></span>`; }).join(''); };
export function room(openFilm) {
  const work = document.getElementById('work'), grid = document.getElementById('grid'), stop = document.getElementById('work-stop'), link = linker(openFilm); sign(document.getElementById('work-w'));
  const tiles = FILMS.map(f => { const a = link(document.createElement('a'), f), pos = POS[f.slug] || '50% 50%'; a.className = 'film'; a.draggable = false; a.dataset.slug = f.slug; a.setAttribute('aria-label', `Watch ${f.title}, ${f.kind}`);
    a.innerHTML = `<span class="film__pic"><img src="media/posters/${f.slug}.jpg" alt="" loading="lazy" decoding="async" draggable="false" style="object-position:${pos}"><video muted loop playsinline preload="none" style="object-position:${pos}"></video></span><b>${f.title}</b><i>${f.kind}</i>`; grid.append(a);
    return { el: a, r: RATIO[f.shape] || RATIO.wide, shape: f.shape, slug: f.slug, v: a.querySelector('video'), pic: a.querySelector('.film__pic'), live: false, drop: 0 }; });
  const L = [...work.querySelectorAll('.wl')].map(el => ({ el, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, held: false, t: -1e9, x0: 0, x1: 0, y0: 0, y1: 0, key: '' }));
  let cols = [], H = 0, hold = false, seek = null, seen = false, speed = 0, first = 0, picked = 0, stopped = false, n = 0; const rest = () => state.still || stopped; const player = document.getElementById('player'), halt = () => state.paused || !!player?.open;
  // Each film goes to the column the list names. A film the lists do not know yet joins the column for its shape (the last place on a phone).
  let laid = 0; const lay = () => { laid = grid.clientWidth; const W = laid - 16, wide = innerWidth; n = wide < 701 ? 1 : wide < 1024 ? 2 : 3; const gap = n === 3 ? 28 : 20, row = n === 3 ? 40 : 36, share = SHARE[n], sum = share.reduce((a, b) => a + b), room = W - gap * (n - 1), spots = cols.length === n ? cols.map(c => c.s / (c.T || 1)) : []; let x = 8;
    cols = share.map((k, i) => { const w = Math.round(room * k / sum), c = { T: 0, s: 0, x, w, kick: 0, held: false, list: [], pace: PACE[n][i] }; x += w + gap; return c; });
    const known = new Set(ORDER[n].flat()); ORDER[n].forEach((list, i) => list.forEach(slug => { const t = tiles.find(q => q.slug === slug); if (t) cols[i].list.push(t); })); tiles.filter(t => !known.has(t.slug)).forEach(t => cols[n === 3 ? HOME[t.shape] ?? 0 : n - 1].list.push(t));
    cols.forEach(c => c.list.forEach(t => { t.c = c; t.el.style.setProperty('--w', c.w + 'px'); t.pic.style.height = (t.ph = Math.round(c.w * t.r)) + 'px'; })); cols.forEach(c => c.list.forEach(t => { t.h = t.el.offsetHeight; t.y = c.T; c.T += t.h + row; }));
    const tall = c => Math.max(...c.list.map(t => t.h)); H = rest() ? Math.max(...cols.map(c => c.T)) - row : Math.round(Math.min(innerHeight * (n === 1 ? .86 : 1), ...cols.map(c => c.T - tall(c) - 44))); grid.style.height = H + 'px'; cols.forEach((c, k) => { c.s = (spots[k] ?? 0) * c.T; c.low = -tall(c) - 40; });
    if (rest()) tiles.forEach(t => { t.on = true; t.el.style.visibility = ''; t.el.style.transform = `translate3d(${t.c.x}px,${t.y}px,0)`; });
    // how far each letter may travel: anywhere above the films, never over them
    L.forEach(l => { const e = l.el; e.style.transform = 'none'; const r = e.getBoundingClientRect(), b = work.getBoundingClientRect(), g = grid.getBoundingClientRect(), ox = r.left - b.left, oy = r.top - b.top; e.style.transform = l.key; l.w = r.width; l.h = r.height; l.x0 = 6 - ox; l.x1 = b.width - ox - r.width - 6; l.y0 = 6 - oy; l.y1 = Math.max(l.y0, g.top - b.top - oy - r.height - 6); l.x = clamp(l.x, l.x0, l.x1); l.y = clamp(l.y, l.y0, l.y1); }); };
  lay(); let wide = innerWidth, high = innerHeight; addEventListener('resize', () => { if (innerWidth === wide && Math.abs(innerHeight - high) < 120) return; wide = innerWidth; high = innerHeight; lay(); }); document.fonts?.ready.then(lay); if (window.ResizeObserver) new ResizeObserver(() => { if (grid.clientWidth !== laid) lay(); }).observe(grid);
  if (state.still) { if (stop) stop.hidden = true; return { get cols() { return cols.length; } }; }
  // A clip is let go when its film leaves: it stops at once, and a moment later its file is handed back, so only a few are ever held.
  const quit = q => { if (!q.live) return; q.live = false; q.v.classList.remove('on'); q.v.pause(); clearTimeout(q.drop); q.drop = setTimeout(() => { q.v.removeAttribute('src'); q.v.load(); }, 1500); };
  const take = q => { if (q.live) return; q.live = true; clearTimeout(q.drop); if (!q.v.getAttribute('src')) { q.v.preload = 'auto'; q.v.src = `media/loops/${q.slug}.mp4`; } q.v.play().catch(() => {}); };
  // The button: stop the wall and show every film at once, or let them climb again.
  if (stop) { const say = () => { stop.textContent = stopped ? 'Let them climb' : `Stop and show all ${tiles.length}`; }; say();
    stop.addEventListener('click', () => { stopped = !stopped; work.classList.toggle('is-still', stopped); if (stopped) tiles.forEach(quit); else { speed = 0; first = performance.now() - 900; cols.forEach(c => { c.s = 0; c.kick = 0; }); } lay(); say(); }); }
  // Resting the pointer on a film stops the wall so it can be read and clicked. Tabbing to one brings it into view.
  tiles.forEach(t => { const e = t.el; e.addEventListener('pointerenter', p => { if (p.pointerType !== 'touch') hold = true; }); e.addEventListener('pointerleave', () => { hold = false; }); e.addEventListener('focus', () => { if (e.matches(':focus-visible')) { grid.scrollTop = 0; seek = t; } }); e.addEventListener('blur', () => { if (seek === t) seek = null; }); });
  // A column can be grabbed with the mouse and thrown up or down. A press that does not travel is still a click on the film.
  let grab = null, thrown = false; grid.addEventListener('dragstart', e => e.preventDefault());
  grid.addEventListener('pointerdown', p => { if (p.pointerType === 'touch' || p.button || stopped) return; const x = p.clientX - grid.getBoundingClientRect().left, c = cols.find(c => x >= c.x && x < c.x + c.w); if (c) grab = { c, y: p.clientY, y0: p.clientY, t: p.timeStamp, v: 0, moved: false, last: 0 }; });
  addEventListener('pointermove', p => { if (!grab) return; if (!grab.moved) { if (Math.abs(p.clientY - grab.y0) < 6) return; grab.moved = true; grab.c.held = true; grab.c.kick = 0; grid.classList.add('grabbing'); grab.y = p.clientY; grab.t = p.timeStamp; return; }
    const dy = p.clientY - grab.y, dt = Math.max(1, p.timeStamp - grab.t); grab.c.s -= dy; grab.v += (-dy / dt - grab.v) * .5; grab.y = p.clientY; grab.t = p.timeStamp; grab.last = performance.now(); });
  const free = () => { if (!grab) return; if (grab.moved) { grab.c.held = false; grab.c.kick = performance.now() - grab.last < 90 ? clamp(grab.v, -4, 4) : 0; thrown = true; setTimeout(() => { thrown = false; }, 0); grid.classList.remove('grabbing'); } grab = null; }; addEventListener('pointerup', free); addEventListener('pointercancel', free);
  grid.addEventListener('click', e => { if (thrown) { e.preventDefault(); e.stopPropagation(); } }, true);
  // The letters: drag one and let go, and it flies, bounces off the edges and spins. Left alone for a moment, it floats home.
  L.forEach(l => { const e = l.el; let px = 0, py = 0, pt = 0, last = 0;
    e.addEventListener('pointerdown', p => { if (p.button) return; try { e.setPointerCapture(p.pointerId); } catch {} l.held = true; l.vx = l.vy = l.va = 0; px = p.clientX; py = p.clientY; pt = p.timeStamp; last = 0; e.classList.add('held'); p.preventDefault(); });
    e.addEventListener('pointermove', p => { if (!l.held) return; const dt = Math.max(1, p.timeStamp - pt), dx = p.clientX - px, dy = p.clientY - py; l.x = clamp(l.x + dx, l.x0, l.x1); l.y = clamp(l.y + dy, l.y0, l.y1); l.vx += (dx / dt - l.vx) * .5; l.vy += (dy / dt - l.vy) * .5; px = p.clientX; py = p.clientY; pt = p.timeStamp; last = performance.now(); });
    const drop = () => { if (!l.held) return; l.held = false; e.classList.remove('held'); l.t = performance.now(); if (l.t - last > 90) l.vx = l.vy = 0; l.vx = clamp(l.vx, -5, 5); l.vy = clamp(l.vy, -5, 5); l.va = l.vx * .14; }; e.addEventListener('pointerup', drop); e.addEventListener('pointercancel', drop); });
  let fed = false;
  every((t, dt) => {
    if (!near(work, 1600)) { if (seen) { seen = false; tiles.forEach(quit); } return; } const show = near(grid, 60); if (!fed) { fed = true; tiles.forEach(q => { q.el.querySelector('img').loading = 'eager'; }); }
    L.forEach(l => { if (!l.held) { if (Math.hypot(l.vx, l.vy) > .02) { const f = Math.exp(-dt / 1100); l.x += l.vx * dt; l.y += l.vy * dt; l.a += l.va * dt; l.vx *= f; l.vy *= f; l.va *= f; l.t = t;
          if (l.x < l.x0 || l.x > l.x1) { l.x = clamp(l.x, l.x0, l.x1); l.vx *= -.78; l.va *= -.6; } if (l.y < l.y0 || l.y > l.y1) { l.y = clamp(l.y, l.y0, l.y1); l.vy *= -.78; } }
        else if (t - l.t > 2400 && (l.x || l.y || l.a)) { const k = 1 - Math.exp(-dt / 320); l.a = (l.a % 360 + 540) % 360 - 180; l.x -= l.x * k; l.y -= l.y * k; l.a -= l.a * k; if (Math.abs(l.x) + Math.abs(l.y) + Math.abs(l.a) < .3) l.x = l.y = l.a = 0; } }
      const sn = l.a * Math.PI / 180, yb = l.y1 - (Math.abs(Math.sin(sn)) * (l.w || 0) + (Math.abs(Math.cos(sn)) - 1) * (l.h || 0)) / 2; if (l.a && l.y > yb) l.y = Math.max(l.y0, yb);
      const key = `translate3d(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px,0) rotate(${l.a.toFixed(2)}deg)`; if (key !== l.key) l.el.style.transform = l.key = key; });
    if (stopped) return;
    if (!show) { if (seen) { seen = false; tiles.forEach(quit); } if (tiles[0].at !== undefined) return; } else if (!seen) { seen = true; if (!first) first = t; }
    // the wall waits a moment on whole films, then eases up to its pace
    speed += ((hold || halt() || seek || !first || t - first < 1200 ? 0 : 1) - speed) * (1 - Math.exp(-dt / 300));
    cols.forEach(c => { if (show && !c.held) c.s += speed * c.pace * dt / 1000; if (c.kick) { c.s += c.kick * dt; c.kick *= Math.exp(-dt / 650); if (Math.abs(c.kick) < .01) c.kick = 0; }
      if (seek?.c === c) { let d = (seek.y + seek.h / 2 - H / 2 - c.s) % c.T; if (d > c.T / 2) d -= c.T; if (d < -c.T / 2) d += c.T; c.s += d * (1 - Math.exp(-dt / 170)); } c.s = (c.s % c.T + c.T) % c.T;
      c.list.forEach(q => { q.at = ((q.y - c.s - c.low) % c.T + c.T) % c.T + c.low; const on = q.at + q.h > -40 && q.at < H + 20; if (q.on !== on) { q.on = on; q.el.style.visibility = on ? '' : 'hidden'; } if (on) q.el.style.transform = `translate3d(${c.x}px,${q.at.toFixed(2)}px,0)`;
        if (q.live && q.v.readyState >= 3 && !q.v.paused) q.v.classList.add('on'); }); });
    // four times a second: the films most in view get to play, four at most (two on a phone)
    if (t - picked > 250) { picked = t; const g = grid.getBoundingClientRect(), lo = Math.max(0, -g.top), hi = Math.min(H, innerHeight - g.top), part = q => Math.max(0, Math.min(hi, q.at + q.ph) - Math.max(lo, q.at)) / Math.max(1, Math.min(hi - lo, q.ph));
      const pick = show && !halt() ? tiles.filter(q => part(q) > (q.live ? .35 : .6)).sort((a, b) => (b.live ? 1 : 0) - (a.live ? 1 : 0) || part(b) - part(a)).slice(0, n === 1 ? 2 : 4) : []; tiles.forEach(q => pick.includes(q) ? take(q) : quit(q)); }
  });
  return { get cols() { return cols.length; }, get tiles() { return tiles; }, get letters() { return L; }, get lanes() { return cols; }, get playing() { return tiles.filter(q => q.live).length; } };
}
