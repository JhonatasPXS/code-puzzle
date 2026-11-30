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
  /* Parágrafo de aula: texto normal ou bloco de código (começa com ```). */
  function para(p, tag) {
    var x = I18n.pick(p);
    if (x.indexOf('```\n') === 0) return el('pre', { class: 'lcode', text: x.slice(4) });
    return el(tag || 'p', { text: x });
  }
  function itemTxt(id, n) { return C.ITEMS[id].icon + ' ' + n; }

  function buzzUI() { if (root.buzz) root.buzz(15); }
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
        name.textContent = nm; say.innerHTML = ''; say.appendChild(para(pg, 'div'));
        if (multi.length > 2) say.appendChild(el('div', { class: 'pgn muted', text: (i + 1) + ' / ' + multi.length }));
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
      box.appendChild(el('details', {}, [el('summary', { text: '📖 ' + t('reread') }), el('div', { class: 'lessonbox' }, ch.lesson.map(function (p) { return para(p); }))]));
      box.appendChild(el('div', { class: 'muted', id: 'qprog' }));
      box.appendChild(body); box.appendChild(fb);
      var foot = el('div', { class: 'row', style: 'width:100%' });
      function shuffle(a) { var b = a.slice(), k = 1 + Math.floor(Math.random() * 5); for (var n = b.length - 1; n > 0; n--) { var r = (Math.random() * (n + 1)) | 0, x = b[n]; b[n] = b[r]; b[r] = x; } if (b.every(function (v, i) { return v === a[i]; })) b.push(b.shift()); return b; }
      function finish() {
        var first = !s.done[id], rw = State.complete(s, id, ch.reward);
        body.innerHTML = ''; foot.innerHTML = '';
        fb.className = 'res ok'; fb.textContent = '✓ ' + t('passed');
        if (rw) fb.appendChild(el('div', { class: 'reward', style: 'white-space:pre-line', text: t('reward') + ': +' + rw.xp + ' XP' + (rw.focus ? ' ⚡' : '') + '  ' + itemTxt('coins', rw.coins) + (rw.crystal ? '  ' + itemTxt('crystal', rw.crystal) : '') + (rw.levelUp ? '\n⭐ ' + t('levelUp', { n: rw.levelUp }) : '') }));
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
              var okk = picked.every(function (k, n) { return k === n || JSON.stringify(st.items[k]) === JSON.stringify(st.items[n]); });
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
        var lvg = +s.gear[k] || 0; if (!lvg) return; any = true; var g = C.GEAR[k];
        box.appendChild(el('div', { class: 'card shopitem' }, [el('div', { class: 'ico', text: g.icon }), el('div', { class: 'info' }, [
          el('div', { class: 'row between' }, [el('b', { text: pick(g.name) }), el('span', { class: 'pips', text: '★★★'.slice(0, lvg) + '☆☆☆'.slice(0, g.tiers.length - lvg) })]),
          el('div', { class: 'muted', text: pick(g.desc).replace('{v}', g.tiers[lvg - 1].v) })])]));
      });
      if (!any) box.appendChild(el('div', { class: 'card muted', text: t('none') }));
      box.appendChild(el('div', { class: 'muted', style: 'margin-top:8px', text: t('tabItems') }));
      var anyI = false, now = Date.now();
      var act = [];
      if (s.buff.focus > 0) act.push('⚡ ' + t('buffFocus'));
      if (s.buff.clover > 0) act.push('🍀 ' + t('buffClover', { n: s.buff.clover }));
      if (s.buff.compassUntil > now) act.push('🧭 ' + t('buffCompass', { n: Math.ceil((s.buff.compassUntil - now) / 1000) }));
      if (act.length) box.appendChild(el('div', { class: 'card buffs', text: t('active') + ': ' + act.join(' · ') }));
      Object.keys(C.CONSUM).forEach(function (k) {
        var have = s.items[k] || 0; if (!have) return; anyI = true; var c2 = C.CONSUM[k];
        var use = el('button', { class: 'primary', text: t('use'), onclick: function () {
          if (k === 'bomb') { UI.toast(t('battleOnly')); return; } if (k === 'potion') { var mh = State.stats(s).maxHp; if (State.hp(s) >= mh) { UI.toast(t('fullHp')); return; } s.hp = Math.min(mh, s.hp + Math.ceil(mh / 2)); G.refreshHud(); } s.items[k]--; if (k === 'focus') s.buff.focus = 1; if (k === 'clover') s.buff.clover += 5; if (k === 'compass') s.buff.compassUntil = Math.max(Date.now(), s.buff.compassUntil) + 180000;
          buzzUI(); UI.toast(c2.icon + ' ' + t('used')); G.saveNow(); UI.bag();
        } });
        box.appendChild(el('div', { class: 'card shopitem' }, [el('div', { class: 'ico', text: c2.icon }), el('div', { class: 'info' }, [
          el('div', { class: 'row between' }, [el('b', { text: pick(c2.name) }), el('span', { class: 'muted', text: '×' + have })]),
          el('div', { class: 'muted', text: pick(c2.desc) })]), use]));
      });
      if (!anyI) box.appendChild(el('div', { class: 'card muted', text: t('noItems') }));
      UI.open(box);
    },

    /* Loja (moedas) ou oficina (materiais). */
    market: function (kind, tab) {
      var s = G.state, box = el('div'), shop = kind === 'shop', lv = State.levelFor(s.xp);
      tab = tab || 'gear';
      box.appendChild(UI.header(shop ? '🛒 ' + t('shopTitle') : '🔨 ' + t('craftTitle')));
      /* Carteira */
      var wal = el('div', { class: 'wallet' });
      ['coins', 'wood', 'stone', 'crystal'].forEach(function (k) { wal.appendChild(el('span', { class: 'chip', text: itemTxt(k, s.inv[k] || 0) })); });
      box.appendChild(wal);
      if (shop) {
        var lines = C.BIT_LINES, ln = lines[Math.floor(Math.random() * lines.length)];
        box.appendChild(el('div', { class: 'npcline' }, [el('b', { text: 'Bit' }), el('span', { text: pick(ln) })]));
        var tabs = el('div', { class: 'tabs' });
        [['gear', '🛡️ ' + t('tabGear')], ['items', '🧪 ' + t('tabItems')], ['sell', '💰 ' + t('tabSell')]].forEach(function (tb) {
          tabs.appendChild(el('button', { class: tb[0] === tab ? 'on' : '', text: tb[1], onclick: function () { UI.market(kind, tb[0]); } }));
        });
        box.appendChild(tabs);
      } else box.appendChild(el('div', { class: 'muted', text: t('craftHint') }));

      function pips(n, max) { var str = ''; for (var i = 0; i < max; i++) str += i < n ? '★' : '☆'; return str; }
      function refresh() { G.refreshPlayer(); G.saveNow(); G.refreshHud(); UI.market(kind, tab); }

      if (tab === 'gear') {
        Object.keys(C.GEAR).forEach(function (k) {
          var g = C.GEAR[k]; if (g.at !== (shop ? 'shop' : 'craft')) return;
          var cur = +s.gear[k] || 0, max = g.tiers.length, nx = g.tiers[cur], locked = nx && nx.lvl && lv < nx.lvl;
          var nowTxt = cur ? t('gearNow', { e: pick(g.desc).replace('{v}', g.tiers[cur - 1].v) }) : t('gearNone');
          var nextTxt = nx ? t('gearNext', { e: pick(g.desc).replace('{v}', nx.v) }) : t('gearMax');
          var can = nx && !locked && State.canPay(s, nx.cost);
          var btn = el('button', {
            class: can ? 'primary' : '',
            text: !nx ? t('max') : locked ? '🔒 ' + t('level') + ' ' + nx.lvl : (cur ? t('upgrade') : (shop ? t('buy') : t('make'))),
            onclick: function () {
              if (!nx || locked) return;
              if (!State.pay(s, nx.cost)) { UI.toast(t('needMore')); return; }
              s.gear[k] = cur + 1; buzzUI(); UI.toast(g.icon + ' ' + pick(g.name) + ' ' + pips(cur + 1, max)); refresh();
            }
          });
          btn.disabled = !nx || locked;
          box.appendChild(el('div', { class: 'card shopitem tier' + cur }, [
            el('div', { class: 'ico', text: g.icon }),
            el('div', { class: 'info' }, [
              el('div', { class: 'row between' }, [el('b', { text: pick(g.name) }), el('span', { class: 'pips', text: pips(cur, max) })]),
              el('div', { class: 'muted', text: nowTxt }),
              el('div', { class: 'nexteff', text: nextTxt }),
              nx ? costRow(nx.cost, s) : null
            ]),
            btn
          ]));
        });
      }
      if (tab === 'items') {
        Object.keys(C.CONSUM).forEach(function (k) {
          var c2 = C.CONSUM[k], have = s.items[k] || 0, can = State.canPay(s, c2.cost);
          var buy = el('button', { class: can ? 'primary' : '', text: t('buy'), onclick: function () {
            if (!State.pay(s, c2.cost)) { UI.toast(t('needMore')); return; }
            s.items[k] = (s.items[k] || 0) + 1; buzzUI(); UI.toast(c2.icon + ' +1'); refresh();
          } });
          buy.disabled = !can;
          box.appendChild(el('div', { class: 'card shopitem' }, [
            el('div', { class: 'ico', text: c2.icon }),
            el('div', { class: 'info' }, [
              el('div', { class: 'row between' }, [el('b', { text: pick(c2.name) }), el('span', { class: 'muted', text: t('have', { n: have }) })]),
              el('div', { class: 'muted', text: pick(c2.desc) }), costRow(c2.cost, s)
            ]),
            buy
          ]));
        });
        box.appendChild(el('div', { class: 'muted small', text: t('useInBag') }));
      }
      if (tab === 'sell') {
        var mult = State.bonus(s).sell;
        Object.keys(C.SELL).forEach(function (k) {
          var have = s.inv[k] || 0, price = Math.max(1, Math.round(C.SELL[k] * mult));
          function sell(n) { n = Math.min(n, s.inv[k] || 0); if (!n) return; s.inv[k] -= n; State.give(s, 'coins', n * price); buzzUI(); UI.toast('+' + n * price + ' 🪙'); refresh(); }
          var b1 = el('button', { text: '1', onclick: function () { sell(1); } }), b10 = el('button', { text: '10', onclick: function () { sell(10); } });
          b1.disabled = b10.disabled = !have;
          box.appendChild(el('div', { class: 'card shopitem' }, [
            el('div', { class: 'ico', text: C.ITEMS[k].icon }),
            el('div', { class: 'info' }, [
              el('div', { class: 'row between' }, [el('b', { text: pick(C.ITEMS[k].name) }), el('span', { class: 'muted', text: t('have', { n: have }) })]),
              el('div', { class: 'muted', text: t('sellPrice', { n: price }) }),
              k === 'crystal' ? el('div', { class: 'warn small', text: t('keepCrystal') }) : null
            ]),
            el('div', { class: 'sellbtns' }, [b1, b10])
          ]));
        });
      }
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
      box.appendChild(el('details', {}, [el('summary', { text: '📖 ' + t('reread') }), el('div', { class: 'lessonbox' }, ch.lesson.map(function (p) { return para(p); }))]));
      box.appendChild(el('div', { class: 'card' }, [el('b', { text: t('task') + ': ' }), document.createTextNode(pick(ch.task))]));

      var ta = el('textarea', { class: 'code', spellcheck: 'false', autocapitalize: 'none', autocomplete: 'off', autocorrect: 'off', placeholder: t('placeholder') });
      ta.value = s.code[id] || pick(ch.starter);
      /* Editor amigável no celular: recuo automático, Tab/Shift-Tab, barra de teclas e ajuste de recuo. */
      function ins(txt, back) {
        var a = ta.selectionStart, b = ta.selectionEnd;
        ta.value = ta.value.slice(0, a) + txt + ta.value.slice(b);
        ta.selectionStart = ta.selectionEnd = a + txt.length - (back || 0);
        s.code[id] = ta.value; ta.focus();
      }
      function lineStart(pos) { return ta.value.lastIndexOf('\n', pos - 1) + 1; }
      function newline() {
        var a = ta.selectionStart, ls = lineStart(a), line = ta.value.slice(ls, a);
        var ind = (line.match(/^ */) || [''])[0];
        if (/:\s*(#.*)?$/.test(line)) ind += '    ';
        else if (/^\s*(return|pass|break|continue)\b/.test(line)) ind = ind.slice(0, Math.max(0, ind.length - 4));
        ins('\n' + ind);
      }
      function shiftLines(dir) {
        var a = ta.selectionStart, b = ta.selectionEnd, ls = lineStart(a), le = ta.value.indexOf('\n', b); if (le < 0) le = ta.value.length;
        var lines = ta.value.slice(ls, le).split('\n'), da = 0, total = 0;
        lines = lines.map(function (l, i) {
          if (dir > 0) { if (i === 0) da = 4; total += 4; return '    ' + l; }
          var n = Math.min(4, (l.match(/^ */) || [''])[0].length); if (i === 0) da = -n; total -= n; return l.slice(n);
        });
        ta.value = ta.value.slice(0, ls) + lines.join('\n') + ta.value.slice(le);
        ta.selectionStart = Math.max(ls, a + da); ta.selectionEnd = Math.max(ls, b + total);
        s.code[id] = ta.value; ta.focus();
      }
      function fixIndent() {
        ta.value = ta.value.replace(/\t/g, '    ').split('\n').map(function (l) {
          var n = (l.match(/^ */) || [''])[0].length; return ' '.repeat(Math.round(n / 4) * 4) + l.slice(n);
        }).join('\n');
        s.code[id] = ta.value; UI.toast('⇆ ' + t('indentFixed'));
      }
      ta.addEventListener('keydown', function (e) {
        if (e.key === 'Tab') { e.preventDefault(); if (e.shiftKey || ta.selectionStart !== ta.selectionEnd) shiftLines(e.shiftKey ? -1 : 1); else ins('    '); }
        else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); newline(); }
      });
      /* Teclados virtuais (Android) mandam a quebra de linha como beforeinput. */
      ta.addEventListener('beforeinput', function (e) {
        if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') { e.preventDefault(); newline(); }
      });
      ta.addEventListener('input', function () { s.code[id] = ta.value; });
      box.appendChild(ta);
      var keys = el('div', { class: 'codekeys' });
      [['⇥', function () { if (ta.selectionStart !== ta.selectionEnd) shiftLines(1); else ins('    '); }], ['⇤', function () { shiftLines(-1); }],
       [':', function () { ins(':'); }], ['( )', function () { ins('()', 1); }], ['" "', function () { ins('""', 1); }], ['[ ]', function () { ins('[]', 1); }],
       ['=', function () { ins(' = '); }], ['==', function () { ins(' == '); }], ['>=', function () { ins(' >= '); }], ['<=', function () { ins(' <= '); }], ['↵', newline], ['⇆ ' + t('fixIndent'), fixIndent]
      ].forEach(function (k) {
        var b = el('button', { type: 'button', text: k[0] });
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
        b.addEventListener('click', function (e) { e.preventDefault(); k[1](); });
        keys.appendChild(b);
      });
      box.appendChild(keys);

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
            if (r.near && r.near.length) {
              var nx = r.near[0];
              res.appendChild(el('div', { class: 'neartip', style: 'white-space:pre-line', text: '💡 ' + t('nearTip', { got: nx.got, expect: nx.expect }) }));
            }
            if (rw) {
              var bits = ['+' + rw.xp + ' XP' + (rw.focus ? ' ⚡' : ''), itemTxt('coins', rw.coins), itemTxt('crystal', rw.crystal)];
              res.appendChild(el('div', { class: 'reward', text: t('reward') + ': ' + bits.join('  ') + (rw.levelUp ? '\n⭐ ' + t('levelUp', { n: rw.levelUp }) : ''), style: 'white-space:pre-line' }));
            }
            G.saveNow(); G.refreshHud();
            if (onWin) onWin(first);
          } else {
            res.className = 'res bad'; res.textContent = '✗ ' + t('failed');
            var ul = el('ul');
            r.fails.forEach(function (f) {
              var m = f.kind === 'error' ? t('errorLine', { e: f.error }) + (/Indentation|unindent|indent/i.test(f.error) ? '\n💡 ' + t('indentTip') : /SyntaxError/.test(f.error) ? '\n💡 ' + (/=>|=</.test(ta.value) ? t('opTip') : /\b(if|elif|while)\b[^\n=!<>]*[^=!<>]=[^=]/.test(ta.value) ? t('eqTip') : t('syntaxTip')) : '')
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

  UI.el = el; UI.itemTxt = itemTxt;
  root.UI = UI;
})(window);
