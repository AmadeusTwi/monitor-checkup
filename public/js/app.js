import * as P from './patterns.js';
import { sceneSpace } from './scenes.js';
import { createMotion, measureRefresh } from './motion.js';

// ---------------------------------------------------------------------------
// Реестр тестов

const GROUPS = [
  { id: 'fills', title: 'Заливки', lead: 'Битые и застрявшие пиксели, ровность подсветки, оттенок у краёв.' },
  { id: 'shadows', title: 'Тени и засветы', lead: 'Свечение в углах IPS-экрана, засветы по краям, детали на тёмном и светлом фоне.' },
  { id: 'color', title: 'Градиенты и цвет', lead: 'Полосы на плавных переходах, нейтральность серого, насыщенность и режим sRGB.' },
  { id: 'sharp', title: 'Чёткость', lead: 'Пиксельные узоры, гамма и текст. Проверяйте при масштабе 100 %.' },
  { id: 'motion', title: 'Движение', lead: 'Шлейфы за движущимися объектами, читаемость текста и частота кадров в браузере.' },
  { id: 'images', title: 'Сцены', lead: 'Скриншоты игр, снятые в 8K, и кадры фильма Tears of Steel в 4K. Под ваш экран подбирается версия шириной 2560 или 1920 пикселей.' },
];

// Подсказки: hint говорит, что сделать; good и bad описывают норму и дефект,
// чтобы их можно было узнать даже на исправном мониторе.
const FILL = {
  color: {
    hint: 'Ищите точки другого цвета. Переключите заливку и проверьте то же место.',
    good: 'Ровный цвет по всему экрану.',
    bad: 'Точка на одном и том же месте. На белом она чёрная или цветная, на чёрном светится белым, красным, зелёным или синим. Сменив заливку, проверьте то же место.',
  },
  gray: {
    hint: 'Сравните центр, углы и края.',
    good: 'Ровный серый. Лёгкое затемнение углов есть почти у всех мониторов.',
    bad: 'Заметные пятна, полосы, «грязные» разводы, розовый или зелёный оттенок у одного края. На OLED проступают контуры клавиатуры или строки состояния.',
  },
  nearBlack: {
    hint: 'Приглушите свет и сравните с чёрной заливкой (клавиша K).',
    good: 'Ровный тёмно-серый. Самый тёмный вариант (RGB 5) на IPS может почти не отличаться от чёрного, это нормально.',
    bad: 'Светлое пятно у края, которое не сдвигается, когда вы отклоняетесь, и заметно в тёмной сцене на привычной яркости.',
  },
};

const LIC = {
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/deed.ru',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/deed.ru',
  GPLv3: 'https://www.gnu.org/licenses/gpl-3.0.html',
};

const CREDIT_0AD = { author: 'Wildfire Games (игра), PantheraLeo1359531 (скриншот)', license: 'CC BY-SA 3.0', from: '7680×4320' };
const CREDIT_VELOREN = { author: 'сообщество и команда Veloren (игра), PantheraLeo1359531 (скриншот)', license: 'GPLv3', from: '7680×4320' };
const CREDIT_TOS = { author: '(CC) Blender Foundation, mango.blender.org', license: 'CC BY 3.0', from: '3840×1600' };

const commons = (file) => `https://commons.wikimedia.org/wiki/File:${file}`;

// Скриншоты: две версии, уменьшенные из оригинала в целое (или 1,5) число раз.
const WIDE = { 1440: [2560, 1440], 1080: [1920, 1080] };
const CINE = { 1440: [2560, 1067], 1080: [1920, 800] };

function shot(id, title, credit, file, sizes, hint, good, bad) {
  return { id, group: 'images', title, img: { base: id, sizes }, credit: { ...credit, source: commons(file) }, hint, good, bad };
}

const fill = (id, title, color, key, kind, extra = {}) => ({ id, group: 'fills', title, color, ...(key ? { key: `Key${key}`, keyLabel: key } : {}), ...FILL[kind], ...extra });

