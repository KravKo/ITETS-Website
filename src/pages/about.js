import siteConfig from '../config/config.js';
import { assetUrl, escapeHtml } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

export function renderAboutPage() {
  const { brand } = siteConfig;

  return `
    <section class="page-hero">
      <div class="container">
        <span class="section-eyebrow">${icon('info')} About ITETS</span>
        <h1 class="page-hero__title">IT Engineering Tech Sphere</h1>
        <p class="page-hero__desc">
          ${escapeHtml(brand.description)}
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid grid--2" style="align-items: start;">
          <div class="feature-card" data-reveal data-reveal-delay="0">
            <div class="feature-card__icon">${icon('compass')}</div>
            <h2 class="feature-card__title">Our Mission</h2>
            <p class="feature-card__desc">
              To cultivate a practical, collaborative, and inclusive technical culture inside the IT Department of NCIT College—empowering students to turn classroom theory into real engineering skills, projects, and community impact.
            </p>
          </div>

          <div class="feature-card" data-reveal data-reveal-delay="90">
            <div class="feature-card__icon">${icon('rocket')}</div>
            <h2 class="feature-card__title">Our Vision</h2>
            <p class="feature-card__desc">
              To build a strong student-led technology ecosystem at NCIT where aspiring engineers, designers, and researchers support each other across batches and graduate ready to contribute meaningfully to the tech industry.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--subtle">
      <div class="container">
        <div class="section-header" data-reveal>
          <div>
            <span class="section-eyebrow">${icon('layers')} What We Do</span>
            <h2 class="section-title">Core Pillars &amp; Activities</h2>
            <p class="section-subtitle">
              Everything we organize is designed around hands-on learning, student collaboration, and real-world readiness.
            </p>
          </div>
        </div>

        <div class="grid grid--3">
          <div class="feature-card" data-reveal data-reveal-delay="0">
            <div class="feature-card__icon">${icon('terminal')}</div>
            <h3 class="feature-card__title">Technical Workshops</h3>
            <p class="feature-card__desc">
              Practical sessions covering web development, Git &amp; GitHub, cloud tools, Linux, data structures, and emerging software practices.
            </p>
          </div>

          <div class="feature-card" data-reveal data-reveal-delay="80">
            <div class="feature-card__icon">${icon('cpu')}</div>
            <h3 class="feature-card__title">Hackathons &amp; Sprints</h3>
            <p class="feature-card__desc">
              Team-based coding challenges and buildathons where students prototype solutions to real campus and community problems.
            </p>
          </div>

          <div class="feature-card" data-reveal data-reveal-delay="160">
            <div class="feature-card__icon">${icon('book-open')}</div>
            <h3 class="feature-card__title">Tech Talks &amp; Mentorship</h3>
            <p class="feature-card__desc">
              Knowledge-sharing sessions with senior students, NCIT alumni, and industry engineers on careers, internships, and research.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="cta-banner" data-scroll-perspective>
          <div>
            <h2 class="cta-banner__title">Explore our teams and upcoming programs</h2>
            <p class="cta-banner__desc">
              See who leads ITETS this term or join an upcoming event hosted by the IT Department club.
            </p>
          </div>
          <div class="cta-banner__actions">
            <a href="${assetUrl('teams')}" data-link="/teams" class="btn btn--secondary">Meet the Teams</a>
            <a href="${assetUrl('join')}" data-link="/join" class="btn btn--primary">Join ITETS ${icon('arrow-right')}</a>
          </div>
        </div>
      </div>
    </section>
  `;
}
