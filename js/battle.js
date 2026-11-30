/* Batalhas por turnos. Ataque normal, ataque de Código (pergunta rápida: acertou = golpe forte), itens e fuga. */
(function (root) {
  var t = I18n.t, pick = I18n.pick, C = Content;
  var bag = [];
  function el() { return UI.el.apply(null, arguments); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function vary(n) { return Math.max(1, Math.round(n * (0.85 + Math.random() * 0.3))); }

  /* Só pergunta o que já foi aprendido (pedras concluídas); prefere os temas da região atual. */
  var recent = [];
  function nextQuestion(region) {
    var done = G.state.done, pool = C.CODEQ.filter(function (q) { return done[q.tp]; });
    if (!pool.length) return null;
    var local = pool.filter(function (q) { return region.order.indexOf(q.tp) >= 0; });
    var src = local.length && Math.random() < 0.65 ? local : pool;
    var fresh = src.filter(function (q) { return recent.indexOf(q) < 0; }); if (!fresh.length) fresh = src;
    var q = fresh[Math.floor(Math.random() * fresh.length)];
    recent.push(q); if (recent.length > Math.min(8, pool.length - 1)) recent.shift();
    return q;
  }

  function start(kind, region, done) {
    var s = G.state, E = C.ENEMIES[kind], st = State.stats(s), lvl = State.levelFor(s.xp);
    var foe = { hp: E.hp, max: E.hp }, busy = false, over = false;
    State.hp(s);

    var box = el('div', { class: 'battle' });
    var IMG = E.img || kind, foeImg = el('img', { class: 'foeimg', src: 'assets/enemies/' + IMG + '_0.webp', alt: '', style: E.hue ? 'filter:hue-rotate(' + E.hue + 'deg)' : '' });
    var foeBar = el('i'), foeTxt = el('span', { class: 'muted' });
    var meBar = el('i'), meTxt = el('span', { class: 'muted' });
    var log = el('div', { class: 'blog' });
    var acts = el('div', { class: 'acts' });
    box.appendChild(el('div', { class: 'foe' }, [
      el('div', { class: 'row between' }, [el('b', { text: pick(E.name) }), foeTxt]),
      el('div', { class: 'bar hp foebar' }, [foeBar]), foeImg
    ]));
    box.appendChild(el('div', { class: 'me card' }, [
      el('div', { class: 'row between' }, [el('b', { text: '🧑 ' + t('you') + ' · ⚔️ ' + st.atk + ' · 🛡️ ' + st.def }), meTxt]),
      el('div', { class: 'bar hp' }, [meBar])
    ]));
    box.appendChild(log); box.appendChild(acts);

    function say(txt, cls) { log.insertBefore(el('div', { class: cls || '', text: txt }), log.firstChild); while (log.childNodes.length > 3) log.removeChild(log.lastChild); }
    function bars() {
      foeBar.style.width = Math.max(0, foe.hp / foe.max * 100) + '%'; foeTxt.textContent = Math.max(0, foe.hp) + '/' + foe.max;
      meBar.style.width = Math.max(0, s.hp / st.maxHp * 100) + '%'; meTxt.textContent = '❤️ ' + Math.max(0, s.hp) + '/' + st.maxHp;
      meBar.className = s.hp / st.maxHp < 0.3 ? 'low' : '';
    }
    function hitFx(node) { node.classList.remove('hit'); void node.offsetWidth; node.classList.add('hit'); }
    function dmgFoe(n, txt) {
      foe.hp -= n; hitFx(foeImg); if (root.buzz) root.buzz(25);
      say(txt.replace('{n}', n), 'good'); bars();
      if (foe.hp <= 0) { win(); return true; }
      return false;
    }
    function foeTurn() {
      busy = true;
      setTimeout(function () {
        if (over) return;
        if (Math.random() < 0.1) { say('💨 ' + t('dodge'), 'muted'); busy = false; menu(); return; }
        var n = vary(Math.max(1, E.atk - st.def));
        foeImg.src = 'assets/enemies/' + IMG + '_1.webp'; setTimeout(function () { if (!over) foeImg.src = 'assets/enemies/' + IMG + '_0.webp'; }, 600);
        s.hp -= n; hitFx(box); if (root.buzz) root.buzz([40, 30, 40]);
        say('💥 ' + t('foeHits', { e: pick(E.name), n: n }), 'bad'); bars();
        if (s.hp <= 0) { lose(); return; }
        busy = false; menu();
      }, 650);
    }
    function btn(txt, cls, fn) { return el('button', { class: cls, text: txt, onclick: function () { if (!busy && !over) fn(); } }); }

    function menu() {
      acts.innerHTML = '';
      acts.appendChild(btn('⚔️ ' + t('attack'), 'primary', function () {
        var crit = Math.random() < 0.12, n = vary(Math.max(1, st.atk - E.def)) * (crit ? 2 : 1);
        if (!dmgFoe(n, (crit ? '✨ ' + t('crit') + ' ' : '⚔️ ') + t('youHit'))) foeTurn();
      }));
      acts.appendChild(btn('💻 ' + t('codeAtk'), 'good', codeAttack));
      acts.appendChild(btn('🎒 ' + t('items'), '', itemsMenu));
      acts.appendChild(btn('🏃 ' + t('flee'), '', function () {
        if (Math.random() < 0.6) { over = true; say('🏃 ' + t('fled')); setTimeout(function () { finish('flee'); }, 500); }
        else { say('🚫 ' + t('noFlee'), 'bad'); foeTurn(); }
      }));
    }
    function codeAttack() {
      var q = nextQuestion(region);
      if (!q) { say('📖 ' + t('noCodeYet'), 'muted'); return; }
      acts.innerHTML = '';
      acts.appendChild(el('div', { class: 'qbox' }, [el('div', { class: 'muted', text: '💻 ' + pick(q.q) }), q.code ? el('pre', { class: 'qcode', text: q.code }) : null]));
      var grid = el('div', { class: 'qopts' });
      q.opts.forEach(function (o, i) {
        grid.appendChild(btn(pick(o), 'opt', function () {
          busy = true;
          var right = i === q.a;
          grid.childNodes[q.a].classList.add('right'); if (!right) grid.childNodes[i].classList.add('wrong');
          setTimeout(function () {
            busy = false;
            if (right) { var n = vary(Math.max(2, Math.round(st.atk * 2.3) - E.def)); if (!dmgFoe(n, '💻 ' + t('codeHit'))) foeTurn(); }
            else { say('❌ ' + t('codeMiss', { a: pick(q.opts[q.a]) }), 'bad'); foeTurn(); }
          }, right ? 450 : 1100);
        }));
      });
      acts.appendChild(grid);
    }
    function itemsMenu() {
      acts.innerHTML = '';
      var any = false;
      Object.keys(C.CONSUM).forEach(function (k) {
        var c2 = C.CONSUM[k]; if (!c2.battle) return;
        var have = s.items[k] || 0;
        var b = btn(c2.icon + ' ' + pick(c2.name) + ' ×' + have, have ? 'primary' : '', function () {
          if (!have) return; s.items[k]--; any = true;
          if (k === 'potion') { var h = Math.min(st.maxHp - s.hp, Math.ceil(st.maxHp / 2)); s.hp += h; say('❤️ +' + h, 'good'); bars(); foeTurn(); }
          if (k === 'bomb') { if (!dmgFoe(30, '💣 ' + t('youHit'))) foeTurn(); }
        });
        b.disabled = !have; acts.appendChild(b);
      });
      acts.appendChild(btn('↩ ' + t('back'), '', menu));
    }
    function win() {
      over = true; var b = State.bonus(s);
      var xp = Math.round(E.xp * b.xp), coins = Math.round(E.coins * b.coins), lvUp = State.gainXp(s, xp), got = [];
      State.give(s, 'coins', coins); got.push('+' + xp + ' XP', UI.itemTxt('coins', coins));
      Object.keys(E.drops).forEach(function (k) { var r = E.drops[k], n = rnd(r[0], r[1]); if (k === 'crystal' && Math.random() > 0.35) n = 0; if (n) { State.give(s, k, n); got.push(UI.itemTxt(k, n)); } });
      s.kills[kind] = (s.kills[kind] || 0) + 1;
      foeImg.classList.add('gone');
      setTimeout(function () {
        acts.innerHTML = '';
        acts.appendChild(el('div', { class: 'reward', style: 'white-space:pre-line', text: '🏆 ' + t('victory') + '\n' + got.join('  ') + (lvUp ? '\n⭐ ' + t('levelUp', { n: lvUp }) : '') }));
        acts.appendChild(el('button', { class: 'primary big', text: t('next'), onclick: function () { finish('win'); } }));
      }, 500);
    }
    function lose() {
      over = true; var lost = Math.floor((s.inv.coins || 0) * 0.1); s.inv.coins -= lost;
      s.hp = Math.ceil(st.maxHp / 2);
      acts.innerHTML = '';
      acts.appendChild(el('div', { class: 'reward bad', style: 'white-space:pre-line', text: '💫 ' + t('defeat') + (lost ? '\n-' + lost + ' 🪙' : '') }));
      acts.appendChild(el('button', { class: 'primary big', text: t('next'), onclick: function () { finish('lose'); } }));
    }
    function finish(res) { G.saveNow(); G.refreshHud(); UI.close(); done(res); }

    UI.open(box);
    say('⚠️ ' + pick(E.taunt), 'muted');
    bars(); menu();
  }

  root.Battle = { start: start };
})(window);
