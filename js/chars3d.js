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

  /* ---------- Personagens a partir da arte original ---------- */
  var BUILD = {};

  /* A silhueta (canal alfa) da arte vira uma malha 3D "inflada": frente com a ilustração em escala 1:1,
     costas com uma versão borrada/escurecida (sem rosto). Ver assets/portraits/<nome>.webp. */
  var SLAB = {}, GW = 128;
  function slabBuild(name, o, done) {
    var S = SLAB[name]; if (S) { if (S.ready) done(S); else S.cb.push(done); return; }
    S = SLAB[name] = { ready: false, cb: [done] };
    var img = new Image();
    img.onload = function () {
      var iw = img.width, ih = img.height, cv = document.createElement('canvas'); cv.width = iw; cv.height = ih;
      var c = cv.getContext('2d'); c.drawImage(img, 0, 0); var px = c.getImageData(0, 0, iw, ih).data;
      var W = o.h * iw / ih, gh = Math.round(GW * ih / iw), cs = W / GW, n = (GW + 1) * (gh + 1), i, j, k;
      var mask = new Uint8Array(n), dist = new Float32Array(n);
      for (j = 0; j <= gh; j++) for (i = 0; i <= GW; i++) {
        var sx = Math.min(iw - 1, Math.round(i / GW * (iw - 1))), sy = Math.min(ih - 1, Math.round(j / gh * (ih - 1)));
        mask[j * (GW + 1) + i] = px[(sy * iw + sx) * 4 + 3] > 140 ? 1 : 0;
      }
      /* só o maior componente conectado (descarta pixels soltos) */
      var lab = new Int32Array(n), best = 0, bestN = 0, cur = 0, st = [];
      for (k = 0; k < n; k++) if (mask[k] && !lab[k]) {
        cur++; var cnt = 0; st.length = 0; st.push(k); lab[k] = cur;
        while (st.length) { var q = st.pop(); cnt++; var qi = q % (GW + 1), qj = (q / (GW + 1)) | 0, nb = [qi > 0 ? q - 1 : -1, qi < GW ? q + 1 : -1, qj > 0 ? q - GW - 1 : -1, qj < gh ? q + GW + 1 : -1];
          for (var m = 0; m < 4; m++) { var t = nb[m]; if (t >= 0 && mask[t] && !lab[t]) { lab[t] = cur; st.push(t); } } }
        if (cnt > bestN) { bestN = cnt; best = cur; }
      }
      for (k = 0; k < n; k++) mask[k] = lab[k] === best ? 1 : 0;
      /* distância à borda (chanfro 8 vizinhos) */
      for (k = 0; k < n; k++) dist[k] = mask[k] ? 1e4 : 0;
      var G1 = GW + 1, D2 = 1.414;
      for (j = 0; j <= gh; j++) for (i = 0; i <= GW; i++) { k = j * G1 + i; if (!mask[k]) continue; var d = dist[k];
        if (i > 0) d = Math.min(d, dist[k - 1] + 1); if (j > 0) d = Math.min(d, dist[k - G1] + 1);
        if (i > 0 && j > 0) d = Math.min(d, dist[k - G1 - 1] + D2); if (i < GW && j > 0) d = Math.min(d, dist[k - G1 + 1] + D2);
        if (i === 0 || j === 0 || i === GW || j === gh) d = Math.min(d, 1); dist[k] = d; }
      for (j = gh; j >= 0; j--) for (i = GW; i >= 0; i--) { k = j * G1 + i; if (!mask[k]) continue; var e = dist[k];
        if (i < GW) e = Math.min(e, dist[k + 1] + 1); if (j < gh) e = Math.min(e, dist[k + G1] + 1);
        if (i < GW && j < gh) e = Math.min(e, dist[k + G1 + 1] + D2); if (i > 0 && j < gh) e = Math.min(e, dist[k + G1 - 1] + D2); dist[k] = e; }
      var R = (o.round || 0.11) / cs, D = o.depth || 0.15;
      var pf = new Float32Array(n * 3), pb = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
      for (j = 0; j <= gh; j++) for (i = 0; i <= GW; i++) {
        k = j * G1 + i; var t = Math.min(1, Math.max(0, (dist[k] - 1) / R)), z = D * (1 - (1 - t) * (1 - t)), x = (i / GW - 0.5) * W, y = o.h * (1 - j / gh);
        pf[k * 3] = pb[k * 3] = x; pf[k * 3 + 1] = pb[k * 3 + 1] = y; pf[k * 3 + 2] = z; pb[k * 3 + 2] = -z; uv[k * 2] = i / GW; uv[k * 2 + 1] = 1 - j / gh;
      }
      for (j = 0; j < gh; j++) for (i = 0; i < GW; i++) {
        var a = j * G1 + i, b = a + 1, c2 = a + G1, d2 = c2 + 1; if (!(mask[a] && mask[b] && mask[c2] && mask[d2])) continue;
        idx.push(a, c2, b, b, c2, d2);
      }
      function geo(p, flip) {
        var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        var ii = idx.slice(); if (flip) for (var q = 0; q < ii.length; q += 3) { var tmp = ii[q + 1]; ii[q + 1] = ii[q + 2]; ii[q + 2] = tmp; }
        g.setIndex(ii); g.computeVertexNormals(); return g;
      }
      /* textura das costas: arte borrada (reduz e amplia), escurecida, sem a região do rosto */
      var bc = document.createElement('canvas'); bc.width = iw; bc.height = ih; var b = bc.getContext('2d');
      var sm = document.createElement('canvas'); sm.width = 8; sm.height = Math.round(8 * ih / iw); sm.getContext('2d').drawImage(img, 0, 0, sm.width, sm.height);
      b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high'; b.globalAlpha = 0.28; b.drawImage(sm, 0, 0, iw, ih); b.globalAlpha = 1;
      /* costas: faixas verticais de cor (chapéu/cabelo/roupa) + 30% do sombreado borrado da arte */
      var lg = b.createLinearGradient(0, 0, 0, ih); (o.back || [[0, '#666'], [1, '#666']]).forEach(function (st) { lg.addColorStop(st[0], st[1]); });
      b.globalCompositeOperation = 'destination-over'; b.fillStyle = lg; b.fillRect(0, 0, iw, ih); b.globalCompositeOperation = 'source-over';
      b.globalCompositeOperation = 'source-over'; b.fillStyle = 'rgba(10,6,24,0.28)'; b.fillRect(0, 0, iw, ih);
      b.globalCompositeOperation = 'destination-in'; b.drawImage(img, 0, 0);
      var tf = new THREE.CanvasTexture(cv), tb = new THREE.CanvasTexture(bc);
      [tf, tb].forEach(function (t) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.premultiplyAlpha = false; });
      function mat(t) { return new THREE.MeshToonMaterial({ color: 0xaaaaaa, map: t, gradientMap: GRAD, alphaTest: 0.5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: o.glow == null ? 0.62 : o.glow }); }
      S.gf = geo(pf, false); S.gb = geo(pb, true); S.mf = mat(tf); S.mb = mat(tb); S.ready = true;
      var cbs = S.cb; S.cb = []; cbs.forEach(function (fn) { fn(S); });
    };
    img.src = 'assets/portraits/' + name + '.webp';
  }
  /* Corpo da arte: malha inflada presa ao quadril; pernas/saia procedurais embaixo. */
  function artBody(rig, name, o) {
    var holder = grp(rig.hips, 0, o.bottom - 0.72, 0);
    slabBuild(name, o, function (S) {
      var f = new THREE.Mesh(S.gf, S.mf), b = new THREE.Mesh(S.gb, S.mb); f.castShadow = b.castShadow = true; f.receiveShadow = b.receiveShadow = false;
      holder.add(f); holder.add(b); outline(holder, o.ol || 0.012);
    });
    return holder;
  }
  function worldY(rig, y) { return y - 0.72; }

  /* HERÓI — garoto de cabelo castanho, óculos de aviador, túnica azul, pingente rúnico. */
  BUILD.hero = function () {
    var r = newRig(), blue = 0x3f74b8;
    artBody(r, 'hero', { h: 1.32, bottom: 0.52, back: [[0, '#7a4a28'], [0.33, '#7a4a28'], [0.4, '#3f6cae'], [1, '#3a68a8']] });
    add(r.hips, cyl(0.245, 0.285, 0.22, 20), M(blue), 0, worldY(r, 0.43), 0);
    leg(r, -1, { pants: 0x4a3a2c, boot: 0x5a3b22 }); leg(r, 1, { pants: 0x4a3a2c, boot: 0x5a3b22 });
    r.off = {};
    return finish(r);
  };

  /* ADA — maga de cabelo lilás, chapéu com estrela, casaco azul-marinho, livro dourado. */
  BUILD.ada = function () {
    var r = newRig(), navy = 0x2f3480;
    artBody(r, 'ada', { h: 1.52, bottom: 0.56, back: [[0, '#373c86'], [0.1, '#373c86'], [0.16, '#a99ae0'], [0.7, '#a99ae0'], [0.76, '#2f3480'], [1, '#2f3480']] });
    add(r.hips, cyl(0.28, 0.4, 0.5, 24), M(navy), 0, worldY(r, 0.33), 0);
    leg(r, -1, { pants: 0x2a2c56, boot: 0x2a2236 }); leg(r, 1, { pants: 0x2a2c56, boot: 0x2a2236 });
    r.off = {};
    return finish(r);
  };

  /* LIA — elfa arqueira, cabelo verde-menta em rabo de cavalo, capa verde, aljava. */
  BUILD.lia = function () {
    var r = newRig();
    artBody(r, 'lia', { h: 1.34, bottom: 0.5, back: [[0, '#76d4ba'], [0.4, '#76d4ba'], [0.46, '#4c8c47'], [0.72, '#4c8c47'], [0.78, '#e0d4b6'], [1, '#e0d4b6']] });
    add(r.hips, cyl(0.26, 0.33, 0.32, 22), M(0xe0d4b6), 0, worldY(r, 0.35), 0);
    leg(r, -1, { pants: 0x5b4a30, boot: 0x4e6a3a }); leg(r, 1, { pants: 0x5b4a30, boot: 0x4e6a3a });
    r.off = {};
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
    var r = newRig();
    r.baseY = 0.08;
    artBody(r, 'nul', { h: 1.6, bottom: 0.4, back: [[0, '#5a3d98'], [0.6, '#4a3388'], [1, '#241546']] });
    add(r.hips, cyl(0.3, 0.46, 0.45, 24), M(0x1d1138), 0, worldY(r, 0.22), 0);
    var px = grp(r.root, 0, 0, 0), list = [];
    for (var i = 0; i < 16; i++) { var m = add(px, box(0.06, 0.06, 0.06), B(i % 3 ? 0xff4fe0 : 0x3fe8ff), 0, 0, 0, { noOl: true, noShadow: true }); m.scale.setScalar(0.5 + (i % 4) * 0.35); list.push({ m: m, a: i * 2.4, h: (i % 8) / 8, rr: 0.5 + (i % 3) * 0.12, sp: 0.5 + (i % 5) * 0.12 }); }
    r.ticks.push(function (t, P) {
      r.body.position.y = r.baseY + 0.06 + Math.sin(t * 1.8) * 0.05 + P.bodyY;
      list.forEach(function (o) { var a = o.a + t * o.sp, hh = ((o.h + t * 0.12 * o.sp) % 1); o.m.position.set(Math.cos(a) * o.rr + 0, 0.15 + hh * 1.7, Math.sin(a) * o.rr); o.m.rotation.set(a, a * 1.3, 0); });
    });
    return finish(r, 0.012);
  };

  root.Chars3D = {
    has: function (k) { return !!BUILD[k]; },
    make: function (k) { return BUILD[k](); }
  };
})(typeof window !== 'undefined' ? window : this);
