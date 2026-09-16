// DSC 2.0 — About Page Animations

document.addEventListener('DOMContentLoaded', () => {
  initAboutAnimations();
  initFounderHoverEffects();
});

/**
 * GSAP Entrance Animations for about page elements
 */
function initAboutAnimations() {
  if (typeof gsap === 'undefined') return;

  const tl = gsap.timeline({
    defaults: { ease: 'expo.out' }
  });

  // Animate headline
  tl.from('.about-headline span', {
    y: 60,
    opacity: 0,
    duration: 1.2,
    stagger: 0.12
  })
  .from('.cs-eyebrow', {
    y: 20,
    opacity: 0,
    duration: 0.8
  }, '-=1.0')
  .from('.cs-rule', {
    scaleX: 0,
    transformOrigin: 'left center',
    duration: 0.8
  }, '-=0.6')
  .from('.about-intro', {
    y: 15,
    opacity: 0,
    duration: 0.6
  }, '-=0.4');

  // Mission card
  tl.from('.about-mission-card', {
    y: 30,
    opacity: 0,
    duration: 0.9
  }, '-=0.2');

  // Mission stats counter
  const statNums = document.querySelectorAll('.mission-stat-num');
  statNums.forEach(numEl => {
    const rawText = numEl.innerText.trim();
    const targetVal = parseInt(rawText, 10);
    const suffix = rawText.replace(/[0-9]/g, '');

    if (isNaN(targetVal)) return;

    const counterObj = { val: 0 };
    numEl.innerText = '0' + suffix;

    gsap.to(counterObj, {
      val: targetVal,
      duration: 2.0,
      delay: 0.8,
      ease: 'power2.out',
      onUpdate: () => {
        numEl.innerText = Math.round(counterObj.val) + suffix;
      }
    });
  });

  // Founder cards — staggered entrance
  tl.from('.founder-card', {
    y: 50,
    opacity: 0,
    duration: 1.0,
    stagger: 0.2
  }, '-=0.3');

  // Value cards — staggered
  tl.from('.value-card', {
    y: 30,
    opacity: 0,
    duration: 0.7,
    stagger: 0.1
  }, '-=0.4');

  // Metadata strips
  gsap.from('.cs-top', {
    y: -20,
    opacity: 0,
    duration: 0.8,
    delay: 0.2,
    ease: 'power2.out'
  });

  gsap.from('.cs-status-strip', {
    y: -10,
    opacity: 0,
    duration: 0.7,
    delay: 0.4,
    ease: 'power2.out'
  });

  gsap.from('.cs-bottom', {
    y: 20,
    opacity: 0,
    duration: 0.7,
    delay: 0.5,
    ease: 'power2.out'
  });
}

/**
 * Interactive hover effects on founder cards
 */
function initFounderHoverEffects() {
  if (typeof gsap === 'undefined') return;

  const cards = document.querySelectorAll('.founder-card');

  cards.forEach(card => {
    const img = card.querySelector('.founder-img');
    const overlay = card.querySelector('.founder-img-overlay');

    card.addEventListener('mouseenter', () => {
      gsap.to(img, {
        scale: 1.08,
        filter: 'grayscale(0%) contrast(100%)',
        duration: 0.6,
        ease: 'expo.out',
        overwrite: 'auto'
      });
      gsap.to(overlay, {
        opacity: 0,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto'
      });
      gsap.to(card, {
        y: -4,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(img, {
        scale: 1.0,
        filter: 'grayscale(60%) contrast(108%)',
        duration: 0.5,
        ease: 'expo.out',
        overwrite: 'auto'
      });
      gsap.to(overlay, {
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto'
      });
      gsap.to(card, {
        y: 0,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    });
  });
}
