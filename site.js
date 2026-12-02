(() => {
  'use strict';
  const projects = window.PORTFOLIO_PROJECTS || [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const normalise = path => path.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const current = normalise(location.pathname);
  const projectList = document.querySelector('.projects-list');
  if (projectList && projects.length) {
    projectList.replaceChildren(...projects.map(project => {
      const a = document.createElement('a');
      a.href = project.url; a.textContent = project.title;
      if (normalise(project.url) === current) { a.className = 'active'; a.setAttribute('aria-current', 'page'); }
      return a;
    }));
  }
  const toggle = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');
  const closeMenu = () => { sidebar?.classList.remove('open'); toggle?.classList.remove('active'); toggle?.setAttribute('aria-expanded', 'false'); };
  if (toggle && sidebar) {
    toggle.setAttribute('aria-label', 'Toggle navigation'); toggle.setAttribute('aria-controls', 'sidebar'); toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => { const open = sidebar.classList.toggle('open'); toggle.classList.toggle('active', open); toggle.setAttribute('aria-expanded', String(open)); });
    sidebar.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
    document.addEventListener('click', event => { if (!event.target.closest('aside, #hamburger')) closeMenu(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && sidebar.classList.contains('open')) { closeMenu(); toggle.focus(); } });
  }
  const grid = document.querySelector('.projects-grid');
  if (grid && projects.length) {
    const buildCard = project => {
      const a = document.createElement('a'); a.href = project.url; a.className = 'project-card'; a.dataset.category = project.category;
      const visual = document.createElement('div'); visual.className = 'project-image';
      const img = document.createElement('img'); img.src = project.image; img.alt = project.alt; img.width = 1200; img.height = 900; img.loading = project.featured ? 'eager' : 'lazy'; img.decoding = 'async';
      if (project.featured) img.fetchPriority = 'high';
      visual.append(img);
      const info = document.createElement('div'); info.className = 'project-info';
      const title = document.createElement('h2'); title.className = 'project-title'; title.textContent = project.title;
      const category = document.createElement('p'); category.className = 'project-description'; category.textContent = project.label;
      const description = document.createElement('p'); description.className = 'project-summary'; description.textContent = project.description;
      info.append(category, title, description); a.append(visual, info); return a;
    };
    grid.replaceChildren(...projects.map(buildCard));
    const filters = document.createElement('div'); filters.className = 'project-filters'; filters.setAttribute('role', 'group'); filters.setAttribute('aria-label', 'Filter projects');
    const count = document.createElement('p'); count.className = 'filter-count'; count.setAttribute('role', 'status');
    const labels = [['all', 'All work'], ['experience', 'Experiences'], ['digital', 'Digital'], ['identity', 'Identity & communication']];
    labels.forEach(([key, label]) => {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = label; button.setAttribute('aria-pressed', String(key === 'all'));
      button.addEventListener('click', () => {
        filters.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        let visible = 0; grid.querySelectorAll('.project-card').forEach(card => { card.hidden = key !== 'all' && card.dataset.category !== key; if (!card.hidden) visible++; });
        count.textContent = `${visible} ${visible === 1 ? 'project' : 'projects'}`;
      }); filters.append(button);
    });
    grid.before(filters, count); count.textContent = `${projects.length} projects`;
  }
  const top = document.getElementById('backToTop');
  const oldIndex = document.getElementById('pageIndex');
  const oldWrapper = document.getElementById('backToTopWrapper');
  if (oldIndex && oldWrapper) {
    const showIndex = () => { oldIndex.style.maxHeight = '500px'; oldIndex.style.opacity = '1'; oldIndex.style.padding = '.75rem 1rem'; };
    const hideIndex = () => { oldIndex.style.maxHeight = '0'; oldIndex.style.opacity = '0'; oldIndex.style.padding = '0 1rem'; };
    oldWrapper.addEventListener('mouseenter', showIndex); oldWrapper.addEventListener('mouseleave', hideIndex);
    oldWrapper.addEventListener('focusin', showIndex); oldWrapper.addEventListener('focusout', event => { if (!oldWrapper.contains(event.relatedTarget)) hideIndex(); });
    hideIndex();
  }
  top?.setAttribute('aria-label', 'Back to top');
  top?.addEventListener('click', () => window.scrollTo({top: 0, behavior: reduced ? 'instant' : 'smooth'}));
  const progress = document.createElement('div'); progress.className = 'reading-progress'; progress.setAttribute('aria-hidden', 'true');
  if (document.querySelector('.case-detail')) document.body.append(progress);
  let queued = false;
  const updateScroll = () => { const max = document.documentElement.scrollHeight - innerHeight; progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; top?.classList.toggle('show', scrollY > 300); queued = false; };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(updateScroll); } }, {passive: true});
  addEventListener('resize', updateScroll); updateScroll();
  const chapters = document.querySelectorAll('.chapter-links a');
  if ('IntersectionObserver' in window && chapters.length) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) chapters.forEach(a => { const active = a.hash === '#' + entry.target.id; a.classList.toggle('active', active); if (active) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); }); }), {rootMargin: '-10% 0px -65% 0px'});
    chapters.forEach(a => { const section = document.querySelector(a.hash); if (section) observer.observe(section); });
  }
  const images = document.querySelectorAll('[data-gallery]');
  if (images.length && 'HTMLDialogElement' in window) {
    const dialog = document.createElement('dialog'); dialog.className = 'photo-dialog'; dialog.setAttribute('aria-label', 'Enlarged project photograph');
    const close = document.createElement('button'); close.className = 'photo-close'; close.type = 'button'; close.textContent = 'Close ×';
    const photo = document.createElement('img'); const caption = document.createElement('p'); dialog.append(close, photo, caption); document.body.append(dialog);
    let opener;
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => { document.body.classList.remove('gallery-open'); opener?.focus(); });
    images.forEach(button => button.addEventListener('click', () => { opener = button; const source = button.querySelector('img'); photo.src = source.currentSrc || source.src; photo.alt = source.alt; caption.textContent = button.closest('figure')?.querySelector('figcaption')?.textContent || source.alt; dialog.showModal(); document.body.classList.add('gallery-open'); close.focus(); }));
  }
  const next = document.querySelector('[data-next-project]');
  const index = projects.findIndex(p => normalise(p.url) === current);
  if (next && index >= 0 && projects.length > 1) { const p = projects[(index + 1) % projects.length]; next.href = p.url; next.textContent = `Next: ${p.title} →`; }
  const done = () => { document.documentElement.classList.remove('intro-loading'); document.body.classList.add('page-ready'); document.body.classList.remove('page-leaving'); };
  addEventListener('pageshow', done);
  const hero = document.querySelector('[data-hero]');
  const imageReady = hero?.decode ? hero.decode().catch(() => {}) : Promise.resolve();
  Promise.race([Promise.all([imageReady, document.fonts?.ready || Promise.resolve()]), new Promise(resolve => setTimeout(resolve, 1800))]).then(done);
  setTimeout(done, 2200);
})();
