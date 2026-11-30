/* Estado do jogador: XP, nível, inventário, equipamentos, progresso. Puro, testável em node. */
(function (root) {
  var LEVEL_XP = [0, 40, 100, 180, 280, 400, 550, 720, 920, 1150];
  var SAVE_KEY = 'cpq.save.v1';

  function levelFor(xp) {
    var lv = 1;
    for (var i = 0; i < LEVEL_XP.length; i++) if (xp >= LEVEL_XP[i]) lv = i + 1;
    return lv;
  }
  function levelProgress(xp) {
    var lv = levelFor(xp), a = LEVEL_XP[lv - 1], b = LEVEL_XP[lv];
    if (b === undefined) return { lv: lv, cur: 0, need: 0, pct: 100 };
    return { lv: lv, cur: xp - a, need: b - a, pct: Math.round(((xp - a) / (b - a)) * 100) };
  }

  function newState() {
    return {
      v: 1, region: 'vila', pos: null, xp: 0,
      inv: { coins: 0, wood: 0, stone: 0, crystal: 0 },
      gear: { boots: false, pick: false, hat: false, cape: false },
      done: {}, seen: {}, bridge: {}, code: {}
    };
  }

  function load(storage) {
    try {
      var raw = storage.getItem(SAVE_KEY);
      if (!raw) return newState();
      var s = JSON.parse(raw), base = newState();
      Object.keys(base).forEach(function (k) {
        if (s[k] === undefined) s[k] = base[k];
        else if (typeof base[k] === 'object' && base[k] && !Array.isArray(base[k])) {
          Object.keys(base[k]).forEach(function (kk) { if (s[k] && s[k][kk] === undefined) s[k][kk] = base[k][kk]; });
        }
      });
      return s;
    } catch (e) { return newState(); }
  }
  function save(storage, s) { try { storage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {} }
  function wipe(storage) { try { storage.removeItem(SAVE_KEY); } catch (e) {} }

  function bonus(s) {
    return {
      speed: s.gear.boots ? 1.25 : 1,
      gather: s.gear.pick ? 2 : 1,
      xp: s.gear.hat ? 1.1 : 1,
      coins: s.gear.cape ? 1.1 : 1
    };
  }

  function canPay(s, cost) {
    return Object.keys(cost || {}).every(function (k) { return (s.inv[k] || 0) >= cost[k]; });
  }
  function pay(s, cost) {
    if (!canPay(s, cost)) return false;
    Object.keys(cost || {}).forEach(function (k) { s.inv[k] -= cost[k]; });
    return true;
  }
  function give(s, id, n) { s.inv[id] = (s.inv[id] || 0) + n; }

  /* Aplica a recompensa de um desafio (uma única vez por desafio). */
  function complete(s, id, reward) {
    if (s.done[id]) return null;
    var b = bonus(s), before = levelFor(s.xp);
    var xp = Math.round((reward.xp || 0) * b.xp), coins = Math.round((reward.coins || 0) * b.coins);
    s.done[id] = true;
    s.xp += xp;
    give(s, 'coins', coins);
    if (reward.crystal) give(s, 'crystal', reward.crystal);
    return { xp: xp, coins: coins, crystal: reward.crystal || 0, levelUp: levelFor(s.xp) > before ? levelFor(s.xp) : 0 };
  }

  /* Requisitos de um portão: nível mínimo + materiais. */
  function gateStatus(s, gate) {
    var rows = [], ok = true;
    if (gate.level) {
      var have = levelFor(s.xp), r = have >= gate.level;
      rows.push({ kind: 'level', id: 'level', need: gate.level, have: have, ok: r });
      ok = ok && r;
    }
    Object.keys(gate.cost || {}).forEach(function (k) {
      var h = s.inv[k] || 0, r = h >= gate.cost[k];
      rows.push({ kind: 'item', id: k, need: gate.cost[k], have: h, ok: r });
      ok = ok && r;
    });
    return { ok: ok, rows: rows };
  }

  function hasProgress(s) { return !!(s.xp > 0 || Object.keys(s.done).length || Object.keys(s.seen).some(function (k) { return k.indexOf('region_') !== 0; })); }
  function b64(str) { return typeof btoa === 'function' ? btoa(unescape(encodeURIComponent(str))) : Buffer.from(str, 'utf8').toString('base64'); }
  function unb64(str) { return typeof atob === 'function' ? decodeURIComponent(escape(atob(str))) : Buffer.from(str, 'base64').toString('utf8'); }
  /* Código de backup: cole em outro aparelho para continuar. */
  function exportCode(s) { return 'CQ1.' + b64(JSON.stringify(s)); }
  function importCode(code) {
    try {
      code = String(code || '').trim();
      if (code.indexOf('CQ1.') !== 0) return null;
      var o = JSON.parse(unb64(code.slice(4))), base = newState();
      if (!o || typeof o !== 'object' || typeof o.xp !== 'number' || !o.inv || !o.done) return null;
      Object.keys(base).forEach(function (k) { if (o[k] === undefined) o[k] = base[k]; });
      return o;
    } catch (e) { return null; }
  }

  var api = { hasProgress: hasProgress, exportCode: exportCode, importCode: importCode, LEVEL_XP: LEVEL_XP, levelFor: levelFor, levelProgress: levelProgress, newState: newState, load: load, save: save, wipe: wipe, bonus: bonus, canPay: canPay, pay: pay, give: give, complete: complete, gateStatus: gateStatus };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.State = api;
})(typeof window !== 'undefined' ? window : this);
