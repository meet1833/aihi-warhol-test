// The room: one strip of films shown three times (floor, back wall, ceiling) and folded at the corners. It climbs by itself.
import { FILMS } from './data.js'; import { linker } from './films.js'; import { every, near, state } from './tick.js';
const POS = { rizta: '42% 50%', teen: '40% 50%' };
export function room(openFilm) {
  const work = document.getElementById('work'), box = document.getElementById('box'), link = linker(openFilm);
  const card = (f, live) => { const a = link(document.createElement('a'), f); a.className = `print print--${f.shape}`; a.dataset.slug = f.slug; const pos = POS[f.slug] || '50% 50%';
    a.innerHTML = `<span class="print__pic"><img src="media/posters/${f.slug}.jpg" alt="" loading="lazy" decoding="async" draggable="false" style="object-position:${pos}">${live ? `<video muted loop playsinline preload="none" style="object-position:${pos}"></video>` : '<canvas width="640" height="400"></canvas>'}</span><b><span>${f.title}</span><i>${f.kind}</i></b>`;
    if (live) a.setAttribute('aria-label', `Watch ${f.title}, ${f.kind}`); else a.tabIndex = -1; return a; };
  const strips = ['up', 'mid', 'down'].map(k => { const fold = box.querySelector(`.fold--${k}`), s = document.createElement('div'); s.className = 'strip'; FILMS.forEach(f => s.append(card(f, k === 'mid'))); if (k !== 'mid') fold.setAttribute('aria-hidden', 'true'); fold.append(s); return s; });
  if (state.still) return;
  const [up, mid, down] = strips, cards = [...mid.children]; let H = 0, D = 0, T = 0, tall = 0, spots = [], s = 0, speed = 1, seek = -1, hold = false, seen = false, drawn = 0;
  const measure = () => { H = mid.parentNode.clientHeight; D = up.parentNode.clientHeight; T = mid.offsetHeight; spots = cards.map(c => ({ y: c.offsetTop, h: c.offsetHeight })); tall = Math.max(...spots.map(p => p.h)); }; measure(); s = spots[0].y + spots[0].h / 2 - H * .62; addEventListener('resize', measure); document.fonts?.ready.then(measure);
  // Resting the pointer on a film stops the climb so it can be read and clicked. Tabbing to one brings it to the wall.
  cards.forEach((c, i) => { c.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') hold = true; }); c.addEventListener('pointerleave', () => { hold = false; }); c.addEventListener('focus', () => { if (c.matches(':focus-visible')) { mid.parentNode.scrollTop = 0; seek = i; hold = true; } }); c.addEventListener('blur', () => { seek = -1; hold = false; }); });
  // The part of a film that has folded on to the floor or ceiling shows the same frame as the part on the wall.
  const fold = (e, v) => { const c = e._c ||= e.querySelector('canvas'), r = e.offsetWidth / e.firstElementChild.offsetHeight; if (!e._x) { c.height = Math.round(c.width / r); e._x = c.getContext('2d'); } const vw = v.videoWidth, vh = v.videoHeight, w = Math.min(vw, vh * r), h = w / r, at = parseFloat(v.style.objectPosition) / 100; e._x.drawImage(v, (vw - w) * at, (vh - h) / 2, w, h, 0, 0, c.width, c.height); };
  // Films and their stills are fetched before the room comes into view, one film at a time, so scrolling never waits for them.
  let fed = 0, began = 0; const feed = t => { if (t - fed < 240) return; const low = -D - tall; let pick = -1, far = H * 1.7; spots.forEach((p, i) => { if (cards[i]._fed) return; const y = ((p.y - s - low) % T + T) % T + low, d = Math.abs(y + p.h / 2 - H / 2); if (d < far) { far = d; pick = i; } }); if (pick < 0) return; fed = t; cards[pick]._fed = true; strips.forEach(k => { k.children[pick].querySelector('img').loading = 'eager'; }); const v = cards[pick].querySelector('video'); v.preload = 'auto'; v.src = `media/loops/${FILMS[pick].slug}.mp4`; };
  every((t, dt) => {
    if (near(work, 2400)) feed(t); if (!near(work, 200)) { if (seen) { seen = false; cards.forEach(c => c.querySelector('video').pause()); } return; } seen = true;
    speed += ((hold || state.paused || seek >= 0 ? 0 : 1) - speed) * (1 - Math.exp(-dt / 220)); s += speed * H * .15 * dt / 1000;
    if (seek >= 0) { let d = (spots[seek].y + spots[seek].h / 2 - H / 2 - s) % T; if (d > T / 2) d -= T; if (d < -T / 2) d += T; s += d * (1 - Math.exp(-dt / 170)); } s = ((s % T) + T) % T;
    const low = -D - tall, paint = t - drawn > 40; if (paint) drawn = t;
    spots.forEach((p, i) => { let y = p.y - s; y = ((y - low) % T + T) % T + low; const dy = y - p.y, c = cards[i], v = c.querySelector('video'); let any = false;
      [[up, D, y < 0], [down, -H, y + p.h > H], [mid, 0, true]].forEach(([strip, add, on]) => { const e = strip.children[i], show = strip === mid ? any || (y + p.h > -20 && y < H + 20) : on && y + p.h + add > -20 && y + add < D + 20; any ||= show; if (e._on !== show) { e._on = show; e.style.visibility = show ? '' : 'hidden'; } if (show && paint && strip !== mid && v.classList.contains('on')) fold(e, v); if (show) e.style.transform = `translate3d(0,${(dy + add).toFixed(2)}px,0)`; });
      const on = any && !state.paused; if (on && v.paused && cards[i]._fed && (c._go || t - began > 170)) { if (!c._go) { c._go = true; began = t; } v.play().catch(() => {}); } else if (!on && !v.paused) v.pause(); const ready = v.readyState >= 3 || v.classList.contains('on'); if (ready && on && !v.classList.contains('on')) v.classList.add('on'); });
  });
  return { get s() { return s; } };
}
