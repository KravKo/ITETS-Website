/**
 * ITETS Official Website — Google Drive Photo Gallery Web App (Read-Only)
 * ---------------------------------------------------------------------------
 * Deploy this script in Google Apps Script (script.google.com) under the
 * ITETS Google account.
 *
 * Security & Access Rules:
 * - Exposes ONLY a read-only GET endpoint (`doGet`). No upload/delete/modify.
 * - Reads ONLY subfolders inside the designated `GALLERY_ROOT_FOLDER_ID`.
 * - Ignores non-image files, trashed items, and folders prefixed with `_` or `.`
 *   (useful for keeping draft/private folders hidden).
 * - Publicly displayed folders and images should have viewing permission set to
 *   "Anyone with the link -> Viewer".
 *
 * Folder Naming Convention (Optional Date):
 * - "Tech Talk 2026 | 2026-03-14"  -> title: "Tech Talk 2026", date: "2026-03-14"
 * - "2026-03-14 - Tech Talk 2026"  -> title: "Tech Talk 2026", date: "2026-03-14"
 * - "Hackathon Orientation"        -> title: "Hackathon Orientation", date: folder lastUpdated
 */

var GALLERY_ROOT_FOLDER_ID = '1Lt7AOsOn6YFbmK4GPLfQ1Hpstedp20xH';

var ALLOWED_IMAGE_MIME_TYPES = {
  'image/jpeg': true,
  'image/jpg': true,
  'image/png': true,
  'image/webp': true,
  'image/gif': true,
};

var MAX_FOLDERS = 50;
var MAX_PHOTOS_PER_FOLDER = 100;

function doGet(e) {
  try {
    if (!GALLERY_ROOT_FOLDER_ID || GALLERY_ROOT_FOLDER_ID.indexOf('REPLACE_WITH_') === 0) {
      return jsonResponse({
        ok: false,
        error: 'GALLERY_ROOT_FOLDER_ID is not configured in GalleryApi.gs.',
      });
    }

    var rootFolder;
    try {
      rootFolder = DriveApp.getFolderById(GALLERY_ROOT_FOLDER_ID);
    } catch (folderErr) {
      return jsonResponse({
        ok: false,
        error: 'Configured gallery root folder was not found or is inaccessible.',
      });
    }

    var eventFolders = [];
    var folderIterator = rootFolder.getFolders();

    while (folderIterator.hasNext() && eventFolders.length < MAX_FOLDERS) {
      var folder = folderIterator.next();
      if (folder.isTrashed()) continue;

      var rawName = String(folder.getName() || '').trim();
      if (!rawName || rawName.charAt(0) === '_' || rawName.charAt(0) === '.') {
        // Skip draft or hidden folders prefixed with "_" or "."
        continue;
      }

      var parsedMeta = parseEventFolderName(rawName, folder.getLastUpdated());
      var photos = collectFolderPhotos(folder, parsedMeta.title);

      if (photos.length === 0) continue;

      eventFolders.push({
        id: folder.getId(),
        title: parsedMeta.title,
        date: parsedMeta.date,
        photos: photos,
      });
    }

    // Sort newest events first
    eventFolders.sort(function (a, b) {
      return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
    });

    return jsonResponse({
      ok: true,
      generatedAt: new Date().toISOString(),
      events: eventFolders,
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: 'Unexpected error while reading gallery folders.',
    });
  }
}

function collectFolderPhotos(folder, eventTitle) {
  var photos = [];
  var files = folder.getFiles();

  while (files.hasNext() && photos.length < MAX_PHOTOS_PER_FOLDER) {
    var file = files.next();
    if (file.isTrashed()) continue;

    var mimeType = String(file.getMimeType() || '').toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES[mimeType]) continue;

    var fileId = file.getId();
    var fileName = stripExtension(String(file.getName() || 'Event Photo'));

    photos.push({
      id: fileId,
      name: fileName,
      eventName: eventTitle,
      mimeType: mimeType,
      thumbnailUrl: 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(fileId) + '&sz=w800',
      fullUrl: 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(fileId) + '&sz=w1600',
    });
  }

  photos.sort(function (a, b) {
    return a.name.localeCompare(b.name);
  });

  return photos;
}

function parseEventFolderName(rawName, fallbackDate) {
  var pipeParts = rawName.split('|');
  if (pipeParts.length >= 2) {
    return {
      title: pipeParts[0].trim(),
      date: pipeParts[1].trim(),
    };
  }

  var prefixMatch = rawName.match(/^(\d{4}-\d{2}-\d{2})\s*[-–]\s*(.+)$/);
  if (prefixMatch) {
    return {
      date: prefixMatch[1].trim(),
      title: prefixMatch[2].trim(),
    };
  }

  var isoFallback = fallbackDate
    ? Utilities.formatDate(fallbackDate, Session.getScriptTimeZone(), 'yyyy-MM-dd')
    : '';

  return {
    title: rawName,
    date: isoFallback,
  };
}

function stripExtension(filename) {
  return filename.replace(/\.[^/.]+$/, '');
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