const TESTS = [
  fill('black', 'Чёрный', '#000000', 'K', 'color', {
    hint: 'Ищите светящиеся точки. Затем посмотрите на углы и края и слегка отклонитесь в сторону.',
    good: 'Ровный чёрный. На IPS в тёмной комнате углы слегка светятся и меняются, когда вы двигаете головой.',
    bad: 'Цветная или белая точка. Яркие пятна у кромки, которые видны при взгляде прямо и не меняются при движении головы.',
  }),
  fill('white', 'Белый', '#ffffff', 'W', 'color', {
    hint: 'Ищите тёмные точки. Сравните центр и края.',
    good: 'Ровный белый, края могут быть чуть темнее центра.',
    bad: 'Тёмная точка на одном и том же месте. Жёлтые или серые пятна, полосы.',
  }),
  fill('red', 'Красный', '#ff0000', 'R', 'color'),
  fill('green', 'Зелёный', '#00ff00', 'G', 'color'),
  fill('blue', 'Синий', '#0000ff', 'B', 'color'),
  fill('cyan', 'Голубой', '#00ffff', 'C', 'color'),
  fill('magenta', 'Пурпурный', '#ff00ff', 'M', 'color'),
  fill('yellow', 'Жёлтый', '#ffff00', 'Y', 'color'),
  fill('gray75', 'Серый 75 %', '#c0c0c0', null, 'gray'),
  fill('gray50', 'Серый 50 %', '#808080', 'A', 'gray'),
  fill('gray25', 'Серый 25 %', '#404040', null, 'gray'),

  { id: 'space', group: 'shadows', title: 'Туманность', sub: 'рисуется в разрешении экрана', render: sceneSpace, scene: true, key: 'KeyN', keyLabel: 'N',
    hint: 'Посмотрите на тёмные углы, затем на край планеты.',
    good: 'Углы чёрные или с лёгким свечением IPS. Свет на планете плавно переходит в тень.',
    bad: 'Яркие пятна вдоль кромки экрана. Тень планеты обрывается ступенями или пятнами.' },
  { id: 'black-levels', group: 'shadows', title: 'Уровни чёрного', sub: 'от 1 до 40 на фоне 0', render: P.blackLevels,
    hint: 'Приглушите свет и найдите квадрат с наименьшим числом, который ещё отличается от фона.',
    good: 'В полумраке у квадратов 2–5 уже можно заметить контур. Самые тёмные легко пропустить, это нормально.',
    bad: 'Над числами 8 и 10 виден только чёрный фон: в тёмных сценах детали пропадут. Проверьте диапазон RGB, гамму и осветление теней в меню монитора.' },
  { id: 'white-levels', group: 'shadows', title: 'Уровни белого', sub: 'от 210 до 254 на фоне 255', render: P.whiteLevels,
    hint: 'Найдите квадрат с наибольшим числом, который ещё отличается от белого фона.',
    good: 'Квадрат 250 ещё виден, у 253 контур может едва угадываться.',
    bad: 'Даже 240 и 244 белые, как фон: облака и снег теряют фактуру. Проверьте диапазон RGB и попробуйте снизить контраст.' },
  { id: 'nb10', group: 'shadows', title: 'Почти чёрный', sub: 'RGB 26', color: '#1a1a1a', ...FILL.nearBlack },
  { id: 'nb5', group: 'shadows', title: 'Почти чёрный', sub: 'RGB 13', color: '#0d0d0d', ...FILL.nearBlack },
  { id: 'nb2', group: 'shadows', title: 'Почти чёрный', sub: 'RGB 5', color: '#050505', ...FILL.nearBlack },

  { id: 'grad-gray', group: 'color', title: 'Серый градиент', sub: 'плавный, 32 и 16 ступеней', render: P.gradGray,
    hint: 'Посмотрите на плавный переход вверху. Ступени внизу нарисованы специально.',
    good: 'Плавный нейтральный переход. Еле заметные ступеньки допустимы.',
    bad: 'В верхней половине резкие вертикальные полосы или розовые и зелёные участки. Внизу несколько соседних ступеней слились в одну.' },
  { id: 'grad-dark', group: 'color', title: 'Градиент теней', sub: 'от 0 до 48', render: P.gradDark,
    hint: 'Приглушите свет и посмотрите на переход от чёрного к тёмно-серому.',
    good: 'Серый светлеет слева направо без цветных пятен. Тонкие ступени здесь ожидаемы, особенно в нижней половине.',
    bad: 'Цветные пятна, резкие скачки или широкая полоса слева, слившаяся с чёрным.' },
  { id: 'grad-rgb', group: 'color', title: 'Цветные градиенты', render: P.gradRGB,
    hint: 'Проследите за каждой полосой слева направо.',
    good: 'Каждая полоса плавно светлеет и не меняет оттенок.',
    bad: 'Резкие ступени. Красный уходит в оранжевый, синий в фиолетовый.' },
  { id: 'grad-hue', group: 'color', title: 'Спектр', render: P.gradHue,
    hint: 'Проследите переходы между цветами.',
    good: 'Цвета перетекают друг в друга плавно.',
    bad: 'Резкие границы или широкие участки одного плоского цвета.' },
  { id: 'color-bars', group: 'color', title: 'Полосы и тона кожи', render: P.colorBars,
    hint: 'Посмотрите на ступени внизу, затем сравните образцы кожи справа вверху в обычном режиме и в sRGB.',
    good: 'Внизу различимы границы цветных ступеней. Справа вверху шесть разных оттенков кожи, от светло-персикового до тёмно-коричневого.',
    bad: 'Яркие ступени внизу слились. Образцы кожи заметно рыжее, чем в режиме sRGB: так монитор перенасыщает лица.' },

  { id: 'pixel-grid', group: 'sharp', title: 'Пиксельные узоры', sub: 'тонкие линии и клетки', render: P.pixelGrid, pixel: true,
    hint: 'Рассмотрите клетки и линии вблизи, затем отойдите на пару шагов. Кольца справа внизу рябят специально.',
    good: 'Клетки и линии ровные, издалека однородно серые. Жёлтая рамка видна со всех сторон.',
    bad: 'В верхнем ряду вместо прямых линий волны или широкие полосы: проверьте разрешение и масштаб. Двойной контур у линий: уменьшите резкость в меню.' },
  { id: 'gamma', group: 'sharp', title: 'Гамма', sub: 'ориентир около 2,2', render: P.gamma, pixel: true,
    hint: 'Прищурьтесь и найдите образец, у которого серый центр сливается с полосками.',
    good: 'У образца 2,2 серый центр почти исчезает на фоне полосок.',
    bad: 'Сливается 1,8 (картинка блёклая) или 2,6 (тени слишком тёмные). Проверьте режим гаммы в меню монитора.' },
  { id: 'text', group: 'sharp', title: 'Текст', sub: 'буквы и цифры от 10 до 24 пикс.', html: buildText,
    hint: 'Посмотрите на мелкие буквы на тёмном и светлом фоне.',
    good: 'С обычного места соседние буквы видны раздельно, на белом и на тёмном фоне одинаково.',
    bad: 'Вторая кромка у букв или цветная кайма, заметная с обычного места. Проверьте резкость в меню монитора и сглаживание шрифтов в системе.' },

  { id: 'motion', group: 'motion', title: 'Шлейфы и пропуски кадров', sub: 'скорость стрелками ↑ ↓', anim: 'ghost',
    hint: 'Следите глазами за блоком на трёх фонах и переключайте режимы отклика в меню монитора.',
    good: 'Блок движется ровно, белая рамка узнаётся на всех трёх фонах. За ней допустим короткий мягкий след.',
    bad: 'За рамкой тянется размытая копия: поднимите режим отклика на шаг. Резкая светлая или тёмная каёмка у рамки: верните шаг назад.' },
  { id: 'motion-text', group: 'motion', title: 'Текст в движении', sub: 'читаемость', anim: 'text',
    hint: 'Следите глазами за одной строкой. Меняйте скорость стрелками ↑ и ↓.',
    good: 'На средней скорости строку можно прочитать.',
    bad: 'Буквы расплываются в кашу в любом режиме отклика.' },

  shot('0ad-city', 'Китайский город, 0 A.D.', CREDIT_0AD, '0_A.D._Alpha_26_Screenshot_2022.10.04_-_12.00.28.34,_Han-Stadt.png', WIDE,
    'Нажимайте Z до режима «пиксель в пиксель». Посмотрите на дома в центре и на чёрную область у левого края.',
    'У домов чёткие контуры, чёрная область без отдельных пятен.',
    'У левого края отдельное светлое пятно (проверьте это место на чёрной заливке). У крыш двойные или мыльные контуры.'),
  shot('0ad-palace', 'Дворец, 0 A.D.', CREDIT_0AD, '0_A.D._Alpha_26_Screenshot_2022.10.04_-_12.01.57.80,_kaiserliches_Ministerium.png', WIDE,
    'Рассмотрите светлый песок и тёмную черепицу.',
    'На песке видны следы и фактура, в тени под стенами различимы детали.',
    'Песок превращается в плоское светлое пятно, черепица сливается в чёрное.'),
  shot('veloren-valley', 'Долина, Veloren', CREDIT_VELOREN, 'Veloren_Screenshot_2023.02.09_-_16.11.00.50.png', WIDE,
    'Сравните листву в обычном режиме и в sRGB, если он есть.',
    'Зелень разных оттенков, дымка плавная.',
    'Зелень однообразно-кислотная, в дымке видны ступени.'),
  shot('veloren-town', 'Городок, Veloren', CREDIT_VELOREN, 'Veloren_Screenshot_2023.02.09_-_16.12.11.63.png', WIDE,
    'Следите за красными крышами при смене режима изображения.',
    'Вдали различимы красные и коричневые крыши. На снегу видны белые ступени и голубые тени, так задумано в кадре.',
    'Соседние красные и коричневые крыши кажутся одного цвета. Сравните их в обычном режиме и в sRGB.'),
  shot('tos-room', 'Заросшая комната, Tears of Steel', CREDIT_TOS, 'Tears_of_Steel_frame_04_2b.jpg', CINE,
    'Посмотрите на кирпичи и листья вдали от ламп.',
    'В тени различима фактура кирпича и листьев.',
    'Справа от людей тёмные кирпичи слились в одно пятно, швов не видно. Сверьтесь с тестом «Уровни чёрного».'),
  shot('tos-harbor', 'Город в синей дымке, Tears of Steel', CREDIT_TOS, 'Tears_of_Steel_frame_03_1a.jpg', CINE,
    'Посмотрите на небо, затем на крыши на переднем плане.',
    'Небо плавное, крыши детальные.',
    'На небе полосы или кольца.'),
  shot('tos-skyline', 'Луч над промзоной, Tears of Steel', CREDIT_TOS, 'Tears_of_Steel_frame_00_1c.jpg', CINE,
    'Проследите, как луч растворяется в дымке.',
    'Переход от луча к дымке плавный, здания внизу различимы.',
    'Вокруг луча ступени, низ кадра сливается в тёмное пятно.'),
  shot('tos-scrap', 'Свалка роботов, Tears of Steel', CREDIT_TOS, 'Tears_of_Steel_frame_09_1a.jpg', CINE,
    'Рассмотрите края металлических деталей.',
    'Контуры чёткие, без обводки.',
    'Светлые или тёмные ореолы вокруг контуров: уменьшите резкость в меню монитора.'),
];

