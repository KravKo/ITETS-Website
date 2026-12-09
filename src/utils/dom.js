/**
 * DOM, formatting, and sanitization helpers.
 */

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/**
 * Escapes untrusted text before inserting into HTML templates.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

/**
 * Validates URLs from external CMS sources (Google Sheets / Drive) so only
 * safe http(s) or relative asset URLs are rendered in href/src attributes.
 * @param {string} rawUrl
 * @returns {string}
 */
export function safeUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

/**
 * Formats an ISO/sheet date string into a readable format while preserving
 * unparseable human strings (e.g., "TBA") gracefully.
 * @param {string} rawDate
 * @returns {string}
 */
export function formatDate(rawDate) {
  const value = (rawDate || '').trim();
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Parses a date string to timestamp for chronological sorting.
 * Returns 0 if invalid.
 * @param {string} rawDate
 * @returns {number}
 */
export function dateTimestamp(rawDate) {
  const parsed = new Date((rawDate || '').trim());
  return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
}

/**
 * Resolves a public asset URL respecting Vite's configured BASE_URL.
 * @param {string} path
 * @returns {string}
 */
export function assetUrl(path) {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${cleanBase}${cleanPath}`;
}

/**
 * Computes 1-2 uppercase initials from a full name for avatar fallbacks.
 * @param {string} name
 * @returns {string}
 */
export function getInitials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
