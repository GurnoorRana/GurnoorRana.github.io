(() => {
  const root = document.getElementById('community-playtests');
  if (!root) return;
  const choices = [...root.querySelectorAll('[data-cp-choice]')];
  const poster = root.querySelector('#cp-play'), image = root.querySelector('#cp-image');
  const player = root.querySelector('.cp-player'), watch = root.querySelector('#cp-watch');
  const canEmbed = ['http:', 'https:'].includes(location.protocol);
  let selected = choices[0];
  function play() {
    player.querySelector('iframe')?.remove();
    const frame = document.createElement('iframe');
    frame.title = `${selected.dataset.cpChoice}: ${selected.dataset.label} video`;
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = `https://www.youtube-nocookie.com/embed/${selected.dataset.video}?autoplay=1&playsinline=1&rel=0`;
    poster.hidden = true;
    player.append(frame);
    return frame;
  }
  function select(button) {
    if (button === selected) return;
    const playing = Boolean(player.querySelector('iframe'));
    selected = button;
    const d = button.dataset;
    for (const item of choices) item.setAttribute('aria-pressed', String(item === button));
    root.querySelector('#cp-heading').textContent = `${d.cpChoice} · ${d.label}`;
    root.querySelector('#cp-place').textContent = d.place;
    root.querySelector('#cp-copy').textContent = d.copy;
    root.querySelector('#cp-credit').textContent = `${d.credit} · Indus team`;
    root.querySelector('#cp-highlights').hidden = d.cpChoice !== 'CP05';
    image.src = `assets/community-playtests/${d.cpChoice.toLowerCase()}.webp`;
    poster.href = watch.href = `https://www.youtube.com/watch?v=${d.video}`;
    poster.setAttribute('aria-label', `Play ${d.cpChoice}: ${d.label}`);
    if (playing) play();
  }
  for (const item of choices) item.addEventListener('click', () => select(item));
  poster.addEventListener('click', event => {
    if (!canEmbed || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    play().focus();
  });
})();