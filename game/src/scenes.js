// scenes.js — the four twin postcards. Each level paints one rich picture and
// the twin repaints it with a handful of quiet changes. A difference is data:
// where it sits, how wide a click it accepts, and what it was. The painter
// asks has(id) to learn whether this copy carries the change, so the two
// pictures can never drift apart anywhere else.

import {
  makeRng, rr, circle, ellipse, poly, line, skyGradient, glow, cloud, bird,
  pine, roundTree, house, crate, barrel, lantern, cat, person, flowerPatch,
  grassTufts, stars, sparkleStar,
} from './paint.js';

export const SCENE_W = 600;
export const SCENE_H = 470;

// ---------------------------------------------------------------- harbor ---
function paintHarbor(c, t, has) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#7ec8e8'], [0.42, '#bfe6f2'], [0.58, '#ffe3b3'], [1, '#ffd9a0']]);
  glow(c, 108, 84, 90, 'rgba(255,220,130,0.55)');
  circle(c, 108, 84, 34, '#ffdf7e'); circle(c, 108, 84, 27, '#ffeeb0');
  cloud(c, 268, 62, 0.9, 'rgba(255,255,255,0.92)');
  cloud(c, 452, 44, 0.7, 'rgba(255,255,255,0.85)');
  cloud(c, 150, 140, 0.55, 'rgba(255,255,255,0.7)');
  bird(c, 318, 104, 1, '#33506b', t * 6);
  bird(c, 362, 84, 0.8, '#33506b', t * 6 + 2);
  if (!has('gull')) bird(c, 282, 128, 0.9, '#33506b', t * 6 + 4);
  // far hills
  poly(c, [[0, 262], [120, 196], [250, 248], [380, 206], [600, 256], [600, 300], [0, 300]], '#7fae8e');
  poly(c, [[0, 282], [170, 232], [340, 276], [600, 240], [600, 312], [0, 312]], '#5d9470');
  // shore houses
  house(c, 26, 318, 74, 62, '#fdf3dd', '#c65b4a', { chimney: true, litLeft: !has('window') });
  house(c, 112, 324, 62, 52, '#ffe9c9', '#4a7d9b', { roundWindow: true, roundLit: true });
  roundTree(c, 196, 326, 0.72, '#3f7d4a', '#57a05e', '#e8574a');
  // lighthouse on its rock
  poly(c, [[452, 470], [478, 356], [548, 344], [586, 470]], '#6b7280');
  poly(c, [[478, 356], [548, 344], [566, 400], [492, 408]], '#7d8595');
  const stripe = has('stripe') ? '#2a9d8f' : '#d64541';
  for (let i = 0; i < 4; i++) {
    const y0 = 348 - i * 44, w0 = 44 - i * 3.4;
    poly(c, [[512 - w0 / 2, y0], [512 + w0 / 2, y0], [512 + (w0 - 3.4) / 2, y0 - 44], [512 - (w0 - 3.4) / 2, y0 - 44]],
      i % 2 ? '#fdf6e8' : stripe);
  }
  rr(c, 488, 150, 48, 26, 4); c.fillStyle = '#334155'; c.fill();
  glow(c, 512, 163, 44, 'rgba(255,220,120,0.5)');
  rr(c, 500, 155, 24, 16, 3); c.fillStyle = '#ffe9a0'; c.fill();
  poly(c, [[484, 152], [540, 152], [512, 126]], '#b03a36');
  circle(c, 512, 122, 5, '#334155');
  // water
  const wg = c.createLinearGradient(0, 300, 0, SCENE_H);
  wg.addColorStop(0, '#3d9db8'); wg.addColorStop(1, '#1f6f8f');
  c.fillStyle = wg; c.fillRect(0, 306, SCENE_W, SCENE_H - 306);
  const rng = makeRng(41);
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rng() * SCENE_W, y = 318 + rng() * 140, w = 12 + rng() * 30;
    const wob = Math.sin(t * 1.6 + i * 1.7) * 3;
    c.beginPath(); c.moveTo(x + wob, y); c.lineTo(x + w + wob, y); c.stroke();
  }
  // sun glitter path
  for (let i = 0; i < 22; i++) {
    const y = 316 + i * 7, w = 14 + rng() * 44;
    line(c, 108 - w / 2 + (rng() - 0.5) * 36, y, 108 + w / 2 + (rng() - 0.5) * 36, y, 'rgba(255,226,150,0.5)', 2.4);
  }
  // big sailboat
  const bob = Math.sin(t * 1.3) * 2.5;
  ellipse(c, 238, 392 + bob, 74, 8, 'rgba(10,50,70,0.3)');
  line(c, 238, 386 + bob, 238, 196 + bob, '#6b4630', 5);
  poly(c, [[244, 206 + bob], [244, 330 + bob], [316, 330 + bob]], '#fdf6e8');
  poly(c, [[232, 222 + bob], [232, 330 + bob], [176, 330 + bob]], '#f6d9a8');
  line(c, 244, 206 + bob, 316, 330 + bob, 'rgba(90,60,40,0.5)', 1.6);
  if (!has('flag')) poly(c, [[238, 196 + bob], [238, 214 + bob], [268, 205 + bob]], '#e8574a');
  poly(c, [[168, 352 + bob], [312, 352 + bob], [288, 390 + bob], [192, 390 + bob]], '#b03a36');
  poly(c, [[168, 352 + bob], [312, 352 + bob], [306, 364 + bob], [176, 364 + bob]], '#fdf6e8');
  circle(c, 214, 374 + bob, 6, '#ffe9a0'); circle(c, 244, 374 + bob, 6, '#ffe9a0'); circle(c, 272, 374 + bob, 6, '#ffe9a0');
  person(c, 238, 352 + bob, 0.72, '#2a6f8f', '#ffd76a');
  // small fishing boat
  const bob2 = Math.sin(t * 1.3 + 2.4) * 2;
  ellipse(c, 392, 434 + bob2, 52, 6, 'rgba(10,50,70,0.3)');
  line(c, 392, 424 + bob2, 392, 318 + bob2, '#6b4630', 4);
  poly(c, [[397, 326 + bob2], [397, 404 + bob2], [444, 404 + bob2]], has('sail') ? '#f08c3a' : '#fdf6e8');
  poly(c, [[350, 412 + bob2], [438, 412 + bob2], [420, 436 + bob2], [366, 436 + bob2]], '#2a6f8f');
  poly(c, [[350, 412 + bob2], [438, 412 + bob2], [434, 421 + bob2], [356, 421 + bob2]], '#ffd76a');
  crate(c, 372, 412 + bob2, 20);
  // buoy
  const buoyCol = has('buoy') ? '#ffd23e' : '#e8574a';
  ellipse(c, 96, 438, 20, 5, 'rgba(10,50,70,0.3)');
  poly(c, [[84, 438], [108, 438], [101, 414], [91, 414]], buoyCol);
  c.fillStyle = '#fdf6e8'; c.fillRect(88, 424, 16, 6);
  circle(c, 96, 410, 5, buoyCol);
  // dock foreground
  c.fillStyle = '#8a5f3c'; c.fillRect(0, 446, 340, 24);
  c.fillStyle = '#a06c42';
  for (let x = 0; x < 340; x += 34) c.fillRect(x + 2, 448, 30, 9);
  for (const x of [30, 150, 300]) { c.fillStyle = '#6e4a2c'; c.fillRect(x, 446, 12, 24); }
  crate(c, 36, 446, 34); crate(c, 74, 446, 26); crate(c, 44, 412, 26);
  barrel(c, 140, 446, 40);
  if (!has('barrel')) barrel(c, 196, 446, 40, '#7d9b5a');
  person(c, 262, 446, 0.9, '#c65b4a', null);
  line(c, 270, 420, 316, 396, '#5a3d26', 2.4);           // fishing rod
  line(c, 316, 396, 316, 436, 'rgba(255,255,255,0.75)', 1.2);
}

