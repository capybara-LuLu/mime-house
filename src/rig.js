// Mi&Me v9 · Time-based character rig and four-part compatibility renderer.
// Shared by Cover, Free Studio, Desktop Companion, Mi&Me House, Portable HTML, and Native Mac App.
(function () {
 'use strict';
 const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
 function fail(reason) { throw new Error(reason); }
 const bad = '四格部件图的布局不合适，已保留当前形象。';

 const STYLE_FILTERS = {
  original: { sat: 1.0, bri: 1.0, con: 1.0, hue: 0, sepia: 0 },
  water:    { sat: 0.90, bri: 1.06, con: 0.96, hue: 0, sepia: 0.04 },
  crayon:   { sat: 1.08, bri: 0.99, con: 1.05, hue: 0, sepia: 0.02 },
  pencil:   { sat: 0.80, bri: 1.04, con: 0.95, hue: 0, sepia: 0.06 },
  oil:      { sat: 1.18, bri: 0.98, con: 1.08, hue: -3, sepia: 0.10 }
 };

 function cssFilter(opt) {
  if (!opt) return 'none';
  const base = STYLE_FILTERS[opt.style] || STYLE_FILTERS.original;
  const amt = clamp(Number(opt.amount ?? 85), 0, 100);
  const satFactor = 0.5 + amt / 170; // 85 => 1.00 neutral
  const sat = +(base.sat * satFactor).toFixed(3);
  if (Math.abs(sat - 1) < 0.005 && base.bri === 1 && base.con === 1 && !base.hue && !base.sepia) return 'none';
  const parts = [];
  if (Math.abs(sat - 1) >= 0.005) parts.push('saturate(' + sat + ')');
  if (base.bri !== 1) parts.push('brightness(' + base.bri + ')');
  if (base.con !== 1) parts.push('contrast(' + base.con + ')');
  if (base.hue) parts.push('hue-rotate(' + base.hue + 'deg)');
  if (base.sepia) parts.push('sepia(' + base.sepia + ')');
  return parts.join(' ') || 'none';
 }

 function checkPng(src) {
  if (typeof src !== 'string' || src.length > 16777238 || !src.startsWith('data:image/png;base64,iVBORw0KGgo')) {
   fail('请选择 12 MB 以内的 PNG / JPG / WebP 四格图。');
  }
  const a = atob(src.slice(22, 62));
  const get = i => ((a.charCodeAt(i) * 256 + a.charCodeAt(i + 1)) * 256 + a.charCodeAt(i + 2)) * 256 + a.charCodeAt(i + 3);
  const n = get(16);
  if (n !== get(20) || n < 512 || n > 2048 || n % 2) {
   fail('部件图须为 512 到 2048 像素的正方形图片。');
  }
  return n;
 }

 // Automatically convert solid-background 4-panel images from free AI tools (Doubao, Jimeng, Gemini, etc.)
 // into crisp square transparent PNGs without damaging dark outlines or white fur inside the cat.
 async function normalizeSheet(src) {
  if (typeof src === 'string' && src.startsWith('data:image/png;base64,iVBORw0KGgo')) {
   try {
    const n = checkPng(src);
    const img = new Image(); img.src = src; await img.decode();
    if (img.naturalWidth === n && img.naturalHeight === n) {
     const test = document.createElement('canvas'); test.width = test.height = 64;
     const tc = test.getContext('2d', { willReadFrequently: true });
     tc.drawImage(img, 0, 0, 64, 64);
     const td = tc.getImageData(0, 0, 64, 64).data;
     let borderTransparent = 0, borderTotal = 0;
     for (let i = 0; i < 64; i++) {
      for (const [x, y] of [[i, 0], [i, 63], [0, i], [63, i]]) {
       borderTotal++;
       if (td[(y * 64 + x) * 4 + 3] < 40) borderTransparent++;
      }
     }
     if (borderTransparent > borderTotal * 0.78) return { sheet: src, matted: false };
    }
   } catch {}
  }

  const img = new Image(); img.src = src;
  try { await img.decode(); } catch { fail('图片解码失败，请检查文件是否完整。'); }
  const nw = img.naturalWidth, nh = img.naturalHeight;
  if (!nw || !nh || nw < 256 || nh < 256 || nw * nh > 65e6) fail('图片尺寸不合适，建议上传 512 到 2048 像素的正方形四格图。');
  const aspect = nw / nh;
  if (aspect < 0.75 || aspect > 1.33) fail('四格图需要接近正方形，请检查是否裁切变形。');

  const side = Math.min(1024, Math.max(512, Math.round(Math.max(nw, nh) / 2) * 2));
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = side;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  const scale = Math.min(side / nw, side / nh);
  const dw = Math.round(nw * scale), dh = Math.round(nh * scale);
  c.drawImage(img, Math.round((side - dw) / 2), Math.round((side - dh) / 2), dw, dh);

  const rgba = c.getImageData(0, 0, side, side), d = rgba.data;
  const total = side * side;

  // Check if corners are already transparent
  let transparentBorder = 0, borderCount = 0;
  for (let i = 0; i < side; i++) {
   for (const p of [i, (side - 1) * side + i, i * side, i * side + side - 1]) {
    borderCount++;
    if (d[p * 4 + 3] < 40) transparentBorder++;
   }
  }
  if (transparentBorder > borderCount * 0.78) {
   return { sheet: canvas.toDataURL('image/png'), matted: false };
  }

  // Sample corner pixels to estimate background color (white, cream, light gray, or solid backdrop)
  const samples = [];
  const inset = Math.max(2, Math.floor(side * 0.012));
  const probes = [
   [inset, inset], [side - 1 - inset, inset], [inset, side - 1 - inset], [side - 1 - inset, side - 1 - inset],
   [side >> 1, inset], [side >> 1, side - 1 - inset], [inset, side >> 1], [side - 1 - inset, side >> 1],
   [side >> 1, side >> 1]
  ];
  for (const [px, py] of probes) {
   const idx = (py * side + px) * 4;
   if (d[idx + 3] > 200) samples.push([d[idx], d[idx + 1], d[idx + 2]]);
  }
  if (!samples.length) return { sheet: canvas.toDataURL('image/png'), matted: false };
  samples.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
  const bg = samples[Math.floor(samples.length / 2)];
  const bgLum = 0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2];

  // Flood-fill from outer border AND quadrant center crosshairs to remove exterior background
  const visited = new Uint8Array(total);
  const bgMask = new Uint8Array(total);
  const q = new Int32Array(total);
  let head = 0, tail = 0;
  const tol = bgLum > 220 ? 44 : 36;
  const softTol = tol + 28;

  function colorDist(idx) {
   const r = d[idx] - bg[0], g = d[idx + 1] - bg[1], b = d[idx + 2] - bg[2];
   return Math.sqrt(r * r * 0.30 + g * g * 0.59 + b * b * 0.11);
  }
  function pushIfBg(pos) {
   if (visited[pos]) return;
   const idx = pos * 4;
   if (d[idx + 3] < 40 || colorDist(idx) <= tol) {
    visited[pos] = 1;
    bgMask[pos] = 1;
    q[tail++] = pos;
   }
  }
  const mid = side >> 1;
  for (let i = 0; i < side; i++) {
   pushIfBg(i);
   pushIfBg((side - 1) * side + i);
   pushIfBg(i * side);
   pushIfBg(i * side + side - 1);
   pushIfBg(mid * side + i);
   pushIfBg(i * side + mid);
  }
  while (head < tail) {
   const p = q[head++], x = p % side, y = (p / side) | 0;
   if (x > 0) pushIfBg(p - 1);
   if (x < side - 1) pushIfBg(p + 1);
   if (y > 0) pushIfBg(p - side);
   if (y < side - 1) pushIfBg(p + side);
  }

  // Zero out background & gently feather 1px fringe pixels adjacent to background
  for (let p = 0; p < total; p++) {
   if (bgMask[p]) { d[p * 4 + 3] = 0; continue; }
   const x = p % side, y = (p / side) | 0;
   const adj = (x > 0 && bgMask[p - 1]) || (x < side - 1 && bgMask[p + 1]) ||
               (y > 0 && bgMask[p - side]) || (y < side - 1 && bgMask[p + side]);
   if (adj) {
    const dist = colorDist(p * 4);
    if (dist < softTol) {
     const k = clamp((dist - tol * 0.65) / (softTol - tol * 0.65), 0, 1);
     d[p * 4 + 3] = Math.round(d[p * 4 + 3] * k);
    }
   }
  }
  c.putImageData(rgba, 0, 0);
  return { sheet: canvas.toDataURL('image/png'), matted: true };
 }

 @@QINGWA@@
 @@DESKPOSES@@
 @@COMPANION@@
 async function decode(src) {
  if (typeof src === "string" && isQingwa(src)) return loadQingwa(src);
  const n = checkPng(src), img = new Image(); img.src = src;
  try { await img.decode(); } catch { fail('图片解码失败，请检查文件是否完整。'); }
  if (n !== img.naturalWidth || n !== img.naturalHeight) fail(bad);
  const side = n / 2, cut = document.createElement('canvas'); cut.width = side; cut.height = side;
  const c = cut.getContext('2d', { willReadFrequently: true }), pieces = [];
  for (let i = 0; i < 4; i++) {
   c.clearRect(0, 0, side, side); c.drawImage(img, -(i % 2) * side, -(i >> 1) * side);
   const rgba = c.getImageData(0, 0, side, side), d = rgba.data, count = side * side;
   const mask = new Uint8Array(count), q = new Uint32Array(count);
   let filled = 0, edge = 0;
   for (let a = 0; a < count; a++) {
    if (d[a * 4 + 3] < 86) continue;
    mask[a] = 1; filled++;
    if (a < side || a >= count - side || a % side === 0 || a % side === side - 1) edge++;
   }
   if (filled > count * 0.92 || edge > side * 0.8) fail('图片缺少透明留白。请用四格透明图或干净纯白底四格图，不要画分隔线。');
   let main = null;
   for (let j = 0; j < count; j++) {
    if (!mask[j]) continue;
    q[0] = j; mask[j] = 0;
    let t = 1, left = side, top = side, right = 0, bot = 0;
    for (let k = 0; k < t; k++) {
     const a = q[k], x = a % side, y = (a / side) | 0;
     if (x < left) left = x; if (x > right) right = x; if (y < top) top = y; if (y > bot) bot = y;
     if (x > 0 && mask[a - 1]) { mask[a - 1] = 0; q[t++] = a - 1; }
     if (x < side - 1 && mask[a + 1]) { mask[a + 1] = 0; q[t++] = a + 1; }
     if (y > 0 && mask[a - side]) { mask[a - side] = 0; q[t++] = a - side; }
     if (y < side - 1 && mask[a + side]) { mask[a + side] = 0; q[t++] = a + side; }
    }
    if (!main || t > main.t) main = { left, top, right, bot, t };
   }
   if (!main || main.t < 0.032 * count || main.t < filled * 0.84) fail(bad + ' 请检查每个格子是否只有一个完整部件。');
   const { left, top, right, bot } = main, w = right - left + 1, h = bot - top + 1;
   const [min, max] = [[0.67, 1.85], [0.6, 1.74], [0.23, 1.65], [0.4, 1.68]][i];
   if (w / h < min || w / h > max || Math.min(w, h) < side * 0.16 || edge > side * 0.08) fail(bad + ' 请检查边缘是否有裁切。');
   const layer = document.createElement('canvas'); layer.width = w; layer.height = h;
   layer.getContext('2d').drawImage(cut, left, top, w, h, 0, 0, w, h);
   if (i === 1) {
    let weight = 0, xsum = 0, red = 0, redY = 0;
    for (let y = 0; y < h * 0.245; y++) {
     for (let x = 0; x < w; x++) {
      const a = ((y + top) * side + x + left) * 4;
      if (d[a + 3] < 130) continue;
      if (y > h * 0.06 && y < h * 0.15) { xsum += x; weight++; }
      if (d[a] > 130 && d[a + 1] < d[a] * 0.56 && x > w * 0.25 && x < w * 0.75) { red++; redY += y; }
     }
    }
    layer.neckOffset = weight ? clamp(xsum / weight / w - 0.5, -0.11, 0.11) : 0.055;
    layer.neckY = red > w * h * 0.006 ? clamp(redY / red / h * 221 - 4, 17, 42) : 35;
   }
   pieces.push(layer);
  }
  return pieces;
 }

 const actions={sit:Infinity,nap:Infinity,hang:Infinity,top:Infinity,lick:4.8,walk:5.2,walkRight:5.2,knead:4.8,roll:4.1,type:4.3,wake:2.64,hiss:2.64,ears:3.1,pet:1.8,wave:2.5,tilt:2.3,stretch:2.65,jump:1.36,gaze:3.25};
 const rad = Math.PI / 180;
 const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
 const mix = (a, b, x) => a + (b - a) * x;
 const ease = (t, a, b, c, d) => smooth((t - a) / (b - a)) * (1 - smooth((t - c) / (d - c)));

 function drawHeart(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.bezierCurveTo(-10, -4, -12, -14, -4, -14);
  ctx.bezierCurveTo(0, -14, 0, -9, 0, -9);
  ctx.bezierCurveTo(0, -9, 0, -14, 4, -14);
  ctx.bezierCurveTo(12, -14, 10, -4, 0, 4);
  ctx.closePath();
  ctx.fillStyle = '#ee7b6e';
  ctx.strokeStyle = '#5a2c1c';
  ctx.lineWidth = 1.6;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
 }

 function drawZzz(ctx, x, y, t, strength) {
  if (strength < 0.05) return;
  ctx.save();
  ctx.font = '700 28px "Times New Roman", serif';
  ctx.fillStyle = '#472512';
  ctx.strokeStyle = '#fffbf2';
  ctx.lineWidth = 5.5;
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
   const phase = (t * 0.42 + i * 0.33) % 1;
   const a = Math.sin(phase * Math.PI) * strength * 0.96;
   const zx = x + Math.sin(phase * 4 + i) * 7 + phase * 22;
   const zy = y - phase * 52;
   const sc = 0.72 + phase * 0.56;
   ctx.save();
   ctx.globalAlpha = clamp(a, 0, 1);
   ctx.translate(zx, zy);
   ctx.scale(sc, sc);
   const ch = i === 2 ? 'Z' : 'z';
   ctx.strokeText(ch, 0, 0);
   ctx.fillText(ch, 0, 0);
   ctx.restore();
  }
  ctx.restore();
 }

 function render(ctx, pieces, t, act, elapsed, pointer, last, scale = 1, filterOpt = null, still = false) {
  if(pieces.qingwa) return drawQingwa(ctx,pieces,t,act,elapsed,pointer,last,scale,filterOpt,still);
  const [head, body, tail, arm] = pieces;
  const isNap = act === 'nap';
  const napK = isNap ? smooth(elapsed / 0.55) : 0;
  const speed = isNap ? 0.58 : 1;
  const wiggle = Math.sin(2.48 * t * speed);
  const breathe = Math.sin(2.34 * t * speed - 0.45);
  let bow = 0, armAngle = 0, tilt = 0, tailSwing = 0, reach = 0, up = 0, dx = 0, lean = 0;
  if (act === 'wave') {
   const a = ease(elapsed, 0, 0.44, 1.92, 2.44);
   armAngle = a * (26 + 25 * Math.sin((elapsed - 0.44) * Math.PI * 4)); reach = a * 22;
   tilt = a * (6 + 3 * Math.cos(elapsed * 6)); tailSwing = 7 * a * Math.sin(elapsed * 5);
  } else if (act === 'pet') {
   const a = ease(elapsed, 0, 0.39, 1.32, 1.9);
   tilt = a * (4 - 10 * Math.sin(6 * elapsed)); bow = 9 * a; dx = 7 * a * Math.sin(6 * elapsed); reach = 5 * a;
  } else if (act === 'tilt') {
   const a = ease(elapsed, 0, 0.6, 1.54, 2.28);
   tilt = a * 19 - 10 * ease(elapsed, 1.32, 1.6, 1.73, 2.21); tailSwing = -7 * a; dx = a * 7;
  } else if (act === 'jump') {
   const a = clamp((elapsed - 0.31) / 0.66, 0, 1);
   up = 4 * a * (1 - a) * 55;
   bow = 16 * ease(elapsed, 0, 0.22, 0.24, 0.38) + 12 * ease(elapsed, 0.90, 1, 1.06, 1.4);
   reach = up * 0.28; tilt = up * 0.12; armAngle = up * 0.36; tailSwing = -up * 0.08; lean = up * 0.032;
  } else if (act === 'stretch') {
   const a = ease(elapsed, 0, 0.79, 1.68, 2.58);
   lean = a * 4; bow = a * 22; tilt = 8 * a; armAngle = -48 * a; reach = -32 * a; tailSwing = 7 * a;
  } else if (isNap) {
   // Gentle, cozy curled nap — preserves 100% of hand-drawn proportions (zero distortion!)
   bow = napK * (13 + 2.6 * breathe);
   tilt = napK * (11.5 + 1.3 * Math.sin(t * 1.1));
   armAngle = -napK * 5;
   reach = -napK * 4;
   tailSwing = -napK * (9 - 1.5 * wiggle);
   lean = napK * 2.2;
  }
  const current = [bow, armAngle, tilt, tailSwing, reach, up, dx, lean];
  const tween = smooth(elapsed / 0.24);
  if (last) [bow, armAngle, tilt, tailSwing, reach, up, dx, lean] = current.map((v, i) => mix(last[i], v, tween));
  const state = [bow, armAngle, tilt, tailSwing, reach, up, dx, lean];

  const W = ctx.canvas.width;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, W);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.filter = cssFilter(filterOpt);
  ctx.setTransform(W / 514, 0, 0, W / 514, 0, 0);
  ctx.translate(257, 500);
  ctx.scale(scale, scale);
  ctx.translate(-175, -402 - up);

  function at(x, y, angle, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(angle * rad); ctx.translate(-x, -y); fn(); ctx.restore(); }
  function part(pic, x, y, w, h) { ctx.drawImage(pic, x, y, w, h); }

  const breath = (isNap ? 3.2 : 2) * breathe;
  const headH = clamp(255 * head.height / head.width, 205, 241);
  const bodyW = clamp(225 * body.width / body.height, 212, 249);
  const pScale = isNap ? 0 : 1;

  at(191, 398, lean, () => {
   const leftFacing = body.neckOffset < -0.045;
   ctx.save();
   if (leftFacing) { ctx.translate(350, 0); ctx.scale(-1, 1); }
   at(117, 351, (isNap ? 1.4 : 3.7) * wiggle + tailSwing, () => part(tail, 4, 206, 126, 169));
   ctx.restore();

   part(body, (leftFacing ? 161 : 198) - bodyW / 2, 181 + bow * 0.33 + breath, bodyW, 221 - bow * 0.33 - breath);

   const nx = (leftFacing ? 159 : 201) + body.neckOffset * 221 + dx + pointer.x * 3 * pScale;
   const ny = 181 + body.neckY + bow + breath + pointer.y * 2 * pScale;
   at(nx, ny, tilt + (isNap ? 0.6 : 1.45) * Math.sin(t * 1.9 * speed) + pointer.x * 3.4 * pScale, () => {
    part(head, nx - 126, ny - headH, 255, headH);
   });

   ctx.save();
   if (leftFacing) { ctx.translate(350, 0); ctx.scale(-1, 1); }
   const sx = 288 + reach * 0.2, sy = 267 + bow * 0.46 - reach * 0.59 + breath;
   at(sx, sy, armAngle + wiggle * (isNap ? 0.6 : 1.7), () => part(arm, sx - 31, sy - 72 - reach * 0.22, 81, 89));
   ctx.restore();
  });

  ctx.filter = 'none';
  // Floating affectionate hearts on pet
  if (act === 'pet' && elapsed < 1.85) {
   const h1 = ease(elapsed, 0.12, 0.42, 1.25, 1.75);
   const h2 = ease(elapsed, 0.36, 0.65, 1.42, 1.85);
   if (h1 > 0.02) drawHeart(ctx, 336 + Math.sin(elapsed * 4) * 6, 78 - elapsed * 24, 21, h1);
   if (h2 > 0.02) drawHeart(ctx, 366 - Math.cos(elapsed * 4) * 5, 112 - elapsed * 18, 14, h2 * 0.9);
  }
  // Soft floating Zzz during nap
  if (isNap) drawZzz(ctx, 332, 74, t, napK);

  return state;
 }

 function create(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) fail('当前浏览器无法显示桌宠。');
  canvas.width = canvas.height = canvas.closest?.('#greeter,#playCat,main button') ? 900 : 512;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let loaded = "", textures = null, frame = 0, time = 0, then = 0, action = 'sit', start = 0, state = null, from = null, revision = 0, active = true;
  let filterOpt = { style: 'original', amount: 85 };
  const p = { x: 0, y: 0 }, target = { x: 0, y: 0 };

  const tick = now => {
   if (!active || !textures || document.hidden) { frame = 0; then = 0; return; }
   const playing = action!=="sit" || Math.abs(p.x-target.x)+Math.abs(p.y-target.y)>.002;
   if (!then || playing && action !== 'nap' || now-then>=29 || time-start<1) {
    const step = then ? Math.min(0.12, (now - then) * 0.001) : 0;
    then = now; time += step;
    if(textures.qingwa && Number.isFinite(actions[action]) && time-start>=actions[action]){
     from=state;action='sit';start=time;
    }
    p.x = mix(p.x, target.x, 1-Math.exp(-step*12)); p.y = mix(p.y, target.y, 1-Math.exp(-step*12));
    state = render(ctx, textures, time, action, time - start, p, from, 1, filterOpt);
   }
   applyTravel();
   if (reduce.matches && time-start>.35 && (!playing || (!Number.isFinite(actions[action])&&action!=='sit'))) { frame = 0; then = 0; return; }
   frame = requestAnimationFrame(tick);
  };
  function wake() { if (active && !frame && textures) frame = requestAnimationFrame(tick); }
  document.addEventListener('visibilitychange', wake);
  reduce.addEventListener?.('change', wake);

  let travel=null;
  function applyTravel(){
   if(!travel)return;
   const t=time-start, go=(action==='walk'||action==='walkRight')&&!reduce.matches;
   const d=go?clamp(Math.min((t-.35)/2,(4.85-t)/2),0,1):0;
   travel((action==='walkRight'?1:-1)*d);
  }
  function perform(key,manual=true) {
   if (!textures) return;
   const mapped = key === 'play' ? 'jump' : key === 'lick' && !textures.qingwa ? 'pet' : key === 'perch' ? 'sit' : key;
   if (!Object.hasOwn(actions, mapped)) return;
   from=state; start=time; action=mapped;
   if(mapped==='type' && textures.qingwa && manual){
    const scene=getScene(ctx,textures);
    for(const offset of [.12,.28,.45,.63,1.04,1.19,1.35,1.54,1.77,2.24,2.43,2.63,2.89,3.16,3.30,3.53,3.75]) scene.desk.tap(time+offset);
   }
   applyTravel();wake();
  }
  function setFilter(next) {
   filterOpt = Object.assign({ style: 'original', amount: 85 }, next || {});
   if (textures && active) {
    state = render(ctx, textures, time, action, time - start, p, from, 1, filterOpt);
   }
  }
  return {
   async set(src, keepAction = false) {
    const req = ++revision;
    if (keepAction && loaded === src && textures) { wake(); return true; }
    if (loaded !== src) keepAction = false;
    const parts = loaded === src && textures ? textures : await decode(src);
    if (req !== revision) return false;
    loaded = src; textures = parts;
    if (!keepAction) { action = 'sit'; start = time; from = null; applyTravel(); }
    state = render(ctx, textures, time, action, time - start, p, from, 1, filterOpt);
    wake();
    return true;
   },
   perform,
   strike(delay=0){if(textures?.qingwa){getScene(ctx,textures).desk.tap(time+delay);start=time;wake()}},
   swing(x){if(textures?.qingwa)getScene(ctx,textures).swing=clamp(x,-1,1)},
   pose(){return state?.pose||action},
   special() { return !!textures?.qingwa; },
   onTravel(fn) {travel = fn;},
   setFilter,
   currentAction() { return action; },
   point(x, y) { target.x = clamp(x, -1, 1); target.y = clamp(y, -1, 1);if(reduce.matches){p.x=target.x;p.y=target.y;wake()} },
   pause(value) { active = !value; if (!active) { cancelAnimationFrame(frame); then = frame = 0; } else wake(); },
   still(unfiltered = false) {
    if (!textures) return null;
    const result = document.createElement('canvas'); result.width = result.height = 1024;
    render(result.getContext('2d'), textures, 0, 'sit', 1, { x: 0, y: 0 }, null, 1, unfiltered ? null : filterOpt, true);
    return result;
   }
  };
 }

 window.MiRig = { create, companion, isQingwa, actions, decode, normalizeSheet, render, cssFilter, STYLE_FILTERS };
})();
