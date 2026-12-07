import { S } from './i18n.js';
import * as P from './patterns.js';
import { sceneSpace } from './scenes.js';
import { createMotion, measureRefresh } from './motion.js';

// ---------------------------------------------------------------------------
// Реестр тестов. Здесь только устройство тестов; тексты лежат в strings/<язык>.js.

const GROUP_IDS = ['fills', 'shadows', 'color', 'sharp', 'motion', 'images'];
const GROUPS = GROUP_IDS.map((id) => ({ id, title: S.groups[id][0], lead: S.groups[id][1] }));

const LIC = {
  'CC BY-SA 3.0': `https://creativecommons.org/licenses/by-sa/3.0/deed.${S.licDeed}`,
  'CC BY 3.0': `https://creativecommons.org/licenses/by/3.0/deed.${S.licDeed}`,
  GPLv3: 'https://www.gnu.org/licenses/gpl-3.0.html',
};

const CREDIT_0AD = { author: S.credits['0ad'], license: 'CC BY-SA 3.0', from: '7680×4320' };
const CREDIT_VELOREN = { author: S.credits.veloren, license: 'GPLv3', from: '7680×4320' };
const CREDIT_TOS = { author: S.credits.tos, license: 'CC BY 3.0', from: '3840×1600' };

const commons = (file) => `https://commons.wikimedia.org/wiki/File:${file}`;

// Скриншоты: две версии, уменьшенные из оригинала в целое (или 1,5) число раз.
const WIDE = { 1440: [2560, 1440], 1080: [1920, 1080] };
const CINE = { 1440: [2560, 1067], 1080: [1920, 800] };

const shot = (id, credit, file, sizes) => ({ id, group: 'images', img: { base: id, sizes }, credit: { ...credit, source: commons(file) } });
const fill = (id, color, key, kind, extra = {}) => ({ id, group: 'fills', color, kind, ...(key ? { key: `Key${key}`, keyLabel: key } : {}), ...extra });

const TESTS = [
  fill('black', '#000000', 'K', 'color'),
  fill('white', '#ffffff', 'W', 'color'),
  fill('red', '#ff0000', 'R', 'color'),
  fill('green', '#00ff00', 'G', 'color'),
  fill('blue', '#0000ff', 'B', 'color'),
  fill('cyan', '#00ffff', 'C', 'color'),
  fill('magenta', '#ff00ff', 'M', 'color'),
  fill('yellow', '#ffff00', 'Y', 'color'),
  fill('gray75', '#c0c0c0', null, 'gray'),
  fill('gray50', '#808080', 'A', 'gray'),
  fill('gray25', '#404040', null, 'gray'),

  { id: 'space', group: 'shadows', render: sceneSpace, scene: true, key: 'KeyN', keyLabel: 'N' },
  { id: 'black-levels', group: 'shadows', render: P.blackLevels },
  { id: 'white-levels', group: 'shadows', render: P.whiteLevels },
  { id: 'nb10', group: 'shadows', sub: 'RGB 26', color: '#1a1a1a', kind: 'nearBlack' },
  { id: 'nb5', group: 'shadows', sub: 'RGB 13', color: '#0d0d0d', kind: 'nearBlack' },
  { id: 'nb2', group: 'shadows', sub: 'RGB 5', color: '#050505', kind: 'nearBlack' },

  { id: 'grad-gray', group: 'color', render: P.gradGray },
  { id: 'grad-dark', group: 'color', render: P.gradDark },
  { id: 'grad-rgb', group: 'color', render: P.gradRGB },
  { id: 'grad-hue', group: 'color', render: P.gradHue },
  { id: 'color-bars', group: 'color', render: P.colorBars },

  { id: 'pixel-grid', group: 'sharp', render: P.pixelGrid, pixel: true },
  { id: 'gamma', group: 'sharp', render: P.gamma, pixel: true },
  { id: 'text', group: 'sharp', html: buildText },

  { id: 'motion', group: 'motion', anim: 'ghost' },
  { id: 'motion-text', group: 'motion', anim: 'text' },

  shot('0ad-city', CREDIT_0AD, '0_A.D._Alpha_26_Screenshot_2022.10.04_-_12.00.28.34,_Han-Stadt.png', WIDE),
  shot('0ad-palace', CREDIT_0AD, '0_A.D._Alpha_26_Screenshot_2022.10.04_-_12.01.57.80,_kaiserliches_Ministerium.png', WIDE),
  shot('veloren-valley', CREDIT_VELOREN, 'Veloren_Screenshot_2023.02.09_-_16.11.00.50.png', WIDE),
  shot('veloren-town', CREDIT_VELOREN, 'Veloren_Screenshot_2023.02.09_-_16.12.11.63.png', WIDE),
  shot('tos-room', CREDIT_TOS, 'Tears_of_Steel_frame_04_2b.jpg', CINE),
  shot('tos-harbor', CREDIT_TOS, 'Tears_of_Steel_frame_03_1a.jpg', CINE),
  shot('tos-skyline', CREDIT_TOS, 'Tears_of_Steel_frame_00_1c.jpg', CINE),
  shot('tos-scrap', CREDIT_TOS, 'Tears_of_Steel_frame_09_1a.jpg', CINE),
];

