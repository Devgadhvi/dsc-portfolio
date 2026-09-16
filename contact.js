// DSC 2.0 — Contact Page Animations & Form Logic

document.addEventListener('DOMContentLoaded', () => {
  initContactAnimations();
  initContactForm();
});

/**
 * GSAP Entrance Animations for contact page elements
 */
function initContactAnimations() {
  if (typeof gsap === 'undefined') return;

  const tl = gsap.timeline({
    defaults: { ease: 'expo.out' }
  });

  // Animate headline
  tl.from('.contact-headline span', {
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
  .from('.cs-sub', {
    y: 15,
    opacity: 0,
    duration: 0.6
  }, '-=0.4');

  // Stagger contact cards
  tl.from('.contact-card', {
    y: 30,
    opacity: 0,
    duration: 0.7,
    stagger: 0.1
  }, '-=0.3');

  // Animate form
  tl.from('.contact-form', {
    y: 40,
    opacity: 0,
    duration: 0.9
  }, '-=0.5');

  // Animate metadata strips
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
 * Contact form validation and submission handler
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');

  if (!form) return;

  // Focus glow effect on inputs
  const inputs = form.querySelectorAll('.form-input');
  inputs.forEach(input => {
    input.addEventListener('focus', () => {
      input.parentElement.classList.add('focused');
    });
    input.addEventListener('blur', () => {
      input.parentElement.classList.remove('focused');
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const message = document.getElementById('contact-message').value.trim();

    if (!name || !email || !message) {
      showStatus('Please fill in all required fields.', 'error');
      return;
    }

    if (!isValidEmail(email)) {
      showStatus('Please enter a valid email address.', 'error');
      return;
    }

    // Simulate submission
    const btn = document.getElementById('form-submit-btn');
    btn.classList.add('sending');
    btn.querySelector('.form-submit-text').textContent = 'TRANSMITTING...';

    setTimeout(() => {
      btn.classList.remove('sending');
      btn.querySelector('.form-submit-text').textContent = 'SEND TRANSMISSION';
      showStatus('Transmission sent successfully. We\'ll get back to you soon.', 'success');
      form.reset();
    }, 1800);
  });

  function showStatus(message, type) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = 'form-status ' + type;

    if (typeof gsap !== 'undefined') {
      gsap.fromTo(statusEl, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' });
    }

    setTimeout(() => {
      if (typeof gsap !== 'undefined') {
        gsap.to(statusEl, { opacity: 0, duration: 0.3, ease: 'power2.in' });
      } else {
        statusEl.textContent = '';
      }
    }, 5000);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
