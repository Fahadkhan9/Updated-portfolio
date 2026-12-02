/**
 * Shared Motion.dev Precision Cursor, Telemetry HUD & Card Interaction Helpers
 * Used by both index.html (main-motion.js) and projects.html (projects-motion.js).
 */

export const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const FINE_POINTER = window.matchMedia('(pointer: fine)').matches;

/**
 * Injects subtle dossier index chips (SYS // 01..) and radial spotlight overlays
 * into project cards.
 */
export function enrichCards(cardSelector, imgWrapSelector, chipClass = 'card-index-chip') {
  const cards = document.querySelectorAll(cardSelector);
  cards.forEach((card, idx) => {
    if (!card.querySelector('.card-spotlight')) {
      const spotlight = document.createElement('div');
      spotlight.className = 'card-spotlight';
      spotlight.setAttribute('aria-hidden', 'true');
      card.prepend(spotlight);
    }

    const imgWrap = card.querySelector(imgWrapSelector);
    if (imgWrap && !imgWrap.querySelector(`.${chipClass}`)) {
      const indexChip = document.createElement('span');
      indexChip.className = chipClass;
      indexChip.textContent = `SYS // ${String(idx + 1).padStart(2, '0')}`;
      imgWrap.appendChild(indexChip);
    }
  });
}

/**
 * Initializes the precision architectural reticle mouse pointer.
 * Adapts to buttons/links (magnetic corner lock), cards (INSPECT / MILESTONE / PRINCIPLE),
 * and form inputs (vertical I-beam reticle), plus shutter shockwave rings on click.
 */
