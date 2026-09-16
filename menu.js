// DSC 2.0 — Interactive Logic: WarholArts Preloader, GSAP Animations, Navigation & Image Loader

// 1. Dynamic Hero Image Configuration (8 Photos)
const HERO_IMAGES = [
  {
    slot: 1,
    src: 'images/young-man-wearing-blue-outfit-blinking-eye.jpg',
    alt: 'Young man in blue outfit blinking'
  },
  {
    slot: 2,
    src: 'images/young-man-wearing-blue-outfit-funny-face.jpg',
    alt: 'Young man in blue outfit making funny face'
  },
  {
    slot: 3,
    src: 'images/young-man-wearing-blue-outfit-doing-three-number-gesture.jpg',
    alt: 'Young man doing three number gesture'
  },
  {
    slot: 4,
    src: 'images/young-man-wearing-blue-outfit-using-old-cam.jpg',
    alt: 'Young man using vintage camera'
  },
  {
    slot: 5,
    src: 'images/young-man-wearing-blue-outfit.jpg',
    alt: 'Young man in blue outfit'
  },
  {
    slot: 6,
    src: 'images/young-man-wearing-blue-outfit-doing-stop-gesture.jpg',
    alt: 'Young man doing stop gesture',
    isAccent: true
  },
  {
    slot: 7,
    src: 'images/young-man-wearing-blue-outfit-holding-gesture.jpg',
    alt: 'Young man holding gesture'
  },
  {
    slot: 8,
    src: 'images/young-man-wearing-blue-outfit-doing-looser-gesture.jpg',
    alt: 'Young man in blue outfit gesture'
  }
];

let assetsReady = false;
let imagesLoadedCount = 0;

/**
 * Loads images dynamically into placeholder slots with smooth GSAP fade-in
 */
function loadHeroImages(onAllLoaded) {
  HERO_IMAGES.forEach((item) => {
    const slotEl = document.querySelector(`[data-slot="${item.slot}"]`);
    if (!slotEl) return;

    const img = new Image();
    img.src = item.src;
    img.alt = item.alt;
    img.className = 'hero-img';

    img.onload = () => {
      slotEl.innerHTML = '';
      slotEl.appendChild(img);

      if (typeof gsap !== 'undefined') {
        gsap.to(img, {
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out'
        });
      } else {
        img.style.opacity = '1';
      }

      imagesLoadedCount++;
      if (imagesLoadedCount >= HERO_IMAGES.length && typeof onAllLoaded === 'function') {
        onAllLoaded();
      }
    };

    img.onerror = () => {
      console.warn(`Failed to load image for slot ${item.slot}: ${item.src}`);
      imagesLoadedCount++;
      if (imagesLoadedCount >= HERO_IMAGES.length && typeof onAllLoaded === 'function') {
        onAllLoaded();
      }
    };
  });
}

/**
 * STILL PROCESSING_ | Pitch Black Preloader Engine
 * Drives the segmented progress bar from 0% → 99% (holding until assets ready),
 * then completes to 100% and fades out to reveal the main site.
 */