// --------------------------------------------------------------- village ---
function paintVillage(c, t, has) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#8fd0f0'], [0.5, '#cdeefb'], [0.72, '#fff0c8'], [1, '#ffe6b0']]);
  glow(c, 520, 72, 84, 'rgba(255,220,130,0.55)');
  circle(c, 520, 72, 31, '#ffdf7e'); circle(c, 520, 72, 24, '#ffeeb0');
  cloud(c, 130, 58, 0.95, 'rgba(255,255,255,0.94)');
  cloud(c, 340, 92, 0.65, 'rgba(255,255,255,0.85)');
  bird(c, 238, 66, 0.9, '#33506b', t * 6 + 1);
  bird(c, 276, 88, 0.7, '#33506b', t * 6 + 3);
  poly(c, [[0, 250], [150, 178], [310, 238], [470, 190], [600, 244], [600, 320], [0, 320]], '#8fc48f');
  poly(c, [[0, 292], [200, 240], [420, 286], [600, 252], [600, 340], [0, 340]], '#6fae6b');
  // meadow + lane
  c.fillStyle = '#79b95f'; c.fillRect(0, 318, SCENE_W, SCENE_H - 318);
  poly(c, [[252, 470], [330, 470], [312, 344], [282, 344]], '#e8d3a8');
  poly(c, [[282, 344], [312, 344], [318, 400], [272, 400]], '#dfc491');
  const rng = makeRng(97);
  grassTufts(c, rng, 6, 392, 240, 26, '#5da34c');
  grassTufts(c, rng, 350, 392, 240, 26, '#5da34c');
  flowerPatch(c, rng, 10, 420, 220, 16, has('flowers') ? ['#b388e8', '#8f6fd8', '#d3b8f5'] : ['#f28bb4', '#e8574a', '#ffd76a']);
  flowerPatch(c, rng, 370, 424, 220, 14, ['#f28bb4', '#ffd76a', '#ffffff']);
  // houses
  house(c, 34, 348, 112, 96, '#fdf3dd', '#c65b4a', { chimney: true, roundWindow: true, roundLit: false });
  if (!has('smoke')) {
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.24 + i / 3) % 1;
      circle(c, 118 + p * 26, 196 - p * 44, 7 + p * 9, `rgba(255,255,255,${0.75 - p * 0.55})`);
    }
  }
  house(c, 238, 340, 118, 104, '#ffe9c9', has('roof') ? '#2a9d8f' : '#7a4a8f', { chimney: true, door: '#4a7d9b' });
  house(c, 452, 350, 104, 88, '#e8f3e0', '#d98a3a', { litRight: !has('curtain') });
  roundTree(c, 196, 356, 1.0, '#3f7d4a', '#57a05e', '#e8574a');
  roundTree(c, 420, 360, 0.85, '#35703f', '#4c9455', null);
  pine(c, 574, 356, 120, '#2f6b46', '#3f8557');
  pine(c, 16, 366, 96, '#2f6b46', '#3f8557');
  // laundry line between tree and middle house
  line(c, 158, 256, 246, 246, 'rgba(70,50,40,0.65)', 1.8);
  const sway = Math.sin(t * 2.2) * 2;
  c.fillStyle = '#5aa7d6'; rr(c, 176 + sway, 253, 21, 25, 3); c.fill();
  c.fillStyle = has('shirt') ? '#f2f2f2' : '#e8574a'; rr(c, 206 + sway, 250, 21, 27, 3); c.fill();
  // well
  ellipse(c, 96, 428, 44, 10, 'rgba(0,0,0,0.16)');
  c.fillStyle = '#9aa3ad'; rr(c, 62, 392, 68, 36, 6); c.fill();
  c.fillStyle = '#7d8595';
  for (let i = 0; i < 4; i++) c.fillRect(66 + i * 16, 396, 13, 12);
  ellipse(c, 96, 394, 30, 8, '#33506b');
  line(c, 70, 392, 70, 352, '#6b4630', 5); line(c, 122, 392, 122, 352, '#6b4630', 5);
  poly(c, [[56, 356], [136, 356], [96, 330]], '#b03a36');
  line(c, 96, 356, 96, 384, 'rgba(70,50,40,0.8)', 2);
  c.fillStyle = '#8a5f3c'; rr(c, 87, 382, 18, 14, 3); c.fill();
  // cart with pumpkins
  ellipse(c, 452, 446, 62, 8, 'rgba(0,0,0,0.16)');
  c.fillStyle = '#a06c42'; rr(c, 404, 404, 96, 26, 5); c.fill();
  line(c, 500, 416, 538, 402, '#6b4630', 5);
  for (const wx of [424, 480]) {
    circle(c, wx, 438, 15, '#6b4630'); circle(c, wx, 438, 6, '#c8a06a');
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      line(c, wx - Math.cos(a) * 13, 438 - Math.sin(a) * 13, wx + Math.cos(a) * 13, 438 + Math.sin(a) * 13, '#c8a06a', 2.4);
    }
  }
  for (const [px, py, pr] of [[424, 398, 15], [452, 392, 17], [480, 398, 14]]) {
    ellipse(c, px, py, pr, pr * 0.82, '#f08c3a');
    line(c, px, py - pr * 0.8, px + 2, py - pr * 1.05, '#3f7d3a', 3.4);
  }
  if (has('pumpkin')) { ellipse(c, 452, 368, 13, 11, '#f5a84e'); line(c, 452, 358, 454, 350, '#3f7d3a', 3); }
  // signpost
  line(c, 352, 446, 352, 382, '#6b4630', 6);
  const dir = has('sign') ? -1 : 1;
  poly(c, [[352, 384], [352 + 44 * dir, 384], [352 + 56 * dir, 394], [352 + 44 * dir, 404], [352, 404]], '#c8a06a');
  poly(c, [[352, 408], [352 - 40 * dir, 408], [352 - 50 * dir, 417], [352 - 40 * dir, 426], [352, 426]], '#b08a54');
  // fence + cat
  c.fillStyle = '#c8a06a';
  for (let x = 150; x <= 246; x += 24) { c.fillRect(x, 420, 7, 30); poly(c, [[x, 420], [x + 7, 420], [x + 3.5, 412]], '#c8a06a'); }
  c.fillRect(146, 428, 112, 5); c.fillRect(146, 440, 112, 5);
  if (!has('cat')) cat(c, 204, 414, 0.95, '#e08a3a');
  person(c, 316, 442, 0.95, '#7a4a8f', '#ffd76a');
  person(c, 150, 452, 0.8, '#2a9d8f', null);
}

