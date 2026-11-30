/* Mundo 2D (Phaser). Arte: Ninja Adventure (Pixel-boy, CC0) desenhada em 16px e exibida a 2x (1 tile = 32px).
   Água, ponte, runas, cristal e equipamentos são desenhados em código na mesma paleta. */
(function (root) {
  var TILE = 32, PX = 2, C = Content, t = I18n.t, pick = I18n.pick;
  var OUT = '#2b1f2e';

  /* ---------- Estado global do jogo e HUD ---------- */
  var G = root.G = {
    state: State.load(localStorage),
    world: null,
    saveNow: function () {
      if (G.world && G.world.player) G.state.pos = { x: Math.round(G.world.player.x), y: Math.round(G.world.player.y) };
      State.save(localStorage, G.state);
      var si = document.getElementById('saveInd');
      if (si) { si.classList.add('on'); clearTimeout(G._sit); G._sit = setTimeout(function () { si.classList.remove('on'); }, 900); }
    },
    refreshHud: function () {
      var s = G.state, lp = State.levelProgress(s.xp);
      document.getElementById('hudLevel').textContent = '⭐ ' + t('level') + ' ' + lp.lv + ' · ' + pick(C.TITLES[lp.lv - 1]);
      document.getElementById('hudCoins').textContent = '🪙 ' + (s.inv.coins || 0) + '  🪵 ' + (s.inv.wood || 0) + '  🪨 ' + (s.inv.stone || 0) + '  💎 ' + (s.inv.crystal || 0);
      document.getElementById('hudRegion').textContent = pick(C.REGIONS[s.region].name);
      document.getElementById('xpfill').style.width = lp.pct + '%';
      var stt = State.stats(s), hpN = State.hp(s), hpEl = document.getElementById('hudHp');
      if (hpEl) { hpEl.textContent = '❤️ ' + hpN + '/' + stt.maxHp; hpEl.className = 'pill' + (hpN / stt.maxHp < 0.3 ? ' low' : ''); }
      if (G.world && G.world.sys && G.world.sys.isActive()) { G.world.updateAct(true); G.world.refreshCrystal(); }
    },
    refreshPlayer: function () { if (G.world && G.world.avatar) G.world.setGear(); },
    resetAll: function () { State.wipe(localStorage); G.state = State.newState(); location.reload(); },
    act: function () { if (G.world && !UI.isOpen()) G.world.interactNearest(); }
  };

  /* ---------- Utilidades de textura ---------- */
  function srcOf(sc, key) { return sc.textures.get(key).getSourceImage(); }
  function cvs(sc, key, w, h, fn) {
    if (sc.textures.exists(key)) return key;
    var tex = sc.textures.createCanvas(key, w, h), c = tex.getContext();
    c.imageSmoothingEnabled = false; fn(c); tex.refresh();
    return key;
  }
  function crop(sc, key, sheet, x, y, w, h) { return cvs(sc, key, w, h, function (c) { c.drawImage(srcOf(sc, sheet), x, y, w, h, 0, 0, w, h); }); }
  function px(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(x, y, w || 1, h || 1); }
  function hash(x, y, s) { var h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(s || 1, 83492791)) >>> 0; return (h % 10000) / 10000; }

  /* Tiles do chão: bloco grama+terra em (176,112) da folha floor.png. */
  function ftile(sc, c, r) { return crop(sc, 'ft' + c + '_' + r, 'floor', 176 + 16 * c, 112 + 16 * r, 16, 16); }
  /* Autotile de trilha: máscara N=1 E=2 S=4 W=8 -> tile (col,row). */
  var PATHMAP = { 0: [3, 3], 1: [3, 2], 4: [3, 0], 5: [3, 1], 2: [0, 3], 8: [2, 3], 10: [1, 3], 3: [0, 2], 6: [0, 0], 12: [2, 0], 9: [2, 2], 7: [0, 1], 14: [1, 0], 13: [2, 1], 11: [1, 2], 15: [1, 1] };

  /* Água: 3 quadros de ondas, borda escura onde encosta na terra. mask: terra em N=1 E=2 S=4 W=8. */
  var WAVES = [[2, 4, 4], [9, 9, 5], [4, 13, 3], [11, 2, 3]];
  function waterTex(sc, mask, f) {
    return cvs(sc, 'water' + mask + '_' + f, 16, 16, function (c) {
      px(c, '#4f93c7', 0, 0, 16, 16);
      px(c, '#3f7fb4', 0, 6, 16, 1); px(c, '#3f7fb4', 0, 14, 16, 1);
      WAVES.forEach(function (w) { px(c, '#9bd3f2', (w[0] + f * 3) % (16 - w[2]), w[1], w[2], 1); });
      if (mask & 1) { px(c, '#2b4f7a', 0, 0, 16, 2); px(c, '#3f7fb4', 0, 2, 16, 2); }
      if (mask & 4) { px(c, '#2b4f7a', 0, 14, 16, 2); px(c, '#3f7fb4', 0, 12, 16, 2); }
      if (mask & 8) { px(c, '#2b4f7a', 0, 0, 2, 16); px(c, '#3f7fb4', 2, 0, 2, 16); }
      if (mask & 2) { px(c, '#2b4f7a', 14, 0, 2, 16); px(c, '#3f7fb4', 12, 0, 2, 16); }
    });
  }
  function bridgeTex(sc, kind) {
    return cvs(sc, 'bridge_' + kind, 16, 16, function (c) {
      px(c, '#9a5a3a', 0, 0, 16, 16);
      px(c, '#d9955e', 0, 0, 7, 16); px(c, '#d9955e', 8, 0, 7, 16);
      px(c, OUT, 7, 0, 1, 16); px(c, OUT, 15, 0, 1, 16);
      px(c, '#b8743f', 2, 4, 3, 1); px(c, '#b8743f', 10, 9, 3, 1);
      if (kind === 'top') { px(c, OUT, 0, 0, 16, 1); px(c, '#6b3a2a', 0, 1, 16, 2); px(c, OUT, 0, 3, 16, 1); }
      if (kind === 'bot') { px(c, OUT, 0, 15, 16, 1); px(c, '#6b3a2a', 0, 13, 16, 2); px(c, OUT, 0, 12, 16, 1); }
    });
  }

  var RUNE = ['..#..', '.###.', '#.#.#', '..#..', '#.#.#', '.###.', '..#..'];

  /* Recolore uma folha de personagem (hue em graus) e registra frames 0..27 (4 colunas x 7 linhas). */
  function recolor(sc, src, dst, hue, sat, lum) {
    if (sc.textures.exists(dst)) return;
    var img = srcOf(sc, src), w = img.width, h = img.height;
    var tex = sc.textures.createCanvas(dst, w, h), c = tex.getContext();
    c.drawImage(img, 0, 0);
    var d = c.getImageData(0, 0, w, h), a = d.data;
    function h2(p, q, tt) { tt = ((tt % 360) + 360) % 360 / 360; if (tt < 1 / 6) return p + (q - p) * 6 * tt; if (tt < 0.5) return q; if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6; return p; }
    for (var i = 0; i < a.length; i += 4) {
      if (!a[i + 3]) continue;
      var r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, s = 0, hh = 0, dd = mx - mn;
      if (dd) {
        s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
        hh = mx === r ? ((g - b) / dd + (g < b ? 6 : 0)) : mx === g ? ((b - r) / dd + 2) : ((r - g) / dd + 4); hh *= 60;
      }
      hh = (hh + hue + 360) % 360; s = Math.min(1, s * sat); l = Math.min(1, l * lum);
      if (!dd) { a[i] = a[i + 1] = a[i + 2] = l * 255; continue; }
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
      a[i] = h2(p, q, hh + 120) * 255; a[i + 1] = h2(p, q, hh) * 255; a[i + 2] = h2(p, q, hh - 120) * 255;
    }
    c.putImageData(d, 0, 0); tex.refresh();
    for (var f = 0; f < 28; f++) tex.add(f, 0, (f % 4) * 16, Math.floor(f / 4) * 16, 16, 16);
  }

  function makeTextures(sc) {
    /* Árvores, casas e adereços recortados da folha village.png. */
    crop(sc, 'tree_big0', 'village', 0, 97, 64, 46); crop(sc, 'tree_big1', 'village', 0, 145, 64, 47);
    crop(sc, 'tree_med0', 'village', 64, 97, 33, 32); crop(sc, 'tree_med1', 'village', 64, 145, 33, 32);
    crop(sc, 'house_cabin', 'village', 192, 97, 63, 79); crop(sc, 'house_dome', 'village', 256, 85, 64, 75);
    crop(sc, 'house_hut0', 'village', 176, 48, 48, 49); crop(sc, 'house_hut1', 'village', 176, 0, 48, 47);
    crop(sc, 'bush0', 'village', 81, 129, 13, 14); crop(sc, 'bush1', 'village', 81, 177, 13, 14);
    crop(sc, 'tuft0', 'village', 66, 131, 13, 9); crop(sc, 'tuft1', 'village', 66, 179, 13, 9);
    crop(sc, 'stump0', 'village', 113, 112, 15, 16); crop(sc, 'stump1', 'village', 130, 112, 14, 16);
    crop(sc, 'frog', 'village', 144, 86, 32, 26); crop(sc, 'boulder', 'village', 111, 83, 32, 29);
    crop(sc, 'cart', 'village', 147, 114, 27, 27); crop(sc, 'crates', 'village', 256, 166, 32, 26);
    crop(sc, 'signcross', 'village', 131, 6, 29, 36);
    crop(sc, 'rock_node', 'village', 112, 49, 15, 14); crop(sc, 'pebbles', 'village', 161, 178, 14, 12);
    crop(sc, 'fence', 'village', 150, 146, 16, 21);
    for (var i = 0; i < 4; i++) crop(sc, 'flower' + i, 'flowers', i * 16, 0, 16, 16);
    ['0_5', '1_5', '2_5', '3_5', '4_5'].forEach(function (k) { var p = k.split('_'); ftile(sc, +p[0], +p[1]); });
    Object.keys(PATHMAP).forEach(function (k) { ftile(sc, PATHMAP[k][0], PATHMAP[k][1]); });

    ['locked', 'ready', 'done'].forEach(function (st) {
      cvs(sc, 'stele_' + st, 16, 30, function (c) {
        c.drawImage(srcOf(sc, 'village'), 97, 50, 15, 29, 0, 1, 15, 29);
        var col = st === 'locked' ? '#59627f' : st === 'ready' ? '#7ff0ff' : '#8cf26b';
        RUNE.forEach(function (row, y) { for (var x = 0; x < 5; x++) if (row[x] === '#') px(c, col, 5 + x, 10 + y); });
      });
    });
    /* Marcadores de status dos desafios (desenhados em 32x32, exibidos a 16px no mundo x2). */
    function badge(key, bg, ring, draw) {
      cvs(sc, key, 32, 32, function (c) {
        c.fillStyle = 'rgba(20,12,30,.55)'; c.beginPath(); c.arc(16, 17, 14, 0, 7); c.fill();
        c.fillStyle = bg; c.beginPath(); c.arc(16, 15, 13, 0, 7); c.fill();
        c.lineWidth = 2.5; c.strokeStyle = ring; c.stroke();
        c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round'; draw(c);
      });
    }
    badge('mk_locked', '#4b5168', '#2a2e3d', function (c) { c.lineWidth = 2.6; c.beginPath(); c.arc(16, 12, 4.2, Math.PI, 0); c.stroke(); c.fillRect(10, 12, 12, 9); c.fillStyle = '#4b5168'; c.fillRect(15, 15, 2, 3); });
    badge('mk_ready', '#ffb020', '#8a4b00', function (c) { c.lineWidth = 3.6; c.beginPath(); c.moveTo(16, 8); c.lineTo(16, 17); c.stroke(); c.beginPath(); c.arc(16, 22, 2, 0, 7); c.fill(); });
    badge('mk_done', '#2fbf5a', '#145c2a', function (c) { c.lineWidth = 3.6; c.beginPath(); c.moveTo(10, 15); c.lineTo(14.5, 19.5); c.lineTo(22.5, 10.5); c.stroke(); });
    /* Cristal Raiz */
    cvs(sc, 'crystal', 24, 36, function (c) {
      c.fillStyle = OUT; c.beginPath(); c.moveTo(12, 0); c.lineTo(22, 12); c.lineTo(18, 30); c.lineTo(12, 35); c.lineTo(6, 30); c.lineTo(2, 12); c.closePath(); c.fill();
      c.fillStyle = '#d98cff'; c.beginPath(); c.moveTo(12, 3); c.lineTo(20, 12); c.lineTo(17, 28); c.lineTo(12, 32); c.lineTo(7, 28); c.lineTo(4, 12); c.closePath(); c.fill();
      c.fillStyle = '#f6d0ff'; c.beginPath(); c.moveTo(12, 3); c.lineTo(12, 32); c.lineTo(7, 28); c.lineTo(4, 12); c.closePath(); c.fill();
      c.fillStyle = '#a45adf'; c.beginPath(); c.moveTo(12, 14); c.lineTo(20, 12); c.lineTo(17, 28); c.lineTo(12, 32); c.closePath(); c.fill();
      px(c, '#fff', 8, 9, 2, 4);
    });
    cvs(sc, 'lily', 10, 8, function (c) {
      c.fillStyle = '#2f8f4a'; c.beginPath(); c.ellipse(5, 4, 4.5, 3.2, 0, 0, 7); c.fill();
      c.fillStyle = '#58c26a'; c.beginPath(); c.ellipse(4.5, 3.6, 3.2, 2, 0, 0, 7); c.fill(); px(c, '#4f93c7', 5, 4, 5, 1);
    });
    cvs(sc, 'shadow', 16, 8, function (c) { c.fillStyle = 'rgba(30,20,40,.38)'; c.beginPath(); c.ellipse(8, 4, 6.5, 2.6, 0, 0, 7); c.fill(); });
    cvs(sc, 'glow', 64, 64, function (c) {
      var g = c.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
    cvs(sc, 'puff', 6, 6, function (c) { c.fillStyle = '#f3ead8'; c.beginPath(); c.arc(3, 3, 2.6, 0, 7); c.fill(); });
    cvs(sc, 'twinkle', 7, 7, function (c) { px(c, '#fff3a0', 3, 0, 1, 7); px(c, '#fff3a0', 0, 3, 7, 1); px(c, '#ffffff', 3, 3, 1, 1); });
    cvs(sc, 'fly', 5, 5, function (c) { px(c, '#fff9c4', 2, 2, 1, 1); c.fillStyle = 'rgba(255,240,120,.5)'; c.fillRect(1, 1, 3, 3); });
    cvs(sc, 'vignette', 256, 256, function (c) {
      var g = c.createRadialGradient(128, 128, 80, 128, 128, 190); g.addColorStop(0, 'rgba(10,6,24,0)'); g.addColorStop(1, 'rgba(10,6,24,.55)');
      c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    });
    /* Equipamentos (mesmo quadro 20x38 do corpo, ancorados em baixo). */
    cvs(sc, 'g_hat', 20, 38, function (c) {
      /* chapéu de explorador: copa + aba + pena */
      px(c, OUT, 5, 5, 10, 1); px(c, OUT, 4, 6, 12, 7); px(c, '#b9773c', 5, 6, 10, 5); px(c, '#d9955e', 5, 6, 4, 3); px(c, '#8f5a2c', 12, 7, 3, 4);
      px(c, '#d1473b', 5, 10, 10, 2); px(c, OUT, 1, 12, 18, 3); px(c, '#c98a4a', 2, 12, 16, 1); px(c, '#8f5a2c', 2, 13, 16, 1);
      px(c, '#ffffff', 14, 3, 1, 4); px(c, '#ffe58a', 15, 2, 1, 5); px(c, OUT, 13, 2, 1, 1); px(c, OUT, 16, 1, 1, 1);
    });
    cvs(sc, 'g_cape', 20, 38, function (c) { px(c, OUT, 3, 22, 14, 14); px(c, '#d1473b', 4, 23, 12, 12); px(c, '#9e2f27', 4, 30, 12, 5); px(c, '#f2c94c', 4, 23, 12, 1); });
    cvs(sc, 'g_boots', 20, 38, function (c) { px(c, '#5a3220', 7, 33, 3, 4); px(c, '#5a3220', 10, 33, 3, 4); px(c, '#e0a860', 7, 33, 3, 1); px(c, '#e0a860', 10, 33, 3, 1); px(c, OUT, 7, 37, 6, 1); });
    cvs(sc, 'g_pick', 20, 38, function (c) {
      px(c, '#6b4a2a', 17, 26, 1, 10); px(c, OUT, 16, 25, 1, 12); px(c, OUT, 18, 26, 1, 10);
      px(c, OUT, 13, 24, 7, 3); px(c, '#b7c3d6', 14, 25, 5, 1); px(c, '#e8f0ff', 14, 25, 2, 1);
    });
  }


  /* ---------- Chão ilustrado ---------- */
  var GS = 2; /* resolução do chão: 2 px de textura por px do mundo */
  function buildGround(sc, M, R, forest) {
    var key = 'ground_' + R.id + (sc.built ? '_b' : '');
    if (!sc.textures.exists(key)) {
      var W = M.W * TILE * GS, H = M.H * TILE * GS, cvsEl = document.createElement('canvas'); cvsEl.width = W; cvsEl.height = H;
      var c = cvsEl.getContext('2d');
      function pat(k) { return c.createPattern(sc.textures.get('gr_' + k).getSourceImage(), 'repeat'); }
      /* Máscara suave: célula -> canvas pequeno -> ampliado com suavização bilinear. */
      function mask(test, pad) {
        var m = document.createElement('canvas'); m.width = M.W + 2; m.height = M.H + 2;
        var mc = m.getContext('2d'), id = mc.createImageData(m.width, m.height);
        for (var yy = -1; yy <= M.H; yy++) for (var xx = -1; xx <= M.W; xx++) {
          var cx = Math.min(M.W - 1, Math.max(0, xx)), cy = Math.min(M.H - 1, Math.max(0, yy));
          var v = test(M.g[cy][cx]) ? 255 : 0, o = ((yy + 1) * m.width + (xx + 1)) * 4;
          id.data[o] = id.data[o + 1] = id.data[o + 2] = v; id.data[o + 3] = 255;
        }
        mc.putImageData(id, 0, 0);
        var big = document.createElement('canvas'); big.width = W; big.height = H;
        var bc = big.getContext('2d'); bc.imageSmoothingEnabled = true; bc.imageSmoothingQuality = 'high';
        var cs = TILE * GS; bc.drawImage(m, 0.5, 0.5, M.W + 1, M.H + 1, -cs / 2 + cs / 2, -cs / 2 + cs / 2, (M.W + 1) * cs, (M.H + 1) * cs);
        return bc.getImageData(0, 0, W, H).data;
      }
      /* 1) base */
      c.fillStyle = pat(forest ? 'forest' : 'grass'); c.fillRect(0, 0, W, H);
      /* 2) manchas de flores (só na vila) */
      if (!forest) {
        var fl = document.createElement('canvas'); fl.width = W; fl.height = H; var fc = fl.getContext('2d');
        for (var yy = 0; yy < M.H; yy++) for (var xx = 0; xx < M.W; xx++) {
          if (M.g[yy][xx] !== 'g' || hash(xx, yy, R.seed + 3) < 0.86) continue;
          var gx = (xx + 0.5) * TILE * GS, gy = (yy + 0.5) * TILE * GS, rr = TILE * GS * (1 + hash(xx, yy, 2));
          var gr = fc.createRadialGradient(gx, gy, 0, gx, gy, rr); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.6, 'rgba(0,0,0,.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
          fc.fillStyle = gr; fc.fillRect(gx - rr, gy - rr, rr * 2, rr * 2);
        }
        fc.globalCompositeOperation = 'source-in'; fc.fillStyle = pat('flowers'); fc.fillRect(0, 0, W, H);
        c.drawImage(fl, 0, 0);
      }
      /* 3) camadas de terra e água recortadas pelas máscaras, com borda irregular */
      function layer(k, test, rim, rimW, inner) {
        var mk = mask(test), L = document.createElement('canvas'); L.width = W; L.height = H; var lc = L.getContext('2d');
        lc.fillStyle = pat(k); lc.fillRect(0, 0, W, H);
        var img = lc.getImageData(0, 0, W, H), d = img.data;
        for (var p = 0, i = 0; p < d.length; p += 4, i++) {
          var px2 = i % W, py2 = (i / W) | 0;
          var n = (hash(px2 >> 3, py2 >> 3, 7) - 0.5) * 0.16 + (hash(px2 >> 1, py2 >> 1, 3) - 0.5) * 0.05;
          var v = mk[p] / 255 + n;
          if (v < 0.5) { d[p + 3] = 0; continue; }
          if (v < 0.5 + rimW) { d[p] = rim[0]; d[p + 1] = rim[1]; d[p + 2] = rim[2]; if (rim[3] && hash(px2 >> 2, py2 >> 2, 5) > 0.82) { d[p] = rim[3][0]; d[p + 1] = rim[3][1]; d[p + 2] = rim[3][2]; } }
          else if (inner && v < 0.5 + rimW + inner[3]) { d[p] = (d[p] + inner[0]) >> 1; d[p + 1] = (d[p + 1] + inner[1]) >> 1; d[p + 2] = (d[p + 2] + inner[2]) >> 1; }
          d[p + 3] = 255;
        }
        lc.putImageData(img, 0, 0);
        /* sombra leve sob a borda da grama */
        c.save(); c.shadowColor = 'rgba(30,20,10,.35)'; c.shadowBlur = 6 * GS; c.shadowOffsetY = 2 * GS; c.drawImage(L, 0, 0); c.restore();
      }
      layer('dirt', function (ch) { return ch === 'p'; }, [92, 62, 40], 0.035, null);
      layer('water', function (ch) { return ch === 'w' || ch === 'b'; }, [226, 208, 160, [150, 132, 104]], 0.07, [190, 235, 240, 0.035]);
      var tex = sc.textures.addCanvas(key, cvsEl); tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    }
    sc.add.image(0, 0, key).setOrigin(0).setScale(1 / GS).setDepth(0);
  }
  /* ---------- Cenas ---------- */
  var BootScene = function () { Phaser.Scene.call(this, { key: 'Boot' }); };
  BootScene.prototype = Object.create(Phaser.Scene.prototype);
  BootScene.prototype.constructor = BootScene;
  BootScene.prototype.preload = function () {
    var w = this.scale.width, h = this.scale.height;
    var txt = this.add.text(w / 2, h / 2, 'Code Quest', { fontFamily: 'monospace', fontSize: '28px', color: '#fde68a', stroke: OUT, strokeThickness: 6 }).setOrigin(0.5);
    this.load.on('progress', function (p) { txt.setText('Code Quest ' + Math.round(p * 100) + '%'); });
    this.load.image('floor', 'assets/floor.png'); this.load.image('village', 'assets/village.png'); this.load.image('flowers', 'assets/flowers.png');
    var self = this;
    Object.keys(HD).forEach(function (k) { self.load.image(k, 'assets/env/' + HD[k][0] + '.webp'); });
    ['grass', 'flowers', 'dirt', 'water', 'forest'].forEach(function (k) { self.load.image('gr_' + k, 'assets/ground/' + k + '.webp'); });
    ['bug', 'glitch', 'loop', 'nullptr'].forEach(function (k) { [0, 1].forEach(function (f) { self.load.image('en_' + k + f, 'assets/enemies/' + k + '_' + f + '.webp'); }); });
    Object.keys(CH).forEach(function (k) { self.load.spritesheet('ch_' + k, 'assets/ch_' + k + '.webp', { frameWidth: CH[k].w, frameHeight: CH[k].h }); });
  };
  BootScene.prototype.create = function () {
    var self = this; Object.keys(CH).forEach(function (k) { self.textures.get('ch_' + k).setFilter(Phaser.Textures.FilterMode.LINEAR); });
    Object.keys(HD).forEach(function (k) { self.textures.get(k).setFilter(Phaser.Textures.FilterMode.LINEAR); });
    ['bug', 'glitch', 'loop', 'nullptr'].forEach(function (k) { [0, 1].forEach(function (f) { if (self.textures.exists('en_' + k + f)) self.textures.get('en_' + k + f).setFilter(Phaser.Textures.FilterMode.LINEAR); }); });
    makeTextures(this); Enemies.textures(this); this.scene.start('World', { region: G.state.region }); };

  var WorldScene = function () { Phaser.Scene.call(this, { key: 'World' }); };
  WorldScene.prototype = Object.create(Phaser.Scene.prototype);
  WorldScene.prototype.constructor = WorldScene;
  WorldScene.prototype.init = function (data) { this.regionId = data.region; this.spawn = data.spawn || null; };

  /* Cenário ilustrado (assets/env): chave da textura -> [arquivo, largura no mundo em px]. */
  var HD = {
    tree_big0: ['oak', 112], tree_big1: ['pine', 82], tree_med0: ['tree_med', 78], tree_med1: ['tree_med', 72],
    bush0: ['bush', 40], bush1: ['bush', 34], stump0: ['stump', 44], stump1: ['stump', 38], boulder: ['boulder', 54], rock_node: ['boulder', 40],
    house_cabin: ['house_red', 132], house_dome: ['house_blue', 124], house_hut0: ['house_red', 100], house_hut1: ['house_blue', 96],
    cart: ['stall', 86], crates: ['bench', 74], signcross: ['sign', 40], fence: ['fence', 38], crystal: ['crystal', 46],
    stele_locked: ['stone_locked', 44], stele_ready: ['stone_ready', 44], stele_done: ['stone_done', 45]
  };
  function S(img) { var h = HD[img.texture.key]; return img.setScale(h ? h[1] / img.frame.width : PX); }
  /* Personagens ilustrados (texturas em ~2x; escala 0.5 no mundo). */
  var CH = { hero: { w: 114, h: 180 }, lia: { w: 90, h: 162 }, ada: { w: 138, h: 218 }, bit: { w: 120, h: 209 } };
  var CS = 0.5;
  /* Herói: 0 frente parado, 1-4 andando p/ baixo; 5 de lado (olha p/ esquerda); 6-9 andando p/ direita; 15 costas, 16-19 andando p/ cima. */
  /* Ciclos de passo só com quadros coerentes; [quadro, espelhar] alterna a perna espelhando o mesmo passo. */
  var HERO = {
    down: { idle: 0, walk: [[1, 0], [0, 0], [1, 1], [0, 0]] },
    up: { idle: 15, walk: [[19, 0], [15, 0], [19, 1], [15, 0]] },
    side: { idle: 5, walk: [[7, 0], [9, 0], [8, 0], [6, 0]] }
  };
  var DIRCOL = { down: 0, up: 1, left: 2, right: 3 };

  WorldScene.prototype.create = function () {
    var self = this, St = G.state, R = C.REGIONS[this.regionId];
    this.R = R; St.region = R.id; G.world = this; this.leaving = false; this.its = []; this.nearest = null; this.actKey = '?';
    this.built = !!St.bridge[R.id];
    this.map = Maps.build(R, this.built);
    this.swayers = []; this.waters = []; this.flies = []; this.flowers = []; this.dustAt = 0; this.sparkAt = 0; this.npcs = [];
    var M = this.map, forest = R.theme === 'forest';

    /* Chão ilustrado: texturas contínuas + máscaras suavizadas (caminhos e água com bordas orgânicas). */
    var t0 = performance.now(); buildGround(this, M, R, forest); G.groundMs = Math.round(performance.now() - t0);
    var y, x;
    for (y = 0; y < M.H; y++) for (x = 0; x < M.W; x++) {
      var c2 = M.g[y][x];
      if (c2 === 'w' && hash(x, y, 9) > 0.9 && M.g[y - 1] && M.g[y - 1][x] === 'w' && M.g[y + 1] && M.g[y + 1][x] === 'w') {
        var ly = this.add.image(x * TILE + 4 + hash(x, y, 3) * 14, y * TILE + 6 + hash(x, y, 5) * 12, 'lily').setScale(PX).setDepth(0.6);
        this.tweens.add({ targets: ly, y: ly.y + 2, yoyo: true, repeat: -1, duration: 1600 + hash(x, y, 7) * 800, ease: 'Sine.easeInOut' });
      }
      if (c2 === 'b') {
        var br = R.bridge, kind = y === br.y1 ? 'top' : y === br.y2 ? 'bot' : 'mid';
        bridgeTex(this, kind); this.add.image(x * TILE, y * TILE, 'bridge_' + kind).setOrigin(0).setScale(PX).setDepth(1);
      }
    }
    /* Brilhos suaves na água. */
    var wcells = []; for (y = 0; y < M.H; y++) for (x = 0; x < M.W; x++) if (M.g[y][x] === 'w') wcells.push([x, y]);
    if (wcells.length) this.time.addEvent({ delay: 260, loop: true, callback: function () {
      var c = wcells[Math.floor(Math.random() * wcells.length)];
      var sp = self.add.image(c[0] * TILE + Math.random() * TILE, c[1] * TILE + Math.random() * TILE, 'twinkle').setScale(PX * 0.7).setDepth(0.7).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
      self.tweens.add({ targets: sp, alpha: { from: 0, to: 0.8 }, yoyo: true, duration: 500, onComplete: function () { sp.destroy(); } });
    } });

    /* Vegetação e decoração (ordenadas por y). */
    M.decor.forEach(function (d) {
      var hv = hash(d.x, d.y, 11), px0 = d.x * TILE + 16, py0 = (d.y + 1) * TILE - 2;
      if (d.k === 'bush') S(self.add.image(px0, py0, 'bush' + (hv > 0.5 ? 1 : 0)).setOrigin(0.5, 1)).setDepth(py0);
      else if (d.k === 'stump') S(self.add.image(px0, py0, 'stump' + (hv > 0.5 ? 1 : 0)).setOrigin(0.5, 1)).setDepth(py0);
      /* tufos e florzinhas pixeladas antigos foram substituídos pelas texturas do chão */
    });
    M.trees.forEach(function (tr) {
      var hv = hash(tr.x, tr.y, 5), key = (tr.k === 'big' ? 'tree_big' : 'tree_med') + (hv > 0.5 ? 1 : 0);
      var s = S(self.add.image(tr.x * TILE + 16, (tr.y + 1) * TILE + 2, key).setOrigin(0.5, 1)).setDepth((tr.y + 1) * TILE);
      s.ph = Math.random() * 6; self.swayers.push(s);
      if (forest) s.setTint(0xd4e2e6);
    });
    M.houses.forEach(function (h, i) {
      var d = M.HOUSE[h.style], key = h.style === 'hut' ? 'house_hut' + (i % 2) : 'house_' + h.style, by = (h.y + d.h) * TILE;
      S(self.add.image((h.x + d.w / 2) * TILE, by + 2, key).setOrigin(0.5, 1)).setDepth(by);
    });
    M.fences.forEach(function (fe) {
      for (var i = 0; i < fe.len; i++) {
        var fx = fe.dir === 'h' ? fe.x + i : fe.x, fy = fe.dir === 'v' ? fe.y + i : fe.y;
        S(self.add.image(fx * TILE + 16, (fy + 1) * TILE, 'fence').setOrigin(0.5, 1)).setDepth((fy + 1) * TILE);
      }
    });
    (R.props || []).forEach(function (p) { S(self.add.image(p.x * TILE + 16, (p.y + 1) * TILE, p.kind).setOrigin(0.5, 1)).setDepth((p.y + 1) * TILE); });

    R.objects.forEach(function (o) { self.makeObject(o); });
    this.spawnEnemies();
    this.refreshStones(); this.refreshCrystal();

    /* Jogador: contêiner com corpo + equipamentos. */
    var sp = this.spawn || (St.pos && St.region === R.id ? { px: St.pos.x, py: St.pos.y } : R.start);
    var ppx = sp.px !== undefined ? sp.px : sp.x * TILE + 16, ppy = sp.py !== undefined ? sp.py : sp.y * TILE + 28;
    this.shadow = this.add.image(ppx, ppy, 'shadow').setScale(PX).setDepth(1);
    this.cape = this.add.image(0, 0, 'g_cape').setOrigin(0.5, 1);
    this.body = this.add.sprite(0, 0, 'ch_hero', 0).setOrigin(0.5, 1).setScale(CS / PX);
    this.boots = this.add.image(0, 0, 'g_boots').setOrigin(0.5, 1);
    this.hat = this.add.image(0, 0, 'g_hat').setOrigin(0.5, 1);
    this.pickSpr = this.add.image(0, 0, 'g_pick').setOrigin(0.5, 1);
    this.avatar = this.add.container(ppx, ppy, [this.cape, this.body, this.boots, this.hat, this.pickSpr]).setScale(PX);
    this.player = this.avatar; this.dir = 'down'; this.stepT = 0;
    this.arrow = this.add.text(0, 0, '➤', { fontFamily: 'sans-serif', fontSize: '26px', color: '#ffd45e', stroke: OUT, strokeThickness: 5 }).setOrigin(0.5).setDepth(9450).setVisible(false);
    this.setGear();

    /* Atmosfera: tom por região, vinheta e vaga-lumes/pólen. */
    this.tint = this.add.rectangle(0, 0, 10, 10, forest ? 0xdfe8f4 : 0xfff3dc).setScrollFactor(0).setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(9000);
    this.vig = this.add.image(0, 0, 'vignette').setScrollFactor(0).setDepth(9001);
    for (var i = 0; i < (forest ? 30 : 18); i++) {
      var fl2 = this.add.image(0, 0, 'fly').setScale(PX).setBlendMode(Phaser.BlendModes.ADD).setDepth(8000);
      fl2.ax = 40 + Math.random() * (M.W * TILE - 80); fl2.ay = 60 + Math.random() * (M.H * TILE - 120); fl2.ph = Math.random() * 10; fl2.sp = 0.4 + Math.random() * 0.7;
      this.flies.push(fl2);
    }

    var cam = this.cameras.main;
    cam.setBounds(0, 0, M.W * TILE, M.H * TILE); cam.startFollow(this.player, true, 0.14, 0.14); cam.setBackgroundColor('#2b1f2e');
    this.applyZoom();
    this.scale.on('resize', this.applyZoom, this);
    this.events.once('shutdown', function () { self.scale.off('resize', self.applyZoom, self); });
    Minimap.init(G, M, R);

    cam.fadeIn(350, 43, 31, 46);
    document.getElementById('act').hidden = true;
    G.refreshHud();
    if (!St.seen['region_' + R.id]) { St.seen['region_' + R.id] = true; UI.toast('📍 ' + pick(R.name)); }
    G.saveNow(); this.lastSave = 0;
    if (!G.titled) { try { if (sessionStorage.getItem('cq.resume')) { sessionStorage.removeItem('cq.resume'); G.titled = true; } } catch (e) {} }
    if (!G.titled) {
      G.titled = true;
      setTimeout(function () { UI.title(function (isNew) { if (isNew) { St.seen.intro = true; UI.dialog('', C.DIALOG.intro, null); } }); }, 300);
    }
  };

  /* Zoom em múltiplos de pixel. */
  WorldScene.prototype.applyZoom = function () {
    var w = this.scale.width, h = this.scale.height, cam = this.cameras.main;
    var raw = Math.min(w / (9.5 * TILE), h / (7 * TILE)) * PX;
    var z = Math.max(2, Math.round(raw)) / PX;
    cam.setZoom(z);
    var vw = w / z + 8, vh = h / z + 8;
    this.tint.setPosition(w / 2, h / 2).setSize(vw, vh);
    this.vig.setPosition(w / 2, h / 2).setDisplaySize(vw, vh);
  };

  WorldScene.prototype.setGear = function () {
    var g = G.state.gear;
    /* O visual novo é ilustrado: as peças pixeladas antigas não encaixam, então ficam ocultas (os bônus continuam valendo). */
    this.cape.setVisible(false); this.boots.setVisible(false); this.hat.setVisible(false); this.pickSpr.setVisible(false);
  };

  WorldScene.prototype.makeObject = function (o) {
    var cx = o.x * TILE + 16, by = (o.y + 1) * TILE, d = by, spr = null, it = { o: o }, self = this;
    function shadow(w) { self.add.image(cx, by - 3, 'shadow').setScale(PX * (w || 1), PX).setDepth(d - 1); }
    if (o.type === 'sign') { shadow(); spr = this.add.image(cx, by, 'signcross'); }
    else if (o.type === 'npc') {
      shadow();
      spr = this.add.sprite(cx, by, CH[o.id] ? 'ch_' + o.id : 'ch_hero', 0).setOrigin(0.5, 1).setScale(CS); it.big = true;
      it.lbl = this.add.text(cx, by - spr.displayHeight - 10, o.name, { fontFamily: 'monospace', fontSize: '13px', fontStyle: 'bold', color: '#fff3c4', stroke: OUT, strokeThickness: 4 }).setOrigin(0.5).setDepth(d + 1);
      this.tweens.add({ targets: spr, scaleY: CS * 1.02, yoyo: true, repeat: -1, duration: 1100 + Math.random() * 300, ease: 'Sine.easeInOut' });
      this.npcs.push(it);
    }
    else if (o.type === 'stone') {
      shadow(1.2);
      spr = this.add.image(cx, by, 'stele_locked');
      it.glow = this.add.image(cx, by - 22, 'glow').setScale(0.9).setBlendMode(Phaser.BlendModes.ADD).setDepth(d + 1).setVisible(false).setAlpha(0.25);
      this.tweens.add({ targets: it.glow, alpha: { from: 0.12, to: 0.32 }, yoyo: true, repeat: -1, duration: 1400, ease: 'Sine.easeInOut' });
      /* Marcador de status acima da pedra: cadeado / ! / check. */
      it.mark = this.add.image(cx, by - 74, 'mk_locked').setScale(PX * 0.5).setDepth(9400);
      it.markY = by - 74;
      this.tweens.add({ targets: it.mark, y: by - 79, yoyo: true, repeat: -1, duration: 700 + Math.random() * 200, ease: 'Sine.easeInOut' });
    }
    else if (o.type === 'crystal') {
      shadow(1.6);
      spr = this.add.image(cx, by - 4, 'crystal');
      it.glow = this.add.image(cx, by - 40, 'glow').setScale(2.6).setBlendMode(Phaser.BlendModes.ADD).setDepth(d + 1).setTint(0xd98cff);
      this.crystalIt = it;
      this.tweens.add({ targets: spr, y: spr.y - 4, yoyo: true, repeat: -1, duration: 1500, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: it.glow, alpha: { from: 0.18, to: 0.45 }, yoyo: true, repeat: -1, duration: 1200, ease: 'Sine.easeInOut' });
    }
    else if (o.type === 'shop') {
      shadow(1.3); spr = this.add.image(cx, by, 'cart');
      var bot = this.add.sprite(cx + 46, by, 'ch_bit', 0).setOrigin(0.5, 1).setScale(0.3).setDepth(d);
      this.add.image(cx + 46, by - 3, 'shadow').setScale(PX * 1.1, PX).setDepth(d - 1);
      this.tweens.add({ targets: bot, y: by - 4, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.easeInOut' });
      var bf = [0, 0, 1, 0, 0, 2];
      this.time.addEvent({ delay: 700, loop: true, callback: function () { bf.push(bf.shift()); bot.setFrame(bf[0]); } });
    }
    else if (o.type === 'bench') { shadow(1.4); spr = this.add.image(cx, by, 'crates'); it.forge = true; }
    else if (o.type === 'bridge') {
      if (this.built) return;
      spr = this.add.image(cx, by, 'signcross').setTint(0xffd36b);
      this.add.text(cx, by - 56, '🌉', { fontSize: '20px' }).setOrigin(0.5).setDepth(d + 1);
    }
    else if (o.type === 'node') {
      shadow();
      spr = o.kind === 'tree' ? this.add.image(cx, by, 'tree_med' + (hash(o.x, o.y, 4) > 0.5 ? 1 : 0)) : this.add.image(cx, by, 'rock_node');
      it.respawnAt = 0;
      it.tw = this.add.image(cx + 8, by - (o.kind === 'tree' ? 56 : 30), 'twinkle').setScale(1.4).setDepth(d + 1).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: it.tw, alpha: { from: 0.2, to: 1 }, scale: { from: 0.9, to: 1.6 }, angle: 45, yoyo: true, repeat: -1, duration: 800 + Math.random() * 500 });
    }
    if (!spr) return;
    (it.big ? spr : S(spr)).setOrigin(0.5, 1).setDepth(d); it.spr = spr; this.its.push(it);
  };

  function setNodeTex(it, alive) {
    var o = it.o;
    if (o.kind === 'tree') it.spr.setTexture(alive ? 'tree_med' + (hash(o.x, o.y, 4) > 0.5 ? 1 : 0) : 'stump0');
    else it.spr.setTexture(alive ? 'rock_node' : 'pebbles');
    S(it.spr);
    it.spr.setOrigin(0.5, 1);
  }

  WorldScene.prototype.refreshStones = function () {
    var St = G.state, R = this.R;
    this.its.forEach(function (it) {
      if (it.o.type !== 'stone') return;
      var i = R.order.indexOf(it.o.id), done = !!St.done[it.o.id], open = i === 0 || !!St.done[R.order[i - 1]];
      var st = done ? 'done' : open ? 'ready' : 'locked';
      S(it.spr.setTexture('stele_' + st));
      it.glow.setVisible(st === 'ready').setTint(0x6fe4ff);
      it.mark.setTexture('mk_' + st).setAlpha(st === 'locked' ? 0.75 : 1);
    });
  };
  WorldScene.prototype.refreshCrystal = function () {
    if (!this.crystalIt) return;
    var R = this.R, n = R.order.filter(function (id) { return G.state.done[id]; }).length, p = n / R.order.length;
    this.crystalIt.glow.setScale(1.6 + p * 2.2);
  };

  /* ---------- Movimento e colisão ---------- */
  WorldScene.prototype.blocked = function (x, y) {
    var M = this.map, pts = [[x - 6, y - 4], [x + 6, y - 4], [x - 6, y], [x + 6, y]];
    for (var i = 0; i < pts.length; i++) {
      var tx = Math.floor(pts[i][0] / TILE), ty = Math.floor(pts[i][1] / TILE);
      if (tx < 0 || ty < 0 || tx >= M.W || ty >= M.H || M.solid[ty][tx]) return true;
    }
    return false;
  };

  WorldScene.prototype.puff = function (x, y) {
    var p = this.add.image(x + (Math.random() * 8 - 4), y - 2, 'puff').setScale(PX * 0.9).setAlpha(0.7).setDepth(y - 1);
    this.tweens.add({ targets: p, alpha: 0, scale: PX * 1.7, y: y - 8, duration: 360, onComplete: function () { p.destroy(); } });
  };

  WorldScene.prototype.update = function (time, dt) {
    if (!this.player) return;
    var St = G.state, p = this.player, v = UI.isOpen() ? { x: 0, y: 0 } : root.Controls.vec();
    var len = Math.hypot(v.x, v.y), moving = len > 0.08;
    if (len > 1) { v.x /= len; v.y /= len; }
    if (moving) {
      var sp = 108 * State.bonus(St).speed * dt / 1000, nx = p.x + v.x * sp, ny = p.y + v.y * sp;
      if (!this.blocked(nx, p.y)) p.x = nx;
      if (!this.blocked(p.x, ny)) p.y = ny;
      this.dir = Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'right' : 'left') : (v.y > 0 ? 'down' : 'up');
      this.stepT += dt * (St.gear.boots ? 0.016 : 0.013);
      if (time - this.dustAt > (St.gear.boots ? 110 : 170)) { this.dustAt = time; this.puff(p.x, p.y); }
    } else this.stepT = 0;
    var side = this.dir === 'left' || this.dir === 'right', an = HERO[side ? 'side' : this.dir];
    if (moving) {
      var st = an.walk[Math.floor(this.stepT * 0.62) % 4];
      this.body.setFrame(st[0]); this.body.setFlipX(side ? this.dir === 'left' : !!st[1]);
    }
    else { this.body.setFrame(an.idle); this.body.setFlipX(this.dir === 'right'); }
    var hop = moving ? Math.abs(Math.sin(this.stepT * 0.62 * Math.PI / 2)) * 0.6 : 0, lift = -hop;
    this.body.y = lift; this.hat.y = lift; this.cape.y = lift * 0.6; this.boots.y = lift * 0.4; this.pickSpr.y = lift;
    if (this.dir === 'up') this.avatar.bringToTop(this.cape); else this.avatar.sendToBack(this.cape);
    p.setDepth(p.y);
    this.updateEnemies(time, dt);
    /* Bússola: seta girando ao redor do jogador apontando a próxima pedra disponível. */
    if (St.buff.compassUntil > Date.now()) {
      var tgt = null, best = 1e9, self2 = this;
      this.its.forEach(function (it2) {
        if (it2.o.type !== 'stone' || St.done[it2.o.id]) return;
        var i2 = self2.R.order.indexOf(it2.o.id); if (i2 > 0 && !St.done[self2.R.order[i2 - 1]]) return;
        var dd = Math.hypot(it2.spr.x - p.x, it2.spr.y - p.y); if (dd < best) { best = dd; tgt = it2.spr; }
      });
      if (tgt && best > 60) { var ang = Math.atan2(tgt.y - 20 - p.y, tgt.x - p.x); this.arrow.setVisible(true).setPosition(p.x + Math.cos(ang) * 46, p.y - 40 + Math.sin(ang) * 46).setRotation(ang); }
      else this.arrow.setVisible(false);
    } else this.arrow.setVisible(false);
    this.shadow.setPosition(p.x, p.y - 2).setScale(PX * (1 - hop * 0.15));

    var now = Date.now(), self = this;
    this.its.forEach(function (it) {
      var o = it.o;
      if (o.type === 'node') {
        it.tw.setVisible(!it.respawnAt);
        if (it.respawnAt && now >= it.respawnAt) { it.respawnAt = 0; setNodeTex(it, true); }
      }
      if (o.type === 'npc') {
        var dx = p.x - (o.x * TILE + 16), dy = p.y - (o.y * TILE + 28), near = Math.hypot(dx, dy) < 170;
        if (o.id === 'lia') { var sd = near && Math.abs(dx) > Math.abs(dy); it.spr.setFrame(sd ? 1 : 0); it.spr.setFlipX(sd && dx < 0); }
        else it.spr.setFlipX(near ? dx < 0 : false);
      }
      if (it.forge && time - self.sparkAt > 2600) { self.sparkAt = time; self.spark(o.x * TILE + 12, (o.y + 1) * TILE - 24); }
    });

    var cam = this.cameras.main, vx = cam.scrollX - 80, vy = cam.scrollY - 80, vw = cam.width / cam.zoom + 160, vh = cam.height / cam.zoom + 160;
    this.swayers.forEach(function (s) {
      if (s.x < vx || s.x > vx + vw || s.y < vy || s.y > vy + vh + 100) return;
      s.setAngle(Math.sin(time / 1100 + s.ph) * 1.1);
    });
    var fr = Math.floor(time / 380) % 4;
    this.flowers.forEach(function (f) { if (f.x > vx && f.x < vx + vw && f.y > vy && f.y < vy + vh + 40) f.setTexture('flower' + ((fr + Math.floor(f.fp)) % 4)); });
    var t2 = time / 1000;
    this.flies.forEach(function (f) {
      f.x = f.ax + Math.sin(t2 * f.sp + f.ph) * 26; f.y = f.ay + Math.cos(t2 * f.sp * 1.3 + f.ph) * 18;
      f.setAlpha(0.35 + 0.5 * Math.abs(Math.sin(t2 * 1.7 + f.ph)));
    });

    Minimap.update(p, time);
    this.checkExits();
    this.updateAct(false);
    if (time - this.lastSave > 5000) { this.lastSave = time; G.saveNow(); }
  };

  WorldScene.prototype.spark = function (x, y) {
    for (var i = 0; i < 5; i++) {
      var s = this.add.image(x, y, 'twinkle').setScale(1.1).setBlendMode(Phaser.BlendModes.ADD).setDepth(y + 40);
      this.tweens.add({ targets: s, x: x + (Math.random() * 28 - 14), y: y - 8 - Math.random() * 16, alpha: 0, duration: 520, onComplete: function () { s.destroy(); } });
    }
  };

  WorldScene.prototype.popup = function (x, y, str) {
    var tx = this.add.text(x, y - 40, str, { fontFamily: 'monospace', fontSize: '17px', fontStyle: 'bold', color: '#fff3c4', stroke: OUT, strokeThickness: 5 }).setOrigin(0.5).setDepth(9500);
    this.tweens.add({ targets: tx, y: y - 78, alpha: 0, duration: 1000, ease: 'Cubic.easeOut', onComplete: function () { tx.destroy(); } });
  };

  WorldScene.prototype.checkExits = function () {
    if (this.leaving) return;
    var p = this.player, M = this.map, tx = Math.floor(p.x / TILE), ty = Math.floor((p.y - 4) / TILE), self = this;
    (this.R.exits || []).forEach(function (e) {
      if (self.leaving || ty < e.y1 || ty > e.y2) return;
      var hit = e.side === 'E' ? tx >= M.W - 1 : tx <= 0;
      if (!hit) return;
      if (!e.to) { UI.toast(t('soon')); p.x += e.side === 'E' ? -TILE * 2 : TILE * 2; return; }
      self.leaving = true; G.state.pos = null; G.saveNow();
      self.cameras.main.fadeOut(250, 43, 31, 46);
      self.cameras.main.once('camerafadeoutcomplete', function () { self.scene.restart({ region: e.to, spawn: e.spawn }); });
    });
  };

  /* ---------- Interação ---------- */
  var ACT = { npc: ['💬', 'talk'], sign: ['📜', 'read'], stone: ['🔮', 'solve'], shop: ['🛒', 'shop'], bench: ['🔨', 'craft'], bridge: ['🌉', 'bridge'], crystal: ['💎', 'read'] };

  WorldScene.prototype.findNearest = function () {
    var p = this.player, best = null, bd = 52;
    this.its.forEach(function (it) {
      if (!ACT[it.o.type] && it.o.type !== 'node') return;
      var d = Math.hypot(p.x - (it.o.x * TILE + 16), (p.y - 12) - (it.o.y * TILE + 16));
      if (d < bd) { bd = d; best = it; }
    });
    return best;
  };

  WorldScene.prototype.updateAct = function (force) {
    var it = this.findNearest(), btn = document.getElementById('act'), key = it ? it.o.type + (it.o.kind || '') : '';
    this.nearest = it;
    if (!force && key === this.actKey) return;
    this.actKey = key;
    if (!it) { btn.hidden = true; return; }
    var a = it.o.type === 'node' ? [it.o.kind === 'tree' ? '🪓' : '⛏️', 'gather'] : ACT[it.o.type];
    btn.hidden = false; btn.innerHTML = '<span>' + a[0] + '</span>' + t(a[1]);
  };

  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  root.buzz = buzz;

  WorldScene.prototype.interactNearest = function () { if (this.nearest) { buzz(12); this.interact(this.nearest); } };

  function both(key, vars) {
    var o = {};
    ['pt', 'en'].forEach(function (l) { var s = I18n.STR[l][key]; Object.keys(vars || {}).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); }); o[l] = s; });
    return o;
  }

  WorldScene.prototype.interact = function (it) {
    var o = it.o, St = G.state, self = this;
    if (o.type === 'sign') UI.dialog('📜', [o.text]);
    else if (o.type === 'npc') this.talk(o);
    else if (o.type === 'stone') this.openStone(it);
    else if (o.type === 'crystal') {
      var R = this.R, n = R.order.filter(function (id) { return St.done[id]; }).length, pg = both('crystalMsg', { n: n, m: R.order.length }); pg.who = 'narr';
      UI.dialog('', [pg], null, 'narr');
    }
    else if (o.type === 'shop') { if (!St.seen.bit_hello) { St.seen.bit_hello = true; UI.dialog('Bit', C.DIALOG.bit_hello, function () { UI.market('shop'); }, 'bit'); } else UI.market('shop'); }
    else if (o.type === 'bench') UI.market('craft');
    else if (o.type === 'bridge') UI.bridge(this.R.gate, function () {
      St.bridge[self.R.id] = true; G.saveNow(); UI.toast('🌉 ' + t('built')); buzz([30, 40, 60]);
      self.scene.restart({ region: self.R.id, spawn: { px: self.player.x, py: self.player.y } });
    });
    else if (o.type === 'node') {
      if (it.respawnAt) { UI.toast(t('resting')); return; }
      var bn = State.bonus(St), id = o.kind === 'tree' ? 'wood' : 'stone', n2 = 2 + (id === 'wood' ? bn.wood : bn.stone);
      if (St.buff.clover > 0) { St.buff.clover--; n2 *= 2; }
      State.give(St, id, n2); it.respawnAt = Date.now() + bn.regrow * 1000;
      setNodeTex(it, false);
      this.popup(o.x * TILE + 16, (o.y + 1) * TILE, '+' + n2 + ' ' + C.ITEMS[id].icon);
      this.tweens.add({ targets: it.spr, scaleX: it.spr.scaleX * 1.12, scaleY: it.spr.scaleY * 0.9, yoyo: true, duration: 90 });
      G.refreshHud(); G.saveNow();
    }
  };


  /* ---------- Inimigos no mapa ---------- */
  var EN_W = { bug: 44, glitch: 50, loop: 56, nullptr: 50 };
  WorldScene.prototype.spawnEnemies = function () {
    var self = this, M = this.map, R = this.R, st = R.start, used = {};
    this.foes = [];
    var cells = [];
    for (var y = 1; y < M.H - 1; y++) for (var x = 1; x < M.W - 1; x++) {
      if (M.solid[y][x] || M.g[y][x] !== 'g') continue;
      if (Math.hypot(x - st.x, y - st.y) < 9) continue;
      var nearObj = R.objects.some(function (o) { return Math.hypot(o.x - x, o.y - y) < 3; });
      if (!nearObj) cells.push([x, y]);
    }
    (R.enemies || []).forEach(function (spec) {
      for (var i = 0; i < spec.n && cells.length; i++) {
        var k = Math.floor(Math.random() * cells.length), c = cells.splice(k, 1)[0];
        var px = c[0] * TILE + 16, py = c[1] * TILE + 28;
        var sh = self.add.image(px, py - 2, 'shadow').setScale(PX * 1.2, PX).setDepth(1);
        var sp = self.add.image(px, py, 'en_' + spec.kind + '0').setOrigin(0.5, 1); sp.setScale((EN_W[spec.kind] || 48) / sp.frame.width);
        self.foes.push({ kind: spec.kind, spr: sp, sh: sh, home: { x: px, y: py }, tgt: null, ph: Math.random() * 6, alive: true, stunUntil: 0, respawnAt: 0 });
      }
    });
    this.battleCd = Date.now() + 2500; this.regenAt = 0;
  };
  WorldScene.prototype.updateEnemies = function (time, dt) {
    var self = this, p = this.player, St = G.state, now = Date.now(), open = UI.isOpen();
    /* regeneração lenta fora de batalha */
    if (!open && time > this.regenAt) { this.regenAt = time + 3000; var mx = State.stats(St).maxHp; if (State.hp(St) < mx) { St.hp++; G.refreshHud(); } }
    (this.foes || []).forEach(function (f) {
      if (!f.alive) { if (now >= f.respawnAt) { f.alive = true; f.spr.setPosition(f.home.x, f.home.y).setVisible(true).setAlpha(0); f.sh.setVisible(true); self.tweens.add({ targets: f.spr, alpha: 1, duration: 600 }); } else return; }
      var E = C.ENEMIES[f.kind], sp = f.spr, dx = p.x - sp.x, dy = p.y - sp.y, d = Math.hypot(dx, dy);
      var near = d < 150; sp.setTexture('en_' + f.kind + (near && Math.floor(time / 300 + f.ph) % 2 ? 1 : 0)); sp.setScale((EN_W[f.kind] || 48) / sp.frame.width);
      sp.y += 0; sp.setOrigin(0.5, 1);
      if (!open && now > f.stunUntil) {
        var vx = 0, vy = 0, spd = E.speed;
        if (d < 150) { vx = dx / d; vy = dy / d; spd *= 1.25; }
        else {
          if (!f.tgt || Math.hypot(f.tgt.x - sp.x, f.tgt.y - sp.y) < 6 || Math.random() < 0.004) f.tgt = { x: f.home.x + (Math.random() - 0.5) * 160, y: f.home.y + (Math.random() - 0.5) * 120 };
          var tx = f.tgt.x - sp.x, ty = f.tgt.y - sp.y, td = Math.hypot(tx, ty) || 1; vx = tx / td; vy = ty / td; spd *= 0.5;
        }
        var nx = sp.x + vx * spd * dt / 1000, ny = sp.y + vy * spd * dt / 1000;
        if (!self.blocked(nx, sp.y)) sp.x = nx; else f.tgt = null;
        if (!self.blocked(sp.x, ny)) sp.y = ny; else f.tgt = null;
        sp.setFlipX(vx > 0);
        if (d < 26 && now > self.battleCd) self.startBattle(f);
      }
      sp.setDepth(sp.y); f.sh.setPosition(sp.x, sp.y - 2);
    });
  };
  WorldScene.prototype.startBattle = function (f) {
    var self = this, St = G.state; this.battleCd = Date.now() + 99999;
    this.cameras.main.shake(180, 0.006); if (root.buzz) root.buzz([30, 30, 60]);
    Battle.start(f.kind, this.R, function (res) {
      self.battleCd = Date.now() + 2000;
      if (res === 'win') { f.alive = false; f.respawnAt = Date.now() + 90000; f.spr.setVisible(false); f.sh.setVisible(false); }
      else if (res === 'flee') {
        f.stunUntil = Date.now() + 4000;
        var a = Math.atan2(self.player.y - f.spr.y, self.player.x - f.spr.x);
        var nx = self.player.x + Math.cos(a) * 40, ny = self.player.y + Math.sin(a) * 40;
        if (!self.blocked(nx, ny)) self.player.setPosition(nx, ny);
      } else if (res === 'lose') {
        var s0 = self.R.start; St.pos = null; G.saveNow();
        UI.toast('💫 ' + t('rescued'));
        self.scene.restart({ region: self.R.id, spawn: { px: s0.x * TILE + 16, py: s0.y * TILE + 28 } });
      }
      G.refreshHud();
    });
  };
  WorldScene.prototype.talk = function (o) {
    var St = G.state, R = this.R, intro = o.id + '_intro', mx = State.stats(St).maxHp;
    if (State.hp(St) < mx) { St.hp = mx; UI.toast('❤️ ' + t('healed', { n: o.name })); G.refreshHud(); }
    if (!St.seen[intro]) { St.seen[intro] = true; UI.dialog(o.name, C.DIALOG[intro], null, o.id); return; }
    var next = R.order.filter(function (id) { return !St.done[id]; })[0];
    var tipKey = o.id + (next ? 'Tip' : 'All'), pg = both(tipKey, { n: R.order.indexOf(next) + 1 }); pg.who = o.id;
    UI.dialog(o.name, [pg], null, o.id);
  };

  WorldScene.prototype.openStone = function (it) {
    var St = G.state, R = this.R, id = it.o.id, i = R.order.indexOf(id), self = this, ch = C.CH[id];
    if (i > 0 && !St.done[R.order[i - 1]]) { UI.toast(t('stoneLocked')); return; }
    var after = function (first) {
      self.refreshStones(); self.refreshCrystal(); buzz([20, 40, 20, 40, 80]);
      if (!first) return;
      var seq = [C.AFTER[id]].filter(Boolean);
      if (id === 'vila.l5') seq = seq.concat(C.DIALOG.end_vila_logic);
      if (id === 'floresta.c4') seq = seq.concat(C.DIALOG.end_forest);
      if (seq.length) setTimeout(function () { UI.dialog('', seq, null); }, 150);
    };
    var go = function () { (ch.kind === 'quiz' ? UI.quiz : UI.challenge)(id, after); };
    if (St.done[id]) { UI.toast(t('stoneDone')); go(); return; }
    if (!St.seen[id]) { St.seen[id] = true; UI.dialog(pick(ch.title), ch.lesson, go, R.id === 'vila' ? 'ada' : 'lia'); return; }
    go();
  };

  root.Scenes = { Boot: BootScene, World: WorldScene };
})(window);
