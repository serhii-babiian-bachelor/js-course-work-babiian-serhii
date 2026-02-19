import { loadExerciseCards, initSearch, initCardsEventListener, initFilters } from './js/exercises.js';
import { initExerciseModal } from './js/exercise-modal.js';
import { initRatingModal } from './js/rating-modal.js';
import { initGlobalNotification, showGlobalNotification } from './js/global-notification.js';
import { showFieldError, validateEmail } from './js/form-validation.js';
import { initHeader } from './js/header.js';
import { displayQuote } from './js/quote.js';

/**
 * Точка входу в додаток.
 * Чекаємо поки DOM повністю завантажиться,
 * і тільки тоді підключаємо логіку та обробники.
 */
document.addEventListener('DOMContentLoaded', () => {
  // header + меню
  initHeader();

  // цитата дня (кешується в localStorage)
  displayQuote();

  // глобальні повідомлення (success/error)
  initGlobalNotification();

  // модалки (вправа + рейтинг)
  initExerciseModal();
  initRatingModal();

  // пошук + кліки по карточках + фільтри
  initSearch();
  initCardsEventListener();
  initFilters();

  // стартове завантаження категорій
  loadExerciseCards('Muscles', 1);

  // підписка на новини
  initSubscribeForm();
});

/**
 * Ініціалізація форми підписки (newsletter).
 * Виношу в окрему функцію, щоб main.js був читабельнішим.
 */
function initSubscribeForm() {
  const subscribeForm = document.getElementById('js-subscribe-form');
  const subscribeInput = document.getElementById('subscribeEmail');
  const subscribeError = document.getElementById('js-subscribe-error');

  // якщо на сторінці нема цієї форми — просто виходимо
  if (!subscribeForm || !subscribeInput) return;

  subscribeForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = subscribeInput.value.trim();

    // проста валідація email
    if (!validateEmail(email)) {
      showFieldError(subscribeInput, subscribeError, 'Please enter a valid email address');
      return;
    }

    const result = await subscribeToNewsletter(email);

    if (result.success) {
      showGlobalNotification('Thank you for subscribing!', 'success');
      subscribeForm.reset();
    } else {
      showGlobalNotification(result.error || 'Subscription failed', 'error');
    }
  });
}

/**
 * Відправка email на backend.
 * POST /subscription
 */
async function subscribeToNewsletter(email) {
  try {
    const response = await fetch('https://your-energy.b.goit.study/api/subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    // інколи бек може повернути не-JSON при помилках,
    // тому парсимо обережно
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || 'Subscription failed');
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err?.message || 'Network error' };
  }
}