// Тексты теста: общие для вида заливки, поверх них собственные (title, sub, hint, good, bad).
for (const t of TESTS) Object.assign(t, t.kind ? S.fill[t.kind] : {}, S.tests[t.id]);

const byId = new Map(TESTS.map((t) => [t.id, t]));
const byKey = new Map(TESTS.filter((t) => t.key).map((t) => [t.key, t]));

// Версия скриншота под экран: 2560 пикселей для QHD и больше, иначе 1920.
const physW = Math.round(screen.width * (window.devicePixelRatio || 1));
const VARIANT = physW >= 2400 ? 1440 : 1080;
for (const t of TESTS) {
  if (!t.img) continue;
  const [w, h] = t.img.sizes[VARIANT];
  Object.assign(t.img, { src: `/img/${t.img.base}-${VARIANT}.webp`, thumb: `/img/thumb/${t.img.base}.jpg`, w, h });
  t.sub = `${w}×${h}`;
}

function buildText() {
  const root = el('div', 'text-test');
  const T = S.textTest;
  for (const theme of ['dark', 'light']) {
    const col = el('div', `text-col ${theme}`);
    for (const size of [10, 11, 12, 13, 14, 16, 18, 20, 24]) {
      const p = el('p', null, `${T.size(size)} ${T.sample}`);
      p.style.fontSize = `${size}px`;
      col.append(p);
    }
    col.append(el('p', 'serif', T.serif));
    col.append(el('p', 'mono', T.mono));
    const c = el('p', 'colored');
    c.append(...T.colored.map((x) => el('span', null, x)));
    col.append(c);
    root.append(col);
  }
  return root;
}

// ---------------------------------------------------------------------------
// Главная страница

const $ = (s, root = document) => root.querySelector(s);

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function buildWedge() {
  const w = $('#wedge');
  for (let v = 0; v <= 24; v++) {
    const s = el('span');
    s.style.background = `rgb(${v},${v},${v})`;
    s.dataset.v = v;
    w.append(s);
  }
}

function buildHome() {
  const main = $('#tests');
  for (const g of GROUPS) {
    const sec = el('section', 'group');
    sec.id = g.id;
    sec.setAttribute('aria-labelledby', `${g.id}-h`);
    const head = el('div', 'group-head');
    const h = el('h2', null, g.title);
    h.id = `${g.id}-h`;
    head.append(h, el('p', null, g.lead));
    const list = el('div', 'swatches');
    for (const t of TESTS.filter((x) => x.group === g.id)) list.append(swatch(t));
    sec.append(head, list);
    main.append(sec);
  }
  main.addEventListener('click', (e) => {
    const b = e.target.closest('[data-test]');
    if (b) open(b.dataset.test, { fullscreen: true, push: true });
  });

  const credits = $('#credits-list');
  for (const t of TESTS.filter((x) => x.credit)) {
    const c = t.credit;
    const li = el('li');
    const a = el('a', null, t.title);
    a.href = c.source;
    a.rel = 'noopener';
    a.target = '_blank';
    const lic = el('a', null, c.license);
    lic.href = LIC[c.license];
    lic.rel = 'noopener license';
    lic.target = '_blank';
    const dot = t.title.endsWith('.') ? ' ' : '. ';
    li.append(a, `${dot}${S.ui.authors}: ${c.author}. ${S.ui.license} `, lic, `. ${S.ui.original} ${c.from}.`);
    credits.append(li);
  }
}

