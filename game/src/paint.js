// paint.js — small canvas painting primitives shared by every postcard scene.
// Everything in Twin Postcards is drawn in code: no images, no fonts, no network.

// Deterministic seeded random so both twin pictures scatter their stars,
// flowers and grass in exactly the same places.
export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}

export function skyGradient(c, w, h, stops) {
  const g = c.createLinearGradient(0, 0, 0, h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}

export function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

export function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 26], [-30, 6, 19], [30, 6, 21], [-12, -10, 18], [14, -8, 16]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
  rr(c, x - 48 * s, y, 96 * s, 16 * s, 8 * s); c.fill();
}

export function bird(c, x, y, s, stroke, flap = 0) {
  const lift = Math.sin(flap) * 4 * s;
  c.beginPath();
  c.moveTo(x - 14 * s, y + lift);
  c.quadraticCurveTo(x - 5 * s, y - 7 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 7 * s, x + 14 * s, y + lift);
  c.strokeStyle = stroke; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}

export function pine(c, x, y, h, dark, light) {
  c.fillStyle = '#5a3d26'; c.fillRect(x - h * 0.035, y - h * 0.16, h * 0.07, h * 0.16);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const ty = y - h * 0.12 - (h * 0.78 * i) / tiers;
    const tw = h * (0.42 - i * 0.075);
    poly(c, [[x - tw / 2, ty], [x + tw / 2, ty], [x, ty - h * 0.34]], i % 2 ? light : dark);
  }
}

export function roundTree(c, x, y, s, dark, light, fruit) {
  c.strokeStyle = '#6b4630'; c.lineWidth = 9 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4 * s, y - 34 * s, x - 2 * s, y - 58 * s); c.stroke();
  c.lineWidth = 5 * s;
  c.beginPath(); c.moveTo(x, y - 40 * s); c.lineTo(x - 26 * s, y - 66 * s); c.stroke();
  c.beginPath(); c.moveTo(x, y - 46 * s); c.lineTo(x + 28 * s, y - 72 * s); c.stroke();
  for (const [dx, dy, r, col] of [[-30, -78, 30, dark], [30, -82, 32, dark], [0, -104, 38, light], [-14, -66, 26, light], [18, -62, 24, light]]) {
    circle(c, x + dx * s, y + dy * s, r * s, col);
  }
  if (fruit) {
    const rng = makeRng(Math.round(x * 7 + y));
    for (let i = 0; i < 9; i++) {
      circle(c, x + (rng() - 0.5) * 84 * s, y - (58 + rng() * 62) * s, 4.2 * s, fruit);
    }
  }
}

export function house(c, x, y, w, h, wall, roof, opts = {}) {
  // y is the ground line; the house rises h above it.
  c.fillStyle = wall; c.fillRect(x, y - h, w, h);
  c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(x + w - w * 0.18, y - h, w * 0.18, h);
  poly(c, [[x - w * 0.09, y - h], [x + w * 1.09, y - h], [x + w / 2, y - h - h * 0.52]], roof);
  poly(c, [[x + w / 2, y - h - h * 0.52], [x + w * 1.09, y - h], [x + w * 0.82, y - h]], 'rgba(0,0,0,0.14)');
  if (opts.chimney) {
    c.fillStyle = '#8a5a4a'; c.fillRect(x + w * 0.68, y - h - h * 0.52, w * 0.13, h * 0.4);
    c.fillStyle = '#6e4638'; c.fillRect(x + w * 0.66, y - h - h * 0.56, w * 0.17, h * 0.07);
  }
  // door
  const dw = w * 0.2, dh = h * 0.42;
  c.fillStyle = opts.door || '#7a4a2e';
  rr(c, x + w / 2 - dw / 2, y - dh, dw, dh, dw * 0.45); c.fill();
  circle(c, x + w / 2 + dw * 0.28, y - dh * 0.5, 2.4, '#ffd76a');
  // windows
  const win = (wx, wy, lit) => {
    c.fillStyle = '#fff6e0'; c.fillRect(wx - 2, wy - 2, w * 0.19 + 4, h * 0.24 + 4);
    c.fillStyle = lit ? '#ffd76a' : '#33506b'; c.fillRect(wx, wy, w * 0.19, h * 0.24);
    line(c, wx + w * 0.095, wy, wx + w * 0.095, wy + h * 0.24, '#fff6e0', 2);
    line(c, wx, wy + h * 0.12, wx + w * 0.19, wy + h * 0.12, '#fff6e0', 2);
  };
  win(x + w * 0.1, y - h * 0.72, opts.litLeft !== false);
  win(x + w * 0.71, y - h * 0.72, opts.litRight !== false);
  if (opts.roundWindow) {
    circle(c, x + w / 2, y - h * 0.88, w * 0.09, '#fff6e0');
    circle(c, x + w / 2, y - h * 0.88, w * 0.065, opts.roundLit ? '#ffd76a' : '#33506b');
  }
}

