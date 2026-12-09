import { escapeHtml, formatDate } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

/**
 * Renders a news or announcement card with preview description and popup trigger.
 * @param {object} item
 * @returns {string}
 */
export function renderNewsCard(item) {
  const formattedDate = formatDate(item.date);
  const preview = item.previewDescription || item.description || '';

  return `
    <article class="card card--interactive" data-news-id="${escapeHtml(item.id)}">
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
          preview
            ? `<p class="card__desc" style="-webkit-line-clamp: 3;">${escapeHtml(preview)}</p>`
            : ''
        }

        <div class="card__footer" style="margin-top: auto;">
          <button
            type="button"
            class="btn btn--secondary btn--sm"
            data-open-news="${escapeHtml(item.id)}"
          >
            Read More
          </button>
          ${
            item.externalUrl
              ? `<a href="${escapeHtml(item.externalUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">
                  Open Link ${icon('external-link')}
                </a>`
              : ''
          }
        </div>
      </div>
    </article>
  `;
}

/**
 * Opens an accessible detail popup modal showing the full news description.
 * @param {object} item
 */
export function openNewsModal(item) {
  closeNewsModal();

  const formattedDate = formatDate(item.date);
  const fullText =
    item.fullDescription || item.previewDescription || item.description || 'No additional details provided.';

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.id = 'news-detail-modal';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', 'news-modal-title');

  backdrop.innerHTML = `
    <div class="modal">
      ${
        item.image
          ? `<div class="modal__media"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" /></div>`
          : ''
      }
      <div class="modal__header">
        <div>
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:10px;">
            <span class="badge badge--upcoming">${escapeHtml(item.category || 'Updates')}</span>
            ${
              formattedDate
                ? `<span style="font-size:0.875rem; color:var(--color-text-secondary);">${escapeHtml(formattedDate)}</span>`
                : ''
            }
          </div>
          <h2 id="news-modal-title" class="modal__title">${escapeHtml(item.title)}</h2>
        </div>
        <button type="button" class="icon-btn" id="close-news-modal" aria-label="Close news details">
          ${icon('x')}
        </button>
      </div>
      <div class="modal__body">
        <p style="color: var(--color-text-secondary); white-space: pre-line; line-height: 1.7; margin-bottom: 24px;">
          ${escapeHtml(fullText)}
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:flex-end;">
          <button type="button" class="btn btn--secondary" data-close-news-modal>Close</button>
          ${
            item.externalUrl
              ? `<a href="${escapeHtml(item.externalUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">
                  Open External Link ${icon('external-link')}
                </a>`
              : ''
          }
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.style.overflow = 'hidden';

  const closeBtn = backdrop.querySelector('#close-news-modal');
  closeBtn?.focus();

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeNewsModal();
    }
  };

  backdrop.addEventListener('click', (e) => {
    if (
      e.target === backdrop ||
      e.target.closest('[data-close-news-modal]') ||
      e.target.closest('#close-news-modal')
    ) {
      closeNewsModal();
    }
  });

  backdrop._cleanup = () => {
    document.removeEventListener('keydown', onKeyDown);
  };
  document.addEventListener('keydown', onKeyDown);
}

export function closeNewsModal() {
  const existing = document.getElementById('news-detail-modal');
  if (existing) {
    existing._cleanup?.();
    existing.remove();
    document.body.style.overflow = '';
  }
}
