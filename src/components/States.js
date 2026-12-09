import { escapeHtml } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

/**
 * Renders animated placeholder cards while data loads.
 * @param {number} [count=3]
 * @param {string} [gridClass='grid--3']
 * @returns {string}
 */
export function renderSkeletonGrid(count = 3, gridClass = 'grid--3') {
  const cards = Array.from({ length: count })
    .map(
      () => `
      <div class="skeleton-card" aria-hidden="true">
        <div class="skeleton skeleton-card__media"></div>
        <div class="skeleton-card__body">
          <div class="skeleton" style="height: 18px; width: 42%;"></div>
          <div class="skeleton" style="height: 22px; width: 85%;"></div>
          <div class="skeleton" style="height: 14px; width: 100%;"></div>
          <div class="skeleton" style="height: 14px; width: 72%;"></div>
        </div>
      </div>
    `
    )
    .join('');

  return `<div class="grid ${gridClass}">${cards}</div>`;
}

/**
 * Renders a clean empty or configuration-pending state box.
 * @param {{ iconName?: string, title: string, description: string, actionHtml?: string }} opts
 * @returns {string}
 */
export function renderEmptyState({ iconName = 'info', title, description, actionHtml = '' }) {
  return `
    <div class="state-box" role="status">
      <div class="state-box__icon">${icon(iconName)}</div>
      <h3 class="state-box__title">${escapeHtml(title)}</h3>
      <p class="state-box__desc">${escapeHtml(description)}</p>
      ${actionHtml}
    </div>
  `;
}

/**
 * Renders an error fallback state with an optional retry button.
 * @param {{ title?: string, description: string, retryId?: string }} opts
 * @returns {string}
 */
export function renderErrorState({
  title = 'Unable to load content right now',
  description,
  retryId = '',
}) {
  return `
    <div class="state-box" role="alert">
      <div class="state-box__icon">${icon('alert-circle')}</div>
      <h3 class="state-box__title">${escapeHtml(title)}</h3>
      <p class="state-box__desc">${escapeHtml(description)}</p>
      ${
        retryId
          ? `<button type="button" id="${escapeHtml(retryId)}" class="btn btn--secondary btn--sm">${icon('refresh')} Try Again</button>`
          : ''
      }
    </div>
  `;
}
