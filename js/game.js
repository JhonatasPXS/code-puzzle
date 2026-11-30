/* Estado global do jogo e HUD (independente do motor gráfico). */
(function (root) {
  var C = Content, t = I18n.t, pick = I18n.pick;
  /* Saves antigos: os desafios de Python da vila viraram os dos Campos de Sintaxe. */
  function migrate(s) {
    [1, 2, 3, 4, 5].forEach(function (i) {
      var a = 'vila.c' + i, b = 'campos.c' + i;
      if (s.done[a]) { s.done[b] = s.done[a]; delete s.done[a]; }
      if (s.seen[a]) { s.seen[b] = true; delete s.seen[a]; }
    });
    if (!C.REGIONS[s.region]) { s.region = 'vila'; s.pos = null; }
    if (s.done['campos.c1'] && !s.bridge.vila) s.bridge.vila = true;
    return s;
  }
  var G = root.G = {
    state: migrate(State.load(localStorage)),
    world: null,
    saveNow: function () {
      if (G.world && G.world.player && G.world.ready) G.state.pos = { x: Math.round(G.world.player.x), y: Math.round(G.world.player.y) };
      State.save(localStorage, G.state);
      var si = document.getElementById('saveInd');
      if (si) { si.classList.add('on'); clearTimeout(G._sit); G._sit = setTimeout(function () { si.classList.remove('on'); }, 900); }
    },
    refreshHud: function () {
      var s = G.state, lp = State.levelProgress(s.xp);
      document.getElementById('hudLevel').textContent = '⭐ ' + t('level') + ' ' + lp.lv + ' · ' + pick(C.TITLES[lp.lv - 1]);
      document.getElementById('hudCoins').textContent = '🪙 ' + (s.inv.coins || 0) + '  🪵 ' + (s.inv.wood || 0) + '  🪨 ' + (s.inv.stone || 0) + '  💎 ' + (s.inv.crystal || 0);
      document.getElementById('hudRegion').textContent = pick(C.REGIONS[s.region].name);
      document.getElementById('xpfill').style.width = lp.pct + '%';
      var stt = State.stats(s), hpN = State.hp(s), hpEl = document.getElementById('hudHp');
      if (hpEl) { hpEl.textContent = '❤️ ' + hpN + '/' + stt.maxHp; hpEl.className = 'pill' + (hpN / stt.maxHp < 0.3 ? ' low' : ''); }
      if (G.world && G.world.ready) { G.world.updateAct(true); G.world.refreshStones(); }
    },
    refreshPlayer: function () {},
    resetAll: function () { State.wipe(localStorage); G.state = State.newState(); location.reload(); },
    act: function () { if (G.world && G.world.ready && !UI.isOpen()) G.world.interactNearest(); }
  };
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  root.buzz = buzz;
})(window);
