/**
 * MÓDULO: Gallery
 * Slider horizontal com auto-play, mouse drag e touch swipe.
 */
(function (App) {
  'use strict';

  var INTERVAL  = 4500;
  var SPEED     = 900;
  var THRESHOLD = 50; /* px mínimos para considerar swipe */

  function init() {
    var wrap = document.querySelector('.gallery-track-wrap');
    if (!wrap) return;

    var track  = wrap.querySelector('.gallery-track');
    var slides = Array.from(track.querySelectorAll('.gallery-slide'));
    var dots   = Array.from(wrap.querySelectorAll('.gallery-dot'));
    var count  = slides.length;
    if (!count) return;

    /* Clone do primeiro slide para loop seamless */
    track.appendChild(slides[0].cloneNode(true));

    var cur   = 0;
    var timer = null;

    /* ── Helpers ──────────────────────────────────── */

    function setDot(i) {
      dots.forEach(function (d, j) {
        d.classList.toggle('is-active', j === i % count);
      });
    }

    function goTo(i, animate) {
      track.style.transition = animate === false
        ? 'none'
        : 'translate ' + SPEED + 'ms cubic-bezier(.19,1,.22,1)';
      track.style.translate = (-i * 100) + 'vw 0';
    }

    function afterLoop() {
      /* Quando chega ao clone, retorna silenciosamente ao slide 0 */
      setTimeout(function () {
        goTo(0, false);
        cur = 0;
        setDot(0);
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            track.style.transition = 'translate ' + SPEED + 'ms cubic-bezier(.19,1,.22,1)';
          });
        });
      }, SPEED + 60);
    }

    function goNext() {
      cur++;
      goTo(cur, true);
      setDot(cur);
      if (cur === count) afterLoop();
    }

    function goPrev() {
      if (cur === 0) {
        /* Salta para o clone do último slide, depois anima de volta */
        goTo(count, false);
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            cur = count - 1;
            goTo(cur, true);
            setDot(cur);
          });
        });
      } else {
        cur--;
        goTo(cur, true);
        setDot(cur);
      }
    }

    function start() { if (!timer) timer = setInterval(goNext, INTERVAL); }
    function stop()  { clearInterval(timer); timer = null; }

    /* ── Mouse drag ───────────────────────────────── */

    var dragStartX = 0;
    var dragging   = false;

    wrap.addEventListener('mousedown', function (e) {
      dragStartX = e.clientX;
      dragging   = true;
      stop();
    });

    window.addEventListener('mousemove', function (e) {
      if (!dragging) return;
      e.preventDefault();
    });

    window.addEventListener('mouseup', function (e) {
      if (!dragging) return;
      dragging = false;
      var dx = e.clientX - dragStartX;
      if (Math.abs(dx) > THRESHOLD) {
        dx < 0 ? goNext() : goPrev();
      }
      start();
    });

    /* ── Touch swipe ──────────────────────────────── */

    var touchStartX = 0;
    var touchStartY = 0;
    var touchLocked = null; /* 'h' | 'v' | null */

    wrap.addEventListener('touchstart', function (e) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchLocked = null;
      stop();
    }, { passive: true });

    wrap.addEventListener('touchmove', function (e) {
      var dx = e.touches[0].clientX - touchStartX;
      var dy = e.touches[0].clientY - touchStartY;

      if (touchLocked === null) {
        touchLocked = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v';
      }

      /* Bloqueia scroll vertical apenas se for swipe horizontal */
      if (touchLocked === 'h') e.preventDefault();
    }, { passive: false });

    wrap.addEventListener('touchend', function (e) {
      if (touchLocked !== 'h') { start(); return; }

      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > THRESHOLD) {
        dx < 0 ? goNext() : goPrev();
      }
      start();
    });

    /* ── Pause on hover (desktop) ─────────────────── */

    wrap.addEventListener('mouseenter', stop);
    wrap.addEventListener('mouseleave', start);

    /* ── Init ─────────────────────────────────────── */

    setDot(0);
    goTo(0, false);
    start();
  }

  App.Gallery = { init: init };

}(window.App = window.App || {}));
