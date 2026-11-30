// Valida o conteúdo: textos pt/en, soluções de referência rodando em Python de verdade, lógica de estado.
// Uso: node tests/content.test.js
const { spawnSync } = require('child_process');
const Content = require('../js/content.js');
const Check = require('../js/check.js');
const State = require('../js/state.js');
const Maps = require('../js/maps.js');
const I18n = require('../js/i18n.js');

let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fail++; };

/* Soluções de referência (ficam só aqui, fora do jogo). */
const SOL = {
  'campos.c1': 'print("Hello, world!")',
  'campos.c2': 'coins = 10\nprint(coins)',
  'campos.c3': 'coins = 10\nprice = 3\nprint(coins - price)',
  'campos.c4': 'name = "Ada"\nprint(f"Hello, {name}!")',
  'campos.c5': 'def double(x):\n    return x * 2',
  'floresta.c1': 'hp = 40\nprint(hp < 50)',
  'floresta.c2': 'def door(key):\n    if key == "gold":\n        return "open"\n    else:\n        return "closed"',
  'floresta.c3': 'def grade(score):\n    if score >= 90:\n        return "A"\n    elif score >= 70:\n        return "B"\n    else:\n        return "C"',
  'floresta.c4': 'def can_enter(level, has_key):\n    return level >= 3 and has_key',
  'floresta.c5': 'def battle_move(hp, has_potion):\n    if hp < 20 and has_potion:\n        return "heal"\n    elif hp < 20:\n        return "flee"\n    return "attack"',
  'montanha.c1': 'for i in range(1, 6):\n    print(i)',
  'montanha.c2': 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("Go!")',
  'montanha.c3': 'def total(n):\n    s = 0\n    for i in range(1, n + 1):\n        s += i\n    return s',
  'montanha.c4': 'def count_big(nums, limit):\n    c = 0\n    for n in nums:\n        if n > limit:\n            c += 1\n    return c',
  'montanha.c5': 'def first_negative(nums):\n    for n in nums:\n        if n < 0:\n            return n\n    return None',
  'torre.c1': 'def ends(items):\n    return [items[0], items[-1]]',
  'torre.c2': 'def top_sum(scores, k):\n    return sum(sorted(scores, reverse=True)[:k])',
  'torre.c3': 'def shout(text):\n    return text.strip().upper() + "!"',
  'torre.c4': 'def price_of(shop, item):\n    return shop.get(item, 0)',
  'torre.c5': 'def best_player(scores):\n    best = None\n    for n in scores:\n        if best is None or scores[n] > scores[best]:\n            best = n\n    return best'
};
// Respostas erradas plausíveis: nenhuma deve passar.
const WRONG = {
  'campos.c1': ['print("hello world")', '', 'print("Hello, world")'],
  'campos.c2': ['print(10)', 'coins = 10', 'coins = 5\nprint(coins)'],
  'campos.c3': ['print(7)', 'coins = 10\nprice = 3\nprint(coins + price)'],
  'campos.c4': ['print("Hello, Ada!")', 'name = "Ada"\nprint("Hello, name!")'],
  'campos.c5': ['def double(x):\n    pass', 'def double(x):\n    return x + 2', 'def double(x):\n    return x * 3'],
  'floresta.c1': ['hp = 40\nprint(True)', 'hp = 40\nprint(hp > 50)'],
  'floresta.c2': ['def door(key):\n    return "open"', 'def door(key):\n    return "closed"'],
  'floresta.c3': ['def grade(score):\n    if score >= 70:\n        return "B"\n    elif score >= 90:\n        return "A"\n    else:\n        return "C"'],
  'floresta.c4': ['def can_enter(level, has_key):\n    return level >= 3 or has_key', 'def can_enter(level, has_key):\n    return has_key'],
  'floresta.c5': ['def battle_move(hp, has_potion):\n    if hp < 20:\n        return "flee"\n    return "attack"', 'def battle_move(hp, has_potion):\n    if hp <= 20 and has_potion:\n        return "heal"\n    elif hp <= 20:\n        return "flee"\n    return "attack"'],
  'montanha.c1': ['print(1)\nprint(2)\nprint(3)\nprint(4)\nprint(5)', 'for i in range(5):\n    print(i)', 'for i in range(1, 5):\n    print(i)'],
  'montanha.c2': ['print(3)\nprint(2)\nprint(1)\nprint("Go!")', 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\n    print("Go!")'],
  'montanha.c3': ['def total(n):\n    return n * (n + 1) // 2', 'def total(n):\n    s = 0\n    for i in range(1, n + 1):\n        s += i\n        return s', 'def total(n):\n    s = 0\n    for i in range(n):\n        s += i\n    return s'],
  'montanha.c4': ['def count_big(nums, limit):\n    c = 0\n    for n in nums:\n        if n >= limit:\n            c += 1\n    return c', 'def count_big(nums, limit):\n    return len(nums)'],
  'montanha.c5': ['def first_negative(nums):\n    for n in nums:\n        if n < 0:\n            return n\n        return None', 'def first_negative(nums):\n    return min(nums)'],
  'torre.c1': ['def ends(items):\n    return [items[0], items[1]]', 'def ends(items):\n    return items[0], items[-1]'],
  'torre.c2': ['def top_sum(scores, k):\n    return sum(sorted(scores)[:k])', 'def top_sum(scores, k):\n    return max(scores) * k'],
  'torre.c3': ['def shout(text):\n    return text.upper() + "!"', 'def shout(text):\n    return text.strip().upper()'],
  'torre.c4': ['def price_of(shop, item):\n    return shop[item]', 'def price_of(shop, item):\n    return shop.get(item)'],
  'torre.c5': ['def best_player(scores):\n    return max(scores.values())', 'def best_player(scores):\n    best = None\n    for n in scores:\n        if best is None or scores[n] < scores[best]:\n            best = n\n    return best']
};

// Executa como o worker: exec numa dict nova, captura stdout, repr() de cada chamada.
function runPy(code, cases) {
  const harness = `
import sys, io, json, traceback
code, cases = json.loads(sys.stdin.read())
buf = io.StringIO(); real = sys.stdout; sys.stdout = buf
g = {}; res = []; err = None
try:
    exec(code, g)
    for c in cases:
        try: res.append({"v": repr(eval(c, g))})
        except Exception as e: res.append({"e": type(e).__name__ + ": " + str(e)})
except Exception as e:
    err = type(e).__name__ + ": " + str(e)
sys.stdout = real
print(json.dumps({"stdout": buf.getvalue().rstrip("\\n"), "error": err, "results": res}))
`;
  const p = spawnSync('python3', ['-c', harness], { input: JSON.stringify([code, cases]), encoding: 'utf8' });
  if (p.status !== 0) throw new Error(p.stderr);
  return JSON.parse(p.stdout);
}

// 1) Todo texto tem pt e en; todo desafio tem solução e tudo passa/falha como esperado
const reg = Content.REGIONS;
Object.keys(Content.CH).forEach((id) => {
  const ch = Content.CH[id];
  if (ch.kind === 'quiz') {
    const texts = [ch.title].concat(ch.lesson);
    ch.steps.forEach((st) => {
      texts.push(st.q, st.why);
      if (st.t === 'choice') { st.opts.forEach((o) => texts.push(o)); ok(st.ans >= 0 && st.ans < st.opts.length && st.opts.length >= 2, id + ': alternativa correta válida'); }
      else { st.items.forEach((o) => texts.push(o)); ok(st.items.length >= 3, id + ': ordenação com 3+ passos'); }
    });
    ok(texts.every((t) => t && t.pt && t.en), id + ': quiz com textos pt/en completos');
    ok(Content.AFTER[id] && Content.AFTER[id].pt && Content.AFTER[id].en, id + ': tem fala de história');
    return;
  }
  ok(Content.AFTER[id] && Content.AFTER[id].pt && Content.AFTER[id].en, id + ': tem fala de história');
  const texts = [ch.title, ch.task, ch.starter].concat(ch.lesson, ch.hints);
  (ch.check.require || []).concat(ch.check.forbid || []).forEach((r) => texts.push(r.msg));
  ok(texts.every((t) => t && t.pt && t.en), id + ': textos pt/en completos');
  ok(!!SOL[id], id + ': tem solução de referência');
  const good = Check.evaluate(ch, runPy(SOL[id], Check.cases(ch)), SOL[id]);
  ok(good.pass, id + ': solução correta passa' + (good.pass ? '' : ' ' + JSON.stringify(good.fails)));
  (WRONG[id] || []).forEach((w, i) => {
    const r = Check.evaluate(ch, runPy(w, Check.cases(ch)), w);
    ok(!r.pass, id + ': resposta errada #' + (i + 1) + ' é rejeitada');
  });
  const starter = ch.starter.pt;
  const sr = Check.evaluate(ch, runPy(starter, Check.cases(ch)), starter);
  ok(!sr.pass, id + ': código inicial sozinho não passa');
});

// 2) Regiões: toda pedra da ordem existe, objetos dentro do mapa, saídas e caminho livre
Object.keys(reg).forEach((rid) => {
  const R = reg[rid];
  const stones = R.objects.filter((o) => o.type === 'stone').map((o) => o.id);
  ok(JSON.stringify(stones.sort()) === JSON.stringify(R.order.slice().sort()), rid + ': pedras do mapa = ordem');
  ok(R.order.every((id) => Content.CH[id]), rid + ': todas as pedras têm desafio');
  ok(R.objects.every((o) => o.x > 0 && o.y > 0 && o.x < R.w - 1 && o.y < R.h - 1), rid + ': objetos dentro do mapa');
  const seen = {}; let dup = false;
  R.objects.forEach((o) => { const k = o.x + ',' + o.y; if (seen[k]) dup = true; seen[k] = true; });
  ok(!dup, rid + ': sem objetos sobrepostos');
  [false, true].forEach((built) => {
    const M = Maps.build(R, built);
    // BFS do início até cada objeto (alguma célula vizinha livre) e até as saídas
    const start = R.start, q = [[start.x, start.y]], vis = {}; vis[start.x + ',' + start.y] = true;
    while (q.length) {
      const [x, y] = q.shift();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
        if (nx < 0 || ny < 0 || nx >= M.W || ny >= M.H || vis[k] || M.solid[ny][nx]) return;
        vis[k] = true; q.push([nx, ny]);
      });
    }
    const reach = (o) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => vis[(o.x + dx) + ',' + (o.y + dy)]) || vis[o.x + ',' + o.y];
    const west = (o) => (M.riverX ? M.riverX[o.y] : 999);
    R.objects.filter((o) => o.type !== 'bridge').forEach((o) => {
      const needsBridge = o.x >= west(o);
      if (needsBridge && !built) return;
      ok(reach(o), rid + (built ? ' (ponte)' : '') + ': alcançável ' + o.type + (o.id ? ' ' + o.id : '') + ' @' + o.x + ',' + o.y);
    });
    (R.exits || []).forEach((e) => {
      if (R.river && e.side === 'E' && !built) return;
      const ex = e.side === 'W' ? 0 : M.W - 1;
      ok(vis[ex + ',' + e.y1] && vis[ex + ',' + e.y2], rid + (built ? ' (ponte)' : '') + ': saída ' + e.side + ' alcançável');
    });
  });
});

