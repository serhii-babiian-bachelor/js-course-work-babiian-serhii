/**
 * Перевірка email через регулярний вираз.
 * 
 * Логіка:
 * - має бути щось до @
 * - має бути домен після @
 * - має бути крапка і частина після неї
 * 
 * Наприклад: test@gmail.com
 */
export function validateEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Метод test() повертає true або false
  return emailPattern.test(email);
}


/**
 * Показує помилку для поля форми.
 * 
 * Додає клас "error" до input
 * І відображає текст помилки в errorElement
 */
export function showFieldError(input, errorElement, message) {
  // Додаємо клас для стилізації (червона рамка і тд)
  if (input) {
    input.classList.add('error');
  }

  // Показуємо повідомлення
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.style.display = 'block';
  }
}


/**
 * Ховає помилку для поля.
 * 
 * Прибирає клас "error"
 * І очищає текст повідомлення
 */
export function hideFieldError(input, errorElement) {
  // Забираємо червону рамку
  if (input) {
    input.classList.remove('error');
  }

  // Очищаємо текст помилки і ховаємо елемент
  if (errorElement) {
    errorElement.textContent = '';
    errorElement.style.display = 'none';
  }
}
