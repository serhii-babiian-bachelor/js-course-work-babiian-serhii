import { showGlobalNotification } from './global-notification.js';
import { validateEmail, showFieldError } from './form-validation.js';

// тут зберігаємо id вправи, яку оцінюємо
let currentExerciseId = null;

// рейтинг, який вибрав користувач (1..5)
let userRating = 0;

// щоб не навішати обробники двічі, якщо initRatingModal викличеться повторно
let isInitialized = false;

// кольори для активної/неактивної зірки (у мене так в макеті)
const STAR_ACTIVE = '#EEA10C';
const STAR_INACTIVE = 'rgba(244, 244, 244, 0.2)';

/**
 * Закриваємо модалку при натисканні Escape
 */
const onEscRatingPress = (e) => {
  if (e.key === 'Escape') {
    closeRatingModal();
  }
};

/**
 * Закриваємо модалку при кліку на оверлей або на кнопку закриття
 */
const onModalClick = (e) => {
  const isOverlay = e.target.classList.contains('rating-modal__overlay');
  const isCloseBtn =
    e.target.classList.contains('js-close-rating') ||
    e.target.closest('.js-close-rating');

  if (isOverlay || isCloseBtn) {
    closeRatingModal();
  }
};

/**
 * Ініціалізація модалки рейтингу:
 * - кліки по зірках
 * - submit форми
 */
export function initRatingModal() {
  if (isInitialized) return;

  const form = document.getElementById('js-rating-modal-form');
  const stars = document.querySelectorAll('.rating-modal__star');

  if (!form || !stars.length) return;

  // клік по зірці → ставимо рейтинг
  stars.forEach((star, index) => {
    star.addEventListener('click', () => {
      userRating = index + 1;

      // оновлюємо зірочки в UI
      updateStarsUI(userRating);

      // показуємо число рейтингу
      const ratingDisplay = document.getElementById('js-rating-modal-value');
      if (ratingDisplay) ratingDisplay.textContent = userRating.toFixed(1);

      // якщо в формі є hidden input для rate — записуємо і туди
      const ratingInput = document.getElementById('js-rating-input');
      if (ratingInput) ratingInput.value = String(userRating);
    });
  });

  // submit форми → валідація + відправка на сервер
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const emailInput = document.getElementById('js-rating-modal-email');
    const commentInput = document.getElementById('js-rating-modal-comment');

    if (!emailInput || !commentInput) return;

    const email = emailInput.value.trim();
    const review = commentInput.value.trim();

    // простенька перевірка email
    if (!validateEmail(email)) {
      showFieldError(emailInput, null, 'Invalid email');
      return;
    }

    // якщо користувач не вибрав зірки — можна показати повідомлення
    if (userRating === 0) {
      showGlobalNotification('Please choose rating (1-5 stars).', 'error');
      return;
    }

    const result = await submitRating(email, review);

    if (result.success) {
      showGlobalNotification('Rating submitted!', 'success');

      // true → щоб після закриття повернути модалку вправи (як у тебе було)
      closeRatingModal(true);
    } else {
      showGlobalNotification(result.error || 'Something went wrong', 'error');
    }
  });

  isInitialized = true;
}

/**
 * Відкриваємо модалку рейтингу для конкретної вправи
 */
export function openRatingModal(id) {
  currentExerciseId = id;

  const modal = document.getElementById('js-rating-modal');
  if (!modal) return;

  modal.classList.remove('is-hidden');
  document.body.style.overflow = 'hidden';

  window.addEventListener('keydown', onEscRatingPress);
  modal.addEventListener('click', onModalClick);
}

/**
 * Закриваємо модалку рейтингу
 * shouldRestoreExercise = true → якщо треба повернути модалку вправи назад
 */
export function closeRatingModal(shouldRestoreExercise = false) {
  const modal = document.getElementById('js-rating-modal');
  const exerciseModal = document.getElementById('js-exercise-modal');

  if (!modal) return;

  modal.classList.add('is-hidden');

  // якщо повертаємо exercise-modal, то scroll має залишатися заблокованим
  document.body.style.overflow = shouldRestoreExercise ? 'hidden' : '';

  window.removeEventListener('keydown', onEscRatingPress);
  modal.removeEventListener('click', onModalClick);

  // відновлюємо exercise-modal якщо треба
  if (shouldRestoreExercise && exerciseModal) {
    exerciseModal.classList.remove('is-hidden');
  }

  // чистимо стан
  resetRatingForm();
}

/**
 * Приводимо форму до "нульового" стану
 */
function resetRatingForm() {
  userRating = 0;
  updateStarsUI(0);

  const form = document.getElementById('js-rating-modal-form');
  form?.reset();

  const ratingDisplay = document.getElementById('js-rating-modal-value');
  if (ratingDisplay) ratingDisplay.textContent = '0.0';

  const ratingInput = document.getElementById('js-rating-input');
  if (ratingInput) ratingInput.value = '0';
}

/**
 * Малюємо зірочки в залежності від рейтингу
 * rating = 3 → перші 3 активні, інші сірі
 */
function updateStarsUI(rating) {
  const stars = document.querySelectorAll('.rating-modal__star svg path');

  stars.forEach((star, i) => {
    const isActive = i < rating;

    star.setAttribute('fill', isActive ? STAR_ACTIVE : STAR_INACTIVE);
    star.setAttribute('stroke', isActive ? STAR_ACTIVE : STAR_INACTIVE);
  });
}

/**
 * Відправляємо рейтинг на сервер
 * PATCH /exercises/:id/rating
 */
async function submitRating(email, review) {
  try {
    if (!currentExerciseId) {
      return { success: false, error: 'Exercise is not selected' };
    }

    const response = await fetch(
      `https://your-energy.b.goit.study/api/exercises/${currentExerciseId}/rating`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rate: userRating, email, review }),
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      // якщо бекенд повертає message — показуємо його
      throw new Error(data.message || 'Failed to submit rating');
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err?.message || 'Network error' };
  }
}
