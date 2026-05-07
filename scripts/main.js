/**
 * MÓDULO: Main (Bootstrap)
 * Responsabilidade única: inicializar módulos e scroll da nav.
 * SOLID → D: depende das interfaces App.Shader e App.Animations.
 */
(function (App) {
  'use strict';

  function onScroll() {
    var nav = document.getElementById('nav');
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 40);
  }

  function initMobileNav() {
    var burger = document.getElementById('nav-burger');
    var links  = document.getElementById('nav-links');
    if (!burger || !links) return;

    burger.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open);
    });

    /* Close on link click */
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function init() {
    App.Shader.init('shader-hero');
    App.Animations.init();
    App.Gallery.init();
    initMobileNav();

    window.addEventListener('scroll', onScroll, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', init);

}(window.App = window.App || {}));
