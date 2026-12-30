// The pair of eyes that rests at the top centre of the title page after the opening. A photograph with the eyeballs painted out (eyes-top.webp),
// an eyeball drawn here that follows the pointer, and the same eyes shut (eyes-top-shut.webp) for a wink now and then. With no pointer (a phone) they look around by themselves.
import { every, clamp, state } from './tick.js'; import { mouse } from './stickers.js';
// From tools/round8/eyes.py, in the picture's own 600 x 191 units: the opening of each eye, the middle of each eyeball and its radius.
const OPEN = [[[76.8, 108.5], [87.7, 102.3], [101.7, 97.3], [115.7, 91.1], [131.2, 87.4], [149.8, 86.1], [168.5, 88], [182.4, 92.4], [196.4, 101.4], [196.4, 106.6], [180.9, 118.4], [162.2, 123.4], [140.5, 124.7], [118.8, 122.8], [100.1, 117.8], [84.6, 112.2]],
  [[527.1, 108.5], [516.3, 102.3], [502.3, 97.3], [488.3, 91.1], [472.8, 87.4], [454.2, 86.1], [435.5, 88], [421.6, 92.4], [407.6, 101.4], [407.6, 106.6], [423.1, 118.4], [441.7, 123.4], [463.5, 124.7], [485.2, 122.8], [503.8, 117.8], [519.4, 112.2]]];
const MID = [[139.6, 100], [464.4, 100]], R = 24, W = 600, H = 191, REACH = [20, 6], SHUT = 110, HOLD = 150; // REACH: how far an eyeball travels. SHUT, HOLD: a wink's way down (and up) and its hold, ms
export const EYE_Y = 105.3 / H; // how far down the picture the eyes sit, for the opening's landing
export function look(c, live) { if (!c) return; const x = c.getContext('2d'), pics = ['media/warhol/eyes-top.webp', 'media/warhol/eyes-top-shut.webp'].map(src => Object.assign(new Image(), { src })), eyes = [0, 1].map(() => ({ x: 0, y: 0, w: 0, at: -1 })); // w: how far this eye is shut. at: when its wink began
  const paths = OPEN.map(q => { const p = new Path2D(); q.forEach(([a, b], i) => i ? p.lineTo(a, b) : p.moveTo(a, b)); p.closePath(); return p; });
  let drawn = '', next = 0; const got = i => pics[i].complete && pics[i].naturalWidth > 0; pics.forEach(i => i.decode().then(() => { drawn = ''; }, () => {})); // each picture on its own: the open pair shows as soon as it is in, winks start once the shut pair is
  const half = (i, pic, a) => { if (a <= 0 || !pic.complete || !pic.naturalWidth) return; x.globalAlpha = a; x.drawImage(pic, i * W / 2, 0, W / 2, H, i * W / 2, 0, W / 2, H); };
  const draw = () => { x.clearRect(0, 0, W, H); eyes.forEach((e, i) => { const o = 1 - e.w; half(i, pics[0], o);
      if (o > 0) { const cx = MID[i][0] + e.x * REACH[0], cy = MID[i][1] + e.y * REACH[1], g = x.createRadialGradient(cx, cy, R * .35, cx, cy, R); g.addColorStop(0, '#060504'); g.addColorStop(.82, '#191513'); g.addColorStop(1, '#060504');
        x.save(); x.clip(paths[i]); x.globalAlpha = o; x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.fillStyle = '#ffe5d5'; x.beginPath(); x.arc(cx + 3.5, cy - 7.5, 2.6, 0, 7); x.fill();
        const s = x.createLinearGradient(0, 86, 0, 104); s.addColorStop(0, 'rgba(0,0,0,.7)'); s.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = s; x.fillRect(i * W / 2, 80, W / 2, 30); x.restore(); } // the lid's shadow on the eyeball
      half(i, pics[1], e.w); }); x.globalAlpha = 1; };
  const wink = (i, t) => { if (eyes[i].at < 0 && got(1)) eyes[i].at = t; };
  every((t, dt) => { if (!got(0) || !live()) return; const k = 1 - Math.exp(-dt / 110), r = c.getBoundingClientRect(), near = mouse.t > 0 && !mouse.touch; // a pointer that has moved at least once
    if (!next) next = t + 1400; if (!state.still && t > next) { next = t + 3200 + Math.random() * 5200; const both = Math.random() < .3; wink(1, t); if (both) wink(0, t); }
    eyes.forEach((e, i) => { const mx = r.left + r.width * MID[i][0] / W, my = r.top + r.height * MID[i][1] / H, gx = near ? clamp((mouse.x - mx) / 260, -1, 1) : state.still ? 0 : Math.sin(t / 1900) * .7, gy = near ? clamp((mouse.y - my) / 300, -.6, 1) : state.still ? 0 : Math.sin(t / 2700 + 1) * .3;
      e.x += (gx - e.x) * k; e.y += (gy - e.y) * k; if (e.at >= 0) { const u = t - e.at; e.w = u < SHUT ? u / SHUT : u < SHUT + HOLD ? 1 : u < 2 * SHUT + HOLD ? 1 - (u - SHUT - HOLD) / SHUT : 0; if (u >= 2 * SHUT + HOLD) e.at = -1; } });
    const key = eyes.map(e => `${e.x.toFixed(2)},${e.y.toFixed(2)},${e.w.toFixed(2)}`).join(); if (key !== drawn) { drawn = key; draw(); } });
  return { eyes, wink: i => wink(i, performance.now()) };
}
