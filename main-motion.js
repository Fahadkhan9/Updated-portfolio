/**
 * Main Portfolio Page (index.html) Motion.dev Choreography
 * Preserves the frame-scrubbing canvas in script.js and all existing layouts.
 */
import {
  REDUCED_MOTION,
  enrichCards,
  initPrecisionCursor,
  initInteractiveCards,
  initTelemetryScroll
} from './precision-cursor.js';

/**
 * Choreographs the hero entrance and subtle scroll parallax over the frame canvas
 * without interfering with #animation-canvas, #loader, or .hero-scroll-buffer.
 */
function initHeroMotion(motion) {
  const { animate, scroll, hover, stagger } = motion;

  const eyebrow = document.querySelector('.hero-main-title .eyebrow');
  const lines = document.querySelectorAll('.hero-main-title .reveal-line');
  const statement = document.querySelector('.hero-statement');
  const pillars = document.querySelectorAll('.hero-pillars .pillar-item');
  const heroTopGrid = document.querySelector('.hero-top-grid');
  const heroSection = document.querySelector('.hero-section');

  if (eyebrow) {
    animate(
      eyebrow,
      { opacity: [0, 1], y: [12, 0] },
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

  if (statement) {
    animate(
      statement,
      { opacity: [0, 1], y: [24, 0], scale: [0.97, 1] },
      { duration: 0.78, delay: 0.24, ease: [0.16, 1, 0.3, 1] }
    );
  }

  if (pillars.length) {
    animate(
      pillars,
      { opacity: [0, 1], y: [22, 0], scale: [0.95, 1] },
      {
        type: 'spring',
        stiffness: 300,
        damping: 24,
        delay: stagger(0.075, { startDelay: 0.34 })
      }
    );
  }

  pillars.forEach((pillar) => {
    hover(pillar, () => {
      animate(pillar, { y: -4 }, { type: 'spring', stiffness: 360, damping: 24 });
      return () => {
        animate(pillar, { y: 0 }, { type: 'spring', stiffness: 300, damping: 24 });
      };
    });
  });

  // Gentle scroll drift as user enters the 300-frame canvas scrub buffer
  if (heroTopGrid && heroSection) {
    scroll(
      animate(heroTopGrid, { y: [0, -48], opacity: [1, 0.25] }, { ease: 'linear' }),
      { target: heroSection, offset: ['start start', 'end start'] }
    );
  }
}

/**
 * Animates the Tech Stack ribbon and Engineering Metrics count-ups.
 */
function initTechAndMetrics(motion) {
  const { animate, inView, hover, stagger } = motion;

  const ribbon = document.querySelector('.tech-ribbon');
  const badges = document.querySelectorAll('.tech-badge');

  if (ribbon && badges.length) {
    inView(
      ribbon,
      () => {
        animate(
          badges,
          { opacity: [0, 1], y: [18, 0], scale: [0.9, 1] },
          {
            type: 'spring',
            stiffness: 320,
            damping: 24,
            delay: stagger(0.04)
          }
        );
      },
      { amount: 0.2 }
    );
  }

  badges.forEach((badge) => {
    hover(badge, () => {
      animate(badge, { y: -3, scale: 1.03 }, { type: 'spring', stiffness: 400, damping: 22 });
      return () => {
        animate(badge, { y: 0, scale: 1 }, { type: 'spring', stiffness: 320, damping: 24 });
      };
    });
  });

  // Metrics Grid Card: hairline sweep + numeric telemetry count-up
  const metricsCard = document.querySelector('.metrics-grid-card');
  const dividers = document.querySelectorAll('.metric-header-divider');
  const metricValues = document.querySelectorAll('.metric-value');

  if (metricsCard) {
    inView(
      metricsCard,
      () => {
        if (dividers.length) {
          animate(
            dividers,
            { scaleX: [0, 1] },
            { duration: 0.85, delay: stagger(0.14), ease: [0.16, 1, 0.3, 1] }
          );
        }

        metricValues.forEach((valEl, idx) => {
          const firstNode = Array.from(valEl.childNodes).find(
            (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0
          );
          if (!firstNode) return;
          const raw = firstNode.textContent.trim();
          const hasPercent = raw.endsWith('%');
          const numericTarget = parseInt(raw, 10);
          if (Number.isNaN(numericTarget)) return;

          animate(0, numericTarget, {
            duration: 1.35,
            delay: idx * 0.15,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (latest) => {
              firstNode.textContent = `${Math.round(latest)}${hasPercent ? '%' : ''}`;
            }
          });
        });
      },
      { amount: 0.25 }
    );
  }
}

/**
 * Animates the Behind the Code split header and Live Production banner.
 */
function initWorksAndRealtime(motion) {
  const { animate, inView, hover } = motion;

  const splitHeader = document.querySelector('.section-header-split');
  if (splitHeader) {
    const left = splitHeader.querySelector('.header-col-left');
    const right = splitHeader.querySelector('.header-col-right');
    inView(
      splitHeader,
      () => {
        if (left) {
          animate(left, { opacity: [0, 1], y: [26, 0] }, { duration: 0.7, ease: [0.16, 1, 0.3, 1] });
        }
        if (right) {
          animate(
            right,
            { opacity: [0, 1], y: [26, 0] },
            { duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }
          );
        }
      },
      { amount: 0.25 }
    );
  }

  const realtimeCard = document.querySelector('.realtime-work-card');
  if (realtimeCard) {
    inView(
      realtimeCard,
      () => {
        animate(
          realtimeCard,
          { opacity: [0, 1], y: [30, 0], scale: [0.97, 1] },
          { duration: 0.75, ease: [0.16, 1, 0.3, 1] }
        );
      },
      { amount: 0.2 }
    );

    hover(realtimeCard, () => {
      animate(realtimeCard, { y: -4 }, { type: 'spring', stiffness: 300, damping: 24 });
      return () => {
        animate(realtimeCard, { y: 0 }, { type: 'spring', stiffness: 280, damping: 24 });
      };
    });
  }
}

/**
 * Animates Skills Grid, 2-Week Sprint Roadmap, System Palette, and Inquiry Section.
 */
function initDisciplinesWorkflowAndContact(motion) {
  const { animate, inView, hover, press, stagger } = motion;

  // Skills Grid
  const skillsGrid = document.querySelector('.skills-grid');
  const skillCards = document.querySelectorAll('.skill-card');
  if (skillsGrid && skillCards.length) {
    inView(
      skillsGrid,
      () => {
        animate(
          skillCards,
          { opacity: [0, 1], y: [28, 0], rotateX: [12, 0], scale: [0.96, 1] },
          {
            type: 'spring',
            stiffness: 260,
            damping: 24,
            delay: stagger(0.085)
          }
        );
      },
      { amount: 0.18 }
    );
  }

  skillCards.forEach((card) => {
    const icon = card.querySelector('.skill-icon');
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

  // 2-Week Sprint Workflow Roadmap (preserves horizontal margin-left offsets)
  const roadmap = document.querySelector('.workflow-roadmap');
  const roadmapPills = document.querySelectorAll('.roadmap-pill');
  if (roadmap && roadmapPills.length) {
    inView(
      roadmap,
      () => {
        animate(
          roadmapPills,
          { opacity: [0, 1], y: [18, 0], scale: [0.9, 1] },
          {
            type: 'spring',
            stiffness: 320,
            damping: 24,
            delay: stagger(0.1)
          }
        );
      },
      { amount: 0.2 }
    );
  }

  roadmapPills.forEach((pill) => {
    hover(pill, () => {
      animate(pill, { y: -3, scale: 1.03 }, { type: 'spring', stiffness: 380, damping: 22 });
      return () => {
        animate(pill, { y: 0, scale: 1 }, { type: 'spring', stiffness: 320, damping: 24 });
      };
    });
  });

  // System Palette & Architecture Matrix (preserves mobile static layout & orbit centering)
  const paletteWrapper = document.querySelector('.palette-visual-wrapper');
  const inspectorCards = document.querySelectorAll('.inspector-card');
  const actionPillBtn = document.querySelector('.action-pill-btn');

  if (paletteWrapper && inspectorCards.length) {
    inView(
      paletteWrapper,
      () => {
        if (window.innerWidth > 768) {
          animate(
            inspectorCards,
            { opacity: [0, 1], scale: [0.92, 1], y: [18, 0] },
            {
              type: 'spring',
              stiffness: 280,
              damping: 24,
              delay: stagger(0.1)
            }
          );
        } else {
          animate(
            inspectorCards,
            { opacity: [0, 1] },
            { duration: 0.5, delay: stagger(0.08) }
          );
        }
      },
      { amount: 0.2 }
    );
  }

  inspectorCards.forEach((card) => {
    hover(card, () => {
      if (window.innerWidth <= 768) return;
      animate(card, { y: -5 }, { type: 'spring', stiffness: 340, damping: 24 });
      return () => {
        if (window.innerWidth <= 768) return;
        animate(card, { y: 0 }, { type: 'spring', stiffness: 300, damping: 24 });
      };
    });
  });

  if (actionPillBtn) {
    hover(actionPillBtn, () => {
      animate(actionPillBtn, { y: -3, scale: 1.03 }, { type: 'spring', stiffness: 380, damping: 22 });
      return () => {
        animate(actionPillBtn, { y: 0, scale: 1 }, { type: 'spring', stiffness: 320, damping: 24 });
      };
    });
    press(actionPillBtn, () => {
      animate(actionPillBtn, { scale: 0.95 }, { type: 'spring', stiffness: 500, damping: 28 });
      return () => {
        animate(actionPillBtn, { scale: 1 }, { type: 'spring', stiffness: 420, damping: 22 });
      };
    });
  }

  // Inquiry Section (preserves handleInquirySubmit and all form controls)
  const inquirySection = document.getElementById('contact');
  const inquiryHeader = document.querySelector('.inquiry-header');
  const formGroups = document.querySelectorAll('.inquiry-form .form-group');

  if (inquirySection) {
    inView(
      inquirySection,
      () => {
        if (inquiryHeader) {
          animate(
            inquiryHeader,
            { opacity: [0, 1], y: [24, 0] },
            { duration: 0.72, ease: [0.16, 1, 0.3, 1] }
          );
        }
        if (formGroups.length) {
          animate(
            formGroups,
            { opacity: [0, 1], y: [16, 0] },
            {
              duration: 0.55,
              delay: stagger(0.045, { startDelay: 0.12 }),
              ease: [0.16, 1, 0.3, 1]
            }
          );
        }
      },
      { amount: 0.15 }
    );
  }
}

async function bootstrap() {
  enrichCards('.project-card', '.card-image-wrap');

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
  initHeroMotion(motion);
  initTechAndMetrics(motion);
  initWorksAndRealtime(motion);
  initInteractiveCards(motion, {
    cardSelector: '.project-card',
    imgSelector: '.card-image-wrap img',
    tagsSelector: '.tech-tags span',
    metricSelector: '.card-metric',
    radius: '24px',
    pressSelector: '.btn-pill, .live-demo-link'
  });
  initDisciplinesWorkflowAndContact(motion);

  initTelemetryScroll(motion, [
    { selector: '.hero-section', label: '00 // HERO', amount: 0.25 },
    { selector: '.metrics-section', label: '01 // IMPACT', amount: 0.25 },
    { selector: '#projects', label: '02 // WORKS', amount: 0.2 },
    { selector: '#skills', label: '03 // SKILLS', amount: 0.2 },
    { selector: '.workflow-section', label: '04 // SPRINT', amount: 0.2 },
    { selector: '.palette-section', label: '05 // SYSTEM', amount: 0.2 },
    { selector: '#contact', label: '06 // CONTACT', amount: 0.2 }
  ]);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
