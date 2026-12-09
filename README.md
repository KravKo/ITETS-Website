# ITETS Official Website

Official website for **ITETS (IT Engineering Tech Sphere)**, the official club of the **Department of Information Technology** at **NCIT College**, Balkumari, Lalitpur, Nepal.

Built to be fast, accessible, responsive, zero-cost to host, and maintainable by future ITETS committee members **without editing code** once connected to Google Workspace.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript (ES Modules) |
| Build Tool | Vite |
| Icons | Lucide Icons |
| Typography | Google Fonts (`Inter`) |
| Hosting & CI/CD | GitHub Pages + GitHub Actions |
| Events, News, Teams CMS | Google Sheets (public CSV feed / Apps Script JSON) |
| Photo Gallery Storage | Google Drive + Read-only Google Apps Script Web App |
| Registrations & Applications | Google Forms (responses stored in separate private sheets) |
| Theme Persistence | Browser `localStorage` (`itets-theme`) |

No traditional backend server, no paid APIs, and no database are used.

---

## Project Structure

```text
itets-website/
├── .github/workflows/
│   └── deploy.yml                # GitHub Actions workflow for GitHub Pages
├── google-apps-script/
│   └── GalleryApi.gs             # Read-only Apps Script Web App for Drive gallery
├── public/
│   ├── favicon.svg               # Browser tab icon
│   ├── logo-light.svg            # ITETS logo for light theme
│   └── logo-dark.svg             # ITETS logo for dark theme
├── src/
│   ├── components/
│   │   ├── EventCard.js          # Event card + accessible detail modal
│   │   ├── Footer.js             # Footer with configurable email & social links
│   │   ├── Gallery.js            # Event photo grid + keyboard lightbox
│   │   ├── Navbar.js             # Sticky responsive navbar + mobile drawer
│   │   ├── NewsCard.js           # News & announcement card
│   │   ├── States.js             # Loading skeletons, empty & error fallbacks
│   │   └── ThemeToggle.js        # Sun/Moon light & dark mode toggle
│   ├── config/
│   │   └── config.js             # Central configuration (Sheets, Drive, Forms, socials)
│   ├── pages/
│   │   ├── about.js              # About ITETS page
│   │   ├── events.js             # Upcoming & Past Events archive page
│   │   ├── gallery.js            # Event photo gallery page
│   │   ├── home.js               # Landing page
│   │   ├── join.js               # Membership & teams overview + Google Form
│   │   ├── news.js               # News & Updates page
│   │   ├── notFound.js           # Custom 404 page
│   │   └── teams.js              # Teams & Members directory
│   ├── services/
│   │   ├── googleDrive.js        # Drive Gallery API consumer + caching
│   │   └── googleSheets.js       # RFC-4180 CSV parser + Sheets consumer + caching
│   ├── styles/
│   │   ├── global.css            # Brand colors, typography, light/dark CSS tokens
│   │   ├── components.css        # Cards, buttons, navbar, modals, lightbox, footer
│   │   └── responsive.css        # Mobile & tablet breakpoints
│   ├── utils/
│   │   ├── dom.js                # HTML escaping, URL safety, date formatting
│   │   └── icons.js              # Lucide icon helper
│   └── main.js                   # Client-side router & app entry point
├── index.html                    # Entry HTML with FOUC-free theme script
├── package.json
├── vite.config.js                # Vite config + automatic dist/404.html SPA copy
└── README.md
```

---

## Local Development

### Prerequisites

- **Node.js** 20+ (tested on Node 24) and **npm**

### Install & Run

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Build for production (outputs to dist/ and generates dist/404.html)
npm run build

# 4. Preview the production build locally
npm run preview
```

---

## Modifying the Website Design

All visual tokens live in [`src/styles/global.css`](src/styles/global.css):

- **Brand Primary:** `#084BBC` (`--color-primary`), Hover `#063B96` (`--color-primary-hover`), Light accent `#EAF1FF` (`--color-primary-tint`)
- **Light Mode:** `#FFFFFF` background, `#171717` text, `#737373` secondary text
- **Dark Mode:** `#101114` background, `#191C22` card surface, `#292D35` borders, `#FFFFFF` text
- **Components & Layout:** [`src/styles/components.css`](src/styles/components.css) and [`src/styles/responsive.css`](src/styles/responsive.css)

Theme preference is stored in `localStorage` under `itets-theme` and defaults to the visitor's OS preference (`prefers-color-scheme`) on first visit. An inline script in [`index.html`](index.html) applies `data-theme` before styles paint to prevent flashing.

---

## Google Workspace Setup (Content Management)

