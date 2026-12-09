/**
 * Central Configuration for the ITETS Official Website
 * ---------------------------------------------------------------------------
 * Future ITETS committee members only need to edit this file when connecting
 * or rotating Google Sheets, Google Forms, Google Drive Apps Script, or
 * official club contact/social links.
 *
 * IMPORTANT:
 * - Never commit private Google Form response spreadsheet URLs or secrets.
 * - Only connect publicly readable spreadsheets and read-only Web App URLs.
 */

export const siteConfig = {
  brand: {
    shortName: 'ITETS',
    fullName: 'IT Engineering Tech Sphere',
    institution: 'NCIT College',
    department: 'Department of Information Technology',
    location: 'Balkumari, Lalitpur, Nepal',
    tagline: 'Engineering Technology. Building Tomorrow.',
    description:
      'ITETS is the official IT Department club of NCIT College, bringing together technology enthusiasts to learn, collaborate, innovate, and build meaningful experiences.',
    /**
     * College Campus Photo (shown at the bottom of the Home page).
     * Drop your photo at `public/images/ncit-campus.jpg` OR paste a public URL
     * (including a Google Drive share link) below. Leave empty to auto-check
     * `/images/ncit-campus.jpg` with an architectural fallback.
     */
    campusImage: '',
  },

  /**
   * Official contact and social links.
   * Leave any field as an empty string ('') if not yet active; the UI will
   * automatically omit unconfigured links instead of showing broken links.
   */
  contact: {
    email: '', // e.g. 'itets@ncit.edu.np'
    socials: {
      instagram: '', // e.g. 'https://instagram.com/itets.ncit'
      facebook: '',  // e.g. 'https://facebook.com/itets.ncit'
      linkedin: '',  // e.g. 'https://linkedin.com/company/itets-ncit'
      github: '',    // e.g. 'https://github.com/itets'
    },
  },

  /**
   * Google Sheets CMS Configuration
   * -------------------------------------------------------------------------
   * Option 1 (Recommended): Set `spreadsheetId` to the ID from your Google
   *   Sheet URL: https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit
   *   Make sure the spreadsheet is shared as "Anyone with the link -> Viewer"
   *   and uses the exact tab names below: Events, News, Teams, Members.
   *
   * Option 2: Provide individual "Publish to web" CSV URLs in `csvUrls`
   *   (File -> Share -> Publish to web -> Choose tab -> Comma-separated values).
   *
   * Option 3: Provide a read-only Apps Script JSON URL in `appsScriptUrl`
   *   that accepts `?tab=Events` (or returns all tabs).
   */
  googleSheets: {
    spreadsheetId: '16LAl8m-0PA1vi-_Xqn-dVq7CwsnoJ4Ql',
    tabs: {
      events: 'Events',
      news: 'News',
      teams: 'Teams',
      members: 'Members',
      links: 'Links',
    },
    csvUrls: {
      events: '',
      news: '',
      teams: '',
      members: '',
      links: '',
    },
    appsScriptUrl: '',
    cacheTtlMs: 5 * 60 * 1000, // 5 minutes
  },

  /**
   * Google Drive Gallery Apps Script Configuration
   * -------------------------------------------------------------------------
   * Deploy `google-apps-script/GalleryApi.gs` as a read-only Web App
   * ("Execute as: Me", "Who has access: Anyone") and paste the /exec URL here.
   */
  googleDrive: {
    galleryApiUrl: 'https://script.google.com/macros/s/AKfycbxlUQyxDP5in-UvmNlrvZRPc5iAYnZ0f2pI-R_2S5MR8BNW4UnwFw8IbbO2_YFZCdGk/exec',
    cacheTtlMs: 5 * 60 * 1000, // 5 minutes
  },

  /**
   * Google Forms Configuration
   * -------------------------------------------------------------------------
   * Paste the public responder URLs (https://docs.google.com/forms/d/e/.../viewform)
   * and optional embed URLs (same URL with ?embedded=true).
   */
  googleForms: {
    membershipUrl: 'https://forms.gle/r5W9nm45QEKyHwL19',
    membershipEmbedUrl: '',
    teamApplicationUrl: '',
    contactUrl: '',
    contactEmbedUrl: '',
  },
};

export default siteConfig;
