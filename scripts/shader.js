/**
 * MÓDULO: Shader
 * Responsabilidade única (SOLID → S): renderizar a animação WebGL de linhas
 * via Three.js no container do hero.
 *
 * Adaptado do componente React ShaderAnimation para vanilla JS com namespace
 * App (compatível com file://).
 *
 * SOLID → O: cores e parâmetros configuráveis via CONFIG sem mudar funções.
 * DRY: shaders definidos uma única vez como strings; resize handler centralizado.
 * KISS: sem dependências além de Three.js (CDN).
 */
(function (App) {
  'use strict';

  var THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/89/three.min.js';

  /* ── Config (Open/Closed: alterar valores sem tocar funções) ─── */
  var CONFIG = {
    timeSpeed:  0.05,
    lineWidth:  0.0008,
    mosaicScaleX: 4.0,
    mosaicScaleY: 2.0,
    screenRes:  256,
    /* Clay court orange: #C14A1A → rgb(0.76, 0.29, 0.10) */
    colorR: 0.76,
    colorG: 0.29,
    colorB: 0.10,
  };

  /* ── GLSL shaders ───────────────────────────────────────────── */
  var VERTEX_SHADER = [
    'void main() {',
    '  gl_Position = vec4( position, 1.0 );',
    '}',
  ].join('\n');

  var FRAGMENT_SHADER = [
    '#define TWO_PI 6.2831853072',
    '#define PI 3.14159265359',
    'precision highp float;',
    'uniform vec2  resolution;',
    'uniform float time;',
    'uniform float colorR;',
    'uniform float colorG;',
    'uniform float colorB;',
    'uniform float lineWidth;',
    'uniform float mosaicScaleX;',
    'uniform float mosaicScaleY;',
    'uniform float screenRes;',
    '',
    'float random(in float x) { return fract(sin(x)*1e4); }',
    'float random(vec2 st) {',
    '  return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);',
    '}',
    '',
    'void main(void) {',
    '  vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);',
    '  vec2 scale = vec2(mosaicScaleX, mosaicScaleY);',
    '  uv.x = floor(uv.x * screenRes / scale.x) / (screenRes / scale.x);',
    '  uv.y = floor(uv.y * screenRes / scale.y) / (screenRes / scale.y);',
    '  float t = time * 0.06 + random(uv.x) * 0.4;',
    '  vec3 c = vec3(0.0);',
    '  for(int j = 0; j < 3; j++){',
    '    for(int i = 0; i < 5; i++){',
    '      c[j] += lineWidth * float(i*i) / abs(fract(t - 0.01*float(j) + float(i)*0.01)*1.0 - length(uv));',
    '    }',
    '  }',
    '  float lum = c[0] + c[1] + c[2];',
    '  gl_FragColor = vec4(lum * colorR, lum * colorG, lum * colorB, 1.0);',
    '}',
  ].join('\n');

  /* ── Funções puras ──────────────────────────────────────────── */

  function buildUniforms(THREE) {
    return {
      time:        { type: 'f',  value: 1.0 },
      resolution:  { type: 'v2', value: new THREE.Vector2() },
      colorR:      { type: 'f',  value: CONFIG.colorR },
      colorG:      { type: 'f',  value: CONFIG.colorG },
      colorB:      { type: 'f',  value: CONFIG.colorB },
      lineWidth:   { type: 'f',  value: CONFIG.lineWidth },
      mosaicScaleX: { type: 'f', value: CONFIG.mosaicScaleX },
      mosaicScaleY: { type: 'f', value: CONFIG.mosaicScaleY },
      screenRes:   { type: 'f',  value: CONFIG.screenRes },
    };
  }

  function buildScene(THREE, uniforms) {
    var camera   = new THREE.Camera();
    camera.position.z = 1;

    var scene    = new THREE.Scene();
    var geometry = new THREE.PlaneBufferGeometry(2, 2);
    var material = new THREE.ShaderMaterial({
      uniforms:       uniforms,
      vertexShader:   VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
    });

    scene.add(new THREE.Mesh(geometry, material));
    return { camera: camera, scene: scene };
  }

  function buildRenderer(THREE, container) {
    var renderer = new THREE.WebGLRenderer({ antialias: false });
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    return renderer;
  }

  function makeResizeHandler(container, renderer, uniforms) {
    return function () {
      var rect = container.getBoundingClientRect();
      renderer.setSize(rect.width, rect.height);
      uniforms.resolution.value.x = renderer.domElement.width;
      uniforms.resolution.value.y = renderer.domElement.height;
    };
  }

  function startLoop(renderer, scene, camera, uniforms) {
    function tick() {
      requestAnimationFrame(tick);
      uniforms.time.value += CONFIG.timeSpeed;
      renderer.render(scene, camera);
    }
    tick();
  }

  /* ── Bootstrap ──────────────────────────────────────────────── */

  function startShader(container) {
    var THREE     = window.THREE;
    var uniforms  = buildUniforms(THREE);
    var built     = buildScene(THREE, uniforms);
    var renderer  = buildRenderer(THREE, container);
    var onResize  = makeResizeHandler(container, renderer, uniforms);

    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    startLoop(renderer, built.scene, built.camera, uniforms);
  }

  function loadThreeJS(callback) {
    if (window.THREE) { callback(); return; }
    var script   = document.createElement('script');
    script.src   = THREE_CDN;
    script.onload = callback;
    document.head.appendChild(script);
  }

  /* ── API pública ────────────────────────────────────────────── */

  function init(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;

    loadThreeJS(function () {
      if (window.THREE) startShader(container);
    });
  }

  App.Shader = { init: init };

}(window.App = window.App || {}));