All configuration URLs and IDs are managed in one file: **[`src/config/config.js`](src/config/config.js)**.

### 1. Google Sheets Setup (Events, News, Teams, Members)

Create **one** Google Spreadsheet under the official ITETS Google account with **four tabs** using these exact tab names and column headers in row 1:

#### Tab 1: `Events`
| Column | Example | Notes |
|---|---|---|
| `id` | `git-workshop-2026` | Unique slug or number |
| `title` | `Git & GitHub Workshop` | Event title |
| `description` | `Hands-on version control session...` | Full description shown in modal |
| `date` | `2026-04-12` | `YYYY-MM-DD` recommended |
| `time` | `1:00 PM - 3:30 PM` | Human-readable time |
| `location` | `NCIT Seminar Hall` | Room or venue |
| `category` | `Workshop` | Used for category filter pills |
| `status` | `Upcoming` | `Upcoming`, `Completed`, or `Cancelled` |
| `cover_image` | `https://...` | Public image URL or Google Drive share link |
| `registration_url` | `https://docs.google.com/forms/...` | Google Form link (shown when Upcoming) |
| `published` | `TRUE` | Only `TRUE` rows appear on the website |

#### Tab 2: `News`
| Column | Example | Notes |
|---|---|---|
| `id` | `call-for-volunteers` | Unique ID |
| `title` | `Call for Technical Volunteers` | Post title |
| `preview_description` | `ITETS is looking for student mentors...` | Short preview shown on the card (falls back to `description`) |
| `full_description` | `Detailed announcement text...` | Full text shown in the popup modal (falls back to `description`) |
| `date` | `2026-03-20` | Used to sort latest posts first |
| `category` | `Announcements` | e.g., `Announcements`, `Events`, `Opportunities`, `Workshops`, `Club Updates` |
| `image` | `https://...` | Optional cover image |
| `external_url` | `https://...` | Optional external link button (`Open Link`) |
| `published` | `TRUE` | Only `TRUE` rows appear on the website |

#### Tab 3: `Teams`
| Column | Example | Notes |
|---|---|---|
| `team_id` | `executive` | Must match `team_id` in the `Members` tab |
| `team_name` | `Executive Committee` | Display title |
| `description` | `Leads club operations and coordination.` | Short team overview |
| `icon` | `award` | Lucide icon key (`award`, `code`, `palette`, `cpu`, `megaphone`, `calendar-check`, `users`) |
| `published` | `TRUE` | Only `TRUE` teams appear |

#### Tab 4: `Members`
| Column | Example | Notes |
|---|---|---|
| `member_id` | `m-01` | Unique ID |
| `name` | `Full Name` | Member full name |
| `position` | `President` | Role inside the team |
| `team_id` | `executive` | Matches `team_id` in `Teams` tab |
| `photo` | `https://...` | Optional public image URL or Drive share link (falls back to initials) |
| `batch` | `2022` | Optional batch year |
| `published` | `TRUE` | Only `TRUE` members appear |

#### Tab 5: `Links` (Dynamic Registration, Forms, Social & Contact Links)
Manage all site-wide registration, form, contact, and social URLs directly from Google Sheets without editing code or redeploying:

| Column | Example | Notes |
|---|---|---|
| `key` | `membership_url` | Link identifier (see supported keys below) |
| `url` | `https://forms.gle/...` | Destination URL (or email address for `email`) |
| `published` | `TRUE` | Only `TRUE` rows are active (optional; defaults active if column omitted) |

Supported `key` values in the `Links` tab:
- `membership_url` — Join ITETS "Apply Now" Google Form URL
- `membership_embed_url` — Optional embedded Google Form URL (`?embedded=true`)
- `team_application_url` — Team Application Google Form URL
- `contact_url` — Contact & Feedback Google Form URL
- `contact_embed_url` — Optional embedded Contact Form URL
- `email` — Official club email address shown in the footer
- `instagram`, `facebook`, `linkedin`, `github` — Official social media profile URLs
- `campus_image` — Optional NCIT campus photo URL override (supports Drive share links)
- `gallery_api_url` — Optional Google Apps Script `/exec` URL override

*(Any key not set in the `Links` tab falls back to [`src/config/config.js`](src/config/config.js).)*

#### Connecting the Spreadsheet
1. Click **Share** on the Google Sheet -> set General Access to **Anyone with the link -> Viewer** (read-only).
   > **Privacy rule:** Keep this spreadsheet strictly for **public** website data. Never put Google Form responses or personal phone numbers/private emails in this sheet.
2. Copy the Spreadsheet ID from the URL:
   `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`
