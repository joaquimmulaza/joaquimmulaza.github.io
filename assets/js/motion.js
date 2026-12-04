'use strict';

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const formatCount = (value, el) => {
    if (el.dataset.countFormat === 'space-thousands') {
      return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    }
    return String(value);
  };

  const applyFinalCounts = () => {
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = Number(el.dataset.count);
      if (!Number.isFinite(target)) return;
      el.textContent = formatCount(target, el);
    });
  };

  const resetCountsForAnimation = () => {
    document.querySelectorAll('[data-count]').forEach((el) => {
      el.textContent = formatCount(0, el);
    });
  };

  if (reduced) {
    document.documentElement.classList.add('motion-reduced');
    applyFinalCounts();
    return;
  }

  document.documentElement.classList.add('motion-enabled');
  resetCountsForAnimation();

  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      }
    },
    { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }
  );

  const markReveal = (element, delayIndex) => {
    if (!element || element.hasAttribute('data-reveal')) return;
    element.setAttribute('data-reveal', '');
    if (typeof delayIndex === 'number') {
      element.style.setProperty('--reveal-delay', `${delayIndex * 55}ms`);
    }
    revealObserver.observe(element);
  };

  document.querySelectorAll('article > header').forEach((el) => markReveal(el));

  document.querySelectorAll('.hero-cta').forEach((el) => markReveal(el));

  document.querySelectorAll('.about-text p').forEach((el, i) => markReveal(el, i));

  document.querySelectorAll('.service-item').forEach((el, i) => markReveal(el, i));

  document.querySelectorAll('.testimonials-item').forEach((el) => markReveal(el));

  document.querySelectorAll('.timeline-item').forEach((el, i) => markReveal(el, i % 5));

  document.querySelectorAll('.skills-item').forEach((el, i) => markReveal(el, i % 8));

  document.querySelectorAll('.project-item').forEach((el, i) => markReveal(el, i % 6));

  document.querySelectorAll('.contact-form, .mapbox, .form-btn').forEach((el) => markReveal(el));

  const counterObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        const target = Number(el.dataset.count);
        if (!Number.isFinite(target)) continue;

        const duration = 900;
        const start = performance.now();

        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const current = Math.round(target * eased);
          el.textContent = formatCount(current, el);
          if (t < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      }
    },
    { threshold: 0.4 }
  );

  document.querySelectorAll('[data-count]').forEach((el) => counterObserver.observe(el));

  document.addEventListener('portfolio:page-change', (event) => {
    const page = event.detail && event.detail.page;
    if (!page) return;

    page.classList.remove('page-enter');
    void page.offsetWidth;
    page.classList.add('page-enter');
    page.addEventListener(
      'animationend',
      () => page.classList.remove('page-enter'),
      { once: true }
    );
  });

  if (finePointer) {
    document.documentElement.classList.add('has-pointer-glow');

    document.querySelectorAll('.project-card').forEach((card) => {
      const img = card.querySelector('.project-img img');

      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--pointer-x', `${x}%`);
        card.style.setProperty('--pointer-y', `${y}%`);

        if (img) {
          const dx = (x - 50) / 50;
          const dy = (y - 50) / 50;
          img.style.transform = `scale(1.06) translate(${dx * 6}px, ${dy * 6}px)`;
        }
      });

      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--pointer-x');
        card.style.removeProperty('--pointer-y');
        if (img) img.style.transform = '';
      });
    });
  }

  document.addEventListener(
    'pointerdown',
    (event) => {
      const target = event.target.closest('.project-card__open, .service-card-btn, .navbar-link, .form-btn');
      if (!target || finePointer) return;
      target.classList.add('tap-feedback');
      window.setTimeout(() => target.classList.remove('tap-feedback'), 220);
    },
    { passive: true }
  );
})();