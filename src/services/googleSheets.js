import siteConfig from '../config/config.js';
import { dateTimestamp, safeUrl } from '../utils/dom.js';

const memoryCache = new Map();
const STORAGE_PREFIX = 'itets-sheets-v1:';

/**
 * Parses an RFC-4180 CSV string into an array of row objects keyed by
 * normalized lowercase underscore column names.
 * @param {string} csvText
 * @returns {Array<Record<string, string>>}
 */
export function parseCsv(csvText) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  const text = (csvText || '').replace(/^\uFEFF/, '');

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (char === '\n' || char === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  if (rows.length < 2) return [];

  const headers = rows[0].map((h) =>
    String(h || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '_')
  );

  const records = [];
  for (let r = 1; r < rows.length; r += 1) {
    const cells = rows[r];
    if (!cells || cells.every((cell) => String(cell || '').trim() === '')) {
      continue;
    }
    const obj = {};
    for (let c = 0; c < headers.length; c += 1) {
      if (!headers[c]) continue;
      obj[headers[c]] = String(cells[c] ?? '').trim();
    }
    records.push(obj);
  }

  return records;
}

/**
 * Checks whether a spreadsheet `published` column value represents true.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isPublishedFlag(value) {
  const normalized = String(value ?? '')
    .trim()
    .toLowerCase();
  return normalized === 'true' || normalized === '1' || normalized === 'yes' || normalized === 'y';
}

/**
 * Normalizes image URLs from Google Sheets. If a committee member pastes a
 * Google Drive file share link, converts it into a direct thumbnail URL.
 * @param {string} rawUrl
 * @param {number} [width=1200]
 * @returns {string}
 */
export function normalizeImageUrl(rawUrl, width = 1200) {
  const clean = safeUrl(rawUrl);
  if (!clean) return '';

  const fileMatch = clean.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) {
    return `https://drive.google.com/thumbnail?id=${fileMatch[1]}&sz=w${width}`;
  }

  const openMatch = clean.match(/drive\.google\.com\/(?:open|uc)\?.*[?&]?id=([a-zA-Z0-9_-]+)/);
  if (openMatch) {
    return `https://drive.google.com/thumbnail?id=${openMatch[1]}&sz=w${width}`;
  }

  return clean;
}

function readCache(key, ttlMs, allowExpired = false) {
  const mem = memoryCache.get(key);
  const now = Date.now();
  if (mem && (allowExpired || now - mem.timestamp < ttlMs)) {
    return mem.data;
  }

  try {
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.data)) {
      if (allowExpired || now - parsed.timestamp < ttlMs) {
        memoryCache.set(key, parsed);
        return parsed.data;
      }
    }
  } catch {
    // Ignore storage read errors
  }

  return null;
}

function writeCache(key, data) {
  const entry = { timestamp: Date.now(), data };
  memoryCache.set(key, entry);
  try {
    sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore quota errors
  }
}

function resolveTabSource(tabKey) {
  const { googleSheets } = siteConfig;
  const csvOverride = (googleSheets.csvUrls?.[tabKey] || '').trim();
  if (csvOverride) {
    return { type: 'csv', url: csvOverride };
  }

  const tabName = googleSheets.tabs?.[tabKey] || tabKey;
  const appsScriptUrl = (googleSheets.appsScriptUrl || '').trim();
  if (appsScriptUrl) {
    const sep = appsScriptUrl.includes('?') ? '&' : '?';
    return { type: 'json', url: `${appsScriptUrl}${sep}tab=${encodeURIComponent(tabName)}` };
  }

  const spreadsheetId = (googleSheets.spreadsheetId || '').trim();
  if (spreadsheetId) {
    return {
      type: 'csv',
      url: `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tabName)}`,
    };
  }

  return null;
}

/**
 * Fetches and caches approved (`published = TRUE`) rows for a Google Sheets tab.
 * @param {'events' | 'news' | 'teams' | 'members'} tabKey
 * @param {{ forceRefresh?: boolean }} [options]
 * @returns {Promise<{ status: 'ready' | 'unconfigured' | 'error', rows: Array<Record<string, string>>, error?: string, stale?: boolean }>}
 */
