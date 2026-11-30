/* Inicialização: controles (joystick + teclado), botões do HUD e criação do Phaser. */
(function () {
  var Controls = window.Controls = (function () {
    var keys = {}, joy = { x: 0, y: 0 };
    var KEYMAP = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
    window.addEventListener('keydown', function (e) {
      if (UI.isOpen()) return;
      if (KEYMAP[e.key]) { keys[KEYMAP[e.key]] = true; e.preventDefault(); }
      else if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); G.act(); }
    });
    window.addEventListener('keyup', function (e) { if (KEYMAP[e.key]) keys[KEYMAP[e.key]] = false; });
    window.addEventListener('blur', function () { keys = {}; });

    var pad = document.getElementById('joy'), base = document.getElementById('joybase'), knob = document.getElementById('knob'), pid = null, R = 52, ox = 0, oy = 0;
    function place(x, y) {
      var w = base.offsetWidth || 128;
      base.style.left = (x - w / 2) + 'px'; base.style.bottom = (window.innerHeight - y - w / 2) + 'px';
    }
    function move(e) {
      var dx = e.clientX - ox, dy = e.clientY - oy, len = Math.hypot(dx, dy) || 1, k = Math.min(len, R) / len;
      knob.style.transform = 'translate(' + dx * k + 'px,' + dy * k + 'px)';
      var m = Math.min(len, R) / R;
      joy.x = len < 8 ? 0 : (dx / len) * m; joy.y = len < 8 ? 0 : (dy / len) * m;
    }
    function end() { pid = null; joy.x = 0; joy.y = 0; knob.style.transform = ''; base.classList.remove('on'); base.style.left = ''; base.style.bottom = ''; }
    pad.addEventListener('pointerdown', function (e) {
      if (pid !== null) return;
      pid = e.pointerId; pad.setPointerCapture(pid); ox = e.clientX; oy = e.clientY; place(ox, oy); base.classList.add('on'); move(e); e.preventDefault();
    });
    pad.addEventListener('pointermove', function (e) { if (e.pointerId === pid) move(e); });
    pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    return {
      vec: function () {
        if (joy.x || joy.y) return { x: joy.x, y: joy.y };
        return { x: (keys.r ? 1 : 0) - (keys.l ? 1 : 0), y: (keys.d ? 1 : 0) - (keys.u ? 1 : 0) };
      },
      reset: function () { end(); keys = {}; }
    };
  })();

  UI.init(G);
  document.getElementById('btnBag').addEventListener('click', function () { UI.bag(); });
  document.getElementById('btnFs').addEventListener('click', function () { Mobile.fullscreen(); });
  document.getElementById('btnMenu').addEventListener('click', function () { UI.menu(); });
  var act = document.getElementById('act');
  act.addEventListener('pointerdown', function (e) { e.preventDefault(); G.act(); });
  document.getElementById('overlay').addEventListener('pointerdown', function (e) { if (e.target.id === 'overlay') UI.close(); });
  document.documentElement.lang = I18n.lang === 'pt' ? 'pt-BR' : 'en';

  window.addEventListener('pagehide', function () { G.saveNow(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') G.saveNow(); });
  Mobile.init();
  window.game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', backgroundColor: '#0b1220',
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    render: { pixelArt: true, roundPixels: true, antialias: false },
    input: { activePointers: 3 },
    scene: [Scenes.Boot, Scenes.World]
  });
})();

/* Garante que o jogo acompanhe giro de tela / barra do navegador (alguns celulares não avisam o Phaser a tempo). */
(function () {
  var last = '';
  function fit() {
    var g = window.game, el = document.getElementById('game'); if (!g || !g.scale || !el) return;
    var w = el.clientWidth, h = el.clientHeight, k = w + 'x' + h;
    if (k === last || !w || !h) return; last = k;
    if (g.scale.width !== w || g.scale.height !== h) g.scale.resize(w, h);
  }
  ['resize', 'orientationchange'].forEach(function (e) { window.addEventListener(e, function () { fit(); setTimeout(fit, 120); setTimeout(fit, 450); }); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { setTimeout(fit, 60); });
  setInterval(fit, 700);
})();

/* Ao voltar para o navegador, o celular pode ter descartado a memória gráfica (chão/árvores/minimapa somem).
   Se isso acontecer, salvamos e recarregamos direto no jogo, sem a tela de título. */
(function () {
  var lost = false, hiddenAt = 0;
  function hook() {
    var cv = window.game && window.game.canvas; if (!cv) return setTimeout(hook, 500);
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; });
    cv.addEventListener('contextlost', function () { lost = true; });
  }
  hook();
  function glLost() { var r = window.game && window.game.renderer, gl = r && r.gl; return !!(gl && gl.isContextLost && gl.isContextLost()); }
  function resume() {
    try { G.saveNow(); sessionStorage.setItem('cq.resume', '1'); } catch (e) {}
    location.reload();
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
    if (window.Minimap && Minimap.refresh) Minimap.refresh();
    var away = hiddenAt ? Date.now() - hiddenAt : 0;
    if (lost || glLost() || away > 15000) { if (!(window.UI && UI.isOpen && UI.isOpen())) resume(); else lost = true; return; }
    setTimeout(function () { if (lost || glLost()) resume(); }, 800);
  });
})();