function initEditorialPreloader() {
  const TOTAL_SEGMENTS = 24;
  const preloaderEl = document.getElementById('preloader');
  const segmentStrip = document.getElementById('preloader-segments');
  const pctText = document.getElementById('preloader-pct');
  const statusText = document.getElementById('preloader-status-text');
  const badgeEl = document.getElementById('preloader-badge');
  const subStatusEl = document.getElementById('preloader-sub-status');

  if (!preloaderEl || !segmentStrip) return;

  document.body.classList.add('loading');

  // Create segment elements
  const segmentElements = [];
  for (let i = 0; i < TOTAL_SEGMENTS; i++) {
    const seg = document.createElement('div');
    seg.className = 'preloader-segment';
    segmentStrip.appendChild(seg);
    segmentElements.push(seg);
  }

  // Audio context for tick sounds
  let audioCtx = null;

  function playTickSound() {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(70, audioCtx.currentTime + 0.035);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.035);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.035);
    } catch(e) { /* Autoplay policy fallback */ }
  }

  // Update visual display
  function updateDisplay(pct) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    const activeCount = Math.round((clamped / 100) * TOTAL_SEGMENTS);

    let changed = false;
    segmentElements.forEach((el, index) => {
      const shouldBeActive = index < activeCount;
      if (el.classList.contains('active') !== shouldBeActive) changed = true;
      el.classList.toggle('active', shouldBeActive);
    });

    if (pctText) pctText.textContent = `${clamped}%`;
    segmentStrip.setAttribute('aria-valuenow', clamped);

    if (changed) playTickSound();

    // Update status labels
    if (clamped >= 100) {
      if (badgeEl) { badgeEl.textContent = 'ARRIVED'; badgeEl.style.backgroundColor = '#ffffff'; badgeEl.style.color = '#000000'; }
      if (subStatusEl) subStatusEl.textContent = 'PROTOCOL COMPLETE';
      if (statusText) statusText.textContent = 'READY';
    } else if (clamped >= 99) {
      if (badgeEl) { badgeEl.textContent = 'SYNCING'; badgeEl.style.backgroundColor = '#ff1e27'; badgeEl.style.color = '#ffffff'; }
      if (subStatusEl) subStatusEl.textContent = 'WAITING FOR ASSETS';
      if (statusText) statusText.textContent = 'SYNCING ASSETS';
    } else if (clamped > 0) {
      if (badgeEl) { badgeEl.textContent = 'IN TRANSIT'; badgeEl.style.backgroundColor = '#ff1e27'; badgeEl.style.color = '#ffffff'; }
      if (subStatusEl) subStatusEl.textContent = 'STILL PROCESSING';
      if (statusText) statusText.textContent = 'LOADING ASSETS';
    }
  }

  // Exit sequence: fade out preloader, reveal site
  let exitTriggered = false;

  function runExitSequence() {
    if (exitTriggered) return;
    exitTriggered = true;

    updateDisplay(100);

    // Short pause at 100% so user sees "ARRIVED" state
    setTimeout(() => {
      if (typeof gsap !== 'undefined') {
        // Scale down the poster card with GSAP
        gsap.to('#preloader-poster', {
          scale: 0.92,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.in',
          onComplete: () => {
            // Fade the black background
            preloaderEl.classList.add('preloader-exit');
            setTimeout(() => {
              preloaderEl.style.display = 'none';
              document.body.classList.remove('loading');
              initHeroEntrance();
            }, 650);
          }
        });
      } else {
        preloaderEl.classList.add('preloader-exit');
        setTimeout(() => {
          preloaderEl.style.display = 'none';
          document.body.classList.remove('loading');
          initHeroEntrance();
        }, 650);
      }
    }, 400);
  }

  // Asset readiness tracker
  const checkAssets = () => { assetsReady = true; };
  loadHeroImages(checkAssets);
  if (document.readyState === 'complete') {
    checkAssets();
  } else {
    window.addEventListener('load', checkAssets);
  }

  // Animated counter logic using GSAP or fallback
  if (typeof gsap !== 'undefined') {
    const counterState = { val: 0 };

    // Animate from 0 → 99
    gsap.to(counterState, {
      val: 99,
      duration: 2.0,
      ease: 'power2.out',
      onUpdate: () => {
        updateDisplay(Math.round(counterState.val));
      },
      onComplete: () => {
        if (assetsReady) {
          finishToHundred();
        } else {
          // Hold at 99% until assets ready
          const waitInterval = setInterval(() => {
            if (assetsReady) {
              clearInterval(waitInterval);
              finishToHundred();
            }
          }, 80);
        }
      }
    });

    function finishToHundred() {
      gsap.to(counterState, {
        val: 100,
        duration: 0.25,
        ease: 'power1.out',
        onUpdate: () => {
          updateDisplay(Math.round(counterState.val));
        },
        onComplete: () => {
          setTimeout(runExitSequence, 120);
        }
      });
    }
  } else {
    // Fallback: simple interval-based animation
    let fallbackPct = 0;
    const fallbackInterval = setInterval(() => {
      if (fallbackPct < 99) {
        const step = Math.random() > 0.6 ? 3 : (Math.random() > 0.3 ? 2 : 1);
        fallbackPct = Math.min(99, fallbackPct + step);
        updateDisplay(fallbackPct);
      } else if (assetsReady) {
        clearInterval(fallbackInterval);
        updateDisplay(100);
        setTimeout(runExitSequence, 200);
      }
    }, 60);
  }
}

/**
 * Hero Section GSAP Master Entrance Timeline
 * Staggers grid items from center outward with smooth expo easing
 */
function initHeroEntrance() {
  if (typeof gsap === 'undefined') return;

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

  tl.from('.grid-item:not(.gi-tagline)', {
    y: 35,
    opacity: 0,
    scale: 0.92,
    duration: 1.1,
    stagger: {
      each: 0.08,
      from: 'center'
    }
  })
  .from('.hero-tagline', {
    y: 20,
    opacity: 0,
    duration: 0.8
  }, '-=0.6')
  .from('.hero-title-strip', {
    y: 45,
    opacity: 0,
    duration: 1.2
  }, '-=0.5');
}

/**
 * Fullscreen Navigation Menu with GSAP Animations
 */
function initNavigationMenu() {
  const menuBtn = document.getElementById('nav-menu-btn');
  const closeBtn = document.getElementById('menu-close-btn');
  const overlay = document.getElementById('menu-overlay');
  const menuLinks = document.querySelectorAll('.menu-link');

  function openMenu() {
    document.body.classList.add('menu-open');

    if (typeof gsap !== 'undefined') {
      overlay.style.visibility = 'visible';
      gsap.to(overlay, {
        opacity: 1,
        duration: 0.45,
        ease: 'power2.out'
      });

      gsap.fromTo(
        '.menu-link',
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'expo.out',
          stagger: 0.07,
          delay: 0.1,
          overwrite: 'auto'
        }
      );
    } else {
      overlay.classList.add('open');
    }
  }

  function closeMenu() {
    document.body.classList.remove('menu-open');

    if (typeof gsap !== 'undefined') {
      gsap.to(overlay, {
        opacity: 0,
        duration: 0.35,
        ease: 'power2.in',
        onComplete: () => {
          overlay.style.visibility = 'hidden';
        }
      });
    } else {
      overlay.classList.remove('open');
    }
  }

  if (menuBtn && overlay) {
    menuBtn.addEventListener('click', openMenu);
  }

  if (closeBtn && overlay) {
    closeBtn.addEventListener('click', closeMenu);
  }

  menuLinks.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay && overlay.style.visibility === 'visible') {
      closeMenu();
    }
  });
}

