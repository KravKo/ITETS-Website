import { fetchNews } from '../services/googleSheets.js';
import { openNewsModal, renderNewsCard } from '../components/NewsCard.js';
import { renderEmptyState, renderErrorState, renderSkeletonGrid } from '../components/States.js';
import { escapeHtml } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { refreshScrollReveals } from '../utils/scrollMotion.js';

export function renderNewsPage() {
  return `
    <section class="page-hero">
      <div class="container">
        <span class="section-eyebrow">${icon('newspaper')} News &amp; Announcements</span>
        <h1 class="page-hero__title">News &amp; Updates</h1>
        <p class="page-hero__desc">
          Stay updated with official announcements, workshop notices, opportunities, and updates from ITETS at NCIT College.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div id="news-controls" class="filter-bar" hidden>
          <div id="news-category-pills" class="filter-pills" role="group" aria-label="Filter news by category"></div>
          <div class="search-field">
            ${icon('search')}
            <label for="news-search-input" class="sr-only">Search news</label>
            <input id="news-search-input" type="search" placeholder="Search announcements..." autocomplete="off" />
          </div>
        </div>

        <div id="news-root">
          ${renderSkeletonGrid(6, 'grid--3')}
        </div>
      </div>
    </section>
  `;
}

export async function mountNewsPage() {
  const root = document.getElementById('news-root');
  const controls = document.getElementById('news-controls');
  const pillsWrap = document.getElementById('news-category-pills');
  const searchInput = document.getElementById('news-search-input');
  if (!root) return;

  let posts = [];
  let selectedCategory = 'All';
  let searchQuery = '';

  const renderPosts = () => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = posts.filter((post) => {
      const catMatch = selectedCategory === 'All' || post.category === selectedCategory;
      const textMatch =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.description.toLowerCase().includes(query);
      return catMatch && textMatch;
    });

    if (filtered.length === 0) {
      root.innerHTML = renderEmptyState({
        iconName: 'newspaper',
        title: 'No matching announcements found',
        description: 'Try another category or clear your search query.',
      });
      return;
    }

    root.innerHTML = `<div class="grid grid--3">${filtered.map(renderNewsCard).join('')}</div>`;
    root.querySelectorAll('.card').forEach((el, idx) => {
      el.setAttribute('data-reveal', '');
      el.setAttribute('data-reveal-delay', String((idx % 3) * 75));
    });
    refreshScrollReveals(root);

    root.querySelectorAll('[data-open-news]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-open-news');
        const found = posts.find((p) => p.id === id);
        if (found) openNewsModal(found);
      });
    });
  };

  const renderCategoryPills = () => {
    if (!pillsWrap) return;
    const categories = ['All', ...new Set(posts.map((p) => p.category).filter(Boolean))];
    pillsWrap.innerHTML = categories
      .map(
        (cat) => `
        <button
          type="button"
          class="filter-pill ${cat === selectedCategory ? 'is-active' : ''}"
          data-news-cat="${escapeHtml(cat)}"
        >
          ${escapeHtml(cat)}
        </button>
      `
      )
      .join('');

    pillsWrap.querySelectorAll('[data-news-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCategory = btn.getAttribute('data-news-cat') || 'All';
        renderCategoryPills();
        renderPosts();
      });
    });
  };

  const load = async (forceRefresh = false) => {
    root.innerHTML = renderSkeletonGrid(6, 'grid--3');
    const result = await fetchNews({ forceRefresh });
    if (!document.body.contains(root)) return;

    if (result.status === 'unconfigured') {
      if (controls) controls.hidden = true;
      root.innerHTML = renderEmptyState({
        iconName: 'newspaper',
        title: 'Google Sheets News tab is not connected yet',
        description:
          'Configure your Google Spreadsheet ID in src/config/config.js and mark rows published = TRUE in the News tab to display club announcements here.',
      });
      return;
    }

    if (result.status === 'error') {
      if (controls) controls.hidden = true;
      root.innerHTML = renderErrorState({
        description: `Unable to load news from Google Sheets (${result.error || 'service unavailable'}).`,
        retryId: 'retry-news-btn',
      });
      document.getElementById('retry-news-btn')?.addEventListener('click', () => load(true));
      return;
    }

    posts = result.items;
    if (posts.length === 0) {
      if (controls) controls.hidden = true;
      root.innerHTML = renderEmptyState({
        iconName: 'newspaper',
        title: 'No announcements published yet',
        description: 'Club news, workshop updates, and student opportunities will appear here soon.',
      });
      return;
    }

    if (controls) controls.hidden = false;
    renderCategoryPills();
    renderPosts();
  };

  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value || '';
    renderPosts();
  });

  await load(false);
}
