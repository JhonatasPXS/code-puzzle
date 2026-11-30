// Valida que cada fase tem solução de referência dentro do limite de blocos.
// Uso: node tests/levels.test.js
const Engine = require('../js/engine.js');
const LEVELS = require('../js/levels.js');

const mv = () => ({ type: 'move' });
const R = () => ({ type: 'right' });
const L = () => ({ type: 'left' });
const rep = (count, children) => ({ type: 'repeat', count, children });
const iff = (t, e) => ({ type: 'if', then: t, else: e });

const SOL = {
  l1: [mv(), mv(), mv(), mv()],
  l2: [mv(), mv(), R(), mv(), mv()],
  l3: [rep(7, [mv()])],
  l4: [rep(4, [mv()]), R(), rep(2, [mv()])],
  l5: [rep(6, [iff([R()], [mv()])])],
  l6: [rep(3, [mv(), R(), mv(), L()])],
  l7: [rep(6, [mv()])]
};

let fail = 0;
LEVELS.forEach((lv) => {
  const prog = SOL[lv.id];
  const res = Engine.run(lv, prog);
  const ok = res.outcome === 'win' && res.blocks <= lv.max;
  console.log((ok ? 'OK  ' : 'FAIL') + ' ' + lv.id + ' outcome=' + res.outcome + ' blocks=' + res.blocks + '/' + lv.max);
  if (!ok) fail++;
});
// Sem laço, a fase 3 deve estourar o limite de blocos (força aprender o laço).
const naive = Array.from({ length: 7 }, mv);
console.log(Engine.countBlocks(naive) > LEVELS[2].max ? 'OK   l3 sem laço excede limite' : 'FAIL l3 permite sem laço');
if (Engine.countBlocks(naive) <= LEVELS[2].max) fail++;
process.exit(fail ? 1 : 0);