function swatch(t) {
  const b = el('button', 'sw');
  b.type = 'button';
  b.dataset.test = t.id;
  const view = el('span', 'sw-view');
  view.setAttribute('aria-hidden', 'true');
  if (t.color) {
    b.classList.add('is-fill');
    view.style.background = t.color;
  } else if (t.img) {
    b.classList.add('is-wide');
    const im = el('img');
    im.src = t.img.thumb;
    im.alt = '';
    im.loading = 'lazy';
    im.decoding = 'async';
    im.width = 720;
    im.height = 405;
    view.append(im);
  } else {
    const c = el('canvas');
    c.width = 480;
    c.height = 270;
    view.append(c);
    queuePreview(t, c);
  }
  const name = el('span', 'sw-name', t.title);
  if (t.keyLabel) {
    const k = el('kbd', 'sw-key', t.keyLabel);
    k.title = S.ui.key(t.keyLabel);
    name.append(k);
  }
  if (t.sub) name.append(el('span', 'sw-sub', t.sub));
  b.append(view, name);
  return b;
}

// Живые превью: те же функции, что и в полноэкранном тесте, нарисованные
// в 1920×1080 и уменьшенные. Рисуем по одному, когда карточка видна.
const previewQueue = [];
let previewBusy = false;
let previewBuf = null;
const previewObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      previewObserver.unobserve(e.target);
      const job = previewJobs.get(e.target);
      if (job) previewQueue.push(job);
    }
    pumpPreviews();
  }, { rootMargin: '300px' })
  : null;
const previewJobs = new Map();

function queuePreview(t, canvas) {
  const job = { t, canvas };
  if (previewObserver) {
    previewJobs.set(canvas, job);
    previewObserver.observe(canvas);
  } else previewQueue.push(job);
}

const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 16));

async function pumpPreviews() {
  if (previewBusy) return;
  previewBusy = true;
  await document.fonts?.ready;
  while (previewQueue.length) {
    const job = previewQueue.shift();
    await new Promise((r) => idle(r));
    try {
      drawPreview(job.t, job.canvas);
    } catch (err) {
      console.error(err);
    }
  }
  previewBusy = false;
}

