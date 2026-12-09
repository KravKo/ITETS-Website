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
    .map((row, idx) => ({
      id: row.id || `news-${idx + 1}`,
      title: row.title || 'Untitled Announcement',
      description: row.description || '',
      date: row.date || '',
      category: row.category || 'Updates',
      image: normalizeImageUrl(row.image, 1200),
      externalUrl: safeUrl(row.external_url),
    }))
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