const byId = new Map(TESTS.map((t) => [t.id, t]));
const byKey = new Map(TESTS.filter((t) => t.key).map((t) => [t.key, t]));

// Версия скриншота под экран: 2560 пикселей для QHD и больше, иначе 1920.
const physW = Math.round(screen.width * (window.devicePixelRatio || 1));
const VARIANT = physW >= 2400 ? 1440 : 1080;
for (const t of TESTS) {
  if (!t.img) continue;
  const [w, h] = t.img.sizes[VARIANT];
  Object.assign(t.img, { src: `img/${t.img.base}-${VARIANT}.webp`, thumb: `img/thumb/${t.img.base}.jpg`, w, h });
  t.sub = `${w}×${h}`;
}

function buildText() {
  const root = el('div', 'text-test');
  const sample = 'Съешь же ещё этих мягких французских булок, да выпей чаю. The quick brown fox jumps over the lazy dog. 0123456789';
  for (const theme of ['dark', 'light']) {
    const col = el('div', `text-col ${theme}`);
    for (const size of [10, 11, 12, 13, 14, 16, 18, 20, 24]) {
      const p = el('p', null, `${size} пикс. ${sample}`);
      p.style.fontSize = `${size}px`;
      col.append(p);
    }
    col.append(el('p', 'serif', 'С засечками, 13 пикс. Ёжик в тумане, 1Il|O0 {}[]()'));
    col.append(el('p', 'mono', 'Моноширинный, 13 пикс. Ёжик в тумане, 1Il|O0 {}[]()'));
    const c = el('p', 'colored');
    c.append(el('span', null, 'Красный на синем'), el('span', null, 'Синий на красном'), el('span', null, 'Зелёный на пурпурном'));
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
    li.append(a, `. Авторы: ${c.author}. Лицензия `, lic, `. Размер оригинала ${c.from}.`);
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
    k.title = `Клавиша ${t.keyLabel}`;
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
      ctx.fillText('Съешь же ещё этих мягких булок', -i * 40 - 10, Math.round(i * rh + rh / 2));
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
      ctx.fillText('Ёжик в тумане', 16, y);
      ctx.fillStyle = '#000';
      ctx.fillText('Ёжик в тумане', half + 16, y);
      return y + size * 1.45;
    }, 22);
  }
}