// ------------------------------------------------------------------ camp ---
function paintCamp(c, t, has) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#131a3a'], [0.5, '#24365e'], [0.78, '#3a4a72'], [1, '#2c3a5c']]);
  const rng = makeRng(7);
  stars(c, rng, SCENE_W, 240, 90);
  sparkleStar(c, 168, 66, has('bigstar') ? 4 : 11, '#fff3c4');
  sparkleStar(c, 430, 44, 8, '#fff3c4');
  sparkleStar(c, 66, 128, 7, '#e8ecff');
  // moon
  glow(c, 512, 76, 80, 'rgba(240,240,210,0.35)');
  circle(c, 512, 76, 34, '#f6efce');
  if (has('moon')) circle(c, 528, 64, 30, '#1a2447');
  else { circle(c, 500, 66, 6, '#e3d9b4'); circle(c, 524, 90, 4.5, '#e3d9b4'); circle(c, 506, 94, 3.4, '#e3d9b4'); }
  cloud(c, 250, 56, 0.8, 'rgba(40,52,92,0.85)');
  cloud(c, 96, 96, 0.6, 'rgba(40,52,92,0.7)');
  // pine ridges
  for (let i = 0; i < 9; i++) pine(c, 30 + i * 68, 322, 150 + (i % 3) * 26, '#1d3a34', '#26503f');
  poly(c, [[0, 318], [600, 300], [600, 470], [0, 470]], '#22402f');
  poly(c, [[0, 372], [600, 352], [600, 470], [0, 470]], '#2a4d36');
  grassTufts(c, rng, 8, 420, 580, 34, '#38684a');
  // stream
  poly(c, [[0, 452], [210, 436], [420, 448], [600, 438], [600, 470], [0, 470]], '#2a5d7d');
  c.strokeStyle = 'rgba(190,225,245,0.5)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const x = rng() * 560, y = 446 + rng() * 18;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 22 + rng() * 26, y); c.stroke();
  }
  for (const [sx, sy, sr] of [[70, 444, 15], [330, 452, 18], [540, 444, 13]]) ellipse(c, sx, sy, sr, sr * 0.55, '#7d8595');
  // tent
  ellipse(c, 150, 414, 104, 12, 'rgba(0,0,0,0.3)');
  poly(c, [[52, 412], [150, 282], [248, 412]], '#d98a3a');
  poly(c, [[150, 282], [248, 412], [196, 412]], '#c4762e');
  poly(c, [[112, 412], [150, 330], [188, 412]], has('tentdoor') ? '#5a3a6e' : '#4a2f22');
  poly(c, [[150, 330], [188, 412], [168, 412]], 'rgba(255,190,90,0.28)');
  line(c, 150, 282, 52, 412, '#8a5a26', 3); line(c, 150, 282, 248, 412, '#8a5a26', 3);
  circle(c, 150, 282, 5, '#6b4630');
  poly(c, [[150, 282], [150, 300], [172, 291]], '#e8574a');
  // campfire
  const flick = Math.sin(t * 11) * 3 + Math.sin(t * 23) * 1.6;
  glow(c, 330, 398, 96, 'rgba(255,150,60,0.4)');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ellipse(c, 330 + Math.cos(a) * 40, 420 + Math.sin(a) * 9, 10, 7, '#7d8595');
  }
  line(c, 302, 420, 356, 408, '#6b4630', 8); line(c, 356, 420, 304, 408, '#7d5230', 8);
  poly(c, [[308, 416], [330, 366 + flick], [352, 416]], '#f08c3a');
  poly(c, [[318, 416], [330, 382 + flick], [343, 416]], '#ffd23e');
  poly(c, [[325, 416], [330, 396 + flick * 0.6], [336, 416]], '#fff3c4');
  for (let i = 0; i < 7; i++) {
    const p = (t * 0.5 + i / 7) % 1;
    circle(c, 330 + Math.sin(i * 9 + t * 2) * 14 * p, 392 - p * 66, 2.2 - p, `rgba(255,190,90,${0.9 - p * 0.8})`);
  }
  // log bench + mug
  rr(c, 396, 406, 104, 20, 9); c.fillStyle = '#7d5230'; c.fill();
  ellipse(c, 398, 416, 8, 10, '#c8a06a'); ellipse(c, 498, 416, 8, 10, '#c8a06a');
  c.fillStyle = has('mug') ? '#e8574a' : '#3a86c8'; rr(c, 452, 388, 15, 17, 3); c.fill();
  c.beginPath(); c.arc(470, 396, 6, -1.2, 1.2); c.strokeStyle = has('mug') ? '#e8574a' : '#3a86c8'; c.lineWidth = 3; c.stroke();
  // backpack + lantern + guitar-ish lute
  rr(c, 262, 386, 34, 42, 12); c.fillStyle = has('pack') ? '#7a4a8f' : '#c65b4a'; c.fill();
  rr(c, 270, 404, 18, 18, 6); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fill();
  line(c, 270, 390, 270, 424, 'rgba(0,0,0,0.25)', 3); line(c, 288, 390, 288, 424, 'rgba(0,0,0,0.25)', 3);
  lantern(c, 540, 384, 1.05, '#ffb84e', !has('lantern'), t);
  line(c, 540, 356, 540, 428, '#5a3d26', 4);
  // stump with axe
  c.fillStyle = '#8a5f3c'; rr(c, 36, 398, 42, 34, 5); c.fill();
  ellipse(c, 57, 399, 21, 7, '#c8a06a');
  if (!has('axe')) {
    line(c, 57, 398, 84, 356, '#a06c42', 6);
    poly(c, [[78, 352], [98, 360], [92, 378], [74, 370]], '#9aa3ad');
  }
  // mushrooms
  const shroom = (x, y, s, cap) => {
    c.fillStyle = '#f2e4c8'; rr(c, x - 4 * s, y - 12 * s, 8 * s, 12 * s, 3 * s); c.fill();
    c.beginPath(); c.arc(x, y - 11 * s, 13 * s, Math.PI, 0); c.closePath(); c.fillStyle = cap; c.fill();
    circle(c, x - 5 * s, y - 17 * s, 2.2 * s, '#fff6e0'); circle(c, x + 5 * s, y - 20 * s, 1.8 * s, '#fff6e0');
  };
  shroom(492, 448, 1, has('shroom') ? '#3a86c8' : '#d64541');
  shroom(518, 452, 0.7, '#d64541');
  shroom(104, 452, 0.8, '#e08a3a');
  // owl on a branch
  line(c, 428, 238, 540, 222, '#4a3524', 9);
  pine(c, 556, 380, 240, '#17352c', '#1f4636');
  if (!has('owl')) {
    ellipse(c, 478, 202, 17, 22, '#8a6a4a');
    ellipse(c, 478, 210, 11, 14, '#e8d9b8');
    circle(c, 471, 192, 6.5, '#fff6e0'); circle(c, 485, 192, 6.5, '#fff6e0');
    circle(c, 471, 192, 3, '#241a30'); circle(c, 485, 192, 3, '#241a30');
    poly(c, [[474, 198], [482, 198], [478, 204]], '#f08c3a');
    poly(c, [[464, 184], [468, 172], [472, 183]], '#8a6a4a');
    poly(c, [[484, 183], [488, 172], [492, 184]], '#8a6a4a');
  }
  // fireflies
  for (let i = 0; i < 14; i++) {
    const fx = (i * 83) % 580 + 10 + Math.sin(t * 0.9 + i * 2.1) * 9;
    const fy = 300 + ((i * 47) % 110) + Math.cos(t * 1.2 + i * 1.6) * 7;
    glow(c, fx, fy, 10, 'rgba(220,255,150,0.5)');
    circle(c, fx, fy, 1.9, '#eaffb0');
  }
}

