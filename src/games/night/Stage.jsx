// The picture: a server room at night, drawn in 16-pixel tiles on a canvas.
import { useEffect, useRef } from 'react';

const T = 16;
const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];
const lit = (tile, tick) => (tick + 'abc'.indexOf(tile) * 2) % 6 < 4; // same rule as in silk.js
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function tile(c, ch, x, y, frame, time, tick) {
  const px = x * T;
  const py = y * T;
  const box = (color, a, b, w, h) => { c.fillStyle = color; c.fillRect(px + a, py + b, w, h); };
  if (ch === '#') {
    // A server rack with small lights.
    box('#15162a', 0, 0, 16, 16); box('#2a2c4d', 1, 1, 14, 13); box('#1d1f3a', 2, 3, 12, 3); box('#1d1f3a', 2, 8, 12, 3);
    const n = (x * 7 + y * 13) % 5;
    const blink = Math.floor(time / 700 + n * 1.7) % 4 === 0;
    box(blink ? '#63d295' : '#2f5c4a', 3 + n, 4, 1, 1);
    box(n === 2 ? '#ffd84a' : '#3b4a8a', 11 - n, 9, 1, 1);
    return;
  }
  box((x + y) % 2 ? '#565b8c' : '#5d6295', 0, 0, 16, 16);
  if (ch === 'E' || ch === 'L') {
    const free = ch === 'E' || frame.open;
    box('#15162a', 0, 0, 16, 16); box(free ? '#2f9e66' : '#a33b45', 2, 1, 12, 15);
    if (free) { box('#7ff0b1', 4, 3, 8, 13); box('#d9ffe9', 6, 5, 4, 11); } else { box('#ffd84a', 5, 7, 6, 5); box('#15162a', 7, 9, 2, 2); c.strokeStyle = '#ffd84a'; c.lineWidth = 1; c.strokeRect(px + 6.5, py + 4.5, 3, 3); }
  }
  if ('abc'.includes(ch)) {
    box('#15162a', 5, 0, 6, 2); box('#15162a', 5, 14, 6, 2);
    if (lit(ch, tick)) { box('rgba(255,70,90,.28)', 4, 2, 8, 12); box('#ff465a', 6, 2, 4, 12); box('#ffe3e6', 7, 2, 2, 12); } else { box('rgba(255,70,90,.4)', 7, 2, 2, 1); box('rgba(255,70,90,.4)', 7, 13, 2, 1); }
  }
  if (ch === 'o' && !frame.gone.includes(`${x},${y}`)) {
    const w = calm() ? 0 : Math.round(Math.sin(time / 180 + x * 2 + y));
    box('#15162a', 4 + w, 6, 1, 1); box('#15162a', 11 + w, 6, 1, 1); box('#15162a', 3 + w, 9, 10, 1); box('#15162a', 4 + w, 12, 1, 1); box('#15162a', 11 + w, 12, 1, 1);
    box('#ff7a3d', 5 + w, 6, 6, 7); box('#15162a', 6 + w, 4, 4, 2); box('#15162a', 7.5 + w, 6, 1, 7); box('#15162a', 6 + w, 8, 1, 1); box('#15162a', 9 + w, 10, 1, 1);
  }
}

function spider(c, x, y, angle, walking, time, mood) {
  c.save();
  c.translate(x * T + 8, y * T + 8);
  c.rotate(angle);
  const box = (color, a, b, w, h) => { c.fillStyle = color; c.fillRect(a, b, w, h); };
  const step = walking && Math.floor(time / 70) % 2 ? 1 : 0;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const dy = -4 + i * 2.6 + ((i % 2) === step ? -0.8 : 0.8);
      const out = i < 2 ? -1.6 : 1.6;
      box('#0d0e1c', side > 0 ? 2 : -6, dy, 4, 1.1);
      box('#0d0e1c', side * 6 - 0.6, Math.min(dy, dy + out), 1.2, 2.4);
    }
  }
  box('#0d0e1c', -3.5, -1, 7, 7); box('#0d0e1c', -2.5, 5, 5, 2); // body
  box('#ffd84a', -1, 1, 2, 1); box('#ffd84a', -0.5, 2, 1, 1); box('#ffd84a', -1, 3, 2, 1);
  box('#0d0e1c', -3, -5, 6, 5); // head, with the eyes at the front
  if (mood === 'bad') { box('#ff7b80', -2.5, -5, 2, 1); box('#ff7b80', 0.5, -5, 2, 1); } else { box('#fff', -2.5, -5.5, 2, 2); box('#fff', 0.5, -5.5, 2, 2); box('#0d0e1c', -1.8, -5.5, 0.9, 0.9); box('#0d0e1c', 0.9, -5.5, 0.9, 0.9); }
  c.restore();
}

