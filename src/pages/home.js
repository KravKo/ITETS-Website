import siteConfig from '../config/config.js';
import { fetchEvents, fetchLinks, fetchNews, getResolvedSiteLinks, normalizeImageUrl } from '../services/googleSheets.js';
import { openEventModal } from '../components/EventCard.js';
import { openNewsModal, renderNewsCard } from '../components/NewsCard.js';
import { renderEmptyState, renderErrorState, renderSkeletonGrid } from '../components/States.js';
import { assetUrl, dateTimestamp, escapeHtml } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { refreshScrollReveals } from '../utils/scrollMotion.js';

/**
 * Picks the single nearest upcoming event by earliest date >= today
 * (falling back to the earliest Upcoming event if dates are undated/past).
 * @param {Array<object>} events
 * @returns {object | null}
 */
function pickNearestUpcomingEvent(events) {
  const upcoming = events.filter((ev) => ev.status === 'Upcoming');
  if (upcoming.length === 0) return null;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayMs = todayStart.getTime();

  const sorted = [...upcoming].sort((a, b) => {
    const ta = dateTimestamp(a.date);
    const tb = dateTimestamp(b.date);
    const aFuture = ta >= todayMs;
    const bFuture = tb >= todayMs;
    if (aFuture && !bFuture) return -1;
    if (!aFuture && bFuture) return 1;
    if (ta && tb) return ta - tb;
    if (ta) return -1;
    if (tb) return 1;
    return 0;
  });

  return sorted[0];
}

