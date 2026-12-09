import { fetchTeamsAndMembers } from '../services/googleSheets.js';
import { renderEmptyState, renderErrorState, renderSkeletonGrid } from '../components/States.js';
import { assetUrl, escapeHtml, getInitials } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { refreshScrollReveals } from '../utils/scrollMotion.js';

function renderMemberCard(member) {
  const initials = getInitials(member.name);
  const avatarHtml = member.photo
    ? `
      <img
        src="${escapeHtml(member.photo)}"
        alt="${escapeHtml(member.name)}"
        class="member-card__avatar"
        loading="lazy"
        decoding="async"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-flex';"
      />
      <span class="member-card__initials" style="display:none;" aria-hidden="true">${escapeHtml(initials)}</span>
    `
    : `<span class="member-card__initials" aria-hidden="true">${escapeHtml(initials)}</span>`;

  return `
    <article class="member-card">
      ${avatarHtml}
      <div style="min-width: 0;">
        <h3 class="member-card__name">${escapeHtml(member.name)}</h3>
        ${member.position ? `<p class="member-card__role">${escapeHtml(member.position)}</p>` : ''}
        ${member.batch ? `<p class="member-card__batch">Batch ${escapeHtml(member.batch)}</p>` : ''}
      </div>
    </article>
  `;
}

export function renderTeamsPage() {
  return `
    <section class="page-hero">
      <div class="container">
        <span class="section-eyebrow">${icon('users')} Club Structure</span>
        <h1 class="page-hero__title">Teams &amp; Members</h1>
        <p class="page-hero__desc">
          Meet the student teams and committee members organizing ITETS initiatives at the IT Department, NCIT College.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container" id="teams-root">
        ${renderSkeletonGrid(4, 'grid--2')}
      </div>
    </section>
  `;
}

export async function mountTeamsPage() {
  const root = document.getElementById('teams-root');
  if (!root) return;

  const load = async (forceRefresh = false) => {
    root.innerHTML = renderSkeletonGrid(4, 'grid--2');
    const result = await fetchTeamsAndMembers({ forceRefresh });
    if (!document.body.contains(root)) return;

    if (result.status === 'unconfigured') {
      root.innerHTML = renderEmptyState({
        iconName: 'users',
        title: 'Google Sheets Teams & Members tabs are not connected yet',
        description:
          'Add your public Google Spreadsheet ID in src/config/config.js with Teams and Members tabs (published = TRUE) to display real committee teams and member profiles.',
        actionHtml: `<a href="${assetUrl('join')}" data-link="/join" class="btn btn--primary btn--sm">Apply to Join a Team</a>`,
      });
      return;
    }

    if (result.status === 'error') {
      root.innerHTML = renderErrorState({
        description: `Unable to load team profiles from Google Sheets (${result.error || 'service unavailable'}).`,
        retryId: 'retry-teams-btn',
      });
      document.getElementById('retry-teams-btn')?.addEventListener('click', () => load(true));
      return;
    }

    if (result.teams.length === 0) {
      root.innerHTML = renderEmptyState({
        iconName: 'users',
        title: 'No published team profiles yet',
        description: 'Published teams and committee members will appear here once added to the Google Sheet.',
        actionHtml: `<a href="${assetUrl('join')}" data-link="/join" class="btn btn--primary btn--sm">Join ITETS</a>`,
      });
      return;
    }

    root.innerHTML = result.teams
      .map(
        (team) => `
        <section class="team-section" data-reveal aria-labelledby="team-${escapeHtml(team.teamId)}">
          <div class="team-section__header">
            <div class="team-section__icon">${icon(team.icon || 'users')}</div>
            <div>
              <h2 id="team-${escapeHtml(team.teamId)}" class="section-title" style="font-size: 1.375rem; margin-bottom: 4px;">
                ${escapeHtml(team.teamName)}
              </h2>
              ${
                team.description
                  ? `<p class="section-subtitle" style="font-size: 0.9375rem;">${escapeHtml(team.description)}</p>`
                  : ''
              }
            </div>
          </div>

          ${
            team.members.length > 0
              ? `<div class="grid grid--3">${team.members.map(renderMemberCard).join('')}</div>`
              : `<p style="color: var(--color-text-secondary); margin-bottom: 0;">Member roster for this team will be updated shortly.</p>`
          }
        </section>
      `
      )
      .join('');

    refreshScrollReveals(root);
  };

  await load(false);
}
