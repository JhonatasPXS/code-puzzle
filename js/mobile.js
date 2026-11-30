/* Recursos de celular: tela cheia, PWA (instalar/offline), wake lock, teclado virtual. */
(function (root) {
  var deferred = null, wake = null;
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  function isFs() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function lockWake() {
    try { if (navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(function (l) { wake = l; }).catch(function () {}); } catch (e) {}
  }
  root.Mobile = {
    standalone: standalone,
    fullscreen: function () {
      var d = document.documentElement, rq = d.requestFullscreen || d.webkitRequestFullscreen;
      if (rq && !isFs()) {
        var p = rq.call(d, { navigationUI: 'hide' });
        var lock = function () { try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(function () {}); } catch (e) {} };
        if (p && p.then) p.then(lock).catch(function () {}); else lock();
      } else if (isFs()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); try { screen.orientation.unlock(); } catch (e) {} }
      else if (root.UI) UI.toast(I18n.t('installIos'));
    },
    install: function (cb) {
      if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; }); cb && cb('✔'); }
      else cb && cb(null);
    },
    init: function () {
      window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
      document.addEventListener('fullscreenchange', function () { document.body.classList.toggle('fs', isFs()); });
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') lockWake(); });
      document.addEventListener('pointerdown', function once() { lockWake(); document.removeEventListener('pointerdown', once); });
      /* Teclado virtual: o painel acompanha a área visível. */
      var vv = window.visualViewport;
      function vvh() {
        var h = vv ? vv.height : window.innerHeight;
        document.documentElement.style.setProperty('--vvh', h + 'px');
        var ov = document.getElementById('overlay'); if (ov && vv) ov.style.top = vv.offsetTop + 'px';
        var ta = document.activeElement; if (ta && ta.tagName === 'TEXTAREA') setTimeout(function () { ta.scrollIntoView({ block: 'nearest' }); }, 50);
      }
      if (vv) { vv.addEventListener('resize', vvh); vv.addEventListener('scroll', vvh); } vvh();
      if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  };
})(window);
