// Язык страницы берётся из <html lang>: /en и /ru — две статические страницы с общим кодом.
export const LANG = document.documentElement.lang.startsWith('ru') ? 'ru' : 'en';

const mod = LANG === 'ru' ? await import('./strings/ru.js') : await import('./strings/en.js');
export const S = mod.default;
