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

    var pad = document.getElementById('joy'), knob = document.getElementById('knob'), pid = null, R = 48;
    function move(e) {
      var r = pad.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var len = Math.hypot(dx, dy) || 1, k = Math.min(len, R) / len;
      knob.style.transform = 'translate(' + dx * k + 'px,' + dy * k + 'px)';
      var m = Math.min(len, R) / R;
      joy.x = len < 10 ? 0 : (dx / len) * m; joy.y = len < 10 ? 0 : (dy / len) * m;
    }
    function end() { pid = null; joy.x = 0; joy.y = 0; knob.style.transform = ''; }
    pad.addEventListener('pointerdown', function (e) { pid = e.pointerId; pad.setPointerCapture(pid); move(e); e.preventDefault(); });
    pad.addEventListener('pointermove', function (e) { if (e.pointerId === pid) move(e); });
    pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);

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
  document.getElementById('btnMenu').addEventListener('click', function () { UI.menu(); });
  var act = document.getElementById('act');
  act.addEventListener('pointerdown', function (e) { e.preventDefault(); G.act(); });
  document.getElementById('overlay').addEventListener('pointerdown', function (e) { if (e.target.id === 'overlay') UI.close(); });
  document.documentElement.lang = I18n.lang === 'pt' ? 'pt-BR' : 'en';

  window.game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', backgroundColor: '#0b1220',
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    render: { pixelArt: true, roundPixels: true, antialias: false },
    input: { activePointers: 3 },
    scene: [Scenes.Boot, Scenes.World]
  });
})();
