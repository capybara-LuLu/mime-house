'use strict';
const $ = id => document.getElementById(id);
const many = q => Array.from(document.querySelectorAll(q));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const svg = (k, size) => '<svg aria-hidden="true"' + (size ? ' width="' + size + '" height="' + size + '"' : '') + ' viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (icons[k] || icons.PawPrint) + '</svg>';
const B = (key, txt, cl = '', icon = '', attrs = '') => '<button type="button" class="' + cl + '" data-a="' + key + '" ' + attrs + '>' + (icon ? svg(icon, 19) : '') + txt + '</button>';
const ib = (key, ic, name, cl = '') => B(key, '', 'icon ' + cl, ic, 'title="' + esc(name) + '" aria-label="' + esc(name) + '"');
const nameOf = s => Array.from(String(s || '').trim().replace(/[\p{Cc}\p{Cf}\p{Cs}]/gu, '')).slice(0, 24).join('') || '青蛙';

many('[data-icon]').forEach(el => { el.innerHTML = svg(el.dataset.icon); });

const bridge = window.webkit?.messageHandlers?.mi;
const nativeMode = Boolean(bridge);
const storageNamespace = 'mime_v9_' + (art.private ? 'p' : 'd');

const moods = ['黏人', '好奇', '高冷', '调皮'];
const toys = ['逗猫棒', '毛线球', '小老鼠'];
const themes = {
 butter: ['奶油花园', '奶油黄 · 鼠尾草绿'],
 blossom: ['玫瑰晨光', '欧式花园 · 粉白'],
 classic: ['初夏小屋', '第一版 · 奶黄薄荷绿'],
 holly:   ['暖冬圣诞', '圣诞红 · 胡桃棕'],
 bluebell:['月光书房', '月夜蓝 · 暖金']
};
const gifts = ['猫罐头', '羽毛逗猫棒', '毛线小老鼠'];
const kinds = ['初见', '一起长大', '我们的合照', '小伙伴', '新成员', '告别', '生病照护', '难忘瞬间'];
const questions = [
 '那天在哪里遇见了她？还记得第一眼的样子吗？',
 '今天又有了什么小变化？',
 '这张照片是谁拍的？当时你们在做什么？',
 '她和谁一起玩了？',
 '谁来到家里了？她是怎么打招呼的？',
 '想对离开的家人说些什么？',
 '那几天她怎么了？你怎么陪她慢慢好起来的？',
 '再过很多年，还想记住哪个小瞬间？'
];

const SAMPLES = {
 origin: { key: 'origin', name: '青蛙',   sub: '2026.02.10 · 小狸花', sheet: art.sheet, ref: art.real },
 classic: { key: 'classic', name: '青蛙', sub: '2026.02.10 · 小狸花', sheet: art.watercolor, ref: art.real },
 trial:  { key: 'trial',  name: '青蛙',   sub: '手绘狸花猫样例',      sheet: art.trial, ref: art.real },
 black:  { key: 'black',  name: '小黑猫', sub: '手绘小黑猫样例',      sheet: art.black, ref: art.other }
};

const BG_THEMES = {
 sky:    { label: '星月', type: 'img',   color: '#f4e6da', text: '#241b16', sub: '#69584d' },
 linen:  { label: '棉纸', type: 'solid', color: '#f5efe4', text: '#221c18', sub: '#6d6259' },
 rose:   { label: '玫瑰', type: 'solid', color: '#f6e4e1', text: '#352020', sub: '#7c5c5c' },
 sage:   { label: '青苔', type: 'solid', color: '#dde9df', text: '#1b3126', sub: '#4b6859' },
 dusk:   { label: '月夜', type: 'solid', color: '#243146', text: '#f8f2e4', sub: '#c5d1e4' },
 butter: { label: '奶油', type: 'solid', color: '#f8edd2', text: '#332415', sub: '#7c654d' }
};

const FRAMES = {
 polaroid:  { label: '拍立得纪念卡', w: 1200, h: 1500 },
 museum:    { label: '美术馆金框',   w: 1200, h: 1500 },
 avatar:    { label: '社交圆形头像', w: 1200, h: 1200 },
 wallpaper: { label: '手机锁屏壁纸', w: 1170, h: 2532 },
 sticker:   { label: '透明高清贴纸', w: 1200, h: 1200 }
};

const cfg0 = {
 name: '青蛙', mood: 1, toy: 0, snack: '小鱼干', meals: 2, times: ['08:00', '19:00', '21:00'],
 quiet: false, sound: false, hiss: true, hideHome: false, op: 100, scale: 100,
 filterStyle: 'original', filterAmount: 85, sampleKey: 'origin'
};
let cfg = structuredClone(cfg0);
try {
 const saved = localStorage.getItem(storageNamespace) ?? localStorage.getItem(storageNamespace.replace('v9_', 'v8_'));
 if (saved) Object.assign(cfg, JSON.parse(saved));
} catch {}
const saveCfg = () => { try { localStorage.setItem(storageNamespace, JSON.stringify(cfg)); } catch {} };

// Active world pet (synced across Cover, Studio, Desktop, Mi&Me House)
let worldPet = { version: 2, name: cfg.name || '青蛙', sheet: SAMPLES[cfg.sampleKey]?.sheet || art.sheet, kind: cfg.sampleKey || 'origin', refs: [SAMPLES[cfg.sampleKey]?.ref || art.real] };
// PawTrait Portrait Studio state
let studioPet = { ...worldPet };
let studioFilter = { style: cfg.filterStyle || 'original', amount: cfg.filterAmount ?? 85 };
const pState = {
 sourceType: 'rig', // 'rig' | 'single'
 viewMode: 'framed', // 'framed' | 'motion'
 frame: 'polaroid',
 bg: 'sky',
 zoom: 100,
 stickerEdge: false,
 sub: SAMPLES[cfg.sampleKey]?.sub || '2026.02.10 · 小狸花',
 refs: [SAMPLES[cfg.sampleKey]?.ref || art.real]
};
let skyImage = null, subjectCanvas = null;

// View state: 'cover' | 'studio' | 'desktop' | 'house'
let currentView = nativeMode ? 'house' : (art.start === 9 ? 'house' : 'cover');
let deskPanel = '', showMoves = false, exitMode = false, deskPos = null, deskText = '', chat = [], snoozeUntil = 0;
let garden = false, houseMsg = '', housePose = 'sit', unwrapping = false, tipId = 0, flashId = 0, actTimer = 0;

// Players
const coverPlayer = MiRig.create($('greeter').querySelector('canvas'));
const studioPlayer = MiRig.create($('playCat').querySelector('canvas'));
let deskLife = null;
let stagePlayer = null, stageCanvas = null, stageHostType = '';

document.body.style.setProperty('--sky', 'url(' + art.sky + ')');
$('cottage').src = art.cottage;
$('paw').src = art.paw;

if (!art.private) {
 $('privacyNote').textContent = '大众免费展示版仅内置青蛙单猫示例照，不含人物合照与私人故事。你导入的照片、新增的照片墙故事和清单都仅保存在你的本机浏览器中，不会上传到任何服务器。';
} else {
 $('privacyNote').textContent = '个人纪念版内置了你和青蛙的 31 张成长照片墙与真实故事（对外分享或面试展示请使用同目录的「大众免费展示版」）。所有改动仅保存在本机，不会上传服务器。';
}

function flash(s) {
 clearTimeout(flashId);
 const toast = $('toast'), root = document.querySelector('dialog[open]') || document.body;
 root.appendChild(toast);
 toast.textContent = s;
 toast.hidden = false;
 flashId = setTimeout(() => { toast.hidden = true; }, 3400);
}
function showError(s) {
 $('reason').textContent = s || '';
 $('feedback').hidden = !s;
 if (s && currentView === 'studio') $('feedback').scrollIntoView({ block: 'nearest' });
}
function bell() {
 if (!cfg.sound || cfg.quiet) return;
 try {
  const ac = bell.c || (bell.c = new (window.AudioContext || window.webkitAudioContext)());
  ac.resume();
  const o = ac.createOscillator(), g = ac.createGain();
  o.connect(g).connect(ac.destination);
  o.frequency.setValueAtTime(675, ac.currentTime);
  o.frequency.exponentialRampToValueAtTime(930, ac.currentTime + 0.15);
  g.gain.setValueAtTime(0.043, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.28);
  o.start(); o.stop(ac.currentTime + 0.3);
 } catch {}
}

// === Home & Custom Pet Persistence (IndexedDB + Native Mac Bridge) ===
const photosById = Object.fromEntries(art.memories.map(x => [x.id, x.src]));
const thumbsById = Object.fromEntries(art.memories.map(x => [x.id, x.thumb]));
const getStory = id => homeState.entries.find(x => x.id === id);
const picture = x => x && (x.pic === null ? '' : x.pic || photosById[x.id] || '');
const thumb = x => x && (x.pic === null ? '' : x.pic || thumbsById[x.id] || '');
const localDate = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join('-');
const safeId = s => String(s).replace(/[^a-zA-Z0-9_]/g, '');
const freshHome = () => ({
 schema: 1,
 theme: 'butter',
 entries: art.memories.map(({ src, thumb: _t, ...x }) => x),
 pins: art.private
  ? ['9118','5453','9123','6017','9119','4156','4253','5606','5807','7201','6577','6581','7549','5499','6016','5796','5608','6711']
  : ['7549', '5453', '7201', '5807', '6711'],
 gifts: []
});
const homeKey = art.private ? 'personal' : 'demo';
let homeState = freshHome(), db = null, dbReady = nativeMode, homeDirty = false;

function restoreHome(v) {
 if (v && v.schema === 1 && Object.hasOwn(themes, v.theme) && Array.isArray(v.entries) && Array.isArray(v.pins) && Array.isArray(v.gifts)) {
  homeState = v;
  if (currentView === 'house') drawStage();
 }
}
window.savedHome = ok => { if (!ok) flash('保存失败，请检查磁盘空间。改动暂留在当前窗口中。'); };
window.savedReminder = ok => flash(ok ? '日历文件已保存，打开并导入日历即可收到提醒。' : '已取消保存日历提醒。');

function saveHome() {
 homeDirty = true;
 if (nativeMode) { bridge.postMessage('store|' + JSON.stringify(homeState)); return; }
 if (!dbReady || !db) return;
 try {
  const t = db.transaction('homes', 'readwrite');
  t.onabort = () => window.savedHome(false);
  t.objectStore('homes').put(homeState, homeKey);
 } catch { window.savedHome(false); }
}

function saveCustomPetToDB(pet) {
 if (nativeMode || !dbReady || !db) return;
 try {
  const t = db.transaction('homes', 'readwrite');
  if (pet && pet.kind === 'custom') t.objectStore('homes').put({ version: 2, name: pet.name, sheet: pet.sheet }, 'pet_' + homeKey);
  else t.objectStore('homes').delete('pet_' + homeKey);
 } catch {}
}

