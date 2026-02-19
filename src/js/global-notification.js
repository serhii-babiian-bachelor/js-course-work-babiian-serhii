// Зберігаємо id таймера,
// щоб можна було очищати попередній timeout
let timeoutId = null;

/**
 * Ініціалізація глобального повідомлення.
 * 
 * Підвішуємо обробник на кнопку закриття,
 * щоб користувач міг вручну закрити notification.
 */
export function initGlobalNotification() {
  const closeBtn = document.getElementById('js-global-notification-close');

  if (closeBtn) {
    closeBtn.addEventListener('click', hideGlobalNotification);
  }
}

/**
 * Показує глобальне повідомлення.
 * 
 * @param {string} message — текст повідомлення
 * @param {string} type — тип (success / error / warning)
 */
export function showGlobalNotification(message, type = 'success') {
  const notification = document.getElementById('js-global-notification');
  const textElem = document.getElementById('js-global-notification-text');

  if (!notification || !textElem) return;

  // Вставляємо текст
  textElem.textContent = message;

  // Задаємо клас залежно від типу
  // (наприклад: global-notification success)
  notification.className = `global-notification ${type}`;

  // Показуємо блок
  notification.classList.remove('is-hidden');

  // Якщо вже був запущений таймер — очищаємо його,
  // щоб повідомлення не зникло раніше часу
  if (timeoutId) {
    clearTimeout(timeoutId);
  }

  // Автоматично ховаємо через 5 секунд
  timeoutId = setTimeout(() => {
    hideGlobalNotification();
  }, 5000);
}

/**
 * Ховає глобальне повідомлення.
 */
export function hideGlobalNotification() {
  const notification = document.getElementById('js-global-notification');

  if (notification) {
    notification.classList.add('is-hidden');
  }
}
