/* DayFlow — interactions */
(() => {
  const root = document.documentElement;
  root.classList.add('js');

  /* ---------- clock ---------- */
  const clock = document.getElementById('clock');
  const tick = () => {
    if (!clock) return;
    const d = new Date();
    clock.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  tick();
  setInterval(tick, 20000);

  /* ---------- reveal on scroll ---------- */
  const revealTargets = document.querySelectorAll(
    '.section-head, .intro__grid, .figure, .features__lede, .card, .logic__lead, .steps, .day, .dynamic__panel, .dynamic__quote, .manifesto__title, .manifesto__cols'
  );
  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${Math.min(i % 6, 5) * 40}ms`;
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- capture mode (headless screenshots) ---------- */
  const capMatch = location.hash.match(/^#cap-([\w-]+)$/);
  if (capMatch) {
    document.documentElement.style.scrollBehavior = 'auto';
    revealTargets.forEach((el) => el.classList.add('is-visible'));
    const jump = () => {
      const name = capMatch[1];
      if (name !== 'top') {
        const target = document.getElementById(name);
        if (target) {
          const top = target.getBoundingClientRect().top + window.scrollY;
          window.scrollTo(0, Math.max(0, top - 78));
          return;
        }
      }
      window.scrollTo(0, 0);
    };
    jump();
    window.addEventListener('load', () => {
      jump();
      setTimeout(jump, 150);
    });
  }

  /* ---------- scheduling demo ---------- */
  const lane = document.getElementById('taskLane');
  const densityEl = document.getElementById('density');
  const replanBtn = document.getElementById('replan');

  const fixed = [[2, 4], [7, 8.5], [11, 12]];
  const fixedHours = fixed.reduce((sum, [s, e]) => sum + (e - s), 0);

  function render() {
    if (!lane) return;
    const nodes = [...lane.querySelectorAll('.task')];
    const tasks = nodes
      .map((node) => ({ node, dur: parseFloat(node.dataset.w) / 12 || 1 }))
      .sort(() => Math.random() - 0.5);

    const placed = [];
    tasks.forEach((task) => {
      const ranges = fixed.concat(placed.map((p) => [p.start, p.start + p.dur])).sort((a, b) => a[0] - b[0]);
      const gaps = [];
      let cursor = 0;
      ranges.forEach(([s, e]) => {
        if (s - cursor > 0.4) gaps.push([cursor, s]);
        cursor = Math.max(cursor, e);
      });
      if (18 - cursor > 0.4) gaps.push([cursor, 18]);

      const fits = gaps.filter(([gs, ge]) => ge - gs >= task.dur + 0.3);
      let start;
      if (fits.length) {
        const gap = fits[Math.floor(Math.random() * fits.length)];
        start = gap[0] + Math.random() * (gap[1] - gap[0] - task.dur);
      } else {
        start = Math.random() * (18 - task.dur);
      }
      task.start = Math.min(start, 18 - task.dur);
      placed.push(task);
    });

    placed.forEach((task) => {
      task.node.style.setProperty('--s', task.start.toFixed(2));
      task.node.style.setProperty('--l', task.dur.toFixed(2));
    });

    const load = placed.reduce((sum, t) => sum + t.dur, 0);
    if (densityEl) densityEl.textContent = Math.round(((fixedHours + load) / 18) * 100);
  }

  if (replanBtn) {
    replanBtn.addEventListener('click', () => {
      render();
      replanBtn.classList.add('is-busy');
      setTimeout(() => replanBtn.classList.remove('is-busy'), 600);
    });
    render();
  }

  /* ---------- nav hairline on scroll ---------- */
  const nav = document.querySelector('.nav');
  window.addEventListener('scroll', () => {
    if (nav) nav.style.boxShadow = window.scrollY > 20 ? '0 1px 0 rgba(23,23,23,.14)' : 'none';
  }, { passive: true });
})();
