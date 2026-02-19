import { openExerciseModal } from './exercise-modal.js';
import { getFavorites } from './favorites.js';

import runnerIcon from '../images/svg/runner-icon-light.svg';
import arrowIcon from '../images/svg/arrow.svg';

// Я зберігаю активний фільтр (Muscles / Body parts / Equipment),
// щоб правильно будувати запити та UI
let currentFilter = 'Muscles';

// Я зберігаю активну категорію (наприклад: "abs", "back", "cardio"),
// щоб працював пошук і пагінація всередині категорії
let currentCategory = null;

// Базові DOM-контейнери для карток, пагінації та форми пошуку
const cardsContainer = document.getElementById('js-exercises-container');
const paginationContainer = document.getElementById('js-exercises-pagination');
const searchForm = document.getElementById('js-exercises-search');

// ---------------- UI HELPERS (мої helper-и) ----------------

/**
 * Я керую видимістю пошуку (показую тільки коли відкрили категорію).
 */
function toggleSearch(show) {
  if (searchForm) {
    searchForm.style.display = show ? 'flex' : 'none';
  }
}

/**
 * Я оновлюю breadcrumbs:
 * - якщо категорія є → показую назву
 * - якщо категорії немає → ховаю
 */
function updateBreadcrumbs(category = null) {
  const breadcrumbCurrent = document.querySelector('.js-breadcrumb-current');
  const breadcrumbDivider = document.querySelector('.js-breadcrumb-divider');

  if (!breadcrumbCurrent || !breadcrumbDivider) return;

  if (category) {
    breadcrumbCurrent.textContent = category;
    breadcrumbCurrent.style.display = 'inline';
    breadcrumbDivider.style.display = 'inline';
  } else {
    breadcrumbCurrent.style.display = 'none';
    breadcrumbDivider.style.display = 'none';
  }
}

// ---------------- SEARCH (мій пошук) ----------------

/**
 * Я підключаю submit форми пошуку:
 * якщо ми всередині категорії — роблю запит з keyword і оновлюю картки
 */
export function initSearch() {
  const form = document.getElementById('js-exercises-search');
  const input = document.getElementById('js-exercises-search-input');
  if (!form || !input) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const keyword = input.value.trim();

    // Пошук працює тільки в режимі категорії
    if (currentCategory) {
      loadExercisesByCategory(currentCategory, 1, keyword);
    }
  });
}

// ---------------- EVENTS (делегування кліків) ----------------

/**
 * Я використовую делегування подій:
 * - якщо клік по category card → відкриваю вправи в категорії
 * - якщо клік по exercise card → відкриваю модалку вправи
 */
export function initCardsEventListener() {
  if (!cardsContainer) return;

  cardsContainer.addEventListener('click', e => {
    const card = e.target.closest('[data-category-name], [data-exercise-id]');
    if (!card) return;

    if (card.dataset.categoryName) {
      loadExercisesByCategory(card.dataset.categoryName);
      return;
    }

    if (card.dataset.exerciseId) {
      openExerciseModal(card.dataset.exerciseId);
    }
  });
}

// ---------------- LOAD FILTER CARDS (моє завантаження фільтрів) ----------------

/**
 * Завантажую картки фільтрів (Muscles / Body parts / Equipment).
 * Тут я:
 * - скидаю currentCategory
 * - приховую пошук і breadcrumbs
 * - обираю limit залежно від ширини екрана
 */
export async function loadExerciseCards(filter, page = 1, isPageChange = false) {
  currentFilter = filter;
  currentCategory = null;

  const limit = window.innerWidth < 768 ? 9 : 12;

  // Якщо це не зміна сторінки — скидаю UI
  if (!isPageChange) {
    toggleSearch(false);
    updateBreadcrumbs(null);

    const searchInput = document.getElementById('js-exercises-search-input');
    if (searchInput) searchInput.value = '';
  }

  try {
    const response = await fetch(
      `https://your-energy.b.goit.study/api/filters?filter=${encodeURIComponent(
        filter
      )}&page=${page}&limit=${limit}`
    );
    if (!response.ok) throw new Error('Failed to load filters');

    const data = await response.json();

    const results = Array.isArray(data.results) ? data.results : [];
    const totalPages = Number(data.totalPages) || 1;

    renderCards(results, 'category');
    renderPagination(totalPages, page, filter, 'category');
  } catch (err) {
    // ⚠️ перед здачею краще прибрати console.error (критерій)
    console.error(err);

    if (cardsContainer) {
      cardsContainer.innerHTML =
        '<p class="exercises__empty">Failed to load data.</p>';
    }
    if (paginationContainer) paginationContainer.innerHTML = '';
  }
}