function drawPreview(t, canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const w = canvas.width;
  const h = canvas.height;
  if (t.render) {
    if (!previewBuf) {
      previewBuf = document.createElement('canvas');
      previewBuf.width = 1920;
      previewBuf.height = 1080;
    }
    const bctx = previewBuf.getContext('2d', { alpha: false });
    P.renderBare(t.render, bctx, 1920, 1080);
    if (t.pixel && t.render === P.pixelGrid) {
      // Узоры в 1 пиксель при уменьшении превращаются в серую кашу: показываем фрагмент без масштаба.
      // Холст подгоняем под физические пиксели карточки, чтобы 1 пиксель узора = 1 пиксель экрана.
      const pw = Math.round(canvas.clientWidth * (window.devicePixelRatio || 1)) || w;
      const ph = Math.round((pw * 9) / 16);
      canvas.width = pw;
      canvas.height = ph;
      ctx.drawImage(previewBuf, 0, 0, pw, ph, 0, 0, pw, ph);
    } else {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(previewBuf, 0, 0, w, h);
    }
  } else if (t.anim === 'ghost') {
    const bgs = ['#202020', '#808080', '#d0d0d0'];
    const lh = h / 3;
    bgs.forEach((bg, i) => {
      const y = Math.round(i * lh);
      ctx.fillStyle = bg;
      ctx.fillRect(0, y, w, Math.ceil(lh));
      const bx = Math.round(w * (0.32 + i * 0.14));
      const by = Math.round(y + lh * 0.25);
      const bw = Math.round(w * 0.2);
      const bh = Math.round(lh * 0.5);
      const g = ctx.createLinearGradient(bx - bw * 0.6, 0, bx, 0);
      g.addColorStop(0, bg);
      g.addColorStop(1, i === 2 ? '#a8a8a8' : '#3a3a3a');
      ctx.fillStyle = g;
      ctx.fillRect(bx - Math.round(bw * 0.6), by, Math.round(bw * 0.6), bh);
      ctx.fillStyle = '#fff';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#000';
      ctx.fillRect(bx + 3, by + 3, bw - 6, bh - 6);
    });
  } else if (t.anim === 'text') {
    const rows = [['#000', '#fff'], ['#fff', '#000'], ['#1b2a4a', '#9fe0ff']];
    const rh = h / rows.length;
    rows.forEach(([bg, fg], i) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, Math.round(i * rh), w, Math.ceil(rh));
      ctx.fillStyle = fg;
      ctx.font = `500 ${Math.round(rh * 0.34)}px "Golos Text", system-ui, sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.fillText(S.textTest.motionPreview, -i * 40 - 10, Math.round(i * rh + rh / 2));
    });
  } else if (t.html) {
    const half = Math.round(w / 2);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, half, h);
    ctx.fillStyle = '#fff';
    ctx.fillRect(half, 0, w - half, h);
    ctx.textBaseline = 'top';
    [12, 15, 18, 22, 27].reduce((y, size) => {
      ctx.font = `500 ${size}px "Golos Text", system-ui, sans-serif`;
      ctx.fillStyle = '#fff';
      ctx.fillText(S.textTest.preview, 16, y);
      ctx.fillStyle = '#000';
      ctx.fillText(S.textTest.preview, half + 16, y);
      return y + size * 1.45;
    }, 22);
  }
}

// ---------------------------------------------------------------------------
// Видео: плеер YouTube загружается только по нажатию.

const VIDEOS = [
  { id: 'UXqq0ZvbOnk', title: 'Charge' },
  { id: 'WhWc3b3KhnY', title: 'Spring' },
  { id: 'R6MlUcmOul8', title: 'Tears of Steel' },
  { id: 'aqz-KE-bpKQ', title: 'Big Buck Bunny' },
  { id: 'LXb3EKWsInQ', title: 'Costa Rica in 4K 60fps HDR' },
].map((v) => ({ ...v, ...S.videos[v.id] }));

function buildVideos() {
  const list = $('#video-list');
  for (const v of VIDEOS) {
    const card = el('article', 'video');
    const frame = el('div', 'video-frame');
    const btn = el('button', 'video-load');
    btn.type = 'button';
    btn.append(el('span', null, S.ui.loadPlayer));
    btn.setAttribute('aria-label', S.ui.loadPlayerAria(v.title));
    btn.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${v.id}?rel=0&playsinline=1&autoplay=1`;
      f.title = S.ui.iframeTitle(v.title);
      f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.replaceChildren(f);
      f.focus();
    });
    frame.append(btn);
    const link = el('a', null, S.ui.watch);
    link.href = `https://www.youtube.com/watch?v=${v.id}`;
    link.target = '_blank';
    link.rel = 'noopener';
    card.append(frame, el('h3', null, v.title), el('p', null, `${v.by}. ${v.what}`), link);
    list.append(card);
  }
}

// ---------------------------------------------------------------------------
// Полноэкранный показ

const stage = $('#stage');
const content = $('#stage-content');
const hudTitle = $('#hud-title');
const hudHint = $('#hud-hint');
const hudGood = $('#hud-good');
const hudBad = $('#hud-bad');

function verdict(node, label, text) {
  node.hidden = !text;
  node.replaceChildren();
  if (text) node.append(el('strong', null, `${label}. `), text);
}
const hudMeta = $('#hud-meta');
const hudMsg = $('#hud-msg');

const state = { current: null, speedIdx: 3, dpr: window.devicePixelRatio || 1, imgMode: 'fit', pinned: false, pushed: false, selfExit: false, ignorePop: false };
let anim = null;
let idleTimer = 0;
let resizeTimer = 0;
const sceneCache = new Map();

function fsElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

async function enterFullscreen() {
  const root = document.documentElement;
  try {
    if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' });
    else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
    else throw new Error('unsupported');
  } catch {
    flash(S.ui.fsFail);
  }
}

function exitFullscreen() {
  if (!fsElement()) return;
  state.selfExit = true;
  if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
  else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
}

