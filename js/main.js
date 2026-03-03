/* =============================================
   ResumeATS Pro — Landing Page JS (main.js)
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollAnimations();
  initSmoothScroll();
  initATSGaugeAnimation();
  initCounterAnimation();
});

// ======================== NAVBAR ========================
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    });
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const isOpen = navLinks.classList.contains('open');
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close menu on link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }
}

// ======================== SMOOTH SCROLL ========================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ======================== SCROLL-IN ANIMATIONS ========================
function initScrollAnimations() {
  // Add animation classes
  const animatables = document.querySelectorAll('.feature-card, .step-card, .tip-card, .testi-card, .pricing-card, .template-card');
  animatables.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = `opacity 0.5s ease ${(i % 4) * 0.1}s, transform 0.5s ease ${(i % 4) * 0.1}s`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  animatables.forEach(el => observer.observe(el));

  // Animate section headers
  const headers = document.querySelectorAll('.section-header');
  headers.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  });

  const headerObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        headerObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  headers.forEach(el => headerObserver.observe(el));
}

// ======================== ATS GAUGE ANIMATION ========================
function initATSGaugeAnimation() {
  const gauge = document.querySelector('.gauge-fill');
  if (!gauge) return;

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      gauge.style.strokeDashoffset = '30';
      observer.disconnect();
    }
  }, { threshold: 0.5 });

  const section = document.querySelector('.ats-showcase');
  if (section) observer.observe(section);
}

// ======================== COUNTER ANIMATION ========================
function initCounterAnimation() {
  const stats = document.querySelectorAll('.stat strong');
  if (!stats.length) return;

  const parseValue = (str) => {
    if (str.includes('M+')) return { num: parseFloat(str), suffix: 'M+', isFloat: true };
    if (str.includes('%')) return { num: parseFloat(str), suffix: '%', isFloat: false };
    if (str.includes(' min')) return { num: parseFloat(str), suffix: ' min', isFloat: false };
    return { num: parseFloat(str), suffix: '', isFloat: false };
  };

  const animateCounter = (el, target, suffix, duration = 1500) => {
    const start = 0;
    const startTime = performance.now();
    const update = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease out cubic
      const current = start + (target - start) * eased;
      el.textContent = (Number.isInteger(target) ? Math.round(current) : current.toFixed(1)) + suffix;
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      stats.forEach(el => {
        const { num, suffix } = parseValue(el.textContent);
        animateCounter(el, num, suffix);
      });
      observer.disconnect();
    }
  }, { threshold: 0.5 });

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) observer.observe(heroStats);
}
