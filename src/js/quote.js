// Ключ для localStorage — тут кешуємо цитату на поточний день
const QUOTE_KEY = 'quote-data';

/**
 * Показує цитату на сторінці (quote + author).
 * Логіка така:
 * 1) пробуємо взяти цитату з кешу (localStorage) якщо вона за сьогодні
 * 2) якщо кешу немає/не сьогодні — тягнемо з API
 * 3) зберігаємо в кеш і показуємо
 */
export async function displayQuote() {
  const quoteText = document.getElementById('js-exercises-quote-text');
  const quoteAuthor = document.getElementById('js-exercises-quote-author');

  // якщо елементів немає — просто нічого не робимо
  if (!quoteText || !quoteAuthor) return;

  const data = await getQuote();

  // якщо дані отримали — оновлюємо DOM
  if (data) {
    quoteText.textContent = data.quote || '';
    quoteAuthor.textContent = data.author || '';
  }
}

/**
 * Отримує цитату:
 * - спочатку перевіряє кеш в localStorage на сьогодні
 * - якщо кеш не підходить, робить запит на API
 * - якщо API впав, повертає те що було в кеші (як fallback)
 */
async function getQuote() {
  const today = new Date().toDateString();

  // читаємо кеш обережно, бо JSON може бути "битий"
  const cached = readCachedQuote();

  // якщо в кеші є цитата і вона за сьогодні — повертаємо її
  if (cached && cached.date === today) {
    return cached;
  }

  try {
    const response = await fetch('https://your-energy.b.goit.study/api/quote');

    // якщо сервер повернув помилку (404/500) — кидаємо помилку
    if (!response.ok) throw new Error('Failed to fetch quote');

    const data = await response.json();

    // додаємо дату, щоб знати що це цитата саме за сьогодні
    const quoteData = { ...data, date: today };

    localStorage.setItem(QUOTE_KEY, JSON.stringify(quoteData));
    return quoteData;
  } catch (err) {
    // якщо API не працює — повертаємо старий кеш (якщо він був)
    return cached;
  }
}

/**
 * Безпечне читання кешу з localStorage.
 * Якщо JSON зламався — очищаємо ключ і повертаємо null.
 */
function readCachedQuote() {
  try {
    const raw = localStorage.getItem(QUOTE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);

    // мінімальна перевірка що структура схожа на правду
    if (!parsed || typeof parsed !== 'object') return null;

    return parsed;
  } catch (error) {
    localStorage.removeItem(QUOTE_KEY);
    return null;
  }
}
