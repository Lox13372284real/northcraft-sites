// In-page simulation only. The individual demos supply their own samples.
(() => {
  'use strict';
  const panel = document.getElementById('reply-panel');
  const toggle = document.getElementById('reply-toggle');
  const jump = document.querySelector('.reply-jump');
  const sample = toggle.closest('.reply-sample');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function show(open, fromRibbon = false) {
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (fromRibbon) toggle.focus({preventScroll:true});
    if (open) {
      sample.scrollIntoView({block: fromRibbon ? 'center' : 'nearest',
        behavior: reduce.matches ? 'instant' : 'smooth'});
    }
  }
  toggle.addEventListener('click', () => show(panel.hidden));
  jump.addEventListener('click', () => show(true, true));
  sample.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      show(false);
      toggle.focus({preventScroll:true});
    }
  });
})();
