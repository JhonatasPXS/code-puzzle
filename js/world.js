/* Mundo 2D (Phaser): texturas geradas por código, mapa, personagem, NPCs, coleta e interações. */
(function (root) {
  var TILE = 32, C = Content, t = I18n.t, pick = I18n.pick;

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
      document.getElementById('hudCoins').textContent = '🪙 ' + (s.inv.coins || 0) + '   🪵 ' + (s.inv.wood || 0) + '   🪨 ' + (s.inv.stone || 0) + '   💎 ' + (s.inv.crystal || 0);
      document.getElementById('hudRegion').textContent = pick(C.REGIONS[s.region].name);
      document.getElementById('xpfill').style.width = lp.pct + '%';
      document.getElementById('btnBag').setAttribute('aria-label', t('bag'));
      document.getElementById('btnMenu').setAttribute('aria-label', t('menu'));
      if (G.world && G.world.sys && G.world.sys.isActive()) G.world.updateAct(true);
    },
    refreshPlayer: function () { if (G.world && G.world.player) G.world.player.setTexture(playerKey(G.world, G.state.gear)); },
    resetAll: function () { State.wipe(localStorage); G.state = State.newState(); location.reload(); },
    act: function () { if (G.world && !UI.isOpen()) G.world.interactNearest(); }
  };

  /* ---------- Texturas ---------- */
  function mk(scene, key, w, h, fn) {
    if (scene.textures.exists(key)) return;
    var g = scene.make.graphics({ x: 0, y: 0, add: false });
    fn(g); g.generateTexture(key, w, h); g.destroy();
  }
  function hex(n) { return n.toString(16); }

  function makeTextures(sc) {
    ['meadow', 'forest'].forEach(function (th) {
      var base = th === 'meadow' ? 0x58a448 : 0x2f6f3e, spec = th === 'meadow' ? 0x6bb85a : 0x3c8450;
      mk(sc, 'grass_' + th, 32, 32, function (g) {
        g.fillStyle(base, 1); g.fillRect(0, 0, 32, 32);
        g.fillStyle(spec, 1); g.fillRect(5, 6, 3, 2); g.fillRect(20, 12, 3, 2); g.fillRect(11, 23, 3, 2); g.fillRect(26, 27, 3, 2);
      });
      var c1 = th === 'meadow' ? 0x2f8a3a : 0x1d5c2c, c2 = th === 'meadow' ? 0x47a853 : 0x2c7a40;
      mk(sc, 'tree_' + th, 32, 48, function (g) {
        g.fillStyle(0x000000, 0.18); g.fillEllipse(16, 45, 22, 7);
        g.fillStyle(0x6b4423, 1); g.fillRect(13, 28, 6, 18);
        g.fillStyle(c1, 1); g.fillCircle(16, 18, 14); g.fillCircle(8, 26, 9); g.fillCircle(24, 26, 9);
        g.fillStyle(c2, 1); g.fillCircle(12, 14, 6); g.fillCircle(20, 20, 4);
      });
    });
    mk(sc, 'path', 32, 32, function (g) {
      g.fillStyle(0xc9a56a, 1); g.fillRect(0, 0, 32, 32); g.fillStyle(0xb8935a, 1); g.fillRect(6, 8, 4, 3); g.fillRect(21, 19, 4, 3); g.fillRect(12, 26, 3, 2);
    });
    mk(sc, 'water', 32, 32, function (g) {
      g.fillStyle(0x3b82d6, 1); g.fillRect(0, 0, 32, 32); g.fillStyle(0x60a5fa, 1); g.fillRect(4, 8, 10, 2); g.fillRect(18, 21, 10, 2);
    });
    mk(sc, 'bridge', 32, 32, function (g) {
      g.fillStyle(0x8b5a2b, 1); g.fillRect(0, 0, 32, 32); g.fillStyle(0x6b4220, 1);
      for (var i = 0; i < 4; i++) g.fillRect(0, i * 8 + 7, 32, 1.5);
      g.fillStyle(0xa87238, 1); g.fillRect(0, 0, 32, 3); g.fillRect(0, 29, 32, 3);
    });
    mk(sc, 'flower', 32, 32, function (g) {
      g.fillStyle(0xf472b6, 1); g.fillCircle(9, 10, 2.5); g.fillStyle(0xfde047, 1); g.fillCircle(22, 20, 2.5); g.fillStyle(0xffffff, 1); g.fillCircle(14, 25, 2);
    });
    mk(sc, 'shadow', 32, 12, function (g) { g.fillStyle(0x000000, 0.28); g.fillEllipse(16, 6, 22, 8); });

    mk(sc, 'node_tree', 32, 48, function (g) {
      g.fillStyle(0x000000, 0.18); g.fillEllipse(16, 45, 22, 7);
      g.fillStyle(0x6b4423, 1); g.fillRect(13, 28, 6, 18);
      g.fillStyle(0xd9a21b, 1); g.fillCircle(16, 18, 14); g.fillCircle(8, 26, 9); g.fillCircle(24, 26, 9);
      g.fillStyle(0xf2c94c, 1); g.fillCircle(12, 14, 6); g.fillStyle(0xdc2626, 1); g.fillCircle(20, 22, 2); g.fillCircle(10, 24, 2);
    });
    mk(sc, 'node_tree_dead', 32, 48, function (g) {
      g.fillStyle(0x000000, 0.18); g.fillEllipse(16, 45, 22, 7);
      g.fillStyle(0x6b4423, 1); g.fillRect(11, 36, 10, 10); g.fillStyle(0xa87238, 1); g.fillEllipse(16, 36, 10, 4);
    });
    mk(sc, 'node_rock', 32, 32, function (g) {
      g.fillStyle(0x000000, 0.18); g.fillEllipse(16, 28, 24, 7);
      g.fillStyle(0x6b7280, 1); g.fillEllipse(16, 20, 26, 20); g.fillStyle(0x9ca3af, 1); g.fillEllipse(12, 16, 10, 7); g.fillStyle(0x60a5fa, 1); g.fillCircle(21, 20, 2);
    });
    mk(sc, 'node_rock_dead', 32, 32, function (g) {
      g.fillStyle(0x6b7280, 1); g.fillCircle(11, 26, 3); g.fillCircle(19, 27, 2.5); g.fillCircle(24, 25, 2);
    });

    var states = { locked: [0x6b7280, 0], ready: [0x38bdf8, 0.35], done: [0x4ade80, 0.25] };
    Object.keys(states).forEach(function (k) {
      mk(sc, 'stone_' + k, 32, 48, function (g) {
        var col = states[k][0], glow = states[k][1];
        g.fillStyle(0x000000, 0.2); g.fillEllipse(16, 45, 26, 7);
        if (glow) { g.fillStyle(col, glow); g.fillCircle(16, 26, 18); }
        g.fillStyle(0x4b5563, 1); g.fillRoundedRect(5, 10, 22, 34, 6);
        g.fillStyle(0x6b7280, 1); g.fillRoundedRect(7, 12, 18, 30, 5);
        g.fillStyle(col, 1); g.fillRect(14, 16, 4, 14); g.fillRect(10, 22, 12, 3); g.fillCircle(16, 34, 3);
      });
    });

    mk(sc, 'bench', 32, 40, function (g) {
      g.fillStyle(0x000000, 0.2); g.fillEllipse(16, 37, 28, 6);
      g.fillStyle(0x6b4220, 1); g.fillRect(4, 22, 3, 14); g.fillRect(25, 22, 3, 14);
      g.fillStyle(0xa87238, 1); g.fillRect(2, 16, 28, 8);
      g.fillStyle(0x9ca3af, 1); g.fillRect(8, 8, 3, 9); g.fillRect(5, 6, 9, 4); g.fillStyle(0x92400e, 1); g.fillRect(20, 10, 8, 3);
    });
    mk(sc, 'shop', 40, 48, function (g) {
      g.fillStyle(0x000000, 0.2); g.fillEllipse(20, 45, 36, 7);
      g.fillStyle(0x8b5a2b, 1); g.fillRect(4, 22, 32, 22); g.fillStyle(0xfbbf24, 1); g.fillRect(8, 26, 8, 6); g.fillStyle(0x38bdf8, 1); g.fillRect(22, 26, 8, 6);
      for (var i = 0; i < 5; i++) { g.fillStyle(i % 2 ? 0xffffff : 0xdc2626, 1); g.fillRect(2 + i * 7.2, 8, 7.2, 14); }
      g.fillStyle(0x6b4220, 1); g.fillRect(3, 8, 2, 36); g.fillRect(35, 8, 2, 36);
    });
    mk(sc, 'sign', 28, 40, function (g) {
      g.fillStyle(0x000000, 0.2); g.fillEllipse(14, 37, 20, 6);
      g.fillStyle(0x6b4220, 1); g.fillRect(12, 18, 4, 20); g.fillStyle(0xa87238, 1); g.fillRoundedRect(2, 6, 24, 16, 3);
      g.fillStyle(0x6b4220, 1); g.fillRect(6, 10, 16, 2); g.fillRect(6, 15, 12, 2);
    });
    mk(sc, 'bridge_marker', 32, 40, function (g) {
      g.fillStyle(0x000000, 0.2); g.fillEllipse(16, 37, 26, 6);
      g.fillStyle(0x6b4220, 1); g.fillRect(4, 14, 3, 24); g.fillRect(25, 14, 3, 24);
      g.fillStyle(0xfbbf24, 1); g.fillRect(2, 10, 28, 7); g.fillStyle(0x1f2937, 1);
      for (var i = 0; i < 4; i++) g.fillRect(4 + i * 7, 10, 3.5, 7);
    });
  }

  function npcKey(sc, color) {
    var key = 'npc_' + hex(color);
    mk(sc, key, 32, 48, function (g) {
      g.fillStyle(0x000000, 0.2); g.fillEllipse(16, 45, 20, 6);
      g.fillStyle(0x1f2937, 1); g.fillRect(11, 40, 4, 6); g.fillRect(17, 40, 4, 6);
      g.fillStyle(color, 1); g.fillRoundedRect(9, 26, 14, 16, 4);
      g.fillStyle(0xfcd9b6, 1); g.fillCircle(16, 19, 8);
      g.fillStyle(0xe5e7eb, 1); g.fillRect(8, 10, 16, 6); g.fillCircle(16, 12, 8);
      g.fillStyle(0xfcd9b6, 1); g.fillCircle(16, 20, 7);
      g.fillStyle(0x111111, 1); g.fillCircle(13, 19, 1.2); g.fillCircle(19, 19, 1.2);
    });
    return key;
  }

  function playerKey(sc, gear) {
    var key = 'pl_' + (gear.hat ? 1 : 0) + (gear.cape ? 1 : 0) + (gear.boots ? 1 : 0) + (gear.pick ? 1 : 0);
    mk(sc, key, 32, 48, function (g) {
      g.fillStyle(0x000000, 0.2); g.fillEllipse(16, 46, 20, 6);
      if (gear.cape) { g.fillStyle(0xdc2626, 1); g.fillRoundedRect(8, 28, 16, 16, 3); }
      g.fillStyle(0x1e3a8a, 1); g.fillRect(11, 40, 4, 5); g.fillRect(17, 40, 4, 5);
      g.fillStyle(gear.boots ? 0x92400e : 0x111827, 1); g.fillRect(10, 43, 6, 4); g.fillRect(16, 43, 6, 4);
      g.fillStyle(0x3b82f6, 1); g.fillRoundedRect(10, 28, 12, 14, 4);
      g.fillStyle(0xfcd9b6, 1); g.fillCircle(7, 34, 2.5); g.fillCircle(25, 34, 2.5);
      g.fillStyle(0xfcd9b6, 1); g.fillCircle(16, 20, 8);
      g.fillStyle(0x4a2c17, 1); g.fillRect(8, 11, 16, 5); g.fillCircle(16, 14, 8); g.fillStyle(0xfcd9b6, 1); g.fillCircle(16, 21, 7);
      g.fillStyle(0x111111, 1); g.fillCircle(13, 20, 1.3); g.fillCircle(19, 20, 1.3);
      if (gear.pick) { g.fillStyle(0x6b4220, 1); g.fillRect(25, 26, 2, 12); g.fillStyle(0x9ca3af, 1); g.fillRect(22, 24, 8, 3); }
      if (gear.hat) { g.fillStyle(0x6d28d9, 1); g.fillRect(6, 11, 20, 3); g.fillTriangle(10, 11, 22, 11, 16, -1); g.fillStyle(0xfbbf24, 1); g.fillRect(10, 9, 12, 2); }
    });
    return key;
  }

  /* ---------- Cenas ---------- */
  var BootScene = function () { Phaser.Scene.call(this, { key: 'Boot' }); };
  BootScene.prototype = Object.create(Phaser.Scene.prototype);
  BootScene.prototype.constructor = BootScene;
  BootScene.prototype.create = function () { makeTextures(this); this.scene.start('World', { region: G.state.region }); };

  var WorldScene = function () { Phaser.Scene.call(this, { key: 'World' }); };
  WorldScene.prototype = Object.create(Phaser.Scene.prototype);
  WorldScene.prototype.constructor = WorldScene;

  WorldScene.prototype.init = function (data) { this.regionId = data.region; this.spawn = data.spawn || null; };

  WorldScene.prototype.create = function () {
    var self = this, S = G.state, R = C.REGIONS[this.regionId];
    this.R = R; S.region = R.id; G.world = this; this.leaving = false; this.its = []; this.nearest = null; this.actKey = '';
    this.built = !!S.bridge[R.id];
    this.map = Maps.build(R, this.built);
    var M = this.map, th = R.theme;

    for (var y = 0; y < M.H; y++) for (var x = 0; x < M.W; x++) {
      var ch = M.g[y][x], key = ch === 'p' ? 'path' : ch === 'w' ? 'water' : ch === 'b' ? 'bridge' : 'grass_' + th;
      if (ch === 'p' || ch === 'w' || ch === 'b') this.add.image(x * TILE, y * TILE, 'grass_' + th).setOrigin(0).setDepth(0);
      this.add.image(x * TILE, y * TILE, key).setOrigin(0).setDepth(0.1);
    }
    M.flowers.forEach(function (f) { self.add.image(f.x * TILE, f.y * TILE, 'flower').setOrigin(0).setDepth(0.2); });
    M.trees.forEach(function (tr) { self.add.image(tr.x * TILE + 16, (tr.y + 1) * TILE, 'tree_' + th).setOrigin(0.5, 1).setDepth((tr.y + 1) * TILE); });

    R.objects.forEach(function (o) { self.makeObject(o); });
    this.refreshStones();

    var sp = this.spawn || (S.pos && S.region === R.id ? { px: S.pos.x, py: S.pos.y } : R.start);
    var px = sp.px !== undefined ? sp.px : sp.x * TILE + 16, py = sp.py !== undefined ? sp.py : sp.y * TILE + 28;
    this.shadow = this.add.image(px, py, 'shadow').setDepth(1);
    this.player = this.add.image(px, py, playerKey(this, S.gear)).setOrigin(0.5, 1);
    this.player.dir = 1;

    var cam = this.cameras.main;
    cam.setBounds(0, 0, M.W * TILE, M.H * TILE); cam.startFollow(this.player, true, 0.15, 0.15); cam.setBackgroundColor('#0b1220');
    this.applyZoom();
    this.scale.on('resize', this.applyZoom, this);
    this.events.once('shutdown', function () { self.scale.off('resize', self.applyZoom, self); });

    this.actKey = '?'; document.getElementById('act').hidden = true;
    G.refreshHud();
    if (!S.seen['region_' + R.id]) { S.seen['region_' + R.id] = true; UI.toast('📍 ' + pick(R.name)); }
    G.saveNow();
    this.lastSave = 0;
  };

  WorldScene.prototype.applyZoom = function () {
    var w = this.scale.width, h = this.scale.height;
    this.cameras.main.setZoom(Phaser.Math.Clamp(Math.min(w / (9 * TILE), h / (7 * TILE)), 1, 2.2));
  };

  WorldScene.prototype.makeObject = function (o) {
    var cx = o.x * TILE + 16, by = (o.y + 1) * TILE, d = by, spr = null, it = { o: o };
    if (o.type === 'sign') spr = this.add.image(cx, by, 'sign');
    else if (o.type === 'npc') {
      spr = this.add.image(cx, by, npcKey(this, o.color));
      this.add.text(cx, by - 54, o.name, { fontFamily: 'system-ui', fontSize: '12px', color: '#fde68a', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(d + 1);
    }
    else if (o.type === 'stone') {
      spr = this.add.image(cx, by, 'stone_locked');
      it.spark = this.add.text(cx, by - 54, '✨', { fontSize: '16px' }).setOrigin(0.5).setDepth(d + 1).setVisible(false);
      this.tweens.add({ targets: it.spark, y: by - 60, yoyo: true, repeat: -1, duration: 700 });
    }
    else if (o.type === 'shop') spr = this.add.image(cx, by, 'shop');
    else if (o.type === 'bench') spr = this.add.image(cx, by, 'bench');
    else if (o.type === 'bridge') {
      if (this.built) return;
      spr = this.add.image(cx, by, 'bridge_marker');
      this.add.text(cx, by - 46, '🌉', { fontSize: '16px' }).setOrigin(0.5).setDepth(d + 1);
    }
    else if (o.type === 'node') { spr = this.add.image(cx, by, o.kind === 'tree' ? 'node_tree' : 'node_rock'); it.respawnAt = 0; }
    if (!spr) return;
    spr.setOrigin(0.5, 1).setDepth(d); it.spr = spr; this.its.push(it);
  };

  WorldScene.prototype.refreshStones = function () {
    var S = G.state, R = this.R;
    this.its.forEach(function (it) {
      if (it.o.type !== 'stone') return;
      var i = R.order.indexOf(it.o.id), done = !!S.done[it.o.id], open = i === 0 || !!S.done[R.order[i - 1]];
      it.spr.setTexture(done ? 'stone_done' : open ? 'stone_ready' : 'stone_locked');
      it.spark.setVisible(open && !done);
    });
  };

  /* ---------- Movimento e colisão ---------- */
  WorldScene.prototype.blocked = function (x, y) {
    var M = this.map, pts = [[x - 7, y - 8], [x + 7, y - 8], [x - 7, y], [x + 7, y]];
    for (var i = 0; i < pts.length; i++) {
      var tx = Math.floor(pts[i][0] / TILE), ty = Math.floor(pts[i][1] / TILE);
      if (tx < 0 || ty < 0 || tx >= M.W || ty >= M.H || M.solid[ty][tx]) return true;
    }
    return false;
  };

  WorldScene.prototype.update = function (time, dt) {
    if (!this.player) return;
    var S = G.state, p = this.player, v = UI.isOpen() ? { x: 0, y: 0 } : root.Controls.vec();
    var len = Math.hypot(v.x, v.y);
    if (len > 1) { v.x /= len; v.y /= len; }
    if (len > 0.05) {
      var sp = 105 * State.bonus(S).speed * dt / 1000, nx = p.x + v.x * sp, ny = p.y + v.y * sp;
      if (!this.blocked(nx, p.y)) p.x = nx;
      if (!this.blocked(p.x, ny)) p.y = ny;
      if (Math.abs(v.x) > 0.2) p.dir = v.x > 0 ? 1 : -1;
      p.setFlipX(p.dir < 0); p.setAngle(Math.sin(time / 70) * 4);
    } else p.setAngle(0);
    p.setDepth(p.y); this.shadow.setPosition(p.x, p.y - 4);

    var now = Date.now();
    this.its.forEach(function (it) {
      if (it.o.type === 'node' && it.respawnAt && now >= it.respawnAt) { it.respawnAt = 0; it.spr.setTexture(it.o.kind === 'tree' ? 'node_tree' : 'node_rock'); }
    });

    this.checkExits();
    this.updateAct(false);
    if (time - this.lastSave > 5000) { this.lastSave = time; G.saveNow(); }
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
      self.cameras.main.fadeOut(250, 11, 18, 32);
      self.cameras.main.once('camerafadeoutcomplete', function () { self.scene.restart({ region: e.to, spawn: e.spawn }); });
    });
  };

  /* ---------- Interação ---------- */
  var ACT = { npc: ['💬', 'talk'], sign: ['📜', 'read'], stone: ['🪨', 'solve'], shop: ['🛒', 'shop'], bench: ['🔨', 'craft'], bridge: ['🌉', 'bridge'] };

  WorldScene.prototype.findNearest = function () {
    var p = this.player, best = null, bd = 46;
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
    var a = it.o.type === 'node' ? [it.o.kind === 'tree' ? '🪵' : '🪨', 'gather'] : ACT[it.o.type];
    btn.hidden = false; btn.innerHTML = '<span>' + a[0] + '</span>' + t(a[1]);
  };

  WorldScene.prototype.interactNearest = function () { if (this.nearest) this.interact(this.nearest); };

  function both(key, vars) {
    var o = {};
    ['pt', 'en'].forEach(function (l) { var s = I18n.STR[l][key]; Object.keys(vars || {}).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); }); o[l] = s; });
    return o;
  }

  WorldScene.prototype.interact = function (it) {
    var o = it.o, S = G.state, self = this;
    if (o.type === 'sign') UI.dialog('📜', [o.text]);
    else if (o.type === 'npc') this.talk(o);
    else if (o.type === 'stone') this.openStone(it);
    else if (o.type === 'shop') UI.market('shop');
    else if (o.type === 'bench') UI.market('craft');
    else if (o.type === 'bridge') UI.bridge(this.R.gate, function () {
      S.bridge[self.R.id] = true; G.saveNow(); UI.toast('🌉 ' + t('built'));
      self.scene.restart({ region: self.R.id, spawn: { px: self.player.x, py: self.player.y } });
    });
    else if (o.type === 'node') {
      if (it.respawnAt) { UI.toast(t('resting')); return; }
      var id = o.kind === 'tree' ? 'wood' : 'stone', n = 2 * State.bonus(S).gather;
      State.give(S, id, n); it.respawnAt = Date.now() + 45000;
      it.spr.setTexture(o.kind === 'tree' ? 'node_tree_dead' : 'node_rock_dead');
      UI.toast('+' + n + ' ' + C.ITEMS[id].icon); G.refreshHud(); G.saveNow();
    }
  };

  WorldScene.prototype.talk = function (o) {
    var S = G.state, R = this.R, intro = o.id + '_intro';
    if (!S.seen[intro]) { S.seen[intro] = true; UI.dialog(o.name, C.DIALOG[intro]); return; }
    var next = R.order.filter(function (id) { return !S.done[id]; })[0];
    var tipKey = o.id + 'Tip', allKey = o.id + 'All';
    UI.dialog(o.name, [next ? both(tipKey, { n: R.order.indexOf(next) + 1 }) : both(allKey)]);
  };

  WorldScene.prototype.openStone = function (it) {
    var S = G.state, R = this.R, id = it.o.id, i = R.order.indexOf(id), self = this;
    if (i > 0 && !S.done[R.order[i - 1]]) { UI.toast(t('stoneLocked')); return; }
    var go = function () { UI.challenge(id, function () { self.refreshStones(); }); };
    if (S.done[id]) { UI.toast(t('stoneDone')); go(); return; }
    if (!S.seen[id]) { S.seen[id] = true; UI.dialog(pick(C.CH[id].title), C.CH[id].lesson, go); return; }
    go();
  };

  root.Scenes = { Boot: BootScene, World: WorldScene };
})(window);
