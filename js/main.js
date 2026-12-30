import { CONFIG, SERVICES } from './data.js'; import { every, near, state } from './tick.js';
import { peel } from './peel.js'; import { intro } from './intro.js'; import { hero, logos } from './hero.js'; import { quote } from './quote.js'; import { serve } from './serve.js'; import { room } from './room.js'; import { faces } from './faces.js'; import { mirror } from './mirror.js'; import { foot, idle, eyed } from './end.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
// One part failing must never take the rest of the page with it.
const part = (name, f) => { try { return f(); } catch (e) { console.warn(name, e); return null; } };

// ---------- the player
const player = $('#player'), pv = $('#player-v'); let back = null;
function openFilm(f, from) { back = from; $('#player-t').textContent = f.title; $('#player-k').textContent = f.kind || ''; pv.loop = !!f.loop; pv.src = f.src || `media/films/${f.slug}.mp4`; pv.poster = f.poster || `media/posters/${f.slug}.jpg`; player.showModal(); pv.play().catch(() => {}); }
player.addEventListener('close', () => { pv.pause(); pv.removeAttribute('src'); pv.load(); back?.focus?.({ preventScroll: true }); });
player.addEventListener('click', e => { if (e.target === player || e.target.closest('[data-close]')) player.close(); });
$$('[data-reel]').forEach(b => b.addEventListener('click', () => openFilm({ title: 'The showreel', src: innerWidth > 900 ? 'media/reel-1080.mp4' : 'media/reel-720.mp4', poster: 'media/posters/reel.jpg' }, b)));


// ---------- the brief
const pick = $('#pick'), form = $('#brief'), steps = $$('.pick [data-step]'), go = $('#pick-go'), prev = $('#pick-back'), err = $('#pick-err'), show = $('#pick-big'); let at = 0;
SERVICES.forEach((s, i) => { const l = document.createElement('label'); l.innerHTML = `<input type="radio" name="kind" value="${s.word}"${i ? '' : ' checked'}><span><b>${s.word}</b><span>${s.line}</span></span>`; l.firstChild.addEventListener('change', () => big(i)); $('#kinds').append(l); });
const big = i => { show.innerHTML = `<img src="media/warhol/svc-${i}.webp" alt="" width="560" height="560">`; }, step = n => { at = n; steps.forEach((s, i) => { s.hidden = i !== n; }); go.hidden = n === 2; go.textContent = n ? 'Write the mail' : 'Next'; prev.textContent = n === 1 ? 'Back' : 'Close'; $('#pick-t span').textContent = ['What do you want to make?', 'Tell us the story', 'One last press'][n]; err.textContent = ''; if (n === 1) form.elements.name.focus({ preventScroll: true }); };
const choose = (i = 0, from) => { if (player.open) player.close(); back = from; form.querySelectorAll('[name=kind]')[i].checked = true; big(i); step(0); pick.showModal(); }; $$('[data-book]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); choose(0, b); }));
const send = () => { const d = new FormData(form), g = k => (d.get(k) || '').toString().trim(); if (!g('name') || !g('contact')) { err.textContent = !g('name') ? 'Add your name so we know who’s asking.' : 'Add an email or phone number so we can reply.'; form.elements[!g('name') ? 'name' : 'contact'].focus(); return; } const text = `We want to make: ${g('kind')}\nName: ${g('name')}\nCompany: ${g('company')}\nReach me at: ${g('contact')}\n\n${g('message')}`; $('#pick-wa').href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`; step(2); location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`${g('kind')} for ${g('company') || g('name')}`)}&body=${encodeURIComponent(text)}`; };
form.addEventListener('submit', e => { e.preventDefault(); at ? send() : step(1); }); go.addEventListener('click', () => at ? send() : step(1)); prev.addEventListener('click', () => at === 1 ? step(0) : pick.close()); pick.addEventListener('click', e => { if (e.target === pick) pick.close(); }); pick.addEventListener('close', () => back?.focus?.({ preventScroll: true }));

// ---------- the page
logos(); const first = part('hero', hero), pl = part('stickers', peel); part('ethos', quote); const rows = part('services', serve); const climb = part('work', () => room(openFilm)), shots = null, fc = part('faces', faces), wall = part('mirror', mirror); part('foot', foot); part('nav logo', () => eyed(document.getElementById('nav-logo'), () => root.classList.contains('past') && !root.classList.contains('feet'), false)); const walk = part('idle', idle);
const nav = $('#nav'), links = $$('.nav a[href^="#"]:not(.nav__logo):not([data-book])'), secs = links.map(a => $(a.getAttribute('href'))), top = $('#top'), last = $('#foot'), flogo = $('#foot-logo'); let y0 = scrollY, was = -2;
every(() => { const y = scrollY, h = innerHeight; if (Math.abs(y - y0) > 6) { nav.classList.toggle('away', y > y0 && y > 120); y0 = y; } nav.classList.toggle('solid', y > 60); root.classList.toggle('past', y > top.offsetHeight * .62); root.classList.toggle('end', last.getBoundingClientRect().top < h * .6); const fl = flogo?.getBoundingClientRect(); root.classList.toggle('feet', !!fl && fl.top < h && fl.bottom > 0);
  let on = -1; secs.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= h * .4 && r.bottom > h * .4) on = i; }); if (y + h >= root.scrollHeight - 2) on = secs.indexOf(last); if (on !== was) { was = on; links.forEach((a, i) => i === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); } });
intro(() => { first?.place?.(); }, first);
window.__aihi = { first, rows, climb, shots, faces: fc, wall, walk, choose, step, state, peel: pl };