function flash(text, ms = 4000) {
  hudMsg.textContent = text;
  hudMsg.hidden = !text;
  showHud(ms);
}

function showHud(ms = 2600) {
  stage.classList.remove('idle');
  clearTimeout(idleTimer);
  if (state.pinned) return;
  idleTimer = setTimeout(() => {
    stage.classList.add('idle');
    hudMsg.hidden = true;
  }, ms);
}

function physSize() {
  state.dpr = window.devicePixelRatio || 1;
  const cssW = window.innerWidth;
  const cssH = window.innerHeight;
  return { W: Math.round(cssW * state.dpr), H: Math.round(cssH * state.dpr), cssW, cssH };
}

function scaleNote() {
  const d = state.dpr;
  const pct = Math.round(d * 100);
  if (d === 1) return S.ui.scale1;
  if (Number.isInteger(d)) return S.ui.scaleInt;
  return S.ui.scaleFrac;
}

function makeCanvas(W, H, cssW, cssH) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  c.style.width = `${cssW}px`;
  c.style.height = `${cssH}px`;
  return c;
}

function renderCurrent() {
  const t = state.current;
  if (!t) return;
  if (anim) {
    anim.stop();
    anim = null;
  }
  content.replaceChildren();
  content.style.background = '';
  content.className = '';
  hudMsg.hidden = true;
  hudMsg.textContent = '';
  const { W, H, cssW, cssH } = physSize();
  const meta = [];

  if (t.color) {
    content.style.background = t.color;
    meta.push(S.ui.fillMeta(t.color.toUpperCase()));
  } else if (t.render) {
    const key = `${t.id}:${W}x${H}`;
    let c = sceneCache.get(key);
    if (c) {
      c.style.width = `${cssW}px`;
      c.style.height = `${cssH}px`;
      content.append(c);
    } else {
      c = makeCanvas(W, H, cssW, cssH);
      content.append(c);
      const ctx = c.getContext('2d', { alpha: false });
      const draw = () => {
        try {
          t.render(ctx, W, H);
        } catch (err) {
          console.error(err);
          flash(S.ui.drawFail, 8000);
          return;
        }
        if (t.scene) {
          sceneCache.set(key, c);
          if (sceneCache.size > 4) sceneCache.delete(sceneCache.keys().next().value);
          if (hudMsg.textContent === S.ui.sceneDrawing) hudMsg.hidden = true;
        }
      };
      if (t.scene) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, W, H);
        hudMsg.textContent = S.ui.sceneDrawing;
        hudMsg.hidden = false;
        // Даём браузеру показать сообщение перед тяжёлой отрисовкой.
        requestAnimationFrame(() => setTimeout(() => {
          if (state.current === t && c.isConnected) draw();
        }, 30));
      } else draw();
    }
    if (t.scene) meta.push(S.ui.sceneNote(W, H));
    if (t.pixel) meta.push(scaleNote());
  } else if (t.anim) {
    const c = makeCanvas(W, H, cssW, cssH);
    content.append(c);
    anim = createMotion(c, t.anim, state);
    anim.start();
    meta.push(S.ui.motionMeta);
  } else if (t.html) {
    content.append(t.html());
    content.className = 'scroll';
  } else if (t.img) {
    const im = new Image();
    im.decoding = 'async';
    im.alt = t.title;
    im.draggable = false;
    im.src = t.img.src;
    hudMsg.textContent = S.ui.imgLoading;
    hudMsg.hidden = false;
    im.onload = () => {
      if (state.current !== t) return;
      if (hudMsg.textContent === S.ui.imgLoading) hudMsg.hidden = true;
    };
    im.onerror = () => {
      if (state.current !== t) return;
      flash(S.ui.imgFail, 8000);
    };
    content.append(im);
    applyImgMode(im, t);
    const c = t.credit;
    meta.push(S.ui.imgMeta(t.img.w, t.img.h, W, H, modeName(), c.author));
  }

  hudTitle.textContent = t.color && t.sub ? `${t.title}, ${t.sub}` : t.title;
  hudHint.textContent = t.hint || '';
  verdict(hudGood, S.ui.good, t.good);
  verdict(hudBad, S.ui.bad, t.bad);
  hudMeta.replaceChildren(meta.join(' '));
  if (t.credit) {
    const a = el('a', null, S.ui.source(t.credit.license));
    a.href = t.credit.source;
    a.target = '_blank';
    a.rel = 'noopener';
    hudMeta.append(' ', a);
  }
  $('#btn-zoom').hidden = !t.img;
  $('#hud-pos').textContent = S.ui.pos(TESTS.indexOf(t) + 1, TESTS.length);
}

