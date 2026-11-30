/* Mundo 2D (Phaser): pixel art (Kenney, CC0) + tiles de água/ponte/runas feitos em código no mesmo estilo.
   Arte desenhada em 16px e exibida a 2x (1 tile = 32px no mundo). */
(function (root) {
  var TILE = 32, PX = 2, C = Content, t = I18n.t, pick = I18n.pick;
  var OUT = '#3f2631', DIRT_D = '#bd6c4a';
  var HAIR_NPC = { ada: 99, lia: 100, bit: 86 };

  /* ---------- Estado global do jogo e HUD ---------- */
  var G = root.G = {
    state: State.load(localStorage),
    world: null,
    saveNow: function () {
      if (G.world && G.world.player) G.state.pos = { x: Math.round(G.world.player.x), y: Math.round(G.world.player.y) };
      State.save(localStorage, G.state);
    },
    refreshHud: function () {
      var s = G.state, lp = State.levelProgress(s.xp);
      document.getElementById('hudLevel').textContent = '⭐ ' + t('level') + ' ' + lp.lv + ' · ' + pick(C.TITLES[lp.lv - 1]);
      document.getElementById('hudCoins').textContent = '🪙 ' + (s.inv.coins || 0) + '  🪵 ' + (s.inv.wood || 0) + '  🪨 ' + (s.inv.stone || 0) + '  💎 ' + (s.inv.crystal || 0);
      document.getElementById('hudRegion').textContent = pick(C.REGIONS[s.region].name);
      document.getElementById('xpfill').style.width = lp.pct + '%';
      if (G.world && G.world.sys && G.world.sys.isActive()) G.world.updateAct(true);
    },
    refreshPlayer: function () { if (G.world && G.world.avatar) G.world.setGear(); },
    resetAll: function () { State.wipe(localStorage); G.state = State.newState(); location.reload(); },
    act: function () { if (G.world && !UI.isOpen()) G.world.interactNearest(); }
  };

  /* ---------- Utilidades de textura ---------- */
  function srcOf(sc, key) { return sc.textures.get(key).getSourceImage(); }
  function drawFrame(c, sc, key, idx, dx, dy) {
    var cols = 12, fx = (idx % cols) * 16, fy = Math.floor(idx / cols) * 16;
    c.drawImage(srcOf(sc, key), fx, fy, 16, 16, dx, dy, 16, 16);
  }
  function cvs(sc, key, w, h, fn) {
    if (sc.textures.exists(key)) return key;
    var tex = sc.textures.createCanvas(key, w, h), c = tex.getContext();
    c.imageSmoothingEnabled = false; fn(c); tex.refresh();
    return key;
  }
  function px(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(x, y, w || 1, h || 1); }
  function hash(x, y, s) { var h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(s || 1, 83492791)) >>> 0; return (h % 10000) / 10000; }

  /* Trilha: terra com borda de grama nos lados sem vizinho de trilha. mask: N=1 E=2 S=4 W=8. */
  function pathTex(sc, mask) {
    return cvs(sc, 'path' + mask, 16, 16, function (c) {
      var img = srcOf(sc, 'town');
      drawFrame(c, sc, 'town', 25, 0, 0);
      function grass(x, y, w, h) { c.drawImage(img, x, y, w, h, x, y, w, h); }
      if (!(mask & 1)) { grass(0, 0, 16, 3); px(c, DIRT_D, 0, 3, 16, 1); }
      if (!(mask & 4)) { grass(0, 13, 16, 3); px(c, DIRT_D, 0, 12, 16, 1); }
      if (!(mask & 8)) { grass(0, 0, 3, 16); px(c, DIRT_D, 3, 0, 1, 16); }
      if (!(mask & 2)) { grass(13, 0, 3, 16); px(c, DIRT_D, 12, 0, 1, 16); }
    });
  }

  /* Água: 3 quadros de ondas, borda com espuma onde encosta na terra. mask: terra em N=1 E=2 S=4 W=8. */
  var WAVES = [[2, 4, 4], [9, 9, 5], [4, 13, 3], [11, 2, 3]];
  function waterTex(sc, mask, f) {
    return cvs(sc, 'water' + mask + '_' + f, 16, 16, function (c) {
      px(c, '#3b8fd4', 0, 0, 16, 16);
      px(c, '#2f7bc0', 0, 6, 16, 1); px(c, '#2f7bc0', 0, 14, 16, 1);
      WAVES.forEach(function (w) { px(c, '#8fd4f5', (w[0] + f * 3) % (16 - w[2]), w[1], w[2], 1); });
      if (mask & 1) { px(c, OUT, 0, 0, 16, 1); px(c, '#d9f2ff', 0, 1, 16, 2); }
      if (mask & 4) { px(c, OUT, 0, 15, 16, 1); px(c, '#d9f2ff', 0, 13, 16, 2); }
      if (mask & 8) { px(c, OUT, 0, 0, 1, 16); px(c, '#d9f2ff', 1, 0, 2, 16); }
      if (mask & 2) { px(c, OUT, 15, 0, 1, 16); px(c, '#d9f2ff', 13, 0, 2, 16); }
    });
  }

  function bridgeTex(sc, kind) {
    return cvs(sc, 'bridge_' + kind, 16, 16, function (c) {
      px(c, '#bd6c4a', 0, 0, 16, 16);
      px(c, '#eaa56c', 0, 0, 7, 16); px(c, '#eaa56c', 8, 0, 7, 16);
      px(c, OUT, 7, 0, 1, 16); px(c, OUT, 15, 0, 1, 16);
      px(c, '#d98a55', 2, 4, 3, 1); px(c, '#d98a55', 10, 9, 3, 1);
      if (kind === 'top') { px(c, OUT, 0, 0, 16, 1); px(c, '#763b36', 0, 1, 16, 2); px(c, OUT, 0, 3, 16, 1); }
      if (kind === 'bot') { px(c, OUT, 0, 15, 16, 1); px(c, '#763b36', 0, 13, 16, 2); px(c, OUT, 0, 12, 16, 1); }
    });
  }

  function blob(c, cx, cy, rx, ry, fill, hi) {
    for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) {
      var d = ((x + 0.5 - cx) * (x + 0.5 - cx)) / (rx * rx) + ((y + 0.5 - cy) * (y + 0.5 - cy)) / (ry * ry);
      if (d < 1) px(c, fill, x, y); else if (d < 1.45) px(c, OUT, x, y);
    }
    if (hi) { px(c, hi, cx - 3, cy - 3, 3, 1); px(c, hi, cx - 4, cy - 2, 1, 1); }
  }

  var RUNE = ['..#..', '.###.', '#.#.#', '..#..', '#.#.#', '.###.', '..#..'];

  function makeTextures(sc) {
    cvs(sc, 'tree_pine', 16, 32, function (c) { drawFrame(c, sc, 'town', 4, 0, 0); drawFrame(c, sc, 'town', 16, 0, 16); });
    cvs(sc, 'house_blue', 48, 48, function (c) { [48, 49, 50, 60, 61, 62, 84, 85, 84].forEach(function (i, k) { drawFrame(c, sc, 'town', i, (k % 3) * 16, Math.floor(k / 3) * 16); }); });
    cvs(sc, 'house_red', 48, 48, function (c) { [52, 53, 54, 64, 65, 66, 88, 89, 88].forEach(function (i, k) { drawFrame(c, sc, 'town', i, (k % 3) * 16, Math.floor(k / 3) * 16); }); });

    cvs(sc, 'shop', 16, 32, function (c) {
      drawFrame(c, sc, 'dungeon', 75, 0, 4); drawFrame(c, sc, 'dungeon', 72, 0, 16);
      for (var i = 0; i < 4; i++) px(c, i % 2 ? '#f4f4f4' : '#d1473b', i * 4, 0, 4, 5);
      px(c, OUT, 0, 5, 16, 1); px(c, OUT, 0, 0, 16, 1);
      drawFrame(c, sc, 'dungeon', 116, 3, 12);
    });
    cvs(sc, 'forge', 16, 16, function (c) { drawFrame(c, sc, 'dungeon', 74, 0, 0); });

    ['locked', 'ready', 'done'].forEach(function (st) {
      cvs(sc, 'stele_' + st, 16, 16, function (c) {
        drawFrame(c, sc, 'dungeon', 65, 0, 0);
        var col = st === 'locked' ? '#6b7a99' : st === 'ready' ? '#7ff0ff' : '#8cf26b';
        RUNE.forEach(function (row, y) { for (var x = 0; x < 5; x++) if (row[x] === '#') px(c, col, 5 + x, 4 + y); });
      });
    });

    cvs(sc, 'rock', 16, 16, function (c) {
      blob(c, 8, 9.5, 6, 4.6, '#8b9bb4', '#c0cbdc');
      px(c, '#5a6988', 4, 11, 8, 1); px(c, '#79c6f0', 10, 8, 2, 1); px(c, '#79c6f0', 11, 7, 1, 1);
    });
    cvs(sc, 'rock_dead', 16, 16, function (c) { blob(c, 5, 12, 2, 1.4, '#8b9bb4'); blob(c, 10, 12.5, 2.2, 1.5, '#8b9bb4'); blob(c, 12.5, 11.5, 1.4, 1.1, '#8b9bb4'); });
    cvs(sc, 'stump', 16, 16, function (c) {
      blob(c, 8, 11, 5.2, 3.2, '#bd6c4a'); px(c, '#eaa56c', 5, 9, 6, 2); px(c, '#763b36', 7, 10, 2, 1);
    });

    cvs(sc, 'shadow', 16, 8, function (c) { c.fillStyle = 'rgba(40,20,40,.35)'; c.beginPath(); c.ellipse(8, 4, 6, 2.4, 0, 0, 7); c.fill(); });
    cvs(sc, 'glow', 64, 64, function (c) {
      var g = c.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
    cvs(sc, 'puff', 6, 6, function (c) { c.fillStyle = '#f3ead8'; c.beginPath(); c.arc(3, 3, 2.6, 0, 7); c.fill(); });
    cvs(sc, 'twinkle', 7, 7, function (c) { px(c, '#fff3a0', 3, 0, 1, 7); px(c, '#fff3a0', 0, 3, 7, 1); px(c, '#ffffff', 3, 3, 1, 1); });
    cvs(sc, 'fly', 5, 5, function (c) { px(c, '#fff9c4', 2, 2, 1, 1); c.fillStyle = 'rgba(255,240,120,.5)'; c.fillRect(1, 1, 3, 3); });
    cvs(sc, 'vignette', 256, 256, function (c) {
      var g = c.createRadialGradient(128, 128, 70, 128, 128, 190); g.addColorStop(0, 'rgba(10,6,24,0)'); g.addColorStop(1, 'rgba(10,6,24,.62)');
      c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    });

    /* Equipamentos: camadas 16x24 alinhadas ao corpo (corpo ocupa y 8..23). */
    cvs(sc, 'g_hat', 16, 24, function (c) {
      for (var r = 0; r < 7; r++) { var w = 2 + r, x0 = 8 - Math.floor(w / 2); px(c, OUT, x0 - 1, 1 + r, w + 2, 1); px(c, '#9b59b6', x0, 1 + r, w, 1); }
      px(c, OUT, 7, 0, 2, 1);
      px(c, OUT, 2, 8, 12, 2); px(c, '#9b59b6', 3, 8, 10, 1); px(c, '#f2c94c', 4, 7, 8, 1);
    });
    cvs(sc, 'g_cape', 16, 24, function (c) {
      px(c, OUT, 2, 15, 12, 9); px(c, '#d1473b', 3, 16, 10, 7); px(c, '#a8322a', 3, 21, 10, 2);
    });
    cvs(sc, 'g_boots', 16, 24, function (c) {
      px(c, '#763b36', 4, 22, 3, 2); px(c, '#763b36', 9, 22, 3, 2); px(c, '#eaa56c', 4, 22, 3, 1); px(c, '#eaa56c', 9, 22, 3, 1);
    });
  }

  /* ---------- Cenas ---------- */
  var BootScene = function () { Phaser.Scene.call(this, { key: 'Boot' }); };
  BootScene.prototype = Object.create(Phaser.Scene.prototype);
  BootScene.prototype.constructor = BootScene;
  BootScene.prototype.preload = function () {
    var w = this.scale.width, h = this.scale.height;
    var txt = this.add.text(w / 2, h / 2, 'Code Quest', { fontFamily: 'monospace', fontSize: '28px', color: '#fde68a', stroke: OUT, strokeThickness: 6 }).setOrigin(0.5);
    this.load.on('progress', function (p) { txt.setText('Code Quest ' + Math.round(p * 100) + '%'); });
    this.load.spritesheet('town', 'assets/town.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('dungeon', 'assets/dungeon.png', { frameWidth: 16, frameHeight: 16 });
  };
  BootScene.prototype.create = function () { makeTextures(this); this.scene.start('World', { region: G.state.region }); };

  var WorldScene = function () { Phaser.Scene.call(this, { key: 'World' }); };
  WorldScene.prototype = Object.create(Phaser.Scene.prototype);
  WorldScene.prototype.constructor = WorldScene;
  WorldScene.prototype.init = function (data) { this.regionId = data.region; this.spawn = data.spawn || null; };

  function S(img) { return img.setScale(PX); }

  WorldScene.prototype.create = function () {
    var self = this, St = G.state, R = C.REGIONS[this.regionId];
    this.R = R; St.region = R.id; G.world = this; this.leaving = false; this.its = []; this.nearest = null; this.actKey = '?';
    this.built = !!St.bridge[R.id];
    this.map = Maps.build(R, this.built);
    this.swayers = []; this.waters = []; this.flies = []; this.dustAt = 0; this.sparkAt = 0;
    var M = this.map, forest = R.theme === 'forest';

    /* Chão: tudo desenhado num único RenderTexture 1x (sem costuras), exibido a 2x. */
    var rt = this.add.renderTexture(0, 0, M.W * 16, M.H * 16).setOrigin(0).setScale(PX).setDepth(0);
    function isPath(x, y) { return x >= 0 && y >= 0 && x < M.W && y < M.H && (M.g[y][x] === 'p' || M.g[y][x] === 'b'); }
    function isWater(x, y) { return x < 0 || y < 0 || x >= M.W || y >= M.H || M.g[y][x] === 'w' || M.g[y][x] === 'b'; }
    for (var y = 0; y < M.H; y++) for (var x = 0; x < M.W; x++) {
      var ch = M.g[y][x], r = hash(x, y, R.seed);
      var gf = r < 0.64 ? 0 : r < 0.9 ? 1 : 2;
      if (ch === 'g') rt.drawFrame('town', gf, x * 16, y * 16);
      else if (ch === 'p') {
        rt.drawFrame('town', 0, x * 16, y * 16);
        var mask = (isPath(x, y - 1) ? 1 : 0) | (isPath(x + 1, y) ? 2 : 0) | (isPath(x, y + 1) ? 4 : 0) | (isPath(x - 1, y) ? 8 : 0);
        if (x === 0) mask |= 8;
        if (x === M.W - 1) mask |= 2;
        rt.draw(pathTex(this, mask), x * 16, y * 16);
      }
      else if (ch === 'b') {
        var br = R.bridge, kind = y === br.y1 ? 'top' : y === br.y2 ? 'bot' : 'mid';
        bridgeTex(this, kind);
        this.add.image(x * TILE, y * TILE, 'bridge_' + kind).setOrigin(0).setScale(PX).setDepth(1);
      }
    }
    for (y = 0; y < M.H; y++) for (x = 0; x < M.W; x++) if (M.g[y][x] === 'w') {
      var wm = (!isWater(x, y - 1) ? 1 : 0) | (!isWater(x + 1, y) ? 2 : 0) | (!isWater(x, y + 1) ? 4 : 0) | (!isWater(x - 1, y) ? 8 : 0);
      for (var f = 0; f < 3; f++) waterTex(this, wm, f);
      var ws = this.add.image(x * TILE, y * TILE, 'water' + wm + '_0').setOrigin(0).setScale(PX).setDepth(0.5);
      ws.wm = wm; this.waters.push(ws);
    }
    var wf = 0;
    if (this.waters.length) this.time.addEvent({ delay: 420, loop: true, callback: function () { wf = (wf + 1) % 3; self.waters.forEach(function (w) { w.setTexture('water' + w.wm + '_' + wf); }); } });

    /* Vegetação e decoração (ordenadas por y). */
    M.trees.forEach(function (tr) {
      var s = S(self.add.image(tr.x * TILE + 16, (tr.y + 1) * TILE, 'tree_pine').setOrigin(0.5, 1)).setDepth((tr.y + 1) * TILE);
      s.ph = Math.random() * 6; self.swayers.push(s);
      if (forest) s.setTint(0xc4d8c8);
    });
    M.decor.forEach(function (d) {
      var fr = d.k === 'bush' ? 5 : d.k === 'mush' ? 29 : 17;
      S(self.add.image(d.x * TILE + 16, (d.y + 1) * TILE, 'town', fr).setOrigin(0.5, 1)).setDepth((d.y + 1) * TILE - 1);
    });
    M.houses.forEach(function (h) {
      S(self.add.image(h.x * TILE, h.y * TILE, 'house_' + h.style).setOrigin(0, 0)).setDepth((h.y + 3) * TILE);
      self.add.image((h.x + 1) * TILE + 16, (h.y + 3) * TILE + 2, 'shadow').setScale(PX * 1.6, PX * 0.8).setDepth((h.y + 3) * TILE - 2).setAlpha(0.5);
    });
    M.fences.forEach(function (fe) {
      for (var i = 0; i < fe.len; i++) {
        var fx = fe.dir === 'h' ? fe.x + i : fe.x, fy = fe.dir === 'v' ? fe.y + i : fe.y;
        var fr = fe.dir === 'h' ? (i === 0 ? 80 : i === fe.len - 1 ? 82 : 81) : (i === 0 ? 47 : i === fe.len - 1 ? 71 : 59);
        S(self.add.image(fx * TILE + 16, (fy + 1) * TILE, 'town', fr).setOrigin(0.5, 1)).setDepth((fy + 1) * TILE);
      }
    });

    R.objects.forEach(function (o) { self.makeObject(o); });
    this.refreshStones();

    /* Jogador: contêiner com corpo + equipamentos. */
    var sp = this.spawn || (St.pos && St.region === R.id ? { px: St.pos.x, py: St.pos.y } : R.start);
    var ppx = sp.px !== undefined ? sp.px : sp.x * TILE + 16, ppy = sp.py !== undefined ? sp.py : sp.y * TILE + 28;
    this.shadow = this.add.image(ppx, ppy, 'shadow').setScale(PX).setDepth(1);
    this.cape = this.add.image(0, 0, 'g_cape').setOrigin(0.5, 1);
    this.body = this.add.image(0, 0, 'dungeon', 85).setOrigin(0.5, 1);
    this.boots = this.add.image(0, 0, 'g_boots').setOrigin(0.5, 1);
    this.hat = this.add.image(0, 0, 'g_hat').setOrigin(0.5, 1);
    this.pickSpr = this.add.image(7, -5, 'town', 115).setOrigin(0.5, 0.5).setScale(0.62).setAngle(25);
    this.avatar = this.add.container(ppx, ppy, [this.cape, this.body, this.boots, this.hat, this.pickSpr]).setScale(PX);
    this.player = this.avatar; this.dir = 1; this.stepT = 0;
    this.setGear();

    /* Atmosfera: tom por região, vinheta e vaga-lumes/pólen. */
    this.tint = this.add.rectangle(0, 0, 10, 10, forest ? 0xc8d8f0 : 0xfff3dc).setScrollFactor(0).setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(9000);
    this.vig = this.add.image(0, 0, 'vignette').setScrollFactor(0).setDepth(9001);
    for (var i = 0; i < (forest ? 26 : 14); i++) {
      var fl = this.add.image(0, 0, 'fly').setScale(PX).setBlendMode(Phaser.BlendModes.ADD).setDepth(8000);
      fl.ax = 40 + Math.random() * (M.W * TILE - 80); fl.ay = 60 + Math.random() * (M.H * TILE - 120); fl.ph = Math.random() * 10; fl.sp = 0.4 + Math.random() * 0.7;
      if (!forest) fl.setAlpha(0.7);
      this.flies.push(fl);
    }

    var cam = this.cameras.main;
    cam.setBounds(0, 0, M.W * TILE, M.H * TILE); cam.startFollow(this.player, true, 0.14, 0.14); cam.setBackgroundColor('#2b1f2e');
    this.applyZoom();
    this.scale.on('resize', this.applyZoom, this);
    this.events.once('shutdown', function () { self.scale.off('resize', self.applyZoom, self); });

    cam.fadeIn(350, 43, 31, 46);
    document.getElementById('act').hidden = true;
    G.refreshHud();
    if (!St.seen['region_' + R.id]) { St.seen['region_' + R.id] = true; UI.toast('📍 ' + pick(R.name)); }
    G.saveNow(); this.lastSave = 0;
  };

  /* Zoom em múltiplos de pixel: cada pixel de arte vira um número inteiro de pixels de tela. */
  WorldScene.prototype.applyZoom = function () {
    var w = this.scale.width, h = this.scale.height, cam = this.cameras.main;
    var raw = Math.min(w / (8.2 * TILE), h / (6.6 * TILE)) * PX;
    var z = Math.max(2, Math.round(raw)) / PX;
    cam.setZoom(z);
    var vw = w / z + 8, vh = h / z + 8;
    this.tint.setPosition(w / 2, h / 2).setSize(vw, vh);
    this.vig.setPosition(w / 2, h / 2).setDisplaySize(vw, vh);
  };

  WorldScene.prototype.setGear = function () {
    var g = G.state.gear;
    this.cape.setVisible(!!g.cape); this.boots.setVisible(!!g.boots); this.hat.setVisible(!!g.hat); this.pickSpr.setVisible(!!g.pick);
  };

  WorldScene.prototype.makeObject = function (o) {
    var cx = o.x * TILE + 16, by = (o.y + 1) * TILE, d = by, spr = null, it = { o: o }, self = this;
    function shadow(w) { self.add.image(cx, by - 2, 'shadow').setScale(PX * (w || 1), PX).setDepth(d - 1); }
    if (o.type === 'sign') { shadow(); spr = this.add.image(cx, by, 'town', 83); }
    else if (o.type === 'npc') {
      shadow();
      spr = this.add.image(cx, by, 'dungeon', HAIR_NPC[o.id] || 99);
      if (o.id === 'lia') spr.setTint(0xb8f5c8);
      it.lbl = this.add.text(cx, by - 44, o.name, { fontFamily: 'monospace', fontSize: '13px', fontStyle: 'bold', color: '#fff3c4', stroke: OUT, strokeThickness: 4 }).setOrigin(0.5).setDepth(d + 1);
      this.tweens.add({ targets: spr, scaleY: PX * 1.04, yoyo: true, repeat: -1, duration: 900 + Math.random() * 300, ease: 'Sine.easeInOut' });
    }
    else if (o.type === 'stone') {
      shadow(1.2);
      spr = this.add.image(cx, by, 'stele_locked');
      it.glow = this.add.image(cx, by - 16, 'glow').setScale(1.3).setBlendMode(Phaser.BlendModes.ADD).setDepth(d + 1).setVisible(false);
      this.tweens.add({ targets: it.glow, alpha: { from: 0.35, to: 0.85 }, scale: { from: 1.1, to: 1.5 }, yoyo: true, repeat: -1, duration: 1100, ease: 'Sine.easeInOut' });
    }
    else if (o.type === 'shop') { shadow(1.1); spr = this.add.image(cx, by, 'shop'); }
    else if (o.type === 'bench') { shadow(); spr = this.add.image(cx, by, 'forge'); it.forge = true; }
    else if (o.type === 'bridge') {
      if (this.built) return;
      spr = this.add.image(cx, by, 'town', 83).setTint(0xffd36b);
      this.add.text(cx, by - 40, '🌉', { fontSize: '18px' }).setOrigin(0.5).setDepth(d + 1);
    }
    else if (o.type === 'node') {
      shadow();
      spr = o.kind === 'tree' ? this.add.image(cx, by, 'town', 27) : this.add.image(cx, by, 'rock');
      it.respawnAt = 0;
      it.tw = this.add.image(cx + 8, by - 30, 'twinkle').setScale(1.4).setDepth(d + 1).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: it.tw, alpha: { from: 0.2, to: 1 }, scale: { from: 0.9, to: 1.6 }, angle: 45, yoyo: true, repeat: -1, duration: 800 + Math.random() * 500 });
    }
    if (!spr) return;
    S(spr).setOrigin(0.5, 1).setDepth(d); it.spr = spr; this.its.push(it);
  };

  function setNodeTex(it, alive) {
    var o = it.o;
    if (o.kind === 'tree') { if (alive) it.spr.setTexture('town', 27); else it.spr.setTexture('stump'); }
    else it.spr.setTexture(alive ? 'rock' : 'rock_dead');
  }

  WorldScene.prototype.refreshStones = function () {
    var St = G.state, R = this.R;
    this.its.forEach(function (it) {
      if (it.o.type !== 'stone') return;
      var i = R.order.indexOf(it.o.id), done = !!St.done[it.o.id], open = i === 0 || !!St.done[R.order[i - 1]];
      var st = done ? 'done' : open ? 'ready' : 'locked';
      it.spr.setTexture('stele_' + st);
      it.glow.setVisible(open).setTint(done ? 0x8cf26b : 0x6fe4ff);
    });
  };

  /* ---------- Movimento e colisão ---------- */
  WorldScene.prototype.blocked = function (x, y) {
    var M = this.map, pts = [[x - 7, y - 6], [x + 7, y - 6], [x - 7, y], [x + 7, y]];
    for (var i = 0; i < pts.length; i++) {
      var tx = Math.floor(pts[i][0] / TILE), ty = Math.floor(pts[i][1] / TILE);
      if (tx < 0 || ty < 0 || tx >= M.W || ty >= M.H || M.solid[ty][tx]) return true;
    }
    return false;
  };

  WorldScene.prototype.puff = function (x, y) {
    var p = this.add.image(x + (Math.random() * 8 - 4), y - 2, 'puff').setScale(PX * 0.9).setAlpha(0.75).setDepth(y - 1);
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
      if (Math.abs(v.x) > 0.2) this.dir = v.x > 0 ? 1 : -1;
      this.stepT += dt * (St.gear.boots ? 0.016 : 0.013);
      if (time - this.dustAt > (St.gear.boots ? 110 : 170)) { this.dustAt = time; this.puff(p.x, p.y); }
    } else this.stepT = 0;
    var hop = moving ? Math.abs(Math.sin(this.stepT * 3.2)) : 0;
    this.body.y = -hop * 2.2; this.hat.y = this.body.y; this.cape.y = this.body.y * 0.6; this.boots.y = this.body.y * 0.4; this.pickSpr.y = -5 + this.body.y;
    this.body.scaleY = moving ? 1 - hop * 0.05 : 1 + Math.sin(time / 500) * 0.012;
    this.body.setAngle(moving ? Math.sin(this.stepT * 3.2) * 3 : 0);
    p.scaleX = PX * this.dir; p.setDepth(p.y);
    this.shadow.setPosition(p.x, p.y - 2).setScale(PX * (1 - hop * 0.15));

    var now = Date.now(), self = this;
    this.its.forEach(function (it) {
      var o = it.o;
      if (o.type === 'node') {
        it.tw.setVisible(!it.respawnAt);
        if (it.respawnAt && now >= it.respawnAt) { it.respawnAt = 0; setNodeTex(it, true); }
      }
      if (o.type === 'npc') it.spr.setFlipX(p.x < o.x * TILE + 16);
      if (it.forge && time - self.sparkAt > 2600) { self.sparkAt = time; self.spark(o.x * TILE + 12, (o.y + 1) * TILE - 24); }
    });

    var cam = this.cameras.main, vx = cam.scrollX - 40, vy = cam.scrollY - 40, vw = cam.width / cam.zoom + 80, vh = cam.height / cam.zoom + 80;
    this.swayers.forEach(function (s) {
      if (s.x < vx || s.x > vx + vw || s.y < vy || s.y > vy + vh + 60) return;
      s.setAngle(Math.sin(time / 1100 + s.ph) * 1.3);
    });
    var t2 = time / 1000;
    this.flies.forEach(function (f) {
      f.x = f.ax + Math.sin(t2 * f.sp + f.ph) * 26; f.y = f.ay + Math.cos(t2 * f.sp * 1.3 + f.ph) * 18;
      f.setAlpha(0.35 + 0.5 * Math.abs(Math.sin(t2 * 1.7 + f.ph)));
    });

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
  var ACT = { npc: ['💬', 'talk'], sign: ['📜', 'read'], stone: ['🔮', 'solve'], shop: ['🛒', 'shop'], bench: ['🔨', 'craft'], bridge: ['🌉', 'bridge'] };

  WorldScene.prototype.findNearest = function () {
    var p = this.player, best = null, bd = 48;
    this.its.forEach(function (it) {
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
    else if (o.type === 'shop') UI.market('shop');
    else if (o.type === 'bench') UI.market('craft');
    else if (o.type === 'bridge') UI.bridge(this.R.gate, function () {
      St.bridge[self.R.id] = true; G.saveNow(); UI.toast('🌉 ' + t('built')); buzz([30, 40, 60]);
      self.scene.restart({ region: self.R.id, spawn: { px: self.player.x, py: self.player.y } });
    });
    else if (o.type === 'node') {
      if (it.respawnAt) { UI.toast(t('resting')); return; }
      var id = o.kind === 'tree' ? 'wood' : 'stone', n = 2 * State.bonus(St).gather;
      State.give(St, id, n); it.respawnAt = Date.now() + 45000;
      setNodeTex(it, false);
      this.popup(o.x * TILE + 16, (o.y + 1) * TILE, '+' + n + ' ' + C.ITEMS[id].icon);
      this.tweens.add({ targets: it.spr, scaleX: PX * 1.12, scaleY: PX * 0.9, yoyo: true, duration: 90 });
      G.refreshHud(); G.saveNow();
    }
  };

  WorldScene.prototype.talk = function (o) {
    var St = G.state, R = this.R, intro = o.id + '_intro';
    if (!St.seen[intro]) { St.seen[intro] = true; UI.dialog(o.name, C.DIALOG[intro]); return; }
    var next = R.order.filter(function (id) { return !St.done[id]; })[0];
    UI.dialog(o.name, [next ? both(o.id + 'Tip', { n: R.order.indexOf(next) + 1 }) : both(o.id + 'All')]);
  };

  WorldScene.prototype.openStone = function (it) {
    var St = G.state, R = this.R, id = it.o.id, i = R.order.indexOf(id), self = this;
    if (i > 0 && !St.done[R.order[i - 1]]) { UI.toast(t('stoneLocked')); return; }
    var go = function () { UI.challenge(id, function () { self.refreshStones(); buzz([20, 40, 20, 40, 80]); }); };
    if (St.done[id]) { UI.toast(t('stoneDone')); go(); return; }
    if (!St.seen[id]) { St.seen[id] = true; UI.dialog(pick(C.CH[id].title), C.CH[id].lesson, go); return; }
    go();
  };

  root.Scenes = { Boot: BootScene, World: WorldScene };
})(window);
