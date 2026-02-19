import { isFavorite, toggleFavorite } from './favorites.js';
import { openRatingModal } from './rating-modal.js';
import { switchToFavorites } from './exercises.js';

// Зберігаю активну вправу, яка зараз відкрита в модальному вікні
let activeExercise = null;

// Саме модальне вікно
const modal = document.getElementById('js-exercise-modal');

// Збираю всі необхідні DOM-елементи в один обʼєкт,
// щоб не робити багато document.getElementById в коді
const elements = {
  image: document.getElementById('js-exercise-modal-image'),
  title: document.getElementById('js-exercise-modal-title'),
  description: document.getElementById('js-exercise-modal-description'),
  ratingValue: document.getElementById('js-exercise-modal-rating-value'),
  starsContainer: document.getElementById('js-exercise-modal-stars'),
  favoriteBtn: document.getElementById('js-exercise-modal-favorites'),
  ratingBtn: document.getElementById('js-exercise-modal-rating-btn'),
};

// ---------------- FETCH ----------------

/**
 * Отримую дані вправи з API по id.
 * Використовую async/await і перевіряю response.ok.
 */
async function fetchExerciseById(id) {
  const response = await fetch(
    `https://your-energy.b.goit.study/api/exercises/${id}`
  );

  if (!response.ok) {
    throw new Error('Failed to fetch exercise');
  }

  return response.json();
}

// ---------------- INIT ----------------

/**
 * Ініціалізація модального вікна:
 * - закриття по кліку
 * - кнопка favorites
 * - кнопка rating
 */
export function initExerciseModal() {
  if (!modal) return;

  modal.addEventListener('click', handleModalClick);

  elements.favoriteBtn?.addEventListener('click', handleFavoriteClick);
  elements.ratingBtn?.addEventListener('click', handleRatingClick);
}

// ---------------- OPEN ----------------

/**
 * Відкриття модального вікна:
 * 1. Завантажую вправу
 * 2. Рендерю дані
 * 3. Оновлюю кнопку favorites
 * 4. Блокую скрол
 */
export async function openExerciseModal(id) {
  try {
    activeExercise = await fetchExerciseById(id);

    renderExercise(activeExercise);
    updateFavoriteUI(isFavorite(id));

    modal.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';

    window.addEventListener('keydown', handleEscKey);
  } catch (error) {
    // Якщо щось пішло не так — можна показати notification
    console.error('Error loading exercise:', error);
  }
}

// ---------------- CLOSE ----------------

/**
 * Закриття модалки:
 * - ховаю її
 * - повертаю скрол
 * - знімаю обробник Escape
 */
export function closeExerciseModal() {
  modal.classList.add('is-hidden');
  document.body.style.overflow = '';
  window.removeEventListener('keydown', handleEscKey);
}

// ---------------- RENDER ----------------

/**
 * Заповнюю всі поля модалки даними вправи
 */
function renderExercise(data) {
  elements.image.src = data.gifUrl;
  elements.title.textContent = data.name;
  elements.description.textContent = data.description;
  elements.ratingValue.textContent = data.rating.toFixed(1);

  updateDetails(data);
  updateStars(Math.round(data.rating));
}

/**
 * Оновлюю список характеристик (target, bodyPart, equipment тощо)
 */
function updateDetails(data) {
  const detailsMap = {
    target: data.target,
    'body-part': data.bodyPart,
    equipment: data.equipment,
    popular: data.popularity,
    calories: `${data.burnedCalories} / ${data.time} min`,
  };

  Object.entries(detailsMap).forEach(([key, value]) => {
    const el = document.getElementById(`js-exercise-modal-${key}`);
    if (el) el.textContent = value;
  });
}

/**
 * Оновлюю зірочки рейтингу
 */
function updateStars(rating) {
  const stars =
    elements.starsContainer.querySelectorAll('.exercise-modal__star-icon');

  stars.forEach((star, index) => {
    star.classList.toggle('is-active', index < rating);
  });
}

// ---------------- FAVORITES ----------------

/**
 * Обробник кнопки "Add to favorites"
 * Додає або видаляє вправу з localStorage
 */
function handleFavoriteClick() {
  if (!activeExercise) return;

  const wasAdded = toggleFavorite(activeExercise);
  updateFavoriteUI(wasAdded);

  // Якщо ми на сторінці favorites і видалили вправу —
  // оновлюємо список
  const isFavoritesPage =
    document.querySelector('.js-breadcrumb-current')?.style.display ===
      'none' &&
    document.querySelector('.exercises__content__header-filters')?.style
      .display === 'none';

  if (!wasAdded && isFavoritesPage) {
    switchToFavorites();
  }
}

/**
 * Оновлюю текст кнопки favorites
 */
function updateFavoriteUI(isFavorited) {
  const btnText = elements.favoriteBtn?.querySelector('.js-favorites-text');
  if (!btnText) return;

  if (isFavorited) {
    btnText.textContent = 'Remove from favorites';
    elements.favoriteBtn.classList.add('is-favorite');
  } else {
    btnText.textContent = 'Add to favorites';
    elements.favoriteBtn.classList.remove('is-favorite');
  }
}

// ---------------- RATING ----------------

/**
 * Відкриваю модалку рейтингу,
 * попередньо закривши exercise modal
 */
function handleRatingClick() {
  if (!activeExercise) return;

  closeExerciseModal();
  openRatingModal(activeExercise._id);
}

// ---------------- EVENTS ----------------

/**
 * Закриття по кліку на overlay або кнопку close
 */
function handleModalClick(e) {
  if (
    e.target.classList.contains('js-close-modal') ||
    e.target.closest('#js-exercise-modal-close')
  ) {
    closeExerciseModal();
  }
}

/**
 * Закриття по Escape
 */
function handleEscKey(e) {
  if (e.key === 'Escape') {
    closeExerciseModal();
  }
}