// 3) Estado e economia
{
  const s = State.newState();
  ok(State.levelFor(0) === 1 && State.levelFor(40) === 2 && State.levelFor(99) === 2 && State.levelFor(100) === 3, 'níveis por XP');
  ok(State.importCode(State.exportCode(State.newState())) !== null && State.importCode('lixo') === null, 'backup: exportar/importar');
  const r = State.complete(s, 'campos.c1', Content.CH['campos.c1'].reward);
  ok(r && r.xp === 30 && s.inv.coins === 20 && s.inv.crystal === 1, 'recompensa aplicada');
  ok(State.complete(s, 'campos.c1', Content.CH['campos.c1'].reward) === null, 'recompensa não repete');
  s.gear.hat = 1; s.gear.cape = 1;
  const r2 = State.complete(s, 'campos.c2', Content.CH['campos.c2'].reward);
  ok(r2.xp === 39 && r2.coins === 22, 'bônus do chapéu (+10% xp) e capa (+10% moedas)');
  ok(r2.levelUp === 2, 'subir de nível é informado');
  const g = Content.REGIONS.vila.gate;
  ok(!State.gateStatus(s, g).ok, 'ponte bloqueada sem recursos');
  s.xp = 180; s.inv.wood = 8; s.inv.stone = 6; s.inv.crystal = 2;
  ok(State.gateStatus(s, g).ok, 'ponte liberada com nível 3 + materiais');
  ok(State.pay(s, g.cost) && s.inv.wood === 0 && s.inv.crystal === 0, 'custo da ponte é consumido');
  ok(!State.pay(s, { wood: 1 }) && s.inv.wood === 0, 'não paga sem ter recursos');
  const store = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } };
  State.save(store, s);
  ok(State.load(store).xp === 180, 'salvar e carregar');
  store.d['cpq.save.v1'] = '{"xp":5}';
  ok(State.load(store).inv.coins === 0 && State.load(store).xp === 5, 'carregar save antigo completa campos faltantes');
  store.d['cpq.save.v1'] = 'lixo';
  ok(State.load(store).xp === 0, 'save corrompido volta ao padrão');
}