// ---------------- LOAD EXERCISES (моє завантаження вправ у категорії) ----------------

/**
 * Завантажую список вправ для вибраної категорії.
 * - показую пошук
 * - оновлюю breadcrumbs
 * - будую queryParam залежно від currentFilter
 * - додаю keyword при пошуку
 */
export async function loadExercisesByCategory(category, page = 1, keyword = '') {
  currentCategory = category;

  toggleSearch(true);
  updateBreadcrumbs(category);

  const searchInput = document.getElementById('js-exercises-search-input');
  const currentKeyword =
    keyword || (searchInput ? searchInput.value.trim() : '');

  // Мапа для API параметрів (бо назви кнопок не = назви query)
  const queryMap = {
    Muscles: 'muscles',
    'Body parts': 'bodypart',
    Equipment: 'equipment',
  };

  const queryParam = queryMap[currentFilter] || 'muscles';
  const limit = window.innerWidth > 767 ? 10 : 8;

  try {
    let url = `https://your-energy.b.goit.study/api/exercises?${queryParam}=${encodeURIComponent(
      (category || '').toLowerCase()
    )}&page=${page}&limit=${limit}`;

    if (currentKeyword) url += `&keyword=${encodeURIComponent(currentKeyword)}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to load exercises');

    const data = await response.json();

    const results = Array.isArray(data.results) ? data.results : [];
    const totalPages = Number(data.totalPages) || 1;

    renderCards(results, 'exercise');
    renderPagination(totalPages, page, category, 'exercise');
  } catch (err) {
    // ⚠️ перед здачею краще прибрати console.error (критерій)
    console.error(err);

    if (cardsContainer) {
      cardsContainer.innerHTML =
        '<p class="exercises__empty">No exercises found.</p>';
    }
    if (paginationContainer) paginationContainer.innerHTML = '';
  }
}

// ---------------- PAGINATION (моя пагінація) ----------------

/**
 * Рендерю пагінацію з "..." між сторінками.
 * Працює і для категорій, і для вправ.
 */
export function renderPagination(totalPages, currentPage, filterOrCategory, type) {
  if (!paginationContainer) return;

  if (totalPages <= 1) {
    paginationContainer.innerHTML = '';
    return;
  }

  const pageNum = Number(currentPage) || 1;

  let buttons = '';
  const range = 1;
  let lastPushed = 0;

  for (let i = 1; i <= totalPages; i++) {
    const inRange = i >= pageNum - range && i <= pageNum + range;
    const isEdge = i === 1 || i === totalPages;

    if (isEdge || inRange) {
      if (lastPushed && i - lastPushed > 1) {
        buttons += `<span class="pagination__dots">...</span>`;
      }

      buttons += `
        <button
          class="exercises__content__main__cards__pagination__btn ${
            i === pageNum ? 'is-active' : ''
          }"
          data-page="${i}"
          type="button"
        >
          ${i}
        </button>`;

      lastPushed = i;
    }
  }

  paginationContainer.innerHTML = buttons;

  // Я навішую обробник кліку по пагінації
  paginationContainer.onclick = e => {
    const btn = e.target.closest(
      '.exercises__content__main__cards__pagination__btn'
    );
    if (!btn) return;

    const page = Number(btn.dataset.page) || 1;

    if (type === 'category') {
      loadExerciseCards(filterOrCategory, page, true);
    } else {
      loadExercisesByCategory(filterOrCategory, page);
    }

    // Плавно скролю до секції вправ
    const section = document.querySelector('.exercises');
    if (section) {
      window.scrollTo({
        top: section.offsetTop - 20,
        behavior: 'smooth',
      });
    }
  };
}

// ---------------- RENDER CARDS (мій рендер) ----------------

/**
 * Я рендерю або category cards, або exercise cards.
 */
function renderCards(data, type) {
  if (!cardsContainer) return;

  if (!data || data.length === 0) {
    cardsContainer.innerHTML =
      '<p class="exercises__empty">No exercises found.</p>';
    return;
  }

  // Перемикаю клас контейнера, щоб стилі були різні
  if (type === 'exercise') {
    cardsContainer.classList.add('is-exercise-view');
  } else {
    cardsContainer.classList.remove('is-exercise-view');
  }

  cardsContainer.innerHTML = data
    .map(item =>
      type === 'category' ? createCategoryCard(item) : createExerciseCard(item)
    )
    .join('');
}

/**
 * Шаблон картки категорії
 */
function createCategoryCard({ name, filter, imgURL }) {
  return `
    <li class="exercises__content__main__cards__cards-item" data-category-name="${name}">
      <img src="${imgURL}" alt="${name}" loading="lazy">
      <div class="exercises__content__main__cards__cards-item-overlay">
        <h3>${name}</h3>
        <p>${filter}</p>
      </div>
    </li>`;
}

/**
 * Шаблон картки вправи
 */
function createExerciseCard(exercise) {
  const ratingValue =
    typeof exercise.rating === 'number' ? exercise.rating.toFixed(1) : '0.0';

  return `
    <li>
      <div class="exercises__content__main__cards__cards-item-exercise" data-exercise-id="${exercise._id}">
        <div class="exercise-card-top">
          <div class="exercise-card-badge">WORKOUT</div>
          <div class="exercise-card-rating">
            <span>${ratingValue}</span>
            <svg class="exercise-card-star-icon" width="18" height="18" viewBox="0 0 24 24" fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
            </svg>
          </div>
          <button class="exercise-card-start-btn" type="button">
            Start
            <img src="${arrowIcon}" width="10" height="10" alt="arrow">
          </button>
        </div>

        <div class="exercise-card-title">
          <img src="${runnerIcon}" width="18" height="18" class="exercise-card-icon-container" alt="runner">
          <h3 class="exercise-card-name">${exercise.name}</h3>
        </div>

        <div class="exercise-card-info">
          <p><span>Burned calories:</span> ${exercise.burnedCalories} / ${exercise.time} min</p>
          <p><span>Body part:</span> ${exercise.bodyPart}</p>
          <p><span>Target:</span> ${exercise.target}</p>
        </div>
      </div>
    </li>`;
}

// ---------------- PAGE MODES (home / favorites) ----------------

/**
 * Перехід на головну (звичайний режим)
 */
export function switchToHome() {
  const exercisesSection = document.querySelector('.exercises');
  if (exercisesSection) exercisesSection.classList.remove('is-favorites-page');

  const filtersContainer = document.querySelector('.exercises__content__header-filters');
  if (filtersContainer) filtersContainer.style.display = 'flex';

  loadExerciseCards('Muscles', 1);
}

/**
 * Перехід у favorites:
 * - ховаю фільтри і пошук
 * - підтягаю з localStorage
 * - якщо порожньо → показую повідомлення
 */
export function switchToFavorites() {
  const exercisesSection = document.querySelector('.exercises');
  if (exercisesSection) exercisesSection.classList.add('is-favorites-page');

  const filtersGroup = document.querySelector('.exercises__content__header-filters');
  if (filtersGroup) filtersGroup.style.display = 'none';

  toggleSearch(false);
  updateBreadcrumbs(null);

  if (cardsContainer) cardsContainer.innerHTML = '';

  const rawData = getFavorites();
  const favoriteData = Array.isArray(rawData)
    ? rawData.filter(item => typeof item === 'object' && item !== null && item._id)
    : [];

  if (favoriteData.length === 0) {
    if (cardsContainer) {
      cardsContainer.classList.remove('is-exercise-view');
      cardsContainer.innerHTML = `
        <li class="exercises__empty">
          <p>It appears that you haven't added any exercises to your favorites yet. To get started, you can add exercises that you like to your favorites for easier access in the future.</p>
        </li>`;
    }
    if (paginationContainer) paginationContainer.innerHTML = '';
    return;
  }

  const validData = favoriteData.filter(item => item && typeof item === 'object');

  if (cardsContainer) {
    cardsContainer.classList.add('is-exercise-view');
    cardsContainer.innerHTML = validData.map(item => createExerciseCard(item)).join('');
  }

  if (paginationContainer) paginationContainer.innerHTML = '';
}

// ---------------- FILTER BUTTONS (моє перемикання фільтрів) ----------------

/**
 * Я підключаю кнопки фільтрів (Muscles / Body parts / Equipment)
 * та перемикаю active-клас + роблю перезавантаження карток
 */
export function initFilters() {
  const filtersGroup = document.querySelector('.exercises__filters-group');
  if (!filtersGroup) return;

  filtersGroup.addEventListener('click', e => {
    const target = e.target.closest('.exercises__filters-group-item');
    if (!target) return;

    if (!target.classList.contains('exercises__filters-group-item--active')) {
      const buttons = filtersGroup.querySelectorAll('.exercises__filters-group-item');
      buttons.forEach(btn => btn.classList.remove('exercises__filters-group-item--active'));

      target.classList.add('exercises__filters-group-item--active');

      const filter = target.dataset.filter;
      loadExerciseCards(filter, 1);
    }
  });
}