// Статичные тестовые узоры. Все функции рисуют в координатах физических пикселей (W×H).

const rgb = (r, g = r, b = r) => `rgb(${r},${g},${b})`;

// В режиме превью подписи не рисуем: на миниатюре они только мешают.
let bare = false;
export function renderBare(fn, ctx, W, H) {
  bare = true;
  try {
    fn(ctx, W, H);
  } finally {
    bare = false;
  }
}

function label(ctx, text, x, y, size, color, align = 'left') {
  if (bare) return;
  ctx.save();
  ctx.font = `500 ${Math.round(size)}px "Golos Text", system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillText(text, x, y);
  ctx.restore();
}

// Многострочная подпись: переносит текст по словам в пределах maxW. Возвращает высоту блока.
function wrapLabel(ctx, text, x, y, size, color, maxW, align = 'left') {
  ctx.save();
  ctx.font = `500 ${Math.round(size)}px "Golos Text", system-ui, sans-serif`;
  const lines = [];
  let line = '';
  for (const w of text.split(' ')) {
    const t = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(t).width > maxW) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  ctx.restore();
  const lh = Math.round(size * 1.35);
  lines.forEach((l, i) => label(ctx, l, x, y + i * lh, size, color, align));
  return lines.length * lh;
}

// Масштаб интерфейса в физических пикселях. На экранах с плотными пикселями (телефоны, Retina)
// подписи и отступы растут вместе с devicePixelRatio, иначе они становятся крошечными.
// Превью рисуется без подписей в фиксированном размере, там учитываем только размер холста.
function ui(W, H) {
  const base = Math.max(1, Math.min(W, H) / 1080);
  return bare ? base : Math.max(base, window.devicePixelRatio || 1);
}

const portrait = (W, H) => H > W * 1.15;

// --- Тени и света --------------------------------------------------------

function levelsTitle(ctx, text, W, y0, k, color) {
  if (bare) return;
  const size = 15 * k;
  const maxW = W - 48 * k;
  ctx.save();
  ctx.font = `500 ${Math.round(size)}px "Golos Text", system-ui, sans-serif`;
  const lines = ctx.measureText(text).width > maxW ? 2 : 1;
  ctx.restore();
  wrapLabel(ctx, text, W / 2, y0 - Math.round((24 + 20 * lines) * k), size, color, maxW, 'center');
}

export function blackLevels(ctx, W, H) {
  const k = ui(W, H);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  const levels = [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 40];
  const cols = portrait(W, H) ? 4 : 8;
  const rows = levels.length / cols;
  const gap = Math.round(24 * k);
  const cell = Math.floor(Math.min((W * 0.86 - gap * (cols - 1)) / cols, (H * 0.62 - gap * (rows - 1)) / rows));
  const gw = cols * cell + (cols - 1) * gap;
  const gh = rows * cell + (rows - 1) * gap;
  const x0 = Math.round((W - gw) / 2);
  const y0 = Math.round((H - gh) / 2);
  levels.forEach((v, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const x = x0 + c * (cell + gap);
    const y = y0 + r * (cell + gap);
    ctx.fillStyle = rgb(v);
    ctx.fillRect(x, y, cell, cell);
    label(ctx, String(v), x + cell / 2, y + cell + Math.round(6 * k), 14 * k, '#3a3a3a', 'center');
  });
  levelsTitle(ctx, 'Фон чёрный (0). Найдите квадрат с наименьшим числом, который ещё виден.', W, y0, k, '#3a3a3a');
}

export function whiteLevels(ctx, W, H) {
  const k = ui(W, H);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, H);
  const levels = [254, 253, 252, 251, 250, 248, 246, 244, 242, 240, 236, 232, 228, 224, 220, 210];
  const cols = portrait(W, H) ? 4 : 8;
  const rows = levels.length / cols;
  const gap = Math.round(24 * k);
  const cell = Math.floor(Math.min((W * 0.86 - gap * (cols - 1)) / cols, (H * 0.62 - gap * (rows - 1)) / rows));
  const gw = cols * cell + (cols - 1) * gap;
  const gh = rows * cell + (rows - 1) * gap;
  const x0 = Math.round((W - gw) / 2);
  const y0 = Math.round((H - gh) / 2);
  levels.forEach((v, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const x = x0 + c * (cell + gap);
    const y = y0 + r * (cell + gap);
    ctx.fillStyle = rgb(v);
    ctx.fillRect(x, y, cell, cell);
    label(ctx, String(v), x + cell / 2, y + cell + Math.round(6 * k), 14 * k, '#b0b0b0', 'center');
  });
  levelsTitle(ctx, 'Фон белый (255). Найдите квадрат с наибольшим числом, который ещё виден.', W, y0, k, '#b0b0b0');
}

// --- Градиенты ------------------------------------------------------------

function hRamp(ctx, x, y, w, h, from, to, steps = 0) {
  // from/to — [r,g,b]. Рисуем по столбцам, чтобы не зависеть от реализации canvas-градиентов.
  const img = ctx.createImageData(w, 1);
  for (let i = 0; i < w; i++) {
    let t = w === 1 ? 0 : i / (w - 1);
    if (steps > 1) t = Math.min(steps - 1, Math.floor(t * steps)) / (steps - 1);
    const o = i * 4;
    img.data[o] = Math.round(from[0] + (to[0] - from[0]) * t);
    img.data[o + 1] = Math.round(from[1] + (to[1] - from[1]) * t);
    img.data[o + 2] = Math.round(from[2] + (to[2] - from[2]) * t);
    img.data[o + 3] = 255;
  }
  for (let j = 0; j < h; j++) ctx.putImageData(img, x, y + j);
}

export function gradGray(ctx, W, H) {
  const k = ui(W, H);
  const h = Math.floor(H / 4);
  hRamp(ctx, 0, 0, W, h * 2, [0, 0, 0], [255, 255, 255]);
  hRamp(ctx, 0, h * 2, W, h, [0, 0, 0], [255, 255, 255], 32);
  hRamp(ctx, 0, h * 3, W, H - h * 3, [0, 0, 0], [255, 255, 255], 16);
  label(ctx, 'Плавный переход, уровни 0–255', 16 * k, 16 * k, 15 * k, '#888');
  label(ctx, '32 ступени', 16 * k, h * 2 + 16 * k, 15 * k, '#888');
  label(ctx, '16 ступеней', 16 * k, h * 3 + 16 * k, 15 * k, '#888');
}

export function gradDark(ctx, W, H) {
  const k = ui(W, H);
  const h = Math.floor(H / 2);
  hRamp(ctx, 0, 0, W, h, [0, 0, 0], [48, 48, 48]);
  hRamp(ctx, 0, h, W, H - h, [0, 0, 0], [48, 48, 48], 49);
  if (bare) return;
  wrapLabel(ctx, 'Плавный переход от чёрного к тёмно-серому, уровни 0–48', 16 * k, 16 * k, 15 * k, '#555', W - 32 * k);
  wrapLabel(ctx, '49 ступеней. Крайняя слева чёрная, каждая следующая на один уровень светлее', 16 * k, h + 16 * k, 15 * k, '#555', W - 32 * k);
}

export function gradRGB(ctx, W, H) {
  const k = ui(W, H);
  const bands = [
    ['Красный', [255, 0, 0]],
    ['Зелёный', [0, 255, 0]],
    ['Синий', [0, 0, 255]],
    ['Голубой', [0, 255, 255]],
    ['Пурпурный', [255, 0, 255]],
    ['Жёлтый', [255, 255, 0]],
    ['Белый', [255, 255, 255]],
  ];
  const h = Math.floor(H / bands.length);
  bands.forEach(([name, c], i) => {
    const y = i * h;
    hRamp(ctx, 0, y, W, i === bands.length - 1 ? H - y : h, [0, 0, 0], c);
    label(ctx, name, 16 * k, y + 12 * k, 14 * k, '#777');
  });
}

export function gradHue(ctx, W, H) {
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / (H - 1); // 0 вверху → белый, середина → чистый цвет, низ → чёрный
    for (let x = 0; x < W; x++) {
      const hue = (x / W) * 6;
      const i = Math.floor(hue);
      const f = hue - i;
      let r, g, b;
      switch (i % 6) {
        case 0: r = 1; g = f; b = 0; break;
        case 1: r = 1 - f; g = 1; b = 0; break;
        case 2: r = 0; g = 1; b = f; break;
        case 3: r = 0; g = 1 - f; b = 1; break;
        case 4: r = f; g = 0; b = 1; break;
        default: r = 1; g = 0; b = 1 - f;
      }
      if (v < 0.5) {
        const t = v * 2; // 0 → белый, 1 → цвет
        r = 1 + (r - 1) * t; g = 1 + (g - 1) * t; b = 1 + (b - 1) * t;
      } else {
        const t = (1 - v) * 2; // 1 → цвет, 0 → чёрный
        r *= t; g *= t; b *= t;
      }
      const o = (y * W + x) * 4;
      d[o] = Math.round(r * 255);
      d[o + 1] = Math.round(g * 255);
      d[o + 2] = Math.round(b * 255);
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function colorBars(ctx, W, H) {
  const k = ui(W, H);
  const bars = [
    [255, 255, 255], [255, 255, 0], [0, 255, 255], [0, 255, 0],
    [255, 0, 255], [255, 0, 0], [0, 0, 255], [0, 0, 0],
  ];
  const topH = Math.floor(H * 0.42);
  const midH = Math.floor(H * 0.12);
  const bw = W / bars.length;
  bars.forEach((c, i) => {
    ctx.fillStyle = rgb(c[0], c[1], c[2]);
    ctx.fillRect(Math.round(i * bw), 0, Math.ceil(bw), topH);
    const c75 = c.map((v) => Math.round(v * 0.75));
    ctx.fillStyle = rgb(c75[0], c75[1], c75[2]);
    ctx.fillRect(Math.round(i * bw), topH, Math.ceil(bw), midH);
  });
  label(ctx, '100 %', 12 * k, topH - 28 * k, 14 * k, '#555');
  label(ctx, '75 %', 12 * k, topH + 8 * k, 14 * k, '#555');
  // Ступенчатые шкалы по каналам: ищем «склеивание» соседних ступеней в насыщенных цветах.
  const ramps = [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 255]];
  const y0 = topH + midH;
  const rh = Math.floor((H - y0) / ramps.length);
  ramps.forEach((c, i) => {
    hRamp(ctx, 0, y0 + i * rh, W, i === ramps.length - 1 ? H - y0 - i * rh : rh, [0, 0, 0], c, 24);
  });
  // Тона кожи — их перенасыщение заметнее всего в «широком» режиме цвета.
  const skins = [[255, 224, 196], [241, 194, 160], [224, 172, 134], [198, 134, 96], [141, 85, 54], [92, 56, 38]];
  const s = Math.round(Math.min(64 * k, (W - 32 * k) / skins.length - 8 * k));
  skins.forEach((c, i) => {
    ctx.fillStyle = rgb(c[0], c[1], c[2]);
    ctx.fillRect(Math.round(W - (skins.length - i) * (s + 8 * k) - 16 * k), Math.round(16 * k), s, s);
  });
  label(ctx, 'Тона кожи', W - 16 * k, 16 * k + s + 6 * k, 13 * k, '#444', 'right');
}

// --- Гамма ----------------------------------------------------------------

export function gamma(ctx, W, H) {
  const k = ui(W, H);
  // Фон — чередование горизонтальных линий 0/255 по одному физическому пикселю = 50% света.
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y % 2 ? 255 : 0;
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4;
      d[o] = d[o + 1] = d[o + 2] = v;
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const gammas = [1.8, 2.0, 2.2, 2.4, 2.6];
  const even = (v) => Math.round(v) & ~1; // чётные координаты, чтобы фаза полос совпала с фоном
  const pad = Math.round(40 * k);
  const top = 'Отойдите или прищурьтесь. Найдите образец, где серый центр сливается с полосками. Ориентир около 2,2.';
  const bottom = 'При масштабе страницы не 100 % полоски размываются.';
  const plate = (x, y, pw, ph, v) => {
    // Плашка: по краям — полосатый образец, в центре — сплошной серый.
    // y чётный, поэтому строка j плашки совпадает по фазе с фоном.
    const stripes = ctx.createImageData(pw, ph);
    for (let j = 0; j < ph; j++) {
      const v = j % 2 ? 255 : 0;
      for (let i = 0; i < pw; i++) {
        const o = (j * pw + i) * 4;
        stripes.data[o] = stripes.data[o + 1] = stripes.data[o + 2] = v;
        stripes.data[o + 3] = 255;
      }
    }
    ctx.putImageData(stripes, x, y);
    const inset = Math.round(Math.min(pw, ph) * 0.25);
    ctx.fillStyle = rgb(v);
    ctx.fillRect(x + inset, y + inset, pw - inset * 2, ph - inset * 2);
  };
  const value = (g) => Math.round(255 * Math.pow(0.5, 1 / g));
  const name = (g) => `γ ${g.toFixed(1).replace('.', ',')}`;

  if (portrait(W, H)) {
    // Вертикальный экран: плашки столбиком, подписи справа.
    const boxW = Math.round(W - 32 * k);
    const textW = boxW - pad * 2;
    const titleH = bare ? 0 : Math.round(15 * k * 1.35) * 4 + Math.round(12 * k);
    const pw = even(Math.min(boxW * 0.55, 320 * k));
    const gap = even(18 * k);
    const ph = even(Math.min((H * 0.62 - gap * 4) / 5, pw * 0.7));
    const total = gammas.length * ph + (gammas.length - 1) * gap;
    const boxH = total + pad * 2 + titleH + Math.round(40 * k);
    const bx = Math.round((W - boxW) / 2);
    const by = even((H - boxH) / 2);
    ctx.fillStyle = '#000';
    ctx.fillRect(bx, by, boxW, boxH);
    wrapLabel(ctx, top, bx + pad, by + pad - Math.round(16 * k), 15 * k, '#999', textW);
    let y = even(by + pad + titleH);
    const x = even(bx + pad);
    gammas.forEach((g) => {
      plate(x, y, pw, ph, value(g));
      label(ctx, name(g), x + pw + Math.round(20 * k), y + ph / 2 - 9 * k, 17 * k, '#aaa');
      y += ph + gap;
    });
    wrapLabel(ctx, bottom, bx + pad, y + Math.round(4 * k), 13 * k, '#777', textW);
    return;
  }

  const pw = Math.round(Math.min(W / 7, 260 * k));
  const ph = Math.round(Math.min(H / 3, 260 * k));
  const total = gammas.length * pw + (gammas.length - 1) * Math.round(pw * 0.25);
  let x = Math.round((W - total) / 2);
  const y = even((H - ph) / 2);
  ctx.fillStyle = '#000';
  ctx.fillRect(x - pad, y - pad, total + pad * 2, ph + pad * 2 + 30 * k);
  gammas.forEach((g) => {
    plate(x, y, pw, ph, value(g));
    label(ctx, name(g), x + pw / 2, y + ph + Math.round(10 * k), 16 * k, '#aaa', 'center');
    x += pw + Math.round(pw * 0.25);
  });
  label(ctx, top, W / 2, y - pad + Math.round(8 * k), 14 * k, '#999', 'center');
  label(ctx, bottom, W / 2, y + ph + pad - Math.round(4 * k), 13 * k, '#777', 'center');
}

// --- Чёткость -------------------------------------------------------------

export function pixelGrid(ctx, W, H) {
  const k = ui(W, H);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const cols = portrait(W, H) ? 2 : 3;
  const rows = 6 / cols;
  const tw = Math.floor(W / cols);
  const th = Math.floor(H / rows);
  for (let y = 0; y < H; y++) {
    const r = Math.min(rows - 1, Math.floor(y / th));
    for (let x = 0; x < W; x++) {
      const c = Math.min(cols - 1, Math.floor(x / tw));
      const tile = r * cols + c;
      let R = 0, G = 0, B = 0;
      switch (tile) {
        case 0: R = G = B = (x + y) % 2 ? 255 : 0; break; // шахматка 1 px
        case 1: R = G = B = x % 2 ? 255 : 0; break; // вертикальные линии 1 px
        case 2: R = G = B = y % 2 ? 255 : 0; break; // горизонтальные линии 1 px
        case 3: { // субпиксели: R G B столбцы
          const m = x % 3;
          R = m === 0 ? 255 : 0; G = m === 1 ? 255 : 0; B = m === 2 ? 255 : 0;
          break;
        }
        case 4: R = G = B = (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? 255 : 0; break; // шахматка 2 px
        default: { // зонная пластина: показывает муар и пересчёт масштаба
          const tx = c * tw + tw / 2;
          const ty = r * th + th / 2;
          const dx = x - tx;
          const dy = y - ty;
          const rr = dx * dx + dy * dy;
          const v = 0.5 + 0.5 * Math.cos((Math.PI * rr) / (Math.min(tw, th) * 1.0));
          R = G = B = Math.round(v * 255);
        }
      }
      const o = (y * W + x) * 4;
      d[o] = R; d[o + 1] = G; d[o + 2] = B; d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  // Рамка 1 px по краю экрана: должна быть видна целиком со всех сторон.
  ctx.fillStyle = '#ff0';
  ctx.fillRect(0, 0, W, 1); ctx.fillRect(0, H - 1, W, 1);
  ctx.fillRect(0, 0, 1, H); ctx.fillRect(W - 1, 0, 1, H);
  const names = ['Клетки 1×1 пикс.', 'Вертикальные линии, 1 пикс.', 'Горизонтальные линии, 1 пикс.', 'Цветные столбцы RGB', 'Клетки 2×2 пикс.', 'Концентрические кольца'];
  names.forEach((n, i) => {
    const x = (i % cols) * tw + 10 * k;
    const y = Math.floor(i / cols) * th + 10 * k;
    if (bare) return;
    const maxW = tw - 28 * k;
    ctx.save();
    ctx.font = `500 ${Math.round(15 * k)}px "Golos Text", system-ui, sans-serif`;
    const lines = ctx.measureText(n).width > maxW ? 2 : 1;
    const bw = Math.min(ctx.measureText(n).width, maxW);
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(x - 4 * k, y - 3 * k, bw + 8 * k, lines * Math.round(15 * k * 1.35) + 6 * k);
    wrapLabel(ctx, n, x, y, 15 * k, '#ddd', maxW);
  });
}
