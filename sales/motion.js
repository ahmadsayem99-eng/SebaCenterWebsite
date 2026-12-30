(() => {
  const script = document.currentScript;
  if (!script) return;
  const root = new URL('.', script.src);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let leaving = false;
  let timer;
  const reset = () => {
    clearTimeout(timer);
    leaving = false;
    document.body.classList.remove('seba-leaving');
  };
  addEventListener('pageshow', reset);
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey || reduced.matches) return;
    const link = event.target instanceof Element && event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, location.href);
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== root.origin ||
        !url.pathname.startsWith(root.pathname) || url.href === location.href ||
        (url.pathname === location.pathname && url.search === location.search)) return;
    event.preventDefault();
    if (leaving) return;
    leaving = true;
    document.body.classList.add('seba-leaving');
    timer = setTimeout(() => {
      location.assign(url.href);
      setTimeout(reset, 1500);
    }, 160);
  });
})();
