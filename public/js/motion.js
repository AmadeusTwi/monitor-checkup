// Тесты движения: шлейфы/овердрайв, пропуски кадров, читаемость текста в движении.

export const SPEEDS = [240, 480, 720, 960, 1200, 1440, 1920]; // CSS-пикселей в секунду

function median(arr) {
  const a = arr.slice().sort((x, y) => x - y);
  return a.length ? a[Math.floor(a.length / 2)] : 0;
}

export function createMotion(canvas, mode, state) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const deltas = [];
  let raf = 0;
  let last = 0;
  let x = 0;
  let frame = 0;
  let shownHz = 0;
  let shownJitter = 0;
  let lastStat = 0;
  let paused = false;

  function stats(now) {
    if (now - lastStat < 500 || deltas.length < 10) return;
    lastStat = now;
    const m = median(deltas);
    shownHz = m > 0 ? 1000 / m : 0;
    const dev = deltas.map((d) => Math.abs(d - m));
    shownJitter = median(dev);
  }

  function drawObject(ox, oy, k) {
    const w = Math.round(150 * k);
    const h = Math.round(84 * k);
    ctx.fillStyle = '#fff';
    ctx.fillRect(ox, oy, w, h);
    ctx.fillStyle = '#000';
    ctx.fillRect(ox + Math.round(6 * k), oy + Math.round(6 * k), w - Math.round(12 * k), h - Math.round(12 * k));
    // Цветная полоса и «глаза» для оценки шлейфа по цветам.
    ctx.fillStyle = '#19e0ff';
    ctx.fillRect(ox + Math.round(14 * k), oy + Math.round(16 * k), Math.round(40 * k), Math.round(14 * k));
    ctx.fillStyle = '#ff2bd6';
    ctx.fillRect(ox + Math.round(62 * k), oy + Math.round(16 * k), Math.round(40 * k), Math.round(14 * k));
    ctx.fillStyle = '#ffe14a';
    ctx.fillRect(ox + Math.round(110 * k), oy + Math.round(16 * k), Math.round(26 * k), Math.round(14 * k));
    // Вертикальные линии 1 и 2 физических пикселя.
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 8; i++) ctx.fillRect(ox + Math.round(14 * k) + i * 4, oy + Math.round(40 * k), 1, Math.round(30 * k));
    for (let i = 0; i < 6; i++) ctx.fillRect(ox + Math.round(60 * k) + i * 8, oy + Math.round(40 * k), 2, Math.round(30 * k));
    ctx.font = `600 ${Math.round(22 * k)}px "Golos Text", system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillText('Гц', ox + Math.round(110 * k), oy + Math.round(56 * k));
  }

  function drawFrameStrip(y, h, W) {
    const n = Math.max(30, Math.min(360, Math.round(shownHz || 60)));
    const cw = W / n;
    ctx.fillStyle = '#111';
    ctx.fillRect(0, y, W, h);
    const idx = frame % n;
    ctx.fillStyle = '#2a2a2a';
    for (let i = 0; i < n; i += 10) ctx.fillRect(Math.round(i * cw), y, 1, h);
    ctx.fillStyle = '#fff';
    ctx.fillRect(Math.round(idx * cw), y, Math.max(1, Math.round(cw) - 1), h);
  }

  // Строки заголовка: на узком экране текст переносится на вторую строку.
  function headerLines(W, k, dpr) {
    const speed = SPEEDS[state.speedIdx];
    const pxPerFrame = shownHz ? (speed * dpr) / shownHz : 0;
    const hz = shownHz ? `${Math.round(shownHz)} кадров в секунду` : 'идёт замер…';
    const step = shownHz ? `, сдвиг ${pxPerFrame.toFixed(1).replace('.', ',')} пикс. за кадр` : '';
    const a = `Браузер: ${hz}. Скорость ${speed} пикс./с${step} (↑ и ↓).`;
    const b = paused ? 'P продолжает движение.' : 'P ставит на паузу.';
    ctx.font = `500 ${Math.round(15 * k)}px "Golos Text", system-ui, sans-serif`;
    const maxW = W - 24 * k;
    const lines = [];
    let line = '';
    for (const w of `${a} ${b}`.split(' ')) {
      const t = line ? `${line} ${w}` : w;
      if (line && ctx.measureText(t).width > maxW) {
        lines.push(line);
        line = w;
      } else line = t;
    }
    lines.push(line);
    return lines;
  }

  function headerHeight(lines, k) {
    return Math.round((18 + 22 * lines.length) * k);
  }

  function header(W, k, lines) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, headerHeight(lines, k));
    ctx.font = `500 ${Math.round(15 * k)}px "Golos Text", system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#bbb';
    lines.forEach((l, i) => ctx.fillText(l, Math.round(12 * k), Math.round((20 + 22 * i) * k)));
  }

  function drawGhosting(W, H, dpr, k) {
    const lines = headerLines(W, k, dpr);
    const top = headerHeight(lines, k);
    const stripH = Math.round(26 * k);
    const laneH = Math.floor((H - top - stripH) / 3);
    const bgs = ['#202020', '#808080', '#d0d0d0'];
    const objW = Math.round(150 * k);
    const objH = Math.round(84 * k);
    for (let i = 0; i < 3; i++) {
      const y = top + i * laneH;
      ctx.fillStyle = bgs[i];
      ctx.fillRect(0, y, W, laneH);
      const ox = Math.round(((x % (W + objW)) + W + objW) % (W + objW)) - objW;
      drawObject(ox, y + Math.round((laneH - objH) / 2), k);
    }
    drawFrameStrip(H - stripH, stripH, W);
    header(W, k, lines);
  }

  const phrase = 'Съешь же ещё этих мягких французских булок, да выпей чаю. The quick brown fox jumps over the lazy dog 0123456789. ';

  function drawText(W, H, dpr, k) {
    const lines = headerLines(W, k, dpr);
    const top = headerHeight(lines, k);
    const rows = [
      ['#000', '#fff', 14], ['#000', '#ddd', 18], ['#000', '#ffd54a', 24],
      ['#fff', '#000', 14], ['#fff', '#222', 18], ['#1b2a4a', '#9fe0ff', 24],
    ];
    const rh = Math.floor((H - top) / rows.length);
    rows.forEach(([bg, fg, size], i) => {
      const y = top + i * rh;
      ctx.fillStyle = bg;
      ctx.fillRect(0, y, W, rh);
      ctx.fillStyle = fg;
      ctx.font = `500 ${Math.round(size * dpr)}px "Golos Text", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(phrase).width;
      const dir = i % 2 ? 1 : -1;
      const off = (((dir * x) % tw) + tw) % tw;
      for (let tx = -off; tx < W; tx += tw) ctx.fillText(phrase, Math.round(tx), y + Math.round(rh / 2));
    });
    header(W, k, lines);
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dpr = state.dpr;
    const W = canvas.width;
    const H = canvas.height;
    const k = Math.max(1, dpr, Math.min(W, H) / 1080);
    if (last) {
      const dt = now - last;
      if (dt > 0 && dt < 250) {
        deltas.push(dt);
        if (deltas.length > 240) deltas.shift();
      }
      stats(now);
      // Сдвиг квантуем по кадрам: при ровной частоте объект двигается одинаковыми шагами,
      // а пропущенный кадр виден как рывок.
      const m = median(deltas) || dt;
      const frames = Math.max(1, Math.round(dt / m));
      if (!paused) {
        x += (SPEEDS[state.speedIdx] * dpr * m * frames) / 1000;
        frame += frames;
      }
    }
    last = now;
    if (mode === 'text') drawText(W, H, dpr, k);
    else drawGhosting(W, H, dpr, k);
  }

  return {
    start() {
      last = 0;
      raf = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(raf);
    },
    key(code) {
      if (code === 'ArrowUp') {
        state.speedIdx = Math.min(SPEEDS.length - 1, state.speedIdx + 1);
        return true;
      }
      if (code === 'ArrowDown') {
        state.speedIdx = Math.max(0, state.speedIdx - 1);
        return true;
      }
      if (code === 'KeyP') {
        paused = !paused;
        return true;
      }
      return false;
    },
  };
}

// Короткий замер частоты обновления для главной страницы.
export function measureRefresh(ms = 1200) {
  return new Promise((resolve) => {
    const d = [];
    let last = 0;
    const t0 = performance.now();
    // В фоновой вкладке requestAnimationFrame не вызывается — не ждём вечно.
    const timer = setTimeout(() => resolve(0), ms + 2000);
    function f(now) {
      if (last) d.push(now - last);
      last = now;
      if (now - t0 < ms) requestAnimationFrame(f);
      else {
        clearTimeout(timer);
        resolve(d.length > 10 ? 1000 / median(d) : 0);
      }
    }
    requestAnimationFrame(f);
  });
}
