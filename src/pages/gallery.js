import { fetchGallery } from '../services/googleDrive.js';
import { openLightbox, renderGalleryGroup } from '../components/Gallery.js';
import { renderEmptyState, renderErrorState, renderSkeletonGrid } from '../components/States.js';
import { escapeHtml } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { refreshScrollReveals } from '../utils/scrollMotion.js';

export function renderGalleryPage() {
  return `
    <section class="page-hero">
      <div class="container">
        <span class="section-eyebrow">${icon('image')} Photo Gallery</span>
        <h1 class="page-hero__title">Event Photo Gallery</h1>
        <p class="page-hero__desc">
          Browse photographs from ITETS workshops, seminars, and campus events, organized by event folder from our public Google Drive archive.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div id="gallery-controls" class="filter-bar" hidden>
          <div id="gallery-event-pills" class="filter-pills" role="group" aria-label="Filter photos by event"></div>
        </div>

        <div id="gallery-root">
          ${renderSkeletonGrid(8, 'grid--4')}
        </div>
      </div>
    </section>
  `;
}

export async function mountGalleryPage() {
  const root = document.getElementById('gallery-root');
  const controls = document.getElementById('gallery-controls');
  const pillsWrap = document.getElementById('gallery-event-pills');
  if (!root) return;

  let groups = [];
  let selectedEventId = 'all';

  const renderGroups = () => {
    const visible =
      selectedEventId === 'all'
        ? groups
        : groups.filter((g) => g.id === selectedEventId);

    const flatPhotos = [];
    root.innerHTML = visible.map((g) => renderGalleryGroup(g, flatPhotos)).join('');
    root.querySelectorAll('.gallery-item').forEach((el, idx) => {
      el.setAttribute('data-reveal', '');
      el.setAttribute('data-reveal-delay', String((idx % 4) * 60));
    });
    refreshScrollReveals(root);

    root.querySelectorAll('[data-lightbox-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-lightbox-index')) || 0;
        openLightbox(flatPhotos, idx);
      });
    });
  };

  const renderEventPills = () => {
    if (!pillsWrap) return;
    const items = [{ id: 'all', title: 'All Events' }, ...groups.map((g) => ({ id: g.id, title: g.title }))];
    pillsWrap.innerHTML = items
      .map(
        (item) => `
        <button
          type="button"
          class="filter-pill ${item.id === selectedEventId ? 'is-active' : ''}"
          data-gallery-filter="${escapeHtml(item.id)}"
        >
          ${escapeHtml(item.title)}
        </button>
      `
      )
      .join('');

    pillsWrap.querySelectorAll('[data-gallery-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedEventId = btn.getAttribute('data-gallery-filter') || 'all';
        renderEventPills();
        renderGroups();
      });
    });
  };

  const load = async (forceRefresh = false) => {
    root.innerHTML = renderSkeletonGrid(8, 'grid--4');
    const result = await fetchGallery({ forceRefresh });
    if (!document.body.contains(root)) return;

    if (result.status === 'unconfigured') {
      if (controls) controls.hidden = true;
      root.innerHTML = renderEmptyState({
        iconName: 'image',
        title: 'Google Drive Gallery endpoint is not connected yet',
        description:
          'Deploy google-apps-script/GalleryApi.gs as a read-only Web App and configure googleDrive.galleryApiUrl in src/config/config.js to render event photos automatically.',
      });
      return;
    }

    if (result.status === 'error') {
      if (controls) controls.hidden = true;
      root.innerHTML = renderErrorState({
        description: `Unable to retrieve gallery photos right now (${result.error || 'API unavailable'}).`,
        retryId: 'retry-gallery-btn',
      });
      document.getElementById('retry-gallery-btn')?.addEventListener('click', () => load(true));
      return;
    }

    groups = result.events;
    if (groups.length === 0) {
      if (controls) controls.hidden = true;
      root.innerHTML = renderEmptyState({
        iconName: 'image',
        title: 'No approved event photos found',
        description: 'Add public event folders and images inside your configured Google Drive gallery root folder.',
      });
      return;
    }

    if (controls) controls.hidden = groups.length <= 1;
    renderEventPills();
    renderGroups();
  };

  await load(false);
}
