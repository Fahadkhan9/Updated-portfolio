const FRAME_COUNT = 300;
const FRAME_PATH = (index) => `frames/ezgif-frame-${String(index).padStart(3, '0')}.jpg`;

const canvas = document.getElementById('animation-canvas');
const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
const loader = document.getElementById('loader');
const loaderProgress = document.getElementById('loader-progress');

// Image cache
const images = [];
let loadedCount = 0;
let lastRenderedIndex = -1;

// Interpolation state
let currentFrame = 1;
let targetFrame = 1;
const LERP_FACTOR = 0.12; // Snappy yet silky smooth easing

// Setup High DPI Canvas with proper device pixel ratio
function resizeCanvas() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const displayWidth = window.innerWidth;
  const displayHeight = window.innerHeight;

  const targetWidth = Math.round(displayWidth * dpr);
  const targetHeight = Math.round(displayHeight * dpr);

  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }

  // Force re-render with cover scaling
  renderFrame(Math.round(currentFrame), true);
}

// Draw image to fill screen with "cover" mode with exact pixel alignment (no subpixel tearing)
function renderCover(img) {
  if (!ctx || !img || !img.complete || img.naturalWidth === 0) return;

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const imgWidth = img.naturalWidth;
  const imgHeight = img.naturalHeight;

  const imgRatio = imgWidth / imgHeight;
  const canvasRatio = canvasWidth / canvasHeight;

  let renderWidth, renderHeight;
  let offsetX, offsetY;

  // Cover calculation with rounded integer pixel coordinates to avoid sub-pixel jitter
  if (canvasRatio > imgRatio) {
    // Landscape / Ultrawide
    renderWidth = Math.ceil(canvasWidth);
    renderHeight = Math.ceil(canvasWidth / imgRatio);
    offsetX = 0;
    offsetY = Math.floor((canvasHeight - renderHeight) / 2);
  } else {
    // Portrait / Mobile / Tablet
    renderHeight = Math.ceil(canvasHeight);
    renderWidth = Math.ceil(canvasHeight * imgRatio);
    offsetX = Math.floor((canvasWidth - renderWidth) / 2);
    offsetY = 0;
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, offsetX, offsetY, renderWidth, renderHeight);
}

// Find nearest loaded frame if current frame is not yet ready
function getBestAvailableFrame(index) {
  if (images[index] && images[index].complete && images[index].naturalWidth > 0) {
    return images[index];
  }

  // Search closest frame backwards first, then forwards
  for (let offset = 1; offset < FRAME_COUNT; offset++) {
    const prev = index - offset;
    if (prev >= 1 && images[prev] && images[prev].complete && images[prev].naturalWidth > 0) {
      return images[prev];
    }
    const next = index + offset;
    if (next <= FRAME_COUNT && images[next] && images[next].complete && images[next].naturalWidth > 0) {
      return images[next];
    }
  }
  return null;
}

function renderFrame(index, force = false) {
  const boundedIndex = Math.min(FRAME_COUNT, Math.max(1, index));
  if (!force && boundedIndex === lastRenderedIndex) return;

  const imgToDraw = getBestAvailableFrame(boundedIndex);
  if (imgToDraw) {
    renderCover(imgToDraw);
    lastRenderedIndex = boundedIndex;
  }
}

// Calculate target frame from scroll position
function updateScrollTarget() {
  const scrollTop = window.pageYOffset || window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
  
  // Animation progresses seamlessly during the Hero scroll journey
  const heroBuffer = document.querySelector('.hero-scroll-buffer');
  const bufferLimit = heroBuffer ? (heroBuffer.offsetTop + heroBuffer.offsetHeight * 0.8) : window.innerHeight * 2.2;
  const scrubRange = Math.max(window.innerHeight * 1.5, bufferLimit);

  const scrollFraction = Math.min(1, Math.max(0, scrollTop / scrubRange));
  targetFrame = 1 + scrollFraction * (FRAME_COUNT - 1);
}

// Smooth requestAnimationFrame animation loop
function tick() {
  updateScrollTarget();

  const diff = targetFrame - currentFrame;
  if (Math.abs(diff) > 0.0001) {
    currentFrame += diff * LERP_FACTOR;
    renderFrame(Math.round(currentFrame));
  }

  requestAnimationFrame(tick);
}

