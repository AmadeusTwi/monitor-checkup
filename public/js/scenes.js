// Процедурная сцена «Туманность»: рисуется в браузере в разрешении экрана,
// без сжатия и масштабирования.

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(seed) {
  const r = rng(seed);
  const perm = new Uint16Array(512);
  const vals = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    perm[i] = i;
    vals[i] = r();
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  const noise = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const X = xi & 255;
    const Y = yi & 255;
    const a = vals[perm[X + perm[Y]] & 255];
    const b = vals[perm[X + 1 + perm[Y]] & 255];
    const c = vals[perm[X + perm[Y + 1]] & 255];
    const d = vals[perm[X + 1 + perm[Y + 1]] & 255];
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  noise.fbm = (x, y, oct = 5) => {
    let s = 0;
    let amp = 0.5;
    let f = 1;
    let norm = 0;
    for (let i = 0; i < oct; i++) {
      s += amp * noise(x * f, y * f);
      norm += amp;
      amp *= 0.5;
      f *= 2.03;
    }
    return s / norm;
  };
  return noise;
}

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

// Рисует поле пониженного разрешения (div) и возвращает canvas.
function field(W, H, div, fn) {
  const w = Math.ceil(W / div);
  const h = Math.ceil(H / div);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const cx = c.getContext('2d');
  const img = cx.createImageData(w, h);
  const d = img.data;
  const out = [0, 0, 0, 255];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      fn(x / w, y / h, out);
      const o = (y * w + x) * 4;
      d[o] = out[0];
      d[o + 1] = out[1];
      d[o + 2] = out[2];
      d[o + 3] = out[3];
    }
  }
  cx.putImageData(img, 0, 0);
  return c;
}

function drawUp(ctx, src, W, H, op = 'source-over') {
  ctx.save();
  ctx.globalCompositeOperation = op;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, W, H);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Туманность и планета: много чистого чёрного + точечные звёзды и насыщенный газ.
