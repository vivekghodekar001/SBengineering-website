// ==========================================================================
// SB ENGINEERING — interactions
// 1) tab routing (hash)  2) enquiry form  3) skip link  4) header scroll
// 5) scroll reveal  6) card spotlight  7) gallery lightbox  8) background
// ==========================================================================

/* 1. Shows only the section that matches the clicked tab (URL hash), e.g. #machinery */
const tabs = document.querySelectorAll('.tab');
const links = document.querySelectorAll('nav a[data-tab]');
const names = Array.from(tabs).map(t => t.id);

function show() {
  let id = location.hash.replace('#', '');
  if (!names.includes(id)) id = 'home';
  tabs.forEach(t => t.classList.toggle('active', t.id === id));
  links.forEach(a => {
    const on = a.dataset.tab === id;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const label = document.querySelector('nav a[data-tab="' + id + '"]');
  document.title = (label ? label.textContent + ' | ' : '') + 'SB Engineering, Dehu Pune';
  window.scrollTo(0, 0);
  requestAnimationFrame(function () { window.scrollTo(0, 0); });
  // the browser's fragment scroll can land after the frame; keep tabs at the top
  setTimeout(function () { window.scrollTo(0, 0); }, 60);
}
window.addEventListener('hashchange', show);
// the browser's own fragment scroll fires after load; undo it so the topbar stays visible
window.addEventListener('load', function () {
  const reset = function () { window.scrollTo(0, 0); };
  reset();
  requestAnimationFrame(reset);
  setTimeout(reset, 60);
});
show();

/* 2. Enquiry form opens the visitor's email app with the details filled in */
document.getElementById('enquiry').addEventListener('submit', function (e) {
  e.preventDefault();
  const f = this.elements;
  const body = 'Name: ' + f.n.value + '\nContact: ' + f.c.value + '\n\n' + f.m.value;
  location.href = 'mailto:sb88engineering@gmail.com?subject=' +
    encodeURIComponent('Enquiry from website') + '&body=' + encodeURIComponent(body);
});

/* 3. Skip link: move focus without touching the hash (which drives the tabs) */
(function skipLink() {
  const skip = document.querySelector('.skip');
  const main = document.getElementById('main');
  if (!skip || !main) return;
  skip.addEventListener('click', function (e) {
    e.preventDefault();
    main.focus();
  });
})();

/* 4. Header gains weight once the page scrolls */
(function headerState() {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  let queued = false;
  const update = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
    queued = false;
  };
  window.addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();

/* 5. Scroll reveal — JS adds .reveal, so nothing is hidden without JS */
(function revealOnScroll() {
  if (!('IntersectionObserver' in window)) return;
  const targets = document.querySelectorAll(
    '.hero-copy, .hero-figure, .stats, .card, .panel, .item, .tw, .clients div, .contact-info, #enquiry, .page-hero'
  );
  if (!targets.length) return;

  // stagger within each section, not across the whole document
  const groups = new Map();
  targets.forEach(el => {
    const key = el.closest('section') || document.body;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(el);
  });
  groups.forEach(list => list.forEach((el, i) => {
    el.style.setProperty('--d', (i % 6) * 70 + 'ms');
    el.classList.add('reveal');
  }));

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

  targets.forEach(el => io.observe(el));
})();

/* 6. Card spotlight follows the cursor (fine pointers only) */
(function cardSpotlight() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const cards = document.querySelectorAll('.card');
  if (!cards.length) return;
  cards.forEach(card => {
    let queued = false, mx = 0, my = 0;
    const paint = () => {
      card.style.setProperty('--mx', mx + 'px');
      card.style.setProperty('--my', my + 'px');
      queued = false;
    };
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      if (!queued) { queued = true; requestAnimationFrame(paint); }
    }, { passive: true });
  });
})();