// Preload all frames with asynchronous GPU memory decoding
function preloadImages() {
  let initialBatchLoaded = 0;
  const INITIAL_THRESHOLD = 5;

  const hideLoader = () => {
    if (loader) {
      loader.classList.add('hidden');
      setTimeout(() => {
        loader.style.display = 'none';
      }, 500);
    }
  };

  // Safety timeout: hide loader after 1 second
  setTimeout(hideLoader, 1000);

  for (let i = 1; i <= FRAME_COUNT; i++) {
    const img = new Image();
    img.src = FRAME_PATH(i);

    const onImageReady = () => {
      loadedCount++;
      initialBatchLoaded++;

      const percent = Math.round((loadedCount / FRAME_COUNT) * 100);
      if (loaderProgress) {
        loaderProgress.textContent = `${percent}%`;
      }

      // Render first frame immediately
      if (i === 1) {
        renderFrame(1, true);
      }

      // Hide loader once initial frames are ready
      if (initialBatchLoaded >= INITIAL_THRESHOLD) {
        hideLoader();
      }
    };

    // Use async decode if supported by browser for zero-latency frame swapping
    if ('decode' in img) {
      img.decode()
        .then(onImageReady)
        .catch(() => {
          img.onload = onImageReady;
        });
    } else {
      img.onload = onImageReady;
    }

    img.onerror = () => {
      loadedCount++;
    };

    images[i] = img;
  }
}

function init() {
  resizeCanvas();
  preloadImages();
  updateScrollTarget();
  requestAnimationFrame(tick);
}

// Event Listeners
window.addEventListener('scroll', updateScrollTarget, { passive: true });
window.addEventListener('resize', resizeCanvas, { passive: true });
window.addEventListener('orientationchange', resizeCanvas, { passive: true });

const INQUIRY_EMAIL_ENDPOINT = 'https://formsubmit.co/ajax/fahad96133@gmail.com';

function getSelectedOptionLabel(id) {
  const select = document.getElementById(id);
  if (!select) return '';
  const option = select.options && select.options[select.selectedIndex];
  return option ? option.textContent.trim() : select.value;
}

// Inquiry Form Handler
async function handleInquirySubmit() {
  const submitBtn = document.getElementById('submitBtn');
  const submitLabel = submitBtn ? submitBtn.querySelector('span') : null;
  const formStatus = document.getElementById('formStatus');
  const form = document.getElementById('inquiryForm');

  const name = (document.getElementById('userName')?.value || '').trim();
  const phone = (document.getElementById('userPhone')?.value || '').trim();
  const email = (document.getElementById('userEmail')?.value || '').trim();

  const payload = {
    Name: name,
    Phone: phone,
    Email: email,
    'Launch Timeline': getSelectedOptionLabel('timeline'),
    'Biggest Technical Challenge': getSelectedOptionLabel('challenge'),
    'Estimated Engineering Budget': getSelectedOptionLabel('budget'),
    'Estimated User Scale': getSelectedOptionLabel('scale'),
    'Figma or API Specs Ready': getSelectedOptionLabel('specs'),
    'Submitted Page': window.location.href,
    _subject: `New Portfolio Inquiry from ${name || 'Visitor'}`,
    _template: 'table',
    _replyto: email
  };

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.7';
  }
  if (submitLabel) {
    submitLabel.textContent = 'SENDING INQUIRY...';
  }
  if (formStatus) {
    formStatus.className = 'form-status-msg';
    formStatus.textContent = '';
  }

  try {
    const response = await fetch(INQUIRY_EMAIL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success === false || data.success === 'false') {
      throw new Error(data.message || 'Email delivery failed');
    }

    if (formStatus) {
      formStatus.className = 'form-status-msg success';
      formStatus.textContent = '✓ Inquiry sent! Every detail has been emailed to Fahad.';
    }
    if (submitBtn) {
      submitBtn.style.opacity = '1';
      submitBtn.disabled = false;
    }
    if (submitLabel) {
      submitLabel.textContent = 'INQUIRY SENT ✓';
      setTimeout(() => {
        submitLabel.textContent = 'SUBMIT INQUIRY';
      }, 3500);
    }
    if (form) {
      form.reset();
    }
  } catch (err) {
    console.error('Inquiry submission failed:', err);
    if (formStatus) {
      formStatus.className = 'form-status-msg error';
      formStatus.textContent = 'Unable to send right now. Please try again or email fahad96133@gmail.com directly.';
    }
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
    }
    if (submitLabel) {
      submitLabel.textContent = 'SUBMIT INQUIRY';
    }
  }
}

// Start immediately if ready or on DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