async function fetchSheetTab(tabKey, options = {}) {
  const source = resolveTabSource(tabKey);
  if (!source) {
    return { status: 'unconfigured', rows: [] };
  }

  const isDev = Boolean(import.meta.env?.DEV);
  const ttlMs = siteConfig.googleSheets.cacheTtlMs ?? 5 * 60 * 1000;
  if (!options.forceRefresh && !isDev) {
    const cached = readCache(tabKey, ttlMs, false);
    if (cached && cached.length > 0) {
      return { status: 'ready', rows: cached };
    }
  }

  try {
    const response = await fetch(source.url, { method: 'GET', cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} while loading ${tabKey}`);
    }

    let rawRows = [];
    if (source.type === 'json') {
      const json = await response.json();
      rawRows = Array.isArray(json) ? json : Array.isArray(json?.rows) ? json.rows : [];
    } else {
      const csvText = await response.text();
      rawRows = parseCsv(csvText);
    }

    const hasPublishedCol = rawRows.some((row) =>
      Object.prototype.hasOwnProperty.call(row, 'published')
    );

    if (rawRows.length > 0 && !hasPublishedCol) {
      console.warn(
        `[ITETS Sheets] Tab "${tabKey}" is missing a "published" column. Showing all rows; add a "published" column (TRUE/FALSE) to control drafts.`
      );
    }

    const publishedRows = hasPublishedCol
      ? rawRows.filter((row) => isPublishedFlag(row.published))
      : rawRows;

    if (publishedRows.length > 0) {
      writeCache(tabKey, publishedRows);
    }
    return { status: 'ready', rows: publishedRows };
  } catch (err) {
    const stale = readCache(tabKey, ttlMs, true);
    if (stale) {
      return { status: 'ready', rows: stale, stale: true };
    }
    return {
      status: 'error',
      rows: [],
      error: err instanceof Error ? err.message : 'Unable to reach Google Sheets',
    };
  }
}

/**
 * Fetches published events from the `Events` tab.
 */
export async function fetchEvents(options = {}) {
  const result = await fetchSheetTab('events', options);
  if (result.status !== 'ready') {
    return { ...result, items: [] };
  }

  const items = result.rows.map((row, idx) => {
    const rawStatus = (row.status || 'Upcoming').trim();
    const status = ['Upcoming', 'Completed', 'Cancelled'].includes(rawStatus)
      ? rawStatus
      : rawStatus.toLowerCase() === 'completed'
        ? 'Completed'
        : rawStatus.toLowerCase() === 'cancelled'
          ? 'Cancelled'
          : 'Upcoming';

    return {
      id: row.id || `event-${idx + 1}`,
      title: row.title || 'Untitled Event',
      description: row.description || '',
      date: row.date || '',
      time: row.time || '',
      location: row.location || '',
      category: row.category || 'General',
      status,
      coverImage: normalizeImageUrl(row.cover_image, 1200),
      registrationUrl: safeUrl(row.registration_url),
    };
  });

  return { ...result, items };
}

/**
 * Fetches published news posts from the `News` tab (latest first).
 */
export async function fetchNews(options = {}) {
  const result = await fetchSheetTab('news', options);
  if (result.status !== 'ready') {
    return { ...result, items: [] };
  }

  const items = result.rows
    .map((row, idx) => {
      const previewDescription =
        row.preview_description || row.short_description || row.summary || row.description || '';
      const fullDescription =
        row.full_description || row.content || row.description || previewDescription;

      return {
        id: row.id || `news-${idx + 1}`,
        title: row.title || 'Untitled Announcement',
        description: previewDescription,
        previewDescription,
        fullDescription,
        date: row.date || '',
        category: row.category || 'Updates',
        image: normalizeImageUrl(row.image, 1200),
        externalUrl: safeUrl(row.external_url),
      };
    })
    .sort((a, b) => dateTimestamp(b.date) - dateTimestamp(a.date));

  return { ...result, items };
}

/**
 * Fetches published teams and members from `Teams` and `Members` tabs.
 */
export async function fetchTeamsAndMembers(options = {}) {
  const [teamsRes, membersRes] = await Promise.all([
    fetchSheetTab('teams', options),
    fetchSheetTab('members', options),
  ]);

  if (teamsRes.status === 'unconfigured' && membersRes.status === 'unconfigured') {
    return { status: 'unconfigured', teams: [], members: [] };
  }

  if (teamsRes.status === 'error' && membersRes.status === 'error') {
    return {
      status: 'error',
      teams: [],
      members: [],
      error: teamsRes.error || membersRes.error,
    };
  }

  const members = membersRes.rows.map((row, idx) => ({
    id: row.member_id || `member-${idx + 1}`,
    name: row.name || '',
    position: row.position || '',
    teamId: (row.team_id || '').trim(),
    photo: normalizeImageUrl(row.photo, 400),
    batch: row.batch || '',
  })).filter((m) => m.name);

  const membersByTeam = new Map();
  for (const member of members) {
    const key = member.teamId.toLowerCase();
    if (!membersByTeam.has(key)) {
      membersByTeam.set(key, []);
    }
    membersByTeam.get(key).push(member);
  }

  const teams = teamsRes.rows.map((row, idx) => {
    const teamId = (row.team_id || `team-${idx + 1}`).trim();
    return {
      teamId,
      teamName: row.team_name || teamId,
      description: row.description || '',
      icon: (row.icon || 'users').trim().toLowerCase(),
      members: membersByTeam.get(teamId.toLowerCase()) || [],
    };
  });

  return {
    status: 'ready',
    teams,
    members,
    stale: Boolean(teamsRes.stale || membersRes.stale),
  };
}

let cachedLinksMap = {};
let inflightLinksPromise = null;

function normalizeLinkKey(rawKey) {
  return String(rawKey || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function buildLinksMap(rows) {
  const map = {};
  if (!Array.isArray(rows) || rows.length === 0) return map;

  // Guard against Google gviz falling back to the first tab (e.g. Events)
  // when the `Links` tab has not been created in the spreadsheet yet.
  const first = rows[0];
  const hasKeyCol =
    Object.prototype.hasOwnProperty.call(first, 'key') ||
    Object.prototype.hasOwnProperty.call(first, 'link_key') ||
    Object.prototype.hasOwnProperty.call(first, 'name');
  const hasValueCol =
    Object.prototype.hasOwnProperty.call(first, 'url') ||
    Object.prototype.hasOwnProperty.call(first, 'value') ||
    Object.prototype.hasOwnProperty.call(first, 'link');

  if (!hasKeyCol || !hasValueCol) {
    return map;
  }

  for (const row of rows) {
    const key = normalizeLinkKey(row.key ?? row.link_key ?? row.name);
    const rawVal = String(row.url ?? row.value ?? row.link ?? '').trim();
    if (!key || !rawVal) continue;
    map[key] = rawVal;
  }

  return map;
}

/**
 * Returns the latest resolved site links (Google Sheets `Links` tab
 * merged over defaults from `src/config/config.js`).
 */
export function getResolvedSiteLinks() {
  const l = cachedLinksMap;
  const pickUrl = (sheetVal, fallbackVal) => safeUrl(sheetVal) || safeUrl(fallbackVal);
  const rawEmail = (l.email || l.club_email || siteConfig.contact.email || '').trim().replace(/^mailto:/i, '');

  return {
    email: rawEmail,
    socials: {
      instagram: pickUrl(l.instagram || l.instagram_url, siteConfig.contact.socials?.instagram),
      facebook: pickUrl(l.facebook || l.facebook_url, siteConfig.contact.socials?.facebook),
      linkedin: pickUrl(l.linkedin || l.linkedin_url, siteConfig.contact.socials?.linkedin),
      github: pickUrl(l.github || l.github_url, siteConfig.contact.socials?.github),
    },
    googleForms: {
      membershipUrl: pickUrl(l.membership_url || l.membership || l.join_url, siteConfig.googleForms.membershipUrl),
      membershipEmbedUrl: pickUrl(l.membership_embed_url || l.membership_embed, siteConfig.googleForms.membershipEmbedUrl),
      teamApplicationUrl: pickUrl(l.team_application_url || l.team_url, siteConfig.googleForms.teamApplicationUrl),
      contactUrl: pickUrl(l.contact_url || l.contact, siteConfig.googleForms.contactUrl),
      contactEmbedUrl: pickUrl(l.contact_embed_url || l.contact_embed, siteConfig.googleForms.contactEmbedUrl),
    },
    campusImage: normalizeImageUrl(l.campus_image || l.campus_photo || siteConfig.brand.campusImage, 1600),
    galleryApiUrl: pickUrl(l.gallery_api_url || l.gallery_url, siteConfig.googleDrive.galleryApiUrl),
  };
}

/**
 * Fetches dynamic site links from the `Links` tab in Google Sheets.
 * @param {{ forceRefresh?: boolean }} [options]
 */
export async function fetchLinks(options = {}) {
  if (!options.forceRefresh && inflightLinksPromise) {
    return inflightLinksPromise;
  }

  const task = (async () => {
    const result = await fetchSheetTab('links', options);
    if (result.status !== 'ready') {
      return { ...result, links: getResolvedSiteLinks() };
    }

    cachedLinksMap = buildLinksMap(result.rows);
    return {
      status: 'ready',
      raw: cachedLinksMap,
      links: getResolvedSiteLinks(),
    };
  })();

  if (!options.forceRefresh) {
    inflightLinksPromise = task.finally(() => {
      inflightLinksPromise = null;
    });
    return inflightLinksPromise;
  }

  return task;
}
