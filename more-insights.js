(() => {
  document.querySelectorAll('.motive-insights-rail').forEach(rail => {
    const originals = [...rail.children];
    if (!originals.length) return;
    const copies = () => originals.map(card => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.tabIndex = -1;
      return clone;
    });
    rail.prepend(...copies());
    rail.append(...copies());
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let span = 0, lastTime = 0, pixels = 0, resumeAt = 0;
    let holding = false, visible = false;
    const wrap = () => {
      if (!span || holding) return;
      if (rail.scrollLeft < span) rail.scrollLeft += span;
      else if (rail.scrollLeft >= span * 2) rail.scrollLeft -= span;
    };
    const measure = () => {
      span = originals[0].offsetLeft - rail.children[0].offsetLeft;
      rail.scrollLeft = span;
    };
    rail.addEventListener('scroll', wrap, { passive: true });
    rail.addEventListener('pointerdown', () => { holding = true; });
    const release = () => {
      if (!holding) return;
      holding = false;
      resumeAt = performance.now() + 1800;
      wrap();
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    rail.addEventListener('wheel', () => { resumeAt = performance.now() + 1800; }, { passive: true });
    new ResizeObserver(measure).observe(rail);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(rail);
    document.fonts.ready.then(measure);
    const animate = time => {
      const elapsed = Math.min(time - (lastTime || time), 50);
      lastTime = time;
      if (span && visible && !holding && !document.hidden && !reducedMotion.matches &&
          time >= resumeAt && !rail.matches(':focus-within')) {
        pixels += elapsed * .035;
        const distance = Math.floor(pixels);
        if (distance) {
          rail.scrollLeft += distance;
          pixels -= distance;
          wrap();
        }
      } else pixels = 0;
      requestAnimationFrame(animate);
    };
    measure();
    requestAnimationFrame(animate);
  });
})();
