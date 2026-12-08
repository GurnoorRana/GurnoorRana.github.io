/* Gallery and playback controls for the static Indus X Apex case study. */
(() => {
    for (const gallery of document.querySelectorAll('[data-engine-gallery]')) {
      const stage = gallery.querySelector('.lg-engine-open');
      const image = stage.querySelector('img');
      const full = gallery.querySelector('[data-engine-full]');
      const title = gallery.querySelector('[data-engine-current]');
      const counter = gallery.querySelector('[data-engine-counter]');
      const buttons = [...gallery.querySelectorAll('[data-engine-src]')];
      buttons.forEach((button, index) => {
        button.addEventListener('click', () => {
          if (button.getAttribute('aria-pressed') === 'true') return;
          buttons.forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === button)));
          const { engineSrc, engineTitle, engineAlt } = button.dataset;
          image.src = engineSrc;
          image.alt = engineAlt;
          stage.href = engineSrc;
          stage.setAttribute('aria-label', `Open full-size ${engineTitle}`);
          full.href = engineSrc;
          full.setAttribute('aria-label', `Open full-size ${engineTitle}`);
          title.textContent = engineTitle;
          counter.textContent = `${index + 1} of ${buttons.length}`;
        });
      });
    }
    const videos = [...document.querySelectorAll('.legends video')];
    for (const video of videos) {
      video.addEventListener('play', () => {
        for (const other of videos) if (other !== video) other.pause();
      });
    }
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const { isIntersecting, target } of entries) if (!isIntersecting) target.pause();
      }, { threshold: 0 });
      videos.forEach(video => observer.observe(video));
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) videos.forEach(video => video.pause());
    });
})();
