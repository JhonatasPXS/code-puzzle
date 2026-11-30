/* Gera o mapa de uma região a partir da especificação (determinístico, com semente). */
(function (root) {
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* g: 'g' grama, 'p' trilha, 'w' água, 'b' ponte. solid[y][x]: bloqueia o jogador.
     Casas (3x3) e cercas também bloqueiam. trees/decor trazem o tipo para a arte. */
  function build(R, bridgeBuilt) {
    var W = R.w, H = R.h, rand = rng(R.seed || 1), g = [], solid = [], keep = [], trees = [], decor = [];
    var x, y;
    for (y = 0; y < H; y++) { g[y] = []; solid[y] = []; keep[y] = []; for (x = 0; x < W; x++) { g[y][x] = 'g'; solid[y][x] = false; keep[y][x] = false; } }

    function reserve(cx, cy, r) {
      for (var yy = cy - r; yy <= cy + r; yy++) for (var xx = cx - r; xx <= cx + r; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) keep[yy][xx] = true;
    }

    (R.paths || []).forEach(function (p) {
      for (var yy = Math.min(p.y1, p.y2); yy <= Math.max(p.y1, p.y2); yy++)
        for (var xx = Math.min(p.x1, p.x2); xx <= Math.max(p.x1, p.x2); xx++) { g[yy][xx] = 'p'; reserve(xx, yy, 1); }
    });

    if (R.river) {
      for (y = 0; y < H; y++) for (x = R.river.x; x < R.river.x + R.river.w; x++) { g[y][x] = 'w'; solid[y][x] = true; }
      if (bridgeBuilt && R.bridge) {
        for (y = R.bridge.y1; y <= R.bridge.y2; y++) for (x = R.bridge.x1; x <= R.bridge.x2; x++) { g[y][x] = 'b'; solid[y][x] = false; }
      }
    }

    (R.houses || []).forEach(function (h) {
      for (var yy = h.y; yy < h.y + 3; yy++) for (var xx = h.x; xx < h.x + 3; xx++) { solid[yy][xx] = true; keep[yy][xx] = true; }
      for (var ry = h.y - 1; ry <= h.y + 3; ry++) for (var rx = h.x - 1; rx <= h.x + 3; rx++) if (rx >= 0 && ry >= 0 && rx < W && ry < H) keep[ry][rx] = true;
    });
    (R.fences || []).forEach(function (f) {
      for (var i = 0; i < f.len; i++) {
        var fx = f.dir === 'h' ? f.x + i : f.x, fy = f.dir === 'v' ? f.y + i : f.y;
        solid[fy][fx] = true; keep[fy][fx] = true;
      }
    });

    (R.objects || []).forEach(function (o) { reserve(o.x, o.y, 2); });
    if (R.start) reserve(R.start.x, R.start.y, 2);

    var exitCell = {};
    (R.exits || []).forEach(function (e) {
      var ex = e.side === 'W' ? 0 : W - 1;
      for (y = e.y1; y <= e.y2; y++) { exitCell[ex + ',' + y] = true; reserve(ex, y, 3); }
    });

    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var border = x === 0 || y === 0 || x === W - 1 || y === H - 1;
      if (border && !exitCell[x + ',' + y]) { trees.push({ x: x, y: y, k: 'pine' }); solid[y][x] = true; }
    }

    var dens = R.treeDensity || 0.12, forest = R.theme === 'forest';
    for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) {
      if (g[y][x] !== 'g' || keep[y][x] || solid[y][x]) continue;
      var r = rand();
      if (r < dens) { trees.push({ x: x, y: y, k: 'pine' }); solid[y][x] = true; }
      else if (r < dens + 0.035) { decor.push({ x: x, y: y, k: 'bush' }); solid[y][x] = true; }
      else if (r < dens + 0.035 + (forest ? 0.05 : 0.02)) decor.push({ x: x, y: y, k: 'mush' });
      else if (r < dens + 0.035 + (forest ? 0.05 : 0.02) + 0.03) decor.push({ x: x, y: y, k: 'sprout' });
    }

    (R.objects || []).forEach(function (o) { if (o.solid !== false) solid[o.y][o.x] = true; });

    return { W: W, H: H, g: g, solid: solid, trees: trees, decor: decor, houses: R.houses || [], fences: R.fences || [] };
  }

  var api = { build: build };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Maps = api;
})(typeof window !== 'undefined' ? window : this);
