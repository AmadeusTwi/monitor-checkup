// На Vercel корень перенаправляется по Accept-Language ещё до загрузки страницы (см. vercel.json).
// Этот скрипт нужен, когда сайт открыт без этих правил, например с локального сервера.
(() => {
  const langs = navigator.languages || [navigator.language || ''];
  const ru = (langs[0] || '').toLowerCase().startsWith('ru');
  location.replace(ru ? '/ru' : '/en');
})();
