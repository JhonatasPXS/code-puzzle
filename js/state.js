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
      inv: { coins: 0, wood: 0, stone: 0, crystal: 0, shard: 0 }, hp: -1, kills: {},
      gear: { sword: 0, armor: 0, boots: 0, pick: 0, axe: 0, lantern: 0, hat: 0, cape: 0, purse: 0 },
      items: { potion: 0, bomb: 0, focus: 0, clover: 0, compass: 0 }, buff: { focus: 0, clover: 0, compassUntil: 0 },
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
      Object.keys(s.gear).forEach(function (k) { if (s.gear[k] === true) s.gear[k] = 1; else if (!s.gear[k]) s.gear[k] = 0; });
      return s;
    } catch (e) { return newState(); }
  }
  function save(storage, s) { try { storage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {} }
  function wipe(storage) { try { storage.removeItem(SAVE_KEY); } catch (e) {} }

  /* Valor do efeito do equipamento no nível atual (0 se não tiver). Usa Content.GEAR quando disponível. */
  function gv(s, k) {
    var lv = s.gear[k] === true ? 1 : (+s.gear[k] || 0), G = content().GEAR;
    if (!lv || !G || !G[k]) return 0;
    return G[k].tiers[Math.min(lv, G[k].tiers.length) - 1].v;
  }
  var CONTENT = null;
  function content() {
    if (CONTENT) return CONTENT;
    if (root && root.Content) return (CONTENT = root.Content);
    try { CONTENT = require('./content.js'); } catch (e) { CONTENT = {}; }
    return CONTENT;
  }
  function bonus(s) {
    return {
      speed: 1 + gv(s, 'boots') / 100,
      stone: gv(s, 'pick'), wood: gv(s, 'axe'),
      regrow: gv(s, 'lantern') || 45,
      xp: 1 + gv(s, 'hat') / 100,
      coins: 1 + gv(s, 'cape') / 100,
      sell: 1 + gv(s, 'purse') / 100
    };
  }

  /* Atributos de combate. */
  function stats(s) {
    var lv = levelFor(s.xp), arm = gv(s, 'armor');
    return { maxHp: 40 + 10 * (lv - 1) + arm * 10, atk: 6 + 2 * (lv - 1) + gv(s, 'sword'), def: Math.floor((lv - 1) / 2) + arm };
  }
  function hp(s) { var m = stats(s).maxHp; if (s.hp < 0 || s.hp > m) s.hp = s.hp < 0 ? m : m; return s.hp; }
  function gainXp(s, n) { var before = levelFor(s.xp); s.xp += n; var after = levelFor(s.xp); return after > before ? after : 0; }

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
    var focus = s.buff && s.buff.focus > 0;
    if (focus) s.buff.focus--;
    var xp = Math.round((reward.xp || 0) * b.xp * (focus ? 2 : 1)), coins = Math.round((reward.coins || 0) * b.coins);
    s.done[id] = true;
    s.xp += xp;
    give(s, 'coins', coins);
    if (reward.crystal) give(s, 'crystal', reward.crystal);
    return { xp: xp, focus: focus, coins: coins, crystal: reward.crystal || 0, levelUp: levelFor(s.xp) > before ? levelFor(s.xp) : 0 };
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

  var api = { hasProgress: hasProgress, exportCode: exportCode, importCode: importCode, LEVEL_XP: LEVEL_XP, levelFor: levelFor, levelProgress: levelProgress, newState: newState, load: load, save: save, wipe: wipe, bonus: bonus, stats: stats, hp: hp, gainXp: gainXp, canPay: canPay, pay: pay, give: give, complete: complete, gateStatus: gateStatus };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.State = api;
})(typeof window !== 'undefined' ? window : this);
