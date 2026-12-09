import { escapeHtml, formatDate } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

function statusBadgeClass(status) {
  const s = (status || '').toLowerCase();
  if (s === 'completed') return 'badge--completed';
  if (s === 'cancelled') return 'badge--cancelled';
  return 'badge--upcoming';
}

/**
 * Renders an event card.
 * @param {object} eventItem
 * @returns {string}
 */
export function renderEventCard(eventItem) {
  const canRegister =
    eventItem.status === 'Upcoming' && Boolean(eventItem.registrationUrl);
  const formattedDate = formatDate(eventItem.date);

  return `
    <article class="card card--interactive" data-event-id="${escapeHtml(eventItem.id)}">
      <div class="card__media">
        ${
          eventItem.coverImage
            ? `<img src="${escapeHtml(eventItem.coverImage)}" alt="${escapeHtml(eventItem.title)}" loading="lazy" decoding="async" />`
            : `<div class="card__media-placeholder">${icon('calendar')}<span>${escapeHtml(eventItem.category || 'ITETS Event')}</span></div>`
        }
      </div>

      <div class="card__body">
        <div class="card__meta-row">
          <span class="badge ${statusBadgeClass(eventItem.status)}">${escapeHtml(eventItem.status)}</span>
          ${
            eventItem.category
              ? `<span class="badge badge--neutral">${escapeHtml(eventItem.category)}</span>`
              : ''
          }
        </div>

        <h3 class="card__title">${escapeHtml(eventItem.title)}</h3>
        ${
          eventItem.description
            ? `<p class="card__desc">${escapeHtml(eventItem.description)}</p>`
            : ''
        }

        <div class="card__details">
          ${
            formattedDate
              ? `<div class="card__detail">${icon('calendar')}<span>${escapeHtml(formattedDate)}</span></div>`
              : ''
          }
          ${
            eventItem.time
              ? `<div class="card__detail">${icon('clock')}<span>${escapeHtml(eventItem.time)}</span></div>`
              : ''
          }
          ${
            eventItem.location
              ? `<div class="card__detail">${icon('map-pin')}<span>${escapeHtml(eventItem.location)}</span></div>`
              : ''
          }
        </div>

        <div class="card__footer">
          <button
            type="button"
            class="btn btn--secondary btn--sm"
            data-open-event="${escapeHtml(eventItem.id)}"
          >
            View Details
          </button>
          ${
            canRegister
              ? `<a href="${escapeHtml(eventItem.registrationUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">Register ${icon('external-link')}</a>`
              : ''
          }
        </div>
      </div>
    </article>
  `;
}

/**
 * Opens an accessible detail modal for an event item.
 * @param {object} eventItem
 */
export function openEventModal(eventItem) {
  closeEventModal();

  const canRegister =
    eventItem.status === 'Upcoming' && Boolean(eventItem.registrationUrl);
  const formattedDate = formatDate(eventItem.date);

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.id = 'event-detail-modal';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', 'event-modal-title');

  backdrop.innerHTML = `
    <div class="modal">
      ${
        eventItem.coverImage
          ? `<div class="modal__media"><img src="${escapeHtml(eventItem.coverImage)}" alt="${escapeHtml(eventItem.title)}" /></div>`
          : ''
      }
      <div class="modal__header">
        <div>
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
            <span class="badge ${statusBadgeClass(eventItem.status)}">${escapeHtml(eventItem.status)}</span>
            ${
              eventItem.category
                ? `<span class="badge badge--neutral">${escapeHtml(eventItem.category)}</span>`
                : ''
            }
          </div>
          <h2 id="event-modal-title" class="modal__title">${escapeHtml(eventItem.title)}</h2>
        </div>
        <button type="button" class="icon-btn" id="close-event-modal" aria-label="Close event details">
          ${icon('x')}
        </button>
      </div>
      <div class="modal__body">
        <div class="card__details" style="border-top:0; padding-top:0; margin-bottom:16px;">
          ${formattedDate ? `<div class="card__detail">${icon('calendar')}<span>${escapeHtml(formattedDate)}</span></div>` : ''}
          ${eventItem.time ? `<div class="card__detail">${icon('clock')}<span>${escapeHtml(eventItem.time)}</span></div>` : ''}
          ${eventItem.location ? `<div class="card__detail">${icon('map-pin')}<span>${escapeHtml(eventItem.location)}</span></div>` : ''}
        </div>
        <p style="color: var(--color-text-secondary); white-space: pre-line; margin-bottom: 24px;">
          ${escapeHtml(eventItem.description || 'Details will be announced soon.')}
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:flex-end;">
          <button type="button" class="btn btn--secondary" data-close-modal>Close</button>
          ${
            canRegister
              ? `<a href="${escapeHtml(eventItem.registrationUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">Register via Google Form ${icon('external-link')}</a>`
              : ''
          }
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.style.overflow = 'hidden';

  const closeBtn = backdrop.querySelector('#close-event-modal');
  closeBtn?.focus();

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeEventModal();
    }
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop || e.target.closest('[data-close-modal]') || e.target.closest('#close-event-modal')) {
      closeEventModal();
    }
  });

  backdrop._cleanup = () => {
    document.removeEventListener('keydown', onKeyDown);
  };
  document.addEventListener('keydown', onKeyDown);
}

export function closeEventModal() {
  const existing = document.getElementById('event-detail-modal');
  if (existing) {
    existing._cleanup?.();
    existing.remove();
    document.body.style.overflow = '';
  }
}
