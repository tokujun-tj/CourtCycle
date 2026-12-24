// トップページ専用の表示アニメーション
document.addEventListener('DOMContentLoaded', () => {
  const selectors = '.hero-copy, .hero-tennis, .hero-dashboard, .section-heading, .feature-card, .chart-card, .cta .btn';
  const animatedElements = document.querySelectorAll(selectors);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!animatedElements.length || reducedMotion) return;

  document.documentElement.classList.add('motion-enabled');

  const show = (element, delay = '0s') => {
    element.style.setProperty('--animate-delay', delay);
    requestAnimationFrame(() => element.classList.add('is-visible'));
  };

  ['.hero-copy', '.hero-tennis', '.hero-dashboard'].forEach((selector, index) => {
    const element = document.querySelector(selector);
    if (element) show(element, `${index * 0.12}s`);
  });

  const scrollElements = document.querySelectorAll('.section-heading, .feature-card, .chart-card, .cta .btn');
  if (!('IntersectionObserver' in window)) {
    scrollElements.forEach((element) => show(element));
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const delay = element.matches('.feature-card')
        ? `${Array.from(element.parentElement.children).indexOf(element) * 0.12}s`
        : '0s';
      show(element, delay);
      currentObserver.unobserve(element);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  scrollElements.forEach((element) => observer.observe(element));
});
