// Keep deep links and keyboard scrolling clear of the wrapping Workbench masthead.
(() => {
  const masthead = document.querySelector('.workbench-page .top');
  if (!masthead) return;

  const updateOffset = () => {
    const height = Math.ceil(masthead.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--wb-masthead-height', `${height + 4}px`);
  };

  updateOffset();

  // The browser can position an incoming fragment before the masthead finishes reflowing.
  window.addEventListener('load', () => {
    requestAnimationFrame(() => {
      updateOffset();
      const target = document.getElementById(location.hash.slice(1));
      if (!target) return;
      const top = target.getBoundingClientRect().top;
      if (top >= 0 && top < masthead.getBoundingClientRect().bottom) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    });
  }, { once: true });

  if ('ResizeObserver' in window) {
    new ResizeObserver(updateOffset).observe(masthead);
  } else {
    window.addEventListener('resize', updateOffset, { passive: true });
  }
})();
