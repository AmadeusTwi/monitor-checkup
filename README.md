# Monitor checkup

Site: https://monitor-checkup.vercel.app ([English](https://monitor-checkup.vercel.app/en), [Русский](https://monitor-checkup.vercel.app/ru))

Full-screen tests for checking a monitor before you buy it or when it arrives: dead and stuck pixels,
backlight bleed and IPS glow, shadow and highlight detail, gradients and color, gamma, sharpness, motion
trails, game screenshots captured at 8K and frames from the film Tears of Steel. Every test says what a
normal panel looks like and what a defect looks like, so you can judge the result even on a good monitor.

A static site with no build step, sign-up, analytics or cookies.

## Structure

- `public/` is published as is.
  - `en/index.html` and `ru/index.html` are the two language versions of the page.
  - `index.html` is a fallback for the root. On Vercel, `/` redirects to `/ru` when the browser's first
    language is Russian and to `/en` otherwise (see `vercel.json`).
  - `js/app.js` is the test registry and the full-screen viewer; `js/patterns.js`, `js/motion.js` and
    `js/scenes.js` draw the tests.
  - `js/strings/en.js` and `js/strings/ru.js` hold every piece of text used by the scripts. Both files
    have the same keys.
- `vercel.json` sets the output directory, redirects and security headers. The CSP allows only
  youtube-nocookie.com iframes.

To run it locally, serve `public/` with any static server, for example `npx serve public`, and open
`/en` or `/ru`.

## Images

The originals from Wikimedia Commons were downscaled with Pillow and saved as lossless WebP
(verified pixel for pixel):

- 7680×4320 screenshots, averaged in blocks of exactly 3 (`*-1440.webp`, 2560×1440) and 4 (`*-1080.webp`, 1920×1080);
- 3840×1600 film frames, Lanczos by 1.5 (2560×1067) and averaged by 2 (1920×800).

The site picks a version by screen width in physical pixels: 2400 or wider gets `-1440`, otherwise `-1080`.
`img/thumb/*.jpg` holds 720 px wide previews under the same terms.

| File | Work | Authors | License | Original on Commons |
|---|---|---|---|---|
| `0ad-city` | game 0 A.D. | Wildfire Games (game), PantheraLeo1359531 (screenshot) | CC BY-SA 3.0 | 0 A.D. Alpha 26 Screenshot 2022.10.04 - 12.00.28.34, Han-Stadt.png |
| `0ad-palace` | game 0 A.D. | Wildfire Games (game), PantheraLeo1359531 (screenshot) | CC BY-SA 3.0 | 0 A.D. Alpha 26 Screenshot 2022.10.04 - 12.01.57.80, kaiserliches Ministerium.png |
| `veloren-valley` | game Veloren | Veloren community and team (game), PantheraLeo1359531 (screenshot) | GPLv3 | Veloren Screenshot 2023.02.09 - 16.11.00.50.png |
| `veloren-town` | game Veloren | Veloren community and team (game), PantheraLeo1359531 (screenshot) | GPLv3 | Veloren Screenshot 2023.02.09 - 16.12.11.63.png |
| `tos-room` | film Tears of Steel | (CC) Blender Foundation, mango.blender.org | CC BY 3.0 | Tears of Steel frame 04 2b.jpg |
| `tos-harbor` | film Tears of Steel | (CC) Blender Foundation, mango.blender.org | CC BY 3.0 | Tears of Steel frame 03 1a.jpg |
| `tos-skyline` | film Tears of Steel | (CC) Blender Foundation, mango.blender.org | CC BY 3.0 | Tears of Steel frame 00 1c.jpg |
| `tos-scrap` | film Tears of Steel | (CC) Blender Foundation, mango.blender.org | CC BY 3.0 | Tears of Steel frame 09 1a.jpg |

The downscaled versions are distributed under the license of the original.

## Font

Golos Text (`public/fonts/`, Cyrillic and Latin subsets) is distributed under the SIL Open Font License 1.1.
The license text is in `public/fonts/OFL.txt`.

## License

The site code (HTML, CSS, JavaScript) is released under the MIT license, see `LICENSE`.
Images and the font are distributed under their own licenses listed above.

---

## По-русски

Полноэкранные тесты для проверки монитора перед покупкой или после доставки: битые пиксели, засветы и
свечение IPS, тени и света, градиенты и цвет, гамма, чёткость, шлейфы, скриншоты игр из кадров 8K и
кадры фильма Tears of Steel. У каждого теста есть описание нормы и дефекта, поэтому результат можно
оценить даже на исправном мониторе. Русская версия: https://monitor-checkup.vercel.app/ru.

Тексты для скриптов лежат в `public/js/strings/ru.js`, разметка страницы в `public/ru/index.html`.
Код распространяется по лицензии MIT, изображения и шрифт по своим лицензиям из таблицы выше.
