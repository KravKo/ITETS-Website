import siteConfig from '../config/config.js';
import { fetchLinks, getResolvedSiteLinks } from '../services/googleSheets.js';
import { assetUrl, escapeHtml, safeUrl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

const SOCIAL_META = [
  { key: 'instagram', label: 'Instagram', iconName: 'instagram' },
  { key: 'facebook', label: 'Facebook', iconName: 'facebook' },
  { key: 'linkedin', label: 'LinkedIn', iconName: 'linkedin' },
  { key: 'github', label: 'GitHub', iconName: 'github' },
];

/**
 * Renders the global site footer with configurable + Google Sheets `Links`
 * contact and social links.
 * @returns {string}
 */
export function renderFooter() {
  const { brand } = siteConfig;
  const links = getResolvedSiteLinks();
  const year = new Date().getFullYear();

  const email = (links.email || '').trim();
  const socialLinks = SOCIAL_META.map((item) => {
    const href = safeUrl(links.socials?.[item.key] || '');
    if (!href) return '';
    return `
      <a
        href="${escapeHtml(href)}"
        target="_blank"
        rel="noopener noreferrer"
        class="icon-btn"
        aria-label="${item.label}"
        title="${item.label}"
      >
        ${icon(item.iconName)}
      </a>
    `;
  })
    .filter(Boolean)
    .join('');

  const contactFormUrl = safeUrl(links.googleForms.contactUrl);

  return `
    <footer id="site-footer" class="footer">
      <div class="container">
        <div class="footer__grid">
          <div>
            <a href="${assetUrl('')}" data-link="/" aria-label="ITETS Home">
              <img src="${assetUrl('logo-dark.svg')}" alt="ITETS — IT Engineering Tech Sphere" class="footer__logo" height="36" />
            </a>
            <p class="footer__desc">
              ${escapeHtml(brand.description)}
            </p>
            ${socialLinks ? `<div class="footer__socials" aria-label="Official social media links">${socialLinks}</div>` : ''}
          </div>

          <div>
            <h2 class="footer__heading">Explore</h2>
            <ul class="footer__list">
              <li><a href="${assetUrl('')}" data-link="/">Home</a></li>
              <li><a href="${assetUrl('about')}" data-link="/about">About ITETS</a></li>
              <li><a href="${assetUrl('events')}" data-link="/events">Events</a></li>
              <li><a href="${assetUrl('gallery')}" data-link="/gallery">Photo Gallery</a></li>
            </ul>
          </div>

          <div>
            <h2 class="footer__heading">Community</h2>
            <ul class="footer__list">
              <li><a href="${assetUrl('teams')}" data-link="/teams">Teams &amp; Members</a></li>
              <li><a href="${assetUrl('news')}" data-link="/news">News &amp; Updates</a></li>
              <li><a href="${assetUrl('join')}" data-link="/join">Join ITETS</a></li>
              ${
                contactFormUrl
                  ? `<li><a href="${escapeHtml(contactFormUrl)}" target="_blank" rel="noopener noreferrer">Contact &amp; Feedback</a></li>`
                  : ''
              }
            </ul>
          </div>

          <div>
            <h2 class="footer__heading">Institution &amp; Contact</h2>
            <ul class="footer__list">
              <li>${escapeHtml(brand.department)}</li>
              <li>${escapeHtml(brand.institution)}</li>
              <li>${escapeHtml(brand.location)}</li>
              ${
                email
                  ? `<li><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></li>`
                  : `<li><a href="${assetUrl('join')}" data-link="/join">Membership &amp; Inquiries</a></li>`
              }
            </ul>
          </div>
        </div>

        <div class="footer__bottom">
          <p style="margin-bottom: 0;">
            &copy; ${year} ${escapeHtml(brand.shortName)} (${escapeHtml(brand.fullName)}), ${escapeHtml(brand.institution)}. All rights reserved.
          </p>
          <p style="margin-bottom: 0;">
            Official IT Department Club &middot; Nepal
          </p>
        </div>
      </div>
    </footer>
  `;
}

/**
 * Fetches dynamic links from the Google Sheets `Links` tab and refreshes
 * the footer in place once resolved.
 */
export async function refreshFooterLinks() {
  await fetchLinks().catch(() => {});
  const footerEl = document.getElementById('site-footer');
  if (!footerEl) return;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = renderFooter().trim();
  const nextFooter = wrapper.firstElementChild;
  if (nextFooter) {
    footerEl.replaceWith(nextFooter);
  }
}
