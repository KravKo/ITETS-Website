import { assetUrl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

export function renderNotFoundPage() {
  return `
    <section class="section">
      <div class="container">
        <div class="state-box" style="padding-block: 64px;">
          <div class="state-box__icon">${icon('alert-circle')}</div>
          <p class="section-eyebrow" style="margin-bottom: 8px;">404 &middot; Page Not Found</p>
          <h1 class="page-hero__title" style="font-size: clamp(1.75rem, 3vw, 2.5rem);">
            We couldn’t find that page
          </h1>
          <p class="state-box__desc">
            The link you followed may be outdated or moved. Use the navigation above or return to the ITETS homepage.
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:12px; justify-content:center;">
            <a href="${assetUrl('')}" data-link="/" class="btn btn--primary">
              ${icon('arrow-left')} Back to Home
            </a>
            <a href="${assetUrl('events')}" data-link="/events" class="btn btn--secondary">
              Explore Events
            </a>
          </div>
        </div>
      </div>
    </section>
  `;
}
