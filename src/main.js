import './styles/global.css';
import './styles/components.css';
import './styles/responsive.css';

import { bindNavbarEvents, renderNavbar } from './components/Navbar.js';
import { refreshFooterLinks, renderFooter } from './components/Footer.js';
import { closeEventModal } from './components/EventCard.js';
import { closeNewsModal } from './components/NewsCard.js';
import { closeLightbox } from './components/Gallery.js';
import { assetUrl } from './utils/dom.js';
import { initScrollMotion } from './utils/scrollMotion.js';

import { renderHomePage, mountHomePage } from './pages/home.js';
import { renderAboutPage } from './pages/about.js';
import { renderEventsPage, mountEventsPage } from './pages/events.js';
import { renderGalleryPage, mountGalleryPage } from './pages/gallery.js';
import { renderTeamsPage, mountTeamsPage } from './pages/teams.js';
import { renderNewsPage, mountNewsPage } from './pages/news.js';
import { renderJoinPage, mountJoinPage } from './pages/join.js';
import { renderNotFoundPage } from './pages/notFound.js';

const ROUTES = {
  '/': {
    title: 'ITETS — IT Engineering Tech Sphere | NCIT College',
    render: renderHomePage,
    mount: mountHomePage,
  },
  '/about': {
    title: 'About ITETS | NCIT College',
    render: renderAboutPage,
  },
  '/events': {
    title: 'Events | ITETS — NCIT College',
    render: renderEventsPage,
    mount: mountEventsPage,
  },
  '/gallery': {
    title: 'Photo Gallery | ITETS — NCIT College',
    render: renderGalleryPage,
    mount: mountGalleryPage,
  },
  '/teams': {
    title: 'Teams & Members | ITETS — NCIT College',
    render: renderTeamsPage,
    mount: mountTeamsPage,
  },
  '/news': {
    title: 'News & Updates | ITETS — NCIT College',
    render: renderNewsPage,
    mount: mountNewsPage,
  },
  '/join': {
    title: 'Join ITETS | NCIT College',
    render: renderJoinPage,
    mount: mountJoinPage,
  },
};

function normalizeRoutePath(pathname) {
  const base = import.meta.env.BASE_URL || '/';
  const baseNoSlash = base.endsWith('/') ? base.slice(0, -1) : base;
  let clean = pathname || '/';

  if (base !== '/' && baseNoSlash) {
    if (clean === baseNoSlash) {
      return '/';
    }
    if (clean.startsWith(`${baseNoSlash}/`)) {
      clean = clean.slice(baseNoSlash.length);
    }
  }

  clean = clean.replace(/\/+$/, '') || '/';
  if (clean === '/index.html') return '/';
  return clean;
}

let renderVersion = 0;

function renderRoute(rawPath, { scroll = true } = {}) {
  renderVersion += 1;
  const activeVersion = renderVersion;

  closeEventModal();
  closeNewsModal();
  closeLightbox();

  const path = normalizeRoutePath(rawPath);
  const route = ROUTES[path];

  document.title = route ? route.title : 'Page Not Found | ITETS';

  const app = document.getElementById('app');
  if (!app) return;

  const pageHtml = route ? route.render() : renderNotFoundPage();

  app.innerHTML = `
    <div class="app-shell">
      <a href="#main-content" class="skip-link">Skip to main content</a>
      ${renderNavbar(route ? path : '')}
      <main id="main-content" class="app-main" tabindex="-1">
        ${pageHtml}
      </main>
      ${renderFooter()}
    </div>
  `;

  bindNavbarEvents();
  initScrollMotion();
  refreshFooterLinks();

  if (scroll) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  if (route?.mount) {
    Promise.resolve(route.mount()).catch((err) => {
      if (activeVersion === renderVersion) {
        console.error('Failed to mount route:', err);
      }
    });
  }
}

export function navigateTo(targetPath) {
  const normalized = normalizeRoutePath(targetPath);
  const targetUrl = normalized === '/' ? assetUrl('') : assetUrl(normalized.slice(1));

  if (window.location.pathname !== targetUrl) {
    window.history.pushState({ path: normalized }, '', targetUrl);
  }
  renderRoute(normalized, { scroll: true });
}

function initRouter() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-link]');
    if (!link) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    const targetPath = link.getAttribute('data-link') || '/';
    navigateTo(targetPath);
  });

  window.addEventListener('popstate', () => {
    renderRoute(window.location.pathname, { scroll: false });
  });

  renderRoute(window.location.pathname, { scroll: false });
}

initRouter();