// ---------------------------------------------------------------- market ---
function paintMarket(c, t, has) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#1c1440'], [0.55, '#33235e'], [0.8, '#5c3568'], [1, '#3a2450']]);
  const rng = makeRng(23);
  stars(c, rng, SCENE_W, 190, 70, 0.9);
  glow(c, 66, 62, 66, 'rgba(240,240,210,0.3)');
  circle(c, 66, 62, 26, '#f6efce'); circle(c, 78, 52, 22, '#241850');
  // rooftops silhouette
  poly(c, [[0, 210], [70, 150], [150, 210], [230, 142], [320, 210], [410, 154], [500, 210], [560, 164], [600, 196], [600, 300], [0, 300]], '#241638');
  for (let i = 0; i < 16; i++) {
    const wx = 18 + rng() * 560, wy = 196 + rng() * 62;
    c.fillStyle = rng() > 0.35 ? 'rgba(255,205,110,0.9)' : 'rgba(90,80,130,0.8)';
    c.fillRect(wx, wy, 10, 13);
  }
  // plaza
  c.fillStyle = '#4a3060'; c.fillRect(0, 392, SCENE_W, SCENE_H - 392);
  c.strokeStyle = 'rgba(255,220,180,0.14)'; c.lineWidth = 2;
  for (let x = -40; x < SCENE_W + 40; x += 52) { c.beginPath(); c.moveTo(x, 470); c.lineTo(x + 60, 392); c.stroke(); }
  for (const y of [410, 432, 454]) line(c, 0, y, SCENE_W, y, 'rgba(255,220,180,0.12)', 2);
  // lantern strings
  const string = (x0, y0, x1, y1, sag, n, skipIdx) => {
    c.beginPath(); c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
    c.strokeStyle = 'rgba(20,14,36,0.85)'; c.lineWidth = 2; c.stroke();
    const cols = ['#ff8a5c', '#ffd23e', '#ff6b9d', '#6be8c8', '#b388e8'];
    for (let i = 1; i < n; i++) {
      if (i === skipIdx) continue;
      const f = i / n;
      const x = (1 - f) * (1 - f) * x0 + 2 * (1 - f) * f * ((x0 + x1) / 2) + f * f * x1;
      const y = (1 - f) * (1 - f) * y0 + 2 * (1 - f) * f * (Math.max(y0, y1) + sag) + f * f * y1;
      lantern(c, x, y + 20, 0.82, cols[i % cols.length], true, t);
    }
  };
  string(-6, 108, 300, 88, 58, 7, has('lantern') ? 3 : -1);
  string(300, 88, 606, 112, 58, 7, -1);
  // bunting
  for (let i = 0; i < 12; i++) {
    const x = 24 + i * 48, y = 168 + Math.sin((i / 11) * Math.PI) * 16;
    poly(c, [[x, y], [x + 26, y + 2], [x + 13, y + 24]], (has('bunting') && i === 5) ? '#3a86c8' : ['#e8574a', '#ffd23e', '#2a9d8f', '#ff6b9d'][i % 4]);
  }
  line(c, 10, 166, 590, 172, 'rgba(20,14,36,0.6)', 1.6);
  // stalls
  const stall = (x, awnA, awnB, goods) => {
    c.fillStyle = '#6e4a2c'; c.fillRect(x + 6, 300, 8, 118); c.fillRect(x + 148, 300, 8, 118);
    c.fillStyle = '#8a5f3c'; rr(c, x, 372, 162, 46, 5); c.fill();
    c.fillStyle = '#a06c42'; c.fillRect(x, 372, 162, 10);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? awnB : awnA;
      poly(c, [[x - 8 + i * 30, 268], [x + 22 + i * 30, 268], [x + 16 + i * 30, 306], [x - 14 + i * 30, 306]], c.fillStyle);
      circle(c, x + 1 + i * 30, 306, 8, c.fillStyle);
    }
    poly(c, [[x - 8, 268], [x + 172, 268], [x + 82, 232]], awnA);
    goods(x);
  };
  stall(18, has('awning') ? '#2a9d8f' : '#e8574a', '#fdf3dd', (x) => {
    // fruit piles
    const fruit = has('fruit') ? '#8fd14f' : '#f08c3a';
    for (const [fx, col] of [[x + 34, fruit], [x + 82, '#d64541'], [x + 128, '#ffd23e']]) {
      for (let i = 0; i < 7; i++) circle(c, fx - 18 + (i % 4) * 12, 362 - Math.floor(i / 4) * 11, 7.5, col);
      ellipse(c, fx, 372, 30, 6, '#6e4a2c');
    }
    crate(c, x + 16, 446, 36); crate(c, x + 118, 446, 30);
  });
  stall(219, '#7a4a8f', '#ffd9ec', (x) => {
    // jars of sweets
    const jarCols = has('jar') ? ['#6be8c8', '#ff6b9d', '#ffd23e', '#6be8c8'] : ['#ff6b9d', '#ffd23e', '#6be8c8', '#ff8a5c'];
    jarCols.forEach((col, i) => {
      const jx = x + 26 + i * 38;
      rr(c, jx - 13, 326, 26, 44, 7); c.fillStyle = 'rgba(220,235,250,0.32)'; c.fill();
      rr(c, jx - 10, 340, 20, 27, 5); c.fillStyle = col; c.fill();
      c.fillStyle = '#8a5f3c'; c.fillRect(jx - 11, 320, 22, 8);
      circle(c, jx - 4, 352, 3.4, 'rgba(255,255,255,0.65)');
    });
    lantern(c, x + 82, 300, 0.7, '#ffb84e', true, t);
  });
  stall(420, '#2a6f8f', '#fdf3dd', (x) => {
    // bottles + hanging sign
    const bottleCols = ['#3fae6a', '#c84a7d', '#3a86c8', '#e0a83a'];
    bottleCols.forEach((col, i) => {
      if (has('bottle') && i === 2) return;
      const bx = x + 30 + i * 34;
      rr(c, bx - 9, 332, 18, 38, 6); c.fillStyle = col; c.fill();
      c.fillRect(bx - 3.5, 316, 7, 18);
      c.fillStyle = '#f2e4c8'; c.fillRect(bx - 6, 346, 12, 14);
    });
    crate(c, x + 108, 446, 34);
    barrel(c, x + 30, 446, 42, '#7d5230');
  });
  // banner between stalls
  rr(c, 196, 196, 208, 40, 8); c.fillStyle = '#fdf3dd'; c.fill();
  c.strokeStyle = '#c65b4a'; c.lineWidth = 3; rr(c, 196, 196, 208, 40, 8); c.stroke();
  c.fillStyle = '#7a2e3e'; c.font = 'bold 24px Georgia, serif'; c.textAlign = 'center';
  c.fillText('NIGHT MARKET', 300, 224);
  if (!has('bannerstar')) sparkleStar(c, 216, 216, 9, '#e0a83a');
  sparkleStar(c, 384, 216, 9, '#e0a83a');
  // balloons
  const balloon = (x, y, col) => {
    line(c, x, y + 26, x - 4, y + 74, 'rgba(255,255,255,0.55)', 1.4);
    ellipse(c, x, y, 19, 24, col);
    ellipse(c, x - 6, y - 8, 6, 9, 'rgba(255,255,255,0.45)');
    poly(c, [[x - 4, y + 23], [x + 4, y + 23], [x, y + 30]], col);
  };
  balloon(560, 252, has('balloon') ? '#3a86c8' : '#ff6b9d');
  balloon(526, 278, '#ffd23e');
  balloon(588, 292, '#6be8c8');
  // shoppers + cat
  person(c, 196, 452, 1.05, '#c65b4a', has('hat') ? '#2a9d8f' : '#ffd76a');
  person(c, 398, 456, 0.95, '#2a6f8f', null);
  person(c, 96, 458, 0.85, '#7a4a8f', '#ff8a5c');
  if (!has('cat')) cat(c, 322, 442, 1.0, '#f2e4c8');
}

