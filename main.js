/* =========================================================
   main.js — motion + theme
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- 0. clean URLs: no "index.html", no #section in the address bar ---- */
  const cleanPath = location.pathname.replace(/index\.html$/, '');
  const cleanUrl = () => {
    if (location.pathname !== cleanPath || location.hash) {
      history.replaceState(null, '', cleanPath + location.search);
    }
  };
  // arriving via a link like /#about: let the browser jump there, then tidy the URL
  if (location.hash) addEventListener('load', () => setTimeout(cleanUrl, 50));
  else cleanUrl();

  // in-page links (#about, #top...) scroll without adding a hash
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target && id !== 'top') return;
      e.preventDefault();
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      else scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---- 1. theme toggle (persisted) ---- */
  const btn = document.querySelector('[data-theme-toggle]');
  const stored = localStorage.getItem('theme');
  const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
  let theme = stored || (prefersDark ? 'dark' : 'light');

  const applyTheme = () => {
    document.documentElement.setAttribute('data-theme', theme);
    if (btn) {
      btn.textContent = theme === 'dark' ? 'Light' : 'Dark';
      btn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    }
  };
  applyTheme();

  if (btn) btn.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', theme);
    applyTheme();
  });

    /* ---- 2. hero image crossfade ---- */
  const PHOTOS = [
    'rotating_images/01.jpg',
    'rotating_images/02.jpg',
    'rotating_images/03.jpg',
    'rotating_images/04.jpg',
  ];

  const stage = document.getElementById('stage');
  if (stage && PHOTOS.length) {
    PHOTOS.forEach((src, n) => {
      const fig = document.createElement('figure');
      const img = new Image();
      img.src = src;
      img.alt = '';
      img.loading = n === 0 ? 'eager' : 'lazy';
      fig.appendChild(img);
      if (n === 0) fig.classList.add('on');
      stage.appendChild(fig);
    });

    const frames = [...stage.children];
    if (!reduce && frames.length > 1) {
      let i = 0;
      setInterval(() => {
        frames[i].classList.remove('on');
        i = (i + 1) % frames.length;
        frames[i].classList.add('on');
      }, 4200);
    }
  }

  /* ---- 3. scroll reveals ---- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));

  /* ---- 4. cursor-tracking project preview ---- */
  const peek = document.getElementById('peek');
  if (peek) {
    const panes = [...peek.querySelectorAll('img')];
    let px = 0, py = 0, cx = 0, cy = 0, running = false;

    const loop = () => {
      cx += (px - cx) * 0.12;
      cy += (py - cy) * 0.12;
      peek.style.left = cx + 'px';
      peek.style.top  = cy + 'px';
      requestAnimationFrame(loop);
    };

    document.querySelectorAll('.row').forEach(row => {
      row.addEventListener('mouseenter', () => {
        const key = row.dataset.art;
        panes.forEach(p => p.classList.toggle('on', p.dataset.art === key));
        peek.classList.add('on');
        if (!running && !reduce) { running = true; loop(); }
      });
      row.addEventListener('mouseleave', () => peek.classList.remove('on'));
    });

    addEventListener('mousemove', e => {
      px = e.clientX; py = e.clientY;
      if (!cx && !cy) { cx = px; cy = py; }
    });
  }

  /* ---- 5. Jakarta clock in the masthead ---- */
  const clock = document.getElementById('clock');
  if (clock) {
    const tick = () => {
      const t = new Date().toLocaleTimeString('en-GB', {
        timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit'
      });
      clock.textContent = 'Jakarta ' + t;
    };
    tick(); setInterval(tick, 1000);
  }
});