/** frames: everything up to now, the last one is what to show. ms: how long the step to it takes. */
export default function Stage({ rows, frames, ms, label }) {
  const canvas = useRef(null);
  const live = useRef({});
  if (live.current.frames !== frames) live.current = { rows, frames, ms, since: performance.now() };
  useEffect(() => {
    const el = canvas.current;
    const c = el.getContext('2d');
    let id = 0;
    const draw = (time) => {
      id = requestAnimationFrame(draw);
      const { rows: map, frames: list, ms: long, since } = live.current;
      const w = map[0].length;
      const h = map.length;
      const dpr = window.devicePixelRatio || 1;
      const scale = Math.max(1, Math.floor((Math.min(el.clientWidth / (w * T), el.clientHeight / (h * T))) * dpr * 4) / 4);
      const W = Math.round(el.clientWidth * dpr);
      const H = Math.round(el.clientHeight * dpr);
      if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
      const now = list.at(-1);
      const before = list.at(-2) || now;
      const t = calm() ? 1 : Math.min(1, (time - since) / Math.max(1, long * 0.8));
      const ease = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      const hit = now.kind === 'bonk' || now.kind === 'locked';
      const push = hit ? Math.sin(Math.PI * t) * 0.35 : 0;
      const x = before.x + (now.x - before.x) * ease + DX[now.dir] * push;
      const y = before.y + (now.y - before.y) * ease + DY[now.dir] * push;
      let turn = now.dir - before.dir;
      if (turn > 2) turn -= 4;
      if (turn < -2) turn += 4;
      const dance = now.kind === 'home' && !calm() ? Math.sin(time / 90) * 0.35 : 0;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = '#0d0e1c';
      c.fillRect(0, 0, W, H);
      c.setTransform(scale, 0, 0, scale, Math.round((W - w * T * scale) / 2), Math.round((H - h * T * scale) / 2));
      map.forEach((r, ty) => [...r].forEach((ch, tx) => tile(c, ch, tx, ty, now, time, now.tick)));
      // The thread behind her shows the way she came.
      c.strokeStyle = 'rgba(255,255,255,.55)';
      c.lineWidth = 0.8;
      c.beginPath();
      list.forEach((f, i) => { if (i === list.length - 1) return; c[i ? 'lineTo' : 'moveTo'](f.x * T + 8, f.y * T + 8); });
      c.lineTo(x * T + 8, y * T + 8);
      c.stroke();
      // Night, with a small lamp around the spider.
      const glow = c.createRadialGradient(x * T + 8, y * T + 8, T, x * T + 8, y * T + 8, T * 6);
      glow.addColorStop(0, 'rgba(13,14,28,0)');
      glow.addColorStop(1, 'rgba(13,14,28,.42)');
      c.fillStyle = glow;
      c.fillRect(0, 0, w * T, h * T);
      const bad = !['home', 'start', 'move', 'turn', 'grab', 'pause', 'open', 'ask', 'say'].includes(now.kind);
      spider(c, x, y, (before.dir + turn * ease) * (Math.PI / 2) + dance, t < 1 && now.kind === 'move', time, bad ? 'bad' : '');
      if (now.kind === 'zap' && t < 1 && !calm()) { c.fillStyle = 'rgba(255,70,90,.3)'; c.fillRect(0, 0, w * T, h * T); }
    };
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, []);
  return <canvas ref={canvas} className="night-canvas" role="img" aria-label={label} />;
}