function modeName() {
  return S.ui.modes[state.imgMode];
}

let pan = { x: 0, y: 0 };
function applyImgMode(im, t) {
  content.className = `img-view mode-${state.imgMode.replace(':', '')}`;
  if (state.imgMode === '1:1') {
    im.style.width = `${t.img.w / state.dpr}px`;
    im.style.height = `${t.img.h / state.dpr}px`;
    pan = { x: 0, y: 0 };
    im.style.transform = 'translate(-50%, -50%)';
  } else {
    im.style.width = '';
    im.style.height = '';
    im.style.transform = '';
  }
}

function cycleImgMode() {
  state.imgMode = { fit: 'fill', fill: '1:1', '1:1': 'fit' }[state.imgMode];
  renderCurrent();
  flash(S.ui.zoomFlash(modeName()), 1800);
}

function open(id, { fullscreen = false, push = false } = {}) {
  const t = byId.get(id);
  if (!t) return;
  const wasOpen = !stage.hidden;
  state.current = t;
  stage.hidden = false;
  document.body.classList.add('stage-open');
  if (push && !wasOpen) {
    history.pushState({ stage: true }, '', `#t=${id}`);
    state.pushed = true;
  } else {
    history.replaceState(history.state, '', `#t=${id}`);
  }
  if (fullscreen && !fsElement()) enterFullscreen();
  renderCurrent();
  // Подсказка длинная: оставляем её на экране дольше, H закрепляет её совсем.
  showHud(6000);
  stage.focus({ preventScroll: true });
}

function close({ fromHistory = false } = {}) {
  if (stage.hidden) return;
  if (anim) {
    anim.stop();
    anim = null;
  }
  const last = state.current;
  state.current = null;
  stage.hidden = true;
  content.replaceChildren();
  document.body.classList.remove('stage-open');
  exitFullscreen();
  if (!fromHistory) {
    if (state.pushed) {
      state.ignorePop = true;
      history.back();
    } else history.replaceState(null, '', location.pathname + location.search);
  }
  state.pushed = false;
  if (last) document.querySelector(`[data-test="${last.id}"]`)?.focus({ preventScroll: false });
}

function step(dir) {
  if (!state.current) return;
  const i = TESTS.indexOf(state.current);
  open(TESTS[(i + dir + TESTS.length) % TESTS.length].id);
}

// ---------------------------------------------------------------------------
// События

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) return;
  const code = e.code;

  if (stage.hidden) {
    const t = byKey.get(code);
    if (t) {
      e.preventDefault();
      open(t.id, { fullscreen: true, push: true });
    }
    return;
  }

  if (anim && anim.key(code)) {
    e.preventDefault();
    return;
  }
  switch (code) {
    case 'Escape':
    case 'Backspace':
    case 'KeyQ':
      e.preventDefault();
      close();
      return;
    case 'ArrowRight':
    case 'PageDown':
    case 'Space':
      e.preventDefault();
      step(e.shiftKey && code === 'Space' ? -1 : 1);
      return;
    case 'ArrowLeft':
    case 'PageUp':
      e.preventDefault();
      step(-1);
      return;
    case 'KeyF':
      e.preventDefault();
      if (fsElement()) exitFullscreen();
      else enterFullscreen();
      return;
    case 'KeyH':
    case 'KeyI':
      e.preventDefault();
      state.pinned = !state.pinned;
      if (state.pinned) showHud();
      else stage.classList.add('idle');
      return;
    case 'KeyZ':
      if (state.current?.img) {
        e.preventDefault();
        cycleImgMode();
      }
      return;
    default: {
      const t = byKey.get(code);
      if (t) {
        e.preventDefault();
        open(t.id);
      }
    }
  }
});

