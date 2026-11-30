/* Visual dos inimigos (provisório até chegar a arte gerada): criaturas "slime" com volume, brilho e olhos expressivos.
   Desenha em canvas de 160x160; o mundo exibe reduzido e a batalha mostra grande. */
(function (root) {
  var STY = {
    bug:     { body: ['#b8f27a', '#5fbf3a', '#2f7a22'], eye: '#1d3a12', extra: 'antenna' },
    glitch:  { body: ['#e2b6ff', '#a15cf0', '#5a2aa8'], eye: '#2a0f4a', extra: 'pixels' },
    loop:    { body: ['#ffd38a', '#f08c2a', '#9a4a12'], eye: '#4a1f05', extra: 'ring' },
    nullptr: { body: ['#7d6aa8', '#3b2a66', '#160d2e'], eye: '#ff4fd8', extra: 'void' }
  };
  var cache = {};

  function draw(kind, frame) {
    var key = kind + (frame || 0); if (cache[key]) return cache[key];
    var st = STY[kind] || STY.bug, cv = document.createElement('canvas'); cv.width = 160; cv.height = 160;
    var c = cv.getContext('2d'), sq = frame ? 1.06 : 1, sy = frame ? 0.94 : 1;
    c.save(); c.translate(80, 150); c.scale(sq, sy);
    /* sombra */
    c.fillStyle = 'rgba(20,10,30,.28)'; c.beginPath(); c.ellipse(0, 0, 52, 11, 0, 0, 7); c.fill();
    /* corpo em forma de gota */
    function body() { c.beginPath(); c.moveTo(-58, -6); c.bezierCurveTo(-64, -60, -30, -112, 0, -112); c.bezierCurveTo(30, -112, 64, -60, 58, -6); c.bezierCurveTo(40, 4, -40, 4, -58, -6); c.closePath(); }
    if (st.extra === 'ring') { /* anel girando atrás */
      c.lineWidth = 10; c.strokeStyle = '#ffe9b0'; c.beginPath(); c.ellipse(0, -62, 74, 30, -0.25, 0, 7); c.stroke();
      c.lineWidth = 4; c.strokeStyle = '#c96a1a'; c.stroke();
    }
    var g = c.createRadialGradient(-20, -80, 6, 0, -50, 80); g.addColorStop(0, st.body[0]); g.addColorStop(0.55, st.body[1]); g.addColorStop(1, st.body[2]);
    body(); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(25,12,30,.85)'; c.stroke();
    /* brilho */
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-26, -84, 12, 18, -0.5, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(-10, -98, 5, 0, 7); c.fill();
    /* olhos anime */
    [-22, 22].forEach(function (x, i) {
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, -56, 14, 17, 0, 0, 7); c.fill();
      c.lineWidth = 3; c.strokeStyle = 'rgba(25,12,30,.9)'; c.stroke();
      var ig = c.createLinearGradient(0, -70, 0, -40); ig.addColorStop(0, '#111'); ig.addColorStop(1, st.eye);
      c.fillStyle = ig; c.beginPath(); c.ellipse(x + (i ? -2 : 2), -53, 9, 12, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + (i ? -5 : -1), -60, 4, 0, 7); c.fill(); c.beginPath(); c.arc(x + (i ? 1 : 5), -48, 2, 0, 7); c.fill();
      /* sobrancelha brava */
      c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = 'rgba(25,12,30,.95)'; c.beginPath();
      if (i) { c.moveTo(x - 12, -78); c.lineTo(x + 12, -72); } else { c.moveTo(x + 12, -78); c.lineTo(x - 12, -72); } c.stroke();
    });
    /* boca com dentinho */
    c.fillStyle = '#3a0f1f'; c.beginPath(); c.moveTo(-12, -30); c.quadraticCurveTo(0, -20, 12, -30); c.quadraticCurveTo(0, -26, -12, -30); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-4, -28); c.lineTo(-1, -23); c.lineTo(2, -28); c.fill();
    /* extras por tipo */
    if (st.extra === 'antenna') {
      c.lineWidth = 4; c.strokeStyle = '#2f7a22';
      c.beginPath(); c.moveTo(-14, -108); c.quadraticCurveTo(-26, -132, -34, -134); c.stroke();
      c.beginPath(); c.moveTo(14, -108); c.quadraticCurveTo(26, -132, 34, -134); c.stroke();
      c.fillStyle = '#ffe066'; c.beginPath(); c.arc(-34, -134, 6, 0, 7); c.arc(34, -134, 6, 0, 7); c.fill();
    }
    if (st.extra === 'pixels') {
      var px = [[-70, -90, '#6ff2ff'], [62, -100, '#ff5ad1'], [70, -40, '#6ff2ff'], [-66, -30, '#ff5ad1'], [48, -126, '#ffffff'], [-44, -124, '#6ff2ff']];
      px.forEach(function (p) { c.fillStyle = p[2]; c.fillRect(p[0] + (frame ? 3 : 0), p[1], 10, 10); });
      c.fillStyle = 'rgba(111,242,255,.35)'; c.fillRect(-58, -70 + (frame ? 8 : 0), 116, 5);
    }
    if (st.extra === 'ring') {
      c.lineWidth = 10; c.strokeStyle = '#ffe9b0'; c.beginPath(); c.ellipse(0, -62, 74, 30, -0.25, 0.1, Math.PI - 0.1); c.stroke();
      c.lineWidth = 4; c.strokeStyle = '#c96a1a'; c.stroke();
      c.fillStyle = '#c96a1a'; c.beginPath(); c.moveTo(70, -48); c.lineTo(84, -66); c.lineTo(60, -66); c.fill();
    }
    if (st.extra === 'void') {
      c.font = 'bold 30px monospace'; c.textAlign = 'center'; c.fillStyle = '#ff4fd8'; c.fillText('∅', 0, -2 - 86);
      c.globalAlpha = 0.8;
      [[-60, -20], [58, -36], [-50, -100], [64, -96]].forEach(function (p, i) { c.fillStyle = i % 2 ? '#6ff2ff' : '#ff4fd8'; c.fillRect(p[0], p[1] + (frame ? -4 : 0), 8, 8); });
      c.globalAlpha = 1;
    }
    c.restore();
    cache[key] = cv; return cv;
  }

  root.Enemies = {
    draw: draw,
    url: function (kind) { return draw(kind, 0).toDataURL(); },
    textures: function (sc) {
      Object.keys(STY).forEach(function (k) {
        [0, 1].forEach(function (f) { var key = 'en_' + k + f; if (!sc.textures.exists(key)) sc.textures.addCanvas(key, draw(k, f)).setFilter(Phaser.Textures.FilterMode.LINEAR); });
      });
    }
  };
})(window);