export function initPrecisionCursor(motion) {
  const { animate } = motion;
  const cursor = document.getElementById('precisionCursor');
  const brackets = document.getElementById('cursorBrackets');
  const core = document.getElementById('cursorCore');
  const badge = document.getElementById('cursorBadge');
  const badgeText = document.getElementById('cursorBadgeText');

  if (!cursor || !brackets || !core || !badge || !badgeText || !FINE_POINTER || REDUCED_MOTION) {
    if (cursor) cursor.style.display = 'none';
    return;
  }

  document.body.classList.add('custom-cursor-active');
  cursor.style.opacity = '0';

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let coreX = mouseX;
  let coreY = mouseY;
  let bracketX = mouseX;
  let bracketY = mouseY;
  let bracketW = 28;
  let bracketH = 28;
  let targetW = 28;
  let targetH = 28;
  let hasMoved = false;
  let lockedEl = null;
  let activeMode = 'default';

  const setCursorMode = (mode, label = '') => {
    if (activeMode === mode && badgeText.textContent === label) return;
    activeMode = mode;
    cursor.dataset.mode = mode;

    if (label) {
      badgeText.textContent = label;
    }
  };

  const inspectTarget = (target) => {
    if (!target || !(target instanceof Element)) {
      lockedEl = null;
      targetW = 28;
      targetH = 28;
      setCursorMode('default', `X:${Math.round(mouseX)} Y:${Math.round(mouseY)}`);
      return;
    }

    const inputTarget = target.closest('input, select, textarea');
    if (inputTarget) {
      lockedEl = null;
      targetW = 8;
      targetH = 24;
      setCursorMode('input', inputTarget.tagName === 'SELECT' ? 'SELECT' : 'INPUT');
      return;
    }

    const magneticTarget = target.closest(
      '.filter-btn, .btn-pill, .action-pill-btn, .live-demo-link, .repo-link, .tech-badge, .nav-links a, .logo, .social-links a, .telemetry-hud'
    );
    if (magneticTarget) {
      lockedEl = magneticTarget;
      const rect = magneticTarget.getBoundingClientRect();
      targetW = Math.min(rect.width + 14, 340);
      targetH = Math.min(rect.height + 10, 96);
      setCursorMode('lock', '');
      return;
    }

    lockedEl = null;

    if (target.closest('.project-showcase-card, .project-card')) {
      targetW = 46;
      targetH = 46;
      setCursorMode('project', 'INSPECT ↗');
      return;
    }

    if (target.closest('.realtime-work-card')) {
      targetW = 44;
      targetH = 44;
      setCursorMode('milestone', 'LIVE SYSTEM ↗');
      return;
    }

    if (target.closest('.month-card, .roadmap-pill, .inspector-card')) {
      targetW = 40;
      targetH = 40;
      setCursorMode('milestone', target.closest('.roadmap-pill') ? 'SPRINT STEP' : 'MILESTONE');
      return;
    }

    if (target.closest('.standard-card, .skill-card, .pillar-item')) {
      targetW = 40;
      targetH = 40;
      setCursorMode('standard', target.closest('.skill-card') ? 'DISCIPLINE' : 'PRINCIPLE');
      return;
    }

    targetW = 28;
    targetH = 28;
    setCursorMode('default', `X:${Math.round(mouseX)} Y:${Math.round(mouseY)}`);
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!hasMoved) {
        hasMoved = true;
        coreX = mouseX;
        coreY = mouseY;
        bracketX = mouseX;
        bracketY = mouseY;
        animate(cursor, { opacity: 1 }, { duration: 0.25 });
      }

      inspectTarget(e.target);
      if (activeMode === 'default') {
        badgeText.textContent = `X:${String(Math.round(mouseX)).padStart(3, '0')} Y:${String(Math.round(mouseY)).padStart(3, '0')}`;
      }
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    animate(cursor, { opacity: 0 }, { duration: 0.2 });
  });

  document.addEventListener('mouseenter', () => {
    if (hasMoved) {
      animate(cursor, { opacity: 1 }, { duration: 0.2 });
    }
  });

  window.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    animate(core, { scale: [1, 0.55, 1.15, 1] }, { duration: 0.32, ease: [0.16, 1, 0.3, 1] });
    animate(brackets, { scale: [1, 0.84, 1] }, { type: 'spring', stiffness: 460, damping: 24 });

    const ring = document.createElement('span');
    ring.className = 'cursor-shutter-ring';
    ring.style.left = `${e.clientX}px`;
    ring.style.top = `${e.clientY}px`;
    if (activeMode === 'milestone') {
      ring.classList.add('cyan');
    }
    document.body.appendChild(ring);

    const anim = animate(
      ring,
      { scale: [0.35, 2.5], opacity: [0.8, 0] },
      { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
    );
    anim.finished.then(() => ring.remove()).catch(() => ring.remove());
  });

  const tick = () => {
    coreX += (mouseX - coreX) * 0.45;
    coreY += (mouseY - coreY) * 0.45;

    let goalX = mouseX;
    let goalY = mouseY;

    if (lockedEl && document.contains(lockedEl)) {
      const rect = lockedEl.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      goalX = centerX + (mouseX - centerX) * 0.16;
      goalY = centerY + (mouseY - centerY) * 0.16;
      targetW = Math.min(rect.width + 14, 340);
      targetH = Math.min(rect.height + 10, 96);
    }

    const vx = goalX - bracketX;
    const vy = goalY - bracketY;
    bracketX += vx * 0.2;
    bracketY += vy * 0.2;
    bracketW += (targetW - bracketW) * 0.22;
    bracketH += (targetH - bracketH) * 0.22;

    const tilt = lockedEl || activeMode === 'input' ? 0 : Math.max(-10, Math.min(10, vx * 0.28));

    core.style.transform = `translate3d(${coreX}px, ${coreY}px, 0) translate(-50%, -50%)`;
    brackets.style.width = `${bracketW}px`;
    brackets.style.height = `${bracketH}px`;
    brackets.style.transform = `translate3d(${bracketX}px, ${bracketY}px, 0) translate(-50%, -50%) rotate(${tilt.toFixed(2)}deg)`;

    const badgeW = badge.offsetWidth || 84;
    const badgeH = badge.offsetHeight || 20;
    const flipX = bracketX + bracketW / 2 + badgeW + 16 > window.innerWidth;
    const flipY = bracketY + bracketH / 2 + badgeH + 14 > window.innerHeight;
    const badgeX = flipX ? bracketX - bracketW / 2 - badgeW - 8 : bracketX + bracketW / 2 + 8;
    const badgeY = flipY ? bracketY - bracketH / 2 - badgeH - 6 : bracketY + bracketH / 2 + 6;
    badge.style.transform = `translate3d(${badgeX}px, ${badgeY}px, 0)`;

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}

/**
 * Attaches optical aperture-wipe reveals, 3D perspective tilt, radial spotlight,
 * tech-chip waves, and metric pulses to showcase/project cards.
 */
