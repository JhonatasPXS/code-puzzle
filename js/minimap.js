/* Minimapa: terreno em cache + marcadores (jogador, pedras, NPCs, saídas). Toque para abrir o mapa grande. */
(function (root) {
  var COL = { g: '#5f9a3a', p: '#c98a5a', w: '#4f93c7', b: '#8b5a3a', tree: '#2c6a2e', house: '#7a4a35', solid: '#3b5a2a' };
  var M = null, R = null, G = null, terrain = null, small = null, ctx = null, last = 0;

  function paintTerrain(map) {
    var c = document.createElement('canvas'); c.width = map.W; c.height = map.H;
    var x = c.getContext('2d'), y, i;
    for (y = 0; y < map.H; y++) for (i = 0; i < map.W; i++) {
      var ch = map.g[y][i]; x.fillStyle = COL[ch] || COL.g; x.fillRect(i, y, 1, 1);
    }
    map.trees.forEach(function (t) { x.fillStyle = COL.tree; x.fillRect(t.x, t.y, 1, 1); });
    map.houses.forEach(function (h) { var d = map.HOUSE[h.style]; x.fillStyle = COL.house; x.fillRect(h.x, h.y + d.h - 3, d.w, 3); });
    return c;
  }

  function markers(c, s, ox, oy, player) {
    var St = G.state;
    (R.exits || []).forEach(function (e) {
      c.fillStyle = e.to ? '#ffffff' : '#9aa7c4'; var ex = e.side === 'W' ? 0 : M.W - 1; c.fillRect(ox + ex * s, oy + e.y1 * s, Math.max(2, s), (e.y2 - e.y1 + 1) * s);
    });
    R.objects.forEach(function (o) {
      var col = null, r = 0.5;
      if (o.type === 'stone') { var i = R.order.indexOf(o.id), done = !!St.done[o.id], open = i === 0 || !!St.done[R.order[i - 1]]; col = done ? '#7dff8a' : open ? '#53e6ff' : '#7b86a0'; r = 0.75; }
      else if (o.type === 'npc') col = '#ffd45e';
      else if (o.type === 'shop') col = '#ff9a3c';
      else if (o.type === 'bench') col = '#c77dff';
      else if (o.type === 'crystal') { col = '#ff7de9'; r = 0.8; }
      else if (o.type === 'bridge' && !St.bridge[R.id]) col = '#ffcf6b';
      if (!col) return;
      c.fillStyle = '#11111f'; c.beginPath(); c.arc(ox + (o.x + 0.5) * s, oy + (o.y + 0.5) * s, (r + 0.35) * s, 0, 7); c.fill();
      c.fillStyle = col; c.beginPath(); c.arc(ox + (o.x + 0.5) * s, oy + (o.y + 0.5) * s, r * s, 0, 7); c.fill();
    });
    if (player) {
      var px = ox + (player.x / 32) * s, py = oy + (player.y / 32) * s, pulse = 1 + 0.25 * Math.sin(Date.now() / 220);
      c.fillStyle = '#11111f'; c.beginPath(); c.arc(px, py, 1.5 * s * pulse + 1, 0, 7); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(px, py, 1.1 * s * pulse, 0, 7); c.fill();
    }
  }

  function render(canvas, s, player) {
    var c = canvas.getContext('2d'); c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(terrain, 0, 0, M.W * s, M.H * s);
    markers(c, s, 0, 0, player);
  }

  root.Minimap = {
    init: function (game, map, region) {
      G = game; M = map; R = region; terrain = paintTerrain(map);
      small = document.getElementById('minimap');
      var s = Math.max(2, Math.floor(132 / map.W * 1));
      small.width = map.W * 3; small.height = map.H * 3; small.dataset.s = 3;
      small.style.width = Math.round(map.W * 3 * 0.9) + 'px'; small.style.height = Math.round(map.H * 3 * 0.9) + 'px';
      small.hidden = false;
      small.onclick = function () { Minimap.open(); };
    },
    refresh: function () { if (M) terrain = paintTerrain(M); },
    update: function (player, now) {
      if (!small || now - last < 100) return; last = now;
      render(small, 3, player);
    },
    open: function () {
      var wrap = document.createElement('div'), cv = document.createElement('canvas'), s = Math.max(6, Math.min(14, Math.floor((window.innerWidth - 60) / M.W)));
      cv.width = M.W * s; cv.height = M.H * s; cv.className = 'bigmap';
      var legend = document.createElement('div'); legend.className = 'muted legend';
      legend.innerHTML = '⚪ ' + I18n.t('youAreHere') + ' · 🔵 ' + I18n.t('legStone') + ' · 🟢 ' + I18n.t('legDone') + ' · 🟡 NPC · 🟠 ' + I18n.t('shop') + ' · 🟣 ' + I18n.t('craft');
      var head = document.createElement('div'); head.className = 'row between';
      var h = document.createElement('h2'); h.textContent = '🗺 ' + I18n.pick(R.name);
      var x = document.createElement('button'); x.className = 'x'; x.textContent = '✕'; x.onclick = function () { clearInterval(tm); UI.close(); };
      head.appendChild(h); head.appendChild(x); wrap.appendChild(head); wrap.appendChild(cv); wrap.appendChild(legend);
      var p = G.world && G.world.player;
      render(cv, s, p);
      var tm = setInterval(function () { if (!document.body.contains(cv)) { clearInterval(tm); return; } render(cv, s, G.world && G.world.player); }, 200);
      UI.open(wrap, function () { clearInterval(tm); });
    }
  };
  var Minimap = root.Minimap;
})(window);
