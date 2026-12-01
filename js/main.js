/* ============================================================
 * EETRA — main.js
 * Navigation · Scroll Animations · Counter · Ticker
 * ============================================================ */

(function () {
  'use strict';

  /* ---- NAV SCROLL ---- */
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('nav--scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- HAMBURGER / MOBILE MENU ---- */
  const hamburger = document.querySelector('.nav__hamburger');
  const mobileMenu = document.querySelector('.nav__mobile');
  let menuOpen = false;

  function setMenu(open) {
    menuOpen = open;
    if (!mobileMenu || !hamburger) return;
    mobileMenu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    const spans = hamburger.querySelectorAll('span');
    if (open) {
      spans[0].style.transform = 'rotate(45deg) translate(4.5px, 4.5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(4.5px, -4.5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  }

  hamburger?.addEventListener('click', () => setMenu(!menuOpen));
  document.querySelectorAll('.nav__mobile-link, .nav__mobile-cta .btn').forEach(link => {
    link.addEventListener('click', () => setMenu(false));
  });

  /* Close on Escape */
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) setMenu(false); });

  /* ---- ACTIVE NAV LINK ---- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ---- SCROLL REVEAL (Intersection Observer) ---- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  window.revealObserver = revealObserver; // Expose globally for dynamic elements
  document.querySelectorAll('.fade-up, .fade-in').forEach(el => revealObserver.observe(el));

  /* ---- COUNTER ANIMATION ---- */
  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const isDecimal = (el.dataset.decimal === 'true');
    const duration = 1600;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = eased * target;
      el.textContent = (isDecimal ? value.toFixed(1) : Math.round(value)) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.dataset.animated) {
          entry.target.dataset.animated = 'true';
          animateCounter(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  document.querySelectorAll('[data-target]').forEach(el => counterObserver.observe(el));

  /* ---- IMPACT FILTER (impact.html) ---- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const articleCards = document.querySelectorAll('.impact-card-wrap');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      articleCards.forEach(card => {
        if (filter === 'all' || card.dataset.cat === filter) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  /* ---- SMOOTH LINK HIGHLIGHT ---- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

})();

/* ---------- SERVIZI: righe espandibili, area bar, indice pagina ---------- */
(function () {
  const rows = document.querySelectorAll('.svc-x');
  function setOpen(row, open) {
    const btn = row.querySelector('.svc-toggle');
    const panel = row.querySelector('.svc-panel');
    if (!btn || !panel) return;
    row.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  }
  rows.forEach(row => {
    row.addEventListener('click', e => {
      if (e.target.closest('a')) return;
      if (e.target.closest('.svc-panel')) return;
      const open = !row.classList.contains('is-open');
      const table = row.closest('[data-accordion]');
      if (open && table) table.querySelectorAll('.svc-x.is-open').forEach(r => r !== row && setOpen(r, false));
      setOpen(row, open);
    });
  });
  function openFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const row = id && document.getElementById(id);
    if (row && row.classList.contains('svc-x')) {
      setOpen(row, true);
      const go = () => window.scrollTo({ top: row.getBoundingClientRect().top + window.scrollY - 140, behavior: 'instant' });
      const run = () => { go(); setTimeout(go, 400); };
      if (document.readyState === 'complete') setTimeout(run, 50);
      else window.addEventListener('load', () => setTimeout(run, 100), { once: true });
    }
  }
  if (rows.length) { openFromHash(); window.addEventListener('hashchange', openFromHash); }

  // Evidenzia la voce attiva in area bar e indice pagina
  function spy(linkSel) {
    const links = [...document.querySelectorAll(linkSel)];
    const targets = links.map(a => document.getElementById(a.getAttribute('href').split('#')[1])).filter(Boolean);
    if (!targets.length) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href').endsWith('#' + en.target.id)));
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    targets.forEach(t => io.observe(t));
  }
  spy('.area-nav__link');
  spy('.svc-toc a');

  // Indice chiuso di default su mobile
  const toc = document.querySelector('.svc-toc details');
  if (toc && window.matchMedia('(max-width: 900px)').matches) toc.open = false;
})();
