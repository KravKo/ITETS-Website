import { fetchLinks, getResolvedSiteLinks } from '../services/googleSheets.js';
import { escapeHtml, safeUrl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { refreshScrollReveals } from '../utils/scrollMotion.js';

const AVAILABLE_TEAMS = [
  {
    iconName: 'award',
    name: 'Executive Committee',
    desc: 'Guides club strategy, department coordination, and annual planning for ITETS.',
  },
  {
    iconName: 'code',
    name: 'Technical Team',
    desc: 'Leads coding workshops, developer tooling sessions, and club engineering projects.',
  },
  {
    iconName: 'palette',
    name: 'Creative Team',
    desc: 'Designs visual identities, event posters, UI assets, and photography coverage.',
  },
  {
    iconName: 'cpu',
    name: 'Research & Development',
    desc: 'Explores emerging technologies, open-source initiatives, and student research.',
  },
  {
    iconName: 'megaphone',
    name: 'Marketing & Outreach',
    desc: 'Manages community communications, announcements, and cross-college partnerships.',
  },
  {
    iconName: 'calendar-check',
    name: 'Event Management',
    desc: 'Plans logistics, schedules, speaker coordination, and smooth on-campus execution.',
  },
];

function buildJoinHtml() {
  const { googleForms, email: resolvedEmail } = getResolvedSiteLinks();
  const membershipUrl = safeUrl(googleForms.membershipUrl);
  const membershipEmbedUrl = safeUrl(googleForms.membershipEmbedUrl);
  const teamApplicationUrl = safeUrl(googleForms.teamApplicationUrl);
  const contactUrl = safeUrl(googleForms.contactUrl);
  const email = (resolvedEmail || '').trim();

  return `
    <section class="page-hero">
      <div class="container">
        <span class="section-eyebrow">${icon('sparkles')} Membership &amp; Recruitment</span>
        <h1 class="page-hero__title">Join ITETS</h1>
        <p class="page-hero__desc">
          Become part of the official IT Department club at NCIT College. Collaborate with fellow students, build real projects, and help shape our technical community.
        </p>

        <div class="hero__actions" style="margin-top: 24px; margin-bottom: 0; display:flex; flex-wrap:wrap; gap:12px;">
          ${
            membershipUrl
              ? `<a href="${escapeHtml(membershipUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--gold btn--lg">
                  Apply Now ${icon('external-link')}
                </a>`
              : `<a href="#application-section" class="btn btn--gold btn--lg">
                  Apply Now ${icon('arrow-right')}
                </a>`
          }
          ${
            teamApplicationUrl
              ? `<a href="${escapeHtml(teamApplicationUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--glass btn--lg">
                  Team Application ${icon('external-link')}
                </a>`
              : ''
          }
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">${icon('lightbulb')} Why Join ITETS</span>
            <h2 class="section-title">What you gain as a member</h2>
            <p class="section-subtitle">
              Whether you are in your first semester or preparing for graduation, ITETS offers structured opportunities to learn and contribute.
            </p>
          </div>
        </div>

        <div class="grid grid--3">
          <div class="feature-card">
            <div class="feature-card__icon">${icon('terminal')}</div>
            <h3 class="feature-card__title">Hands-On Technical Skills</h3>
            <p class="feature-card__desc">
              Learn software engineering workflows, Git, web technologies, cloud fundamentals, and practical system design through peer-led workshops.
            </p>
          </div>

          <div class="feature-card">
            <div class="feature-card__icon">${icon('users')}</div>
            <h3 class="feature-card__title">Peer &amp; Alumni Network</h3>
            <p class="feature-card__desc">
              Collaborate with students across NCIT batches, connect with senior mentors, and engage with guest engineers and alumni.
            </p>
          </div>

          <div class="feature-card">
            <div class="feature-card__icon">${icon('rocket')}</div>
            <h3 class="feature-card__title">Leadership &amp; Portfolios</h3>
            <p class="feature-card__desc">
              Build real team projects, organize college-wide tech events, and develop communication and leadership experience.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--subtle">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">${icon('layers')} Available Teams</span>
            <h2 class="section-title">Find where you fit best</h2>
            <p class="section-subtitle">
              Members can contribute across technical, creative, research, outreach, and event operations teams.
            </p>
          </div>
        </div>

        <div class="grid grid--3">
          ${AVAILABLE_TEAMS.map(
            (team) => `
            <div class="feature-card">
              <div class="feature-card__icon">${icon(team.iconName)}</div>
              <h3 class="feature-card__title">${escapeHtml(team.name)}</h3>
              <p class="feature-card__desc">${escapeHtml(team.desc)}</p>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <section id="application-section" class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">${icon('check-circle')} Application</span>
            <h2 class="section-title">Submit your membership application</h2>
            <p class="section-subtitle">
              All ITETS applications are collected securely via official Google Forms managed by the club committee.
            </p>
          </div>
          ${
            membershipUrl
              ? `<a href="${escapeHtml(membershipUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">
                  Open Google Form ${icon('external-link')}
                </a>`
              : ''
          }
        </div>

        ${
          membershipEmbedUrl
            ? `
            <div class="embed-frame-wrap">
              <iframe
                src="${escapeHtml(membershipEmbedUrl)}"
                class="embed-frame"
                title="ITETS Membership Application Form"
                loading="lazy"
              >Loading membership application form...</iframe>
            </div>
          `
            : membershipUrl
              ? `
              <div class="cta-banner">
                <div>
                  <h3 class="cta-banner__title">Applications are open</h3>
                  <p class="cta-banner__desc">
                    Click "Apply Now" to fill out the official ITETS Google Form using your student details.
                  </p>
                </div>
                <div class="cta-banner__actions">
                  <a href="${escapeHtml(membershipUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--lg">
                    Apply Now ${icon('external-link')}
                  </a>
                </div>
              </div>
            `
              : `
              <div class="state-box" role="status">
                <div class="state-box__icon">${icon('info')}</div>
                <h3 class="state-box__title">Membership Google Form link not configured yet</h3>
                <p class="state-box__desc">
                  Committee maintainers can activate the "Apply Now" button and embedded form by adding a
                  <code>membership_url</code> row in the Google Sheets <code>Links</code> tab (or setting
                  <code>googleForms.membershipUrl</code> in <code>src/config/config.js</code>).
                </p>
                ${
                  contactUrl
                    ? `<a href="${escapeHtml(contactUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary btn--sm">Contact Committee ${icon('external-link')}</a>`
                    : email
                      ? `<a href="mailto:${escapeHtml(email)}" class="btn btn--secondary btn--sm">Email ${escapeHtml(email)}</a>`
                      : ''
                }
              </div>
            `
        }
      </div>
    </section>
  `;
}

export function renderJoinPage() {
  return `<div id="join-page-root">${buildJoinHtml()}</div>`;
}

export async function mountJoinPage() {
  await fetchLinks().catch(() => {});
  const root = document.getElementById('join-page-root');
  if (!root || !document.body.contains(root)) return;
  root.innerHTML = buildJoinHtml();
  refreshScrollReveals(root);
}
