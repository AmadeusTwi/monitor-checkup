# Проверка монитора

Сайт: https://monitor-test-ru.vercel.app

Статический сайт без сборки, аналитики и cookies для проверки монитора: заливки, тени, градиенты,
чёткость, гамма, движение, сцена «Туманность» (рисуется кодом в разрешении экрана), скриншоты игр
из кадров 8K и кадры фильма Tears of Steel.

- `public/` публикуется целиком: `index.html`, `styles.css`, `js/*.js`, `img/`, `fonts/`.
- `vercel.json` задаёт каталог публикации и заголовки безопасности. CSP разрешает только iframe youtube-nocookie.com.

Локально подойдёт любой статический сервер из `public/`, например `npx serve public`.

## Изображения

Оригиналы с Wikimedia Commons уменьшены в Pillow и сохранены в WebP без потерь (проверено попиксельно):

- скриншоты 7680×4320 усреднением блоков ровно в 3 раза (`*-1440.webp`, 2560×1440) и в 4 раза (`*-1080.webp`, 1920×1080);
- кадры фильма 3840×1600 фильтром Lanczos в 1,5 раза (2560×1067) и усреднением в 2 раза (1920×800).

Сайт выбирает версию по ширине экрана в физических пикселях: от 2400 и выше берётся `-1440`, иначе `-1080`.
`img/thumb/*.jpg` содержит превью шириной 720 px на тех же условиях.

| Файл | Произведение | Авторы | Лицензия | Оригинал на Commons |
|---|---|---|---|---|
| `0ad-city` | игра 0 A.D. | Wildfire Games (игра), PantheraLeo1359531 (скриншот) | CC BY-SA 3.0 | 0 A.D. Alpha 26 Screenshot 2022.10.04 - 12.00.28.34, Han-Stadt.png |
| `0ad-palace` | игра 0 A.D. | Wildfire Games (игра), PantheraLeo1359531 (скриншот) | CC BY-SA 3.0 | 0 A.D. Alpha 26 Screenshot 2022.10.04 - 12.01.57.80, kaiserliches Ministerium.png |
| `veloren-valley` | игра Veloren | сообщество и команда Veloren (игра), PantheraLeo1359531 (скриншот) | GPLv3 | Veloren Screenshot 2023.02.09 - 16.11.00.50.png |
| `veloren-town` | игра Veloren | сообщество и команда Veloren (игра), PantheraLeo1359531 (скриншот) | GPLv3 | Veloren Screenshot 2023.02.09 - 16.12.11.63.png |
| `tos-room` | фильм Tears of Steel | (CC) Blender Foundation, mango.blender.org | CC BY 3.0 | Tears of Steel frame 04 2b.jpg |
| `tos-harbor` | фильм Tears of Steel | (CC) Blender Foundation, mango.blender.org | CC BY 3.0 | Tears of Steel frame 03 1a.jpg |
| `tos-skyline` | фильм Tears of Steel | (CC) Blender Foundation, mango.blender.org | CC BY 3.0 | Tears of Steel frame 00 1c.jpg |
| `tos-scrap` | фильм Tears of Steel | (CC) Blender Foundation, mango.blender.org | CC BY 3.0 | Tears of Steel frame 09 1a.jpg |

Уменьшенные версии распространяются на условиях лицензии оригинала.

## Шрифт

Golos Text (`public/fonts/`, подмножества кириллицы и латиницы) распространяется по SIL Open Font License 1.1,
текст лицензии лежит в `public/fonts/OFL.txt`.

## Лицензия

Код сайта (HTML, CSS, JavaScript) распространяется по лицензии MIT, см. `LICENSE`.
Изображения и шрифт распространяются на условиях своих лицензий, перечисленных выше.
