(() => {
  "use strict";
  const frame = document.querySelector('[data-carousel]');
  if (!frame) return;
  const slides = Array.from(frame.querySelectorAll('[data-slide]'));
  const previousButton = frame.querySelector('[data-prev]');
  const nextButton = frame.querySelector('[data-next]');
  const titleOutput = frame.querySelector('[data-current-title]');
  const numberOutput = frame.querySelector('[data-current-number]');
  const progress = frame.querySelector('[data-progress]');
  const announcer = frame.querySelector('[data-announcer]');
  if (!slides.length || !previousButton || !nextButton) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = slides.length - 1; // The present is the first thing a player sees.

  function circularDistance(index) {
    let delta = index - current;
    const half = Math.floor(slides.length / 2);
    if (delta > half) delta -= slides.length;
    if (delta < -half) delta += slides.length;
    return delta;
  }

  function render(announce = false) {
    slides.forEach((slide, index) => {
      const delta = circularDistance(index);
      let position = 'hidden';
      if (delta === 0) position = 'active';
      else if (delta === -1) position = 'previous';
      else if (delta === 1) position = 'next';
      slide.dataset.position = position;
      const isActive = position === 'active';
      slide.setAttribute('aria-hidden', String(!isActive));
      slide.inert = !isActive;
      if (isActive) slide.removeAttribute('tabindex');
      else slide.setAttribute('tabindex', '-1');
    });
    const active = slides[current];
    const title = active.getAttribute('aria-label') || 'Período histórico';
    if (titleOutput) titleOutput.textContent = title;
    if (numberOutput) numberOutput.textContent = String(current + 1).padStart(2, '0');
    if (progress) progress.style.transform = `scaleX(${(current + 1) / slides.length})`;
    if (announce && announcer) announcer.textContent = `${title}. Período ${current + 1} de ${slides.length}.`;
  }

  function move(direction) {
    current = (current + direction + slides.length) % slides.length;
    render(true);
  }

  previousButton.addEventListener('click', () => move(-1));
  nextButton.addEventListener('click', () => move(1));

  frame.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
  });

  // The cards are not a horizontal touch scroller: vertical gestures always remain page gestures.
  // Buttons and arrow keys provide the predictable, accessible carousel navigation.
  frame.classList.add('is-enhanced');
  render(false);
})();