3. Paste it into `googleSheets.spreadsheetId` in [`src/config/config.js`](src/config/config.js).
   *(Alternatively, you can paste per-tab "Publish to web" CSV URLs into `googleSheets.csvUrls`.)*

---

### 2. Google Forms Setup (Registrations & Applications)

Create separate Google Forms under the ITETS Google account for:
- **Membership Application Form** (linked on `/join`)
- **Team Application Form** (optional, linked on `/join`)
- **Event Registration Forms** (per event, pasted into the `registration_url` column of the `Events` sheet)
- **Contact / Feedback Form** (optional, linked in Footer / Join page)

**Important:** Ensure each form saves responses into its **own private** response spreadsheet accessible only to authorized ITETS committee members.

To connect membership & contact forms:
1. Open the form -> **Send** -> copy the public responder link (`https://docs.google.com/forms/d/e/.../viewform`).
2. Paste it into `googleForms.membershipUrl` in [`src/config/config.js`](src/config/config.js).
3. To embed the form directly on the `/join` page, also set `googleForms.membershipEmbedUrl` to the same URL ending with `?embedded=true`.

---

### 3. Google Drive Photo Gallery & Apps Script Deployment

#### Step A: Organize Google Drive Folders
1. Create a root folder in Google Drive, e.g., `ITETS Public Gallery`.
2. Inside it, create one subfolder per event. You can include the date in the folder name:
   - `Tech Talk 2026 | 2026-03-14`
   - or `2026-03-14 - Tech Talk 2026`
   - Prefix any draft/private folder with `_` (e.g., `_Unapproved Photos`) so the script skips it automatically.
3. Upload approved photos (`.jpg`, `.png`, `.webp`, `.gif`) into each event folder.
4. Set sharing permission on the `ITETS Public Gallery` root folder (so subfolders/images inherit it) to **Anyone with the link -> Viewer**.
5. Copy the root folder ID from its URL: `https://drive.google.com/drive/folders/<FOLDER_ID>`.

#### Step B: Deploy `GalleryApi.gs`
1. Go to [script.google.com](https://script.google.com/) signed into the ITETS Google account and create a **New project** (e.g., `ITETS Gallery API`).
2. Replace the default code with the contents of [`google-apps-script/GalleryApi.gs`](google-apps-script/GalleryApi.gs).
3. Replace `'REPLACE_WITH_PUBLIC_DRIVE_GALLERY_FOLDER_ID'` with your Drive root folder ID.
4. Save, then run `doGet` once in the editor to grant read-only Drive permission to your account.
5. Click **Deploy -> New deployment**:
   - **Type:** Web app
   - **Execute as:** Me
   - **Who has access:** Anyone
6. Authorize if prompted and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).
7. Paste that URL into `googleDrive.galleryApiUrl` in [`src/config/config.js`](src/config/config.js).

---

### 4. Official Contact & Social Links

Update `contact.email` and `contact.socials` (`instagram`, `facebook`, `linkedin`, `github`) in [`src/config/config.js`](src/config/config.js). Any empty field is cleanly omitted from the UI until configured.

---

## Deployment to GitHub Pages

This project includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) and automatic SPA routing support via `dist/404.html` in [`vite.config.js`](vite.config.js).

1. Create a GitHub organization `itets` (if available) and a repository named `itets.github.io`.
   - If using a project repository instead (e.g., `https://<user>.github.io/itets-website/`), update `VITE_BASE_PATH` in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) to `/itets-website/`.
2. Initialize Git and push to `main`:
   ```bash
   git init
   git branch -M main
   git add .
   git commit -m "Initial ITETS official website"
   git remote add origin https://github.com/itets/itets.github.io.git
   git push -u origin main
   ```
3. In the GitHub repository go to **Settings -> Pages -> Build and deployment -> Source** and select **GitHub Actions**.
4. Every push to `main` automatically builds and deploys the site to `https://itets.github.io/`.

---

## Committee Maintenance Guide (Day-to-Day Updates)

Once deployed, future ITETS committees do **not** need to edit code for routine updates:

- **Add or update an event:** Add a row to the `Events` tab in Google Sheets and set `published` to `TRUE`. Change `status` to `Completed` after the event finishes to move it to the Past Events archive.
- **Publish an announcement:** Add a row to the `News` tab and set `published` to `TRUE`.
- **Update committee teams or members:** Edit the `Teams` and `Members` tabs in Google Sheets. Set `published` to `FALSE` to archive outgoing rows without deleting history.
- **Add event photos:** Create a new folder inside `ITETS Public Gallery` in Google Drive, upload approved images, and verify public viewer access. The Gallery page updates automatically (within the 5-minute browser cache TTL).
