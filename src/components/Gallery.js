import { escapeHtml, formatDate } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

/**
 * Renders an event gallery group and registers photo items in a lookup array.
 * @param {object} group
 * @param {Array<object>} flatPhotos
 * @returns {string}
 */
export function renderGalleryGroup(group, flatPhotos) {
  const formattedDate = formatDate(group.date);

  const itemsHtml = group.photos
    .map((photo) => {
      const index = flatPhotos.length;
      flatPhotos.push({ ...photo, eventTitle: group.title, eventDate: formattedDate });
      return `
        <button
          type="button"
          class="gallery-item"
          data-lightbox-index="${index}"
          aria-label="View photo ${escapeHtml(photo.name)} from ${escapeHtml(group.title)}"
        >
          <img
            src="${escapeHtml(photo.thumbnailUrl)}"
            alt="${escapeHtml(photo.name)} — ${escapeHtml(group.title)}"
            loading="lazy"
            decoding="async"
            onload="this.classList.add('is-loaded')"
          />
          <span class="gallery-item__caption">${escapeHtml(group.title)}</span>
        </button>
      `;
    })
    .join('');

  return `
    <section class="gallery-group" aria-label="${escapeHtml(group.title)}">
      <div class="gallery-group__header">
        <h2 class="gallery-group__title">${escapeHtml(group.title)}</h2>
        <span class="gallery-group__meta">
          ${formattedDate ? `${escapeHtml(formattedDate)} &middot; ` : ''}${group.photos.length} ${group.photos.length === 1 ? 'photo' : 'photos'}
        </span>
      </div>
      <div class="gallery-grid">
        ${itemsHtml}
      </div>
    </section>
  `;
}

/**
 * Opens an accessible, keyboard-navigable lightbox modal for gallery photos.
 * @param {Array<object>} photos
 * @param {number} startIndex
 */
export function openLightbox(photos, startIndex = 0) {
  if (!Array.isArray(photos) || photos.length === 0) return;
  closeLightbox();

  let current = Math.max(0, Math.min(startIndex, photos.length - 1));

  const overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.id = 'gallery-lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Photo lightbox');

  const renderSlide = () => {
    const item = photos[current];
    overlay.innerHTML = `
      <div class="lightbox__topbar">
        <div>
          <strong>${escapeHtml(item.eventTitle || item.eventName || 'ITETS Gallery')}</strong>
          <span style="margin-left:10px; font-size:0.875rem; color:rgba(255,255,255,0.72);">
            ${current + 1} / ${photos.length}
          </span>
        </div>
        <button type="button" class="lightbox__btn" data-lb-close aria-label="Close lightbox">
          ${icon('x')}
        </button>
      </div>

      <div class="lightbox__stage">
        <button type="button" class="lightbox__btn" data-lb-prev aria-label="Previous photo" ${photos.length <= 1 ? 'disabled' : ''}>
          ${icon('chevron-left')}
        </button>
        <img class="lightbox__img" src="${escapeHtml(item.fullUrl)}" alt="${escapeHtml(item.name)}" />
        <button type="button" class="lightbox__btn" data-lb-next aria-label="Next photo" ${photos.length <= 1 ? 'disabled' : ''}>
          ${icon('chevron-right')}
        </button>
      </div>

      <div class="lightbox__caption">
        ${escapeHtml(item.name)}${item.eventDate ? ` &middot; ${escapeHtml(item.eventDate)}` : ''}
      </div>
    `;

    overlay.querySelector('[data-lb-close]')?.focus();
  };

  const step = (delta) => {
    current = (current + delta + photos.length) % photos.length;
    renderSlide();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft' && photos.length > 1) step(-1);
    else if (e.key === 'ArrowRight' && photos.length > 1) step(1);
  };

  overlay.addEventListener('click', (e) => {
    if (e.target.closest('[data-lb-close]') || e.target === overlay) {
      closeLightbox();
    } else if (e.target.closest('[data-lb-prev]')) {
      step(-1);
    } else if (e.target.closest('[data-lb-next]')) {
      step(1);
    }
  });

  overlay._cleanup = () => {
    document.removeEventListener('keydown', onKeyDown);
  };

  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', onKeyDown);
  renderSlide();
}

export function closeLightbox() {
  const existing = document.getElementById('gallery-lightbox');
  if (existing) {
    existing._cleanup?.();
    existing.remove();
    document.body.style.overflow = '';
  }
}
