/**
 * Projects Page Motion.dev Choreography
 * Imports shared cursor, telemetry HUD, and card interaction helpers.
 */
import {
  REDUCED_MOTION,
  enrichCards,
  initPrecisionCursor,
  initInteractiveCards,
  initTelemetryScroll
} from './precision-cursor.js';

/**
 * Fallback filter handler in case Motion CDN fails to load.
 */
function basicFilterProjects(category, btn) {
  document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  document.querySelectorAll('.project-showcase-card').forEach((card) => {
    const matches = category === 'all' || card.dataset.category === category;
    card.style.display = matches ? 'flex' : 'none';
  });
}

window.filterProjects = basicFilterProjects;

/**
 * Choreographs the hero title baseline-mask reveal, photon scanline, and filter dock.
 */
function initHeroChoreography(motion, syncGlider) {
  const { animate, stagger } = motion;

  const tag = document.querySelector('.hero-reveal-tag');
  const lines = document.querySelectorAll('.reveal-line');
  const subtext = document.querySelector('.projects-page-subtext');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const scanRule = document.getElementById('heroScanRule');

  if (tag) {
    animate(
      tag,
      { opacity: [0, 1], y: [14, 0], scale: [0.94, 1] },
      { duration: 0.55, ease: [0.16, 1, 0.3, 1] }
    );
  }

  if (lines.length) {
    animate(
      lines,
      { y: ['115%', '0%'], opacity: [0, 1], rotateX: [16, 0] },
      {
        duration: 0.85,
        delay: stagger(0.12, { startDelay: 0.08 }),
        ease: [0.16, 1, 0.3, 1]
      }
    );
  }

  if (subtext) {
    animate(
      subtext,
      { opacity: [0, 1], y: [18, 0] },
      { duration: 0.7, delay: 0.28, ease: [0.16, 1, 0.3, 1] }
    );
  }

  if (filterBtns.length) {
    const activeBtn = document.querySelector('#projectsFilterBar .filter-btn.active');
    const glider = document.getElementById('filterActiveGlider');
    if (glider && activeBtn) {
      glider.style.width = `${activeBtn.offsetWidth}px`;
      glider.style.height = `${activeBtn.offsetHeight}px`;
      animate(
        glider,
        {
          x: activeBtn.offsetLeft,
          y: [activeBtn.offsetTop + 14, activeBtn.offsetTop],
          opacity: [0, 1],
          scale: [0.92, 1]
        },
        {
          type: 'spring',
          stiffness: 340,
          damping: 26,
          delay: 0.34
        }
      );
    }

    animate(
      filterBtns,
      { opacity: [0, 1], y: [14, 0], scale: [0.92, 1] },
      {
        type: 'spring',
        stiffness: 340,
        damping: 26,
        delay: stagger(0.05, { startDelay: 0.34 })
      }
    ).finished.then(() => syncGlider(false)).catch(() => {});
  }

  if (scanRule) {
    animate(
      scanRule,
      { scaleX: [0, 1], opacity: [0.3, 1] },
      { duration: 1.05, delay: 0.25, ease: [0.16, 1, 0.3, 1] }
    );
  }
}

/**
 * Sets up the sliding spring glider and choreographed grid filtering.
 */
function initCategoryFilter(motion) {
  const { animate, stagger } = motion;
  const filterBar = document.getElementById('projectsFilterBar');
  const glider = document.getElementById('filterActiveGlider');
  const cards = Array.from(document.querySelectorAll('.project-showcase-card'));

  const positionGlider = (btn, animated = true) => {
    if (!glider || !btn) return;
    const props = {
      x: btn.offsetLeft,
      y: btn.offsetTop,
      width: btn.offsetWidth,
      height: btn.offsetHeight,
      opacity: 1
    };

    if (!animated) {
      glider.style.width = `${props.width}px`;
      glider.style.height = `${props.height}px`;
      glider.style.transform = `translate3d(${props.x}px, ${props.y}px, 0)`;
      glider.style.opacity = '1';
      return;
    }

    animate(glider, props, {
      type: 'spring',
      stiffness: 420,
      damping: 32
    });
  };

  const syncGlider = (animated = true) => {
    const activeBtn = filterBar?.querySelector('.filter-btn.active');
    if (activeBtn) positionGlider(activeBtn, animated);
  };

  let filterToken = 0;

  const choreographFilter = async (category, btn) => {
    const currentToken = ++filterToken;
    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    if (btn) {
      btn.classList.add('active');
      positionGlider(btn, true);
    }

    const visibleNow = cards.filter((c) => getComputedStyle(c).display !== 'none');
    if (visibleNow.length) {
      await animate(
        visibleNow,
        { opacity: 0, scale: 0.94, y: 12 },
        { duration: 0.18, ease: [0.4, 0, 1, 1] }
      ).finished.catch(() => {});
    }

    if (currentToken !== filterToken) return;

    const toShow = [];
    cards.forEach((card) => {
      const matches = category === 'all' || card.dataset.category === category;
      if (matches) {
        card.style.display = 'flex';
        toShow.push(card);
      } else {
        card.style.display = 'none';
      }
    });

    if (toShow.length) {
      animate(
        toShow,
        {
          opacity: [0, 1],
          scale: [0.94, 1],
          y: [22, 0],
          clipPath: [
            'inset(6% 0% 8% 0% round 44px)',
            'inset(0% 0% 0% 0% round 44px)'
          ]
        },
        {
          duration: 0.55,
          delay: stagger(0.055),
          ease: [0.16, 1, 0.3, 1]
        }
      );
    }
  };

  window.filterProjects = choreographFilter;

  if (filterBar) {
    window.addEventListener('resize', () => syncGlider(false), { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => syncGlider(false));
    }
    requestAnimationFrame(() => syncGlider(false));
  }

  return syncGlider;
}

