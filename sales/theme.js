(() => {
  const storageKey = 'seba-color-mode';
  const readMode = () => {
    try { return localStorage.getItem(storageKey) === 'dark' ? 'dark' : 'normal'; }
    catch { return 'normal'; }
  };
  const setMode = mode => {
    document.documentElement.dataset.theme = mode;
    try { localStorage.setItem(storageKey, mode); } catch {}
    const button = document.getElementById('seba-theme-toggle');
    if (button) {
      button.textContent = mode === 'dark' ? '☀ Normal mode' : '☾ Dark mode';
      button.setAttribute('aria-label', mode === 'dark' ? 'Switch to normal mode' : 'Switch to dark mode');
      button.setAttribute('aria-pressed', String(mode === 'dark'));
    }
  };

  setMode(readMode());
  const addToggle = () => {
    if (document.getElementById('seba-theme-toggle')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'seba-theme-toggle';
    button.className = 'seba-theme-toggle';
    button.addEventListener('click', () => setMode(readMode() === 'dark' ? 'normal' : 'dark'));
    document.body.append(button);
    setMode(readMode());
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addToggle, { once: true });
  else addToggle();
  window.addEventListener('storage', event => { if (event.key === storageKey) setMode(readMode()); });
})();