// 4) Orçamento de recursos: dá para construir a ponte só com o que existe no mapa?
{
  const R = Content.REGIONS.vila;
  const trees = R.objects.filter((o) => o.type === 'node' && o.kind === 'tree').length * 2;
  const rocks = R.objects.filter((o) => o.type === 'node' && o.kind === 'rock').length * 2;
  ok(trees >= R.gate.cost.wood + 5 && rocks >= R.gate.cost.stone + 3, 'madeira/pedra no mapa cobrem ponte + botas (' + trees + '/' + rocks + ')');
  const crystals = R.order.filter((id) => Content.CH[id].reward.crystal).length;
  ok(crystals >= R.gate.cost.crystal, 'cristais das pedras cobrem a ponte');
}

// 5) i18n: mesmas chaves nos dois idiomas
{
  const a = Object.keys(I18n.STR.pt).sort().join(), b = Object.keys(I18n.STR.en).sort().join();
  ok(a === b, 'i18n: chaves iguais em pt e en');
}

/* Comparação tolerante */
(function () {
  var Ck = require('../js/check.js');
  var ch = { check: { type: 'stdout', expect: 'Hello, world!' } };
  var r = Ck.evaluate(ch, { stdout: 'hello,   World!\n' }, '');
  console.log((r.pass && r.near.length === 1 ? 'OK  ' : 'FAIL') + ' maiúsculas/espaços aceitos com aviso');
  var r2 = Ck.evaluate(ch, { stdout: 'Hello world' }, '');
  console.log((!r2.pass ? 'OK  ' : 'FAIL') + ' texto diferente continua reprovado');
  var cf = { check: { type: 'function', cases: [{ call: 'door("gold")', expect: "'open'" }] } };
  var r3 = Ck.evaluate(cf, { results: [{ v: "'Open'" }] }, '');
  console.log((r3.pass ? 'OK  ' : 'FAIL') + ' retorno com maiúscula aceito');
})();
process.exit(fail ? 1 : 0);