/* 7. Gallery lightbox — click to enlarge, Esc closes, arrows navigate */
(function lightbox() {
  const shots = Array.from(document.querySelectorAll('.gal .item .shot'));
  if (!shots.length || typeof HTMLDialogElement === 'undefined') return;

  const dlg = document.createElement('dialog');
  dlg.className = 'lb';
  dlg.setAttribute('aria-label', 'Image preview');
  dlg.innerHTML =
    '<button class="lb-x" type="button" aria-label="Close preview">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '<button class="lb-prev" type="button" aria-label="Previous image">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<button class="lb-next" type="button" aria-label="Next image">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>' +
    '<div class="lb-stage"><img alt=""></div>' +
    '<p class="lb-cap"></p>';
  document.body.appendChild(dlg);

  const stageImg = dlg.querySelector('.lb-stage img');
  const cap = dlg.querySelector('.lb-cap');
  let group = [];
  let index = 0;
  let opener = null;

  function render() {
    const img = group[index];
    if (!img) return;
    stageImg.src = img.currentSrc || img.src;
    stageImg.alt = img.alt;
    cap.textContent = img.alt;
    dlg.querySelector('.lb-prev').style.visibility = group.length > 1 ? '' : 'hidden';
    dlg.querySelector('.lb-next').style.visibility = group.length > 1 ? '' : 'hidden';
  }

  function open(button) {
    const gal = button.closest('.gal');
    group = Array.from(gal.querySelectorAll('img'));
    index = group.indexOf(button.querySelector('img'));
    opener = button;
    render();
    document.body.classList.add('lb-open');
    if (typeof dlg.showModal === 'function') dlg.showModal();
    dlg.querySelector('.lb-x').focus();
  }

  function close() {
    if (dlg.open) dlg.close();
    document.body.classList.remove('lb-open');
    if (opener) opener.focus();
  }

  function step(dir) {
    if (group.length < 2) return;
    index = (index + dir + group.length) % group.length;
    render();
  }

  shots.forEach(button => {
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => open(button));
  });

  dlg.querySelector('.lb-x').addEventListener('click', close);
  dlg.querySelector('.lb-prev').addEventListener('click', () => step(-1));
  dlg.querySelector('.lb-next').addEventListener('click', () => step(1));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });
  dlg.addEventListener('close', () => document.body.classList.remove('lb-open'));
})();

/* 8. Background: blueprint grid parallax + toolpath canvas */
(function background() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = window.matchMedia('(pointer: coarse)');
  const small = window.matchMedia('(max-width: 820px)');

  /* 8a. grid parallax */
  (function gridParallax() {
    const grid = document.querySelector('.bg-grid');
    if (!grid || reduce.matches || coarse.matches) return;
    let px = 0, py = 0, sy = 0, raf = 0;
    const paint = () => {
      grid.style.transform = 'translate3d(' + px + 'px,' + (py + sy) + 'px,0)';
      raf = 0;
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };
    window.addEventListener('pointermove', (e) => {
      px = (e.clientX / window.innerWidth - .5) * -18;
      py = (e.clientY / window.innerHeight - .5) * -14;
      queue();
    }, { passive: true });
    window.addEventListener('scroll', () => {
      sy = Math.min(window.scrollY * .05, 50);
      queue();
    }, { passive: true });
  })();

  /* 8b. toolpath canvas: slow drifting nodes that link when near */
  (function toolpath() {
    const canvas = document.getElementById('toolpath');
    if (!canvas || reduce.matches || small.matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, nodes = [], raf = 0, last = 0;
    const rand = (a, b) => a + Math.random() * (b - a);

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(16, Math.min(34, Math.round(w * h / 42000)));
      nodes = Array.from({ length: count }, () => ({
        x: rand(0, w), y: rand(0, h),
        vx: rand(-.09, .09), vy: rand(-.07, .07),
        r: rand(.7, 1.7)
      }));
    }

    function draw(t) {
      const dt = Math.min(40, t - last) || 16;
      last = t;
      ctx.clearRect(0, 0, w, h);

      for (const n of nodes) {
        n.x += n.vx * dt / 16;
        n.y += n.vy * dt / 16;
        if (n.x < -10) n.x = w + 10; else if (n.x > w + 10) n.x = -10;
        if (n.y < -10) n.y = h + 10; else if (n.y > h + 10) n.y = -10;
      }

      const max = 150;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < max) {
            ctx.strokeStyle = 'rgba(110,165,255,' + (0.11 * (1 - d / max)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = 'rgba(150,190,255,.55)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, 6.283);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    function start() { if (!raf) { last = 0; raf = requestAnimationFrame(draw); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    size();
    start();
    window.addEventListener('resize', () => { stop(); size(); start(); }, { passive: true });
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
  })();
})();
