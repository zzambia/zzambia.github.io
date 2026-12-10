(() => {
  'use strict';

  const root = document.documentElement;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Enable progressive reveal animations only when JS runs
  if (!prefersReduced) {
    root.classList.add('js-ready');
  }

  // Hero entrance waterfall
  const enterNodes = document.querySelectorAll('[data-enter]');
  requestAnimationFrame(() => {
    enterNodes.forEach((el) => el.classList.add('is-visible'));
  });

  // Scroll reveal for archival sections
  const revealNodes = document.querySelectorAll('[data-reveal]');
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px 40px 0px', threshold: 0.01 }
    );

    revealNodes.forEach((node) => observer.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  }

  // Active navigation indicator based on scroll section
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const sectionMap = navLinks
    .map((link) => {
      const id = link.getAttribute('href').slice(1);
      const section = document.getElementById(id);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if (sectionMap.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((l) => l.classList.remove('is-current'));
            const match = sectionMap.find((item) => item.section === entry.target);
            if (match) match.link.classList.add('is-current');
          }
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
    );

    sectionMap.forEach((item) => navObserver.observe(item.section));
  }

  // Public literature category filter
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const pubItems = Array.from(document.querySelectorAll('.pub-item'));
  const statusEl = document.getElementById('pub-status');

  const statusLabels = {
    all: 'Showing all 8 indexed publications (2011\u20132017).',
    journal: 'Showing 3 peer-reviewed journal articles (2017).',
    conference: 'Showing 5 peer-reviewed conference papers (2011\u20132014).'
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });

      pubItems.forEach((item) => {
        const matches = filter === 'all' || item.dataset.category === filter;
        item.hidden = !matches;
        if (matches) {
          item.classList.add('is-visible');
        }
      });

      if (statusEl && statusLabels[filter]) {
        statusEl.textContent = statusLabels[filter];
      }
    });
  });

  // BibTeX citation copy buttons
  const bibButtons = document.querySelectorAll('.bibtex-btn');
  bibButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const bibtex = btn.dataset.bibtex;
      if (!bibtex) return;

      const original = btn.textContent;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(bibtex);
        } else {
          const area = document.createElement('textarea');
          area.value = bibtex;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
        }

        btn.textContent = 'BibTeX copied';
        btn.classList.add('is-copied');
        window.setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('is-copied');
        }, 1800);
      } catch {
        btn.textContent = 'Copy failed';
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      }
    });
  });
})();
