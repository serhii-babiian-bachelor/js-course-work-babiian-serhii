import { isFavorite, toggleFavorite } from './favorites.js';
import { openRatingModal } from './rating-modal.js';
import { switchToFavorites } from './exercises.js';

let activeExercise = null;

const modal = document.getElementById('js-exercise-modal');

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

async function fetchExerciseById(id) {
  const response = await fetch(`https://your-energy.b.goit.study/api/exercises/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch exercise');
  }
  return response.json();
}

// ---------------- INIT ----------------

export function initExerciseModal() {
  if (!modal) return;

  modal.addEventListener('click', handleModalClick);

  elements.favoriteBtn?.addEventListener('click', handleFavoriteClick);
  elements.ratingBtn?.addEventListener('click', handleRatingClick);
}

// ---------------- OPEN ----------------

export async function openExerciseModal(id) {
  try {
    activeExercise = await fetchExerciseById(id);

    renderExercise(activeExercise);
    updateFavoriteUI(isFavorite(id));

    modal.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';

    window.addEventListener('keydown', handleEscKey);
  } catch (error) {
    console.error('Error loading exercise:', error);
  }
}

// ---------------- CLOSE ----------------

export function closeExerciseModal() {
  modal.classList.add('is-hidden');
  document.body.style.overflow = '';
  window.removeEventListener('keydown', handleEscKey);
}

// ---------------- RENDER ----------------

function renderExercise(data) {
  elements.image.src = data.gifUrl;
  elements.title.textContent = data.name;
  elements.description.textContent = data.description;
  elements.ratingValue.textContent = data.rating.toFixed(1);

  updateDetails(data);
  updateStars(Math.round(data.rating));
}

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

function updateStars(rating) {
  const stars = elements.starsContainer.querySelectorAll('.exercise-modal__star-icon');

  stars.forEach((star, index) => {
    star.classList.toggle('is-active', index < rating);
  });
}

// ---------------- FAVORITES ----------------

function handleFavoriteClick() {
  if (!activeExercise) return;

  const wasAdded = toggleFavorite(activeExercise);
  updateFavoriteUI(wasAdded);

  const isFavoritesPage =
    document.querySelector('.js-breadcrumb-current')?.style.display === 'none' &&
    document.querySelector('.exercises__content__header-filters')?.style.display === 'none';

  if (!wasAdded && isFavoritesPage) {
    switchToFavorites();
  }
}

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

function handleRatingClick() {
  if (!activeExercise) return;

  closeExerciseModal();
  openRatingModal(activeExercise._id);
}

// ---------------- EVENTS ----------------

function handleModalClick(e) {
  if (
    e.target.classList.contains('js-close-modal') ||
    e.target.closest('#js-exercise-modal-close')
  ) {
    closeExerciseModal();
  }
}

function handleEscKey(e) {
  if (e.key === 'Escape') {
    closeExerciseModal();
  }
}
