/* PROVA: quiet motion and small interactions shared by the *-prova pages */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Sections fade in as they enter the viewport ---- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('v2-motion');
    const items = document.querySelectorAll(
      'section:not(.page-hero):not(.v2-hero):not(.v2-case-hero) > .container, ' +
      '.v2-intro, .pv-projects__head, .pv-features, .pv-numbers > *, ' +
      '.v2-case > *, .v2-similar, .v2-teamphoto, .footer__grid'
    );
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach((el) => io.observe(el));
  }

  /* ---- News cards open the article page (shareable URL) instead of the popup ---- */
  function linkPosts(root) {
    root.querySelectorAll('.impact-card[onclick*="openPost"]').forEach((card) => {
      const m = card.getAttribute('onclick').match(/openPost\('([^']+)'\)/);
      if (!m) return;
      const href = 'articolo-prova.php?id=' + encodeURIComponent(m[1]);
      card.removeAttribute('onclick');
      const title = card.querySelector('.impact-card__title');
      if (title && !title.querySelector('a')) {
        const a = document.createElement('a');
        a.href = href; a.textContent = title.textContent; a.style.color = 'inherit'; a.style.textDecoration = 'none';
        title.textContent = ''; title.appendChild(a);
      }
      card.addEventListener('click', (e) => { if (!e.target.closest('a')) location.href = href; });
    });
  }
  document.querySelectorAll('#articlesGrid, #blog-preview-grid').forEach((grid) => {
    linkPosts(grid);
    new MutationObserver(() => linkPosts(grid)).observe(grid, { childList: true, subtree: true });
  });

  /* ---- Services: each row opens its description (split page shows them all) ---- */
  if (document.body.classList.contains('split')) return;
  document.querySelectorAll('.service-row').forEach((row) => {
    const title = row.querySelector('.service-row__title');
    if (!title) return;
    row.setAttribute('role', 'button');
    row.setAttribute('tabindex', '0');
    row.setAttribute('aria-expanded', 'false');
    const toggle = () => {
      const open = row.classList.toggle('is-open');
      row.setAttribute('aria-expanded', String(open));
    };
    row.addEventListener('click', (e) => { if (!e.target.closest('a')) toggle(); });
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });
})();
