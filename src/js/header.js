import { switchToFavorites, switchToHome } from './exercises.js';

/**
 * Ініціалізація header:
 * - відкриття/закриття бургер-меню
 * - навігація між Home/Exercises та Favorites
 * - підсвічування активного пункту меню
 */
export function initHeader() {
  const burgerBtn = document.querySelector('.header__burger');
  const closeMenuBtn = document.querySelector('.mobile-menu__close');
  const mobileMenu = document.querySelector('.mobile-menu');

  const headerNav = document.querySelector('.header__nav');
  const mobileNav = document.querySelector('.mobile-menu__nav');

  /**
   * Закриває мобільне меню і повертає скрол сторінки
   */
  const closeMenu = () => {
    // ховаємо меню (у нас воно зроблено через display)
    mobileMenu?.style.setProperty('display', 'none');

    // повертаємо скрол
    document.body.style.overflow = '';
  };

  /**
   * Відкриття мобільного меню
   */
  const openMenu = () => {
    mobileMenu?.style.setProperty('display', 'block');
    document.body.style.overflow = 'hidden';
  };

  burgerBtn?.addEventListener('click', openMenu);
  closeMenuBtn?.addEventListener('click', closeMenu);

  /**
   * Обробник кліків по навігації (і в header, і в mobile menu)
   * data-page має бути: "favorites" або "home" (або щось аналогічне в макеті)
   */
  const handleNavigation = (e) => {
    const navBtn = e.target.closest('[data-page]');
    if (!navBtn) return;

    e.preventDefault();

    const page = navBtn.dataset.page;

    // оновлюємо підсвітку активного пункту меню
    updateActiveNavLink(page);

    // елементи, які ми ховаємо/показуємо залежно від сторінки
    const homeSection = document.querySelector('.home__content');
    const footerSection = document.querySelector('.footer');
    const breadcrumbBase = document.querySelector('.js-breadcrumb-base');

    if (page === 'favorites') {
      // Favorites page: ховаємо головний контент і footer
      if (homeSection) homeSection.style.display = 'none';
      if (footerSection) footerSection.style.display = 'none';

      // міняємо breadcrumb
      if (breadcrumbBase) breadcrumbBase.textContent = 'Favorites';

      // перемикаємо блок вправ у режим favorites
      switchToFavorites();
    } else {
      // Home/Exercises page: показуємо назад головний контент і footer
      if (homeSection) homeSection.style.display = 'block';
      if (footerSection) footerSection.style.display = 'block';

      // міняємо breadcrumb
      if (breadcrumbBase) breadcrumbBase.textContent = 'Exercises';

      // повертаємо стандартний режим вправ
      switchToHome();
    }

    // після переходу завжди закриваємо мобільне меню
    closeMenu();
  };

  // один і той самий handler підвішуємо на обидва меню
  headerNav?.addEventListener('click', handleNavigation);
  mobileNav?.addEventListener('click', handleNavigation);
}

/**
 * Підсвічує активний пункт навігації
 * Працює і для desktop header, і для mobile menu
 */
function updateActiveNavLink(page) {
  const navLinks = document.querySelectorAll('.header__nav-link, .mobile-menu__link');

  navLinks.forEach((btn) => {
    const isActive = btn.dataset.page === page;

    // для desktop посилань
    if (btn.classList.contains('header__nav-link')) {
      btn.classList.toggle('header__nav-link--active', isActive);
    }

    // для мобільних посилань (якщо є свій клас активності)
    if (btn.classList.contains('mobile-menu__link')) {
      btn.classList.toggle('mobile-menu__link--active', isActive);
    }
  });
}