export function sceneSpace(ctx, W, H) {
  const R = rng(1977);
  const N = makeNoise(77);
  const N2 = makeNoise(78);
  const s = Math.min(W, H) / 1080;
  const aspect = W / H;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  const neb = field(W, H, 2, (u, v, out) => {
    const x = u * 3 * aspect;
    const y = v * 3;
    const wx = N.fbm(x + 1.7, y + 9.2, 4) * 2.2;
    const wy = N.fbm(x + 8.3, y + 2.8, 4) * 2.2;
    const n = N.fbm(x + wx, y + wy, 6);
    const band = Math.exp(-(((v - 0.15 - u * 0.55) * 2.6) ** 2));
    let d = smooth(0.38, 0.8, n) * band;
    const dust = smooth(0.5, 0.7, N2.fbm(x * 2.2, y * 2.2, 5));
    d *= 1 - dust * 0.85;
    const mix = N2.fbm(x * 0.8 + 3, y * 0.8, 3);
    const m = smooth(0.35, 0.65, mix);
    // Пурпур ↔ бирюза, горячее ядро — оранжевое.
    let r = 1.0 * (1 - m) + 0.05 * m;
    let gg = 0.18 * (1 - m) + 0.75 * m;
    let b = 0.62 * (1 - m) + 0.95 * m;
    const core = smooth(0.62, 0.85, n) * band;
    r += core * 0.9;
    gg += core * 0.55;
    b += core * 0.1;
    const k = Math.pow(d, 1.5) * 255;
    out[0] = clamp(r * k, 0, 255);
    out[1] = clamp(gg * k, 0, 255);
    out[2] = clamp(b * k, 0, 255);
    out[3] = 255;
  });
  drawUp(ctx, neb, W, H, 'lighter');

  // Звёзды: в основном одиночные физические пиксели разной яркости.
  const count = Math.round((W * H) / 700);
  for (let i = 0; i < count; i++) {
    const x = Math.floor(R() * W);
    const y = Math.floor(R() * H);
    const b = Math.round(25 + Math.pow(R(), 5) * 230);
    const t = R();
    const r = t < 0.15 ? b : t > 0.85 ? Math.round(b * 0.8) : b;
    const gg = t > 0.85 ? Math.round(b * 0.88) : b;
    const bb = t < 0.15 ? Math.round(b * 0.75) : b;
    ctx.fillStyle = `rgb(${r},${gg},${bb})`;
    ctx.fillRect(x, y, 1, 1);
  }
  // Яркие звёзды с лучами.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 36; i++) {
    const x = R() * W;
    const y = R() * H * 0.8;
    const L = (10 + Math.pow(R(), 2) * 70) * s;
    const col = R() < 0.5 ? '200,220,255' : '255,230,200';
    const rg = ctx.createRadialGradient(x, y, 0, x, y, L * 0.35);
    rg.addColorStop(0, `rgba(${col},1)`);
    rg.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = rg;
    ctx.fillRect(x - L, y - L, L * 2, L * 2);
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const lg = ctx.createLinearGradient(x - dx * L, y - dy * L, x + dx * L, y + dy * L);
      lg.addColorStop(0, `rgba(${col},0)`);
      lg.addColorStop(0.5, `rgba(${col},0.9)`);
      lg.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = lg;
      if (dx) ctx.fillRect(x - L, y - 0.5, L * 2, Math.max(1, s));
      else ctx.fillRect(x - 0.5, y - L, Math.max(1, s), L * 2);
    }
  }
  ctx.restore();

  // Планета с терминатором до чистого чёрного.
  const px = W * 0.8;
  const py = H * 1.02;
  const pr = H * 0.5;
  ctx.save();
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.clip();
  const surf = field(Math.ceil(pr * 2), Math.ceil(pr * 2), 2, (u, v, out) => {
    const lat = v * 10 + N.fbm(u * 3, v * 3, 4) * 3;
    const band = 0.5 + 0.5 * Math.sin(lat * 2.2);
    const n = N2.fbm(u * 12, v * 30, 4);
    out[0] = 120 + band * 90 + n * 40;
    out[1] = 90 + band * 60 + n * 30;
    out[2] = 70 + band * 40 + n * 20;
    out[3] = 255;
  });
  ctx.drawImage(surf, px - pr, py - pr, pr * 2, pr * 2);
  const lx = px - pr * 0.55;
  const ly = py - pr * 0.75;
  const shade = ctx.createRadialGradient(lx, ly, pr * 0.05, lx, ly, pr * 1.55);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(0.45, 'rgba(0,0,0,0.25)');
  shade.addColorStop(0.75, 'rgba(0,0,0,0.92)');
  shade.addColorStop(0.85, 'rgba(0,0,0,1)');
  ctx.fillStyle = shade;
  ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  ctx.restore();
  // Атмосфера.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath();
  ctx.arc(px, py, pr, Math.PI * 1.05, Math.PI * 1.62);
  ctx.strokeStyle = 'rgba(120,200,255,0.9)';
  ctx.lineWidth = 3 * s;
  ctx.shadowColor = 'rgba(80,170,255,1)';
  ctx.shadowBlur = 30 * s;
  ctx.stroke();
  ctx.restore();

  // Маленькая луна.
  const mx = W * 0.25;
  const my = H * 0.72;
  const mr = 46 * s;
  const mg = ctx.createRadialGradient(mx - mr * 0.4, my - mr * 0.4, mr * 0.1, mx, my, mr);
  mg.addColorStop(0, '#d9d4cc');
  mg.addColorStop(0.7, '#6c6760');
  mg.addColorStop(1, '#0c0b0a');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 12; i++) {
    const a = R() * Math.PI * 2;
    const d = R() * mr * 0.75;
    ctx.beginPath();
    ctx.arc(mx + Math.cos(a) * d, my + Math.sin(a) * d, (2 + R() * 8) * s, 0, Math.PI * 2);
    ctx.fill();
  }
}
