import { escapeHtml, formatDate } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

/**
 * Renders a news or announcement card.
 * @param {object} item
 * @returns {string}
 */
export function renderNewsCard(item) {
  const formattedDate = formatDate(item.date);

  return `
    <article class="card card--interactive">
      ${
        item.image
          ? `<div class="card__media">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" />
            </div>`
          : ''
      }
      <div class="card__body">
        <div class="card__meta-row">
          <span class="badge badge--upcoming">${escapeHtml(item.category || 'Updates')}</span>
          ${
            formattedDate
              ? `<span style="font-size: 0.8125rem; color: var(--color-text-secondary);">${escapeHtml(formattedDate)}</span>`
              : ''
          }
        </div>

        <h3 class="card__title">${escapeHtml(item.title)}</h3>
        ${
          item.description
            ? `<p class="card__desc" style="-webkit-line-clamp: 4;">${escapeHtml(item.description)}</p>`
            : ''
        }

        ${
          item.externalUrl
            ? `<div class="card__footer" style="margin-top: auto;">
                <a href="${escapeHtml(item.externalUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--ghost btn--sm" style="padding-left:0;">
                  Read More ${icon('external-link')}
                </a>
              </div>`
            : ''
        }
      </div>
    </article>
  `;
}
