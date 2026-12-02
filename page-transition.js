(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reset = () => { document.body.classList.remove('page-leaving'); document.body.classList.add('page-ready'); };
  addEventListener('pageshow', reset);
  let navigating = false;
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || reduced || navigating || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol) || (url.pathname === location.pathname && url.search === location.search)) return;
    event.preventDefault(); navigating = true;
    document.body.classList.add('page-leaving');
    setTimeout(() => location.assign(url.href), 130);
    setTimeout(() => { navigating = false; reset(); }, 1800);
  });
})();
