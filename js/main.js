/* ============================================================
   Erwin Lejeune — portfolio v2
   ~100 lines of vanilla JS. Everything degrades: without it the
   page is still a complete, readable document.
   ============================================================ */

(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- theme ---------- */

  var themeBtn   = document.getElementById('theme-toggle');
  var themeLabel = document.getElementById('theme-label');

  function paintTheme(theme) {
    root.dataset.theme = theme;
    if (themeLabel) themeLabel.textContent = theme === 'dark' ? 'Oscuro' : 'Claro';
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(theme === 'light'));

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0d0e12' : '#f5f3ee');
  }

  paintTheme(root.dataset.theme === 'light' ? 'light' : 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      paintTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---------- mobile nav ---------- */

  var navToggle = document.getElementById('nav-toggle');
  var nav       = document.getElementById('nav');

  function closeNav() {
    if (!nav) return;
    nav.classList.remove('is-open');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a[data-nav]')) closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---------- scrollspy ---------- */

  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-nav]'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if (sections.length) {
    var ticking = false;

    // Tras un click en el menú, la sección elegida queda marcada hasta que
    // termina el scroll suave. Si no, en pantallas altas las secciones cortas
    // del final (Stack) nunca llegan a la línea y se marcaba otra.
    var locked = null, unlockTimer = null;

    function setCurrent(id) {
      links.forEach(function (a) {
        a.classList.toggle('is-current', a.getAttribute('href') === '#' + id);
      });
    }

    links.forEach(function (a) {
      a.addEventListener('click', function () {
        locked = a.getAttribute('href').slice(1);
        setCurrent(locked);
        clearTimeout(unlockTimer);
        unlockTimer = setTimeout(function () { locked = null; }, 1200);
      });
    });

    function syncSpy() {
      ticking = false;
      if (locked) {
        clearTimeout(unlockTimer);
        unlockTimer = setTimeout(function () { locked = null; }, 250);
        return;
      }

      // The last section whose top has crossed a line 30% down the viewport
      // wins — except at the very bottom of the page, where the final section
      // may be too short to ever reach it.
      var line = window.innerHeight * 0.3;
      var atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
      var current = atBottom ? sections[sections.length - 1] : sections[0];

      if (!atBottom) {
        for (var i = 0; i < sections.length; i++) {
          if (sections[i].getBoundingClientRect().top <= line) current = sections[i];
        }
      }

      setCurrent(current.id);
    }

    function requestSpy() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(syncSpy);
    }

    addEventListener('scroll', requestSpy, { passive: true });
    addEventListener('resize', requestSpy);
    syncSpy();
  }

  /* ---------- detalle desplegable de proyectos ---------- */

  var toggles = Array.prototype.slice.call(document.querySelectorAll('.card-toggle'));

  function setOpen(btn, open) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Ocultar diagrama' : 'Ver cómo funciona';
    btn.closest('.card').classList.toggle('is-open', open);
    panel.hidden = !open;
  }

  toggles.forEach(function (btn) {
    var card = btn.closest('.card');

    function toggle() {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      toggles.forEach(function (other) { if (other !== btn) setOpen(other, false); });
      setOpen(btn, open);
      if (open) {
        var panel = document.getElementById(btn.getAttribute('aria-controls'));
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        setTimeout(function () {
          panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
        }, 60);
      }
    }

    btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
    // Toda la tarjeta abre el detalle, salvo los enlaces que tiene adentro.
    card.addEventListener('click', function (e) {
      if (e.target.closest('a, button')) return;
      toggle();
    });
  });
})();