// ---------------------------------------------------------------------------
// Видео: плеер YouTube загружается только по нажатию.

const VIDEOS = [
  { id: 'UXqq0ZvbOnk', title: 'Charge', by: 'Blender Studio', what: 'Рассмотрите детали в тёмных сценах и движение на фоне снега.' },
  { id: 'WhWc3b3KhnY', title: 'Spring', by: 'Blender Studio', what: 'Посмотрите, плавно ли меняется цвет в тумане и нет ли в нём полос.' },
  { id: 'R6MlUcmOul8', title: 'Tears of Steel', by: 'Blender Foundation', what: 'Тёмные сцены с яркими источниками света и мелкими деталями.' },
  { id: 'aqz-KE-bpKQ', title: 'Big Buck Bunny, 4K 60 кадров/с', by: 'Blender Foundation', what: '60 кадров в секунду. Следите за движением и рассмотрите шерсть и траву.' },
  { id: 'LXb3EKWsInQ', title: 'Costa Rica in 4K 60fps HDR', by: 'Jacob и Katie Schwarz', what: 'Листва, птицы и насыщенная зелень. На мониторе без HDR YouTube покажет обычную версию.' },
];

function buildVideos() {
  const list = $('#video-list');
  for (const v of VIDEOS) {
    const card = el('article', 'video');
    const frame = el('div', 'video-frame');
    const btn = el('button', 'video-load');
    btn.type = 'button';
    btn.append(el('span', null, 'Загрузить плеер'));
    btn.setAttribute('aria-label', `Загрузить плеер YouTube: ${v.title}`);
    btn.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${v.id}?rel=0&playsinline=1&autoplay=1`;
      f.title = `${v.title} на YouTube`;
      f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.replaceChildren(f);
      f.focus();
    });
    frame.append(btn);
    const link = el('a', null, 'Смотреть на YouTube');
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
    flash('Браузер не включил полный экран. Нажмите F11 (Windows) или ⌃⌘F (macOS).');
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
  if (d === 1) return 'Одному пикселю страницы соответствует один пиксель экрана.';
  if (Number.isInteger(d)) return 'Узор рисуется в физических пикселях экрана.';
  return 'Если тонкие линии размыты, сбросьте масштаб браузера до 100 % и проверьте масштаб в настройках системы.';
}

function makeCanvas(W, H, cssW, cssH) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  c.style.width = `${cssW}px`;
  c.style.height = `${cssH}px`;
  return c;
}

const SCENE_NOTE = 'Сцена нарисована браузером в размере окна, без сжатия.';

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
    meta.push(`Цвет ${t.color.toUpperCase()}. Переключайте тесты стрелками ← и →.`);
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
          flash('Не удалось показать тест. Обновите страницу и попробуйте ещё раз.', 8000);
          return;
        }
        if (t.scene) {
          sceneCache.set(key, c);
          if (sceneCache.size > 4) sceneCache.delete(sceneCache.keys().next().value);
          if (hudMsg.textContent.startsWith('Сцена рисуется')) hudMsg.hidden = true;
        }
      };
      if (t.scene) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, W, H);
        hudMsg.textContent = 'Сцена рисуется…';
        hudMsg.hidden = false;
        // Даём браузеру показать сообщение перед тяжёлой отрисовкой.
        requestAnimationFrame(() => setTimeout(() => {
          if (state.current === t && c.isConnected) draw();
        }, 30));
      } else draw();
    }
    if (t.scene) meta.push(`${SCENE_NOTE} Размер ${W}×${H} пикс.`);
    if (t.pixel) meta.push(scaleNote());
  } else if (t.anim) {
    const c = makeCanvas(W, H, cssW, cssH);
    content.append(c);
    anim = createMotion(c, t.anim, state);
    anim.start();
    meta.push('Число кадров вверху считает браузер, обычно оно близко к частоте монитора. Если оно заметно ниже, закройте другие вкладки и откройте тест заново.');
  } else if (t.html) {
    content.append(t.html());
    content.className = 'scroll';
  } else if (t.img) {
    const im = new Image();
    im.decoding = 'async';
    im.alt = t.title;
    im.draggable = false;
    im.src = t.img.src;
    hudMsg.textContent = 'Изображение загружается…';
    hudMsg.hidden = false;
    im.onload = () => {
      if (state.current !== t) return;
      if (hudMsg.textContent.startsWith('Изображение загружается')) hudMsg.hidden = true;
    };
    im.onerror = () => {
      if (state.current !== t) return;
      flash('Изображение не загрузилось. Проверьте соединение или откройте оригинал по ссылке «Источник».', 8000);
    };
    content.append(im);
    applyImgMode(im, t);
    const c = t.credit;
        meta.push(`Кадр ${t.img.w}×${t.img.h}, окно ${W}×${H}. Масштаб «${modeName()}», клавиша Z меняет его. Авторы: ${c.author}.`);
  }

  hudTitle.textContent = t.color && t.sub ? `${t.title}, ${t.sub}` : t.title;
  hudHint.textContent = t.hint || '';
  verdict(hudGood, 'Норма', t.good);
  verdict(hudBad, 'Плохо', t.bad);
  hudMeta.replaceChildren(meta.join(' '));
  if (t.credit) {
    const a = el('a', null, `Источник, ${t.credit.license}`);
    a.href = t.credit.source;
    a.target = '_blank';
    a.rel = 'noopener';
    hudMeta.append(' ', a);
  }
  $('#btn-zoom').hidden = !t.img;
  $('#hud-pos').textContent = `${TESTS.indexOf(t) + 1} из ${TESTS.length}`;
}

function modeName() {
  return { fit: 'вписать', fill: 'заполнить', '1:1': 'пиксель в пиксель' }[state.imgMode];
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
  flash(`Масштаб: ${modeName()}`, 1800);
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
  const parts = [`Экран около ${Math.round(screen.width * dpr)}×${Math.round(screen.height * dpr)} пикс. по данным браузера`];
  if (matchMedia('(color-gamut: p3)').matches) parts.push('поддерживается охват P3');
  if (matchMedia('(dynamic-range: high)').matches) parts.push('поддерживается HDR');
  const out = $('#screen-info');
  out.textContent = `${parts.join(', ')}. Частота кадров измеряется…`;
  const hz = await measureRefresh();
  out.textContent = `${parts.join(', ')}. ${hz ? `Браузер обновляет кадр примерно ${Math.round(hz)} раз в секунду` : 'Частоту кадров измерить не удалось, её покажет тест «Шлейфы»'}.`;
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
    flash('Нажмите F, чтобы развернуть тест на весь экран. Esc закрывает его.', 5000);
  }
}