/**
 * Sets up the 3-Month Retrospective timeline beam & Engineering Standards unfold.
 */
function initRetrospectiveAndStandards(motion) {
  const { animate, inView, hover, stagger } = motion;

  const retroSection = document.getElementById('retrospectiveSection');
  const beam = document.getElementById('timelineBeam');
  const nodes = document.querySelectorAll('.timeline-node');
  const monthCards = document.querySelectorAll('.month-card');

  if (retroSection) {
    inView(
      retroSection,
      () => {
        if (beam) {
          animate(
            beam,
            { scaleX: [0, 1] },
            { duration: 0.9, ease: [0.16, 1, 0.3, 1] }
          );
        }

        if (nodes.length) {
          animate(
            nodes,
            { scale: [0.3, 1.18, 1], opacity: [0, 1] },
            {
              type: 'spring',
              stiffness: 360,
              damping: 20,
              delay: stagger(0.18, { startDelay: 0.12 })
            }
          );
        }

        if (monthCards.length) {
          animate(
            monthCards,
            { opacity: [0, 1], y: [32, 0], rotateX: [12, 0] },
            {
              duration: 0.72,
              delay: stagger(0.14, { startDelay: 0.15 }),
              ease: [0.16, 1, 0.3, 1]
            }
          );
        }
      },
      { amount: 0.2 }
    );
  }

  monthCards.forEach((card) => {
    hover(card, () => {
      animate(card, { y: -6 }, { type: 'spring', stiffness: 340, damping: 24 });
      return () => {
        animate(card, { y: 0 }, { type: 'spring', stiffness: 300, damping: 24 });
      };
    });
  });

  const standardsSection = document.getElementById('standardsSection');
  const standardCards = document.querySelectorAll('.standard-card');

  if (standardsSection && standardCards.length) {
    inView(
      standardsSection,
      () => {
        animate(
          standardCards,
          { opacity: [0, 1], y: [28, 0], rotateX: [14, 0], scale: [0.95, 1] },
          {
            type: 'spring',
            stiffness: 260,
            damping: 24,
            delay: stagger(0.085)
          }
        );
      },
      { amount: 0.2 }
    );
  }

  standardCards.forEach((card) => {
    const icon = card.querySelector('.standard-icon');
    hover(card, () => {
      animate(card, { y: -6 }, { type: 'spring', stiffness: 340, damping: 24 });
      if (icon) {
        animate(
          icon,
          { scale: 1.24, rotate: [-10, 8, 0] },
          { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
        );
      }
      return () => {
        animate(card, { y: 0 }, { type: 'spring', stiffness: 300, damping: 24 });
        if (icon) {
          animate(icon, { scale: 1, rotate: 0 }, { type: 'spring', stiffness: 300, damping: 22 });
        }
      };
    });
  });

  const footerCta = document.querySelector('.footer-cta-card');
  if (footerCta) {
    inView(
      footerCta,
      () => {
        animate(
          footerCta,
          { opacity: [0, 1], y: [28, 0], scale: [0.97, 1] },
          { duration: 0.7, ease: [0.16, 1, 0.3, 1] }
        );
      },
      { amount: 0.25 }
    );
  }
}

/**
 * Atmospheric background drift synced to scroll alongside shared telemetry HUD.
 */
function initBackgroundDrift(motion) {
  const { animate, scroll } = motion;
  const glow1 = document.querySelector('.glow-1');
  const glow2 = document.querySelector('.glow-2');
  const glow3 = document.querySelector('.glow-3');
  const gridOverlay = document.querySelector('.ambient-grid-overlay');

  if (glow1) scroll(animate(glow1, { y: [0, 160], x: [0, 60] }, { ease: 'linear' }));
  if (glow2) scroll(animate(glow2, { y: [0, -180], x: [0, -50] }, { ease: 'linear' }));
  if (glow3) scroll(animate(glow3, { y: [0, -120] }, { ease: 'linear' }));
  if (gridOverlay) scroll(animate(gridOverlay, { y: [0, -64] }, { ease: 'linear' }));

  initTelemetryScroll(motion, [
    { selector: '#projectsSection', label: '01 // SYSTEMS', amount: 0.2 },
    { selector: '#retrospectiveSection', label: '02 // RETROSPECTIVE', amount: 0.2 },
    { selector: '#standardsSection', label: '03 // STANDARDS', amount: 0.2 }
  ]);
}

async function bootstrap() {
  enrichCards('.project-showcase-card', '.showcase-img-wrap');

  if (REDUCED_MOTION) return;

  let motion = null;
  try {
    motion = await import('https://cdn.jsdelivr.net/npm/motion@latest/+esm');
  } catch (err) {
    console.warn('Motion.dev could not be loaded; keeping static layout.', err);
    return;
  }

  document.body.classList.add('motion-enabled');

  initPrecisionCursor(motion);
  const syncGlider = initCategoryFilter(motion);
  initHeroChoreography(motion, syncGlider);
  initInteractiveCards(motion, {
    cardSelector: '.project-showcase-card',
    imgSelector: '.showcase-img-wrap img',
    tagsSelector: '.tech-tags span',
    metricSelector: '.showcase-metric',
    radius: '44px'
  });
  initRetrospectiveAndStandards(motion);
  initBackgroundDrift(motion);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
