(() => {
  const gallery = document.getElementById('mena-gallery');
  if (!gallery) return;
  const track = gallery.querySelector('.mena-hero-track');
  const slides = Array.from(track.children);
  const controls = gallery.querySelector('.mena-gallery-controls');
  const count = controls.querySelector('.mena-image-count');
  const rotation = controls.querySelector('[data-mena=rotation]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, playing = !motion.matches, visible = false, hovering = false;
  let timer = 0, frame = 0;
  function status() {
    rotation.textContent = playing ? 'Pause slideshow' : 'Play slideshow';
    count.setAttribute('aria-live', playing ? 'off' : 'polite');
  }
  function schedule() {
    clearTimeout(timer);
    if (playing && visible && !hovering && !document.hidden) timer = setTimeout(() => move(1), 6000);
  }
  function stop() { playing = false; status(); schedule(); }
  function sync() {
    frame = 0;
    const n = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / Math.max(1, track.clientWidth))));
    if (n !== current) {
      current = n;
      count.textContent = `${n + 1} / ${slides.length}`;
    }
    slides.forEach((slide, i) => { slide.inert = i !== current; });
  }
  function go(n) {
    const index = (n + slides.length) % slides.length;
    const instant = motion.matches || Math.abs(index - current) > 1;
    track.scrollTo({left: index * track.clientWidth, behavior: instant ? 'instant' : 'smooth'});
    schedule();
  }
  function move(delta) { go(current + delta); }
  track.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(sync); }, {passive:true});
  track.addEventListener('pointerdown', stop, {passive:true});
  // Wheel down/up browses the hovered gallery. Do not trap the page at either end.
  let wheelSum = 0, lastWheel = -Infinity, lastStep = -Infinity, direction = 0;
  gallery.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !e.cancelable) return;
    if (playing) stop();
    if (!e.deltaY || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    const dir = Math.sign(e.deltaY), now = performance.now();
    if (dir !== direction || now - lastWheel > 180) { wheelSum = 0; lastStep = -Infinity; }
    direction = dir; lastWheel = now;
    const width = track.clientWidth;
    if (!width) return;
    const next = Math.round(track.scrollLeft / width) + dir;
    if (next < 0 || next >= slides.length) { wheelSum = 0; return; }
    e.preventDefault();
    if (now - lastStep < 120) return;
    wheelSum += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? track.clientHeight : 1);
    if (wheelSum < 32) return;
    wheelSum = 0; lastStep = now;
    track.scrollTo({left: next * width, behavior: 'instant'});
    sync();
  }, {passive:false});
  track.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); stop();
    if (e.key === 'Home') go(0); else if (e.key === 'End') go(slides.length - 1);
    else move(e.key === 'ArrowLeft' ? -1 : 1);
  });
  gallery.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovering = true; schedule(); } });
  gallery.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  gallery.addEventListener('focusin', e => { if (e.target !== rotation) stop(); });
  controls.querySelector('[data-mena=prev]').addEventListener('click', () => { stop(); move(-1); });
  controls.querySelector('[data-mena=next]').addEventListener('click', () => { stop(); move(1); });
  rotation.addEventListener('click', () => { playing = !playing; hovering = false; status(); schedule(); });
  motion.addEventListener('change', () => { if (motion.matches) stop(); });
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .3; schedule();
  }, {threshold: [0,.3]}).observe(track);
  else { visible = true; playing = false; }
  controls.hidden = false; sync(); status(); schedule();
})();
