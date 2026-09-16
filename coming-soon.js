// DSC 2.0 — Coming Soon Page: Countdown Timer + GSAP Entrance Animation

/**
 * Coming Soon GSAP Master Entrance Timeline
 * Staggers elements in with smooth expo easing on page load
 */
function initComingSoonEntrance() {
  if (typeof gsap === 'undefined') return;

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

  tl.from('.cs-top', {
    y: -20,
    opacity: 0,
    duration: 0.8
  })
  .from('.cs-status-strip', {
    y: -10,
    opacity: 0,
    duration: 0.6
  }, '-=0.4')
  .from('.cs-eyebrow', {
    x: -20,
    opacity: 0,
    duration: 0.6
  }, '-=0.3')
  .from('.cs-headline span', {
    y: 60,
    opacity: 0,
    duration: 1.2,
    stagger: 0.15
  }, '-=0.3')
  .from('.cs-rule', {
    scaleX: 0,
    opacity: 0,
    duration: 0.8,
    transformOrigin: 'left center'
  }, '-=0.6')
  .from('.cs-sub', {
    y: 15,
    opacity: 0,
    duration: 0.6
  }, '-=0.4')
  .from('.cs-timer', {
    y: 30,
    opacity: 0,
    duration: 0.9
  }, '-=0.3')
  .from('.cs-unit', {
    y: 20,
    opacity: 0,
    duration: 0.6,
    stagger: 0.08
  }, '-=0.6')
  .from('.cs-bottom', {
    y: 20,
    opacity: 0,
    duration: 0.7
  }, '-=0.4')
  .from(['.cs-frame', '.cs-corner'], {
    opacity: 0,
    duration: 1.0
  }, '-=0.5');
}

/**
 * Countdown Timer — counts down to target launch date
 * ➤ Change TARGET_DATE to your actual launch date
 */
function initCountdown() {
  const TARGET_DATE = new Date('2027-01-01T00:00:00').getTime();

  const daysEl = document.getElementById('cs-days');
  const hoursEl = document.getElementById('cs-hours');
  const minutesEl = document.getElementById('cs-minutes');
  const secondsEl = document.getElementById('cs-seconds');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  function update() {
    const now = Date.now();
    const diff = Math.max(0, TARGET_DATE - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  update();
  setInterval(update, 1000);
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  initComingSoonEntrance();
  initCountdown();
});