export function initInteractiveCards(motion, config) {
  const { animate, inView, hover, press, stagger } = motion;
  const {
    cardSelector,
    imgSelector,
    tagsSelector,
    metricSelector,
    radius = '44px',
    pressSelector = '.btn-pill, .filter-btn'
  } = config;

  const cards = document.querySelectorAll(cardSelector);

  cards.forEach((card, index) => {
    const img = card.querySelector(imgSelector);
    const tags = card.querySelectorAll(tagsSelector);
    const metric = card.querySelector(metricSelector);
    const staggerDelay = (index % 3) * 0.08;

    inView(
      card,
      () => {
        animate(
          card,
          {
            opacity: [0, 1],
            y: [36, 0],
            scale: [0.96, 1],
            clipPath: [
              `inset(10% 0% 10% 0% round ${radius})`,
              `inset(0% 0% 0% 0% round ${radius})`
            ]
          },
          {
            duration: 0.78,
            delay: staggerDelay,
            ease: [0.16, 1, 0.3, 1]
          }
        );

        if (img) {
          animate(
            img,
            { scale: [1.14, 1.01] },
            { duration: 0.95, delay: staggerDelay, ease: [0.16, 1, 0.3, 1] }
          );
        }
      },
      { amount: 0.16 }
    );

    hover(card, () => {
      animate(card, { y: -7 }, { type: 'spring', stiffness: 320, damping: 24 });
      if (img) {
        animate(img, { scale: 1.06 }, { duration: 0.55, ease: [0.16, 1, 0.3, 1] });
      }
      if (tags.length) {
        animate(
          tags,
          { y: [0, -4, 0] },
          { duration: 0.38, delay: stagger(0.025), ease: [0.16, 1, 0.3, 1] }
        );
      }
      if (metric) {
        animate(metric, { scale: [1, 1.06, 1] }, { duration: 0.35 });
      }

      return () => {
        animate(
          card,
          { y: 0, rotateX: 0, rotateY: 0 },
          { type: 'spring', stiffness: 280, damping: 24 }
        );
        if (img) {
          animate(img, { scale: 1.01 }, { duration: 0.5, ease: [0.16, 1, 0.3, 1] });
        }
      };
    });

    if (FINE_POINTER) {
      card.addEventListener(
        'pointermove',
        (e) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;

          card.style.setProperty('--mx', `${(px * 100).toFixed(2)}%`);
          card.style.setProperty('--my', `${(py * 100).toFixed(2)}%`);

          const rotateY = (px - 0.5) * 6;
          const rotateX = (0.5 - py) * 5;
          animate(
            card,
            { rotateX, rotateY },
            { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
          );
        },
        { passive: true }
      );
    }
  });

  if (pressSelector) {
    press(pressSelector, (el) => {
      animate(el, { scale: 0.94 }, { type: 'spring', stiffness: 500, damping: 28 });
      return () => {
        animate(el, { scale: 1 }, { type: 'spring', stiffness: 420, damping: 22 });
      };
    });
  }
}

/**
 * Sets up the top scroll progress laser, live percentage readout,
 * and section HUD label transitions.
 */
export function initTelemetryScroll(motion, sections) {
  const { animate, scroll, inView } = motion;

  const progressBar = document.getElementById('scrollTelemetryBar');
  const telemetryHud = document.getElementById('telemetryHud');
  const telemetryLabel = document.getElementById('telemetrySectionLabel');
  const telemetryPercent = document.getElementById('telemetryPercent');

  if (progressBar) {
    scroll(animate(progressBar, { scaleX: [0, 1] }, { ease: 'linear' }));
  }

  if (telemetryPercent) {
    scroll((progress) => {
      const pct = Math.round(progress * 100);
      telemetryPercent.textContent = `${String(pct).padStart(2, '0')}%`;
    });
  }

  if (telemetryHud) {
    telemetryHud.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const updateSectionLabel = (text) => {
    if (!telemetryLabel || telemetryLabel.textContent === text) return;
    animate(telemetryLabel, { opacity: [1, 0.2, 1], y: [0, -3, 0] }, { duration: 0.28 });
    telemetryLabel.textContent = text;
  };

  sections.forEach(({ selector, label, amount = 0.2 }) => {
    const el = document.querySelector(selector);
    if (!el) return;
    inView(
      el,
      () => {
        updateSectionLabel(label);
      },
      { amount }
    );
  });
}
