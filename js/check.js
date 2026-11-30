/* Avalia o resultado da execução de um desafio. Puro, testável em node.
   run = { stdout, error, results: [{v}|{e}] }  (results = repr() de cada chamada de teste) */
(function (root) {
  function cases(ch) {
    return ch.check.type === 'function' ? ch.check.cases.map(function (c) { return c.call; }) : [];
  }

  function evaluate(ch, run, code) {
    var fails = [], c = ch.check;
    if (run.error) return { pass: false, fails: [{ kind: 'error', error: run.error }] };

    (c.require || []).forEach(function (r) {
      if (!new RegExp(r.re).test(code)) fails.push({ kind: 'require', msg: r.msg });
    });
    (c.forbid || []).forEach(function (r) {
      if (new RegExp(r.re).test(code)) fails.push({ kind: 'require', msg: r.msg });
    });

    if (c.type === 'stdout') {
      var got = String(run.stdout || '').trim();
      if (got !== c.expect) fails.push({ kind: 'stdout', got: got, expect: c.expect });
    } else {
      c.cases.forEach(function (cs, i) {
        var r = (run.results || [])[i] || { e: 'no result' };
        if (r.e) fails.push({ kind: 'case', call: cs.call, error: r.e, expect: cs.expect });
        else if (r.v !== cs.expect) fails.push({ kind: 'case', call: cs.call, got: r.v, expect: cs.expect });
      });
    }
    return { pass: fails.length === 0, fails: fails };
  }

  var api = { evaluate: evaluate, cases: cases };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Check = api;
})(typeof window !== 'undefined' ? window : this);
