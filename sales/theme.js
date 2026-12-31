(() => {
  const storageKey = 'seba-color-mode';
  const readMode = () => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === 'dark' || saved === 'normal') return saved;
    } catch {}
    try {
      const match = document.cookie.match(new RegExp('(?:^|; )' + storageKey + '=([^;]*)'));
      return match && decodeURIComponent(match[1]) === 'dark' ? 'dark' : 'normal';
    } catch { return 'normal'; }
  };
  const setMode = mode => {
    document.documentElement.dataset.theme = mode;
    try { localStorage.setItem(storageKey, mode); } catch {}
    try { document.cookie = storageKey + '=' + mode + '; Path=/SebaCenterWebsite/sales/; Max-Age=31536000; SameSite=Lax'; } catch {}
    const button = document.getElementById('seba-theme-toggle');
    if (button) {
      button.textContent = mode === 'dark' ? '☀ Normal mode' : '☾ Dark mode';
      button.setAttribute('aria-label', mode === 'dark' ? 'Switch to normal mode' : 'Switch to dark mode');
      button.setAttribute('aria-pressed', String(mode === 'dark'));
    }
  };

  setMode(readMode());
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    if (!event.target.closest('#seba-theme-toggle')) return;
    setMode(readMode() === 'dark' ? 'normal' : 'dark');
  });
  window.addEventListener('storage', event => { if (event.key === storageKey) setMode(readMode()); });
})();
