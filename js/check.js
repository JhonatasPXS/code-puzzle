/* Avalia o resultado da execução de um desafio. Puro, testável em node.
   run = { stdout, error, results: [{v}|{e}] }  (results = repr() de cada chamada de teste) */
(function (root) {
  function cases(ch) {
    return ch.check.type === 'function' ? ch.check.cases.map(function (c) { return c.call; }) : [];
  }

  /* Comparação tolerante: ignora maiúsculas/minúsculas, acentos, espaços extras e o tipo de aspas. */
  function loose(s) {
    s = String(s == null ? '' : s);
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/"/g, "'").split('\n').map(function (l) { return l.trim().replace(/\s+/g, ' '); }).join('\n').trim().toLowerCase();
  }

  function evaluate(ch, run, code) {
    var near = [];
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
      if (got !== c.expect) {
        if (loose(got) === loose(c.expect)) near.push({ got: got, expect: c.expect });
        else fails.push({ kind: 'stdout', got: got, expect: c.expect });
      }
    } else {
      c.cases.forEach(function (cs, i) {
        var r = (run.results || [])[i] || { e: 'no result' };
        if (r.e) fails.push({ kind: 'case', call: cs.call, error: r.e, expect: cs.expect });
        else if (r.v !== cs.expect) {
          if (loose(r.v) === loose(cs.expect)) near.push({ call: cs.call, got: r.v, expect: cs.expect });
          else fails.push({ kind: 'case', call: cs.call, got: r.v, expect: cs.expect });
        }
      });
    }
    return { pass: fails.length === 0, fails: fails, near: near };
  }

  var api = { evaluate: evaluate, cases: cases, loose: loose };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Check = api;
})(typeof window !== 'undefined' ? window : this);
