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
 * WarholArts / Blacklead Studio Style Editorial Preloader
 * Live 0% -> 99% counter holding until assets resolve, then 100% split curtain reveal
 */
function initEditorialPreloader() {
  const preloaderEl = document.getElementById('preloader');
  const counterEl = document.getElementById('preloader-counter');
  const wordEl = document.getElementById('preloader-word');
  const progressFillEl = document.getElementById('preloader-progress-fill');
  const statusEl = document.querySelector('.preloader-status');

  if (!preloaderEl || !counterEl) return;

  document.body.classList.add('loading');

  const words = ['CREATIVE', 'INNOVATION', 'DESIGN', 'COMMUNITY', 'ARCHIVE', 'DSC 2.0'];
  let wordIndex = 0;

  // Kinetic word cycle
  const wordInterval = setInterval(() => {
    if (wordIndex < words.length - 1) {
      wordIndex++;
      if (wordEl && typeof gsap !== 'undefined') {
        gsap.timeline()
          .to(wordEl, { y: -10, opacity: 0, duration: 0.15, ease: 'power1.in' })
          .call(() => { wordEl.textContent = words[wordIndex]; })
          .fromTo(wordEl, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'expo.out' });
      } else if (wordEl) {
        wordEl.textContent = words[wordIndex];
      }
    }
  }, 320);

  // Asset readiness tracker
  const checkAssets = () => {
    assetsReady = true;
  };

  loadHeroImages(checkAssets);
  if (document.readyState === 'complete') {
    checkAssets();
  } else {
    window.addEventListener('load', checkAssets);
  }

  // Counter animation logic (0% -> 99% with hold at 99 until assetsReady)
  const counterState = { val: 0 };
  let exitTriggered = false;

  function runExitSequence() {
    if (exitTriggered) return;
    exitTriggered = true;
    clearInterval(wordInterval);

    if (wordEl) wordEl.textContent = 'DSC 2.0';
    if (statusEl) statusEl.textContent = 'READY';

    if (typeof gsap !== 'undefined') {
      const exitTl = gsap.timeline({
        onComplete: () => {
          preloaderEl.style.display = 'none';
          document.body.classList.remove('loading');
        }
      });

      // 1. Content fade & scale out
      exitTl.to('.preloader-content', {
        y: -30,
        opacity: 0,
        scale: 0.96,
        duration: 0.5,
        ease: 'power2.in'
      })
      // 2. Signature Shutter Split Curtain Reveal
      .to('.preloader-curtain-top', {
        yPercent: -100,
        duration: 0.95,
        ease: 'power4.inOut'
      }, '-=0.15')
      .to('.preloader-curtain-bottom', {
        yPercent: 100,
        duration: 0.95,
        ease: 'power4.inOut'
      }, '<')
      // 3. Chain seamlessly into hero entrance animation
      .add(() => {
        initHeroEntrance();
      }, '-=0.55');

    } else {
      preloaderEl.style.display = 'none';
      document.body.classList.remove('loading');
      initHeroEntrance();
    }
  }

  if (typeof gsap !== 'undefined') {
    // Initial fast climb to 99%
    gsap.to(counterState, {
      val: 99,
      duration: 1.4,
      ease: 'power2.out',
      onUpdate: () => {
        const rounded = Math.round(counterState.val);
        counterEl.textContent = rounded < 10 ? `0${rounded}` : `${rounded}`;
        if (progressFillEl) progressFillEl.style.width = `${rounded}%`;
      },
      onComplete: () => {
        // If assets already finished, complete to 100 immediately
        if (assetsReady) {
          finishToHundred();
        } else {
          // Otherwise hold at 99% until assets ready
          if (statusEl) statusEl.textContent = 'SYNCING ASSETS';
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
          counterEl.textContent = '100';
          if (progressFillEl) progressFillEl.style.width = '100%';
        },
        onComplete: () => {
          setTimeout(runExitSequence, 120);
        }
      });
    }

  } else {
    // Fallback if GSAP is unavailable
    setTimeout(() => {
      counterEl.textContent = '100';
      if (progressFillEl) progressFillEl.style.width = '100%';
      setTimeout(runExitSequence, 200);
    }, 1200);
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
