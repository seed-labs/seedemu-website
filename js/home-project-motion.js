(() => {
  'use strict';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function play(overlay) {
    const link = overlay.parentElement;
    if (reducedMotion.matches || link.classList.contains('is-motion-playing')) return;

    link.classList.add('is-motion-playing');
    const animations = overlay.getAnimations({ subtree: true });
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      link.classList.remove('is-motion-playing');
    });
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio < 0.6) continue;
      observer.unobserve(entry.target);
      play(entry.target);
    }
  }, { threshold: 0.6 });

  for (const overlay of document.querySelectorAll('.portal-project-motion')) {
    observer.observe(overlay);
    overlay.parentElement.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') play(overlay);
    });
    overlay.parentElement.addEventListener('focus', () => play(overlay));
  }
})();