export function crate(c, x, y, s, fill = '#b07a45') {
  c.fillStyle = fill; c.fillRect(x, y - s, s, s);
  c.strokeStyle = 'rgba(70,40,18,0.55)'; c.lineWidth = 2;
  c.strokeRect(x + 1, y - s + 1, s - 2, s - 2);
  line(c, x, y - s, x + s, y, 'rgba(70,40,18,0.45)', 2);
  line(c, x + s, y - s, x, y, 'rgba(70,40,18,0.45)', 2);
}

export function barrel(c, x, y, s, fill = '#9a6636') {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(x - s * 0.32, y);
  c.quadraticCurveTo(x - s * 0.46, y - s * 0.5, x - s * 0.32, y - s);
  c.lineTo(x + s * 0.32, y - s);
  c.quadraticCurveTo(x + s * 0.46, y - s * 0.5, x + s * 0.32, y);
  c.closePath(); c.fill();
  ellipse(c, x, y - s, s * 0.32, s * 0.09, '#c08d52');
  for (const f of [0.22, 0.55, 0.85]) {
    line(c, x - s * 0.4, y - s * f, x + s * 0.4, y - s * f, 'rgba(50,30,14,0.6)', 3);
  }
}

export function lantern(c, x, y, s, body, lit = true, t = 0) {
  if (lit) glow(c, x, y, 34 * s, 'rgba(255,190,90,0.35)');
  line(c, x, y - 22 * s, x, y - 12 * s, 'rgba(30,20,40,0.7)', 2);
  ellipse(c, x, y, 13 * s, 15 * s, lit ? body : '#5c5468');
  c.strokeStyle = 'rgba(90,40,20,0.5)'; c.lineWidth = 1.4;
  for (const f of [-0.55, 0, 0.55]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(13 * s * Math.cos(f)) + 1, 15 * s, 0, 0, Math.PI * 2); c.stroke();
  }
  c.fillStyle = '#7a4a2e';
  c.fillRect(x - 6 * s, y - 17 * s, 12 * s, 4 * s);
  c.fillRect(x - 6 * s, y + 13 * s, 12 * s, 4 * s);
  if (lit) circle(c, x, y, 4.5 * s + Math.sin(t * 7 + x) * 0.7, '#fff3c4');
}

export function cat(c, x, y, s, fill = '#3a3348') {
  ellipse(c, x, y - 8 * s, 15 * s, 9 * s, fill);           // body
  circle(c, x + 14 * s, y - 15 * s, 8 * s, fill);          // head
  poly(c, [[x + 8 * s, y - 20 * s], [x + 10 * s, y - 28 * s], [x + 14 * s, y - 21 * s]], fill);
  poly(c, [[x + 15 * s, y - 21 * s], [x + 19 * s, y - 28 * s], [x + 21 * s, y - 19 * s]], fill);
  c.beginPath();                                          // tail curl
  c.moveTo(x - 14 * s, y - 8 * s);
  c.quadraticCurveTo(x - 26 * s, y - 20 * s, x - 18 * s, y - 30 * s);
  c.strokeStyle = fill; c.lineWidth = 4.5 * s; c.lineCap = 'round'; c.stroke();
  circle(c, x + 17 * s, y - 16 * s, 1.6 * s, '#ffd76a');  // eye
}

export function person(c, x, y, s, coat, hat) {
  ellipse(c, x, y - 2 * s, 13 * s, 3.5 * s, 'rgba(0,0,0,0.25)');
  c.fillStyle = coat;
  rr(c, x - 8 * s, y - 34 * s, 16 * s, 32 * s, 7 * s); c.fill();
  circle(c, x, y - 42 * s, 8.5 * s, '#f2c49b');
  if (hat) {
    ellipse(c, x, y - 48 * s, 13 * s, 3.6 * s, hat);
    rr(c, x - 7.5 * s, y - 58 * s, 15 * s, 11 * s, 4 * s); c.fillStyle = hat; c.fill();
  }
}

export function flowerPatch(c, rng, x, y, w, n, colors) {
  for (let i = 0; i < n; i++) {
    const fx = x + rng() * w, fy = y + rng() * 16;
    line(c, fx, fy + 8, fx, fy, '#3f7d3a', 1.6);
    circle(c, fx, fy - 2, 3.4, colors[Math.floor(rng() * colors.length)]);
    circle(c, fx, fy - 2, 1.4, '#fff6e0');
  }
}

export function grassTufts(c, rng, x, y, w, n, color) {
  c.strokeStyle = color; c.lineWidth = 1.8; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const gx = x + rng() * w, gy = y + rng() * 22, h = 7 + rng() * 8;
    c.beginPath();
    c.moveTo(gx, gy); c.lineTo(gx - 3, gy - h);
    c.moveTo(gx + 3, gy); c.lineTo(gx + 3, gy - h - 2);
    c.moveTo(gx + 6, gy); c.lineTo(gx + 9, gy - h);
    c.stroke();
  }
}

export function stars(c, rng, w, h, n, alpha = 1) {
  for (let i = 0; i < n; i++) {
    const x = rng() * w, y = rng() * h, r = 0.8 + rng() * 1.7;
    c.globalAlpha = alpha * (0.45 + rng() * 0.55);
    circle(c, x, y, r, '#fff8e0');
  }
  c.globalAlpha = 1;
}

export function sparkleStar(c, x, y, r, fill) {
  poly(c, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
           [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], fill);
}
