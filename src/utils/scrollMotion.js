/**
 * Perspective Motion on Scroll & Reveal Engine
 * ---------------------------------------------------------------------------
 * Drives 3D perspective scroll parallax and IntersectionObserver card reveals
 * using GPU-composited transforms while respecting `prefers-reduced-motion`.
 */

let activeCleanup = null;

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Attaches reveal observers and scroll-linked perspective CSS variables
 * for the currently rendered page. Automatically cleans up previous listeners.
 */
export function initScrollMotion() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const reduced = prefersReducedMotion();
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

  let observer = null;
  if (reduced || typeof IntersectionObserver === 'undefined') {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => {
      const delay = el.getAttribute('data-reveal-delay');
      if (delay) {
        el.style.transitionDelay = `${delay}ms`;
      }
      observer.observe(el);
    });
  }

  let rafId = 0;

  const updateScrollVars = () => {
    rafId = 0;
    const scrollY = window.scrollY || 0;
    const vh = Math.max(window.innerHeight || 800, 1);

    const navbar = document.querySelector('.navbar');
    if (navbar) {
      navbar.classList.toggle('is-scrolled', scrollY > 24);
    }

    if (reduced) return;

    // 0 at top of hero -> 1 after scrolling one full viewport
    const heroProgress = Math.min(1, Math.max(0, scrollY / (vh * 0.85)));
    document.documentElement.style.setProperty('--hero-scroll', heroProgress.toFixed(4));

    // Per-element viewport progress for perspective-tilt sections (0 when entering -> 1 centered)
    const perspectiveEls = document.querySelectorAll('[data-scroll-perspective]');
    perspectiveEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const raw = (vh - rect.top) / (vh * 0.78);
      const clamped = Math.min(1, Math.max(0, raw));
      el.style.setProperty('--el-progress', clamped.toFixed(4));
    });
  };

  const onScroll = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(updateScrollVars);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScrollVars();

  activeCleanup = () => {
    if (observer) observer.disconnect();
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  };
}

/**
 * Observes newly injected async elements (e.g. Google Sheets / Drive cards)
 * so dynamically loaded cards also animate in with perspective motion.
 */
export function refreshScrollReveals(root = document) {
  const reduced = prefersReducedMotion();
  const els = Array.from(root.querySelectorAll('[data-reveal]:not(.is-visible)'));
  if (els.length === 0) return;

  if (reduced || typeof IntersectionObserver === 'undefined') {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  els.forEach((el) => {
    const delay = el.getAttribute('data-reveal-delay');
    if (delay) {
      el.style.transitionDelay = `${delay}ms`;
    }
    obs.observe(el);
  });
}