document.addEventListener('fullscreenchange', onFsChange);
document.addEventListener('webkitfullscreenchange', onFsChange);
function onFsChange() {
  if (!fsElement()) {
    // Esc в полноэкранном режиме браузер странице не передаёт, поэтому закрываем тест здесь.
    if (!state.selfExit && !stage.hidden) close();
    state.selfExit = false;
  }
}

window.addEventListener('popstate', () => {
  if (state.ignorePop) {
    // Это наш собственный history.back() при закрытии теста.
    state.ignorePop = false;
    if (location.hash.startsWith('#t=')) history.replaceState(null, '', location.pathname + location.search);
    return;
  }
  const m = location.hash.match(/^#t=([\w-]+)/);
  if (m && byId.has(m[1])) {
    if (stage.hidden || state.current?.id !== m[1]) open(m[1]);
  } else if (!stage.hidden) {
    state.pushed = false;
    close({ fromHistory: true });
  }
});

window.addEventListener('resize', () => {
  if (stage.hidden) return;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(renderCurrent, 150);
});

let lastPt = null;
stage.addEventListener('pointermove', (e) => {
  if (lastPt && Math.hypot(e.clientX - lastPt.x, e.clientY - lastPt.y) < 4) return;
  lastPt = { x: e.clientX, y: e.clientY };
  if (e.pointerType === 'mouse') showHud();
});

// Клик по экрану листает вперёд, в режиме пиксель в пиксель перетаскивание двигает картинку.
let drag = null;
content.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  drag = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false };
  if (state.current?.img && state.imgMode === '1:1') content.setPointerCapture(e.pointerId);
});
content.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  const dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) > 5) drag.moved = true;
  if (drag.moved && state.current?.img && state.imgMode === '1:1') {
    const im = content.querySelector('img');
    if (!im) return;
    const t = state.current;
    const maxX = Math.max(0, (t.img.w / state.dpr - window.innerWidth) / 2);
    const maxY = Math.max(0, (t.img.h / state.dpr - window.innerHeight) / 2);
    pan.x = Math.max(-maxX, Math.min(maxX, drag.px + dx));
    pan.y = Math.max(-maxY, Math.min(maxY, drag.py + dy));
    im.style.transform = `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px))`;
  }
});
content.addEventListener('pointerup', (e) => {
  const d = drag;
  drag = null;
  if (!d || d.moved) return;
  if (state.current?.html) return; // текстовый тест прокручивается, не листаем
  if (e.pointerType !== 'mouse' && stage.classList.contains('idle')) {
    showHud();
    return;
  }
  step(e.shiftKey ? -1 : 1);
});
content.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  step(-1);
});

$('#btn-prev').addEventListener('click', () => step(-1));
$('#btn-next').addEventListener('click', () => step(1));
$('#btn-close').addEventListener('click', () => close());
$('#btn-fs').addEventListener('click', () => (fsElement() ? exitFullscreen() : enterFullscreen()));
$('#btn-zoom').addEventListener('click', cycleImgMode);
$('#start').addEventListener('click', () => open('black', { fullscreen: true, push: true }));

// ---------------------------------------------------------------------------
// Сведения об экране

async function screenInfo() {
  const dpr = window.devicePixelRatio || 1;
  const parts = [S.ui.screen(Math.round(screen.width * dpr), Math.round(screen.height * dpr))];
  if (matchMedia('(color-gamut: p3)').matches) parts.push(S.ui.p3);
  if (matchMedia('(dynamic-range: high)').matches) parts.push(S.ui.hdr);
  const out = $('#screen-info');
  out.textContent = `${parts.join(', ')}. ${S.ui.measuring}`;
  const hz = await measureRefresh();
  out.textContent = `${parts.join(', ')}. ${hz ? S.ui.hz(Math.round(hz)) : S.ui.noHz}.`;
}

buildWedge();
buildHome();
buildVideos();
screenInfo();

// Прямая ссылка на тест (#t=black) открывает его без полного экрана: браузер включает его только по нажатию.
{
  const m = location.hash.match(/^#t=([\w-]+)/);
  if (m && byId.has(m[1])) {
    open(m[1]);
    flash(S.ui.deepLink, 5000);
  }
}