export function renderHomePage() {
  const { brand } = siteConfig;
  const resolved = getResolvedSiteLinks();
  const campusSrc = normalizeImageUrl(resolved.campusImage, 1600) || assetUrl('images/ncit-campus.jpg');

  return `
    <section class="hero-stage" aria-label="ITETS Hero">
      <h1 class="sr-only">${escapeHtml(brand.shortName)} — ${escapeHtml(brand.fullName)}</h1>
      <div class="hero-stage__inner">
        <div class="hero-stage__center">
          <div class="hero-stage__emblem-wrap">
            <div class="hero-stage__emblem-aura" aria-hidden="true"></div>
            <div class="hero-stage__emblem-orbit" aria-hidden="true"></div>
            <div class="hero-stage__emblem-orbit hero-stage__emblem-orbit--soft" aria-hidden="true"></div>
            <img
              src="${assetUrl('emblem.svg')}"
              alt="ITETS Mountain Globe Emblem"
              class="hero-stage__emblem"
              width="300"
              height="300"
            />
          </div>
        </div>

        <div class="hero-stage__bottom">
          <article class="glass-hero-card">
            <h2 class="glass-hero-card__title">${escapeHtml(brand.fullName)}</h2>
            <p class="glass-hero-card__desc">
              ${escapeHtml(brand.description)}
            </p>
          </article>

          <aside id="hero-next-event" class="glass-hero-card next-event-card" aria-label="Next upcoming event highlight">
            <span class="next-event-card__eyebrow">NEXT UPCOMING EVENT</span>
            <div class="next-event-card__media">
              <div class="next-event-card__placeholder">
                ${icon('calendar')}
                <span>Loading...</span>
              </div>
            </div>
            <span class="next-event-card__readmore" aria-hidden="true">READ MORE</span>
          </aside>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="home-pillars-heading">
      <div class="container">
        <div class="section-header" data-reveal>
          <div>
            <span class="section-eyebrow">${icon('sparkles')} Inside ITETS</span>
            <h2 id="home-pillars-heading" class="section-title">Engineering Technology. Building Tomorrow.</h2>
            <p class="section-subtitle">
              Student-driven workshops, research, and campus initiatives empowering IT students at ${escapeHtml(brand.institution)}.
            </p>
          </div>
          <a href="${assetUrl('about')}" data-link="/about" class="btn btn--secondary">
            About Us ${icon('arrow-right')}
          </a>
        </div>

        <div class="grid grid--3">
          <div class="feature-card" data-reveal data-reveal-delay="0">
            <div class="feature-card__icon">${icon('terminal')}</div>
            <h3 class="feature-card__title">Workshops &amp; Tech Sessions</h3>
            <p class="feature-card__desc">
              Hands-on training in software engineering, cybersecurity, web development, cloud tools, and version control.
            </p>
          </div>
          <div class="feature-card" data-reveal data-reveal-delay="90">
            <div class="feature-card__icon">${icon('cpu')}</div>
            <h3 class="feature-card__title">Projects &amp; Hackathons</h3>
            <p class="feature-card__desc">
              Team-based buildathons and R&amp;D sprints turning classroom concepts into real software and prototypes.
            </p>
          </div>
          <div class="feature-card" data-reveal data-reveal-delay="180">
            <div class="feature-card__icon">${icon('users')}</div>
            <h3 class="feature-card__title">Mentorship &amp; Leadership</h3>
            <p class="feature-card__desc">
              Cross-batch collaboration, alumni talks, and student-run teams organizing campus tech culture.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="home-updates-heading">
      <div class="container">
        <div class="section-header" data-reveal>
          <div>
            <span class="section-eyebrow">${icon('newspaper')} Club Updates</span>
            <h2 id="home-updates-heading" class="section-title">Latest News &amp; Announcements</h2>
            <p class="section-subtitle">
              Notices, opportunities, and updates published by the ITETS committee.
            </p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            <a href="${assetUrl('gallery')}" data-link="/gallery" class="btn btn--secondary">
              ${icon('image')} Gallery
            </a>
            <a href="${assetUrl('news')}" data-link="/news" class="btn btn--secondary">
              All News ${icon('arrow-right')}
            </a>
          </div>
        </div>

        <div id="home-news-container">
          ${renderSkeletonGrid(3, 'grid--3')}
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="home-campus-heading">
      <div class="container">
        <div class="campus-showcase" data-scroll-perspective>
          <div class="campus-showcase__fallback" aria-hidden="true">
            <img src="${assetUrl('emblem.svg')}" alt="" />
            <span>NCIT College Campus</span>
          </div>
          <img
            id="home-campus-img"
            src="${escapeHtml(campusSrc)}"
            alt="NCIT College Campus, Balkumari, Lalitpur"
            class="campus-showcase__img"
            loading="lazy"
            decoding="async"
            onerror="this.style.display='none';"
          />
          <div class="campus-showcase__scrim" aria-hidden="true"></div>

          <div class="campus-showcase__content">
            <div class="campus-showcase__glass">
              <span class="section-eyebrow" style="margin-bottom:6px;">
                ${icon('graduation-cap')} ${escapeHtml(brand.institution)}
              </span>
              <h2 id="home-campus-heading" class="campus-showcase__title">
                ${escapeHtml(brand.department)}
              </h2>
              <p class="campus-showcase__desc">
                ${escapeHtml(brand.location)} &mdash; Join ITETS to collaborate with peers, participate in events, and build meaningful tech experiences.
              </p>
            </div>

            <div class="campus-showcase__actions" style="display:flex; flex-wrap:wrap; gap:12px;">
              <a href="${assetUrl('teams')}" data-link="/teams" class="btn btn--glass btn--lg">
                Meet the Team
              </a>
              <a href="${assetUrl('join')}" data-link="/join" class="btn btn--gold btn--lg">
                Join ITETS ${icon('arrow-right')}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export async function mountHomePage() {
  loadNearestUpcomingEvent();
  loadHomeNews();
  syncHomeDynamicCampus();
}

async function syncHomeDynamicCampus() {
  const { links } = await fetchLinks().catch(() => ({ links: null }));
  const img = document.getElementById('home-campus-img');
  if (!img || !links?.campusImage) return;
  img.style.display = '';
  img.src = links.campusImage;
}

async function loadNearestUpcomingEvent() {
  const card = document.getElementById('hero-next-event');
  if (!card) return;

  const result = await fetchEvents();
  if (!document.body.contains(card)) return;

  if (result.status === 'unconfigured') {
    card.innerHTML = `
      <span class="next-event-card__eyebrow">NEXT UPCOMING EVENT</span>
      <div class="next-event-card__media">
        <div class="next-event-card__placeholder">
          ${icon('calendar')}
          <span>Connect Google Sheet</span>
        </div>
      </div>
      <a href="${assetUrl('events')}" data-link="/events" class="next-event-card__readmore">READ MORE</a>
    `;
    return;
  }

  if (result.status === 'error') {
    card.innerHTML = `
      <span class="next-event-card__eyebrow">NEXT UPCOMING EVENT</span>
      <div class="next-event-card__media">
        <div class="next-event-card__placeholder">
          ${icon('alert-circle')}
          <span>Unavailable</span>
        </div>
      </div>
      <a href="${assetUrl('events')}" data-link="/events" class="next-event-card__readmore">READ MORE</a>
    `;
    return;
  }

  const nearest = pickNearestUpcomingEvent(result.items);
  if (!nearest) {
    card.innerHTML = `
      <span class="next-event-card__eyebrow">NEXT UPCOMING EVENT</span>
      <div class="next-event-card__media">
        <div class="next-event-card__placeholder">
          ${icon('calendar')}
          <span>No Upcoming Events</span>
        </div>
      </div>
      <a href="${assetUrl('events')}" data-link="/events" class="next-event-card__readmore">READ MORE</a>
    `;
    return;
  }

  card.innerHTML = `
    <span class="next-event-card__eyebrow">NEXT UPCOMING EVENT</span>
    <div class="next-event-card__media">
      ${
        nearest.coverImage
          ? `<img src="${escapeHtml(nearest.coverImage)}" alt="${escapeHtml(nearest.title)}" loading="eager" decoding="async" />`
          : `<div class="next-event-card__placeholder">${icon('calendar')}<span>${escapeHtml(nearest.title)}</span></div>`
      }
    </div>
    <p class="next-event-card__name">${escapeHtml(nearest.title)}</p>
    <button type="button" class="next-event-card__readmore" id="hero-next-event-btn">READ MORE</button>
  `;

  document.getElementById('hero-next-event-btn')?.addEventListener('click', () => {
    openEventModal(nearest);
  });
}

async function loadHomeNews() {
  const container = document.getElementById('home-news-container');
  if (!container) return;

  const result = await fetchNews();
  if (!document.body.contains(container)) return;

  if (result.status === 'unconfigured') {
    container.innerHTML = renderEmptyState({
      iconName: 'newspaper',
      title: 'News feed ready to connect',
      description:
        'Add announcements to the News tab of your Google Sheet and mark published = TRUE.',
      actionHtml: `<a href="${assetUrl('news')}" data-link="/news" class="btn btn--secondary btn--sm">Go to News Page</a>`,
    });
    return;
  }

  if (result.status === 'error') {
    container.innerHTML = renderErrorState({
      description: 'Could not reach the Google Sheets News feed right now.',
    });
    return;
  }

  const latest = result.items.slice(0, 3);
  if (latest.length === 0) {
    container.innerHTML = renderEmptyState({
      iconName: 'newspaper',
      title: 'No announcements published yet',
      description: 'Club updates, workshop notices, and opportunities will appear here as soon as they are added to the News tab.',
      actionHtml: `<a href="${assetUrl('events')}" data-link="/events" class="btn btn--secondary btn--sm">Browse All Events</a>`,
    });
    return;
  }

  container.innerHTML = `<div class="grid grid--3">${latest.map(renderNewsCard).join('')}</div>`;
  container.querySelectorAll('.card').forEach((el, idx) => {
    el.setAttribute('data-reveal', '');
    el.setAttribute('data-reveal-delay', String(idx * 80));
  });
  refreshScrollReveals(container);

  container.querySelectorAll('[data-open-news]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-open-news');
      const found = latest.find((n) => n.id === id);
      if (found) openNewsModal(found);
    });
  });
}
