(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');

  /* ---------- Theme toggle ---------- */
  const themeToggle = document.querySelector('[data-theme-toggle]');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  const savedTheme = () => {
    try { return localStorage.getItem('theme'); } catch { return null; }
  };

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    if (themeMeta) themeMeta.content = theme === 'dark' ? '#070A16' : '#F7F5F0';
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    }
  };

  applyTheme(root.dataset.theme || (systemDark.matches ? 'dark' : 'light'));

  themeToggle?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch { /* storage unavailable */ }
  });

  // Follow the system setting until the visitor picks a theme themselves
  systemDark.addEventListener?.('change', (event) => {
    if (!savedTheme()) applyTheme(event.matches ? 'dark' : 'light');
  });

  /* ---------- Header: scrolled state + mobile menu ---------- */
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const closeNav = () => {
    header.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  navToggle.addEventListener('click', () => {
    const open = header.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeNav();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNav();
  });

  /* ---------- Highlight the nav link of the section in view ---------- */
  const navLinks = new Map(
    [...nav.querySelectorAll('a[href^="#"]')].map((link) => [link.getAttribute('href').slice(1), link])
  );
  const sections = [...navLinks.keys()].map((id) => document.getElementById(id)).filter(Boolean);

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.removeAttribute('aria-current'));
        navLinks.get(entry.target.id)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((section) => spy.observe(section));
  }

  /* ---------- Reveal on scroll ---------- */
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    [...group.children].forEach((child, index) => {
      child.setAttribute('data-reveal', '');
      child.style.setProperty('--delay', `${(index % 3) * 80}ms`);
    });
  });

  const revealables = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    revealables.forEach((el) => reveal.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Certificate screenshot viewer ----------
     Any link with data-lightbox opens its image in the #lightbox dialog.
     Where <dialog> isn't supported the link just opens the image itself. */
  const lightbox = document.getElementById('lightbox');

  if (lightbox && typeof lightbox.showModal === 'function') {
    const lightboxImg = lightbox.querySelector('.lightbox-img');
    const lightboxCaption = lightbox.querySelector('.lightbox-caption');
    const lightboxOpen = lightbox.querySelector('.lightbox-open');

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('a[data-lightbox]');
      if (!trigger) return;
      // Leave ctrl/cmd/shift/middle clicks alone so "open in new tab" still works
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      const cardImage = trigger.closest('.cert')?.querySelector('.window-view img');
      lightboxImg.src = trigger.href;
      lightboxImg.alt = trigger.dataset.alt || cardImage?.alt || '';
      lightboxCaption.textContent = trigger.dataset.caption || '';
      lightboxOpen.href = trigger.href;
      lightbox.showModal();
    });

    // A click on the dialog itself is a click on the dimmed area around the image
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox || event.target.closest('[data-lightbox-close]')) lightbox.close();
    });
    lightbox.addEventListener('close', () => lightboxImg.removeAttribute('src'));
  }

  /* ---------- Contact form ----------
     GitHub Pages is static, so there is no server to post to. The form
     hands the message to the visitor's email app, addressed to whatever
     email is set on the #contact-email link in index.html. */
  const form = document.querySelector('.contact-form');
  const emailLink = document.getElementById('contact-email');

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const to = (emailLink?.getAttribute('href') || '').replace(/^mailto:/, '');
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();

    const subject = `Portfolio inquiry from ${name}`;
    const body = `${message}\n\n${name}\n${email}`;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    const note = form.querySelector('.form-note');
    if (note) note.textContent = `Your email app should now be open. If it isn't, write to ${to} directly.`;
  });

  /* ---------- Footer year ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
