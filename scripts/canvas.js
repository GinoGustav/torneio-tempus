/**
 * MÓDULO: Canvas
 * Responsabilidade única (SOLID → S): animar as bolas de tênis no canvas de fundo.
 * Não conhece GSAP, navegação nem nenhum outro módulo.
 *
 * Expõe-se via namespace App para compatibilidade com file:// (sem ES modules).
 */
(function (App) {
  'use strict';

  /* ── Configuração centralizada (DRY / Open-Closed) ─────────────── */
  var CONFIG = {
    balls: [
      { r: 26, vx:  0.8, vy:  0.5, opacity: 0.12 },
      { r: 18, vx: -0.6, vy:  0.8, opacity: 0.09 },
      { r: 34, vx:  0.4, vy: -0.6, opacity: 0.07 },
    ],
  };

  /* ── Funções puras (sem efeitos colaterais) ─────────────────────── */

  function createBalls(canvasWidth, canvasHeight) {
    return CONFIG.balls.map(function (cfg) {
      return Object.assign({}, cfg, {
        x:   Math.random() * canvasWidth,
        y:   Math.random() * canvasHeight,
        rot: 0,
        rv:  (Math.random() - 0.5) * 0.018,
      });
    });
  }

  function drawBall(ctx, ball) {
    var r = ball.r;
    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.rotate(ball.rot);
    ctx.globalAlpha = ball.opacity;

    var grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r);
    grad.addColorStop(0, '#d4f04a');
    grad.addColorStop(1, '#8db820');

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,.45)';
    ctx.lineWidth   = r * 0.08;

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, -0.6, 0.6);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, Math.PI - 0.6, Math.PI + 0.6);
    ctx.stroke();

    ctx.restore();
  }

  function updateBall(ball, width, height) {
    ball.x   += ball.vx;
    ball.y   += ball.vy;
    ball.rot += ball.rv;

    var pad = ball.r * 2;
    if (ball.x < -pad)        ball.x = width  + pad;
    if (ball.x > width  + pad) ball.x = -pad;
    if (ball.y < -pad)        ball.y = height + pad;
    if (ball.y > height + pad) ball.y = -pad;
  }

  /* ── Loop de animação ───────────────────────────────────────────── */

  function startLoop(ctx, canvas, balls) {
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      balls.forEach(function (b) {
        updateBall(b, canvas.width, canvas.height);
        drawBall(ctx, b);
      });
      requestAnimationFrame(tick);
    }
    tick();
  }

  /* ── API pública ────────────────────────────────────────────────── */

  function init(canvasId) {
    var canvas = document.getElementById(canvasId);
    if (!canvas) return;

    var ctx = canvas.getContext('2d');

    function resize() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    var balls = createBalls(canvas.width, canvas.height);
    startLoop(ctx, canvas, balls);
  }

  App.Canvas = { init: init };

}(window.App = window.App || {}));
