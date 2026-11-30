/* Mundo 3D (Three.js): terreno com colinas, céu, água, grama ao vento, visual toon (cel-shaded) com contorno.
   Modelos: KayKit (Kay Lousberg, CC0). O layout de cada região vem de Maps.build (grade de tiles), 1 tile = 2 unidades. */
(function (root) {
  var THREE = root.THREE, C = Content, t = I18n.t, pick = I18n.pick;
  var T = 2, PXT = 32;            /* unidades por tile; px "legados" por tile (save/minimapa) */
  var CHAR_H = 1.75;              /* altura do herói */

  function hash(x, y, s) { var h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(s | 0, 83492791)) >>> 0; return (h % 100000) / 100000; }
  function smooth(a) { return a * a * (3 - 2 * a); }
  function noise(x, y, s) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = smooth(x - xi), yf = smooth(y - yi);
    var a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  }
  function both(key, vars) {
    var o = {};
    ['pt', 'en'].forEach(function (l) { var s = I18n.STR[l][key]; Object.keys(vars || {}).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); }); o[l] = s; });
    return o;
  }

  /* ---------- Materiais toon ---------- */
  var GRAD = (function () {
    var d = new Uint8Array([70, 150, 210, 255]), tx = new THREE.DataTexture(d, 4, 1, THREE.RedFormat);
    tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.generateMipmaps = false; tx.needsUpdate = true; return tx;
  })();
  function toon(o) { return new THREE.MeshToonMaterial(Object.assign({ gradientMap: GRAD }, o || {})); }
  function toonify(obj, shadows) {
    obj.traverse(function (o) {
      if (!o.isMesh) return;
      var conv = function (m) { var n = toon({ color: m.color ? m.color.clone() : 0xffffff, map: m.map || null, transparent: !!m.transparent, opacity: m.opacity, alphaTest: m.alphaTest || 0, side: m.side }); return n; };
      o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
      o.castShadow = shadows !== false; o.receiveShadow = true;
    });
    return obj;
  }
  var OUTLINE = new THREE.MeshBasicMaterial({ color: 0x1c1424, side: THREE.BackSide });
  function outlineMat(w) {
    var m = OUTLINE.clone();
    m.onBeforeCompile = function (sh) { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * ' + w.toFixed(4) + ';'); };
    m.customProgramCacheKey = function () { return 'ol' + w.toFixed(4); };
    return m;
  }
  function addOutline(obj, w) {
    var list = []; obj.traverse(function (o) { if (o.isMesh && !o.userData.ol) list.push(o); });
    var mat = outlineMat(w);
    list.forEach(function (o) {
      var c;
      if (o.isSkinnedMesh) { c = new THREE.SkinnedMesh(o.geometry, mat); c.bind(o.skeleton, o.bindMatrix); }
      else c = new THREE.Mesh(o.geometry, mat);
      c.userData.ol = true; c.castShadow = false; c.receiveShadow = false; c.frustumCulled = false;
      o.add(c);
    });
  }

  /* Texto em sprite (rótulos, números flutuantes). */
  function textSprite(txt, opt) {
    opt = opt || {};
    var fs = opt.size || 44, cv = document.createElement('canvas'), c = cv.getContext('2d');
    c.font = 'bold ' + fs + 'px system-ui, sans-serif';
    var w = Math.ceil(c.measureText(txt).width) + 24, h = fs + 20;
    cv.width = w; cv.height = h; c.font = 'bold ' + fs + 'px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (opt.bg) { c.fillStyle = opt.bg; var r = h / 2; c.beginPath(); c.moveTo(r, 0); c.lineTo(w - r, 0); c.arc(w - r, r, r, -Math.PI / 2, Math.PI / 2); c.lineTo(r, h); c.arc(r, r, r, Math.PI / 2, -Math.PI / 2); c.fill(); }
    c.lineWidth = 7; c.strokeStyle = 'rgba(20,14,30,.9)'; c.strokeText(txt, w / 2, h / 2 + 2);
    c.fillStyle = opt.color || '#fff6d8'; c.fillText(txt, w / 2, h / 2 + 2);
    var tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
    var k = (opt.h || 0.5) / h; sp.scale.set(w * k, h * k, 1); sp.renderOrder = 10;
    return sp;
  }
  var GLOW_TEX = (function () {
    var cv = document.createElement('canvas'); cv.width = cv.height = 64; var c = cv.getContext('2d');
    var g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64); var tx = new THREE.CanvasTexture(cv); return tx;
  })();
  function glow(color, size) {
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, color: color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    sp.scale.set(size, size, 1); return sp;
  }

  /* ---------- Carregamento ---------- */
  var ASSETS = {}, CLIPS = {};
  var CHARS = { smith: 'Knight', bug: 'Skeleton_Minion', glitch: 'Skeleton_Rogue', fork: 'Skeleton_Rogue', loop: 'Skeleton_Mage', nullptr: 'Skeleton_Warrior' };
  function loadAll(onProg) {
    var loader = new THREE.GLTFLoader(); loader.setMeshoptDecoder(THREE.MeshoptDecoder);
    var files = ['env', 'anims'].concat(Object.keys(CHARS).map(function (k) { return CHARS[k]; })).filter(function (v, i, a) { return a.indexOf(v) === i; });
    var done = 0;
    return Promise.all(files.map(function (f) {
      return new Promise(function (res, rej) {
        loader.load('assets/3d/' + f + '.glb?v=1', function (g) { ASSETS[f] = g; done++; onProg(done / files.length); res(); }, undefined, rej);
      });
    })).then(function () { ASSETS.anims.animations.forEach(function (a) { CLIPS[a.name] = a; }); });
  }
  /* Modelo do pacote de cenário, normalizado: base no chão, centralizado, altura h (ou largura w). */
  var envCache = {};
  function envProto(name) {
    if (envCache[name]) return envCache[name];
    var src = ASSETS.env.scene.getObjectByName(name);
    var g = src.clone(true); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1);
    toonify(g);
    var box = new THREE.Box3().setFromObject(g), sz = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
    var wrap = new THREE.Group(); g.position.set(-ctr.x, -box.min.y, -ctr.z); wrap.add(g);
    envCache[name] = { obj: wrap, size: sz };
    return envCache[name];
  }
  function envModel(name, o) {
    var p = envProto(name), k = o.h ? o.h / p.size.y : o.w / Math.max(p.size.x, p.size.z);
    var m = p.obj.clone(true); m.scale.setScalar(k); return m;
  }
  /* Instâncias de um modelo de cenário (árvores, pedras, flores...). */
  function instanced(name, list, parent) {
    if (!list.length) return;
    var p = envProto(name); p.obj.updateMatrixWorld(true);
    p.obj.traverse(function (o) {
      if (!o.isMesh) return;
      var im = new THREE.InstancedMesh(o.geometry, o.material, list.length), m = new THREE.Matrix4();
      list.forEach(function (it, i) {
        var k = it.h / p.size.y, base = new THREE.Matrix4().compose(new THREE.Vector3(it.x, it.y, it.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), it.r || 0), new THREE.Vector3(k * (it.sx || 1), k, k * (it.sx || 1)));
        m.multiplyMatrices(base, o.matrixWorld); im.setMatrixAt(i, m);
      });
      im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere();
      parent.add(im);
    });
  }
  /* Personagem animado (clone com esqueleto próprio). */
  function makeChar(key, h, tint) {
    if (root.Chars3D && root.Chars3D.has(key)) {       /* personagens gerados por código (js/chars3d.js) */
      var pc = root.Chars3D.make(key), pw = new THREE.Group(); pc.obj.scale.setScalar(h / CHAR_H); pw.add(pc.obj);
      return { obj: pw, model: pc.obj, mixer: { update: pc.update }, play: pc.play, speed: pc.speed };
    }
    var g = ASSETS[CHARS[key]], obj = THREE.SkeletonUtils.clone(g.scene);
    toonify(obj);
    if (tint) obj.traverse(function (o) { if (o.isMesh) { var ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(function (m) { m.emissive = new THREE.Color(tint); m.emissiveIntensity = 0.38; }); } });
    var box = new THREE.Box3().setFromObject(obj), k = h / (box.max.y - box.min.y);
    obj.scale.setScalar(k);
    addOutline(obj, 0.018 / k * (h / CHAR_H) * 0.9);
    var wrap = new THREE.Group(); wrap.add(obj);
    var mixer = new THREE.AnimationMixer(obj), acts = {}, cur = null;
    function act(name) { if (!acts[name] && CLIPS[name]) acts[name] = mixer.clipAction(CLIPS[name]); return acts[name]; }
    return {
      obj: wrap, model: obj, mixer: mixer,
      play: function (name, fade, once) {
        var a = act(name); if (!a) return; if (cur === a && !once) return;
        a.reset(); a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = !!once; a.enabled = true; a.setEffectiveWeight(1);
        if (cur && cur !== a) cur.crossFadeTo(a, fade == null ? 0.2 : fade, false);
        a.play(); cur = a;
      },
      speed: function (s) { if (cur) cur.timeScale = s; }
    };
  }

  /* ---------- Terreno ---------- */
  function buildHeights(M, R) {
    var W = M.W, H = M.H, x, y, seed = R.seed || 1, mountain = R.theme === 'mountain';
    var flat = [], wat = [], hraw = [];
    for (y = 0; y < H; y++) { flat[y] = []; wat[y] = []; hraw[y] = []; for (x = 0; x < W; x++) {
      var c = M.g[y][x]; flat[y][x] = c === 'p' || c === 'b' ? 1 : 0; wat[y][x] = c === 'w' ? 1 : 0;
      hraw[y][x] = (noise(x * 0.1 + 3, y * 0.1 + 7, seed) - 0.5) * (mountain ? 6 : 3.4) + (noise(x * 0.26, y * 0.26, seed + 5) - 0.5) * 1.1;
    } }
    function mark(cx, cy, r) { for (var yy = cy - r; yy <= cy + r; yy++) for (var xx = cx - r; xx <= cx + r; xx++) if (yy >= 0 && xx >= 0 && yy < H && xx < W) flat[yy][xx] = 1; }
    R.objects.forEach(function (o) { mark(o.x, o.y, o.type === 'node' ? 0 : 1); });
    if (R.start) mark(R.start.x, R.start.y, 2);
    M.houses.forEach(function (h) { var d = M.HOUSE[h.style] || M.HOUSE.cabin; for (var yy = h.y + d.h - 3; yy < h.y + d.h; yy++) for (var xx = h.x; xx < h.x + d.w; xx++) mark(xx, yy, 0); });
    function blur(a, n) {
      for (var k = 0; k < n; k++) {
        var b = [];
        for (var yy = 0; yy < H; yy++) { b[yy] = []; for (var xx = 0; xx < W; xx++) {
          var s = 0, m = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var ny = Math.min(H - 1, Math.max(0, yy + dy)), nx = Math.min(W - 1, Math.max(0, xx + dx)); s += a[ny][nx]; m++; }
          b[yy][xx] = s / m;
        } }
        a = b;
      }
      return a;
    }
    var fl = blur(flat, 2), wb = blur(wat, 1), hs = [];
    for (y = 0; y < H; y++) { hs[y] = []; for (x = 0; x < W; x++) {
      var edge = Math.min(x, y, W - 1 - x, H - 1 - y), rim = edge < 3 ? (3 - edge) * (mountain ? 1.6 : 1.0) : 0;
      if (M.g[y][x] === 'p' && edge < 3) rim *= 0.15;
      var v = hraw[y][x] * (1 - Math.min(1, fl[y][x] * 1.6)) + rim;
      v = v * (1 - wb[y][x]) - wb[y][x] * 1.3;
      hs[y][x] = v;
    } }
    hs = blur(hs, 1);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (!wat[y][x] && wb[y][x] < 0.3) hs[y][x] = Math.max(hs[y][x], -0.12);
    return { hs: hs, pathB: blur(flat.map(function (r, yy) { return r.map(function (_, xx) { return M.g[yy][xx] === 'p' || M.g[yy][xx] === 'b' ? 1 : 0; }); }), 1), watB: wb };
  }
  function sampler(HT, W, H) {
    return function (wx, wz) {
      var tx = wx / T - 0.5, ty = wz / T - 0.5, x0 = Math.floor(tx), y0 = Math.floor(ty), fx = tx - x0, fy = ty - y0;
      function g(a, b) { a = Math.min(W - 1, Math.max(0, a)); b = Math.min(H - 1, Math.max(0, b)); return HT[b][a]; }
      return g(x0, y0) * (1 - fx) * (1 - fy) + g(x0 + 1, y0) * fx * (1 - fy) + g(x0, y0 + 1) * (1 - fx) * fy + g(x0 + 1, y0 + 1) * fx * fy;
    };
  }
  var PAL = {
    meadow: { g1: 0x9ad957, g2: 0x6cbb45, path: 0xe2c48f, sand: 0xeedfa8, low: 0x6b9b6a, blade1: 0x6cb33f, blade2: 0xd4f27a, sky1: 0x3d8fe6, sky2: 0xcbeaff, fog: 0xcfe9ff },
    fields: { g1: 0xd6c55c, g2: 0xa9c24e, path: 0xe8cf95, sand: 0xf0e2ad, low: 0x7aa070, blade1: 0xc9a83e, blade2: 0xfff09a, sky1: 0x4a9cf0, sky2: 0xffe8c0, fog: 0xfbe2b8 },
    forest: { g1: 0x5fae4a, g2: 0x3f8a3c, path: 0xc9a675, sand: 0xd7c690, low: 0x557d5d, blade1: 0x2f7a2c, blade2: 0x9fd85a, sky1: 0x3a7fd0, sky2: 0xc4e4f0, fog: 0xb9dcd8 },
    mountain: { g1: 0x8fa88a, g2: 0x6d8a78, path: 0xbdb5a6, sand: 0xd2ccbc, low: 0x6f7f86, blade1: 0x5f8a50, blade2: 0xc8d8a0, sky1: 0x5f8fe0, sky2: 0xe8f0fa, fog: 0xe4ecf6 },
    tower: { g1: 0x7fb08e, g2: 0x5a8a80, path: 0xbab2d6, sand: 0xd8d0e8, low: 0x6a6f9a, blade1: 0x4f8a72, blade2: 0xa8e8cc, sky1: 0x4b3fa0, sky2: 0xf6b8d4, fog: 0xdcc4e6 }
  };

  /* ---------- Cena ---------- */
  function World() {
    var self = this;
    this.ready = false; this.player = { x: 0, y: 0 }; this.its = []; this.foes = []; this.fx = []; this.nearest = null; this.actKey = '?';
    var el = document.getElementById('game');
    var r = this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    r.setSize(el.clientWidth || innerWidth, el.clientHeight || innerHeight);
    r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(r.domElement);
    root.game = { canvas: r.domElement, renderer: { gl: r.getContext() } };
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, (el.clientWidth || innerWidth) / (el.clientHeight || innerHeight), 0.1, 400);
    this.cam = { yaw: 0.6, pitch: 0.5, dist: 11, tYaw: 0.6, tPitch: 0.5, tDist: 11 };
    this.clock = new THREE.Clock();
    window.addEventListener('resize', function () { self.resize(); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { self.resize(); }, 200); });
    setInterval(function () { self.resize(); }, 800);
    this.bindCamera(r.domElement);
  }
  World.prototype.resize = function () {
    var el = document.getElementById('game'), w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight;
    if (this._sz === w + 'x' + h) return; this._sz = w + 'x' + h;
    this.renderer.setSize(w, h); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.cam.tDist = Math.max(this.cam.tDist, w < h ? 11 : 9);
  };
  /* Arrastar fora do joystick gira a câmera; pinça (dois dedos) aproxima/afasta. */
  World.prototype.bindCamera = function (cv) {
    var self = this, pts = {}, pinch0 = 0;
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', function (e) { pts[e.pointerId] = { x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    cv.addEventListener('pointermove', function (e) {
      var p = pts[e.pointerId]; if (!p) return;
      var ids = Object.keys(pts);
      if (ids.length >= 2) {
        p.x = e.clientX; p.y = e.clientY;
        var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch0) self.cam.tDist = Math.max(5, Math.min(18, self.cam.tDist * pinch0 / d)); pinch0 = d; return;
      }
      var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      self.cam.tYaw -= dx * 0.0065; self.cam.tPitch = Math.max(0.12, Math.min(1.15, self.cam.tPitch + dy * 0.005));
    });
    function up(e) { delete pts[e.pointerId]; pinch0 = 0; }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) { self.cam.tDist = Math.max(5, Math.min(18, self.cam.tDist * (e.deltaY > 0 ? 1.1 : 0.9))); e.preventDefault(); }, { passive: false });
  };

  World.prototype.clear = function () {
    if (this.root) {
      this.scene.remove(this.root);
      (this.disp || []).forEach(function (d) { try { d.dispose(); } catch (e) {} });
    }
    this.disp = []; this.its = []; this.foes = []; this.fx = []; this.npcs = []; this.mixers = [];
    this.root = new THREE.Group(); this.scene.add(this.root);
  };
  World.prototype.track = function (o) { this.disp.push(o); return o; };

  World.prototype.load = function (regionId, spawn) {
    var self = this, St = G.state, R = C.REGIONS[regionId];
    this.ready = false; this.clear();
    this.R = R; St.region = R.id; G.world = this; this.leaving = false;
    this.built = !!St.bridge[R.id];
    var M = this.map = Maps.build(R, this.built), W = M.W, H = M.H, P = PAL[R.theme] || PAL.meadow, root3 = this.root;
    var HB = buildHeights(M, R); this.hAt = sampler(HB.hs, W, H);
    var hAt = this.hAt;

    /* Céu em gradiente + neblina + luzes */
    this.scene.fog = new THREE.Fog(P.fog, 38, 120);
    var sky = new THREE.Mesh(this.track(new THREE.SphereGeometry(250, 24, 12)), this.track(new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(P.sky1) }, bot: { value: new THREE.Color(P.sky2) } },
      vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vp; void main(){ float h = clamp(vp.y*1.6+0.05,0.,1.); vec3 c = mix(bot, top, pow(h,0.7)); float s = pow(max(dot(vp, normalize(vec3(0.5,0.45,-0.6))),0.),220.); gl_FragColor = vec4(c + vec3(1.,.95,.8)*s*1.4, 1.); }'
    })));
    sky.renderOrder = -1; root3.add(sky); this.sky = sky;
    root3.add(new THREE.HemisphereLight(0xdff0ff, 0x6f8a4a, 1.15));
    var sun = this.sun = new THREE.DirectionalLight(0xfff0d0, 2.3);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    var sc = sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 90; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
    root3.add(sun); root3.add(sun.target);

    /* Terreno com cores por vértice */
    var SEG = 2, MG = 16, geo = this.track(new THREE.PlaneGeometry((W + MG * 2) * T, (H + MG * 2) * T, (W + MG * 2) * SEG, (H + MG * 2) * SEG));
    geo.rotateX(-Math.PI / 2); geo.translate(W * T / 2, 0, H * T / 2);
    var hExt = this.hExt = function (x, z) {
      var dx = Math.max(0, -x, x - W * T), dz = Math.max(0, -z, z - H * T), d = Math.hypot(dx, dz);
      var h = hAt(Math.min(W * T, Math.max(0, x)), Math.min(H * T, Math.max(0, z)));
      return d ? h + d * 0.32 + (noise(x * 0.08, z * 0.08, 77) - 0.4) * d * 0.25 : h;
    };
    var pos = geo.attributes.position, cols = new Float32Array(pos.count * 3), cA = new THREE.Color(), cB = new THREE.Color(), cP = new THREE.Color(P.path), cS = new THREE.Color(P.sand), cL = new THREE.Color(P.low);
    var pB = sampler(HB.pathB, W, H), wB = sampler(HB.watB, W, H);
    for (var i = 0; i < pos.count; i++) {
      var vx = pos.getX(i), vz = pos.getZ(i), h = hExt(vx, vz), inside = vx >= 0 && vz >= 0 && vx <= W * T && vz <= H * T; pos.setY(i, h);
      var n = noise(vx * 0.12, vz * 0.12, 11) * 0.7 + noise(vx * 0.5, vz * 0.5, 12) * 0.3;
      cA.set(P.g1).lerp(cB.set(P.g2), smooth(Math.min(1, Math.max(0, n * 1.4 - 0.2))));
      if (inside) {
        var pv = Math.min(1, pB(vx, vz) * 1.5); if (pv > 0.05) cA.lerp(cP, smooth(pv));
        var wv = wB(vx, vz); if (wv > 0.05) cA.lerp(cS, Math.min(1, wv * 2.2));
      }
      if (h < -0.6) cA.lerp(cL, Math.min(1, (-0.6 - h)));
      if (R.theme === 'mountain' && h > 1.4) cA.lerp(cB.set(0xf4f7fb), Math.min(1, (h - 1.4) * 0.8));
      cols[i * 3] = cA.r; cols[i * 3 + 1] = cA.g; cols[i * 3 + 2] = cA.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); geo.computeVertexNormals();
    var ground = new THREE.Mesh(geo, this.track(toon({ vertexColors: true }))); ground.receiveShadow = true; root3.add(ground);

    /* Água */
    if (M.g.some(function (row) { return row.indexOf('w') >= 0; })) {
      var wg = this.track(new THREE.PlaneGeometry(W * T, H * T, 1, 1)); wg.rotateX(-Math.PI / 2); wg.translate(W * T / 2, -0.42, H * T / 2);
      var wm = this.track(new THREE.MeshToonMaterial({ color: 0x4cc0e8, gradientMap: GRAD, transparent: true, opacity: 0.82 }));
      var water = new THREE.Mesh(wg, wm); water.receiveShadow = true; root3.add(water); this.water = water;
    }

    /* Grama ao vento (instâncias) */
    this.grass(M, P, hAt);

    /* Árvores (instanciadas) */
    var treeSets = { forest: ['trees_B_large', 'trees_A_large', 'tree_single_B'], mountain: ['tree_single_B', 'trees_B_medium', 'trees_A_medium'], fields: ['trees_A_medium', 'tree_single_A', 'trees_A_small'], tower: ['trees_B_medium', 'tree_single_B', 'tree_single_A'] }[R.theme] || ['trees_A_medium', 'tree_single_A', 'trees_A_large'];
    var bins = {}; treeSets.forEach(function (n) { bins[n] = []; });
    var treeCell = this.treeCell = {};
    M.trees.forEach(function (tr) {
      treeCell[tr.x + ',' + tr.y] = 1;
      var k = hash(tr.x, tr.y, 3), name = tr.k === 'big' ? treeSets[0] : treeSets[1 + (k > 0.5 ? 1 : 0)];
      var wx = (tr.x + 0.5) * T + (hash(tr.x, tr.y, 8) - 0.5) * 0.8, wz = (tr.y + 0.5) * T + (hash(tr.x, tr.y, 9) - 0.5) * 0.8;
      bins[name].push({ x: wx, y: hAt(wx, wz) - 0.15, z: wz, h: (tr.k === 'big' ? 6.2 : 4.3) * (0.85 + k * 0.35), r: k * 6.28 });
    });
    Object.keys(bins).forEach(function (n) { instanced(n, bins[n], root3); });
    /* Montanhas ao redor (cenário distante) */
    var ring = [];
    for (var a = 0; a < 16; a++) {
      var ang = a / 16 * Math.PI * 2, rr = Math.max(W, H) * T * 0.75 + hash(a, 1, 4) * 14;
      var mx0 = W * T / 2 + Math.cos(ang) * rr, mz0 = H * T / 2 + Math.sin(ang) * rr;
      ring.push({ x: mx0, y: hExt(mx0, mz0) - 2, z: mz0, h: 18 + hash(a, 2, 5) * 18, r: hash(a, 3, 6) * 6, sx: 1.3 });
    }
    instanced(R.theme === 'mountain' ? 'mountain_C' : 'mountain_A_grass_trees', ring.filter(function (_, i) { return i % 2 === 0; }), root3);
    instanced('mountain_B_grass', ring.filter(function (_, i) { return i % 2 === 1; }), root3);
    /* Nuvens */
    this.clouds = [];
    for (var ci = 0; ci < 9; ci++) {
      var cl = envModel(ci % 2 ? 'cloud_big' : 'cloud_small', { w: 10 + hash(ci, 1, 2) * 10 });
      cl.traverse(function (o) { if (o.isMesh) { o.castShadow = false; o.material = toon({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25 }); } });
      cl.position.set(hash(ci, 2, 3) * W * T, 22 + hash(ci, 3, 4) * 10, hash(ci, 4, 5) * H * T); cl.userData.sp = 0.4 + hash(ci, 5, 6) * 0.6;
      root3.add(cl); this.clouds.push(cl);
    }

    /* Decoração: arbustos, tocos, cogumelos, flores */
    var bush = [], mush = [], flowers = [];
    M.decor.forEach(function (d) {
      var wx = (d.x + 0.5) * T, wz = (d.y + 0.5) * T;
      if (d.k === 'bush') bush.push({ x: wx, y: hAt(wx, wz) - 0.1, z: wz, h: 1.6, r: hash(d.x, d.y, 2) * 6 });
      else if (d.k === 'mush') mush.push([wx, wz]);
      else if (d.k === 'flower' || d.k === 'tuft') flowers.push([wx, wz, d.k]);
    });
    instanced('trees_A_small', bush, root3);
    this.flowersMesh(flowers, mush, hAt);

    /* Casas e cercas */
    var HSTY = R.houseSet || { cabin: ['building_home_A_blue', 'building_tavern_red', 'building_home_A_yellow'], hut: ['building_home_B_red', 'building_home_B_green'], dome: ['building_windmill_yellow', 'building_tower_A_blue', 'building_church_blue'] };
    M.houses.forEach(function (hh, i) {
      var d = M.HOUSE[hh.style] || M.HOUSE.cabin, list = HSTY[hh.style] || HSTY.cabin, name = list[i % list.length];
      var cx = (hh.x + d.w / 2) * T, cz = (hh.y + d.h - 1) * T;
      var m = envModel(name, { w: d.w * T * 0.95 }); m.position.set(cx, hAt(cx, cz) - 0.1, cz); m.rotation.y = Math.PI; root3.add(m);
    });
    (M.fences || []).forEach(function (f) {
      for (var k2 = 0; k2 < f.len; k2++) {
        var fx = (f.dir === 'h' ? f.x + k2 : f.x) + 0.5, fz = (f.dir === 'v' ? f.y + k2 : f.y) + 0.5;
        var fm = envModel('fence_wood_straight', { h: 0.9 }); fm.position.set(fx * T, hAt(fx * T, fz * T), fz * T); if (f.dir === 'v') fm.rotation.y = Math.PI / 2; root3.add(fm);
      }
    });
    if (this.built && M.bridgeCells.length) this.buildBridge(M);

    /* Objetos interativos */
    var self2 = this;
    R.objects.forEach(function (o) { self2.makeObject(o); });
    this.refreshStones();

    /* Saídas: colunas de luz nas bordas */
    (R.exits || []).forEach(function (e) {
      var ex = e.side === 'W' ? 0.3 : W - 0.3, ez = (e.y1 + e.y2 + 1) / 2;
      var col = new THREE.Mesh(self2.track(new THREE.CylinderGeometry(1.6, 1.6, 6, 16, 1, true)), self2.track(new THREE.MeshBasicMaterial({ color: e.to ? 0xfff2b0 : 0x9aa7c4, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
      col.position.set(ex * T, hAt(ex * T, ez * T) + 3, ez * T); root3.add(col);
      var nm = e.to ? '➜ ' + pick(C.REGIONS[e.to].name) : '🚧'; var lb = textSprite(nm, { h: 0.7, bg: 'rgba(20,14,40,.55)' }); lb.position.set(ex * T + (e.side === 'W' ? 2 : -2), hAt(ex * T, ez * T) + 3.2, ez * T); root3.add(lb);
    });

    /* Jogador */
    var hero = this.hero = makeChar('hero', CHAR_H); root3.add(hero.obj); this.mixers.push(hero.mixer); hero.play('Idle');
    var sh = new THREE.Mesh(this.track(new THREE.CircleGeometry(0.55, 20)), this.track(new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false })));
    sh.rotation.x = -Math.PI / 2; root3.add(sh); this.heroShadow = sh;
    var px, pz;
    if (spawn && spawn.px != null) { px = spawn.px / PXT * T; pz = spawn.py / PXT * T; }
    else if (spawn) { px = (spawn.x + 0.5) * T; pz = (spawn.y + 0.5) * T; }
    else if (St.pos && St.region === R.id) { px = St.pos.x / PXT * T; pz = St.pos.y / PXT * T; }
    else { px = (R.start.x + 0.5) * T; pz = (R.start.y + 0.5) * T; }
    if (this.blockedW(px, pz)) { px = (R.start.x + 0.5) * T; pz = (R.start.y + 0.5) * T; }
    hero.obj.position.set(px, hAt(px, pz), pz);
    this.syncPlayer();
    this.cam.yaw = this.cam.tYaw = (R.camYaw != null ? R.camYaw : 0.6);

    /* Partículas de pólen / vaga-lumes */
    var pg = this.track(new THREE.BufferGeometry()), np = 140, pp = new Float32Array(np * 3);
    for (var q = 0; q < np; q++) { pp[q * 3] = Math.random() * W * T; pp[q * 3 + 1] = 0.6 + Math.random() * 4; pp[q * 3 + 2] = Math.random() * H * T; }
    pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    this.pollen = new THREE.Points(pg, this.track(new THREE.PointsMaterial({ color: R.theme === 'forest' ? 0xd8ff8a : 0xfff4c0, size: 0.13, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })));
    root3.add(this.pollen);

    this.spawnEnemies();
    /* Bússola */
    var arrow = this.arrow = new THREE.Mesh(this.track(new THREE.ConeGeometry(0.22, 0.6, 12)), this.track(new THREE.MeshBasicMaterial({ color: 0xffd45e })));
    arrow.rotation.x = Math.PI / 2; arrow.visible = false; root3.add(arrow);

    Minimap.init(G, M, R);
    document.getElementById('act').hidden = true;
    this.ready = true;
    G.refreshHud();
    if (!St.seen['region_' + R.id]) { St.seen['region_' + R.id] = true; UI.toast('📍 ' + pick(R.name) + (R.nation ? ' · ' + pick(R.nation) : '')); }
    G.saveNow(); this.lastSave = 0;
  };

  World.prototype.grass = function (M, P, hAt) {
    var spots = [], x, y, k;
    for (y = 1; y < M.H - 1; y++) for (x = 1; x < M.W - 1; x++) {
      if (M.g[y][x] !== 'g' || M.solid[y][x]) continue;
      for (k = 0; k < 14; k++) spots.push([(x + hash(x, y, k * 3 + 1)) * T, (y + hash(x, y, k * 3 + 2)) * T, hash(x, y, k * 3 + 3)]);
    }
    if (!spots.length) return;
    var g = this.track(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.045, 0, 0, 0.045, 0, 0, 0, 1, 0.02, -0.045, 0, 0, 0, 1, 0.02, 0.045, 0, 0], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1, 0, 0, 0.5, 1, 1, 0], 2));
    var mat = this.track(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }));
    var u = this.grassU = { time: { value: 0 }, c1: { value: new THREE.Color(P.blade1) }, c2: { value: new THREE.Color(P.blade2) } };
    mat.onBeforeCompile = function (sh) {
      sh.uniforms.time = u.time; sh.uniforms.c1 = u.c1; sh.uniforms.c2 = u.c2;
      sh.vertexShader = 'uniform float time; varying float vh;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n vh = position.y; vec4 wp = instanceMatrix * vec4(0.,0.,0.,1.); float w = sin(time*1.8 + wp.x*0.35 + wp.z*0.25)*0.18 + sin(time*3.1+wp.x)*0.05; transformed.x += w*position.y; transformed.z += w*0.6*position.y;');
      sh.fragmentShader = 'uniform vec3 c1; uniform vec3 c2; varying float vh;\n' + sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( mix(c1, c2, vh) * diffuse, opacity );');
    };
    var im = new THREE.InstancedMesh(g, mat, spots.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
    spots.forEach(function (s, i) {
      var hgt = 0.2 + s[2] * 0.3; q.setFromAxisAngle(up, s[2] * 31); sc.set(1, hgt, 1); v.set(s[0], hAt(s[0], s[1]) - 0.02, s[1]);
      m.compose(v, q, sc); im.setMatrixAt(i, m); col.setScalar(0.85 + s[2] * 0.3); im.setColorAt(i, col);
    });
    im.receiveShadow = true; im.frustumCulled = false; this.root.add(im);
  };
  World.prototype.flowersMesh = function (flowers, mush, hAt) {
    var cols = [0xffffff, 0xffd84a, 0xff8ab8, 0xb58cff, 0xff6b5a];
    var g = this.track(new THREE.IcosahedronGeometry(0.12, 0)), mat = this.track(toon({ color: 0xffffff }));
    var list = [];
    flowers.forEach(function (f) { var n = f[2] === 'flower' ? 6 : 2; for (var i = 0; i < n; i++) list.push([f[0] + (Math.random() - 0.5) * 1.6, f[1] + (Math.random() - 0.5) * 1.6]); });
    if (list.length) {
      var im = new THREE.InstancedMesh(g, mat, list.length), m = new THREE.Matrix4(), c = new THREE.Color();
      list.forEach(function (p, i) { m.makeTranslation(p[0], hAt(p[0], p[1]) + 0.3 + Math.random() * 0.15, p[1]); im.setMatrixAt(i, m); im.setColorAt(i, c.set(cols[i % cols.length])); });
      this.root.add(im);
    }
    var self = this;
    mush.forEach(function (p) {
      var gr = new THREE.Group(), st = new THREE.Mesh(self.track(new THREE.CylinderGeometry(0.06, 0.08, 0.25, 6)), self.track(toon({ color: 0xf3e6cc })));
      var cap = new THREE.Mesh(self.track(new THREE.SphereGeometry(0.18, 8, 6, 0, 6.3, 0, 1.6)), self.track(toon({ color: 0xe2483b })));
      st.position.y = 0.12; cap.position.y = 0.22; gr.add(st); gr.add(cap); gr.position.set(p[0], hAt(p[0], p[1]), p[1]); self.root.add(gr);
    });
  };
  World.prototype.buildBridge = function (M) {
    var self = this, xs = M.bridgeCells.map(function (c) { return c[0]; }), ys = M.bridgeCells.map(function (c) { return c[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs) + 1, y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys) + 1;
    var wood = this.track(toon({ color: 0xa8743f })), dark = this.track(toon({ color: 0x6e4524 }));
    var g = new THREE.Group(), len = (x1 - x0 + 2) * T, wid = (y1 - y0) * T;
    for (var i = 0; i < (x1 - x0 + 2) * 3; i++) {
      var pl = new THREE.Mesh(this.track(new THREE.BoxGeometry(T / 3 - 0.06, 0.16, wid + 0.4)), i % 2 ? wood : dark);
      pl.position.set(-len / 2 + (i + 0.5) * T / 3, 0.05 + Math.sin(i / ((x1 - x0 + 2) * 3 - 1) * Math.PI) * 0.35, 0); pl.castShadow = pl.receiveShadow = true; g.add(pl);
    }
    [-1, 1].forEach(function (s) {
      var rail = new THREE.Mesh(self.track(new THREE.BoxGeometry(len, 0.12, 0.12)), dark); rail.position.set(0, 0.95, s * (wid / 2 + 0.15)); g.add(rail);
      for (var k = 0; k <= 4; k++) { var post = new THREE.Mesh(self.track(new THREE.BoxGeometry(0.14, 1, 0.14)), dark); post.position.set(-len / 2 + k * len / 4, 0.5, s * (wid / 2 + 0.15)); g.add(post); }
    });
    g.position.set((x0 + x1) / 2 * T, Math.max(this.hAt((x0 - 1) * T, (y0 + y1) / 2 * T), -0.2), (y0 + y1) / 2 * T);
    this.root.add(g); this.bridgeMesh = g;
  };

  /* ---------- Objetos ---------- */
  World.prototype.makeObject = function (o) {
    var self = this, hAt = this.hAt, wx = (o.x + 0.5) * T, wz = (o.y + 0.5) * T, y0 = hAt(wx, wz), it = { o: o, wx: wx, wz: wz };
    var g = new THREE.Group(); g.position.set(wx, y0, wz);
    if (o.type === 'stone') {
      var base = new THREE.Mesh(this.track(new THREE.CylinderGeometry(1.0, 1.15, 0.35, 6)), this.track(toon({ color: 0x8b93a8 }))); base.position.y = 0.17;
      var ob = new THREE.Mesh(this.track(new THREE.CylinderGeometry(0.32, 0.55, 2.4, 4)), this.track(toon({ color: 0x5b6684 }))); ob.position.y = 1.5; ob.rotation.y = Math.PI / 4;
      var ring = new THREE.Mesh(this.track(new THREE.TorusGeometry(0.95, 0.06, 6, 30)), this.track(new THREE.MeshBasicMaterial({ color: 0x6fe4ff }))); ring.rotation.x = Math.PI / 2; ring.position.y = 0.4;
      var cr = new THREE.Mesh(this.track(new THREE.OctahedronGeometry(0.38, 0)), this.track(new THREE.MeshToonMaterial({ color: 0x6fe4ff, emissive: 0x2aa6d8, emissiveIntensity: 0.9, gradientMap: GRAD }))); cr.position.y = 3.2;
      var beam = new THREE.Mesh(this.track(new THREE.CylinderGeometry(0.25, 0.6, 16, 12, 1, true)), this.track(new THREE.MeshBasicMaterial({ color: 0x8fefff, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }))); beam.position.y = 8;
      var gl = glow(0x8fefff, 2.4); gl.position.y = 3.2;
      [base, ob].forEach(function (m) { m.castShadow = m.receiveShadow = true; });
      g.add(base); g.add(ob); g.add(ring); g.add(cr); g.add(beam); g.add(gl);
      addOutline(ob, 0.04);
      it.cr = cr; it.ring = ring; it.beam = beam; it.gl = gl;
      var i = this.R.order.indexOf(o.id); var num = textSprite(String(i + 1), { h: 0.55, bg: 'rgba(20,14,40,.7)' }); num.position.y = 4.15; g.add(num); it.num = num;
    } else if (o.type === 'crystal') {
      var c2 = new THREE.Mesh(this.track(new THREE.OctahedronGeometry(1.1, 0)), this.track(new THREE.MeshToonMaterial({ color: 0xff8ae8, emissive: 0xc13fd0, emissiveIntensity: 0.8, gradientMap: GRAD })));
      c2.scale.y = 1.6; c2.position.y = 2.8; addOutline(c2, 0.05);
      var pd = new THREE.Mesh(this.track(new THREE.CylinderGeometry(1.4, 1.7, 0.6, 8)), this.track(toon({ color: 0xcfc6b6 }))); pd.position.y = 0.3; pd.castShadow = pd.receiveShadow = true;
      var gg = glow(0xff9af0, 5); gg.position.y = 2.8;
      g.add(pd); g.add(c2); g.add(gg); it.cr = c2; it.gl = gg; this.crystalIt = it;
    } else if (o.type === 'npc') {
      var key = (root.Chars3D && root.Chars3D.has(o.id)) || CHARS[o.id] ? o.id : 'ada';
      var ch = makeChar(key, CHAR_H * 1.02); g.add(ch.obj); this.mixers.push(ch.mixer); ch.play('Idle'); it.ch = ch;
      var nm = textSprite(o.name, { h: 0.42, color: '#ffe08a' }); nm.position.y = 2.35; g.add(nm);
      var mk = textSprite('💬', { h: 0.55 }); mk.position.y = 2.85; g.add(mk); it.mk = mk;
    } else if (o.type === 'shop') {
      var st = envModel('building_market_red', { w: 3.4 }); st.position.set(0, 0, -1.2); g.add(st);
      var bit = makeChar('bit', CHAR_H); bit.obj.position.set(0.9, 0, 0.3); g.add(bit.obj); this.mixers.push(bit.mixer); bit.play('Idle'); it.ch = bit;
      var lb = textSprite('🛒 ' + t('shop'), { h: 0.45, bg: 'rgba(40,20,10,.6)' }); lb.position.y = 3.3; g.add(lb);
    } else if (o.type === 'bench') {
      var bs = envModel('building_blacksmith_blue', { w: 3.6 }); bs.position.set(0, 0, -1.3); g.add(bs);
      var sm = makeChar('smith', CHAR_H); sm.obj.position.set(-0.9, 0, 0.3); g.add(sm.obj); this.mixers.push(sm.mixer); sm.play('Idle'); it.ch = sm;
      var lb2 = textSprite('🔨 ' + t('craft'), { h: 0.45, bg: 'rgba(40,20,10,.6)' }); lb2.position.y = 3.3; g.add(lb2);
    } else if (o.type === 'sign') {
      var wd = this.track(toon({ color: 0x9a6a3c }));
      var post = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.16, 1.4, 0.16)), wd); post.position.y = 0.7;
      var bd = new THREE.Mesh(this.track(new THREE.BoxGeometry(1.2, 0.6, 0.1)), this.track(toon({ color: 0xc89058 }))); bd.position.y = 1.25;
      [post, bd].forEach(function (m) { m.castShadow = true; }); g.add(post); g.add(bd); addOutline(bd, 0.03);
    } else if (o.type === 'bench2') {
    } else if (o.type === 'bridge') {
      if (this.built) return;
      var lum = envModel('resource_lumber', { w: 1.6 }); g.add(lum);
      var sg = textSprite('🌉 ' + t('bridge'), { h: 0.5, bg: 'rgba(60,40,10,.7)' }); sg.position.y = 1.9; g.add(sg);
    } else if (o.type === 'node') {
      var isT = o.kind === 'tree', alive = envModel(isT ? 'tree_single_A' : 'rock_single_B', { h: isT ? 4.6 : 1.3 });
      alive.rotation.y = hash(o.x, o.y, 1) * 6; g.add(alive);
      var dead = isT ? new THREE.Mesh(this.track(new THREE.CylinderGeometry(0.32, 0.4, 0.45, 8)), this.track(toon({ color: 0x8a5a33 }))) : envModel('rock_single_D', { h: 0.35 });
      dead.position.y = isT ? 0.22 : 0; dead.visible = false; g.add(dead);
      var tw = glow(0xfff3a0, 0.9); tw.position.set(0.4, isT ? 3.2 : 1.4, 0.4); g.add(tw);
      it.alive = alive; it.dead = dead; it.tw = tw; it.respawnAt = 0;
    }
    this.root.add(g); it.g = g; this.its.push(it);
  };
  World.prototype.setNode = function (it, alive) { it.alive.visible = alive; it.dead.visible = !alive; it.tw.visible = alive; };

  World.prototype.refreshStones = function () {
    var St = G.state, R = this.R;
    this.its.forEach(function (it) {
      if (it.o.type !== 'stone') return;
      var i = R.order.indexOf(it.o.id), done = !!St.done[it.o.id], open = i === 0 || !!St.done[R.order[i - 1]];
      var st = done ? 'done' : open ? 'ready' : 'locked'; it.st = st;
      var col = st === 'done' ? 0xffd45e : st === 'ready' ? 0x6fe4ff : 0x7b86a0;
      it.cr.material.color.set(col); it.cr.material.emissive.set(st === 'locked' ? 0x222833 : col).multiplyScalar(0.55);
      it.ring.material.color.set(col); it.beam.visible = st === 'ready'; it.gl.visible = st !== 'locked'; it.gl.material.color.set(col);
    });
    if (this.crystalIt) { var n = R.order.filter(function (id) { return St.done[id]; }).length, p = n / R.order.length; this.crystalIt.gl.scale.setScalar(3 + p * 6); }
  };

  /* ---------- Movimento ---------- */
  World.prototype.blockedW = function (wx, wz) {
    var M = this.map, r = 0.32 * T, pts = [[wx - r, wz - r], [wx + r, wz - r], [wx - r, wz + r], [wx + r, wz + r]];
    for (var i = 0; i < 4; i++) {
      var tx = Math.floor(pts[i][0] / T), ty = Math.floor(pts[i][1] / T);
      if (tx < 0 || ty < 0 || tx >= M.W || ty >= M.H || M.solid[ty][tx]) return true;
    }
    return false;
  };
  World.prototype.syncPlayer = function () { var p = this.hero.obj.position; this.player.x = p.x / T * PXT; this.player.y = p.z / T * PXT; };

  World.prototype.update = function () {
    var dt = Math.min(0.05, this.clock.getDelta()), time = this.clock.elapsedTime, St = G.state, self = this;
    if (!this.ready) { this.renderer.render(this.scene, this.camera); return; }
    var open = UI.isOpen(), hero = this.hero, hp = hero.obj.position, cam = this.cam;
    /* movimento relativo à câmera */
    var v = open ? { x: 0, y: 0 } : Controls.vec(), mag = Math.min(1, Math.hypot(v.x, v.y));
    if (mag > 0.08) {
      var fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
      var mx = rx * v.x - fx * v.y, mz = rz * v.x - fz * v.y, ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
      var spd = (2.5 + 5.5 * mag) * State.bonus(St).speed, nx = hp.x + mx * spd * dt, nz = hp.z + mz * spd * dt;
      if (!this.blockedW(nx, hp.z)) hp.x = nx; if (!this.blockedW(hp.x, nz)) hp.z = nz;
      var want = Math.atan2(mx, mz), d = want - hero.obj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); hero.obj.rotation.y += d * Math.min(1, dt * 12);
      if (mag > 0.7) { hero.play('Running_A', 0.15); hero.speed(0.9 + mag * 0.2); } else { hero.play('Walking_A', 0.15); hero.speed(0.8 + mag * 0.9); }
      cam.tYaw += Math.sin(d) * 0; /* câmera livre: o jogador controla */
    } else hero.play('Idle', 0.25);
    hp.y += (this.hAt(hp.x, hp.z) - hp.y) * Math.min(1, dt * 18);
    this.heroShadow.position.set(hp.x, hp.y + 0.04, hp.z);
    this.syncPlayer();

    /* câmera orbital suave */
    cam.yaw += (cam.tYaw - cam.yaw) * Math.min(1, dt * 10); cam.pitch += (cam.tPitch - cam.pitch) * Math.min(1, dt * 10); cam.dist += (cam.tDist - cam.dist) * Math.min(1, dt * 6);
    var tx = hp.x, ty = hp.y + 1.35, tz = hp.z, cp = Math.cos(cam.pitch);
    var cx = tx + Math.sin(cam.yaw) * cp * cam.dist, cz = tz + Math.cos(cam.yaw) * cp * cam.dist, cy = ty + Math.sin(cam.pitch) * cam.dist;
    /* não deixar árvore tapar o herói: encurta a câmera até o primeiro tronco no caminho */
    for (var st2 = 1.2; st2 < cam.dist; st2 += 0.5) {
      var sx = tx + Math.sin(cam.yaw) * cp * st2, sz = tz + Math.cos(cam.yaw) * cp * st2, sy = ty + Math.sin(cam.pitch) * st2;
      if (this.treeCell[Math.floor(sx / T) + ',' + Math.floor(sz / T)] && sy - this.hAt(sx, sz) < 5) { var kk = Math.max(2.2, st2 - 0.6) / cam.dist; cx = tx + (cx - tx) * kk; cy = ty + (cy - ty) * kk; cz = tz + (cz - tz) * kk; break; }
    }
    cy = Math.max(cy, this.hExt(cx, cz) + 0.8);
    this.camera.position.set(cx, cy, cz); this.camera.lookAt(tx, ty, tz);
    this.sky.position.set(hp.x, 0, hp.z);
    this.sun.position.set(hp.x + 18, hp.y + 30, hp.z - 14); this.sun.target.position.set(hp.x, hp.y, hp.z);

    /* animações e efeitos */
    this.mixers.forEach(function (m) { m.update(dt); });
    if (this.grassU) this.grassU.time.value = time;
    if (this.water) this.water.position.y = Math.sin(time * 0.8) * 0.04;
    this.clouds.forEach(function (c) { c.position.x += c.userData.sp * dt; if (c.position.x > self.map.W * T + 30) c.position.x = -30; });
    var pa = this.pollen.geometry.attributes.position;
    for (var i = 0; i < pa.count; i++) { pa.setY(i, pa.getY(i) + Math.sin(time + i) * 0.003); pa.setX(i, pa.getX(i) + Math.cos(time * 0.5 + i) * 0.004); }
    pa.needsUpdate = true;
    var now = Date.now();
    this.its.forEach(function (it) {
      var o = it.o;
      if (o.type === 'stone') {
        it.cr.rotation.y += dt * (it.st === 'ready' ? 1.6 : 0.4); it.cr.position.y = 3.2 + Math.sin(time * 2 + o.x) * (it.st === 'locked' ? 0.03 : 0.15);
        it.ring.rotation.z += dt * 0.5; if (it.st === 'ready') it.beam.material.opacity = 0.18 + Math.sin(time * 3) * 0.08;
      } else if (o.type === 'crystal') { it.cr.rotation.y += dt * 0.6; it.cr.position.y = 2.8 + Math.sin(time * 1.4) * 0.2; }
      else if (o.type === 'node') { if (it.respawnAt && now >= it.respawnAt) { it.respawnAt = 0; self.setNode(it, true); } if (it.tw.visible) it.tw.material.opacity = 0.4 + Math.abs(Math.sin(time * 2 + o.x)) * 0.6; }
      if (it.ch && (o.type === 'npc' || o.type === 'shop' || o.type === 'bench')) {
        var dx = hp.x - it.g.position.x, dz = hp.z - it.g.position.z;
        if (Math.hypot(dx, dz) < 7) { var w2 = Math.atan2(dx, dz), d2 = w2 - it.ch.obj.rotation.y; d2 = Math.atan2(Math.sin(d2), Math.cos(d2)); it.ch.obj.rotation.y += d2 * Math.min(1, dt * 5); }
        if (it.mk) it.mk.position.y = 2.85 + Math.sin(time * 3) * 0.08;
      }
    });
    /* bússola */
    if (St.buff.compassUntil > now) {
      var best = 1e9, tgt = null;
      this.its.forEach(function (it2) { if (it2.o.type === 'stone' && it2.st === 'ready') { var dd = Math.hypot(it2.wx - hp.x, it2.wz - hp.z); if (dd < best) { best = dd; tgt = it2; } } });
      if (tgt && best > 3) { var an = Math.atan2(tgt.wx - hp.x, tgt.wz - hp.z); this.arrow.visible = true; this.arrow.position.set(hp.x + Math.sin(an) * 1.4, hp.y + 0.4, hp.z + Math.cos(an) * 1.4); this.arrow.rotation.set(Math.PI / 2, 0, -an); this.arrow.rotation.order = 'YXZ'; this.arrow.rotation.y = an; this.arrow.rotation.x = Math.PI / 2; }
      else this.arrow.visible = false;
    } else this.arrow.visible = false;

    this.updateEnemies(dt, time);
    /* efeitos temporários */
    this.fx = this.fx.filter(function (f) { f.t += dt; f.fn(f.t / f.dur); if (f.t >= f.dur) { if (f.end) f.end(); return false; } return true; });

    Minimap.update(this.player, time * 1000);
    this.checkExits();
    this.updateAct(false);
    if (time - this.lastSave > 5) { this.lastSave = time; G.saveNow(); }
    this.renderer.render(this.scene, this.camera);
  };
  World.prototype.popup = function (x, y, z, txt) {
    var sp = textSprite(txt, { h: 0.55 }), self = this; sp.position.set(x, y, z); this.root.add(sp);
    this.fx.push({ t: 0, dur: 1.1, fn: function (k) { sp.position.y = y + k * 1.4; sp.material.opacity = 1 - k * k; }, end: function () { self.root.remove(sp); sp.material.map.dispose(); sp.material.dispose(); } });
  };

  /* ---------- Saídas ---------- */
  World.prototype.checkExits = function () {
    if (this.leaving) return;
    var p = this.hero.obj.position, M = this.map, tx = Math.floor(p.x / T), ty = Math.floor(p.z / T), self = this, St = G.state;
    (this.R.exits || []).forEach(function (e) {
      if (self.leaving || ty < e.y1 || ty > e.y2) return;
      var hit = e.side === 'E' ? tx >= M.W - 1 : tx <= 0;
      if (!hit) return;
      var back = function () { p.x += e.side === 'E' ? -T * 1.5 : T * 1.5; };
      if (!e.to) { UI.toast(t('soon')); back(); return; }
      if (e.side === 'E' && self.R.order.some(function (id) { return !St.done[id]; })) { UI.toast('🔒 ' + t('regionLocked')); back(); return; }
      self.leaving = true; St.pos = null; G.saveNow();
      self.fade(function () { self.load(e.to, e.spawn); });
    });
  };
  World.prototype.fade = function (mid) {
    var f = document.getElementById('fade'); f.classList.add('on');
    setTimeout(function () { mid(); setTimeout(function () { f.classList.remove('on'); }, 120); }, 320);
  };

  /* ---------- Interação ---------- */
  var ACT = { npc: ['💬', 'talk'], sign: ['📜', 'read'], stone: ['🔮', 'solve'], shop: ['🛒', 'shop'], bench: ['🔨', 'craft'], bridge: ['🌉', 'bridge'], crystal: ['💎', 'read'] };
  World.prototype.findNearest = function () {
    var p = this.hero.obj.position, best = null, bd = 2.4 * T * 0.5 + 1.2;
    this.its.forEach(function (it) {
      if (!ACT[it.o.type] && it.o.type !== 'node') return;
      if (it.o.type === 'node' && it.respawnAt) return;
      if (it.o.type === 'bridge' && G.world.built) return;
      var d = Math.hypot(p.x - it.wx, p.z - it.wz);
      if (d < bd) { bd = d; best = it; }
    });
    return best;
  };
  World.prototype.updateAct = function (force) {
    var it = this.findNearest(), btn = document.getElementById('act'), key = it ? it.o.type + (it.o.kind || '') + it.o.x : '';
    this.nearest = it;
    if (!force && key === this.actKey) return;
    this.actKey = key;
    if (!it) { btn.hidden = true; return; }
    var a = it.o.type === 'node' ? [it.o.kind === 'tree' ? '🪓' : '⛏️', 'gather'] : ACT[it.o.type];
    btn.hidden = false; btn.innerHTML = '<span>' + a[0] + '</span>' + t(a[1]);
  };
  World.prototype.interactNearest = function () { if (this.nearest) { buzz(12); this.interact(this.nearest); } };
  World.prototype.faceTo = function (it) { var p = this.hero.obj.position; this.hero.obj.rotation.y = Math.atan2(it.wx - p.x, it.wz - p.z); };

  World.prototype.interact = function (it) {
    var o = it.o, St = G.state, self = this;
    this.faceTo(it);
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
      var p = self.hero.obj.position; self.fade(function () { self.load(self.R.id, { px: p.x / T * PXT, py: p.z / T * PXT }); });
    });
    else if (o.type === 'node') {
      if (it.respawnAt) { UI.toast(t('resting')); return; }
      var bn = State.bonus(St), id = o.kind === 'tree' ? 'wood' : 'stone', n2 = 2 + (id === 'wood' ? bn.wood : bn.stone);
      if (St.buff.clover > 0) { St.buff.clover--; n2 *= 2; }
      State.give(St, id, n2); it.respawnAt = Date.now() + bn.regrow * 1000;
      this.hero.play(o.kind === 'tree' ? '1H_Melee_Attack_Chop' : 'PickUp', 0.1, true);
      var hero = this.hero; setTimeout(function () { hero.play('Idle', 0.2); }, 700);
      setTimeout(function () { self.setNode(it, false); }, 350);
      this.popup(it.wx, it.g.position.y + 2.2, it.wz, '+' + n2 + ' ' + C.ITEMS[id].icon);
      G.refreshHud(); G.saveNow();
    }
  };
  World.prototype.talk = function (o) {
    var St = G.state, R = this.R, mx = State.stats(St).maxHp, intro = R.intro || (o.id + '_intro');
    if (State.hp(St) < mx) { St.hp = mx; UI.toast('❤️ ' + t('healed', { n: o.name })); G.refreshHud(); }
    if (!St.seen[intro] && C.DIALOG[intro]) { St.seen[intro] = true; UI.dialog(o.name, C.DIALOG[intro], null, o.id); return; }
    var next = R.order.filter(function (id) { return !St.done[id]; })[0], pg;
    if (R.tips) { pg = { pt: (next ? R.tips.next.pt : R.tips.all.pt).replace('{n}', R.order.indexOf(next) + 1), en: (next ? R.tips.next.en : R.tips.all.en).replace('{n}', R.order.indexOf(next) + 1) }; }
    else pg = both((o.id === 'lia' ? 'lia' : 'ada') + (next ? 'Tip' : 'All'), { n: R.order.indexOf(next) + 1 });
    pg.who = o.id;
    UI.dialog(o.name, [pg], null, o.id);
  };
  World.prototype.openStone = function (it) {
    var St = G.state, R = this.R, id = it.o.id, i = R.order.indexOf(id), self = this, ch = C.CH[id];
    if (i > 0 && !St.done[R.order[i - 1]]) { UI.toast(t('stoneLocked')); return; }
    var after = function (first) {
      self.refreshStones(); buzz([20, 40, 20, 40, 80]);
      if (!first) return;
      self.hero.play('Cheer', 0.15, true); setTimeout(function () { self.hero.play('Idle', 0.3); }, 1800);
      var seq = [C.AFTER[id]].filter(Boolean);
      if (C.DIALOG['end_' + id]) seq = seq.concat(C.DIALOG['end_' + id]);
      if (seq.length) setTimeout(function () { UI.dialog('', seq, null); }, 400);
    };
    var go = function () { (ch.kind === 'quiz' ? UI.quiz : UI.challenge)(id, after); };
    if (St.done[id]) { UI.toast(t('stoneDone')); go(); return; }
    if (!St.seen[id]) { St.seen[id] = true; UI.dialog(pick(ch.title), ch.lesson, go, R.mentor || 'ada'); return; }
    go();
  };

  /* ---------- Inimigos ---------- */
  var FOE = { bug: { h: 1.35, tint: 0x3aff6a }, glitch: { h: 1.6, tint: 0xff3ad8 }, fork: { h: 1.7, tint: 0x2ad8c8 }, loop: { h: 1.75, tint: 0xff9a2a }, nullptr: { h: 2.0, tint: 0x8a4dff } };
  World.prototype.spawnEnemies = function () {
    var self = this, M = this.map, R = this.R, st = R.start, cells = [];
    for (var y = 1; y < M.H - 1; y++) for (var x = 1; x < M.W - 1; x++) {
      if (M.solid[y][x] || M.g[y][x] !== 'g') continue;
      if (Math.hypot(x - st.x, y - st.y) < 9) continue;
      if (R.objects.some(function (o) { return Math.hypot(o.x - x, o.y - y) < 3.5; })) continue;
      cells.push([x, y]);
    }
    (R.enemies || []).forEach(function (spec) {
      for (var i = 0; i < spec.n && cells.length; i++) {
        var c = cells.splice(Math.floor(Math.random() * cells.length), 1)[0], F = FOE[spec.kind] || FOE.bug;
        var ch = makeChar(spec.kind, F.h, F.tint), wx = (c[0] + 0.5) * T, wz = (c[1] + 0.5) * T;
        ch.obj.position.set(wx, self.hAt(wx, wz), wz); self.root.add(ch.obj); self.mixers.push(ch.mixer); ch.play('Idle');
        var E = C.ENEMIES[spec.kind], lb = textSprite(pick(E.name), { h: 0.36, color: '#ffb0b0' }); lb.position.y = F.h + 0.45; ch.obj.add(lb);
        self.foes.push({ kind: spec.kind, ch: ch, home: { x: wx, z: wz }, tgt: null, alive: true, stunUntil: 0, respawnAt: 0 });
      }
    });
    this.battleCd = Date.now() + 2500; this.regenAt = 0;
  };
  World.prototype.updateEnemies = function (dt, time) {
    var self = this, p = this.hero.obj.position, St = G.state, now = Date.now(), open = UI.isOpen();
    if (!open && time > this.regenAt) { this.regenAt = time + 3; var mx = State.stats(St).maxHp; if (State.hp(St) < mx) { St.hp++; G.refreshHud(); } }
    this.foes.forEach(function (f) {
      var o = f.ch.obj;
      if (!f.alive) { if (now >= f.respawnAt) { f.alive = true; o.visible = true; o.position.set(f.home.x, self.hAt(f.home.x, f.home.z), f.home.z); f.ch.play('Skeletons_Awaken_Standing', 0.05, true); f.wake = now + 1800; } else return; }
      if (f.wake && now < f.wake) return;
      var E = C.ENEMIES[f.kind], dx = p.x - o.position.x, dz = p.z - o.position.z, d = Math.hypot(dx, dz);
      var spd = E.speed / PXT * T, vx = 0, vz = 0, chase = d < 9;
      if (!open && now > f.stunUntil) {
        if (chase) { vx = dx / d; vz = dz / d; spd *= 1.3; }
        else {
          if (!f.tgt || Math.hypot(f.tgt.x - o.position.x, f.tgt.z - o.position.z) < 0.4 || Math.random() < 0.004) f.tgt = { x: f.home.x + (Math.random() - 0.5) * 10, z: f.home.z + (Math.random() - 0.5) * 8 };
          var tx = f.tgt.x - o.position.x, tz = f.tgt.z - o.position.z, td = Math.hypot(tx, tz) || 1; vx = tx / td; vz = tz / td; spd *= 0.45;
        }
        var nx = o.position.x + vx * spd * dt, nz = o.position.z + vz * spd * dt;
        if (!self.blockedW(nx, o.position.z)) o.position.x = nx; else f.tgt = null;
        if (!self.blockedW(o.position.x, nz)) o.position.z = nz; else f.tgt = null;
        if (vx || vz) { var w = Math.atan2(vx, vz), dd = w - o.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); o.rotation.y += dd * Math.min(1, dt * 8); }
        f.ch.play(chase ? 'Running_A' : 'Walking_D_Skeletons', 0.2);
        if (d < 1.5 && now > self.battleCd) self.startBattle(f);
      } else f.ch.play(chase ? 'Idle_Combat' : 'Idle', 0.3);
      o.position.y = self.hAt(o.position.x, o.position.z);
    });
  };
  World.prototype.startBattle = function (f) {
    var self = this, St = G.state; this.battleCd = Date.now() + 99999;
    buzz([30, 30, 60]); f.ch.play('1H_Melee_Attack_Chop', 0.1, true);
    this.hero.obj.rotation.y = Math.atan2(f.ch.obj.position.x - this.hero.obj.position.x, f.ch.obj.position.z - this.hero.obj.position.z);
    Battle.start(f.kind, this.R, function (res) {
      self.battleCd = Date.now() + 2000;
      if (res === 'win') {
        f.alive = false; f.respawnAt = Date.now() + 90000; f.ch.play('Death_A', 0.1, true);
        setTimeout(function () { f.ch.obj.visible = false; }, 1400);
      } else if (res === 'flee') {
        f.stunUntil = Date.now() + 4000;
        var p = self.hero.obj.position, a = Math.atan2(p.x - f.ch.obj.position.x, p.z - f.ch.obj.position.z), nx = p.x + Math.sin(a) * 2.5, nz = p.z + Math.cos(a) * 2.5;
        if (!self.blockedW(nx, nz)) { p.x = nx; p.z = nz; }
      } else if (res === 'lose') {
        St.pos = null; G.saveNow(); UI.toast('💫 ' + t('rescued'));
        self.fade(function () { self.load(self.R.id, self.R.start); });
      }
      G.refreshHud();
    });
  };

  /* ---------- Início ---------- */
  root.World3D = {
    start: function () {
      var ld = document.getElementById('loading'), bar = document.getElementById('loadbar');
      var w = new World(); G.world = w;
      function loop() { requestAnimationFrame(loop); try { w.update(); } catch (e) { console.error(e); } }
      loadAll(function (p) { if (bar) bar.style.width = Math.round(p * 100) + '%'; }).then(function () {
        w.load(G.state.region || 'vila');
        if (ld) ld.classList.add('done');
        loop();
        if (!G.titled) { try { if (sessionStorage.getItem('cq.resume')) { sessionStorage.removeItem('cq.resume'); G.titled = true; } } catch (e) {} }
        if (!G.titled) {
          G.titled = true;
          setTimeout(function () { UI.title(function (isNew) { if (isNew) { G.state.seen.intro = true; UI.dialog('', C.DIALOG.intro, null); } }); }, 200);
        }
      }).catch(function (e) { console.error(e); if (ld) ld.querySelector('.lt').textContent = 'Erro ao carregar: ' + e.message; });
    }
  };
})(window);