// Copy an existing browser album once. Never create, upgrade or write a v7 store.
async function priorAlbum() {
 const name = 'MiMe-v8-' + homeKey;
 if (!indexedDB.databases || !(await indexedDB.databases()).some(d => d.name === name)) return;
 return new Promise((resolve, reject) => {
  const req = indexedDB.open(name);
  req.onupgradeneeded = () => req.transaction.abort();
  req.onerror = () => reject(req.error);
  req.onsuccess = () => {
   const old = req.result;
   try {
    const tx = old.transaction('homes', 'readonly'), store = tx.objectStore('homes');
    const state = store.get(homeKey), pet = store.get('pet_' + homeKey);
    tx.oncomplete = () => resolve({ state: state.result, pet: pet.result });
    tx.onabort = () => reject(tx.error);
   } catch (err) { reject(err); }
   finally { old.close(); }
  };
 });
}
function loadDB() {
 if (nativeMode) { restoreHome(window.miStorage); return; }
 try {
  const r = indexedDB.open('MiMe-v9-' + homeKey, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('homes');
  r.onerror = () => { dbReady = true; window.savedHome(false); };
  r.onsuccess = () => {
   db = r.result;
   const tx = db.transaction('homes');
   const store = tx.objectStore('homes');
   const gHome = store.get(homeKey);
   const gPet = store.get('pet_' + homeKey);
   tx.oncomplete = async () => {
    let state = gHome.result, p = gPet.result;
    const firstRun = !state;
    if (firstRun && !homeDirty) {
     try {
      const old = await priorAlbum();
      if (old?.state) {
       state = { ...old.state };
       // Expand an untouched starter layout only. Never re-pin photos the owner removed.
       const starter = freshHome().pins;
       if (art.private && state.pins.join() === starter.slice(0,5).join()) {
        state.pins = starter.filter(id => state.entries.some(m => m.id === id && picture(m)));
       }
      }
      if (!p) p = old?.pet;
     } catch { /* Older stores may be unavailable in private browsing. */ }
    }
    dbReady = true;
    if (state && !homeDirty) restoreHome(state);
    if (homeDirty || firstRun) saveHome();
    if (p && p.version === 2 && p.sheet && cfg.sampleKey === 'custom') {
     try {
      const saved = { version: 2, name: p.name, sheet: p.sheet, kind: 'custom', refs: [] };
      await applyWorldPet(saved, false);
      if (firstRun) saveCustomPetToDB(saved);
     } catch {}
    }
   };
  };
 } catch { dbReady = true; window.savedHome(false); }
}

// === Stage Scaling & Unified MiRig Sync ===
function fitStage() {
 const full = nativeMode || currentView === 'desktop' || currentView === 'house';
 document.body.classList.toggle('full-bleed', full && !nativeMode);
 const tall = currentView === 'house' && homeState.theme === 'butter' && !garden;
 $('stage').classList.toggle('gardenCanvas', tall);
 const s = Math.min(innerWidth / 1280, innerHeight / (tall ? 800 : 720));
 document.documentElement.style.setProperty('--s', String(s));
}
addEventListener('resize', fitStage);

function ensureStagePlayer() {
 if (!stagePlayer) {
  stageCanvas = document.createElement('canvas');
  stageCanvas.setAttribute('aria-label', '桌宠动画');
  stagePlayer = MiRig.create(stageCanvas);
  deskLife=MiRig.companion(stagePlayer,{
   quiet:()=>cfg.quiet, sound:()=>cfg.hiss!==false && !cfg.quiet,
   interacting:()=>!!(deskPanel||drag||exitMode||$('overlay').children.length),
   walk:()=>deskLife.act(petBox().x < petBox().w?'walkRight':'walk')
  });
  stagePlayer.onTravel(d=>{
   const b=stageCanvas.parentElement;
   if(!b || b.id!=='buddy')return;
   if(!d&&!b.style.transform)return;
   const box=petBox();
   const dx=d<0?Math.max(8-box.x,d*.94*box.w):Math.min(1272-box.w-box.x,d*.94*box.w);
   b.style.transform=d?'translate3d('+dx+'px,0,0)':'';
  });
 }
 return stagePlayer;
}

async function syncAllPlayers() {
 const filter = { style: cfg.filterStyle || 'original', amount: cfg.filterAmount ?? 85 };
 coverPlayer.setFilter(filter);
 await coverPlayer.set(worldPet.sheet, true).catch(() => {});
 if (stagePlayer) {
  stagePlayer.setFilter(filter);
  await stagePlayer.set(worldPet.sheet, true).catch(() => {});
 }
}

async function applyWorldPet(pet, persist = true) {
 worldPet = { version: 2, name: nameOf(pet.name), sheet: pet.sheet, kind: pet.kind || 'custom', refs: pet.refs || [] };
 cfg.name = worldPet.name;
 cfg.sampleKey = worldPet.kind;
 if (persist) {
  saveCfg();
  saveCustomPetToDB(worldPet);
 }
 await syncAllPlayers();
 if (currentView === 'desktop' || currentView === 'house') drawStage();
}

window.syncNativePet = async (spec, filter) => {
 if (filter) {
  cfg.filterStyle = filter.style || 'original';
  cfg.filterAmount = filter.amount ?? 85;
 }
 const sheet = spec && spec.sheet ? spec.sheet : art.sheet;
 const name = spec && spec.name ? nameOf(spec.name) : '青蛙';
 worldPet = { version: 2, name, sheet, kind: spec ? 'custom' : 'origin', refs: [] };
 cfg.name = name;
 await syncAllPlayers();
 if (currentView === 'house') drawStage();
 return true;
};

// === Navigation between Cover, Portrait Studio, Desktop, House ===
function switchView(next, opts = {}) {
 currentView = next;
 const isCover = next === 'cover';
 const isStudio = next === 'studio';
 const isStage = next === 'desktop' || next === 'house';

 document.body.classList.toggle('home-cover', isCover);
 document.body.classList.toggle('in-studio', isStudio);
 document.body.classList.toggle('stage-mode', isStage && !nativeMode);
 document.body.classList.toggle('native-mode', nativeMode);

 $('topHeader').hidden = isStage || nativeMode;
 $('shellMain').hidden = isStage || nativeMode;
 $('cover').hidden = !isCover;
 $('studio').hidden = !isStudio;
 $('stageWrap').hidden = !isStage;

 coverPlayer.pause(!isCover);
 studioPlayer.pause(!isStudio || pState.viewMode !== 'motion');
 if (stagePlayer) stagePlayer.pause(!isStage);
 if(next!=='desktop')deskLife?.start(false);

 if (isCover) {
  coverPlayer.setFilter({ style: cfg.filterStyle, amount: cfg.filterAmount });
  coverPlayer.perform('sit');
  window.scrollTo(0, 0);
 } else if (isStudio) {
  showError('');
  $('ref').hidden = true;
  syncStudioUI();
  updateStudioModeUI();
  if (pState.sourceType === 'rig') {
   refreshSubjectFromRig(studioPet.sheet).catch(() => {});
  } else {
   renderPortrait();
  }
  window.scrollTo(0, 0);
 } else if (isStage) {
  $('overlay').innerHTML = '';
  deskPanel = '';
  showMoves = false;
  if (next === 'house') { houseMsg = ''; if (opts.resetGarden !== false) garden = false; }
  drawStage();
 }
 if (!nativeMode) {
  try { history.replaceState(null, '', '#' + next); } catch {}
 }
}

// === Cover & Header Wiring ===
$('brand').onclick = () => switchView('cover');
$('backCover').onclick = () => switchView('cover');
$('navDesktop').onclick = () => switchView('desktop');
$('navHouse').onclick = () => switchView('house');
$('load').onclick = () => $('profileInput').click();
$('manual').onclick = () => $('help').showModal();
$('start').onclick = () => switchView('studio');
$('example').onclick = () => switchView('desktop');
$('enterHomeCover').onclick = () => switchView('house');
$('houseBtn').onclick = () => switchView('house');
$('greeter').onclick = () => { bell(); coverPlayer.perform('wave'); };

for (const [id, player] of [['greeter', coverPlayer], ['playCat', studioPlayer]]) {
 $(id).onpointermove = e => {
  const r = $(id).getBoundingClientRect();
  player.point((e.clientX - r.left) * 2 / r.width - 1, (e.clientY - r.top) * 2 / r.height - 1);
 };
 $(id).onpointerleave = () => player.point(0, 0);
}

// =========================================================================
// PAWTRAIT GALLERY STUDIO (Framing + Style + Motion — ZERO AI Clutter!)
// =========================================================================
function downloadBlob(blob, filename) {
 const a = document.createElement('a');
 a.href = URL.createObjectURL(blob);
 a.download = filename.replace(/[<>:"/\\|?*]/g, '_');
 a.click();
 setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function dataURLToPngBlob(src) {
 const bytes = atob(src.split(',')[1]);
 return new Blob([Uint8Array.from(bytes, c => c.charCodeAt(0))], { type: 'image/png' });
}
function readFileAsDataURL(f) {
 return new Promise((yes, no) => {
  const r = new FileReader();
  r.onerror = () => no(Error('无法读取文件。'));
  r.onload = () => yes(r.result);
  r.readAsDataURL(f);
 });
}

async function loadAndMatSingle(dataURL) {
 const img = new Image(); img.src = dataURL;
 try { await img.decode(); } catch { throw Error('无法解码图片，请换成清晰的 PNG / JPG / WebP。'); }
 const nw = img.naturalWidth, nh = img.naturalHeight;
 if (!nw || !nh || nw < 180 || nh < 180) throw Error('图片分辨率偏低，建议使用 512px 以上的清晰图片。');
 const maxSide = 1280;
 const scale = Math.min(1, maxSide / Math.max(nw, nh));
 const w = Math.max(1, Math.round(nw * scale)), h = Math.max(1, Math.round(nh * scale));
 const c = document.createElement('canvas'); c.width = w; c.height = h;
 const ctx = c.getContext('2d', { willReadFrequently: true });
 ctx.drawImage(img, 0, 0, w, h);
 const rgba = ctx.getImageData(0, 0, w, h), d = rgba.data;

 let trans = 0, btot = 0;
 for (let x = 0; x < w; x++) { btot += 2; if (d[x * 4 + 3] < 40) trans++; if (d[((h - 1) * w + x) * 4 + 3] < 40) trans++; }
 for (let y = 0; y < h; y++) { btot += 2; if (d[y * w * 4 + 3] < 40) trans++; if (d[(y * w + w - 1) * 4 + 3] < 40) trans++; }
 let matted = false;
 if (trans < btot * 0.72) {
  const samples = [];
  for (const [px, py] of [[4, 4], [w - 5, 4], [4, h - 5], [w - 5, h - 5], [w >> 1, 4], [4, h >> 1], [w - 5, h >> 1]]) {
   const idx = (py * w + px) * 4;
   if (d[idx + 3] > 200) samples.push([d[idx], d[idx + 1], d[idx + 2]]);
  }
  if (samples.length) {
   samples.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
   const bg = samples[Math.floor(samples.length / 2)];
   const tol = (0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2]) > 220 ? 44 : 35;
   const softTol = tol + 26;
   const tot = w * h, vis = new Uint8Array(tot), bgM = new Uint8Array(tot), q = new Int32Array(tot);
   let head = 0, tail = 0;
   const dist = idx => {
    const r = d[idx] - bg[0], g = d[idx + 1] - bg[1], b = d[idx + 2] - bg[2];
    return Math.sqrt(r * r * 0.3 + g * g * 0.59 + b * b * 0.11);
   };
   const push = p => {
    if (vis[p]) return;
    const idx = p * 4;
    if (d[idx + 3] < 40 || dist(idx) <= tol) { vis[p] = 1; bgM[p] = 1; q[tail++] = p; }
   };
   for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
   for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
   while (head < tail) {
    const p = q[head++], x = p % w, y = (p / w) | 0;
    if (x > 0) push(p - 1); if (x < w - 1) push(p + 1);
    if (y > 0) push(p - w); if (y < h - 1) push(p + w);
   }
   for (let p = 0; p < tot; p++) {
    if (bgM[p]) { d[p * 4 + 3] = 0; continue; }
    const x = p % w, y = (p / w) | 0;
    const adj = (x > 0 && bgM[p - 1]) || (x < w - 1 && bgM[p + 1]) || (y > 0 && bgM[p - w]) || (y < h - 1 && bgM[p + w]);
    if (adj) {
     const dd = dist(p * 4);
     if (dd < softTol) d[p * 4 + 3] = Math.round(d[p * 4 + 3] * Math.max(0, Math.min(1, (dd - tol * 0.65) / (softTol - tol * 0.65))));
    }
   }
   ctx.putImageData(rgba, 0, 0);
   matted = true;
  }
 }
 let minX = w, minY = h, maxX = 0, maxY = 0;
 for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  if (d[(y * w + x) * 4 + 3] > 20) {
   if (x < minX) minX = x; if (x > maxX) maxX = x;
   if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
 }
 if (maxX <= minX || maxY <= minY) throw Error('未能识别宠物主体，请换一张背景更干净的图片。');
 const tw = maxX - minX + 1, th = maxY - minY + 1;
 const out = document.createElement('canvas'); out.width = tw; out.height = th;
 out.getContext('2d').drawImage(c, minX, minY, tw, th, 0, 0, tw, th);
 return { canvas: out, matted };
}

function buildStickerCanvas(srcCanvas) {
 const pad = 34;
 const c = document.createElement('canvas');
 c.width = srcCanvas.width + pad * 2; c.height = srcCanvas.height + pad * 2;
 const ctx = c.getContext('2d');
 if (pState.stickerEdge) {
  const sil = document.createElement('canvas');
  sil.width = srcCanvas.width; sil.height = srcCanvas.height;
  const sc = sil.getContext('2d');
  sc.drawImage(srcCanvas, 0, 0);
  sc.globalCompositeOperation = 'source-in';
  sc.fillStyle = '#ffffff';
  sc.fillRect(0, 0, sil.width, sil.height);
  const r = 18;
  for (let i = 0; i < 24; i++) {
   const a = (i / 24) * Math.PI * 2;
   ctx.drawImage(sil, pad + Math.cos(a) * r, pad + Math.sin(a) * r);
  }
  ctx.shadowColor = 'rgba(40,30,20,0.18)';
  ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  ctx.drawImage(sil, pad, pad);
  ctx.shadowColor = 'transparent';
 }
 ctx.drawImage(srcCanvas, pad, pad);
 return c;
}

function renderPortrait() {
 if (!subjectCanvas) return;
 updateComparison();
 const spec = FRAMES[pState.frame];
 const canvas = $('portraitCanvas');
 canvas.width = spec.w; canvas.height = spec.h;
 canvas.classList.toggle('is-transparent', pState.frame === 'sticker');
 $('canvasBadge').textContent = spec.label + ' · ' + spec.w + '×' + spec.h;
 $('btnStickerEdge').hidden = pState.viewMode !== 'framed' || pState.frame !== 'sticker';
 $('btnStickerEdge').classList.toggle('on', pState.stickerEdge);
 $('btnStickerEdge').querySelector('span').textContent = '白边贴纸：' + (pState.stickerEdge ? '开' : '关');

 const ctx = canvas.getContext('2d');
 ctx.setTransform(1, 0, 0, 1, 0, 0);
 ctx.clearRect(0, 0, spec.w, spec.h);
 const bg = BG_THEMES[pState.bg] || BG_THEMES.sky;
 const filt = MiRig.cssFilter(studioFilter);
 const z = pState.zoom / 100;

 function fillBackdrop(x, y, w, h) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (bg.type === 'img' && skyImage) {
   const s = Math.max(w / skyImage.width, h / skyImage.height);
   const dw = skyImage.width * s, dh = skyImage.height * s;
   ctx.drawImage(skyImage, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  } else {
   ctx.fillStyle = bg.color;
   ctx.fillRect(x, y, w, h);
   const g = ctx.createRadialGradient(x + w / 2, y + h * 0.44, w * 0.1, x + w / 2, y + h * 0.5, w * 0.78);
   g.addColorStop(0, 'rgba(255,255,255,0.22)');
   g.addColorStop(1, 'rgba(0,0,0,0.06)');
   ctx.fillStyle = g;
   ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
 }

 function drawSubject(cx, cy, maxW, maxH, shadow = true) {
  const s = Math.min(maxW / subjectCanvas.width, maxH / subjectCanvas.height) * z;
  const dw = subjectCanvas.width * s, dh = subjectCanvas.height * s;
  if (shadow) {
   ctx.save();
   ctx.fillStyle = 'rgba(72,46,26,0.13)';
   ctx.beginPath();
   ctx.ellipse(cx, cy + dh * 0.44, dw * 0.34, dh * 0.045, 0, 0, Math.PI * 2);
   ctx.fill();
   ctx.restore();
  }
  ctx.save();
  ctx.filter = filt;
  ctx.drawImage(subjectCanvas, cx - dw / 2, cy - dh / 2, dw, dh);
  ctx.restore();
 }

 const nm = nameOf(studioPet.name);
 const sub = (pState.sub || '').trim();

 if (pState.frame === 'polaroid') {
  ctx.fillStyle = '#fffdf9';
  ctx.fillRect(0, 0, spec.w, spec.h);
  ctx.strokeStyle = '#e8dfd1'; ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, spec.w - 6, spec.h - 6);
  const mx = 74, my = 78, mw = spec.w - 148, mh = 1090;
  fillBackdrop(mx, my, mw, mh);
  ctx.strokeStyle = 'rgba(85,60,42,0.12)'; ctx.lineWidth = 3; ctx.strokeRect(mx, my, mw, mh);
  drawSubject(spec.w / 2, my + mh * 0.54, mw * 0.84, mh * 0.84);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#201915';
  ctx.font = '700 64px "Songti SC","SimSun","Times New Roman",serif';
  ctx.fillText(nm, spec.w / 2, 1296);
  if (sub) {
   ctx.fillStyle = '#736559';
   ctx.font = '500 32px "Times New Roman","Songti SC",serif';
   ctx.fillText(sub, spec.w / 2, 1368);
  }
  ctx.fillStyle = '#a89a8c';
  ctx.font = '500 22px "Times New Roman",serif';
  ctx.fillText('MiMepet · PawTrait Atelier', spec.w / 2, 1440);
 } else if (pState.frame === 'museum') {
  const g = ctx.createLinearGradient(0, 0, spec.w, spec.h);
  g.addColorStop(0, '#c79a56'); g.addColorStop(0.5, '#e8c785'); g.addColorStop(1, '#9d6e30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, spec.w, spec.h);
  ctx.strokeStyle = '#6d471c'; ctx.lineWidth = 10; ctx.strokeRect(18, 18, spec.w - 36, spec.h - 36);
  ctx.strokeStyle = '#fae6b8'; ctx.lineWidth = 5; ctx.strokeRect(52, 52, spec.w - 104, spec.h - 104);
  ctx.fillStyle = '#fbf6eb';
  ctx.fillRect(72, 72, spec.w - 144, spec.h - 144);
  const ax = 152, ay = 152, aw = spec.w - 304, ah = 1040;
  ctx.strokeStyle = '#d4c4aa'; ctx.lineWidth = 8; ctx.strokeRect(ax - 4, ay - 4, aw + 8, ah + 8);
  fillBackdrop(ax, ay, aw, ah);
  drawSubject(spec.w / 2, ay + ah * 0.54, aw * 0.88, ah * 0.86);
  const px = spec.w / 2 - 220, py = 1255, pw = 440, ph = 112;
  const pg = ctx.createLinearGradient(px, py, px + pw, py + ph);
  pg.addColorStop(0, '#d7ad63'); pg.addColorStop(0.5, '#f4d996'); pg.addColorStop(1, '#b6853c');
  ctx.fillStyle = pg; ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#754e1d'; ctx.lineWidth = 3; ctx.strokeRect(px, py, pw, ph);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2d1c0a';
  ctx.font = '700 42px "Songti SC","SimSun",serif';
  ctx.fillText(nm, spec.w / 2, py + 54);
  if (sub) {
   ctx.font = '500 24px "Times New Roman","Songti SC",serif';
   ctx.fillText(sub, spec.w / 2, py + 92);
  }
 } else if (pState.frame === 'avatar') {
  ctx.save();
  ctx.beginPath(); ctx.arc(600, 600, 588, 0, Math.PI * 2); ctx.clip();
  fillBackdrop(0, 0, 1200, 1200);
  drawSubject(600, 625, 960, 960, true);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.arc(600, 600, 582, 0, Math.PI * 2); ctx.stroke();
 } else if (pState.frame === 'wallpaper') {
  fillBackdrop(0, 0, spec.w, spec.h);
  const topG = ctx.createLinearGradient(0, 0, 0, 680);
  topG.addColorStop(0, bg.color === '#243146' ? 'rgba(12,18,30,0.34)' : 'rgba(255,253,248,0.45)');
  topG.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = topG; ctx.fillRect(0, 0, spec.w, 680);
  ctx.textAlign = 'center';
  ctx.fillStyle = bg.text;
  ctx.globalAlpha = 0.85;
  ctx.font = '700 58px "Songti SC","SimSun",serif';
  ctx.fillText(nm, spec.w / 2, 740);
  if (sub) {
   ctx.fillStyle = bg.sub;
   ctx.font = '500 30px "Times New Roman","Songti SC",serif';
   ctx.fillText(sub, spec.w / 2, 804);
  }
  ctx.globalAlpha = 1;
  drawSubject(spec.w / 2, 1620, spec.w * 0.86, 1180, true);
 } else if (pState.frame === 'sticker') {
  const st = buildStickerCanvas(subjectCanvas);
  const s = Math.min(1080 / st.width, 1080 / st.height) * z;
  const dw = st.width * s, dh = st.height * s;
  ctx.save();
  ctx.filter = filt;
  ctx.drawImage(st, 600 - dw / 2, 600 - dh / 2, dw, dh);
  ctx.restore();
 }
}

async function refreshSubjectFromRig(sheet) {
 const ok = await studioPlayer.set(sheet);
 if (!ok) return false;
 studioPlayer.setFilter(studioFilter);
 const rawStill = studioPlayer.still(true);
 const c = rawStill, ctx = c.getContext('2d', { willReadFrequently: true });
 const { width: w, height: h } = c, d = ctx.getImageData(0, 0, w, h).data;
 let x0 = w, y0 = h, x1 = 0, y1 = 0;
 for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  if (d[(y * w + x) * 4 + 3] > 20) {
   if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
 }
 const out = document.createElement('canvas');
 out.width = Math.max(1, x1 - x0 + 1); out.height = Math.max(1, y1 - y0 + 1);
 out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
 subjectCanvas = out;
 renderPortrait();
 updateComparison();
 return true;
}

function updateStudioModeUI() {
 const isMotion = pState.viewMode === 'motion';
 const canMotion = pState.sourceType === 'rig';
 many('[data-special]').forEach(b=>b.hidden=!canMotion || !MiRig.isQingwa(studioPet.sheet));
 $('modeMotion').disabled = !canMotion;
 $('modeFramed').setAttribute('aria-selected', String(!isMotion));
 $('modeMotion').setAttribute('aria-selected', String(isMotion));
 $('portraitCanvas').hidden = isMotion;
 $('motionWrap').hidden = !isMotion;
 $('frameStrip').hidden = isMotion;
 $('canvasBadge').hidden = isMotion;
 $('btnStickerEdge').hidden = isMotion || pState.frame !== 'sticker';
 $('applyToWorld').disabled = $('mobApply').disabled = !canMotion;
 $('saveMimepet').disabled = !canMotion;
 $('saveHtml').disabled = !canMotion;
 $('saveParts').disabled = !canMotion;
 studioPlayer.pause(currentView !== 'studio' || !isMotion);
 $('compare').disabled = !pState.refs.length;
 if (!isMotion) renderPortrait();
}

function syncStudioUI() {
 $('inpName').value = studioPet.name;
 $('inpSub').value = pState.sub;
 many('#samplePills [data-sample]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sample === studioPet.kind)));
 many('#stylePills [data-style]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.style === studioFilter.style)));
 $('rngSat').value = studioFilter.amount;
 $('outSat').textContent = studioFilter.amount + '%';
 $('rngZoom').value = pState.zoom;
 $('outZoom').textContent = pState.zoom + '%';
 $('compare').disabled = !pState.refs.length;
}

function setStudioMode(m) {
 if (m === 'motion' && pState.sourceType !== 'rig') return flash('当前导入的是单图肖像，可尽情装裱导出；导入四格原画或 .mimepet 后即可预览动态动作。');
 pState.viewMode = m;
 $('ref').hidden = true;
 updateStudioModeUI();
 if (m === 'motion') studioPlayer.perform('wave');
}
$('modeFramed').onclick = () => setStudioMode('framed');
$('modeMotion').onclick = () => setStudioMode('motion');

many('#frameStrip [data-frame]').forEach(b => {
 b.onclick = () => {
  pState.frame = b.dataset.frame;
  many('#frameStrip [data-frame]').forEach(x => x.setAttribute('aria-checked', String(x === b)));
  if (pState.viewMode !== 'framed') setStudioMode('framed');
  else renderPortrait();
 };
});
many('#bgSwatches [data-bg]').forEach(b => {
 b.onclick = () => {
  pState.bg = b.dataset.bg;
  many('#bgSwatches [data-bg]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  renderPortrait();
 };
});
many('#stylePills [data-style]').forEach(b => {
 b.onclick = () => {
  studioFilter.style = b.dataset.style;
  many('#stylePills [data-style]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  studioPlayer.setFilter(studioFilter);
  renderPortrait();
 };
});
$('rngSat').oninput = e => {
 studioFilter.amount = Number(e.target.value);
 $('outSat').textContent = studioFilter.amount + '%';
 studioPlayer.setFilter(studioFilter);
 renderPortrait();
};
$('rngZoom').oninput = e => {
 pState.zoom = Number(e.target.value);
 $('outZoom').textContent = pState.zoom + '%';
 renderPortrait();
};
$('inpName').oninput = e => { studioPet.name = e.target.value; renderPortrait(); };
$('inpSub').oninput = e => { pState.sub = e.target.value; renderPortrait(); };
$('btnStickerEdge').onclick = () => { pState.stickerEdge = !pState.stickerEdge; renderPortrait(); };

many('#samplePills [data-sample]').forEach(b => {
 b.onclick = async () => {
  const s = SAMPLES[b.dataset.sample];
  if (!s) return;
  clearTimeout(actTimer);$('playCat').style.transform='';
  many('#actions [data-act]').forEach(b=>b.classList.remove('active'));
  pState.sourceType = 'rig';
  studioPet = { version: 2, name: s.name, sheet: s.sheet, kind: s.key, refs: [s.ref] };
  pState.sub = s.sub;
  pState.refs = [s.ref];
  syncStudioUI();
  if (!await refreshSubjectFromRig(s.sheet)) return;
  updateStudioModeUI();
  if (pState.viewMode === 'motion') studioPlayer.perform('tilt');
  flash('已切换至' + b.textContent);
 };
});

function petActionStudio(key) {
 $('ref').hidden = true;
 const active=studioPlayer.currentAction();
 const next=key==='pet'&&active==='nap'&&studioPlayer.special()?'wake':(key===active&&['type','hang','nap'].includes(key))?'sit':key;
 if(next==='wake'||next==='hiss') { MiRig.companion(studioPlayer,{sound:()=>cfg.hiss!==false&&!cfg.quiet}).act(next); }
 else studioPlayer.perform(next);
 bell();
 clearTimeout(actTimer);
 many('#actions [data-act]').forEach(b => b.classList.toggle('active', b.dataset.act === next));
 if(!['nap','sit'].includes(next))actTimer=setTimeout(()=>{
  if(['type','hang','top'].includes(next))studioPlayer.perform('sit');
  many('#actions [data-act]').forEach(b=>b.classList.remove('active'));
 },Number.isFinite(MiRig.actions[next])?MiRig.actions[next]*1000:4200);
}
studioPlayer.onTravel(d=>{
 const b=$('playCat');
 if(d||b.style.transform)b.style.transform=d?'translate3d('+d*16+'%,0,0)':'';
});
$('playCat').onclick = () => petActionStudio('pet');
many('#actions [data-act]').forEach(b => { b.onclick = () => petActionStudio(b.dataset.act); });

$('compare').onclick = () => {
 if (!pState.refs.length) return;
 const show = $('ref').hidden;
 if (show && !subjectCanvas) return;
 $('ref').hidden = !show;
 if (show) updateComparison();
};
function updateComparison() {
 if ($('ref').hidden || !subjectCanvas || !pState.refs.length) return;
 const canvas = $('matchCat'), c = canvas.getContext('2d');
 const w=canvas.width, h=canvas.height;
 const s = Math.min((w-44)/subjectCanvas.width,(h-60)/subjectCanvas.height);
 const dw = s*subjectCanvas.width, dh = s*subjectCanvas.height;
 $('mainRef').src = pState.refs[0];
 $('matchName').textContent = pState.sourceType==='single' ? '导入肖像' : ({origin:'青蛙 · 柔光写实', classic:'青蛙 · 水彩原画',trial:'手绘狸花',black:'小黑猫'})[studioPet.kind] || '桌宠形象';
 c.clearRect(0,0,w,h);
 c.save(); c.filter = MiRig.cssFilter(studioFilter); c.drawImage(subjectCanvas,(w-dw)/2,(h-dh)/2,dw,dh); c.restore();
}
$('ref').onclick = () => { $('ref').hidden = true; };
document.addEventListener('keydown',e=>{ if(e.key==='Escape' && !$('ref').hidden){$('ref').hidden=true;$('compare').focus();} });
$('clearError').onclick = () => showError('');

// Local Real Photo Reference Picker (never uploaded)
$('btnPickRef').onclick = () => $('uploads').click();
$('uploads').onchange = async e => {
 const f = e.target.files?.[0];
 e.target.value = '';
 if (!f) return;
 try {
  const raw = await readFileAsDataURL(f);
  pState.refs = [raw];
  $('compare').disabled = false;
  $('mainRef').src = raw; updateComparison();
  flash('已载入本地实拍对照照（绝不上传），点画布右上角「对照实拍」即可查看。');
 } catch { showError('无法读取这张照片，请选择 JPG、PNG 或 WebP。'); }
};

// Direct Import: .mimepet OR 4-panel sheet OR single portrait (auto white-bg matting!)
$('importPicture').onclick = () => $('profileInput').click();
async function importPetFile(f) {
 if (!f) return;
 $('ref').hidden=true;
 showError('');
 $('busyOverlay').hidden = false;
 try {
  if (f.size > 17 * 1024 * 1024) throw Error('文件过大（超过 17 MB），请压缩后再导入。');
  if (/^image\/(png|jpeg|webp)$/i.test(f.type) || /\.(png|jpe?g|webp)$/i.test(f.name)) {
   const raw = await readFileAsDataURL(f);
   const baseName = f.name.replace(/\.[^.]+$/, '').slice(0, 14);
   // Try 4-panel rig sheet first; if single portrait, fall back gracefully to PawTrait single-image auto-matting!
   try {
    const norm = await MiRig.normalizeSheet(raw);
    const nm = nameOf(baseName || studioPet.name);
    pState.sourceType = 'rig';
    studioPet = { version: 2, name: nm, sheet: norm.sheet, kind: 'custom', refs: pState.refs };
    await refreshSubjectFromRig(norm.sheet);
    if (currentView !== 'studio') switchView('studio');
    else { syncStudioUI(); updateStudioModeUI(); }
    flash(norm.matted ? '已自动抠图去背，识别为四格动态原画！可装裱也可带进桌面小屋。' : '已导入四格动态原画！可装裱高清肖像，也可直接带进桌面小屋。');
   } catch {
    const single = await loadAndMatSingle(raw);
    pState.sourceType = 'single';
    subjectCanvas = single.canvas;
    studioPet = {name:nameOf(baseName || studioPet.name),kind:'single',refs:pState.refs};
    pState.viewMode = 'framed';
    if (currentView !== 'studio') switchView('studio');
    else { syncStudioUI(); updateStudioModeUI(); renderPortrait(); }
    flash(single.matted ? '已自动抠图去背，导入单图卡通肖像！快选一款喜欢的画框吧。' : '已导入单图卡通肖像！');
   }
  } else {
   const parsed = JSON.parse(await f.text());
   const sheetSrc = parsed?.sheet || parsed?.rig;
   if (!sheetSrc || typeof parsed?.name !== 'string') {
    throw Error('请选择有效导出的 .mimepet 档案，或手绘图片（PNG / JPG / WebP）。');
   }
   const norm = await MiRig.normalizeSheet(sheetSrc);
   pState.sourceType = 'rig';
   studioPet = { version: 2, name: nameOf(parsed.name), sheet: norm.sheet, kind: 'custom', refs: pState.refs };
   if (parsed.filter) studioFilter = Object.assign({ style: 'original', amount: 85 }, parsed.filter);
   await refreshSubjectFromRig(norm.sheet);
   if (currentView !== 'studio') switchView('studio');
   else { syncStudioUI(); updateStudioModeUI(); }
   flash('已导入桌宠档案「' + studioPet.name + '」！');
  }
 } catch (e) {
  const msg = e instanceof SyntaxError ? '档案格式无法识别，请选择 .mimepet 或宠物图片。' : e.message;
  if (currentView === 'studio') showError(msg); else flash(msg);
 } finally {
  $('busyOverlay').hidden = true;
 }
}
$('profileInput').onchange = e => { importPetFile(e.target.files?.[0]); e.target.value = ''; };

// Apply Studio Pet -> v5 Desktop Companion & Mi&Me House!
async function applyStudioToWorld() {
 const nm = nameOf($('inpName').value);
 cfg.filterStyle = studioFilter.style;
 cfg.filterAmount = studioFilter.amount;
 await applyWorldPet({ ...studioPet, name: nm }, true);
 switchView('desktop');
 flash(nm + ' 已入住桌面和咪咪之家！右键可以互动或进屋。');
}
$('applyToWorld').onclick = applyStudioToWorld;
$('mobApply').onclick = applyStudioToWorld;

// Export Framed Portrait & More Formats
function exportCurrentFramed() {
 renderPortrait();
 const spec = FRAMES[pState.frame];
 const nm = nameOf($('inpName').value);
 $('portraitCanvas').toBlob(blob => {
  if (blob) downloadBlob(blob, nm + '_' + spec.label + '.png');
  flash('已导出高清「' + spec.label + '」！');
 }, 'image/png');
}
$('exportFramedBtn').onclick = exportCurrentFramed;
$('mobExport').onclick = exportCurrentFramed;

let exportSpec = null;
$('exportBtn').onclick = () => {
 const nm = nameOf($('inpName').value);
 exportSpec = { version: 2, name: nm, sheet: studioPet.sheet, filter: studioFilter };
 $('downloads').showModal();
};
many('[data-save]').forEach(b => {
 b.onclick = () => {
  if (!exportSpec) return;
  const k = b.dataset.save, base = exportSpec.name;
  if (k === 'framed') { exportCurrentFramed(); $('downloads').close(); return; }
  if (k === 'mimepet') downloadBlob(new Blob([JSON.stringify(exportSpec)], { type: 'application/json' }), base + '的桌宠.mimepet');
  if (k === 'html') downloadBlob(new Blob([portableFile(exportSpec, studioFilter)], { type: 'text/html;charset=utf-8' }), base + '的桌宠.html');
  if (k === 'parts') downloadBlob(dataURLToPngBlob(exportSpec.sheet), base + '_四格部件.png');
  if (k === 'png') {
   if (subjectCanvas) {
    const out = buildStickerCanvas(subjectCanvas);
    out.toBlob(blob => blob && downloadBlob(blob, base + '_透明肖像.png'), 'image/png');
   }
  }
  $('downloads').close();
  flash('已开始下载，请查看浏览器下载列表。');
 };
});
many('dialog .close').forEach(b => { b.onclick = () => b.closest('dialog').close(); });

// =========================================================================
// STAGE: DESKTOP COMPANION + MI&ME HOUSE (Unified MiRig Smooth Animation!)
// =========================================================================
const stageApp = $('stageApp'), overlay = $('overlay');
function popup(html, cls = '') {
 overlay.innerHTML = '<div class="dim" data-a="backdrop"><section class="modal ' + cls + '" role="dialog" aria-modal="true">' + html + '</section></div>';
 overlay.querySelector('button')?.focus({ preventScroll: true });
}
const modalHead = title => '<div class="between"><h3>' + title + '</h3>' + ib('dismiss', 'X', '关闭') + '</div>';
const zoomName = () => nameOf(worldPet.name).slice(0, 8);

function mountStagePet(hostSelector, initialAction) {
 const host = stageApp.querySelector(hostSelector);
 if (!host) { deskLife?.start(false); stagePlayer?.pause(true); stageHostType = ''; return; }
 const player = ensureStagePlayer();
 player.setFilter({ style: cfg.filterStyle || 'original', amount: cfg.filterAmount ?? 85 });
 host.appendChild(stageCanvas);
 player.pause(document.hidden || (currentView !== 'desktop' && currentView !== 'house'));
 const target=currentView;
 player.set(worldPet.sheet, stageHostType === currentView).then(ready => {
  if(!ready || currentView!==target)return;
  deskLife.start(currentView==='desktop' && !exitMode && player.special());
  if (stageHostType !== currentView) {
   stageHostType = currentView;
   player.perform(initialAction || 'sit');
  }
 }).catch(() => {});
}

// Desktop Geometry
function petBox() {
 const s = Math.round(176 * (cfg.scale || 100) / 100);
 const x = deskPos ? deskPos.x - s / 2 : 1246 - s - (cfg.hideHome ? 0 : 88);
 const y = deskPos ? deskPos.y - s : 698 - s;
 return {
  x: Math.max(8, Math.min(1272 - s - (cfg.hideHome ? 0 : 88), x)),
  y: Math.max(8, Math.min(712 - s, y)),
  w: s, h: s
 };
}

function renderDesktop() {
 const topNav = '<div class="stage-top-nav">' +
  B('goCover', '返回封面', '', 'ArrowLeft') +
  B('goStudio', '宠物肖像画室', '', 'Palette') +
  B('goHouse', '咪咪之家', '', 'House') +
  '</div>' +
  '<div class="desk-hint">轻点摸头 · 拖动换位置 · 右键打开菜单</div>';
 if (exitMode) {
  return '<div class="desktop" style="background-image:url(' + art.meadow + ')">' + topNav +
   '<div class="end">' + svg('Moon', 36) + '<h3>桌宠已退出</h3>' + B('resume', '重新唤回 ' + esc(zoomName()), 'primary', 'RotateCcw') + '</div></div>';
 }
 const { x, y, w, h } = petBox();
 const cottage = cfg.hideHome ? '' : B('goHouse', '<img alt="咪咪之家" draggable="false" src="' + art.cottage + '">', 'tinyhome', '', 'style="left:' + (x + w + 4) + 'px;top:' + (y + h - 82) + 'px" title="点击进入咪咪之家"');
 const buddy = '<div role="button" tabindex="0" aria-label="与' + esc(zoomName()) + '互动，右键打开菜单" class="buddy" id="buddy" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;opacity:' + (cfg.op / 100) + '"></div>';
 return '<div class="desktop" style="background-image:url(' + art.meadow + ')">' + topNav + cottage + buddy + renderDeskFlyout() + '</div>';
}

function renderDeskFlyout() {
 if (!deskPanel) return '';
 const { x, y, w, h } = petBox();
 const isMenu = deskPanel === 'menu';
 const pw = isMenu ? (showMoves?362:258) : 348;
 const ph = isMenu ? (showMoves ? (MiRig.isQingwa(worldPet.sheet)?426:344) : 360) : 340;
 const lx = x - pw - 14;
 const left = Math.max(12, Math.min(1268 - pw, lx < 12 ? x + w + (cfg.hideHome ? 14 : 96) : lx));
 const top = Math.max(66, Math.min(706 - ph, y + h - ph));
 const head = '<div class="pophead"><div class="row tight">' +
  (showMoves && isMenu ? ib('toggleMoves', 'ChevronLeft', '返回菜单') : svg('PawPrint', 19)) +
  '<h3>' + (showMoves && isMenu ? '连贯互动动作' : esc(zoomName())) + '</h3>' +
  (!isMenu ? '<span class="mode-tag">模拟对话</span>' : '') +
  '</div>' + ib('closePanel', 'X', '关闭') + '</div>';

 if (isMenu) {
  const main = [

   ['toggleMoves', '互动动作', 'PawPrint', ''],
   ['openChat', '和它聊天', 'MessageCircle', ''],

   ['openProfile', '猫咪档案', 'BookHeart', 'separate'],
   ['toggleHome', cfg.hideHome ? '显示小屋' : '隐藏小屋', cfg.hideHome ? 'Eye' : 'EyeOff', ''],
   ['resetPos', '回到右下角', 'Move', ''],
   ['openSettings', '个性化设置', 'SlidersHorizontal', ''],
   ['exitDesk', '退出 MiMepet咪咪之家', 'LogOut', 'separate']
  ];
  const acts = [
   ['deskAct-pet', '摸摸头', 'HandHeart', ''],
   ['deskAct-wave', '招手打招呼', 'Hand', ''],
   ['deskAct-tilt', '好奇歪头', 'Cat', ''],
   ['deskAct-stretch', '伸懒腰', 'Sun', ''],
   ['deskAct-jump', '跳一跳', 'Feather', ''],
   ...(MiRig.isQingwa(worldPet.sheet)?[
    ['deskAct-lick','舔爪子','Heart',''],['deskAct-walk','走一走','PawPrint',''],
    ['deskAct-knead','踩奶','HandHeart',''],['deskAct-roll','翻肚皮','Cat',''],
    ['deskAct-ears','飞机耳','Cat',''],['deskAct-hiss','棘背龙哈气','Cat',''],
    ['deskAct-type','同步敲键','Keyboard',''],['deskAct-gaze','追视鼠标','Eye',''],
    ['deskAct-top','趴在窗上','Monitor',''],['deskAct-hang','扒住窗沿','Monitor','']]:[]),
   ['deskAct-nap', '蜷睡', 'Moon', ''],
   ['deskAct-sit', '坐好', 'PawPrint', '']
  ];
  const rows = (showMoves ? acts : main).map(([k, t, i, c]) =>
   B(k, t + (k === 'toggleMoves' ? svg('ChevronRight', 17) : ''), c, i)
  ).join('');
  return '<aside class="menu float-panel' + (showMoves ? ' allMoves' : '') + '" style="left:' + left + 'px;top:' + top + 'px">' + head + '<div class="menugroup">' + rows + '</div></aside>';
 }
 const msgs = chat.length ? chat : [[false, '我把' + toys[cfg.toy] + '带来啦，要陪我玩一会儿吗？']];
 return '<aside class="chat float-panel" style="left:' + left + 'px;top:' + top + 'px">' + head +
  '<div class="history" id="history">' + msgs.map(([me, s]) => '<div class="msg ' + (me ? 'me' : '') + '">' + esc(s) + '</div>').join('') + '</div>' +
  '<div class="shortcuts">' + B('talkPlay', '陪你玩') + B('talkBusy', '我在忙') + B('talkSnack', '想吃什么') + '</div>' +
  '<form class="prompt" id="talkForm">' + ib('voiceSim', 'Mic', '模拟语音回复') +
  '<input id="replyInput" placeholder="和它说点什么…" autocomplete="off" maxlength="120" value="' + esc(deskText) + '">' +
  ib('sendChat', 'SendHorizontal', '发送') + '</form></aside>';
}

// === Mi&Me House Rendering ===
const pinLimit = () => homeState.theme === 'butter' ? 18 : homeState.theme === 'classic' ? 3 : 5;

// Coordinates in the original 1586 × 992 drawing. Leave the ribbon, lamp and lace visible.
const largeWall = [
 [581,183,144,120,-1],
 [397,89,81,90,-6], [493,90,97,76,5], [608,78,78,92,-4],
 [703,93,105,74,3], [829,86,88,88,-5], [938,82,84,96,5],
 [371,202,97,74,3], [484,190,79,95,5], [742,194,101,90,-3],
 [857,193,72,95,2], [942,204,80,76,-5],
 [382,305,85,86,-4], [480,308,75,91,3], [567,321,99,77,4],
 [681,315,77,85,-2], [773,310,99,84,-5], [888,302,82,86,3]
];
function feltLayout(n) {
 if (n >= 15) return largeWall.slice(0,n);
 // Make a small set of photos larger instead of filling the wall with empty slots.
 const rows = n < 4 ? 1 : n < 11 ? 2 : 3;
 const rects = [], cols = Math.ceil(n/rows);
 const gap = 320 / rows, wide = Math.min(205, 594 / cols);
 const rotations = [-4,3,-2,5,-3,2];
 for (let r=0; r<rows; r++) {
  const count = Math.floor(n/rows) + Number(r < n % rows);
  for (let j=0; j<count; j++) {
   const w = Math.min(184, wide*.88), h = Math.min(205, gap*.84, w*1.19);
   const cx = 696 + (j-(count-1)/2)*wide;
   rects.push([cx-w/2, 238+(r-(rows-1)/2)*gap-h/2+(j%2?3:-3), w,h,rotations[(r*cols+j)%6]]);
  }
 }
 if (n >= 3) rects.unshift(...rects.splice(Math.floor((cols-1)/2),1));
 return rects;
}

function feltBoard(photos) {
 const layout = feltLayout(photos.length);
 const cards = photos.map((story,i) => {
  const [x,y,w,h,r] = layout[i], title = esc(story.title);
  const style = 'left:' + x/15.86 + '%;top:' + y/9.92 + '%;width:' + w/15.86 + '%;height:' + h/9.92 + '%;--tilt:' + r + 'deg';
  return B('story-' + safeId(story.id), '<img draggable="false" src="' + esc(thumb(story)) + '" alt="">',
   'snapshot', '', 'style="' + style + '" title="' + title + '" aria-label="' + title + '"');
 }).join('');
 return '<div class="feltBoard" role="group" aria-label="毛毡照片墙">' +
  B(photos.length ? 'openWall' : 'newStory', photos.length ? '' : svg('ImagePlus',30) + '挂上第一张照片',
   'feltArea', '', 'aria-label="' + (photos.length ? '查看全部回忆' : '挂上第一张照片') + '"') + cards + '</div>';
}
function renderWallFrames() {
 const count = pinLimit();
 const photos = homeState.pins.slice(0, count).map(getStory).filter(picture);
 if (homeState.theme === 'butter') return feltBoard(photos);
 return '<div class="photoset">' + Array.from({ length: count }, (_, i) => {
  const x = photos[i], alt = x ? esc(x.title) : '挂一张照片';
  return B(x ? 'story-' + safeId(x.id) : 'newStory', x ? '<img draggable="false" alt="' + alt + '" src="' + esc(thumb(x)) + '">' : svg('ImagePlus', 22), 'frame f' + i + (x ? '' : ' blank'), '', 'title="' + alt + '" aria-label="' + alt + '"');
 }).join('') + '</div>';
}

// Render each sprite at 2x so fine ribbon and flower details stay smooth on HiDPI displays.
const gardenPresents = new Image();
gardenPresents.src = art.parcels;
function drawParcels() {
 const regions = [[0,620], [620,690], [1310,862]];
 if (!gardenPresents.naturalWidth) return;
 stageApp.querySelectorAll('canvas.parcel').forEach((canvas,i) => {
  const [left, width] = regions[i];
  canvas.width = canvas.parentElement.offsetWidth * 2;
  canvas.height = canvas.parentElement.offsetHeight * 2;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(gardenPresents,left,0,width,724,0,0,canvas.width,canvas.height);
 });
}
gardenPresents.onload = drawParcels;

function renderHouse() {
 const t = homeState.theme;
 const bg = garden ? (['butter','classic','blossom'].includes(t) ? 'spring' : 'garden') : t;
 const sleeping = housePose === 'nap';
 const toolbar = [
  ['housePet', '摸摸头', 'HandHeart'],
  ['houseToy', '陪她玩', 'Feather'],
  ['houseNap', sleeping ? '叫醒她' : '睡觉', 'Moon'],
  ['openWall', '照片墙', 'Images'],
  ['openGift', '拆礼物', 'Gift'],
  ['toggleGarden', garden ? '回客厅' : '后花园', garden ? 'House' : 'Flower2']
 ];
 const roomBar = '<div class="houseActions">' + toolbar.map(([k, label, icon]) => B(k, label, '', icon)).join('') + '</div>';
 const pending = homeState.gifts.filter(g => !g.done).length;
 const corner = '<div class="topRight">' +
  B('openGiftList', '下班清单' + (pending ? ' · ' + pending : ''), 'pill', 'ListChecks') +
  B('openThemes', '小屋主题', 'pill', 'Palette') +
  (!nativeMode ? (t === 'butter' ? ib('goStudio','Sparkles','换猫') : B('goStudio', '换猫', 'pill', 'Sparkles')) : '') +
  (!nativeMode ? ib('openSettings', 'Settings', '设置') : '') +
  '</div>';
 const giftRow = '<div class="giftRow">' + gifts.map((_, i) => {
  const parcel = t === 'butter' ? '<canvas class="parcel" aria-hidden="true"></canvas>' : '<img draggable="false" alt="" src="' + art['gift' + i] + '">';
  return B('gift-' + i, parcel, 'present g' + i, '', 'title="拆开礼物" aria-label="打开第 ' + (i + 1) + ' 份礼物"');
 }).join('') + '</div>';
 const gate = B('toggleGarden', '<span>' + svg(garden ? 'House' : 'Flower2', 17) + (garden ? '回客厅' : '后花园') + '</span>', 'gate ' + (garden ? 'outside' : ''), '', 'aria-label="' + (garden ? '回客厅' : '去后花园') + '"');
 const tree = t === 'classic' || t === 'butter' ? '' : B('openGift', '', 'tree', '', 'aria-label="让猫咪拆一份礼物" title="让猫咪拆一份礼物"');
 const backBtn = B('backToDesktop', '回到桌面', 'pill goback', 'ChevronLeft');

 return '<div class="room ' + t + (garden ? ' outsideRoom' : '') + '" style="background-image:url(' + art[bg] + ')">' +
  backBtn + corner + gate + (!garden ? renderWallFrames() + tree + giftRow : '') +
  '<div class="housepet"><div class="petHot" id="housePetSlot" tabindex="0" role="button" aria-label="抚摸' + esc(zoomName()) + '" data-a="housePet"></div>' +
  (houseMsg ? '<div class="bubble">' + esc(houseMsg) + '</div>' : '') + '</div>' +
  roomBar + '</div>';
}

function drawStage() {
 fitStage();
 if (currentView === 'desktop') {
  stageApp.innerHTML = renderDesktop();
  mountStagePet('#buddy', 'sit');
  const log = $('history'); if (log) log.scrollTop = log.scrollHeight;
 } else if (currentView === 'house') {
  stageApp.innerHTML = renderHouse();
  if (!garden && homeState.theme === 'butter') drawParcels();
  mountStagePet('#housePetSlot', housePose);
 }
}

// === Photo Wall, Story Editor, Themes, Gifts, Profile & Settings Modals ===
const timeline = () => homeState.entries.slice().sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
let selectedStoryId = '', reverseOrder = false, draftStory = null, readingStoryPic = false, prize = null;

function openThemePicker() {
 popup(modalHead('选一间喜欢的小屋') + '<div class="swatches">' +
  Object.entries(themes).map(([k, [name, colors]]) =>
   B('setTheme-' + k, '<img alt="" src="' + art[k] + '"><span>' + name + (homeState.theme === k ? svg('CircleCheck', 18) : '') + '<small>' + colors + '</small></span>', homeState.theme === k ? 'active' : '')
  ).join('') + '</div>', 'themes');
}

function openWall(id) {
 const sorted = timeline();
 const list = reverseOrder ? [...sorted.filter(x => x.date).reverse(), ...sorted.filter(x => !x.date)] : sorted;
 const x = getStory(id) || list[0];
 selectedStoryId = x?.id || '';
 const idx = sorted.indexOf(x), src = picture(x);
 const maxPins = pinLimit();
 const hanging = x && homeState.pins.slice(0, maxPins).includes(x.id);
 const head = '<div class="between"><div class="row tight"><h3>我们的照片墙</h3><small>' + list.length + ' 段回忆 · 墙上 ' + Math.min(maxPins, homeState.pins.length) + ' / ' + maxPins + '</small></div><div class="row tight">' + B('newStory', '写下新故事', 'minor', 'Plus') + ib('dismiss', 'X', '关闭') + '</div></div>';
 const nav = '<div class="chronicle"><div class="between"><b>成长时间线</b>' + B('flipOrder', reverseOrder ? '从新到旧' : '从早到晚', 'plain', 'ArrowDownUp') + '</div><div class="moments">' +
  list.map(o => B('story-' + safeId(o.id), (picture(o) ? '<img alt="" src="' + esc(thumb(o)) + '">' : svg('NotebookPen', 26)) + '<span><small>' + esc(o.date?.replaceAll('-', '.') || '日期待补') + '　' + esc(o.kind) + '</small><b>' + esc(o.title) + '</b></span>', o.id === selectedStoryId ? 'current' : '')).join('') + '</div></div>';
 const card = x ? '<article class="memory"><div class="memoryPhoto">' + (src ? '<img alt="' + esc(x.title) + '" src="' + esc(src) + '">' : svg('BookHeart', 62)) + '</div>' +
  '<div class="storyText"><div class="storyDate">' + esc(x.date?.replaceAll('-', ' . ') || '日期待补') + '　·　' + esc(x.kind) + '</div><h2>' + esc(x.title) + '</h2><p>' + esc(x.body || '还没写下这一天的故事。') + '</p>' +
  '<div class="row tight">' + B('editStory', '编辑', 'minor', 'PencilLine') + (src ? B('pinStory', hanging ? '从墙上取下' : '挂到墙上', 'minor', 'Pin') : '') + '</div></div>' +
  '<div class="turn">' + B('prevStory', '上一篇', 'plain', 'ChevronLeft', idx > 0 ? '' : 'disabled') + '<small>' + String(idx + 1).padStart(2, '0') + ' / ' + sorted.length + '</small>' + B('nextStory', '下一篇' + svg('ChevronRight', 18), 'plain', '', idx < sorted.length - 1 ? '' : 'disabled') + '</div></article>'
  : '<div class="emptyAlbum">' + B('newStory', '记录你们的第一次相遇', 'minor', 'BookHeart') + '</div>';
 popup(head + '<div class="albumGrid">' + nav + card + '</div>', 'album');
 const cur = overlay.querySelector('.moments .current');
 if (cur) cur.parentNode.scrollTop = Math.max(0, cur.offsetTop - 150);
}

function openStoryEditor(x) {
 draftStory = x ? { ...x } : { title: '', date: localDate(), kind: '难忘瞬间', body: '', id: 'm' + Date.now() };
 const kindOpts = kinds.map(k => '<option ' + (k === draftStory.kind ? 'selected' : '') + '>' + k + '</option>').join('');
 const maxPins = pinLimit();
 const form = '<div class="editMemory"><div><button type="button" data-a="pickStoryPic" id="storyPhoto"></button><div class="between" style="margin-top:8px">' + B('pickStoryPic', '选择照片', 'plain', 'ImagePlus') + B('dropStoryPic', '取下', 'plain', 'X') + '</div></div>' +
  '<div class="fields"><div class="row"><label>日期<input type="date" id="sDate" max="9999-12-31" value="' + esc(draftStory.date) + '"></label><label>故事分类<select id="sKind">' + kindOpts + '</select></label></div>' +
  '<label>标题<input id="sTitle" maxlength="50" placeholder="给这一天起个名字" value="' + esc(draftStory.title) + '"></label>' +
  '<label>那天的故事<textarea id="sBody" maxlength="2500" placeholder="' + esc(questions[Math.max(0, kinds.indexOf(draftStory.kind))]) + '">' + esc(draftStory.body) + '</textarea></label>' +
  '<label class="row pinLabel"><input type="checkbox" id="sPin" ' + (!x || homeState.pins.slice(0, maxPins).includes(x.id) ? 'checked' : '') + '>把这张照片挂在客厅墙上</label></div></div>';
 popup(modalHead(x ? '编辑这段回忆' : '写下新故事') + form + '<div class="between" style="margin-top:14px"><div>' + (x ? B('askDeleteStory', '删除这条', 'plain', 'Trash2') : '<small>日期和照片都可以以后再补。</small>') + '</div><div class="row tight">' + B('cancelStory', '取消', 'minor') + B('saveStory', '保存故事', 'primary', 'Check') + '</div></div>', 'editor');
 refreshStoryDraftPic();
}
function refreshStoryDraftPic() {
 if (!$('storyPhoto') || !draftStory) return;
 const src = picture(draftStory);
 $('storyPhoto').innerHTML = src ? '<img alt="故事配图" src="' + esc(src) + '">' : svg('ImagePlus', 38) + '<span>添加一张照片</span>';
 $('sPin').disabled = !src;
 const drop = overlay.querySelector('[data-a="dropStoryPic"]'); if (drop) drop.disabled = !src;
}
async function handleStoryPic(file) {
 if (!file || !draftStory) return;
 if (file.size > 24 * 1024 * 1024) return flash('请选择 24 MB 以内的照片。');
 const target = draftStory, im = new Image(), url = URL.createObjectURL(file);
 readingStoryPic = true;
 try {
  im.src = url; await im.decode();
  const c = document.createElement('canvas'), r = Math.min(1, 1050 / Math.max(im.naturalWidth, im.naturalHeight));
  c.width = Math.max(1, Math.round(im.naturalWidth * r)); c.height = Math.max(1, Math.round(im.naturalHeight * r));
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(im, 0, 0, c.width, c.height);
  target.pic = c.toDataURL('image/jpeg', 0.84);
  if (target === draftStory) refreshStoryDraftPic();
 } catch { flash('无法读取照片，请使用 JPG 或 PNG 格式。'); }
 finally { readingStoryPic = false; URL.revokeObjectURL(url); }
}
$('storyPicInput').onchange = e => { handleStoryPic(e.target.files[0]); e.target.value = ''; };

function setPin(id, yes) {
 const pins = homeState.pins, maxPins = pinLimit();
 if (yes && (pins.indexOf(id) < 0 || pins.indexOf(id) >= maxPins)) {
  if (pins.includes(id)) pins.splice(pins.indexOf(id), 1);
  pins.unshift(id);
 }
 if (!yes && pins.includes(id)) pins.splice(pins.indexOf(id), 1);
}

function commitStory() {
 if (readingStoryPic) return flash('照片正在处理，请稍等。');
 const x = draftStory;
 x.body = $('sBody').value.trim();
 x.title = $('sTitle').value.trim() || x.body.slice(0, 18) || (picture(x) ? $('sKind').value : '');
 if (!x.title) { $('sTitle').focus(); return flash('写个标题或一句故事吧。'); }
 x.kind = $('sKind').value;
 x.date = $('sDate').value;
 if ($('sDate').validity.badInput) return flash('请填写完整日期，或将日期留空。');
 const old = getStory(x.id);
 const bytes = homeState.entries.reduce((a, b) => a + (b === old ? 0 : b.pic?.length || 0), 0) + (x.pic?.length || 0);
 if (nativeMode && bytes > 30 * 1024 * 1024) return flash('小屋照片空间已满，请先取下一张自选照片。');
 if (old) Object.assign(old, x); else homeState.entries.push(x);
 setPin(x.id, $('sPin').checked && !!picture(x));
 draftStory = null;
 saveHome(); drawStage(); openWall(x.id);
}

// Christmas Gifts & Off-Work Errand List + ICS Export
function giftText(item) {
 const n = item.name;
 return item.index === 0 ? '下班回家，记得给' + n + '带一罐猫罐头。'
  : item.index === 1 ? '下班回家，拿羽毛逗猫棒陪' + n + '玩一会儿。'
  : '下班回家，把毛线小老鼠送给' + n + '。';
}
function openGiftBox(i) {
 if (unwrapping) return;
 if (garden) { garden = false; drawStage(); }
 clearTimeout(tipId); houseMsg = ''; housePose = 'sit';
 const room = stageApp.querySelector('.room'), chosen = room?.querySelector('.g' + i);
 if (!room || !chosen) return;
 unwrapping = true;
 room.classList.add('opening');
 chosen.classList.add('picked');
 const petBoxEl = room.querySelector('.housepet');
 room.querySelector('.bubble')?.remove();
 const distance = chosen.offsetLeft + chosen.parentElement.offsetLeft + chosen.offsetWidth / 2 - petBoxEl.offsetLeft;
 const dx = distance - Math.sign(distance) * (homeState.theme === 'butter' ? 105 : 72);
 petBoxEl.style.setProperty('--dx', dx + 'px');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
 stagePlayer?.perform('jump');
 setTimeout(() => {
  if (!room.isConnected) { unwrapping = false; return; }
  chosen.classList.add('popped'); bell(); stagePlayer?.perform('wave');
  setTimeout(() => {
   unwrapping = false;
   if (!room.isConnected) return;
   const day = new Date(); day.setHours(18, 30, 0, 0);
   if (day.getTime() <= Date.now()) day.setDate(day.getDate() + 1);
   prize = { id: 'p' + Date.now(), index: i, name: zoomName(), date: localDate(day), time: '18:30', done: false };
   openGiftCard(prize, true);
   room.classList.remove('opening'); chosen.classList.remove('picked', 'popped');
  }, reduced ? 0 : 560);
 }, reduced ? 0 : 840);
}
function openGiftCard(item, isNew) {
 prize = { ...item };
 popup(modalHead(isNew ? esc(item.name) + '拆到了一份礼物' : '下班清单里的礼物') +
  '<div class="reveal"><img class="reward" src="' + art['gift' + (item.index + 3)] + '" alt=""><h2>' + gifts[item.index] + '</h2><p>' + esc(giftText(item)) + '</p></div>' +
  '<div class="when"><label>带回家的日期<input id="day" type="date" value="' + esc(item.date) + '"></label><label>提醒时间<input id="hour" type="time" value="' + esc(item.time) + '"></label></div>' +
  '<div class="buttons">' + B('exportICS', '导出日历提醒', 'minor', 'CalendarPlus') + B('saveGift', isNew ? '记入下班清单' : '保存修改', 'primary', 'Check') + '</div>' +
  '<small class="explain">清单仅在小屋内显示。需要系统通知时，导出并打开 .ics 文件导入日历即可。</small>', 'rewardCard');
}
function readGiftTime() {
 const date = $('day').value, time = $('hour').value;
 if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !time) { flash('请选择完整的日期和时间。'); return false; }
 const d = new Date(date + 'T' + time);
 if (!Number.isFinite(d.getTime()) || d.getTime() <= Date.now()) { flash('请选择一个未来的时间。'); return false; }
 Object.assign(prize, { date, time });
 return true;
}
function buildICS(g) {
 const clean = s => s.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/[;,]/g, m => '\\' + m);
 const utc = d => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
 const start = new Date(g.date + 'T' + g.time), summary = clean(giftText(g));
 return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MiMe//Gifts v5//ZH', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
  'UID:' + safeId(g.id) + '@mime.local', 'DTSTAMP:' + utc(new Date()), 'DTSTART:' + utc(start),
  'DTEND:' + utc(new Date(start.getTime() + 600000)), 'SUMMARY:' + summary, 'BEGIN:VALARM',
  'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:' + summary, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
function openGiftListModal() {
 const list = homeState.gifts.slice().sort((a, b) => Number(a.done) - Number(b.done) || (a.date + a.time).localeCompare(b.date + b.time));
 const rows = list.map(g => '<div class="errand ' + (g.done ? 'brought' : '') + '">' +
  ib('doneGift-' + safeId(g.id), g.done ? 'CircleCheck' : 'Circle', g.done ? '撤销完成' : '标记已送达') +
  B('editGift-' + safeId(g.id), '<img src="' + art['gift' + (g.index + 3)] + '" alt=""><span>' + esc(giftText(g)) + '<small>' + esc(g.date + '　' + g.time) + (g.done ? '　已送达' : '') + '</small></span>') +
  ib('dropGift-' + safeId(g.id), 'X', '移出清单') + '</div>').join('');
 popup(modalHead('下班清单') + '<div class="errands">' + (rows || '<p>清单还是空的。你可以点客厅里的礼物盒，也可以让她挑一份。</p>') + '</div>' +
  '<div class="buttons">' + B('dismiss', '回到小屋', 'minor') + B('openGift', '让她挑一份', 'primary', 'Gift') + '</div>', 'errandList');
}

// Profile & Settings Modals (Desktop/House)
let profTemp = null;
function openProfileModal() {
 profTemp = { ...cfg, times: [...cfg.times] };
 renderProfileModal();
}
function renderProfileModal() {
 const chips = (field, arr, sel) => '<div class="chips">' + arr.map((t, i) => B('profPick-' + field + '-' + i, t, 'chip ' + (i === sel ? 'selected' : ''))).join('') + '</div>';
 const meals = '<div class="row tight"><select id="pMeals" style="width:92px">' + [1, 2, 3].map(x => '<option value="' + x + '" ' + (x === profTemp.meals ? 'selected' : '') + '>' + x + ' 顿</option>').join('') + '</select>' +
  profTemp.times.slice(0, profTemp.meals).map((v, i) => '<input class="tim" id="pTime-' + i + '" type="time" value="' + esc(v) + '">').join('') + '</div>';
 popup(modalHead('猫咪小档案') + '<p>性格会影响抚摸和聊天回复，爱吃的零食和饭点也会在对话里提到。</p>' +
  '<div class="formline"><div class="flabel">名字</div><input id="pName" maxlength="16" value="' + esc(profTemp.name) + '"></div>' +
  '<div class="formline"><div class="flabel">小脾气</div>' + chips('mood', moods, profTemp.mood) + '</div>' +
  '<div class="formline"><div class="flabel">最爱玩具</div>' + chips('toy', toys, profTemp.toy) + '</div>' +
  '<div class="formline"><div class="flabel">爱吃零食</div><input id="pSnack" maxlength="16" value="' + esc(profTemp.snack) + '"></div>' +
  '<div class="formline"><div class="flabel">每日饭点</div>' + meals + '</div>' +
  '<div class="buttons">' + B('dismiss', '取消', 'minor') + B('saveProfile', '保存档案', 'primary', 'Check') + '</div>', 'settings');
}

function openSettingsModal() {
 const toggle = k => B('setTog-' + k, '<i></i>', 'toggle ' + (cfg[k] ? 'checked' : ''), '', 'role="switch" aria-checked="' + cfg[k] + '"');
 const row = (ic, title, sub, ctl) => '<div class="setrow"><div><b>' + svg(ic, 19) + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' + ctl + '</div>';
 const rng = (k, min, max) => '<div class="row tight"><input type="range" id="setRng-' + k + '" min="' + min + '" max="' + max + '" value="' + cfg[k] + '" style="width:160px;accent-color:var(--green)"><output style="width:46px;text-align:right;font-weight:700">' + cfg[k] + '%</output></div>';
 popup(modalHead('个性化设置') +
  row('EyeOff', '隐藏桌面小屋', '隐藏后可以从页面上方的「咪咪之家」进屋。', toggle('hideHome')) +
  row('Moon', '勿扰模式', '关闭声音和互动提示，保持安静陪伴。', toggle('quiet')) +
  row('Volume2','哈气音效','只在点醒熟睡的青蛙时播放。',toggle('hiss')) +
  row('Volume2', '互动音效', '轻触摸头或拆礼物时播放柔和提示音。', toggle('sound')) +
  row('ZoomIn', '桌面猫咪大小', '', rng('scale', 70, 135)) +
  row('Eye', '桌面不透明度', '', rng('op', 40, 100)) +
  '<div class="between" style="margin-top:18px">' + B('resetSettings', '恢复默认', 'plain', 'RotateCcw') + '<div class="row tight">' + B('openProfile', '猫咪档案', 'minor', 'BookHeart') + B('dismiss', '完成', 'primary', 'Check') + '</div></div>', 'settings');
}

function sendChatMsg(s) {
 s = String(s || '').trim();
 if (!s) { $('replyInput')?.focus(); return; }
 if (!chat.length) chat = [[false, '我把' + toys[cfg.toy] + '带来啦，要陪我玩一会儿吗？']];
 if (/忙|等一下|开会|论文|工作|别吵/.test(s)) snoozeUntil = Date.now() + 30 * 60000;
 const answer = /忙|等一下|开会|论文|工作|别吵/.test(s) ? '好，我就在旁边乖乖趴着，接下来不打扰你啦。'
  : /吃|零食|饿/.test(s) && !/几点|饭点/.test(s) ? '当然是' + (cfg.snack || '小鱼干') + '！我已经坐好啦。'
  : /累|烦|难过/.test(s) ? '把手伸过来蹭一蹭，先休息一会儿吧。'
  : /几点|饭点/.test(s) ? '今天的饭点是 ' + cfg.times.slice(0, cfg.meals).join('、') + '。'
  : /玩|球|逗猫/.test(s) ? '好呀！我去拿' + toys[cfg.toy] + '，一起去后花园玩吧。'
  : '喵，我听见啦。' + ['让我靠你更近一点。', '歪头听你慢慢说。', '嗯哼，我在听着呢。', '小心，我要扑过来啦！'][cfg.mood];
 chat.push([true, s], [false, answer]);
 chat = chat.slice(-14);
 deskText = '';
 bell();
 drawStage();
 $('replyInput')?.focus();
}

// === Stage Action Dispatcher ===
function handleStageAction(a) {
 if (!a) return;
 if (unwrapping && a !== 'backToDesktop') return;
 if (a.startsWith('deskAct-')) {
  const act = a.slice(8);
  deskPanel = ''; showMoves = false;
  drawStage();
  deskLife?.act(act==='walk'&&petBox().x<petBox().w?'walkRight':act);
  bell();
  return;
 }
 if (a.startsWith('setTheme-')) {
  const k = a.slice(9);
  if (Object.hasOwn(themes, k)) { homeState.theme = k; garden = false; saveHome(); overlay.innerHTML = ''; drawStage(); }
  return;
 }
 if (a.startsWith('story-')) { openWall(a.slice(6)); return; }
 if (a.startsWith('gift-')) { overlay.innerHTML = ''; openGiftBox(+a.slice(5)); return; }
 if (a.startsWith('editGift-')) { const g = homeState.gifts.find(x => x.id === a.slice(9)); if (g) openGiftCard(g, false); return; }
 if (a.startsWith('doneGift-')) {
  const g = homeState.gifts.find(x => x.id === a.slice(9));
  if (g) { g.done = !g.done; saveHome(); drawStage(); openGiftListModal(); if (g.done) stagePlayer?.perform('wave'); }
  return;
 }
 if (a.startsWith('dropGift-')) {
  homeState.gifts = homeState.gifts.filter(x => x.id !== a.slice(9));
  saveHome(); drawStage(); openGiftListModal();
  return;
 }
 if (a.startsWith('setTog-')) {
  const k = a.slice(7); cfg[k] = !cfg[k]; saveCfg();
  if (k === 'sound') bell();
  drawStage(); openSettingsModal();
  return;
 }
 if (a.startsWith('profPick-')) {
  const [, f, j] = a.split('-');
  if (profTemp) { profTemp[f] = +j; renderProfileModal(); }
  return;
 }

 switch (a) {
  case 'backdrop':
  case 'dismiss': overlay.innerHTML = ''; break;
  case 'goCover': switchView('cover'); break;
  case 'goStudio': switchView('studio'); break;
  case 'goHouse': switchView('house'); break;
  case 'backToDesktop':
   if (nativeMode) { bridge.postMessage('desktop'); return; }
   switchView('desktop');
   break;
  case 'toggleMoves': showMoves = !showMoves; drawStage(); break;
  case 'closePanel': deskPanel = ''; showMoves = false; drawStage(); break;
  case 'openChat': deskPanel = deskPanel === 'chat' ? '' : 'chat'; showMoves = false; drawStage(); break;
  case 'toggleHome': cfg.hideHome = !cfg.hideHome; saveCfg(); deskPanel = ''; drawStage(); break;
  case 'resetPos': deskPos = null; deskPanel = ''; drawStage(); stagePlayer?.perform('sit'); break;
  case 'exitDesk': exitMode = true; deskPanel = ''; drawStage(); break;
  case 'resume': exitMode = false; deskPos = null; drawStage(); stagePlayer?.perform('wave'); break;
  case 'openProfile': deskPanel = ''; drawStage(); openProfileModal(); break;
  case 'openSettings': deskPanel = ''; drawStage(); openSettingsModal(); break;
  case 'resetSettings':
   Object.assign(cfg, { hideHome: false, quiet: false, sound: false, hiss: true, scale: 100, op: 100 });
   saveCfg(); drawStage(); openSettingsModal(); flash('已恢复默认设置。');
   break;
  case 'saveProfile':
   if (!profTemp) break;
   profTemp.name = nameOf($('pName').value);
   profTemp.snack = $('pSnack').value.trim() || '小鱼干';
   Object.assign(cfg, profTemp);
   worldPet.name = cfg.name;
   saveCfg();
   overlay.innerHTML = ''; drawStage(); flash('猫咪档案已保存。');
   break;
  case 'talkPlay': sendChatMsg('陪你玩！'); stagePlayer?.perform('jump'); break;
  case 'talkBusy': sendChatMsg('我在忙。'); stagePlayer?.perform('nap'); break;
  case 'talkSnack': sendChatMsg('想吃什么？'); stagePlayer?.perform('tilt'); break;
  case 'sendChat': sendChatMsg(deskText); break;
  case 'voiceSim':
   popup(modalHead('模拟语音回复') + '<p>本免费版不开启麦克风，点选一条示例文字预览发送效果：</p><div class="options">' +
    B('vSim1', '我在忙，等一下再玩。', 'secondary') + B('vSim2', '我们去后花园玩吧！', 'secondary') + '</div>');
   break;
  case 'vSim1': case 'vSim2':
   overlay.innerHTML = '';
   deskText = a === 'vSim1' ? '我在忙，等一下再玩。' : '我们去后花园玩吧！';
   drawStage(); $('replyInput')?.focus();
   break;

  // House interactions
  case 'housePet': {
   clearTimeout(tipId); bell(); housePose = 'sit';
   houseMsg = ['咕噜咕噜，再摸一下嘛。', '喵！歪头蹭蹭你。', '轻轻贴一下你的手。', '抓到你的手啦！'][cfg.mood];
   drawStage(); stagePlayer?.perform('pet');
   tipId = setTimeout(() => { if (currentView === 'house') { houseMsg = ''; drawStage(); } }, 3600);
   break;
  }
  case 'houseToy': {
   clearTimeout(tipId); bell(); housePose = 'sit';
   houseMsg = '我抓到' + toys[cfg.toy] + '了！';
   drawStage(); stagePlayer?.perform(Math.random() > 0.5 ? 'jump' : 'wave');
   tipId = setTimeout(() => { if (currentView === 'house') { houseMsg = ''; drawStage(); } }, 3600);
   break;
  }
  case 'houseNap': {
   clearTimeout(tipId); bell();
   const next = housePose === 'nap' ? 'sit' : 'nap';
   housePose = next;
   houseMsg = next === 'nap' ? '嘘，靠在沙发边打个盹…' : '伸个懒腰醒来啦！';
   drawStage(); stagePlayer?.perform(next === 'nap' ? 'nap' : 'stretch');
   tipId = setTimeout(() => { if (currentView === 'house') { houseMsg = ''; drawStage(); } }, 3200);
   break;
  }
  case 'toggleGarden':
   garden = !garden; houseMsg = ''; housePose = 'sit'; drawStage();
   stagePlayer?.perform(garden ? 'jump' : 'wave');
   break;
  case 'openThemes': openThemePicker(); break;
  case 'openWall': openWall(); break;
  case 'flipOrder': reverseOrder = !reverseOrder; openWall(selectedStoryId); break;
  case 'prevStory': case 'nextStory': {
   const sorted = timeline(), cur = getStory(selectedStoryId);
   const nextItem = sorted[sorted.indexOf(cur) + (a === 'nextStory' ? 1 : -1)];
   if (nextItem) openWall(nextItem.id);
   break;
  }
  case 'newStory': openStoryEditor(); break;
  case 'editStory': openStoryEditor(getStory(selectedStoryId)); break;
  case 'cancelStory': draftStory = null; openWall(selectedStoryId); break;
  case 'pickStoryPic': $('storyPicInput').click(); break;
  case 'dropStoryPic': if (draftStory) { draftStory.pic = null; refreshStoryDraftPic(); } break;
  case 'saveStory': commitStory(); break;
  case 'pinStory': {
   const maxPins = pinLimit();
   const add = !homeState.pins.slice(0, maxPins).includes(selectedStoryId);
   setPin(selectedStoryId, add); saveHome(); drawStage(); openWall(selectedStoryId);
   flash(add ? '已挂到客厅照片墙。' : '已从客厅取下，回忆仍保留在时间线上。');
   break;
  }
  case 'askDeleteStory': {
   const st = getStory(selectedStoryId);
   popup(modalHead('删除这段回忆？') + '<p>将从时间线和客厅墙上移除「' + esc(st?.title) + '」。电脑里的原始照片不受影响。</p><div class="buttons">' + B('cancelStory', '取消', 'minor') + B('confirmDeleteStory', '确定删除', 'primary', 'Trash2') + '</div>');
   break;
  }
  case 'confirmDeleteStory':
   homeState.entries = homeState.entries.filter(x => x.id !== selectedStoryId);
   setPin(selectedStoryId, false); saveHome(); drawStage(); openWall();
   break;
  case 'openGift': overlay.innerHTML = ''; openGiftBox(Math.floor(Math.random() * 3)); break;
  case 'openGiftList': openGiftListModal(); break;
  case 'saveGift':
   if (readGiftTime()) {
    homeState.gifts = [prize, ...homeState.gifts.filter(x => x.id !== prize.id)];
    saveHome(); drawStage(); openGiftListModal();
   }
   break;
  case 'exportICS':
   if (readGiftTime()) {
    const ics = buildICS(prize);
    if (nativeMode) bridge.postMessage('calendar|' + ics);
    else {
     downloadBlob(new Blob([ics], { type: 'text/calendar;charset=utf-8' }), '咪咪之家-' + gifts[prize.index] + '-' + prize.date + '.ics');
     flash('已导出 .ics 文件，双击导入系统日历即可收到下班提醒。');
    }
   }
   break;
 }
}

// Stage event delegation (Click, Context Menu, Drag, Input, Keyboard)
document.addEventListener('click', e => {
 if (currentView !== 'desktop' && currentView !== 'house') return;
 if (deskPanel && e.target.classList.contains('desktop')) { handleStageAction('closePanel'); return; }
 const btn = e.target.closest('[data-a]');
 if (!btn || btn.disabled) return;
 if (btn.classList.contains('dim') && btn !== e.target) return;
 handleStageAction(btn.dataset.a);
});
document.addEventListener('contextmenu', e => {
 if (currentView !== 'desktop') return;
 if (e.target.closest('#buddy,.tinyhome')) {
  e.preventDefault();
  deskPanel = 'menu'; showMoves = false; drawStage();
 }
});
document.addEventListener('input', e => {
 const el = e.target, id = el.id;
 if (id === 'replyInput') deskText = el.value;
 if (id === 'pName' && profTemp) profTemp.name = el.value;
 if (id === 'pSnack' && profTemp) profTemp.snack = el.value;
 if (id.startsWith('pTime-') && profTemp) profTemp.times[+id.slice(6)] = el.value;
 if (id.startsWith('setRng-')) {
  const k = id.slice(7); cfg[k] = +el.value;
  el.nextElementSibling.textContent = el.value + '%';
  saveCfg(); drawStage();
 }
});
document.addEventListener('change', e => {
 if (e.target.id === 'sKind' && $('sBody')) $('sBody').placeholder = questions[e.target.selectedIndex] || '';
 if (e.target.id === 'pMeals' && profTemp) { profTemp.meals = +e.target.value; renderProfileModal(); }
});
document.addEventListener('submit', e => {
 if (e.target.id === 'talkForm') { e.preventDefault(); sendChatMsg(deskText); }
});

// Desktop Dragging + Mouse Tracking Gaze
let drag = null;
document.addEventListener('keydown',e=>{
 if(currentView==='desktop'&&!e.ctrlKey&&!e.metaKey&&!e.altKey && !e.target.closest('input,textarea,[contenteditable]'))deskLife?.tap();
});
document.addEventListener('pointerleave',()=>stagePlayer?.point(0,0));
document.addEventListener('pointerdown', e => {
 if (currentView !== 'desktop' || !e.target.closest('#buddy') || e.button !== 0 || e.ctrlKey) return;
 const b = $('buddy');
 drag = { el: b, x: e.clientX, y: e.clientY, init: petBox(), moved: false };
 b.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove', e => {
 if (currentView === 'desktop' || currentView === 'house') {
  const slot = currentView === 'desktop' ? $('buddy') : $('housePetSlot');
  if (slot && stagePlayer) {
   const r = slot.getBoundingClientRect();
   const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
   const a=Math.min(1,Math.max(0,(Math.max(r.width,r.height)/2+220-Math.hypot(x,y))/65));
   const f=a/Math.max(1,r.width/2,Math.abs(x),Math.abs(y));
   stagePlayer.point(x*f,y*f);
  }
 }
 if (!drag) return;
 const scale = $('stage').getBoundingClientRect().width / 1280;
 const dx = (e.clientX - drag.x) / scale, dy = (e.clientY - drag.y) / scale;
 if (Math.abs(dx) + Math.abs(dy) < 5 && !drag.moved) return;
 drag.moved = true;
 deskPos = { x: drag.init.x + dx + drag.init.w / 2, y: drag.init.y + dy + drag.init.h };
 const p = petBox();
 drag.el.style.left = p.x + 'px'; drag.el.style.top = p.y + 'px';
 const home = stageApp.querySelector('.tinyhome');
 if (home) { home.style.left = (p.x + p.w + 4) + 'px'; home.style.top = (p.y + p.h - 82) + 'px'; }
});
document.addEventListener('pointerup', () => {
 if (!drag) return;
 const moved = drag.moved; drag = null;
 if (moved) {
  const p = petBox(); deskPos = { x: p.x + p.w / 2, y: p.y + p.h };
  stagePlayer?.perform('sit');
 } else if (deskPanel) {
  handleStageAction('closePanel');
 } else {
  bell();
  deskLife?.act(stagePlayer?.currentAction()==='nap'&&!stagePlayer.special()?'stretch':'pet');
 }
});
document.addEventListener('pointercancel', () => { drag = null; });

document.addEventListener('keydown', e => {
 if (e.key === 'Escape') {
  if (overlay.innerHTML) overlay.innerHTML = '';
  else if (deskPanel) handleStageAction('closePanel');
  else if (currentView === 'house' && nativeMode) bridge.postMessage('desktop');
 }
});


// === Boot ===
loadDB();
const _sky = new Image();
_sky.onload = () => { skyImage = _sky; if (currentView === 'studio') renderPortrait(); };
_sky.src = art.sky;
coverPlayer.setFilter({ style: cfg.filterStyle, amount: cfg.filterAmount });
coverPlayer.set(worldPet.sheet).catch(() => {});
studioPlayer.setFilter(studioFilter);
refreshSubjectFromRig(studioPet.sheet).then(() => { studioPlayer.pause(currentView !== 'studio' || pState.viewMode !== 'motion'); }).catch(() => {});
const initialHash = location.hash.slice(1);
if (nativeMode) switchView('house');
else if (['cover', 'studio', 'desktop', 'house'].includes(initialHash)) switchView(initialHash);
else switchView(currentView);
