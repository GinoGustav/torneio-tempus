/**
 * MÓDULO: Animations
 * Responsabilidade única: animações de scroll e entrada da página.
 *
 * Tecnologia: CSS Transitions + IntersectionObserver (vanilla, zero CDN).
 * SOLID → O: adicionar nova animação = nova entrada em COUNTERS ou observar
 *   um novo selector — sem mudar funções existentes.
 * DRY: um único IntersectionObserver reutilizado para todos os elementos.
 * KISS: sem GSAP, sem bibliotecas externas — só APIs nativas do browser.
 */
(function (App) {
  'use strict';

  /* ── Counters ────────────────────────────────── */
  var COUNTERS = [
    { id: 'stat-duplas',      target: 16  },
    { id: 'stat-jogadores',   target: 32  },
    { id: 'stat-convidados',  target: 300 },
    { id: 'stat-dias',        target: 1   },
  ];

  /* ── Cycling words (adapted from animated-hero React component) ── */
  var CYCLING_WORDS = ['TÊNIS', 'ESPORTE', 'LIFESTYLE', 'SOCIAL', 'COMUNIDADE'];

  /* ── Funções puras ───────────────────────────── */

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function animateCounter(el, target, duration) {
    var startTime = null;
    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var elapsed  = timestamp - startTime;
      var progress = Math.min(elapsed / duration, 1);
      el.textContent = Math.round(easeOutExpo(progress) * target);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ── IntersectionObserver principal ─────────── */

  function makeObserver(opts) {
    return new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        opts.onEnter(entry.target);
        if (!opts.persist) observer.unobserve(entry.target);
      });
    }, { threshold: opts.threshold || 0.15 });
  }

  /* ── Hero entrance ───────────────────────────── */

  function initHeroEntrance() {
    /* Delay hero entrance until after loader fades */
    var offset = document.getElementById('loader') ? 1950 : 0;

    setTimeout(function () {
      var nav = document.getElementById('nav');
      if (nav) nav.classList.add('is-ready');
    }, offset + 80);

    var courtLines = document.querySelector('.court-lines');
    if (courtLines) {
      setTimeout(function () {
        courtLines.classList.add('is-visible');
      }, offset + 250);
    }

    var lines = document.querySelectorAll('.hero-title .line-inner');
    lines.forEach(function (line, i) {
      setTimeout(function () {
        line.classList.add('is-visible');
      }, offset + 180 + i * 140);
    });

    setTimeout(function () {
      var sub = document.querySelector('.hero__sub');
      if (sub) sub.classList.add('is-visible');
    }, offset + 520);

    setTimeout(function () {
      var actions = document.querySelector('.hero__actions');
      if (actions) actions.classList.add('is-visible');
    }, offset + 680);
  }

  /* ── Reveal genérico (.reveal) ───────────────── */

  function initReveal() {
    var observer = makeObserver({
      threshold: 0.12,
      onEnter: function (el) { el.classList.add('is-visible'); },
    });

    document.querySelectorAll('.reveal').forEach(function (el) {
      observer.observe(el);
    });

    var ruleObserver = makeObserver({
      threshold: 0.5,
      onEnter: function (el) { el.classList.add('is-visible'); },
    });

    document.querySelectorAll('.rule-grow').forEach(function (el) {
      ruleObserver.observe(el);
    });
  }

  /* ── Counters animados ───────────────────────── */

  function initCounters() {
    var counterObserver = makeObserver({
      threshold: 0.5,
      onEnter: function (el) {
        var target = parseInt(el.dataset.target, 10);
        animateCounter(el, target, 1400);
      },
    });

    COUNTERS.forEach(function (cfg) {
      var el = document.getElementById(cfg.id);
      if (!el) return;
      el.dataset.target = cfg.target;
      el.textContent    = '0';
      counterObserver.observe(el);
    });
  }

  /* ── Cycling text (adapted from animated-hero React component)
   *
   * Replicates the framer-motion spring cycling animation in vanilla JS:
   * each word slides in from below and exits upward — same visual as the
   * React component's { y: 0, opacity: 1 } / { y: -150, opacity: 0 } states.
   * ─────────────────────────────────────────────────────────────────────── */

  function initCyclingText() {
    var el = document.querySelector('.cta-cycling-word');
    if (!el) return;

    var idx = 0;

    function show() {
      el.textContent = CYCLING_WORDS[idx];
      el.classList.remove('is-exiting');
      el.classList.add('is-entering');
    }

    function next() {
      el.classList.remove('is-entering');
      el.classList.add('is-exiting');

      setTimeout(function () {
        idx = (idx + 1) % CYCLING_WORDS.length;
        show();
      }, 400);
    }

    show();
    setInterval(next, 2400);
  }

  /* ── Loader (Simbolo.png intro) ─────────────────────── */

  function initLoader() {
    var loader = document.getElementById('loader');
    if (!loader) return;
    setTimeout(function () {
      loader.classList.add('is-done');
      setTimeout(function () { loader.remove(); }, 750);
    }, 1900);
  }

  /* ── API pública ─────────────────────────────── */

  function init() {
    document.body.classList.add('js-on');
    initLoader();
    initHeroEntrance();
    initReveal();
    initCounters();
    initCyclingText();
  }

  App.Animations = { init: init };

}(window.App = window.App || {}));
