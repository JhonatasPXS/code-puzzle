/* Interface em DOM sobre o jogo: HUD, diálogos, desafio de código, mochila, loja, oficina, ponte, menu. */
(function (root) {
  var t = I18n.t, pick = I18n.pick, C = Content;
  var overlay = document.getElementById('overlay'), panel = document.getElementById('panel'), toastEl = document.getElementById('toast');
  var G = null, onCloseCb = null, toastTimer = null;

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === 'class') n.className = props[k];
      else if (k === 'text') n.textContent = props[k];
      else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), props[k]);
      else n.setAttribute(k, props[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function itemTxt(id, n) { return C.ITEMS[id].icon + ' ' + n; }

  function costRow(cost, state) {
    var d = el('div', { class: 'cost' });
    Object.keys(cost).forEach(function (k) {
      var have = state.inv[k] || 0;
      d.appendChild(el('span', { class: have >= cost[k] ? 'yes' : 'no', text: C.ITEMS[k].icon + ' ' + have + '/' + cost[k] }));
    });
    return d;
  }

  var UI = {
    init: function (game) { G = game; },
    isOpen: function () { return !overlay.hidden; },

    toast: function (msg) {
      toastEl.textContent = msg; toastEl.classList.add('show');
      clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
    },

    open: function (node, onClose, foot, who) {
      panel.innerHTML = '';
      var body = el('div', { class: 'pbody' }, [node]); panel.appendChild(body);
      if (foot) panel.appendChild(el('div', { class: 'pfoot' }, [].concat(foot)));
      overlay.hidden = false; body.scrollTop = 0; onCloseCb = onClose || null;
      var po = document.getElementById('portrait');
      if (who && root.Portraits) { po.innerHTML = Portraits.svg(who); po.className = 'show'; } else { po.className = ''; po.innerHTML = ''; }
    },
    close: function () {
      overlay.hidden = true; panel.innerHTML = ''; document.getElementById('portrait').className = '';
      var cb = onCloseCb; onCloseCb = null;
      if (G) { G.saveNow(); G.refreshHud(); }
      if (cb) cb();
    },
    header: function (title) {
      return el('div', { class: 'row between' }, [el('h2', { text: title }), el('button', { class: 'x', text: '✕', onclick: UI.close })]);
    },

    /* Diálogo paginado com retrato. pages = [{pt,en}] ou [{who,pt,en}]; speaker = nome/ID do retrato. */
    dialog: function (speaker, pages, done, who) {
      var i = 0, say = el('div', { class: 'say' }), btn = el('button', { class: 'primary big' }), name = el('div', { class: 'who' });
      var multi = Array.isArray(pages) ? pages : [pages];
      function cur() { return multi[i]; }
      function show() {
        var pg = cur(), w = pg.who || who || null, nm = pg.who ? pick(C.NAMES[pg.who]) : speaker;
        name.textContent = nm; say.textContent = pick(pg);
        var po = document.getElementById('portrait');
        if (w && root.Portraits) { po.innerHTML = Portraits.svg(w, pg.mood); po.className = 'show'; } else { po.className = ''; po.innerHTML = ''; }
        btn.textContent = i < multi.length - 1 ? t('next') + ' ▶' : (done ? t('next') + ' ▶' : t('close'));
      }
      btn.onclick = function () {
        if (i < multi.length - 1) { i++; show(); return; }
        var cb = done; onCloseCb = null; overlay.hidden = true; panel.innerHTML = ''; document.getElementById('portrait').className = '';
        if (G) G.saveNow();
        if (cb) cb();
      };
      UI.open(el('div', {}, [name, say]), null, btn);
      show();
    },

    /* Título: continuar ou novo jogo, com resumo do progresso salvo. */
    title: function (onStart) {
      var s = G.state, has = State.hasProgress(s), lp = State.levelProgress(s.xp), box = el('div', { class: 'titlebox' });
      box.appendChild(el('h1', { text: 'Code Quest' }));
      box.appendChild(el('div', { class: 'muted', text: t('tagline') }));
      if (has) box.appendChild(el('div', { class: 'card', text: '💾 ' + t('level') + ' ' + lp.lv + ' · ' + pick(C.TITLES[lp.lv - 1]) + ' · ' + pick(C.REGIONS[s.region].name) + ' · ' + Object.keys(s.done).length + ' ✓' }));
      var go = el('button', { class: 'primary big', text: has ? '▶ ' + t('resume') : '▶ ' + t('newGame'), onclick: function () { UI.close(); onStart(!has); } });
      var foot = [go];
      if (has) {
        var nb = el('button', { text: '🆕 ' + t('newGame') });
        nb.onclick = function () { nb.textContent = t('resetAsk') + ' ' + t('confirm'); nb.className = 'primary'; nb.onclick = function () { G.resetAll(); }; };
        foot.unshift(nb);
      }
      UI.open(box, null, foot, 'ada');
    },

    /* Quiz de lógica: passos 'order' (tocar na ordem) e 'choice' (alternativas). */
    quiz: function (id, onWin) {
      var ch = C.CH[id], s = G.state, box = el('div'), si = 0, body = el('div'), fb = el('div', { class: 'res' });
      box.appendChild(UI.header('🧩 ' + pick(ch.title)));
      box.appendChild(el('details', {}, [el('summary', { text: '📖 ' + t('reread') }), el('div', { class: 'lessonbox' }, ch.lesson.map(function (p) { return el('p', { text: pick(p) }); }))]));
      box.appendChild(el('div', { class: 'muted', id: 'qprog' }));
      box.appendChild(body); box.appendChild(fb);
      var foot = el('div', { class: 'row', style: 'width:100%' });
      function shuffle(a) { var b = a.slice(), k = 1 + Math.floor(Math.random() * 5); for (var n = b.length - 1; n > 0; n--) { var r = (Math.random() * (n + 1)) | 0, x = b[n]; b[n] = b[r]; b[r] = x; } if (b.every(function (v, i) { return v === a[i]; })) b.push(b.shift()); return b; }
      function finish() {
        var first = !s.done[id], rw = State.complete(s, id, ch.reward);
        body.innerHTML = ''; foot.innerHTML = '';
        fb.className = 'res ok'; fb.textContent = '✓ ' + t('passed');
        if (rw) fb.appendChild(el('div', { class: 'reward', style: 'white-space:pre-line', text: t('reward') + ': +' + rw.xp + ' XP  ' + itemTxt('coins', rw.coins) + (rw.crystal ? '  ' + itemTxt('crystal', rw.crystal) : '') + (rw.levelUp ? '\n⭐ ' + t('levelUp', { n: rw.levelUp }) : '') }));
        G.saveNow(); G.refreshHud();
        foot.appendChild(el('button', { class: 'primary big', text: t('next') + ' ▶', onclick: function () { UI.close(); if (onWin) onWin(first); } }));
      }
      function step() {
        var st = ch.steps[si]; body.innerHTML = ''; foot.innerHTML = ''; fb.textContent = ''; fb.className = 'res';
        box.querySelector('#qprog').textContent = t('question') + ' ' + (si + 1) + '/' + ch.steps.length;
        body.appendChild(el('div', { class: 'card qtxt', text: pick(st.q) }));
        function next() { si++; if (si >= ch.steps.length) finish(); else step(); }
        if (st.t === 'choice') {
          st.opts.forEach(function (o, k) {
            var b = el('button', { class: 'opt', text: pick(o) });
            b.onclick = function () {
              if (k === st.ans) {
                Array.prototype.forEach.call(body.querySelectorAll('.opt'), function (x) { x.disabled = true; }); b.className = 'opt right'; buzzOk();
                fb.className = 'res ok'; fb.textContent = '✓ ' + t('correct') + ' ' + pick(st.why);
                foot.innerHTML = ''; foot.appendChild(el('button', { class: 'primary big', text: t('next') + ' ▶', onclick: next }));
              } else { b.className = 'opt wrong'; b.disabled = true; fb.className = 'res bad'; fb.textContent = '✗ ' + t('tryAgain'); if (root.buzz) root.buzz(40); }
            };
            body.appendChild(b);
          });
        } else {
          var picked = [], pool = shuffle(st.items.map(function (_, k) { return k; }));
          var ans = el('div', { class: 'ordbox' }), bank = el('div', { class: 'ordbank' });
          function draw() {
            ans.innerHTML = ''; bank.innerHTML = '';
            picked.forEach(function (k, n) { ans.appendChild(el('button', { class: 'opt ordi', text: (n + 1) + '. ' + pick(st.items[k]), onclick: function () { picked.splice(n, 1); draw(); } })); });
            if (!picked.length) ans.appendChild(el('div', { class: 'muted', text: t('orderHint') }));
            pool.forEach(function (k) { if (picked.indexOf(k) < 0) bank.appendChild(el('button', { class: 'opt', text: pick(st.items[k]), onclick: function () { picked.push(k); draw(); } })); });
            foot.innerHTML = '';
            var ck = el('button', { class: 'primary big', text: '✔ ' + t('check') });
            ck.disabled = picked.length !== st.items.length;
            ck.onclick = function () {
              var okk = picked.every(function (k, n) { return k === n; });
              if (okk) { fb.className = 'res ok'; fb.textContent = '✓ ' + t('correct') + ' ' + pick(st.why); buzzOk(); foot.innerHTML = ''; foot.appendChild(el('button', { class: 'primary big', text: t('next') + ' ▶', onclick: next })); }
              else { fb.className = 'res bad'; fb.textContent = '✗ ' + t('tryAgain'); if (root.buzz) root.buzz(40); }
            };
            foot.appendChild(el('button', { text: '↺', onclick: function () { picked = []; fb.textContent = ''; draw(); } })); foot.appendChild(ck);
          }
          body.appendChild(ans); body.appendChild(bank); draw();
        }
      }
      function buzzOk() { if (root.buzz) root.buzz([15, 30, 15]); }
      step();
      UI.open(box, null, foot);
    },

    /* Mochila: nível, XP, materiais, equipamentos. */
    bag: function () {
      var s = G.state, lp = State.levelProgress(s.xp), box = el('div');
      box.appendChild(UI.header('🎒 ' + t('bag')));
      box.appendChild(el('div', { class: 'card' }, [
        el('div', { class: 'row between' }, [el('b', { text: t('level') + ' ' + lp.lv + ' · ' + pick(C.TITLES[lp.lv - 1]) }), el('span', { class: 'muted', text: s.xp + ' XP' })]),
        el('div', { class: 'bar' }, [el('i', { style: 'width:' + lp.pct + '%' })]),
        lp.need ? el('div', { class: 'muted', text: lp.cur + '/' + lp.need + ' XP' }) : null
      ]));
      var mats = el('div', { class: 'grid2' });
      ['coins', 'wood', 'stone', 'crystal'].forEach(function (k) {
        mats.appendChild(el('div', { class: 'card stat' }, [el('b', { text: itemTxt(k, s.inv[k] || 0) }), el('span', { class: 'muted', text: pick(C.ITEMS[k].name) })]));
      });
      box.appendChild(el('div', { class: 'muted', text: t('materials') })); box.appendChild(mats);
      box.appendChild(el('div', { class: 'muted', style: 'margin-top:8px', text: t('gear') }));
      var any = false;
      Object.keys(C.GEAR).forEach(function (k) {
        if (!s.gear[k]) return; any = true;
        box.appendChild(el('div', { class: 'card' }, [el('b', { text: C.GEAR[k].icon + ' ' + pick(C.GEAR[k].name) }), el('div', { class: 'muted', text: pick(C.GEAR[k].desc) })]));
      });
      if (!any) box.appendChild(el('div', { class: 'card muted', text: t('none') }));
      UI.open(box);
    },

    /* Loja (moedas) ou oficina (materiais). */
    market: function (kind) {
      var s = G.state, box = el('div'), list = kind === 'shop' ? C.SHOP : C.RECIPES;
      box.appendChild(UI.header(kind === 'shop' ? '🛒 ' + t('shopTitle') : '🔨 ' + t('craftTitle')));
      box.appendChild(el('div', { class: 'muted', text: kind === 'shop' ? t('bitHello') : t('craftHint') }));
      list.forEach(function (e) {
        var g = C.GEAR[e.gear], owned = !!s.gear[e.gear], can = State.canPay(s, e.cost);
        var btn = el('button', {
          class: can && !owned ? 'primary' : '', text: owned ? '✓' : (kind === 'shop' ? t('buy') : t('make')), 'data-gear': e.gear,
          onclick: function () {
            if (owned || !State.pay(s, e.cost)) { UI.toast(t('needMore')); return; }
            s.gear[e.gear] = true; G.refreshPlayer(); G.saveNow(); G.refreshHud();
            UI.toast(kind === 'shop' ? t('boughtOk') : t('craftedOk')); UI.market(kind);
          }
        });
        if (owned || !can) btn.disabled = owned ? true : false;
        box.appendChild(el('div', { class: 'card' }, [
          el('div', { class: 'row between' }, [el('b', { text: g.icon + ' ' + pick(g.name) }), btn]),
          el('div', { class: 'muted', text: pick(g.desc) }), costRow(e.cost, s)
        ]));
      });
      UI.open(box);
    },

    /* Portão: requisitos de nível e materiais para construir a ponte. */
    bridge: function (gate, onBuilt) {
      var s = G.state, st = State.gateStatus(s, gate), box = el('div');
      box.appendChild(UI.header('🌉 ' + t('bridgeTitle')));
      box.appendChild(el('div', { class: 'muted', text: t('bridgeText') }));
      var card = el('div', { class: 'card' }, [el('b', { text: t('req') })]);
      st.rows.forEach(function (r) {
        var label = r.kind === 'level' ? t('reqLevel') + ' ' + r.have + '/' + r.need : C.ITEMS[r.id].icon + ' ' + pick(C.ITEMS[r.id].name) + ' ' + r.have + '/' + r.need;
        card.appendChild(el('div', { class: r.ok ? 'cost yes' : 'cost no', text: (r.ok ? '✓ ' : '✗ ') + label }));
      });
      box.appendChild(card);
      var bb = el('button', {
        class: st.ok ? 'good' : '', text: '🔨 ' + t('build'),
        onclick: function () { if (!State.gateStatus(s, gate).ok) return; State.pay(s, gate.cost); UI.close(); onBuilt(); }
      });
      bb.disabled = !st.ok;
      box.appendChild(bb);
      UI.open(box);
    },

    menu: function () {
      var box = el('div');
      box.appendChild(UI.header('☰ ' + t('menu')));
      var langRow = el('div', { class: 'card row between' }, [el('b', { text: t('language') }), el('div', { class: 'row' }, [
        el('button', { class: I18n.lang === 'pt' ? 'primary' : '', text: 'Português', onclick: function () { UI.setLang('pt'); } }),
        el('button', { class: I18n.lang === 'en' ? 'primary' : '', text: 'English', onclick: function () { UI.setLang('en'); } })
      ])]);
      box.appendChild(langRow);
      var M = window.Mobile;
      if (M) {
        var rowB = el('div', { class: 'card row' });
        rowB.appendChild(el('button', { text: '⛶ ' + t('fullscreen'), onclick: function () { M.fullscreen(); UI.close(); } }));
        if (!M.standalone()) rowB.appendChild(el('button', { text: '📲 ' + t('install'), onclick: function () { M.install(function (msg) { UI.toast(msg || t('installIos')); }); } }));
        box.appendChild(rowB);
      }
      var bk = el('div', { class: 'card' }, [el('b', { text: '💾 ' + t('exportTitle') })]);
      var code = el('textarea', { class: 'code', style: 'min-height:70px;margin-top:6px', placeholder: t('pasteHere'), spellcheck: 'false' });
      var rowK = el('div', { class: 'row', style: 'margin-top:6px' }, [
        el('button', { text: '📋 ' + t('exportBtn'), onclick: function () { code.value = State.exportCode(G.state); code.select(); try { navigator.clipboard.writeText(code.value); UI.toast(t('copied')); } catch (e) {} } }),
        el('button', { text: '⤵ ' + t('importBtn'), onclick: function () { var o = State.importCode(code.value); if (!o) { UI.toast(t('importBad')); return; } G.state = o; G.saveNow(); UI.toast(t('importOk')); setTimeout(function () { location.reload(); }, 600); } })
      ]);
      bk.appendChild(code); bk.appendChild(rowK); box.appendChild(bk);
      box.appendChild(el('div', { class: 'card muted', text: t('controls') }));
      box.appendChild(el('div', { class: 'muted', text: t('credits') }));
      var reset = el('button', { text: '🗑 ' + t('reset') });
      reset.onclick = function () {
        reset.textContent = t('resetAsk') + ' ' + t('confirm'); reset.className = 'primary';
        reset.onclick = function () { G.resetAll(); };
      };
      box.appendChild(reset);
      UI.open(box);
    },
    setLang: function (l) { I18n.lang = l; document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en'; G.refreshHud(); UI.menu(); },

    /* Desafio de código: aula para rever, enunciado, editor, execução, dicas. */
    challenge: function (id, onWin) {
      var ch = C.CH[id], s = G.state, hintIdx = 0;
      var box = el('div');
      box.appendChild(UI.header('🪨 ' + pick(ch.title)));
      box.appendChild(el('details', {}, [el('summary', { text: '📖 ' + t('reread') }), el('div', { class: 'lessonbox' }, ch.lesson.map(function (p) { return el('p', { text: pick(p) }); }))]));
      box.appendChild(el('div', { class: 'card' }, [el('b', { text: t('task') + ': ' }), document.createTextNode(pick(ch.task))]));

      var ta = el('textarea', { class: 'code', spellcheck: 'false', autocapitalize: 'none', autocomplete: 'off', autocorrect: 'off', placeholder: t('placeholder') });
      ta.value = s.code[id] || pick(ch.starter);
      ta.addEventListener('keydown', function (e) {
        if (e.key === 'Tab') { e.preventDefault(); var a = ta.selectionStart; ta.value = ta.value.slice(0, a) + '    ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = a + 4; }
      });
      ta.addEventListener('input', function () { s.code[id] = ta.value; });
      box.appendChild(ta);

      var out = el('pre', { class: 'out', text: '' }), res = el('div', { class: 'res' }), hintBox = el('div', { class: 'muted' });
      var runBtn = el('button', { class: 'primary big', text: '▶ ' + t('run') });
      var hintBtn = el('button', { text: '💡 ' + t('hint') });
      hintBtn.onclick = function () {
        if (hintIdx >= ch.hints.length) { hintBox.textContent = t('hintsLeft'); return; }
        hintBox.textContent = '💡 ' + pick(ch.hints[hintIdx]); hintIdx++;
      };
      box.appendChild(hintBox); box.appendChild(out); box.appendChild(res);

      PyRunner.setStatus(function (st) { if (st === 'loading') out.textContent = t('loadingPy'); else if (st === 'running') out.textContent = t('running'); });

      runBtn.onclick = function () {
        var code = ta.value; s.code[id] = code; G.saveNow();
        runBtn.disabled = true; res.textContent = ''; res.className = 'res';
        PyRunner.run(code, Check.cases(ch)).then(function (run) {
          runBtn.disabled = false;
          if (run.error === '__timeout__') { out.textContent = ''; res.className = 'res bad'; res.textContent = '✗ ' + t('timeout'); return; }
          if (run.error === '__load__') { out.textContent = ''; res.className = 'res bad'; res.textContent = '✗ ' + t('pyFail'); return; }
          out.textContent = run.stdout || (run.error ? '' : t('noOutput'));
          var r = Check.evaluate(ch, run, code);
          if (r.pass) {
            var first = !s.done[id], rw = State.complete(s, id, ch.reward);
            res.className = 'res ok'; res.textContent = '✓ ' + t('passed');
            if (rw) {
              var bits = ['+' + rw.xp + ' XP', itemTxt('coins', rw.coins), itemTxt('crystal', rw.crystal)];
              res.appendChild(el('div', { class: 'reward', text: t('reward') + ': ' + bits.join('  ') + (rw.levelUp ? '\n⭐ ' + t('levelUp', { n: rw.levelUp }) : ''), style: 'white-space:pre-line' }));
            }
            G.saveNow(); G.refreshHud();
            if (onWin) onWin(first);
          } else {
            res.className = 'res bad'; res.textContent = '✗ ' + t('failed');
            var ul = el('ul');
            r.fails.forEach(function (f) {
              var m = f.kind === 'error' ? t('errorLine', { e: f.error })
                : f.kind === 'require' ? pick(f.msg)
                : f.kind === 'stdout' ? t('gotExpected', { got: f.got || t('noOutput'), expect: f.expect })
                : f.error ? t('caseErr', { call: f.call, e: f.error }) : t('caseFail', { call: f.call, got: f.got, expect: f.expect });
              ul.appendChild(el('li', { text: m, style: 'white-space:pre-line' }));
            });
            res.appendChild(ul);
          }
        });
      };
      PyRunner.warm();
      UI.open(box, null, [hintBtn, runBtn]);
    }
  };

  root.UI = UI;
})(window);
