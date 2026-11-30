/* Executa Python (Pyodide) fora da thread principal, para um laço infinito não travar o jogo. */
importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');

var py = null;
var readyP = loadPyodide().then(function (p) { py = p; postMessage({ type: 'ready' }); })
  .catch(function (e) { postMessage({ type: 'fatal', error: String(e) }); });

function short(err) {
  var msg = String((err && err.message) || err).trim().split('\n');
  var last = '', line = null;
  for (var i = 0; i < msg.length; i++) {
    var m = msg[i].match(/File "<exec>", line (\d+)/);
    if (m) line = m[1];
    if (msg[i].trim()) last = msg[i].trim();
  }
  return last + (line ? ' (line ' + line + ')' : '');
}

onmessage = function (e) {
  var d = e.data;
  readyP.then(function () {
    if (!py) return;
    var out = [], results = [], error = null, g = null;
    py.setStdout({ batched: function (s) { out.push(s); } });
    py.setStderr({ batched: function (s) { out.push(s); } });
    try {
      g = py.globals.get('dict')();
      py.runPython(d.code, { globals: g });
      (d.cases || []).forEach(function (c) {
        try { results.push({ v: String(py.runPython('repr(' + c + ')', { globals: g })) }); }
        catch (err) { results.push({ e: short(err) }); }
      });
    } catch (err) { error = short(err); }
    try { if (g) g.destroy(); } catch (e2) {}
    postMessage({ type: 'done', id: d.id, stdout: out.join('\n'), error: error, results: results });
  });
};