// ---------------------------------------------------------------- levels ---
export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor Dawn', place: 'Postcard 1 of 4', par: 90, seed: 11,
    paint: paintHarbor,
    diffs: [
      { id: 'flag', x: 252, y: 205, r: 30, label: 'the sailboat flag' },
      { id: 'stripe', x: 512, y: 238, r: 34, label: 'the lighthouse stripes' },
      { id: 'gull', x: 282, y: 128, r: 28, label: 'a gull' },
      { id: 'window', x: 42, y: 285, r: 28, label: 'a lit window' },
      { id: 'barrel', x: 196, y: 426, r: 30, label: 'the green barrel' },
      { id: 'sail', x: 416, y: 364, r: 38, label: 'the small sail' },
      { id: 'buoy', x: 96, y: 426, r: 30, label: 'the buoy' },
    ],
  },
  {
    id: 'village', name: 'Village Lane', place: 'Postcard 2 of 4', par: 110, seed: 22,
    paint: paintVillage,
    diffs: [
      { id: 'roof', x: 297, y: 212, r: 46, label: 'the middle roof' },
      { id: 'cat', x: 204, y: 400, r: 32, label: 'the cat on the fence' },
      { id: 'shirt', x: 216, y: 263, r: 28, label: 'the laundry' },
      { id: 'smoke', x: 128, y: 168, r: 36, label: 'the chimney smoke' },
      { id: 'sign', x: 352, y: 404, r: 50, label: 'the signpost' },
      { id: 'flowers', x: 110, y: 430, r: 44, label: 'the flower patch' },
      { id: 'curtain', x: 530, y: 292, r: 28, label: 'a cottage window' },
      { id: 'pumpkin', x: 452, y: 368, r: 30, label: 'an extra pumpkin' },
    ],
  },
  {
    id: 'camp', name: 'Forest Camp', place: 'Postcard 3 of 4', par: 130, seed: 33,
    paint: paintCamp,
    diffs: [
      { id: 'moon', x: 512, y: 76, r: 40, label: 'the moon' },
      { id: 'owl', x: 478, y: 198, r: 34, label: 'the owl' },
      { id: 'tentdoor', x: 150, y: 378, r: 40, label: 'the tent door' },
      { id: 'shroom', x: 492, y: 434, r: 28, label: 'a mushroom cap' },
      { id: 'lantern', x: 540, y: 384, r: 30, label: 'the camp lantern' },
      { id: 'pack', x: 279, y: 406, r: 32, label: 'the backpack' },
      { id: 'bigstar', x: 168, y: 66, r: 28, label: 'the bright star' },
      { id: 'axe', x: 78, y: 372, r: 34, label: 'the axe in the stump' },
      { id: 'mug', x: 459, y: 396, r: 26, label: 'the mug on the log' },
    ],
  },
  {
    id: 'market', name: 'Night Market', place: 'Postcard 4 of 4', par: 150, seed: 44,
    paint: paintMarket,
    diffs: [
      { id: 'awning', x: 99, y: 284, r: 48, label: 'the fruit stall awning' },
      { id: 'lantern', x: 125, y: 152, r: 32, label: 'a lantern on the string' },
      { id: 'balloon', x: 560, y: 252, r: 34, label: 'the pink balloon' },
      { id: 'jar', x: 245, y: 348, r: 30, label: 'the sweet jars' },
      { id: 'cat', x: 322, y: 430, r: 32, label: 'the market cat' },
      { id: 'bannerstar', x: 216, y: 216, r: 26, label: 'a banner star' },
      { id: 'fruit', x: 52, y: 356, r: 36, label: 'the fruit pile' },
      { id: 'hat', x: 196, y: 402, r: 28, label: "a shopper's hat" },
      { id: 'bottle', x: 518, y: 344, r: 28, label: 'a bottle' },
      { id: 'bunting', x: 277, y: 192, r: 28, label: 'a bunting flag' },
    ],
  },
];
