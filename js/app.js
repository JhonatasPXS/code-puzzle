/* Interface do jogo: menu de fases, editor de blocos, animação da execução. */
(function () {
  var t = I18n.t, pick = I18n.pick;
  var app = document.getElementById('app');
  var langBtn = document.getElementById('langBtn');
  var progress = loadProgress();
  var view = { idx: null, program: [], target: null, timer: null, result: null, boardEl: null, msgEl: null, programEl: null, countEl: null };

  function loadProgress() { try { return JSON.parse(localStorage.getItem('cp.progress')) || {}; } catch (e) { return {}; } }
  function saveProgress() { try { localStorage.setItem('cp.progress', JSON.stringify(progress)); } catch (e) {} }

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === 'class') n.className = props[k];
      else if (k === 'text') n.textContent = props[k];
      else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), props[k]);
      else n.setAttribute(k, props[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  function stars(n) { return n ? new Array(n + 1).join('★') : ''; }
  function unlocked(i) { return i === 0 || !!progress[LEVELS[i - 1].id]; }

  /* ---------- Menu ---------- */
  function renderMenu() {
    stopTimer();
    view.idx = null;
    app.innerHTML = '';
    document.documentElement.lang = I18n.lang === 'pt' ? 'pt-BR' : 'en';
    langBtn.textContent = I18n.lang.toUpperCase();

    app.appendChild(el('p', { class: 'muted', text: t('tagline') }));
    var grid = el('div', { class: 'levels' });
    LEVELS.forEach(function (lv, i) {
      var open = unlocked(i);
      var b = el('button', {
        class: (progress[lv.id] ? 'done' : '') + (open ? '' : ' locked'),
        onclick: function () { if (open) openLevel(i); }
      }, [el('strong', { text: String(i + 1) }), el('small', { text: stars(progress[lv.id]) })]);
      if (!open) b.disabled = true;
      grid.appendChild(b);
    });
    app.appendChild(el('div', { class: 'card' }, [el('h2', { text: t('track1') }), grid]));
    app.appendChild(el('div', { class: 'card locked' }, [
      el('h2', { text: t('track2') + ' · ' + t('soon') }),
      el('p', { class: 'muted', text: t('pythonSoon') })
    ]));
  }

  /* ---------- Fase ---------- */
  function openLevel(i) {
    view.idx = i;
    view.program = [];
    view.target = view.program;
    renderLevel();
  }

  function renderLevel() {
    stopTimer();
    var lv = LEVELS[view.idx];
    langBtn.textContent = I18n.lang.toUpperCase();
    app.innerHTML = '';

    app.appendChild(el('button', { class: 'chip', text: '← ' + t('back'), onclick: renderMenu }));
    app.appendChild(el('h2', { text: t('level') + ' ' + (view.idx + 1) + ' · ' + pick(lv.title), style: 'margin-top:10px' }));
    app.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'muted', text: t('lesson') }),
      el('p', { text: pick(lv.lesson), style: 'margin:4px 0 8px' }),
      el('div', { class: 'muted', text: t('goal') }),
      el('div', { text: pick(lv.goal) })
    ]));

    view.boardEl = el('div', { class: 'board' });
    app.appendChild(view.boardEl);
    drawBoard(lv, null, 0);

    view.countEl = el('span', { class: 'muted' });
    view.programEl = el('div', { class: 'program' });
    app.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'row', style: 'justify-content:space-between' }, [el('h2', { text: t('yourProgram') }), view.countEl]),
      view.programEl
    ]));
    renderProgram();

    var pal = el('div', { class: 'palette' });
    lv.allowed.forEach(function (type) {
      pal.appendChild(el('button', { text: blockLabel(type), onclick: function () { addBlock(type); } }));
    });
    app.appendChild(pal);

    view.runBtn = el('button', { class: 'primary', text: '▶ ' + t('run'), onclick: runProgram });
    app.appendChild(el('div', { class: 'row', style: 'margin:12px 0' }, [
      view.runBtn,
      el('button', { text: t('reset'), onclick: resetBoard }),
      el('button', { text: t('clear'), onclick: function () { view.program = []; view.target = view.program; resetBoard(); renderProgram(); } })
    ]));
    view.msgEl = el('div', { class: 'msg' });
    view.nextEl = el('div');
    app.appendChild(view.msgEl);
    app.appendChild(view.nextEl);
  }

  function blockLabel(type) {
    return { move: '⬆ ' + t('move'), left: '↺ ' + t('left'), right: '↻ ' + t('right'), repeat: '🔁 ' + t('repeat'), 'if': '❓ ' + t('ifWall') }[type];
  }

  /* ---------- Tabuleiro ---------- */
  var ARROW = { N: '▲', E: '▶', S: '▼', W: '◀' };

  function drawBoard(lv, states, idx) {
    var rows = lv.grid, w = rows[0].length;
    var visited = {}, st = null;
    if (states) {
      for (var k = 0; k <= idx; k++) visited[states[k].x + ',' + states[k].y] = true;
      st = states[idx];
    }
    var start = null;
    rows.forEach(function (r, y) { var x = r.indexOf('S'); if (x >= 0) start = { x: x, y: y, d: lv.dir || 'E' }; });
    var cur = st || start;

    view.boardEl.style.gridTemplateColumns = 'repeat(' + w + ', var(--cell))';
    view.boardEl.innerHTML = '';
    rows.forEach(function (r, y) {
      for (var x = 0; x < w; x++) {
        var ch = r[x], c = el('div', { class: 'cell' + (ch === '#' ? ' wall' : ch === 'G' ? ' goal' : '') });
        if (ch === 'G') c.textContent = '⭐';
        if (ch === '*' && !visited[x + ',' + y]) c.textContent = '🪙';
        if (cur.x === x && cur.y === y) {
          c.appendChild(el('div', { class: 'robot' + (st && st.crash ? ' crash' : '') }, [document.createTextNode('🤖'), el('i', { text: ARROW[cur.d], style: 'top:2px;right:4px' })]));
        }
        view.boardEl.appendChild(c);
      }
    });
  }

  function resetBoard() {
    stopTimer();
    if (view.idx === null) return;
    drawBoard(LEVELS[view.idx], null, 0);
    view.msgEl.textContent = '';
    view.msgEl.className = 'msg';
    view.nextEl.innerHTML = '';
    view.runBtn.disabled = false;
  }

  /* ---------- Editor de blocos ---------- */
  function addBlock(type) {
    var lv = LEVELS[view.idx];
    if (Engine.countBlocks(view.program) >= lv.max) { say(t('tooMany'), 'bad'); return; }
    var b = { type: type };
    if (type === 'repeat') { b.count = 2; b.children = []; }
    if (type === 'if') { b.then = []; b.else = []; }
    view.target.push(b);
    if (type === 'repeat') view.target = b.children;
    if (type === 'if') view.target = b.then;
    say('', '');
    renderProgram();
  }

  function reachable(list, tgt) {
    if (list === tgt) return true;
    return list.some(function (b) {
      return (b.children && reachable(b.children, tgt)) || (b.then && reachable(b.then, tgt)) || (b['else'] && reachable(b['else'], tgt));
    });
  }

  function renderProgram() {
    var lv = LEVELS[view.idx];
    view.countEl.textContent = Engine.countBlocks(view.program) + '/' + lv.max + ' ' + t('blocks');
    view.programEl.innerHTML = '';
    var root = slot(view.program, null);
    view.programEl.appendChild(root);
  }

  function slot(list, label) {
    var s = el('div', { class: 'slot' + (view.target === list ? ' target' : ''), onclick: function (e) { e.stopPropagation(); view.target = list; renderProgram(); } });
    if (label) s.appendChild(el('div', { class: 'lbl', text: label }));
    if (!list.length && list === view.program) s.appendChild(el('div', { class: 'muted', text: t('emptyProgram') }));
    list.forEach(function (b, i) { s.appendChild(blockEl(b, list, i)); });
    return s;
  }

  function blockEl(b, list, i) {
    var del = el('button', {
      class: 'x', text: '✕', 'aria-label': 'remove',
      onclick: function (e) {
        e.stopPropagation();
        list.splice(i, 1);
        if (!reachable(view.program, view.target)) view.target = view.program;
        renderProgram();
      }
    });
    if (b.type === 'repeat') {
      var cnt = el('button', {
        class: 'count', text: String(b.count),
        onclick: function (e) { e.stopPropagation(); b.count = b.count >= 9 ? 2 : b.count + 1; renderProgram(); }
      });
      return el('div', { class: 'block ctl' }, [
        el('div', { class: 'head' }, [el('span', { text: '🔁 ' + t('repeat') }), cnt, el('span', { text: t('times') }), del]),
        slot(b.children, null)
      ]);
    }
    if (b.type === 'if') {
      return el('div', { class: 'block ctl' }, [
        el('div', { class: 'head' }, [el('span', { text: '❓ ' + t('ifWall') }), del]),
        slot(b.then, t('then')),
        slot(b['else'], t('otherwise'))
      ]);
    }
    return el('div', { class: 'block' }, [el('span', { text: blockLabel(b.type) }), del]);
  }

  /* ---------- Execução ---------- */
  function say(text, cls) { view.msgEl.textContent = text; view.msgEl.className = 'msg ' + (cls || ''); }
  function stopTimer() { if (view.timer) { clearInterval(view.timer); view.timer = null; } }

  function runProgram() {
    var lv = LEVELS[view.idx];
    stopTimer();
    view.nextEl.innerHTML = '';
    say('', '');
    var res = Engine.run(lv, view.program);
    var i = 0;
    view.runBtn.disabled = true;
    drawBoard(lv, res.states, 0);
    view.timer = setInterval(function () {
      i++;
      if (i >= res.states.length) { stopTimer(); finish(lv, res); return; }
      drawBoard(lv, res.states, i);
    }, 320);
    if (res.states.length === 1) { stopTimer(); finish(lv, res); }
  }

  function finish(lv, res) {
    view.runBtn.disabled = false;
    if (res.outcome === 'win') {
      var s = res.blocks <= lv.par ? 3 : res.blocks <= lv.par + 1 ? 2 : 1;
      progress[lv.id] = Math.max(progress[lv.id] || 0, s);
      saveProgress();
      say(t('win') + ' ' + stars(s), 'ok');
      var last = view.idx === LEVELS.length - 1;
      if (last) view.nextEl.appendChild(el('p', { class: 'muted', text: t('allDone') }));
      view.nextEl.appendChild(el('button', {
        class: 'primary', text: last ? t('back') : t('next') + ' →',
        onclick: function () { if (last) renderMenu(); else openLevel(view.idx + 1); }
      }));
    } else {
      say(t(res.outcome), 'bad');
    }
  }

  /* ---------- Idioma ---------- */
  langBtn.addEventListener('click', function () {
    I18n.lang = I18n.lang === 'pt' ? 'en' : 'pt';
    if (view.idx === null) renderMenu(); else renderLevel();
  });

  renderMenu();
})();
