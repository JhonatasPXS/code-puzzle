/* Personagens em pixel art gerados por código (20x38 por quadro, 4 direções x 4 poses).
   Proporção "anime": cabeça grande, olhos com brilho, franja em mechas, roupa sombreada, contorno automático. */
(function (root) {
  var W = 20, H = 38, OUT = '#241528';

  function Grid() { this.p = []; for (var y = 0; y < H; y++) { var r = []; for (var x = 0; x < W; x++) r.push(null); this.p.push(r); } }
  Grid.prototype.set = function (x, y, c) { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && x < W && y >= 0 && y < H) this.p[y][x] = c; };
  Grid.prototype.get = function (x, y) { return (x >= 0 && x < W && y >= 0 && y < H) ? this.p[y][x] : null; };
  Grid.prototype.rect = function (x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, c); };
  /* elipse sombreada: luz vinda de cima-esquerda */
  Grid.prototype.ell = function (cx, cy, rx, ry, base, shade, hi) {
    for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      var dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy > 1) continue;
      var v = dx * 0.55 + dy * 0.85;
      this.set(x, y, v > 0.42 && shade ? shade : (v < -0.62 && hi ? hi : base));
    }
  };
  Grid.prototype.outline = function () {
    var q = [];
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      if (this.p[y][x]) continue;
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) q.push([x, y]);
    }
    for (var i = 0; i < q.length; i++) this.p[q[i][1]][q[i][0]] = OUT;
  };

  /* ---------- um quadro ---------- */
  function draw(o, dir, row) {
    var g = new Grid(), side = dir === 'left' || dir === 'right', s = dir === 'right' ? 1 : -1, back = dir === 'up';
    var bob = row === 2 ? -1 : 0, cy = 16 + bob;
    var swing = row === 1 ? 1 : row === 3 ? -1 : 0;
    var cx = 10;

    /* cabelo de trás (longo / rabo) */
    if (o.hair === 'long') {
      if (!side) g.ell(10, cy + 5, 7.2, 10.5, o.hd, o.hd, o.h);
      else g.ell(10 - s * 2.6, cy + 5, 4.8, 10, o.hd, o.hd, o.h);
    }
    if (o.hair === 'pony') {
      if (!side) { for (var k = 0; k < 11; k++) { var px0 = 15 + Math.round(Math.sin(k * 0.5) * 1.6); g.rect(px0, cy - 2 + k, 3, 1, k > 8 ? o.hd : o.h); } g.set(17, cy + 8, o.hd); }
      else { for (var k2 = 0; k2 < 11; k2++) g.rect(10 - s * (5 + Math.round(Math.sin(k2 * 0.5) * 1.4)) - (s < 0 ? 2 : 0), cy - 1 + k2, 3, 1, k2 > 8 ? o.hd : o.h); }
    }

    /* pernas */
    var legTop = o.robe ? 34 : 31, shoe = o.shoe;
    if (!side) {
      var lh = swing === 1 ? 1 : 0, rh = swing === -1 ? 1 : 0;
      g.rect(7, legTop, 3, 37 - legTop - lh, o.pants); g.rect(10, legTop, 3, 37 - legTop - rh, o.pants);
      g.rect(7, 35 - lh, 3, 2, shoe); g.rect(10, 35 - rh, 3, 2, shoe);
      g.rect(7, 35 - lh, 1, 1, o.shoeHi); g.rect(10, 35 - rh, 1, 1, o.shoeHi);
    } else {
      var a = swing * 2, b = -swing * 2;
      g.rect(8 + a, legTop, 3, 3, o.pants); g.rect(8 + a, legTop + 3, 3, 37 - legTop - 3, o.pants);
      g.rect(9 + b, legTop, 3, 37 - legTop, o.pantsD);
      g.rect(8 + a + (s > 0 ? 1 : -1) * 0, 35, 4, 2, shoe); g.rect(9 + b + (s > 0 ? 1 : -1), 35, 4, 2, o.shoeD);
    }

    /* tronco */
    var tx = side ? 7 : 6, tw = side ? 6 : 8, ty = 22 + (bob ? -1 : 0), th = (o.robe ? 12 : 9) + (bob ? 1 : 0);
    if (o.robe) { /* túnica longa de maga: alarga na barra */
      for (var r = 0; r < th; r++) { var ex = r > 5 ? Math.floor((r - 5) / 3) + 1 : 0; g.rect(tx - ex, ty + r, tw + ex * 2, 1, o.main); g.set(tx + tw + ex - 1, ty + r, o.dark); g.set(tx + tw + ex - 2, ty + r, r > 3 ? o.dark : o.main); }
      g.rect(tx - 1, ty + th - 1, tw + 4, 1, o.trim);
      g.rect(tx, ty + 5, tw, 1, o.trim);
    } else {
      g.rect(tx, ty, tw, th, o.main); g.rect(tx + tw - 2, ty, 2, th, o.dark); g.rect(tx, ty + th - 3, tw, 1, o.belt); if (!side) { g.set(10, ty + th - 3, o.trim); g.set(9, ty + th - 3, o.trim); }
    }
    if (!back && !side) { /* gola */
      g.set(8, ty, o.collar); g.set(9, ty + 1, o.collar); g.set(10, ty + 1, o.collar); g.set(11, ty, o.collar); g.set(7, ty, o.collar); g.set(12, ty, o.collar);
      if (o.robe) { g.set(9, ty + 2, o.trim); g.set(10, ty + 2, o.trim); g.set(9, ty + 3, o.trim); g.set(10, ty + 3, o.trim); }
    }
    if (o.scarf && !back) { g.rect(tx, ty, tw, 2, o.scarf); }

    /* braços */
    var ay = ty + 1, al = 6;
    if (!side) {
      var la = swing === 1 ? 1 : swing === -1 ? -1 : 0;
      g.rect(4, ay + la, 2, al - 1, o.main); g.rect(14, ay - la, 2, al - 1, o.dark);
      g.rect(4, ay + al - 1 + la, 2, 2, o.skin); g.rect(14, ay + al - 1 - la, 2, 2, o.skinD);
      if (o.robe) { g.rect(3, ay + la + 3, 3, 3, o.main); g.rect(14, ay - la + 3, 3, 3, o.dark); g.rect(3, ay + la + 5, 3, 1, o.trim); g.rect(14, ay - la + 5, 3, 1, o.trim); }
    } else {
      var sw = swing * 2;
      g.rect(8 + sw, ay, 3, al - 1, o.main); g.rect(8 + sw, ay + al - 1, 3, 2, o.skin);
    }

    /* cabeça */
    if (!side) g.ell(cx, cy, 6.3, 5.9, o.skin, o.skinD, null);
    else g.ell(cx + s * 0.6, cy, 5.7, 5.9, o.skin, o.skinD, null);

    /* orelhas élficas */
    if (o.elf && !back) {
      if (!side) { g.set(3, cy, o.skin); g.set(2, cy - 1, o.skin); g.set(1, cy - 2, o.skin); g.set(2, cy, o.skin); g.set(16, cy, o.skin); g.set(17, cy - 1, o.skin); g.set(18, cy - 2, o.skin); g.set(17, cy, o.skin); }
      else { g.set(10 - s * 1, cy, o.skin); g.set(10 - s * 1, cy - 1, o.skin); g.set(10 - s * 2, cy - 2, o.skin); g.set(10 - s * 3, cy - 3, o.skin); }
    }

    /* rosto */
    if (!back && !side) {
      [5, 12].forEach(function (ex, i) {
        g.rect(ex, cy - 1, 3, 1, OUT); g.set(i ? ex + 3 : ex - 1, cy - 1, OUT); /* cílio */
        g.rect(ex, cy, 3, 1, o.eyeL); g.rect(ex, cy + 1, 3, 1, o.eye); g.set(ex, cy, '#ffffff'); g.set(ex + 2, cy + 1, o.eyeD);
      });
      g.set(4, cy + 3, o.blush); g.set(5, cy + 3, o.blush); g.set(14, cy + 3, o.blush); g.set(15, cy + 3, o.blush);
      g.set(9, cy + 4, o.mouth); g.set(10, cy + 4, o.mouth); g.set(11, cy + 3, o.skinD);
    } else if (side) {
      var ex2 = s > 0 ? 12 : 5;
      g.rect(ex2, cy - 1, 3, 1, OUT); g.set(s > 0 ? ex2 + 3 : ex2 - 1, cy - 1, OUT);
      g.rect(ex2, cy, 3, 1, o.eyeL); g.rect(ex2, cy + 1, 3, 1, o.eye); g.set(s > 0 ? ex2 : ex2, cy, '#ffffff'); g.set(s > 0 ? ex2 + 2 : ex2, cy + 1, o.eyeD);
      g.set(s > 0 ? 14 : 5, cy + 3, o.blush); g.set(s > 0 ? 12 : 7, cy + 4, o.mouth); g.set(s > 0 ? 16 : 3, cy + 2, o.skinD);
    }

    /* cabelo da frente */
    var hairE = function (x, y) { var dx = (x - (cx + (side ? s * 0.6 : 0))) / 6.9, dy = (y - (cy - 0.7)) / 6.7; return dx * dx + dy * dy <= 1; };
    var bangs = [4, 4, 3, 3, 2, 3, 3, 2, 3, 3, 2, 3, 3, 4, 4];
    for (var y = cy - 8; y <= cy + 6; y++) for (var x = 2; x <= 18; x++) {
      if (!hairE(x, y)) continue;
      var paint = false;
      if (back) paint = y <= cy + 4 || o.hair === 'long';
      else if (!side) { var lim = cy - 4 + bangs[Math.max(0, Math.min(14, x - 3))]; paint = y < lim || ((x <= 4 || x >= 16) && y < cy + 2); }
      else { var front = s > 0 ? x >= 12 : x <= 8; paint = (y < cy - 2) || (!front && y < cy + 4) || (front && y < cy - 2 + (Math.abs(x - 10) > 4 ? 1 : 0)); }
      if (!paint) continue;
      var rel = y - (cy - 7); g.set(x, y, rel === 1 && x > 5 && x < 11 ? o.hh : rel === 2 && x > 6 && x < 10 ? o.h : (rel > 4 && (x + y) % 3 === 0 ? o.hd : (x > 12 || rel > 6 ? o.hd : o.h)));
    }
    /* mechas da franja caindo à frente (sombra sob a franja) */
    if (!back && !side) { for (var xx = 5; xx <= 14; xx++) { var yy = cy - 4 + bangs[xx - 3]; if (g.get(xx, yy) === o.skin) g.set(xx, yy, o.skinD); } }
    /* mechas laterais em frente ao ombro */
    if (o.hair === 'long' && !back && !side) { for (var q = 0; q < 8; q++) { g.set(3, cy + 1 + q, q > 5 ? o.hd : o.h); g.set(4, cy + 1 + q, o.h); g.set(16, cy + 1 + q, q > 5 ? o.hd : o.h); g.set(15, cy + 1 + q, o.hd); } }
    if (o.ahoge) { g.set(10, cy - 8, o.h); g.set(11, cy - 9, o.h); g.set(12, cy - 9, o.hh); }

    /* acessórios */
    if (o.goggles) {
      g.rect(3, cy - 4, 14, 1, '#7a4d1f');
      if (!back) { var gx = side ? (s > 0 ? [9, 13] : [3, 7]) : [4, 11]; gx.forEach(function (x0) { g.rect(x0, cy - 6, 4, 3, '#8a5a2a'); g.rect(x0 + 1, cy - 5, 2, 1, '#7ae7ff'); g.set(x0 + 1, cy - 5, '#e8fcff'); }); }
    }
    if (o.leaf && !back) { var lx = side ? (s > 0 ? 8 : 12) : 14; g.set(lx, cy - 6, '#ffd45e'); g.set(lx + 1, cy - 7, '#ffd45e'); g.set(lx + 1, cy - 6, '#e0a82a'); g.set(lx + 2, cy - 6, '#ffd45e'); }
    if (o.hat) {
      var hx = side ? s * 1 : 0, by = cy - 3;
      for (var xb = 1; xb <= 18; xb++) { var d = Math.abs(xb - 9.5) / 9; var yb = by + Math.round(d * d * 2.2); g.set(xb, yb, o.hatD); g.set(xb, yb - 1, xb < 11 ? o.hatB : o.hat0); }
      for (var rr = 0; rr < 11; rr++) {
        var wd = Math.max(2, Math.round(11 - rr * 0.95)), cxh = 10 + hx + (rr > 6 ? Math.round((rr - 6) * 0.9) : 0), yy2 = by - 2 - rr;
        for (var i2 = 0; i2 < wd; i2++) { var xh = cxh - Math.floor(wd / 2) + i2; g.set(xh, yy2, i2 >= wd - 2 ? o.hatD : (i2 < 2 ? o.hatB : o.hat0)); }
      }
      g.rect(3 + hx, by - 3, 14, 1, o.trim); g.rect(3 + hx, by - 2, 14, 1, o.trim);
      if (!back) { g.set(10 + hx, by - 6, '#ffe58a'); g.set(9 + hx, by - 7, '#ffe58a'); g.set(11 + hx, by - 7, '#ffe58a'); g.set(10 + hx, by - 8, '#ffe58a'); g.set(10 + hx, by - 7, '#fff7c9'); }
    }
    g.outline();
    return g;
  }

  /* ---------- personagens ---------- */
  var BASE = { skin: '#ffdcc7', skinD: '#e8b59d', blush: '#f4a1a6', mouth: '#c0575f', pants: '#4a3a5a', pantsD: '#33283f', shoe: '#5a3220', shoeD: '#3d2115', shoeHi: '#a8693b', collar: '#fff3df', belt: '#6b4a2f', trim: '#f3c14a' };
  function mk(extra) { var o = {}, k; for (k in BASE) o[k] = BASE[k]; for (k in extra) o[k] = extra[k]; return o; }

  var CHARS = {
    ada: mk({ hair: 'long', h: '#9a82ee', hd: '#6249bd', hh: '#d9ccff', eye: '#e79a2f', eyeL: '#ffd778', eyeD: '#a85d16', main: '#3b3a96', dark: '#27266f', robe: true, hat: '#4b49b8', hatD: '#2a2874', hatB: '#7673d8', hat0: '#403fa8', pants: '#27266f', shoe: '#2a2874', shoeD: '#1c1a52', shoeHi: '#5a58b8' }),
    lia: mk({ hair: 'pony', h: '#5fd78a', hd: '#2f9d5a', hh: '#b3f5c4', eye: '#27b89a', eyeL: '#a6ffe6', eyeD: '#117560', main: '#3f9b5e', dark: '#27693f', elf: true, leaf: true, scarf: '#f0e2b8', pants: '#6b4a2f', pantsD: '#4e3520', skin: '#fbd6bd' }),
    hero: mk({ hair: 'short', h: '#a8754a', hd: '#6b4228', hh: '#e0b07c', eye: '#4a9fe0', eyeL: '#bfe7ff', eyeD: '#1d5b9a', main: '#2f6ec2', dark: '#1f4a8a', goggles: true, ahoge: true, pants: '#5a4630', pantsD: '#3e2f20' })
  };

  /* ---------- folha de sprites ---------- */
  function renderSheet(name) {
    var o = CHARS[name] || CHARS.hero, cv = document.createElement('canvas'); cv.width = W * 4; cv.height = H * 4;
    var c = cv.getContext('2d'), dirs = ['down', 'up', 'left', 'right'];
    for (var r = 0; r < 4; r++) for (var d = 0; d < 4; d++) {
      var g = draw(o, dirs[d], r);
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var col = g.p[y][x]; if (col) { c.fillStyle = col; c.fillRect(d * W + x, r * H + y, 1, 1); } }
    }
    return cv;
  }

  root.Sprites = {
    W: W, H: H, CHARS: CHARS, renderSheet: renderSheet,
    sheet: function (sc, key) {
      if (sc.textures.exists(key)) return;
      var cv = renderSheet(key.replace('ch_', '')), tex = sc.textures.createCanvas(key, cv.width, cv.height);
      tex.getContext().drawImage(cv, 0, 0); tex.refresh();
      for (var f = 0; f < 16; f++) tex.add(f, 0, (f % 4) * W, Math.floor(f / 4) * H, W, H);
    }
  };
})(window);
