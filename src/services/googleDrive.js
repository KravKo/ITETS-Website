import siteConfig from '../config/config.js';
import { fetchLinks, getResolvedSiteLinks } from './googleSheets.js';
import { safeUrl } from '../utils/dom.js';

const CACHE_KEY = 'itets-drive-gallery-v1';
let memoryEntry = null;

function readGalleryCache(ttlMs, allowExpired = false) {
  const now = Date.now();
  if (memoryEntry && (allowExpired || now - memoryEntry.timestamp < ttlMs)) {
    return memoryEntry.data;
  }

  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.data)) {
      if (allowExpired || now - parsed.timestamp < ttlMs) {
        memoryEntry = parsed;
        return parsed.data;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function writeGalleryCache(data) {
  const entry = { timestamp: Date.now(), data };
  memoryEntry = entry;
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Fetches approved event photo folders and image metadata from the
 * read-only Google Apps Script Web App endpoint.
 * @param {{ forceRefresh?: boolean }} [options]
 * @returns {Promise<{ status: 'ready' | 'unconfigured' | 'error', events: Array<object>, error?: string, stale?: boolean }>}
 */
export async function fetchGallery(options = {}) {
  await fetchLinks(options).catch(() => {});
  const dynamicApiUrl = getResolvedSiteLinks().galleryApiUrl;
  const apiUrl = (dynamicApiUrl || siteConfig.googleDrive.galleryApiUrl || '').trim();
  if (!apiUrl) {
    return { status: 'unconfigured', events: [] };
  }

  if (!/^https?:\/\//i.test(apiUrl)) {
    return {
      status: 'error',
      events: [],
      error:
        'galleryApiUrl looks like a Drive Folder ID instead of an Apps Script Web App URL (https://script.google.com/macros/s/.../exec). Put this Folder ID into google-apps-script/GalleryApi.gs, deploy it as a Web App, and paste the /exec URL into src/config/config.js.',
    };
  }

  const isDev = Boolean(import.meta.env?.DEV);
  const ttlMs = siteConfig.googleDrive.cacheTtlMs ?? 5 * 60 * 1000;
  if (!options.forceRefresh && !isDev) {
    const cached = readGalleryCache(ttlMs, false);
    if (cached && cached.length > 0) {
      return { status: 'ready', events: cached };
    }
  }

  try {
    const response = await fetch(apiUrl, { method: 'GET', cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from Gallery API`);
    }

    const payload = await response.json();
    if (payload && payload.ok === false) {
      throw new Error(payload.error || 'Gallery endpoint returned an error');
    }

    const rawEvents = Array.isArray(payload?.events)
      ? payload.events
      : Array.isArray(payload)
        ? payload
        : [];

    const events = rawEvents
      .map((ev, idx) => {
        const photos = (Array.isArray(ev.photos) ? ev.photos : [])
          .map((photo) => {
            const thumb = safeUrl(
              photo.thumbnailUrl ||
                (photo.id ? `https://drive.google.com/thumbnail?id=${photo.id}&sz=w800` : '')
            );
            const full = safeUrl(
              photo.fullUrl ||
                (photo.id ? `https://drive.google.com/thumbnail?id=${photo.id}&sz=w1600` : '')
            ) || thumb;

            if (!thumb) return null;
            return {
              id: String(photo.id || ''),
              name: String(photo.name || ev.title || 'Event Photo'),
              eventName: String(photo.eventName || ev.title || 'ITETS Event'),
              thumbnailUrl: thumb,
              fullUrl: full,
            };
          })
          .filter(Boolean);

        return {
          id: String(ev.id || `gallery-event-${idx + 1}`),
          title: String(ev.title || ev.name || 'ITETS Event'),
          date: String(ev.date || ''),
          photos,
        };
      })
      .filter((ev) => ev.photos.length > 0);

    if (events.length > 0) {
      writeGalleryCache(events);
    }
    return { status: 'ready', events };
  } catch (err) {
    const stale = readGalleryCache(ttlMs, true);
    if (stale) {
      return { status: 'ready', events: stale, stale: true };
    }
    return {
      status: 'error',
      events: [],
      error: err instanceof Error ? err.message : 'Unable to load Google Drive gallery',
    };
  }
}
