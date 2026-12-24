'use strict';
(() => {
  const page = document.querySelector('.mc-page');
  if (!page?.querySelector('.mc-hero')) return;
  // Measure the actual menu instead of assuming the same header height on every phone.
  const headerParts = document.querySelectorAll('.top-tabs-bar, .glass-nav');
  const updateHeroHeaderHeight = () => {
    const height = Array.from(headerParts).reduce((total, element) =>
      total + element.getBoundingClientRect().height, 0);
    page.style.setProperty('--mc-header-height', `${height}px`);
  };
  updateHeroHeaderHeight();
  if ('ResizeObserver' in window) {
    const headerObserver = new ResizeObserver(updateHeroHeaderHeight);
    headerParts.forEach(element => headerObserver.observe(element));
  }
  window.addEventListener('resize', updateHeroHeaderHeight, {passive: true});
})();
