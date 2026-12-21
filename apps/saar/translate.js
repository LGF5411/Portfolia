// Перевод — общий для островка (index.html) и окна выделения (snip.html, перевод с экрана).
// Открытый сервис MyMemory без ключа: кириллица → английский, всё остальное → русский.
// Бесплатно — несколько тысяч знаков в день с одного адреса; кончились — предлагаем Google Переводчик в мини-окне.
const LANG = { en: 'English', et: 'Estonian' };
async function translate(text) {
  const cyr = /[а-яёіїєґ]/i.test(text), english = !cyr && !foreignText(text), from = cyr ? (/[іїєґ]/i.test(text) ? 'uk' : 'ru') : english ? 'en' : 'autodetect', to = english ? 'et' : 'en';
  // Сервис принимает до 500 символов за раз — режем по предложениям и строкам.
  const parts = []; let cur = '';
  text.split(/(?<=[.!?…\n])/).forEach((piece) => {
    while (piece.length > 440) { if (cur) { parts.push(cur); cur = ''; } parts.push(piece.slice(0, 440)); piece = piece.slice(440); }
    if ((cur + piece).length > 440) { parts.push(cur); cur = ''; }
    cur += piece;
  });
  if (cur) parts.push(cur);
  const out = [];
  for (const part of parts) {
    if (!part.trim()) { out.push(part); continue; }
    const j = await (await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(part.trim())}&langpair=${from}|${to}`)).json();
    const said = j && j.responseData && j.responseData.translatedText;
    // Лимит сервис иногда сообщает не ошибкой, а “переводом”: MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS…
    if (Number(j.responseStatus) !== 200 || !said || /^MYMEMORY WARNING|^QUERY LENGTH LIMIT/i.test(said)) throw new Error(j.responseDetails || said || 'no answer');
    out.push(said + (/\n$/.test(part) ? '\n' : ' '));
  }
  return [out.join('').trim(), to];
}
// Тот же текст в Google Переводчике (сайт, в мини-окне) — когда бесплатный лимит на сегодня кончился.
function gtranslateUrl(text) {
  const to = foreignText(text) ? 'en' : 'et';
  return `https://translate.google.com/?sl=auto&tl=${to}&op=translate&text=${encodeURIComponent(String(text).slice(0, 1800))}`;
}
// Почему перевод не удался — коротко и по-человечески.
function trWhy(e) {
  return /AVAILABLE FREE|LIMIT|429/i.test(String((e && e.message) || e)) ? 'the free translation limit for today is used up' : 'no connection to the translation service';
}
