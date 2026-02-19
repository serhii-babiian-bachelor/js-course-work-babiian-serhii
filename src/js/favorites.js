// Ключ для localStorage — під цим іменем ми зберігаємо масив вибраних вправ
const STORAGE_KEY = 'favorites-exercises';

/**
 * Отримуємо всі вправи з localStorage.
 * Якщо там нічого немає — повертаємо порожній масив.
 * Також перевіряємо, щоб дані були масивом.
 */
export function getFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    // Якщо дані є — парсимо JSON, якщо ні — повертаємо []
    const parsed = raw ? JSON.parse(raw) : [];

    // Додаткова перевірка — щоб це точно був масив
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    // Якщо JSON зламався або corrupted — очищаємо сховище
    console.warn('Favorites storage is corrupted, resetting...', error);
    localStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

/**
 * Перевіряємо, чи є вправа в обраному.
 * Порівнюємо по _id.
 */
export function isFavorite(id) {
  const favorites = getFavorites();

  // Перетворюємо id в string, щоб уникнути проблем типу number vs string
  const targetId = String(id);

  return favorites.some(exercise => String(exercise?._id) === targetId);
}

/**
 * Додає або видаляє вправу з обраного.
 * Якщо вже є — видаляємо.
 * Якщо немає — додаємо.
 * Повертає:
 *   true  → якщо додали
 *   false → якщо видалили
 */
export function toggleFavorite(exercise) {
  // Захист — якщо раптом передали щось некоректне
  if (!exercise || !exercise._id) return false;

  const favorites = getFavorites();
  const targetId = String(exercise._id);

  // Шукаємо індекс вправи в масиві
  const index = favorites.findIndex(item => String(item?._id) === targetId);

  if (index !== -1) {
    // Якщо знайшли — видаляємо
    favorites.splice(index, 1);
  } else {
    // Якщо не знайшли — додаємо
    favorites.push(exercise);
  }

  // Зберігаємо оновлений масив назад у localStorage
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));

  // Повертаємо true якщо додали (тобто index був -1)
  return index === -1;
}
