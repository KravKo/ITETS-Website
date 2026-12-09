import { assetUrl, escapeHtml } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

export const NAV_ITEMS = [
  { path: '/', label: 'Home' },
  { path: '/events', label: 'Event' },
  { path: '/gallery', label: 'Gallery' },
  { path: '/teams', label: 'Team' },
  { path: '/news', label: 'News' },
  { path: '/about', label: 'About' },
];

/**
 * Renders the floating frosted-glass navigation bar matching the ITETS Hero UI.
 * @param {string} currentPath
 * @returns {string}
 */
export function renderNavbar(currentPath) {
  const desktopLinks = NAV_ITEMS.map((item) => {
    const active = currentPath === item.path ? 'is-active' : '';
    return `<a href="${assetUrl(item.path === '/' ? '' : item.path)}" data-link="${item.path}" class="navbar__link ${active}" ${active ? 'aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
  }).join('');

  const mobileLinks = [
    ...NAV_ITEMS,
    { path: '/join', label: 'Join ITETS' },
  ]
    .map((item) => {
      const active = currentPath === item.path ? 'is-active' : '';
      return `<a href="${assetUrl(item.path === '/' ? '' : item.path)}" data-link="${item.path}" class="mobile-nav__link ${active}" ${active ? 'aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
    })
    .join('');

  return `
    <header class="navbar">
      <div class="container navbar__inner">
        <a href="${assetUrl('')}" data-link="/" class="navbar__brand" aria-label="ITETS Home">
          <img src="${assetUrl('logo-dark.svg')}" alt="ITETS — IT Engineering Tech Sphere" class="navbar__logo" height="36" />
        </a>

        <nav class="navbar__nav" aria-label="Primary navigation">
          ${desktopLinks}
        </nav>

        <div class="navbar__actions">
          <a href="${assetUrl('join')}" data-link="/join" class="btn btn--gold navbar__join">
            Join ITETS
          </a>
          <button
            type="button"
            class="icon-btn navbar__menu-btn"
            id="mobile-menu-toggle"
            aria-label="Open navigation menu"
            aria-expanded="false"
            aria-controls="mobile-nav-drawer"
          >
            ${icon('menu')}
          </button>
        </div>
      </div>

      <nav id="mobile-nav-drawer" class="mobile-nav" aria-label="Mobile navigation">
        <div class="mobile-nav__list">
          ${mobileLinks}
        </div>
      </nav>
    </header>
  `;
}

/**
 * Binds mobile hamburger menu open/close behavior.
 */
export function bindNavbarEvents() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!toggleBtn || !drawer) return;

  const setOpen = (isOpen) => {
    drawer.classList.toggle('is-open', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    toggleBtn.innerHTML = isOpen ? icon('x') : icon('menu');
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = drawer.classList.contains('is-open');
    setOpen(!isOpen);
  });

  drawer.addEventListener('click', (event) => {
    if (event.target.closest('a[data-link]')) {
      setOpen(false);
    }
  });
}
