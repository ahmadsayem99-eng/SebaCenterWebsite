(() => {
  const script = document.currentScript;
  if (!script) return;
  const root = new URL('.', script.src);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let leaving = false;
  let timer;
  const reset = () => {
    clearTimeout(timer);
    leaving = false;
    document.body.classList.remove('seba-leaving');
  };
  addEventListener('pageshow', reset);
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey || reduced.matches) return;
    const link = event.target instanceof Element && event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, location.href);
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== root.origin ||
        !url.pathname.startsWith(root.pathname) || url.href === location.href ||
        (url.pathname === location.pathname && url.search === location.search)) return;
    event.preventDefault();
    if (leaving) return;
    leaving = true;
    document.body.classList.add('seba-leaving');
    timer = setTimeout(() => {
      location.assign(url.href);
      setTimeout(reset, 1500);
    }, 160);
  });
})();

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const initialized = new WeakSet();
  let revealObserver;
  function init() {
    const carousel = document.querySelector('.hero-carousel');
    if (carousel && !initialized.has(carousel)) {
      initialized.add(carousel);
      const slides = [...carousel.querySelectorAll('.hero-slide')];
      const controls = carousel.querySelector('.hero-controls');
      const dots = carousel.querySelector('.hero-dots');
      const pause = carousel.querySelector('[data-slide-pause]');
      const status = carousel.querySelector('.hero-status');
      let index = 0, paused = reduced.matches, hovering = false, focused = false, timer;
      function schedule() {
        clearTimeout(timer);
        if (!paused && !reduced.matches && !hovering && !focused && !document.hidden) {
          timer = setTimeout(() => show(index + 1, false), 7000);
        }
      }
      function show(next, announce = true) {
        index = (next + slides.length) % slides.length;
        slides.forEach((slide, i) => {
          slide.hidden = i !== index;
          slide.classList.toggle('is-current', i === index);
          slide.setAttribute('role', 'group');
          slide.setAttribute('aria-roledescription', 'slide');
          slide.setAttribute('aria-label', (i + 1) + ' / ' + slides.length);
        });
        [...dots.children].forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
        if (announce) status.textContent = 'স্লাইড ' + (index + 1) + ' / ' + slides.length;
        schedule();
      }
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'স্লাইড ' + (i + 1));
        dot.addEventListener('click', () => show(i));
        dots.append(dot);
      });
      carousel.querySelector('[data-slide-prev]').addEventListener('click', () => show(index - 1));
      carousel.querySelector('[data-slide-next]').addEventListener('click', () => show(index + 1));
      function updatePause() {
        pause.disabled = reduced.matches;
        pause.textContent = reduced.matches ? 'মোশন বন্ধ' : paused ? 'চালু করুন' : 'বিরতি';
        pause.setAttribute('aria-label', reduced.matches ? 'ডিভাইসের মোশন সেটিং অনুযায়ী বন্ধ' : paused ? 'স্বয়ংক্রিয় স্লাইড চালু করুন' : 'স্বয়ংক্রিয় স্লাইড থামান');
        schedule();
      }
      pause.addEventListener('click', () => { paused = !paused; updatePause(); });
      carousel.addEventListener('mouseenter', () => { hovering = true; schedule(); });
      carousel.addEventListener('mouseleave', () => { hovering = false; schedule(); });
      carousel.addEventListener('focusin', () => { focused = true; schedule(); });
      carousel.addEventListener('focusout', event => {
        if (!carousel.contains(event.relatedTarget)) { focused = false; schedule(); }
      });
      document.addEventListener('visibilitychange', schedule);
      reduced.addEventListener('change', () => { paused = reduced.matches; updatePause(); });
      controls.hidden = false;
      show(0, false);
      updatePause();
    }
    if (!reduced.matches && 'IntersectionObserver' in window) {
      if (!revealObserver) revealObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.remove('seba-reveal-pending');
          entry.target.classList.add('seba-revealed');
          revealObserver.unobserve(entry.target);
        }
      }, { threshold: .12 });
      document.querySelectorAll('.category,.service-card,.product-card,.seo-grid article,.banner-section').forEach((el, i) => {
        if (initialized.has(el)) return;
        initialized.add(el);
        if (el.getBoundingClientRect().top < innerHeight) return;
        el.style.setProperty('--reveal-delay', (i % 4) * 40 + 'ms');
        el.classList.add('seba-reveal-pending');
        revealObserver.observe(el);
      });
    }
  }
  function start() {
    init();
    const app = document.querySelector('#app');
    if (app && !app.querySelector('main')) {
      const observer = new MutationObserver(() => {
        if (app.querySelector('main')) { observer.disconnect(); init(); }
      });
      observer.observe(app, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
