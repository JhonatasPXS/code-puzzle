/* Personagens 3D gerados por código (sem arquivos de modelo): estilo anime, toon + contorno.
   Herói, Ada, Lia, Bit e Nul. Altura 1.75 (pés em y=0, olhando para +Z).
   API: Chars3D.has(key) / Chars3D.make(key) -> { obj, play(nome, fade, once), speed(s), update(dt) } */
(function (root) {
  var THREE = root.THREE;

  /* ---------- Materiais e contorno ---------- */
  var GRAD = (function () {
    var d = new Uint8Array([80, 155, 215, 255]), tx = new THREE.DataTexture(d, 4, 1, THREE.RedFormat);
    tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.generateMipmaps = false; tx.needsUpdate = true; return tx;
  })();
  function M(color, o) { return new THREE.MeshToonMaterial(Object.assign({ color: color, gradientMap: GRAD }, o || {})); }
  function B(color, o) { return new THREE.MeshBasicMaterial(Object.assign({ color: color }, o || {})); }
  function olMat(w) {
    var m = new THREE.MeshBasicMaterial({ color: 0x1c1424, side: THREE.BackSide });
    m.onBeforeCompile = function (sh) { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * ' + w.toFixed(4) + ';'); };
    m.customProgramCacheKey = function () { return 'olc' + w.toFixed(4); };
    return m;
  }
  function outline(obj, w) {
    var list = [], mat = olMat(w); obj.traverse(function (o) { if (o.isMesh && !o.userData.ol && !o.userData.noOl) list.push(o); });
    list.forEach(function (o) { var c = new THREE.Mesh(o.geometry, mat); c.userData.ol = true; c.castShadow = false; c.receiveShadow = false; o.add(c); });
  }
  var GLOW = (function () {
    var cv = document.createElement('canvas'); cv.width = cv.height = 64; var c = cv.getContext('2d');
    var g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv);
  })();
  function glow(parent, color, size, x, y, z) {
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    sp.scale.set(size, size, 1); sp.position.set(x, y, z); parent.add(sp); return sp;
  }

  /* ---------- Atalhos de geometria ---------- */
  function sph(r, ws, hs, a, b, c, d) { return new THREE.SphereGeometry(r, ws || 18, hs || 12, a, b, c, d); }
  function cyl(rt, rb, h, seg, open, ts, tl) { return new THREE.CylinderGeometry(rt, rb, h, seg || 16, 1, !!open, ts || 0, tl == null ? Math.PI * 2 : tl); }
  function cone(r, h, seg) { return new THREE.ConeGeometry(r, h, seg || 10); }
  function box(w, h, d) { return new THREE.BoxGeometry(w, h, d); }
  function tor(r, t, arc) { return new THREE.TorusGeometry(r, t, 6, 18, arc || Math.PI * 2); }
  function add(parent, geo, mat, x, y, z, o) {
    var m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); o = o || {};
    if (o.s) m.scale.set(o.s[0], o.s[1], o.s[2]);
    if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]);
    if (o.noOl) m.userData.noOl = true;
    m.castShadow = !o.noShadow; parent.add(m); return m;
  }
  function grp(parent, x, y, z, ry) { var g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); if (ry) g.rotation.y = ry; parent.add(g); return g; }
  function canvasTex(w, h, draw) {
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    var tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }

  /* ---------- Esqueleto simples (grupos articulados) ---------- */
  function newRig() {
    var r = { root: new THREE.Group(), off: {}, sways: [], ticks: [], baseY: 0, arm: {}, leg: {} };
    r.body = grp(r.root, 0, 0, 0);
    r.hips = grp(r.body, 0, 0.72, 0);
    r.head = grp(r.hips, 0, 0.73, 0);
    return r;
  }
  /* Braço articulado: ombro (p) + antebraço (f). side: -1 = lado -x, +1 = lado +x. */
  function arm(rig, side, o) {
    var p = grp(rig.hips, side * (o.x || 0.22), o.y || 0.46, 0), f = grp(p, 0, -0.26, 0);
    add(p, sph(o.ur * 1.2, 12, 8), M(o.up), 0, 0, 0);
    add(p, cyl(o.ur * 0.95, o.ur, 0.27, 12), M(o.up), 0, -0.13, 0);
    add(f, sph(o.ur * 0.95, 10, 8), M(o.up), 0, 0, 0);
    add(f, cyl(o.fr, o.fr * (o.flare || 1.05), 0.22, 12), M(o.fo), 0, -0.11, 0);
    var hand = add(f, sph(o.hr || 0.062, 12, 8), M(o.hand), 0, -0.27, 0);
    rig.arm[side] = { p: p, f: f, hand: hand };
    return rig.arm[side];
  }
  function leg(rig, side, o) {
    var p = grp(rig.body, side * (o.x || 0.1), 0.72, 0);
    add(p, cyl(0.075, 0.068, 0.38, 12), M(o.pants), 0, -0.19, 0);
    add(p, cyl(0.07, 0.085, 0.3, 12), M(o.boot), 0, -0.55, 0);
    add(p, box(0.13, 0.07, 0.22), M(o.boot), 0, -0.685, 0.04);
    rig.leg[side] = p;
    return p;
  }
  /* Olho de anime: esclera, íris, pupila, brilho e cílio superior. */
  function eye(parent, side, o) {
    var g = grp(parent, side * o.x, o.y, o.z), s = o.s || 1;
    g.rotation.y = side * (o.yaw == null ? 0.38 : o.yaw); g.rotation.z = side * (o.tilt || 0);
    var f = { s: [1, 1.2, 0.28], noOl: true, noShadow: true };
    add(g, sph(0.075 * s, 14, 10), B(o.white || 0xffffff), 0, 0, 0, f);
    add(g, sph(0.059 * s, 14, 10), B(o.iris), 0, -0.006 * s, 0.012, f);
    add(g, sph(0.031 * s, 12, 8), B(o.pupil || 0x1a1830), 0, -0.008 * s, 0.02, f);
    add(g, sph(0.017 * s, 8, 6), B(0xffffff), 0.022 * s, 0.026 * s, 0.028, f);
    add(g, tor(0.076 * s, 0.011 * s, Math.PI * 1.05), B(0x2a1a22), 0, 0.0, 0.012, { r: [0, 0, 0.05 - Math.PI * 0.025], s: [1, 1.1, 0.4], noOl: true, noShadow: true });
    return g;
  }
  function mouth(parent, y, z, w, col) {
    return add(parent, tor(w || 0.03, 0.007, Math.PI), B(col || 0x8a3a3a), 0, y, z, { r: [0, 0, Math.PI], noOl: true, noShadow: true });
  }
  function blush(parent, y, z, col) {
    [-1, 1].forEach(function (s) { var m = add(parent, sph(0.05, 10, 6), B(col || 0xff9aa0, { transparent: true, opacity: 0.45 }), s * 0.14, y, z - 0.02, { s: [1, 0.55, 0.2], noOl: true, noShadow: true }); m.rotation.y = s * 0.5; });
  }
  /* Rosto desenhado: recorte da arte do personagem projetado na frente da cabeça (assets/faces/<nome>.png). */
  var TEXLOAD = new THREE.TextureLoader(), TEXC = {};
  function faceTex(name) { if (!TEXC[name]) { var t = TEXLOAD.load('assets/faces/' + name + '.png?v=21'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; TEXC[name] = t; } return TEXC[name]; }
  function faceDecal(head, name, o) {
    o = o || {};
    var w = o.w || 2.2, ts = o.ts || 0.86, tl = o.tl || 1.66, R = (o.r || 0.2765);
    var m = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 16, Math.PI / 2 - w / 2, w, ts, tl), new THREE.MeshBasicMaterial({ map: faceTex(name), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.scale.set(1, 1, 0.95); m.userData.noOl = true; m.renderOrder = 2; head.add(m); return m;
  }
  /* Decalque curvo sobre um elipsoide (visor do Bit, rosto vazio do Nul). */
  function ellDecal(parent, name, pos, sc, w, ts, tl) {
    var m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16, Math.PI / 2 - w / 2, w, ts, tl), new THREE.MeshBasicMaterial({ map: faceTex(name), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.position.set(pos[0], pos[1], pos[2]); m.scale.set(sc[0], sc[1], sc[2]); m.userData.noOl = true; m.renderOrder = 2; parent.add(m); return m;
  }
  /* Casca de cabelo nas laterais e atrás da cabeça (a frente é o rosto desenhado). */
  function hairShell(head, col, w, depth) {
    var m = add(head, sph(0.2745, 22, 14, Math.PI / 2 + (w || 1.7) / 2, Math.PI * 2 - (w || 1.7), 0, depth || 2.1), M(col), 0, 0, 0, { s: [1, 1, 0.95] });
    m.material.side = THREE.DoubleSide; return m;
  }
  var SKIN = 0xf8d2b4;
  function headBase(rig, skin) {
    var h = add(rig.head, sph(0.27, 22, 16), M(skin || SKIN), 0, 0, 0, { s: [1, 1, 0.95] });
    add(rig.hips, cyl(0.055, 0.06, 0.1, 10), M(skin || SKIN), 0, 0.52, 0);
    return h;
  }
  /* Calota de cabelo + franja (cones) em volta da testa. */
  function hairCap(head, col, o) {
    o = o || {};
    var cap = add(head, sph(0.29, 22, 14, 0, Math.PI * 2, 0, Math.PI * (o.len || 0.44)), M(col), 0, 0.005, -0.01, { r: [-(o.tilt == null ? 0.3 : o.tilt), 0, 0], s: [1, 1, 1.03] });
    cap.material.side = THREE.DoubleSide;
    var n = o.fr || 7;
    for (var i = 0; i < n; i++) {
      var a = (i / (n - 1) - 0.5) * 2 * (o.spread || 1.05), g = grp(head, 0, 0, 0, a);
      add(g, cone(o.fw || 0.062, o.fl || 0.17, 7), M(col), 0, 0.12 - (o.fl || 0.17) * 0.42, 0.245, { r: [Math.PI - 0.22 + (o.fk || 0), 0, (i % 2 ? 0.08 : -0.08)] });
    }
    return cap;
  }

  /* ---------- Clipes de animação (procedurais) ---------- */
  function kf(p, k) { for (var i = 1; i < k.length; i++) if (p <= k[i][0]) { var a = k[i - 1], b = k[i], u = (p - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * u; } return k[k.length - 1][1]; }
  var CLIP = {
    Idle: { loop: true, f: function (t, P) {
      P.bodyY = Math.sin(t * 2.2) * 0.008; P.aL = Math.sin(t * 2.2 + 1) * 0.04; P.aR = Math.sin(t * 2.2) * 0.04; P.zL = 0.04; P.zR = 0.04;
      P.headY = Math.sin(t * 0.8) * 0.12; P.headX = Math.sin(t * 1.1) * 0.03; P.sway = Math.sin(t * 2.2) * 0.04; P.lean = Math.sin(t * 2.2) * 0.012;
    } },
    Walking_A: { loop: true, f: function (t, P) {
      var s = Math.sin(t * 9), c = Math.cos(t * 9);
      P.legL = s * 0.65; P.legR = -s * 0.65; P.aL = -s * 0.55; P.aR = s * 0.55; P.eL = -0.2 - Math.max(0, -s) * 0.4; P.eR = -0.2 - Math.max(0, s) * 0.4;
      P.zL = 0.06; P.zR = 0.06; P.bodyY = Math.abs(c) * 0.035; P.lean = 0.07; P.hipsY = s * 0.12; P.headY = -s * 0.06; P.sway = 0.25 + Math.abs(s) * 0.12;
    } },
    Running_A: { loop: true, f: function (t, P) {
      var s = Math.sin(t * 12), c = Math.cos(t * 12);
      P.legL = s * 1.0; P.legR = -s * 1.0; P.aL = -s * 0.95; P.aR = s * 0.95; P.eL = -0.7 - Math.max(0, -s) * 0.6; P.eR = -0.7 - Math.max(0, s) * 0.6;
      P.zL = 0.1; P.zR = 0.1; P.bodyY = Math.abs(c) * 0.07; P.lean = 0.22; P.hipsY = s * 0.18; P.headY = -s * 0.08; P.sway = 0.55 + Math.abs(s) * 0.25;
    } },
    '1H_Melee_Attack_Chop': { dur: 0.6, f: function (t, P) {
      var p = Math.min(1, t / 0.6);
      P.aR = kf(p, [[0, 0], [0.35, -2.9], [0.6, 0.5], [1, 0]]); P.eR = kf(p, [[0, 0], [0.35, -0.5], [0.6, -0.1], [1, 0]]);
      P.lean = kf(p, [[0, 0], [0.35, -0.2], [0.6, 0.45], [1, 0]]); P.hipsY = kf(p, [[0, 0], [0.35, 0.5], [0.6, -0.4], [1, 0]]);
      P.aL = -0.5 * Math.sin(p * Math.PI); P.sway = 0.2;
    } },
    PickUp: { dur: 0.7, f: function (t, P) {
      var p = Math.min(1, t / 0.7), k = Math.sin(p * Math.PI);
      P.lean = 0.9 * k; P.aR = -1.3 * k; P.aL = -1.0 * k; P.eR = -0.4 * k; P.eL = -0.4 * k; P.legL = 0.5 * k; P.legR = -0.3 * k; P.bodyY = -0.1 * k; P.sway = 0.4 * k;
    } },
    Cheer: { dur: 1.6, f: function (t, P) {
      var p = Math.min(1, t / 1.6), up = kf(p, [[0, 0], [0.2, 1], [0.8, 1], [1, 0]]);
      P.aL = -2.9 * up + Math.sin(t * 18) * 0.15 * up; P.aR = -2.9 * up - Math.sin(t * 18) * 0.15 * up; P.zL = 0.35 * up; P.zR = 0.35 * up;
      P.bodyY = Math.abs(Math.sin(p * Math.PI * 3)) * 0.22 * up; P.headX = -0.2 * up; P.sway = 0.3;
    } }
  };
  var KEYS = ['bodyY', 'lean', 'hipsY', 'legL', 'legR', 'aL', 'aR', 'eL', 'eR', 'zL', 'zR', 'headY', 'headX', 'sway'];
  function zero() { var o = {}; KEYS.forEach(function (k) { o[k] = 0; }); return o; }

  /* Controlador: toca clipes procedurais com transição suave. */
  function controller(rig) {
    var cur = 'Idle', t = 0, scale = 1, once = false, prev = zero(), last = zero(), fade = 0, fadeDur = 0.2, clock = 0;
    function apply(P) {
      var o = rig.off;
      rig.body.position.y = rig.baseY + P.bodyY; rig.hips.rotation.x = P.lean; rig.hips.rotation.y = P.hipsY;
      if (rig.leg[-1]) { rig.leg[-1].rotation.x = P.legL; rig.leg[1].rotation.x = P.legR; }
      var a = rig.arm[-1], b = rig.arm[1];
      if (a) { a.p.rotation.x = (o.aL || 0) + P.aL; a.p.rotation.z = -((o.zL || 0) + P.zL); a.f.rotation.x = (o.eL || 0) + P.eL; }
      if (b) { b.p.rotation.x = (o.aR || 0) + P.aR; b.p.rotation.z = (o.zR || 0) + P.zR; b.f.rotation.x = (o.eR || 0) + P.eR; }
      rig.head.rotation.y = P.headY; rig.head.rotation.x = P.headX;
      rig.sways.forEach(function (s) { s.g.rotation.x = s.base + P.sway * s.k; s.g.rotation.z = (s.bz || 0) + P.headY * (s.kz || 0); });
    }
    apply(last);
    return {
      play: function (name, f, o) {
        if (!CLIP[name]) name = 'Idle';
        if (cur === name && !o) return;
        prev = Object.assign({}, last); cur = name; t = 0; scale = 1; once = !!o || !CLIP[name].loop; fade = 0; fadeDur = f == null ? 0.2 : Math.max(0.01, f);
      },
      speed: function (s) { scale = s; },
      update: function (dt) {
        clock += dt; t += dt * scale;
        var c = CLIP[cur], P = zero(), tt = c.loop ? t : Math.min(t, c.dur);
        c.f(tt, P);
        if (fade < fadeDur) { fade += dt; var w = Math.min(1, fade / fadeDur); KEYS.forEach(function (k) { P[k] = prev[k] + (P[k] - prev[k]) * w; }); }
        last = P; apply(P);
        rig.ticks.forEach(function (fn) { fn(clock, P); });
      }
    };
  }
  function finish(rig, h) {
    outline(rig.root, h || 0.014);
    rig.root.traverse(function (o) { if (o.isMesh) o.receiveShadow = true; });
    var c = controller(rig);
    return { obj: rig.root, model: rig.root, play: c.play, speed: c.speed, update: c.update };
  }

  /* ---------- Personagens ---------- */
  var BUILD = {};

  /* HERÓI — garoto de cabelo castanho bagunçado, óculos de aviador, túnica azul, pingente rúnico. */
  BUILD.hero = function () {
    var r = newRig(), hair = 0x84502a, blue = 0x3f74b8;
    headBase(r);
    faceDecal(r.head, 'hero');
    /* cabelo */
    hairCap(r.head, hair, { fr: 0, len: 0.37 }); hairShell(r.head, hair, 1.1);
    [-1, 1].forEach(function (s) {
      var g = grp(r.head, 0, 0, 0, s * 1.5); add(g, cone(0.06, 0.2, 7), M(hair), 0, 0.02, 0.25, { r: [Math.PI - 0.1, 0, s * 0.1] });
      var g2 = grp(r.head, 0, 0, 0, Math.PI + s * 0.7); add(g2, cone(0.07, 0.22, 7), M(hair), 0, 0.04, 0.24, { r: [Math.PI - 0.3, 0, 0] });
    });
    add(r.head, cone(0.03, 0.22, 6), M(hair), 0.03, 0.4, 0.04, { r: [0, 0, -0.55] });
    /* óculos na testa */
    var gold = M(0xc8a24a);
    [-1, 1].forEach(function (s) {
      var g = grp(r.head, s * 0.115, 0.215, 0.2); g.rotation.set(-0.55, s * 0.3, 0);
      add(g, tor(0.07, 0.024), gold, 0, 0, 0); add(g, new THREE.CircleGeometry(0.066, 14), B(0x8fd2ff), 0, 0, 0.004, { noOl: true, noShadow: true });
    });
    add(r.head, tor(0.285, 0.016, Math.PI * 1.6), M(0x4a3626), 0, 0.17, -0.02, { r: [Math.PI / 2 - 0.35, 0, Math.PI * 1.2], noOl: true });
    /* corpo */
    add(r.hips, cyl(0.17, 0.235, 0.6, 18), M(blue), 0, 0.2, 0);
    add(r.hips, tor(0.155, 0.04), M(0xf2f2f2), 0, 0.52, 0, { r: [Math.PI / 2, 0, 0], s: [1, 1, 1.4] });
    [-1, 1].forEach(function (s) { add(r.hips, box(0.085, 0.14, 0.02), M(0xf4f4f4), s * 0.06, 0.44, 0.165, { r: [0.1, 0, s * 0.35] }); });
    add(r.hips, cyl(0.215, 0.222, 0.06, 18), M(0x6b4226), 0, 0.07, 0);
    add(r.hips, box(0.075, 0.055, 0.02), M(0xc9ced6), 0, 0.07, 0.222);
    add(r.hips, box(0.13, 0.15, 0.075), M(0x8a6a3a), -0.235, 0.0, 0.04, { r: [0, 0, 0.12] });
    add(r.hips, new THREE.OctahedronGeometry(0.035), M(0x40f0ff, { emissive: 0x40f0ff, emissiveIntensity: 1 }), 0, 0.33, 0.2, { s: [0.8, 1.4, 0.5], noOl: true });
    var gl = glow(r.hips, 0x40f0ff, 0.26, 0, 0.33, 0.22);
    r.ticks.push(function (t) { gl.material.opacity = 0.75 + Math.sin(t * 3) * 0.25; });
    /* braços e pernas */
    var A = { ur: 0.062, fr: 0.056, up: blue, fo: 0xf0f0f0, hand: 0x5a3a22, hr: 0.066 };
    arm(r, -1, A); arm(r, 1, A);
    leg(r, -1, { pants: 0x4a3a2c, boot: 0x5a3b22 }); leg(r, 1, { pants: 0x4a3a2c, boot: 0x5a3b22 });
    r.off = { eL: -0.1, eR: -0.1, zL: 0.06, zR: 0.06 };
    return finish(r);
  };

  /* ADA — maga de cabelo lilás, chapéu de bruxa com estrela, casaco azul-marinho, livro dourado. */
  BUILD.ada = function () {
    var r = newRig(), hair = 0xa99ae0, navy = 0x2f3480;
    headBase(r);
    faceDecal(r.head, 'ada');
    hairCap(r.head, hair, { fr: 0, len: 0.37 }); hairShell(r.head, hair, 1.1, 2.4);
    /* cabelo longo atrás + mechas laterais */
    var back = grp(r.head, 0, 0.02, -0.1); r.sways.push({ g: back, base: 0, k: 0.15 });
    add(back, sph(0.3, 16, 12), M(hair), 0, -0.25, 0, { s: [1.0, 1.75, 0.62] });
    [-1, 1].forEach(function (s) { add(r.head, sph(0.1, 10, 8), M(hair), s * 0.245, -0.2, 0.0, { s: [0.55, 2.3, 0.7], r: [0, 0, s * 0.05] }); });
    /* chapéu */
    var hat = grp(r.head, 0, 0.19, 0), hc = M(0x373c86);
    hat.rotation.x = -0.08;
    add(hat, cyl(0.46, 0.46, 0.03, 26), hc, 0, 0, 0);
    add(hat, cyl(0.29, 0.31, 0.06, 20), hc, 0, 0.04, 0);
    add(hat, cone(0.27, 0.5, 18), hc, 0, 0.3, 0);
    var tip = grp(hat, 0, 0.5, -0.02); tip.rotation.x = -0.7; r.sways.push({ g: tip, base: -0.7, k: 0.3 });
    add(tip, cone(0.11, 0.3, 12), hc, 0, 0.1, 0);
    add(hat, tor(0.285, 0.022), M(0xd8b24a), 0, 0.08, 0, { r: [Math.PI / 2, 0, 0], noOl: true });
    var star = add(tip, new THREE.OctahedronGeometry(0.05), M(0xffd75a, { emissive: 0xffd75a, emissiveIntensity: 0.6 }), 0.0, 0.28, 0.02, { s: [1, 1, 0.4] });
    /* corpo */
    add(r.hips, cyl(0.155, 0.185, 0.58, 18), M(0xf5f5ff), 0, 0.22, 0);
    add(r.hips, cyl(0.2, 0.22, 0.52, 18, true, 0.22 * Math.PI, 1.56 * Math.PI), M(navy, { side: THREE.DoubleSide }), 0, 0.21, 0, { noOl: true });
    add(r.hips, cyl(0.21, 0.4, 0.62, 24), M(navy), 0, -0.27, 0);
    add(r.hips, cyl(0.21, 0.255, 0.16, 20, true), M(0xf1f1f8, { side: THREE.DoubleSide }), 0, 0.44, 0, { noOl: true });
    add(r.hips, cyl(0.19, 0.285, 0.12, 20, true, 0.2 * Math.PI, 1.6 * Math.PI), M(0xf1f1f8, { side: THREE.DoubleSide }), 0, 0.46, 0, { noOl: true });
    [-1, 1].forEach(function (s) { add(r.hips, cone(0.07, 0.12, 4), M(0x232860), s * 0.07, 0.42, 0.2, { r: [0, 0, -s * Math.PI / 2], s: [1, 1, 0.5] }); add(r.hips, box(0.04, 0.16, 0.015), M(0x232860), s * 0.035, 0.3, 0.205, { r: [0, 0, s * 0.18] }); });
    add(r.hips, sph(0.035, 8, 6), M(0x232860), 0, 0.42, 0.205);
    [0.2, 0.06].forEach(function (y) { add(r.hips, sph(0.022, 8, 6), M(0xd6dbe8), 0, y, 0.215 - (y < 0.1 ? 0.0 : 0)); });
    var A = { ur: 0.065, fr: 0.07, flare: 1.7, up: navy, fo: navy, hand: SKIN, hr: 0.058 };
    arm(r, -1, A); arm(r, 1, A);
    /* livro na mão do lado -x */
    var hand = r.arm[-1].f, book = grp(hand, 0, -0.3, 0.13); book.rotation.set(-0.5, 0, 0);
    add(book, box(0.3, 0.035, 0.22), M(0xa07a3a), 0, 0, 0);
    add(book, box(0.28, 0.02, 0.2), M(0xf3e6bb), 0, 0.022, 0, { noOl: true });
    var bg = glow(book, 0xffd36a, 0.5, 0, 0.1, 0);
    r.ticks.push(function (t) { bg.material.opacity = 0.7 + Math.sin(t * 2.4) * 0.3; bg.scale.setScalar(0.45 + Math.sin(t * 2.4) * 0.06); });
    leg(r, -1, { pants: 0x2a2c56, boot: 0x2a2236 }); leg(r, 1, { pants: 0x2a2c56, boot: 0x2a2236 });
    r.off = { aL: -0.1, eL: -1.15, zL: 0.12, eR: -0.12, zR: 0.07 };
    return finish(r);
  };

  /* LIA — elfa arqueira, cabelo verde-menta em rabo de cavalo, capa verde, aljava e arco. */
  BUILD.lia = function () {
    var r = newRig(), hair = 0x7fdcc2, green = 0x4c8c47;
    headBase(r);
    faceDecal(r.head, 'lia');
    hairCap(r.head, hair, { fr: 0, len: 0.37 }); hairShell(r.head, hair, 1.1, 2.3);
    [-1, 1].forEach(function (s) { add(r.head, sph(0.1, 10, 8), M(hair), s * 0.245, -0.12, 0.03, { s: [0.5, 1.7, 0.7] }); });
    var back = grp(r.head, 0, 0.0, -0.18); add(back, sph(0.27, 14, 10), M(hair), 0, 0, 0, { s: [1.0, 1.2, 0.6] });
    var pony = grp(r.head, 0, 0.27, -0.12); pony.rotation.x = 0.0; r.sways.push({ g: pony, base: 0.35, k: 0.5, kz: 0.8 });
    add(pony, sph(0.12, 12, 8), M(hair), 0, 0.04, 0, { s: [1, 1.15, 1] });
    add(pony, cone(0.12, 0.62, 12), M(hair), 0, -0.3, -0.1, { r: [Math.PI - 0.25, 0, 0] });
    add(pony, tor(0.1, 0.02), M(0xd8b24a), 0, -0.02, 0, { r: [Math.PI / 2, 0, 0], noOl: true });
    [-1, 1].forEach(function (s) { add(r.head, cone(0.06, 0.26, 8), M(0xffcfb4), s * 0.28, 0.02, 0, { r: [0, 0, -s * 1.38] }); });
    [0.35, -0.1].forEach(function (a, i) { add(r.head, sph(0.05, 8, 6), M(0xd8b24a), 0.17 + i * 0.03, 0.19 - i * 0.02, 0.17, { s: [0.6, 1.5, 0.25], r: [0, 0, -0.9 + a] }); });
    /* corpo */
    add(r.hips, cyl(0.16, 0.2, 0.6, 18), M(0xece0c4), 0, 0.2, 0);
    add(r.hips, cyl(0.19, 0.2, 0.3, 18), M(0x7c5535), 0, 0.17, 0);
    add(r.hips, cyl(0.2, 0.3, 0.3, 20), M(0xece0c4), 0, -0.14, 0);
    add(r.hips, cyl(0.22, 0.23, 0.05, 18), M(0x5e3f26), 0, 0.02, 0);
    add(r.hips, box(0.04, 0.5, 0.012), M(0x5e3f26), 0.02, 0.3, 0.2, { r: [0, 0, -0.6] });
    var cloak = grp(r.hips, 0, 0.5, 0); r.sways.push({ g: cloak, base: 0.0, k: 0.25 });
    add(cloak, cyl(0.2, 0.36, 0.78, 22, true, 0.42 * Math.PI, 1.16 * Math.PI), M(green, { side: THREE.DoubleSide }), 0, -0.36, -0.01, { noOl: true });
    add(cloak, cyl(0.2, 0.26, 0.14, 20, true, 0.12 * Math.PI, 1.76 * Math.PI), M(green, { side: THREE.DoubleSide }), 0, -0.03, 0, { noOl: true });
    add(cloak, sph(0.2, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), M(green, { side: THREE.DoubleSide }), 0, -0.03, -0.1, { s: [1, 0.9, 0.7], noOl: true });
    add(r.hips, cyl(0.2, 0.31, 0.24, 22, true, 0.1 * Math.PI, 1.8 * Math.PI), M(green, { side: THREE.DoubleSide }), 0, 0.36, 0.0, { noOl: true });
    add(r.hips, box(0.09, 0.04, 0.03), M(0x6b4a2a), 0, 0.47, 0.2, { r: [0, 0, 0.12] });
    /* aljava + flechas + arco nas costas */
    var qv = grp(r.hips, -0.1, 0.28, -0.24); qv.rotation.set(0.0, 0, 0.35);
    add(qv, cyl(0.065, 0.055, 0.46, 10), M(0x6b4a2a), 0, 0, 0);
    [-1, 0, 1].forEach(function (i) { add(qv, cyl(0.009, 0.009, 0.3, 5), M(0xd9c49a), i * 0.025, 0.3, 0); add(qv, box(0.05, 0.1, 0.012), M(0x6bbf6a), i * 0.025, 0.4, 0, { r: [0, i * 0.3, 0] }); });
    add(r.hips, tor(0.42, 0.012, Math.PI * 0.95), M(0x6b4a2a), 0.12, 0.2, -0.26, { r: [0.0, 0.0, 1.9], noOl: true });
    var A = { ur: 0.058, fr: 0.055, flare: 1.35, up: 0xece0c4, fo: 0xece0c4, hand: 0x7c5535, hr: 0.058 };
    arm(r, -1, A); arm(r, 1, A);
    leg(r, -1, { pants: 0x5b4a30, boot: 0x4e6a3a }); leg(r, 1, { pants: 0x5b4a30, boot: 0x4e6a3a });
    r.off = { eL: -0.12, eR: -0.12, zL: 0.06, zR: 0.06 };
    return finish(r);
  };

  /* BIT — robô redondo perolado, visor com rosto luminoso, moeda dourada no peito, avental. */
  BUILD.bit = function () {
    var r = newRig(), pearl = 0xe6f0ff, gold = 0xe0b43c;
    r.baseY = 0.05;
    var bodyY = 0.5;
    add(r.hips, sph(0.36, 22, 16), M(pearl), 0, bodyY - 0.72, 0, { s: [1, 1.12, 0.92] });
    var head = grp(r.hips, 0, 1.2 - 0.72, 0); r.head = head;
    add(head, sph(0.34, 24, 16), M(pearl), 0, 0, 0, { s: [1, 0.95, 0.95] });
    add(head, sph(1, 20, 14), M(0x141c48), 0, -0.01, 0.255, { s: [0.27, 0.19, 0.12] });
    ellDecal(head, 'bit', [0, -0.01, 0.255], [0.277, 0.197, 0.127], 1.9, Math.PI / 2 - 0.78, 1.56);
    [-1, 1].forEach(function (s) { add(head, cyl(0.1, 0.1, 0.06, 18), M(gold), s * 0.335, 0.0, 0, { r: [0, 0, Math.PI / 2] }); add(head, cyl(0.065, 0.065, 0.07, 14), M(0xf3d070), s * 0.338, 0.0, 0, { r: [0, 0, Math.PI / 2], noOl: true }); });
    add(head, cyl(0.012, 0.012, 0.16, 6), M(0x9bb0c8), 0.0, 0.42, 0, { noOl: true });
    var ball = add(head, sph(0.05, 10, 8), M(0xff7ad8, { emissive: 0xff7ad8, emissiveIntensity: 0.6 }), 0, 0.52, 0);
    var ant = grp(head, 0, 0.34, 0); r.sways.push({ g: ant, base: 0, k: 0.3 });
    /* moeda e avental */
    var coin = canvasTex(128, 128, function (c, w, h) {
      c.fillStyle = '#f4c542'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = '#b98a1c'; c.lineWidth = 8; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.stroke();
      c.fillStyle = '#a8761a'; c.font = 'bold 74px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('B', 64, 70);
      c.fillRect(54, 20, 6, 14); c.fillRect(70, 20, 6, 14); c.fillRect(54, 96, 6, 14); c.fillRect(70, 96, 6, 14);
    });
    var cp = new THREE.Mesh(new THREE.CircleGeometry(0.115, 24), new THREE.MeshBasicMaterial({ map: coin })); cp.position.set(0, -0.04, 0.318); cp.userData.noOl = true; r.hips.add(cp);
    add(r.hips, cyl(0.12, 0.12, 0.03, 22), M(gold), 0, -0.04, 0.31, { r: [Math.PI / 2, 0, 0], noOl: true });
    add(r.hips, cyl(0.41, 0.375, 0.28, 24, true, -0.5 * Math.PI, 1.0 * Math.PI), M(0x6d4a34, { side: THREE.DoubleSide }), 0, -0.3, 0, { s: [1, 1, 0.92], noOl: true });
    add(r.hips, box(0.14, 0.12, 0.03), M(0x5a3c28), 0.09, -0.36, 0.3);
    add(r.hips, cone(0.025, 0.2, 5), M(0xffffff), 0.1, -0.27, 0.3, { r: [0, 0, -0.35], noOl: true });
    var A = { x: 0.34, y: 0.2, ur: 0.08, fr: 0.07, up: pearl, fo: pearl, hand: pearl, hr: 0.085 };
    arm(r, -1, A); arm(r, 1, A);
    var tab = grp(r.arm[-1].f, 0.0, -0.3, 0.12); tab.rotation.x = -0.25;
    add(tab, box(0.2, 0.26, 0.025), M(0xb08a62), 0, 0, 0); add(tab, box(0.17, 0.22, 0.01), M(0xf1e6c8), 0, 0, 0.016, { noOl: true });
    /* "pés" minúsculos para o balanço ao andar */
    [-1, 1].forEach(function (s) { var p = grp(r.body, s * 0.13, 0.18, 0); add(p, sph(0.09, 10, 8), M(pearl), 0, -0.05, 0.02, { s: [1, 0.7, 1.4] }); r.leg[s] = p; });
    r.off = { eL: -0.9, zL: 0.25, aL: -0.2, eR: -0.2, zR: 0.4 };
    r.ticks.push(function (t, P) { r.body.position.y = r.baseY + 0.04 + Math.sin(t * 2.4) * 0.025 + P.bodyY; });
    r.sways.push({ g: ant, base: 0, k: 0.4 });
    return finish(r, 0.012);
  };

  /* NUL — figura encapuzada de manto roxo, rosto vazio com olhos magenta, pixels flutuando. */
  BUILD.nul = function () {
    var r = newRig(), robe = 0x5f40a0, dark = 0x150c26;
    r.baseY = 0.08;
    add(r.hips, cyl(0.2, 0.44, 1.2, 22), M(robe), 0, -0.02, 0);
    add(r.hips, cyl(0.23, 0.28, 0.1, 18), M(0x4a3188), 0, 0.5, 0);
    add(r.hips, tor(0.12, 0.016), M(0xc4c8e0), 0, 0.5, 0.0, { r: [Math.PI / 2, 0, 0], noOl: true });
    var hood = grp(r.head, 0, 0.02, 0);
    add(hood, sph(0.31, 22, 16), M(0x6c4ab4), 0, 0.02, -0.03, { s: [1, 1.12, 1] });
    add(hood, cone(0.14, 0.3, 10), M(0x6c4ab4), 0, 0.3, -0.16, { r: [-0.9, 0, 0] });
    add(r.head, sph(1, 20, 14), M(dark), 0, -0.02, 0.15, { s: [0.2, 0.26, 0.13] });
    add(r.head, tor(0.22, 0.04, Math.PI * 2), M(0x7a58c4), 0, -0.01, 0.2, { s: [0.9, 1.22, 0.8] });
    ellDecal(r.head, 'nul', [0, -0.02, 0.15], [0.207, 0.267, 0.134], 1.7, Math.PI / 2 - 0.85, 1.7);
    glow(r.head, 0xff5cf0, 0.5, 0, 0.03, 0.31);
    var A = { ur: 0.075, fr: 0.08, flare: 1.9, up: robe, fo: 0x553a94, hand: dark, hr: 0.055 };
    arm(r, -1, A); arm(r, 1, A);
    r.off = { aL: -0.45, eL: -1.0, zL: 0.1, eR: -0.15, zR: 0.12 };
    /* pixels em órbita */
    var px = grp(r.root, 0, 0, 0), list = [];
    for (var i = 0; i < 16; i++) { var m = add(px, box(0.06, 0.06, 0.06), B(i % 3 ? 0xff4fe0 : 0x3fe8ff), 0, 0, 0, { noOl: true, noShadow: true }); m.scale.setScalar(0.5 + (i % 4) * 0.35); list.push({ m: m, a: i * 2.4, h: (i % 8) / 8, rr: 0.5 + (i % 3) * 0.12, sp: 0.5 + (i % 5) * 0.12 }); }
    r.ticks.push(function (t, P) {
      r.body.position.y = r.baseY + 0.06 + Math.sin(t * 1.8) * 0.05 + P.bodyY;
      list.forEach(function (o) { var a = o.a + t * o.sp, hh = ((o.h + t * 0.12 * o.sp) % 1); o.m.position.set(Math.cos(a) * o.rr, 0.15 + hh * 1.7, Math.sin(a) * o.rr); o.m.rotation.set(a, a * 1.3, 0); o.m.material.opacity = 1; });
    });
    r.sways.push({ g: hood, base: 0, k: 0.1 });
    return finish(r, 0.012);
  };

  root.Chars3D = {
    has: function (k) { return !!BUILD[k]; },
    make: function (k) { return BUILD[k](); }
  };
})(typeof window !== 'undefined' ? window : this);
