// What we make: five ink bands on black. A band shows only its title until it is scrolled to the middle of the screen, pointed at, focused or tapped; then its ink floods in and its picture, line and link pop out.
import { SERVICES } from './data.js'; import { every, near, state, clamp } from './tick.js'; import { mouse } from './stickers.js';
// A full circle is drawn as four quarter arcs: two half arcs go lopsided as soon as their numbers are rounded. s = 1 draws it the other way round, which cuts a hole.
const R = v => Math.round(v * 10) / 10, disc = (x, y, r, s = 0) => { x = R(x); r = R(r); const u = s ? -r : r; return `M${R(x - r)} ${R(y)}a${r} ${r} 0 0 ${s} ${r} ${u} ${r} ${r} 0 0 ${s} ${r} ${-u} ${r} ${r} 0 0 ${s} ${-r} ${-u} ${r} ${r} 0 0 ${s} ${-r} ${u}z`; };
// The five print textures: dots, slanted stripes, zigzags, rings, checks. Each returns one path for a w x h swatch that bleeds off the right edge of the page.
// m(x, y) is how heavy the ink is at that spot (0 on the left, 1 on the right), k scales the pattern, o is where the top edge of the band crosses the swatch, cy is the height the rings are centred on
// and q is the height of one row of the pattern: rows start at the top edge of the band and a whole number of them fills a band at rest, so no row is cut to a sliver.
// ROW is how tall one row of each texture is on a 600 wide swatch (0: that texture has no rows).
const ROW = [13, 0, 48, 0, 24], TEX = [
  (w, h, k, m, o, cy, s) => { let d = ''; const p = 2 * s; for (let n = -Math.ceil(o / s) - 1; o + n * s < h + p; n++) for (let x = w - (n & 1) * s, y = o + (n + .5) * s; x > -p; x -= p) { const a = m(x, y) * p * .34; if (a > .5) d += disc(x, y, a); } return d; },
  (w, h, k, m) => { let d = ''; const p = 34 * k, n = 10; for (let x = w; x > -h - p; x -= p) { const l = [], r = []; let fat = 0; for (let i = 0; i <= n; i++) { const X = x + h * i / n, y = h * (1 - i / n), t = m(X, y) * p * .6; fat = Math.max(fat, t); l.push(`${R(X)} ${R(y)}`); r.unshift(`${R(X + t)} ${R(y)}`); } if (fat > .6) d += `M${l.join('L')}L${r.join('L')}z`; } return d; },
  (w, h, k, m, o, cy, q) => { let d = ''; const s = q / 2, a = q * .22; for (let y = o + q / 2 - Math.ceil(o / q) * q; y < h + q; y += q) { const up = [], dn = []; for (let i = 0; i * s < w + s; i++) { const x = w - i * s, v = y + (i % 2 ? a : -a), t = m(x, y) * q * .26; if (t < .5) break; up.push(`${R(x)} ${R(v - t)}`); dn.unshift(`${R(x)} ${R(v + t)}`); } if (up.length > 2) d += `M${up.join('L')}L${dn.join('L')}z`; } return d; },
  (w, h, k, m, o, cy) => { const s = 30 * k, cx = w * .72, full = m(cx, cy) || 1; let d = disc(cx, cy, s * .36); for (let r = s; r < cx; r += s) { const t = m(cx - r, cy) / full * s * .31; if (t > .7) d += disc(cx, cy, r + t) + disc(cx, cy, r - t, 1); } return d; },
  (w, h, k, m, o, cy, c) => { let d = ''; for (let n = -Math.ceil(o / c); o + n * c < h; n++) for (let i = n & 1; i * c < w + c; i += 2) { const x = w - (i + .5) * c, y = o + (n + .5) * c, s = R(clamp(m(x, y) * 1.2) * c); if (s > .8) d += `M${R(x - s / 2)} ${R(y - s / 2)}h${s}v${s}h${-s}z`; } return d; },
];
export function serve() {
  const list = document.getElementById('serve'); if (!list) return null;
  const root = document.documentElement, still = () => state.still || root.classList.contains('still'), phone = matchMedia('(max-width:700px)'), touchy = matchMedia('(hover:none),(max-width:700px)');
  const rows = SERVICES.map((s, i) => { const li = document.createElement('li'); li.className = 'sv'; li.style.setProperty('--ink', s.ink); li.style.setProperty('--n', i);
    li.innerHTML = `<i class="sv__ink" aria-hidden="true"></i><i class="sv__t" aria-hidden="true"><svg preserveAspectRatio="xMaxYMin slice" focusable="false"><path fill="currentColor"/></svg></i><h3 class="sv__h"><button type="button" id="sv-b${i}" aria-expanded="false" aria-controls="sv-p${i}"><span>${s.name}</span></button></h3><div class="sv__p" id="sv-p${i}" inert><span class="sv__pic"><img data-src="media/warhol/svc-${i}.webp" alt="" width="560" height="560" decoding="async"></span><p class="sv__say">${s.line}</p><p class="sv__do"><a class="btn sv__go" href="#work">Our work<span class="sr">: ${s.name}</span></a></p></div>`;
    li.addEventListener('scroll', () => { li.scrollTop = 0; }); list.append(li);
    return { li, b: li.querySelector('button'), p: li.querySelector('.sv__p'), t: li.querySelector('.sv__t'), pic: li.querySelector('.sv__pic'), x: 0, y: 0 }; });
  let at = -1, hov = -1, by = '', px = -1, py = -1, ptr = -1e9, got = false, shown = false, rz = 0, sy = scrollY, st = 0;
  const idx = el => { const li = el instanceof Element ? el.closest('.sv') : null; return li ? rows.findIndex(r => r.li === li) : -1; };
  // Only one band is open at a time. -1 shuts them all.
  const open = i => { i = Number.isInteger(i) && i >= 0 && i < rows.length ? i : -1; if (i === at) return; if (i >= 0) show(); at = i; rows.forEach((r, k) => { const on = k === i; r.li.classList.toggle('on', on); r.b.setAttribute('aria-expanded', on); r.p.toggleAttribute('inert', !on); if (!on) r.x = r.y = 0; }); list.classList.toggle('has', i >= 0); };
  // The textures are drawn for the size they are shown at, and again when that size changes.
  // A shut band is a different height from a band at rest, so its texture is scaled a hair (--z, never more than a sixth) until whole rows fit it too.
  const draw = () => { const ph = phone.matches, rest = (list.clientHeight - 4 * (parseFloat(getComputedStyle(list).rowGap) || 0)) / 5, shut = parseFloat(getComputedStyle(rows[0].p).top) || rows[0].p.offsetTop; rows.forEach((r, i) => { const j = i % TEX.length, w = r.t.clientWidth, h = r.t.clientHeight, o = Math.max(0, -r.t.offsetTop), cy = ph ? rest / 2 : h / 2, k = ph ? .72 : w / 600, key = [w, h, o, cy, ph, rest, shut].join(); if (!w || !h || key === r.key) return; r.key = key;
    const q = ROW[j] ? rest / Math.max(1, Math.round(rest / (ROW[j] * k))) : 0, z = q && shut ? shut / (Math.max(1, Math.round(shut / q)) * q) : 1; r.li.style.setProperty('--z', Math.abs(z - 1) > .012 && Math.abs(z - 1) < .17 ? z.toFixed(4) : 1);
    r.t.firstChild.setAttribute('viewBox', `0 0 ${w} ${h}`); r.t.firstChild.firstChild.setAttribute('d', TEX[j](w, h, k, (x, y) => clamp(x / (w * .86)) ** (ph ? 1.9 : 1.5) * (ph ? clamp((h - y) / 60) : 1), o, cy, q)); }); };
  // What depends on the words: the titles shrink together if the longest would run into its texture or picture, and the open band grows if a line needs more room.
  const size = () => { list.style.removeProperty('--fit'); list.style.removeProperty('--ho'); let fit = 1, more = 0;
    rows.forEach(r => { const s = r.b.firstChild, d = r.p.lastChild, end = Math.min(r.t.offsetLeft + r.t.offsetWidth * .06, phone.matches ? 1e9 : r.pic.offsetLeft - 16); fit = Math.min(fit, (end - s.offsetLeft) / s.offsetWidth); more = Math.max(more, d.offsetTop + d.offsetHeight + parseFloat(getComputedStyle(r.p).paddingBottom) - r.p.clientHeight); });
    if (fit < 1) list.style.setProperty('--fit', Math.max(.4, fit).toFixed(3)); if (more > 1) list.style.setProperty('--ho', `${Math.ceil(rows[0].p.offsetTop + rows[0].p.clientHeight + more)}px`); draw(); };
  size(); addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(size, 160); }); document.fonts?.ready.then(size);
  const show = () => { if (!shown) { shown = true; list.classList.add('in'); } }; if (still()) show();

  // The threshold is thick: the pointer has to be well inside the next band before that one takes over, and well clear of the list before the open one shuts. So a hand resting on the line between two bands never makes them flicker.
  const point = (el, rest) => { const i = idx(el); if (i < 0 && el instanceof Node && list.contains(el)) return; if (i === hov) return;
    if (!rest && i >= 0 && at >= 0 && i !== at) { const q = rows[i].li.getBoundingClientRect(), deep = i > at ? py - q.top : q.bottom - py; if (deep < clamp(q.height * .22, 10, 22)) return; }
    if (i < 0 && at >= 0 && by === 'mouse') { const q = list.getBoundingClientRect(); if (px > q.left && px < q.right && py > q.top - 26 && py < q.bottom + 26) return; }
    hov = i; if (i >= 0) { by = 'mouse'; open(i); } else if (by === 'mouse') open(-1); };
  // Mouse: a real move over a band opens it and a real move off the list shuts what the mouse opened. Bands sliding under a pointer that stays put change nothing.
  addEventListener('pointermove', e => { if (e.pointerType === 'touch' || (e.clientX === px && e.clientY === py)) return; px = e.clientX; py = e.clientY; point(e.target); }, { passive: true });
  root.addEventListener('pointerleave', e => { if (e.pointerType === 'touch' || hov < 0) return; hov = -1; if (by === 'mouse') open(-1); });
  // Keyboard: focus on a title opens its band, pressing it opens or shuts it, and tabbing out of the list shuts it. Focus that a press or a tap has just put there is left to the click.
  const stamp = () => { ptr = performance.now(); }; list.addEventListener('pointerdown', stamp, { passive: true }); list.addEventListener('pointerup', stamp, { passive: true });
  list.addEventListener('focusin', e => { show(); const i = idx(e.target); if (i < 0 || !e.target.matches('.sv__h button')) return; let key = performance.now() - ptr > 700; try { key = key || e.target.matches(':focus-visible'); } catch {} if (key) { by = 'key'; open(i); } });
  list.addEventListener('focusout', () => setTimeout(() => { if (by === 'key' && !list.contains(document.activeElement)) { by = ''; open(-1); } }));
  // Touch: a tap on a band opens it, a second tap shuts it. A mouse press only ever opens.
  list.addEventListener('click', e => { const i = idx(e.target); if (i < 0 || e.target.closest('a')) return; if (!e.detail) { by = 'key'; open(at === i ? -1 : i); } else if (mouse.touch) { by = 'touch'; open(at === i ? -1 : i); } else { by = 'mouse'; hov = i; open(i); } });

  every((t, dt) => {
    if (!got && near(list, innerHeight)) { got = true; rows.forEach(r => { const im = r.pic.firstChild; im.src = im.dataset.src; }); size(); }
    if (!shown && near(list, -Math.min(160, innerHeight * .2))) show();
    // Scrolling: an unseen pointer rests on the middle of the screen. The band that passes under it opens, the way it would under a real one, and the next takes over as it arrives.
    // That is for touch screens only. The open band keeps its turn until the middle of the screen is well past its edge (.3 of a band), so a finger resting on a line between two bands never flips them back and forth.
    // With a mouse nothing opens by scrolling: when the page comes to rest, the band under the pointer opens, as if the mouse had just moved there.
    if (scrollY !== sy) { sy = scrollY; if (!touchy.matches) st = t; else if (by !== 'key' && near(list, 0)) { const q = list.getBoundingClientRect(), n = rows.length, f = (innerHeight * .5 - q.top) / q.height * n, keep = by === 'scroll' && at >= 0 && f > at - .3 && f < at + 1.3, i = keep ? at : f >= 0 && f < n ? Math.floor(f) : -1; if (i !== at && (i >= 0 || by === 'scroll')) { by = 'scroll'; hov = -1; open(i); } } }
    else if (st && t - st > 140) { st = 0; if (px >= 0 && !mouse.touch && by !== 'key' && near(list, 0)) { hov = -2; point(document.elementFromPoint(px, py), true); if (hov === -2) hov = at; } }
    if (at < 0 || still() || !near(list, 0)) return;
    // the open picture leans a little towards the pointer
    const r = rows[at], q = r.li.getBoundingClientRect(), live = !mouse.touch && hov === at, k = 1 - Math.exp(-dt / 150);
    r.x += ((live ? clamp((mouse.x - q.left) / q.width * 2 - 1, -1, 1) : 0) - r.x) * k; r.y += ((live ? clamp((mouse.y - q.top) / q.height * 2 - 1, -1, 1) : 0) - r.y) * k;
    r.pic.style.transform = phone.matches ? '' : `translate(${(r.x * 18).toFixed(2)}px,${(r.y * 10).toFixed(2)}px) rotate(${(r.x * 2.2).toFixed(2)}deg)`;
  });
  return { open, get at() { return at; } };
}
