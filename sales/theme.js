(() => {
  const storageKey = 'seba-color-mode';
  const siteBase = document.currentScript?.src ? new URL('./', document.currentScript.src).pathname : '/SebaCenterWebsite/sales/';
  const readMode = () => {
    try {
      const queryMode = new URLSearchParams(location.search).get('theme');
      if (queryMode === 'dark' || queryMode === 'normal') return queryMode;
      const saved = localStorage.getItem(storageKey);
      if (saved === 'dark' || saved === 'normal') return saved;
    } catch {}
    try {
      const match = document.cookie.match(new RegExp('(?:^|; )' + storageKey + '=([^;]*)'));
      return match && decodeURIComponent(match[1]) === 'dark' ? 'dark' : 'normal';
    } catch { return 'normal'; }
  };
  const syncLinks = mode => {
    document.querySelectorAll('a[href]').forEach(link => {
      try {
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin || !url.pathname.startsWith(siteBase)) return;
        if (mode === 'dark') url.searchParams.set('theme', 'dark');
        else url.searchParams.delete('theme');
        link.href = url.pathname + url.search + url.hash;
      } catch {}
    });
  };
  const setMode = mode => {
    document.documentElement.dataset.theme = mode;
    try { localStorage.setItem(storageKey, mode); } catch {}
    try { document.cookie = storageKey + '=' + mode + '; Path=/SebaCenterWebsite/sales/; Max-Age=31536000; SameSite=Lax'; } catch {}
    const button = document.getElementById('seba-theme-toggle');
    if (button) {
      const bengali = document.documentElement.lang === 'bn';
      button.textContent = mode === 'dark' ? (bengali ? '◑ কোমল' : '◑ Soft') : (bengali ? '◐ গভীর' : '◐ Deep');
      button.setAttribute('aria-label', mode === 'dark' ? (bengali ? 'কোমল মুডে যান' : 'Switch to soft mode') : (bengali ? 'গভীর মুডে যান' : 'Switch to deep mode'));
      button.setAttribute('aria-pressed', String(mode === 'dark'));
    }
    syncLinks(mode);
  };
  setMode(readMode());
  document.addEventListener('DOMContentLoaded', () => setMode(readMode()), { once: true });
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    if (!event.target.closest('#seba-theme-toggle')) return;
    setMode(readMode() === 'dark' ? 'normal' : 'dark');
  });
  window.addEventListener('storage', event => { if (event.key === storageKey) setMode(readMode()); });
  import('./language.js?v=20270101-18');
})();
