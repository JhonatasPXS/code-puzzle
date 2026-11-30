/* Gera o mapa de uma região a partir da especificação (determinístico, com semente).
   Mundo orgânico: lagos, rio sinuoso, trilhas com curvas, praça, casas, bosques por ruído e borda de árvores grandes. */
(function (root) {
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(x, y, s) { var h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(s, 83492791)) >>> 0; return (h % 100000) / 100000; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function noise(x, y, s) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = smooth(x - xi), yf = smooth(y - yi);
    var a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  }

  /* Estilos de casa: w x h em tiles (arte desenhada a 2x); só as 2 últimas linhas bloqueiam. */
  var HOUSE = { cabin: { w: 4, h: 5 }, hut: { w: 3, h: 3 }, dome: { w: 4, h: 5 } };

  function build(R, bridgeBuilt) {
    var W = R.w, H = R.h, rand = rng(R.seed || 1), g = [], solid = [], keep = [], trees = [], decor = [], x, y;
    for (y = 0; y < H; y++) { g[y] = []; solid[y] = []; keep[y] = []; for (x = 0; x < W; x++) { g[y][x] = 'g'; solid[y][x] = false; keep[y][x] = false; } }
    function inb(a, b) { return a >= 0 && b >= 0 && a < W && b < H; }
    function reserve(cx, cy, r) { for (var yy = cy - r; yy <= cy + r; yy++) for (var xx = cx - r; xx <= cx + r; xx++) if (inb(xx, yy)) keep[yy][xx] = true; }

    /* Lagos: elipses com contorno irregular. */
    (R.ponds || []).forEach(function (p, i) {
      for (y = p.y - p.ry - 2; y <= p.y + p.ry + 2; y++) for (x = p.x - p.rx - 2; x <= p.x + p.rx + 2; x++) {
        if (!inb(x, y)) continue;
        var dx = (x - p.x) / p.rx, dy = (y - p.y) / p.ry, d = dx * dx + dy * dy + (noise(x * 0.9, y * 0.9, 50 + i) - 0.5) * 0.7;
        if (d < 1) { g[y][x] = 'w'; solid[y][x] = true; }
      }
    });

    /* Rio sinuoso de norte a sul. */
    var riverX = null;
    if (R.river) {
      riverX = [];
      for (y = 0; y < H; y++) {
        var cx = Math.round(R.river.x0 + R.river.amp * Math.sin(y / R.river.per + (R.river.ph || 0)));
        riverX[y] = cx;
        for (x = cx; x < cx + R.river.w; x++) if (inb(x, y)) { g[y][x] = 'w'; solid[y][x] = true; }
      }
    }

    /* Trilhas (polilinhas, 1 de largura) e praças. */
    function carve(x, y) { if (inb(x, y) && g[y][x] !== 'w') { g[y][x] = 'p'; reserve(x, y, 1); } }
    (R.trails || []).forEach(function (tr) {
      for (var i = 0; i + 1 < tr.length; i++) {
        var a = tr[i], b = tr[i + 1], sx = a[0] < b[0] ? 1 : -1, sy = a[1] < b[1] ? 1 : -1;
        for (x = a[0]; x !== b[0]; x += sx) carve(x, a[1]);
        for (y = a[1]; y !== b[1]; y += sy) carve(b[0], y);
        carve(b[0], b[1]);
      }
    });
    (R.plazas || []).forEach(function (p) { for (y = p.y; y < p.y + p.h; y++) for (x = p.x; x < p.x + p.w; x++) carve(x, y); });

    /* Ponte: atravessa o rio nas linhas indicadas. */
    var bridgeCells = [];
    if (R.river && R.bridge) {
      for (y = R.bridge.y1; y <= R.bridge.y2; y++) for (x = riverX[y]; x < riverX[y] + R.river.w; x++) bridgeCells.push([x, y]);
      if (bridgeBuilt) bridgeCells.forEach(function (c) { g[c[1]][c[0]] = 'b'; solid[c[1]][c[0]] = false; });
    }

    (R.houses || []).forEach(function (h) {
      var d = HOUSE[h.style] || HOUSE.cabin;
      for (var yy = h.y - 1; yy <= h.y + d.h; yy++) for (var xx = h.x - 1; xx <= h.x + d.w; xx++) if (inb(xx, yy)) keep[yy][xx] = true;
      for (yy = h.y + d.h - 2; yy < h.y + d.h; yy++) for (xx = h.x; xx < h.x + d.w; xx++) if (inb(xx, yy)) { solid[yy][xx] = true; if (g[yy][xx] === 'p') g[yy][xx] = 'g'; }
    });
    (R.fences || []).forEach(function (f) {
      for (var i = 0; i < f.len; i++) {
        var fx = f.dir === 'h' ? f.x + i : f.x, fy = f.dir === 'v' ? f.y + i : f.y;
        if (inb(fx, fy)) { solid[fy][fx] = true; keep[fy][fx] = true; }
      }
    });
    (R.objects || []).forEach(function (o) { reserve(o.x, o.y, 2); });
    if (R.start) reserve(R.start.x, R.start.y, 2);
    (R.clear || []).forEach(function (c) { for (var yy = c.y; yy < c.y + c.h; yy++) for (var xx = c.x; xx < c.x + c.w; xx++) if (inb(xx, yy)) keep[yy][xx] = true; });

    var exitCell = {};
    (R.exits || []).forEach(function (e) {
      var ex = e.side === 'W' ? 0 : W - 1;
      for (y = e.y1; y <= e.y2; y++) { exitCell[ex + ',' + y] = true; reserve(ex, y, 3); if (g[y][ex] === 'g') g[y][ex] = 'p'; }
    });

    /* Borda: árvores grandes em duas fileiras. */
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var edge = Math.min(x, y, W - 1 - x, H - 1 - y);
      if (edge === 0 && !exitCell[x + ',' + y]) solid[y][x] = true;
      if (edge <= 1 && !exitCell[x + ',' + y] && !(exitCell[(x < W / 2 ? 0 : W - 1) + ',' + y] && (x <= 1 || x >= W - 2)) && (x + y * 2) % 3 === (edge === 0 ? 0 : 1) && g[y][x] === 'g') {
        if (!keep[y][x] || edge === 0) { trees.push({ x: x, y: y, k: 'big' }); solid[y][x] = true; }
      }
    }
    /* Bosques por ruído: manchas densas com clareiras. */
    var dens = R.forest || 0.5, scale = 0.19, off = (R.seed || 1) * 7.3;
    for (y = 2; y < H - 2; y++) for (x = 2; x < W - 2; x++) {
      if (g[y][x] !== 'g' || keep[y][x] || solid[y][x]) continue;
      var n = noise(x * scale + off, y * scale + off, R.seed || 1), r = rand();
      if (n > 0.66 - dens * 0.3 && r < 0.62 && (x + y) % 2 === 0) { trees.push({ x: x, y: y, k: r < 0.08 ? 'big' : 'med' }); solid[y][x] = true; }
      else if (r < 0.03) { decor.push({ x: x, y: y, k: 'bush' }); solid[y][x] = true; }
      else if (r < 0.045) decor.push({ x: x, y: y, k: 'stump' });
      else if (r < 0.06 + (R.theme === 'forest' ? 0.03 : 0)) decor.push({ x: x, y: y, k: 'mush' });
      else if (r < 0.2) decor.push({ x: x, y: y, k: 'tuft' });
      else if (r < 0.26) decor.push({ x: x, y: y, k: 'flower' });
    }
    (R.objects || []).forEach(function (o) { if (o.solid !== false) solid[o.y][o.x] = true; });
    (R.props || []).forEach(function (o) { if (inb(o.x, o.y)) solid[o.y][o.x] = true; });

    return { W: W, H: H, g: g, solid: solid, trees: trees, decor: decor, houses: R.houses || [], fences: R.fences || [], props: R.props || [], riverX: riverX, bridgeCells: bridgeCells, HOUSE: HOUSE };
  }

  var api = { build: build, HOUSE: HOUSE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Maps = api;
})(typeof window !== 'undefined' ? window : this);
