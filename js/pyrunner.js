/* Gerencia o worker do Python: carrega sob demanda, limita o tempo e reinicia se travar. */
(function (root) {
  var worker = null, ready = null, nextId = 1, pending = {}, onStatus = function () {};

  function start() {
    var res, rej;
    ready = new Promise(function (a, b) { res = a; rej = b; });
    ready.catch(function () {});
    worker = new Worker('js/pyworker.js');
    worker.onmessage = function (e) {
      var d = e.data;
      if (d.type === 'ready') res();
      else if (d.type === 'fatal') { rej(new Error(d.error)); worker = null; ready = null; }
      else if (d.type === 'done' && pending[d.id]) { var p = pending[d.id]; delete pending[d.id]; clearTimeout(p.timer); p.resolve(d); }
    };
    worker.onerror = function () { rej(new Error('worker')); worker = null; ready = null; };
  }

  function run(code, cases) {
    if (!worker) { onStatus('loading'); start(); }
    var r = ready;
    return r.then(function () {
      onStatus('running');
      return new Promise(function (resolve) {
        var id = nextId++;
        var timer = setTimeout(function () {
          delete pending[id];
          try { worker.terminate(); } catch (e) {}
          worker = null; ready = null;
          resolve({ stdout: '', error: '__timeout__', results: [] });
        }, 6000);
        pending[id] = { resolve: resolve, timer: timer };
        worker.postMessage({ id: id, code: code, cases: cases });
      });
    }).catch(function () { return { stdout: '', error: '__load__', results: [] }; });
  }

  root.PyRunner = { run: run, setStatus: function (f) { onStatus = f; }, warm: function () { if (!worker) start(); } };
})(window);
