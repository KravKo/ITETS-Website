import { fetchEvents } from '../services/googleSheets.js';
import { openEventModal, renderEventCard } from '../components/EventCard.js';
import { renderEmptyState, renderErrorState, renderSkeletonGrid } from '../components/States.js';
import { escapeHtml } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { refreshScrollReveals } from '../utils/scrollMotion.js';

export function renderEventsPage() {
  return `
    <section class="page-hero">
      <div class="container">
        <span class="section-eyebrow">${icon('calendar')} Events &amp; Programs</span>
        <h1 class="page-hero__title">ITETS Events</h1>
        <p class="page-hero__desc">
          Explore upcoming workshops, hackathons, tech talks, and our archive of completed ITETS programs at NCIT College.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div id="events-controls" class="filter-bar" hidden>
          <div id="events-category-pills" class="filter-pills" role="group" aria-label="Filter events by category"></div>
          <div class="search-field">
            ${icon('search')}
            <label for="events-search-input" class="sr-only">Search events</label>
            <input id="events-search-input" type="search" placeholder="Search events..." autocomplete="off" />
          </div>
        </div>

        <div id="events-root">
          ${renderSkeletonGrid(6, 'grid--3')}
        </div>
      </div>
    </section>
  `;
}

export async function mountEventsPage() {
  const root = document.getElementById('events-root');
  const controls = document.getElementById('events-controls');
  const pillsWrap = document.getElementById('events-category-pills');
  const searchInput = document.getElementById('events-search-input');
  if (!root) return;

  let allEvents = [];
  let selectedCategory = 'All';
  let searchQuery = '';

  const renderEventsList = () => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = allEvents.filter((ev) => {
      const catMatch = selectedCategory === 'All' || ev.category === selectedCategory;
      const textMatch =
        !query ||
        ev.title.toLowerCase().includes(query) ||
        ev.description.toLowerCase().includes(query) ||
        ev.location.toLowerCase().includes(query);
      return catMatch && textMatch;
    });

    const upcoming = filtered.filter((ev) => ev.status === 'Upcoming');
    const pastOrOther = filtered.filter((ev) => ev.status !== 'Upcoming');

    if (filtered.length === 0) {
      root.innerHTML = renderEmptyState({
        iconName: 'calendar',
        title: 'No matching events found',
        description: 'Try selecting another category or clearing your search filter.',
      });
      return;
    }

    root.innerHTML = `
      <div style="margin-bottom: 56px;">
        <div class="section-header" style="margin-bottom: 24px;">
          <div>
            <h2 class="section-title" style="margin-bottom: 4px;">Upcoming Events</h2>
            <p class="section-subtitle">Open and scheduled programs you can attend or register for.</p>
          </div>
          <span class="badge badge--upcoming">${upcoming.length} upcoming</span>
        </div>
        ${
          upcoming.length > 0
            ? `<div class="grid grid--3">${upcoming.map(renderEventCard).join('')}</div>`
            : renderEmptyState({
                iconName: 'calendar',
                title: 'No upcoming events in this filter',
                description: 'Upcoming workshops and sessions will appear here once published by the ITETS committee.',
              })
        }
      </div>

      <div>
        <div class="section-header" style="margin-bottom: 24px;">
          <div>
            <h2 class="section-title" style="margin-bottom: 4px;">Past Events Archive</h2>
            <p class="section-subtitle">Completed and archived programs hosted by ITETS.</p>
          </div>
          <span class="badge badge--neutral">${pastOrOther.length} archived</span>
        </div>
        ${
          pastOrOther.length > 0
            ? `<div class="grid grid--3">${pastOrOther.map(renderEventCard).join('')}</div>`
            : renderEmptyState({
                iconName: 'folder-open',
                title: 'No past events in this filter',
                description: 'Completed events remain archived here for future batches.',
              })
        }
      </div>
    `;

    root.querySelectorAll('.card').forEach((el, idx) => {
      el.setAttribute('data-reveal', '');
      el.setAttribute('data-reveal-delay', String((idx % 3) * 75));
    });
    refreshScrollReveals(root);

    root.querySelectorAll('[data-open-event]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-open-event');
        const found = allEvents.find((ev) => ev.id === id);
        if (found) openEventModal(found);
      });
    });
  };

  const renderCategoryPills = () => {
    if (!pillsWrap) return;
    const categories = ['All', ...new Set(allEvents.map((e) => e.category).filter(Boolean))];
    pillsWrap.innerHTML = categories
      .map(
        (cat) => `
        <button
          type="button"
          class="filter-pill ${cat === selectedCategory ? 'is-active' : ''}"
          data-event-cat="${escapeHtml(cat)}"
        >
          ${escapeHtml(cat)}
        </button>
      `
      )
      .join('');

    pillsWrap.querySelectorAll('[data-event-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCategory = btn.getAttribute('data-event-cat') || 'All';
        renderCategoryPills();
        renderEventsList();
      });
    });
  };

  const load = async (forceRefresh = false) => {
    root.innerHTML = renderSkeletonGrid(6, 'grid--3');
    const result = await fetchEvents({ forceRefresh });
    if (!document.body.contains(root)) return;

    if (result.status === 'unconfigured') {
      if (controls) controls.hidden = true;
      root.innerHTML = renderEmptyState({
        iconName: 'calendar',
        title: 'Google Sheets Events tab is not connected yet',
        description:
          'To publish events without editing code, add your Google Spreadsheet ID in src/config/config.js and set published = TRUE on approved rows in the Events tab.',
      });
      return;
    }

    if (result.status === 'error') {
      if (controls) controls.hidden = true;
      root.innerHTML = renderErrorState({
        description: `Unable to load events from Google Sheets (${result.error || 'network unavailable'}).`,
        retryId: 'retry-events-btn',
      });
      document.getElementById('retry-events-btn')?.addEventListener('click', () => load(true));
      return;
    }

    allEvents = result.items;
    if (allEvents.length === 0) {
      if (controls) controls.hidden = true;
      root.innerHTML = renderEmptyState({
        iconName: 'calendar',
        title: 'No published events yet',
        description: 'Once events are added to the Events tab with published = TRUE, they will appear here automatically.',
      });
      return;
    }

    if (controls) controls.hidden = false;
    renderCategoryPills();
    renderEventsList();
  };

  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value || '';
    renderEventsList();
  });

  await load(false);
}
