'use strict';
(() => {
  const page = document.querySelector('.hotshot-guide');
  if (!page) return;
  const mobile = matchMedia('(max-width: 767.98px)');
  const toc = page.querySelector('.expediting-toc details');
  const rail = toc.querySelector('ol');
  rail.setAttribute('tabindex', '0');
  rail.setAttribute('aria-label', 'Scroll through guide topics');
  const openTarget = () => {
    rail.querySelectorAll('a').forEach(link => {
      if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  let desktopTocOpen = toc.open;
  const update = () => {
    if (mobile.matches) {
      desktopTocOpen = toc.open;
      toc.open = true;
    } else {
      toc.open = desktopTocOpen;
    }
    openTarget();
  };
  toc.querySelector('summary').addEventListener('click', event => {
    if (mobile.matches) event.preventDefault();
  });
  window.addEventListener('hashchange', openTarget);
  mobile.addEventListener('change', update);
  update();

  // Match the towing guide's looping topic rail, only in the mobile layout.
  const originals = [...rail.children];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let copies = [];
  let span = 0;
  let holding = false;
  let resumeAt = 0;
  let frame = 0;
  let previousTime = 0;
  let pendingPixels = 0;
  const measure = () => {
    if (!mobile.matches || !copies.length) return;
    span = originals[0].offsetLeft - rail.children[0].offsetLeft;
    rail.scrollLeft = span;
  };
  const wrap = () => {
    if (!span || holding || !mobile.matches) return;
    if (rail.scrollLeft < span) rail.scrollLeft += span;
    else if (rail.scrollLeft >= span * 2) rail.scrollLeft -= span;
  };
  const animate = time => {
    const elapsed = Math.min(time - (previousTime || time), 50);
    previousTime = time;
    if (span && !holding && !document.hidden && !reducedMotion.matches &&
        time >= resumeAt && !rail.matches(':focus-within')) {
      pendingPixels += elapsed * .035;
      const distance = Math.floor(pendingPixels);
      if (distance) { rail.scrollLeft += distance; pendingPixels -= distance; wrap(); }
    } else pendingPixels = 0;
    frame = requestAnimationFrame(animate);
  };
  const syncRail = () => {
    cancelAnimationFrame(frame);
    copies.forEach(copy => copy.remove());
    copies = [];
    span = 0;
    previousTime = 0;
    rail.classList.toggle('is-looping', mobile.matches);
    if (!mobile.matches) return;
    const copySet = () => originals.map(item => {
      const copy = item.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelector('a').tabIndex = -1;
      copies.push(copy);
      return copy;
    });
    rail.prepend(...copySet());
    rail.append(...copySet());
    measure();
    frame = requestAnimationFrame(animate);
  };
  rail.addEventListener('scroll', wrap, {passive: true});
  rail.addEventListener('pointerdown', () => { holding = true; });
  const release = () => { holding = false; resumeAt = performance.now() + 1800; wrap(); };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  rail.addEventListener('wheel', () => { resumeAt = performance.now() + 1800; }, {passive: true});
  new ResizeObserver(measure).observe(rail);
  document.fonts.ready.then(measure);
  mobile.addEventListener('change', syncRail);
  syncRail();

  page.querySelectorAll('.table-responsive table').forEach(table => {
    const columnLabels = Array.from(table.querySelectorAll('thead th'))
      .map(header => header.textContent.trim());

    table.querySelectorAll('tbody tr').forEach(row => {
      Array.from(row.cells).forEach((cell, index) => {
        const label = columnLabels[index];
        if (label) cell.dataset.mobileLabel = label;
      });
    });
  });
})();