/**
 * Interactive Hero Grid: Persistent Hover Tweens + Tagline Cross-Fade via GSAP
 */
function initHeroInteractions() {
  const tagline = document.querySelector('.hero-tagline');
  const gridItems = document.querySelectorAll('.grid-item[data-tagline]');
  let activeItem = null;

  function swapTaglineText(newHTML) {
    if (!tagline) return;

    if (typeof gsap !== 'undefined') {
      gsap.timeline({ overwrite: 'auto' })
        .to(tagline, {
          opacity: 0,
          y: 6,
          duration: 0.2,
          ease: 'power2.in'
        })
        .call(() => {
          tagline.innerHTML = newHTML;
        })
        .to(tagline, {
          opacity: 1,
          y: 0,
          duration: 0.35,
          ease: 'expo.out'
        });
    } else {
      tagline.innerHTML = newHTML;
    }
  }

  gridItems.forEach((item) => {
    item.addEventListener('mouseenter', () => {
      if (activeItem === item) return;

      const currentImg = item.querySelector('.hero-img');

      // Animate current active card
      if (typeof gsap !== 'undefined') {
        gsap.to(item, {
          scale: 1.08,
          duration: 0.8,
          ease: 'expo.out',
          overwrite: 'auto',
          zIndex: 20,
          boxShadow: '0 16px 32px rgba(0, 0, 0, 0.28)'
        });

        if (currentImg) {
          gsap.to(currentImg, {
            scale: 1.0,
            filter: 'grayscale(0%) contrast(100%)',
            duration: 0.8,
            ease: 'expo.out',
            overwrite: 'auto'
          });
        }
      }

      // Revert previous active card
      if (activeItem && activeItem !== item) {
        const prevImg = activeItem.querySelector('.hero-img');

        if (typeof gsap !== 'undefined') {
          gsap.to(activeItem, {
            scale: 1.0,
            duration: 0.65,
            ease: 'expo.out',
            overwrite: 'auto',
            zIndex: 1,
            boxShadow: '0 4px 10px rgba(0, 0, 0, 0.08)'
          });

          if (prevImg) {
            gsap.to(prevImg, {
              scale: 1.24,
              filter: 'grayscale(100%) contrast(108%)',
              duration: 0.65,
              ease: 'expo.out',
              overwrite: 'auto'
            });
          }
        }
      }

      activeItem = item;

      // Swap tagline text smoothly
      const text = item.getAttribute('data-tagline');
      if (text) swapTaglineText(text);
    });
  });
}

/**
 * ScrollTrigger Animations for Red Section & Marquee Loop
 */
function initRedSectionAnimations() {
  if (typeof gsap === 'undefined') return;

  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Header & Content Entrance
    gsap.from('.red-heading', {
      scrollTrigger: {
        trigger: '.red-section',
        start: 'top 80%'
      },
      y: 50,
      opacity: 0,
      duration: 1.1,
      ease: 'expo.out'
    });

    gsap.from(['.red-label', '.red-description'], {
      scrollTrigger: {
        trigger: '.red-section',
        start: 'top 80%'
      },
      y: 30,
      opacity: 0,
      duration: 0.9,
      stagger: 0.15,
      ease: 'expo.out'
    });

    // Stat Counter Animation
    const statCards = document.querySelectorAll('.red-stat');
    statCards.forEach((card) => {
      const numEl = card.querySelector('.red-stat-number');
      if (!numEl) return;

      const rawText = numEl.innerText.trim();
      const targetVal = parseInt(rawText, 10);
      const suffix = rawText.replace(/[0-9]/g, '');

      if (isNaN(targetVal)) return;

      const counterObj = { val: 0 };

      gsap.to(counterObj, {
        scrollTrigger: {
          trigger: card,
          start: 'top 88%',
          once: true
        },
        val: targetVal,
        duration: 1.8,
        ease: 'power2.out',
        onUpdate: () => {
          numEl.innerText = Math.round(counterObj.val) + suffix;
        }
      });
    });
  }

  // Infinite Seamless Marquee Loop
  const marqueeSpans = document.querySelectorAll('.red-section-marquee span');
  if (marqueeSpans.length > 0) {
    gsap.to(marqueeSpans, {
      xPercent: -100,
      repeat: -1,
      duration: 16,
      ease: 'none'
    });
  }
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  initEditorialPreloader();
  initNavigationMenu();
  initHeroInteractions();
  initRedSectionAnimations();
});
