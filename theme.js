/* Apply the saved choice before the first paint. Without a choice, follow the device. */
(() => {
  const key = 'studio-spread.color-mode';
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const parse = value => (value === 'dark' || value === 'light') ? value : null;
  let choice = null;
  try { choice = parse(localStorage.getItem(key)); } catch (_) { /* Storage is optional. */ }
  function apply() {
    const dark = choice ? choice === 'dark' : system.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#181915' : '#fcf8f4';
    const button = document.querySelector('.mode-switch');
    if (button) {
      button.hidden = false;
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    }
  }
  apply();
  system.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) { choice = parse(event.newValue); apply(); }
  });
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    const button = document.querySelector('.mode-switch');
    if (!button) return;
    button.addEventListener('click', () => {
      choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, choice); } catch (_) { /* Still works for this page. */ }
      apply();
    });
  });
})();
