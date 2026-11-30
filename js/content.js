/* Conteúdo do jogo: regiões, NPCs, aulas e desafios (pt/en). Dados puros, sem lógica de tela. */
(function (root) {
  var T = function (pt, en) { return { pt: pt, en: en }; };

  /* ---------- Itens, loja e receitas ---------- */
  var ITEMS = {
    coins:   { icon: '🪙', name: T('Moedas', 'Coins') },
    wood:    { icon: '🪵', name: T('Madeira', 'Wood') },
    stone:   { icon: '🪨', name: T('Pedra', 'Stone') },
    crystal: { icon: '💎', name: T('Cristal de Código', 'Code Crystal') },
    shard:   { icon: '🧩', name: T('Fragmento de Bug', 'Bug Shard') }
  };

  /* Equipamentos com 3 níveis. v = valor do efeito em cada nível; lvl = nível do jogador exigido. */
  var GEAR = {
    sword:   { icon: '🗡️', at: 'craft', name: T('Espada de Sintaxe', 'Syntax Sword'), desc: T('+{v} de ataque', '+{v} attack'),
               tiers: [{ v: 4, cost: { wood: 6, stone: 4, shard: 3 } }, { v: 9, lvl: 3, cost: { wood: 12, stone: 10, shard: 8, crystal: 1 } }, { v: 16, lvl: 5, cost: { wood: 20, stone: 20, shard: 16, crystal: 3 } }] },
    armor:   { icon: '🛡️', at: 'craft', name: T('Armadura de Escopo', 'Scope Armor'), desc: T('+{v} de defesa e +{v}0 de vida', '+{v} defense and +{v}0 HP'),
               tiers: [{ v: 1, cost: { wood: 8, stone: 6, shard: 3 } }, { v: 3, lvl: 3, cost: { stone: 16, shard: 8, crystal: 1 } }, { v: 5, lvl: 5, cost: { stone: 30, shard: 16, crystal: 3 } }] },
    boots:   { icon: '👢', at: 'craft', name: T('Botas Velozes', 'Swift Boots'), desc: T('+{v}% de velocidade', '+{v}% speed'),
               tiers: [{ v: 15, cost: { wood: 5, stone: 3 } }, { v: 30, lvl: 3, cost: { wood: 14, stone: 10, crystal: 1 } }, { v: 45, lvl: 5, cost: { wood: 30, stone: 22, crystal: 3 } }] },
    pick:    { icon: '⛏️', at: 'craft', name: T('Picareta', 'Pickaxe'), desc: T('+{v} pedra por coleta', '+{v} stone per gather'),
               tiers: [{ v: 1, cost: { wood: 4, stone: 6 } }, { v: 2, lvl: 3, cost: { wood: 10, stone: 16, crystal: 1 } }, { v: 4, lvl: 5, cost: { wood: 22, stone: 34, crystal: 3 } }] },
    axe:     { icon: '🪓', at: 'craft', name: T('Machado', 'Axe'), desc: T('+{v} madeira por coleta', '+{v} wood per gather'),
               tiers: [{ v: 1, cost: { wood: 6, stone: 4 } }, { v: 2, lvl: 3, cost: { wood: 16, stone: 10, crystal: 1 } }, { v: 4, lvl: 5, cost: { wood: 34, stone: 22, crystal: 3 } }] },
    lantern: { icon: '🏮', at: 'craft', name: T('Lanterna Rúnica', 'Rune Lantern'), desc: T('Árvores e rochas voltam em {v}s', 'Trees and rocks regrow in {v}s'),
               tiers: [{ v: 35, lvl: 2, cost: { wood: 8, stone: 8, crystal: 1 } }, { v: 25, lvl: 4, cost: { wood: 18, stone: 18, crystal: 2 } }, { v: 15, lvl: 6, cost: { wood: 36, stone: 36, crystal: 4 } }] },
    hat:     { icon: '🎓', at: 'shop', name: T('Chapéu do Sábio', 'Sage Hat'), desc: T('+{v}% de XP', '+{v}% XP'),
               tiers: [{ v: 10, cost: { coins: 40 } }, { v: 20, lvl: 3, cost: { coins: 120 } }, { v: 30, lvl: 5, cost: { coins: 260, crystal: 1 } }] },
    cape:    { icon: '🧣', at: 'shop', name: T('Capa do Programador', 'Coder Cape'), desc: T('+{v}% de moedas nos desafios', '+{v}% coins from challenges'),
               tiers: [{ v: 10, cost: { coins: 60 } }, { v: 20, lvl: 3, cost: { coins: 150 } }, { v: 35, lvl: 5, cost: { coins: 300, crystal: 1 } }] },
    purse:   { icon: '👛', at: 'shop', name: T('Bolsa do Mercador', 'Merchant Purse'), desc: T('Vende materiais por +{v}%', 'Sell materials for +{v}%'),
               tiers: [{ v: 25, cost: { coins: 50 } }, { v: 50, lvl: 3, cost: { coins: 130 } }, { v: 100, lvl: 5, cost: { coins: 280 } }] }
  };
  /* Consumíveis (empilháveis). */
  var CONSUM = {
    potion:  { icon: '❤️', cost: { coins: 20 }, battle: true, name: T('Poção de Vida', 'Health Potion'), desc: T('Recupera metade da sua vida.', 'Restores half of your HP.') },
    bomb:    { icon: '💣', cost: { coins: 30 }, battle: true, name: T('Bomba de Exceção', 'Exception Bomb'), desc: T('Em batalha: 30 de dano, ignora defesa.', 'In battle: 30 damage, ignores defense.') },
    focus:   { icon: '⚡', cost: { coins: 35 }, name: T('Poção de Foco', 'Focus Potion'), desc: T('O próximo desafio concluído dá XP em dobro.', 'Your next completed challenge gives double XP.') },
    clover:  { icon: '🍀', cost: { coins: 25 }, name: T('Trevo da Sorte', 'Lucky Clover'), desc: T('As próximas 5 coletas rendem o dobro.', 'Your next 5 gathers yield double.') },
    compass: { icon: '🧭', cost: { coins: 15 }, name: T('Bússola Rúnica', 'Rune Compass'), desc: T('Por 3 minutos, uma seta aponta para a próxima pedra.', 'For 3 minutes, an arrow points to the next stone.') }
  };
  /* Preço de venda base (moedas por unidade). */
  var SELL = { wood: 1, stone: 1, crystal: 8, shard: 3 };

  /* ---------- Inimigos: cada nação tem as "exceções" do seu tema ---------- */
  var ENEMIES = {
    bug:     { name: T('Bug da Desordem', 'Disorder Bug'), hp: 18, atk: 5, def: 0, xp: 8, coins: 4, speed: 34, img: 'bug', drops: { shard: [1, 2], wood: [0, 2] },
               taunt: T('Um Bug da Desordem pula do mato! Ele embaralha a ordem dos passos.', 'A Disorder Bug jumps out! It shuffles the order of steps.') },
    glitch:  { name: T('Glitch de Sintaxe', 'Syntax Glitch'), hp: 28, atk: 7, def: 1, xp: 13, coins: 6, speed: 40, img: 'glitch', drops: { shard: [1, 3], stone: [0, 2] },
               taunt: T('Um Glitch de Sintaxe pisca na sua frente: aspas abertas, parênteses perdidos!', 'A Syntax Glitch flickers in front of you: open quotes, lost parentheses!') },
    fork:    { name: T('Bifurcação Indecisa', 'Undecided Fork'), hp: 38, atk: 9, def: 2, xp: 18, coins: 8, speed: 42, img: 'glitch', hue: 160, drops: { shard: [2, 3], wood: [1, 3] },
               taunt: T('A Bifurcação Indecisa não sabe para onde ir... e quer que você também se perca!', 'The Undecided Fork cannot choose a path... and wants you lost too!') },
    loop:    { name: T('Loop Infinito', 'Infinite Loop'), hp: 50, atk: 11, def: 3, xp: 24, coins: 10, speed: 40, img: 'loop', drops: { shard: [2, 3], crystal: [0, 1] },
               taunt: T('O Loop Infinito gira sem parar... falta uma condição de saída!', 'The Infinite Loop spins forever... it lacks an exit condition!') },
    nullptr: { name: T('NullPointer', 'NullPointer'), hp: 72, atk: 14, def: 5, xp: 36, coins: 16, speed: 46, img: 'nullptr', drops: { shard: [2, 4], crystal: [0, 1] },
               taunt: T('Um NullPointer surge do vazio, apontando para nada. Servo direto do Null!', 'A NullPointer rises from the void, pointing at nothing. A direct servant of Null!') }
  };

  /* Falas do Bit. */
  var BIT_LINES = [
    T('Bip! Ferramenta boa = menos tempo coletando, mais tempo programando.', 'Beep! Good tools = less gathering, more coding.'),
    T('Dica de mercador: venda o que sobra, mas guarde cristais para a ponte!', 'Merchant tip: sell extras, but keep crystals for the bridge!'),
    T('A Poção de Foco funciona melhor nos desafios grandes. Bip-bop!', 'Focus Potions shine on big challenges. Beep-boop!'),
    T('Cada nível de equipamento precisa de um nível seu. Treine nas pedras!', 'Each gear tier needs a player level. Train at the stones!')
  ];

  var TITLES = [
    T('Iniciante', 'Beginner'), T('Aprendiz', 'Apprentice'), T('Explorador', 'Explorer'),
    T('Programador', 'Coder'), T('Mago do Código', 'Code Mage'), T('Mestre', 'Master'),
    T('Lenda', 'Legend'), T('Lenda', 'Legend'), T('Lenda', 'Legend'), T('Lenda', 'Legend')
  ];

  /* ---------- Aulas e desafios (js/lessons.js) ---------- */
  var LS = (typeof module !== 'undefined' && module.exports) ? require('./lessons.js') : root.Lessons;
  var CH = LS.CH, CODEQ = LS.CODEQ, AFTER = LS.AFTER;

  /* ---------- Regiões (nações) ---------- */
  var N = function (kind, x, y) { return { type: 'node', kind: kind, x: x, y: y }; };
  /* Layout base das regiões 2 a 5; flip espelha os galhos em torno da trilha principal (y = 17). */
  function lay(flip) {
    var f = flip ? function (y) { return 34 - y; } : function (y) { return y; };
    var P = function (pts) { return pts.map(function (q) { return [q[0], f(q[1])]; }); };
    return {
      trails: [P([[0, 17], [8, 17], [8, 13], [14, 13], [14, 17], [20, 17]]), P([[24, 16], [30, 16], [30, 20], [36, 20], [36, 17], [45, 17]]),
        P([[8, 13], [8, 8], [12, 8]]), P([[22, 15], [22, 11], [28, 11]]), P([[22, 19], [22, 24], [27, 24]]), P([[14, 17], [14, 23], [10, 23]]), P([[36, 17], [36, 11], [39, 11]])],
      plazas: [{ x: 20, y: flip ? 16 : 15, w: 5, h: 4 }],
      stones: [[13, 8], [9, 24], [29, 12], [28, 25], [40, 10]].map(function (q) { return [q[0], f(q[1])]; }),
      nodes: [N('tree', 6, f(11)), N('tree', 17, f(11)), N('tree', 26, f(7)), N('tree', 33, f(12)), N('tree', 7, f(28)), N('tree', 20, f(26)), N('tree', 31, f(27)), N('tree', 40, f(14)),
        N('rock', 10, f(11)), N('rock', 25, f(13)), N('rock', 18, f(22)), N('rock', 33, f(23)), N('rock', 41, f(26)), N('rock', 5, f(24))]
    };
  }
  function region(o) {
    var b = lay(o.flip), ids = [1, 2, 3, 4, 5].map(function (i) { return o.id + '.c' + i; });
    var objs = [
      { type: 'sign', x: 6, y: 19, text: o.sign },
      { type: 'npc', id: o.npc, x: 4, y: 15, name: o.npcName },
      { type: 'crystal', x: 22, y: 17, solid: true }
    ].concat(ids.map(function (id, i) { return { type: 'stone', id: id, x: b.stones[i][0], y: b.stones[i][1] }; }));
    if (o.shop !== false) objs.push({ type: 'shop', x: 17, y: 15 });
    objs.push({ type: 'bench', x: 11, y: 15 });
    return {
      id: o.id, name: o.name, nation: o.nation, theme: o.theme, w: 46, h: 34, seed: o.seed, forest: o.forest,
      enemies: o.enemies, start: { x: 2, y: 17 }, mentor: o.npc, intro: o.id + '_intro', tips: o.tips,
      ponds: o.ponds, plazas: b.plazas, trails: b.trails, houses: o.houses, houseSet: o.houseSet, fences: o.fences || [],
      exits: [{ side: 'W', y1: 16, y2: 18, to: o.west, spawn: { x: 43, y: 17 } }, { side: 'E', y1: 16, y2: 18, to: o.east || null, spawn: { x: 2, y: 17 } }],
      order: ids, objects: objs.concat(b.nodes)
    };
  }
  var TIP = function (pt, en, ptAll, enAll) { return { next: T(pt, en), all: T(ptAll, enAll) }; };

  var REGIONS = {
    vila: {
      id: 'vila', name: T('Vila Byte', 'Byte Village'), nation: T('Nação da Ordem', 'Nation of Order'), theme: 'meadow', w: 46, h: 34, seed: 7, forest: 0.5,
      enemies: [{ kind: 'bug', n: 5 }], mentor: 'ada', intro: 'vila_intro',
      tips: TIP('Seu próximo objetivo é a Pedra {n} (o número aparece em cima dela). Aqui ainda não há código: só lógica pura.', 'Your next goal is Stone {n} (the number floats above it). No code here yet: pure logic.',
        'O Selo da Ordem despertou! Junte madeira, pedra e 2 cristais e construa a ponte, a leste do rio, rumo aos Campos de Sintaxe.', 'The Seal of Order is awake! Gather wood, stone and 2 crystals and build the bridge east of the river, toward the Syntax Fields.'),
      start: { x: 4, y: 17 },
      river: { x0: 38, amp: 1.5, per: 6, w: 2 }, bridge: { y1: 17, y2: 18 },
      ponds: [{ x: 10, y: 29, rx: 5, ry: 3 }, { x: 33, y: 8, rx: 3, ry: 2 }, { x: 31, y: 29, rx: 4, ry: 3 }],
      plazas: [{ x: 19, y: 14, w: 6, h: 5 }],
      trails: [
        [[4, 17], [9, 17], [9, 14], [14, 14], [14, 16], [19, 16]], [[9, 14], [9, 8], [5, 8]], [[21, 14], [21, 9], [16, 9], [16, 5]], [[21, 9], [21, 6]],
        [[21, 9], [27, 9], [27, 5]], [[24, 16], [30, 16], [30, 17], [37, 17]], [[40, 17], [45, 17]], [[21, 18], [21, 25], [15, 25], [15, 28]], [[21, 25], [28, 25], [28, 28]], [[10, 17], [10, 22], [6, 22]]
      ],
      houses: [{ x: 11, y: 2, style: 'cabin' }, { x: 23, y: 3, style: 'hut' }, { x: 29, y: 2, style: 'dome' }, { x: 4, y: 4, style: 'hut' }, { x: 3, y: 24, style: 'hut' }, { x: 33, y: 22, style: 'cabin' }],
      fences: [{ x: 2, y: 19, len: 4, dir: 'h' }, { x: 17, y: 20, len: 3, dir: 'h' }],
      exits: [{ side: 'E', y1: 16, y2: 18, to: 'campos', spawn: { x: 2, y: 17 } }],
      order: ['vila.l1', 'vila.l2', 'vila.l3', 'vila.l4', 'vila.l5'],
      gate: { level: 3, cost: { wood: 8, stone: 6, crystal: 2 } },
      objects: [
        { type: 'sign', x: 6, y: 16, text: T('Vila Byte, coração da Nação da Ordem. Aqui se aprende a pensar antes de programar. Fale com Ada.', 'Byte Village, heart of the Nation of Order. Here you learn to think before you code. Talk to Ada.') },
        { type: 'npc', id: 'ada', x: 7, y: 18, name: 'Ada' },
        { type: 'crystal', x: 21, y: 16, solid: true },
        { type: 'stone', id: 'vila.l1', x: 10, y: 11 }, { type: 'stone', id: 'vila.l2', x: 15, y: 8 }, { type: 'stone', id: 'vila.l3', x: 28, y: 8 },
        { type: 'stone', id: 'vila.l4', x: 22, y: 22 }, { type: 'stone', id: 'vila.l5', x: 14, y: 23 },
        { type: 'shop', x: 26, y: 14 }, { type: 'bench', x: 18, y: 19 },
        { type: 'bridge', x: 36, y: 17, solid: false },
        N('tree', 6, 13), N('tree', 13, 7), N('tree', 18, 3), N('tree', 26, 11), N('tree', 32, 12), N('tree', 8, 24),
        N('tree', 24, 21), N('tree', 12, 20), N('tree', 20, 29), N('tree', 25, 30), N('tree', 41, 12),
        N('rock', 12, 13), N('rock', 25, 8), N('rock', 3, 15), N('rock', 18, 23), N('rock', 25, 24), N('rock', 35, 14), N('rock', 42, 22), N('rock', 14, 10)
      ]
    },
    campos: region({
      id: 'campos', flip: true, name: T('Campos de Sintaxe', 'Syntax Fields'), nation: T('Nação da Expressão', 'Nation of Expression'), theme: 'fields', seed: 33, forest: 0.22,
      npc: 'ada', npcName: 'Ada', west: 'vila', east: 'floresta',
      enemies: [{ kind: 'glitch', n: 5 }, { kind: 'bug', n: 2 }],
      sign: T('Campos de Sintaxe. Aqui a lógica vira palavra: cada vírgula, aspa e parêntese importa.', 'Syntax Fields. Here logic becomes words: every comma, quote and parenthesis matters.'),
      tips: TIP('Próxima: Pedra {n}. Escreva com calma: o Python lê cada símbolo ao pé da letra.', 'Next: Stone {n}. Write calmly: Python reads every symbol literally.',
        'O Selo da Expressão voltou a falar! Siga para o leste, até a Floresta Lógica. Lia espera por você.', 'The Seal of Expression speaks again! Head east to the Logic Forest. Lia is waiting.'),
      ponds: [{ x: 26, y: 5, rx: 4, ry: 2 }, { x: 15, y: 30, rx: 3, ry: 2 }],
      houses: [{ x: 3, y: 26, style: 'cabin' }, { x: 31, y: 3, style: 'dome' }, { x: 16, y: 3, style: 'dome' }, { x: 37, y: 27, style: 'hut' }],
      houseSet: { cabin: ['building_home_A_yellow', 'building_tavern_red'], hut: ['building_home_B_red'], dome: ['building_windmill_yellow', 'building_watermill_green'] }
    }),
    floresta: region({
      id: 'floresta', name: T('Floresta Lógica', 'Logic Forest'), nation: T('Nação da Escolha', 'Nation of Choice'), theme: 'forest', seed: 21, forest: 0.8,
      npc: 'lia', npcName: 'Lia', west: 'campos', east: 'montanha',
      enemies: [{ kind: 'fork', n: 5 }, { kind: 'glitch', n: 2 }],
      sign: T('Floresta Lógica. Cada trilha é uma escolha. As árvores só crescem para o lado certo se você decidir bem.', 'Logic Forest. Every trail is a choice. Trees grow the right way only if you decide well.'),
      tips: TIP('Próxima: Pedra {n}. Lembre: = guarda, == compara, e o recuo mostra o que está dentro do if.', 'Next: Stone {n}. Remember: = stores, == compares, and indentation shows what is inside the if.',
        'O Selo da Escolha floresceu! Leste daqui fica a Montanha dos Laços, onde o tempo gira em círculos.', 'The Seal of Choice bloomed! East of here lies Loop Mountain, where time spins in circles.'),
      ponds: [{ x: 22, y: 6, rx: 4, ry: 2 }, { x: 14, y: 28, rx: 4, ry: 3 }],
      houses: [{ x: 3, y: 4, style: 'cabin' }, { x: 38, y: 22, style: 'hut' }, { x: 33, y: 5, style: 'dome' }],
      houseSet: { cabin: ['building_home_B_green'], hut: ['tent'], dome: ['building_tower_A_blue'] },
      fences: [{ x: 4, y: 21, len: 4, dir: 'h' }]
    }),
    montanha: region({
      id: 'montanha', flip: true, name: T('Montanha dos Laços', 'Loop Mountain'), nation: T('Nação do Ciclo', 'Nation of Cycles'), theme: 'mountain', seed: 57, forest: 0.45,
      npc: 'lia', npcName: 'Lia', west: 'floresta', east: 'torre',
      enemies: [{ kind: 'loop', n: 5 }, { kind: 'fork', n: 2 }],
      sign: T('Montanha dos Laços. O vento sopra sempre igual, o sol nasce e se põe sem parar. Algo prendeu esta montanha num ciclo.', 'Loop Mountain. The wind always blows the same, the sun rises and sets nonstop. Something trapped this mountain in a cycle.'),
      tips: TIP('Próxima: Pedra {n}. Todo laço precisa de um jeito de terminar. Faça o teste de mesa!', 'Next: Stone {n}. Every loop needs a way to end. Trace it!',
        'O Selo do Ciclo voltou a girar no ritmo certo. A Torre dos Dados está logo a leste. Bit disse que é a casa dele!', 'The Seal of Cycles turns at the right pace again. The Data Tower is just east. Bit says it is his home!'),
      ponds: [{ x: 26, y: 29, rx: 3, ry: 2 }],
      houses: [{ x: 3, y: 26, style: 'cabin' }, { x: 33, y: 25, style: 'dome' }, { x: 38, y: 4, style: 'hut' }],
      houseSet: { cabin: ['building_home_A_blue'], hut: ['tent'], dome: ['building_watermill_green'] }
    }),
    torre: region({
      id: 'torre', name: T('Torre dos Dados', 'Data Tower'), nation: T('Nação da Memória', 'Nation of Memory'), theme: 'tower', seed: 91, forest: 0.35,
      npc: 'bit', npcName: 'Bit', west: 'montanha', east: null, shop: false,
      enemies: [{ kind: 'nullptr', n: 4 }, { kind: 'loop', n: 3 }],
      sign: T('Torre dos Dados. Aqui Codélia guardava tudo o que sabia: nomes, números, histórias. O Null apagou quase tudo.', 'Data Tower. Here Codelia kept everything it knew: names, numbers, stories. Null erased almost all of it.'),
      tips: TIP('Bip! Próxima: Pedra {n}. Índices começam em 0, não esqueça!', 'Beep! Next: Stone {n}. Indexes start at 0, do not forget!',
        'Bip... O Selo da Memória está completo. O caminho para o Trono do Vazio se abriu a leste. Ainda não estamos prontos.', 'Beep... The Seal of Memory is complete. The road to the Void Throne opened to the east. We are not ready yet.'),
      ponds: [{ x: 22, y: 6, rx: 3, ry: 2 }, { x: 14, y: 28, rx: 3, ry: 2 }],
      houses: [{ x: 3, y: 4, style: 'dome' }, { x: 38, y: 22, style: 'hut' }, { x: 33, y: 5, style: 'dome' }],
      houseSet: { cabin: ['building_church_blue'], hut: ['building_well_blue'], dome: ['building_tower_A_blue', 'building_church_blue'] }
    })
  };

  /* ---------- História (lore) ----------
     Codélia foi escrita por seis Arquitetos. Cinco criaram os Pilares do Código Raiz e fundaram as Nações:
     Ordem, Expressão, Escolha, Ciclo e Memória. O sexto, Null, era o Coletor: apagava o que não servia mais.
     Depois de séculos limpando erros, concluiu que todo código um dia vira Bug e que o único programa perfeito
     é o vazio. Apagou os outros Arquitetos e transformou seus Selos em pedra. O herói é a "Linha Zero": uma cópia
     de segurança que os seis escreveram juntos antes da queda. Cada Selo restaurado devolve um fragmento da memória. */
  var W = function (who, pt, en, mood) { var o = T(pt, en); o.who = who; if (mood) o.mood = mood; return o; };
  var DIALOG = {
    intro: [
      W('narr', 'No princípio, seis Arquitetos escreveram Codélia. Rios, montanhas e pessoas: tudo existia porque uma linha do Código Raiz mandava existir.', 'In the beginning, six Architects wrote Codelia. Rivers, mountains and people: everything existed because a line of the Root Code said so.'),
      W('narr', 'Cinco deles ergueram os Pilares do mundo e fundaram as Nações: Ordem, Expressão, Escolha, Ciclo e Memória. O sexto, Null, era o Coletor: apagava o que não servia mais, para que o mundo nunca pesasse.', 'Five of them raised the world\'s Pillars and founded the Nations: Order, Expression, Choice, Cycles and Memory. The sixth, Null, was the Collector: he erased what was no longer needed, so the world would never grow heavy.'),
      W('narr', 'Mas, depois de séculos limpando erros, Null chegou a uma conclusão terrível: todo código, um dia, vira Bug. E o único programa perfeito é o programa vazio.', 'But after centuries of cleaning errors, Null reached a terrible conclusion: all code, one day, becomes a Bug. And the only perfect program is the empty one.'),
      W('nul', 'Nenhuma linha, nenhum erro. Nenhum mundo, nenhuma dor.', 'No lines, no errors. No world, no pain.'),
      W('narr', 'Ele apagou os outros Arquitetos e transformou seus Selos em pedra. Do código quebrado nasceram as Exceções: Bugs, Glitches e Loops que vagam pelas Nações.', 'He erased the other Architects and turned their Seals to stone. From the broken code the Exceptions were born: Bugs, Glitches and Loops roaming the Nations.'),
      W('narr', 'Quinhentos anos depois, uma fenda se abriu no céu da Nação da Ordem. Dela caiu uma linha de código que ninguém se lembrava de ter escrito.', 'Five hundred years later, a crack opened in the sky over the Nation of Order. From it fell a line of code no one remembered writing.'),
      W('ada', 'Ei... ei! Você está vivo! Caiu do céu junto com uma chuva de luz. Eu sou Ada, aprendiz da última Arquiteta da Ordem.', 'Hey... hey! You are alive! You fell from the sky in a rain of light. I am Ada, apprentice of the last Architect of Order.', 'worry'),
      W('hero', 'Eu... não lembro de nada. Nem do meu nome. Só vejo símbolos brilhando em tudo: nas árvores, no chão, em você.', 'I... I do not remember anything. Not even my name. I only see symbols glowing on everything: the trees, the ground, you.', 'worry'),
      W('ada', 'Símbolos? Você consegue LER o Código Raiz? Ninguém consegue isso desde os Arquitetos! Então as Pedras do Saber vão responder a você.', 'Symbols? You can READ the Root Code? No one could since the Architects! Then the Stones of Knowledge will answer you.', 'smile'),
      W('ada', 'Cada Pedra guarda uma lição dos Arquitetos. Desperte todas de uma Nação e o Selo dela volta a brilhar. Talvez, com eles, sua memória volte também.', 'Each Stone holds a lesson from the Architects. Awaken all of a Nation\'s Stones and its Seal will shine again. Maybe your memory comes back with them.'),
      W('ada', 'Arraste o joystick para andar e arraste a tela para girar a câmera. Venha falar comigo quando estiver pronto!', 'Drag the joystick to walk and drag the screen to turn the camera. Come talk to me when you are ready!', 'smile')
    ],
    vila_intro: [
      W('ada', 'A Vila Byte é a Nação da Ordem. A Arquiteta daqui ensinava que, antes de escrever qualquer código, é preciso PENSAR: em passos, em ordem, sem ambiguidade.', 'Byte Village is the Nation of Order. Its Architect taught that before writing any code, you must THINK: in steps, in order, without ambiguity.'),
      W('ada', 'Por isso as cinco Pedras daqui não têm código nenhum, só lógica: algoritmos, teste de mesa, variáveis, decisões e repetições. É a base de tudo.', 'That is why the five Stones here have no code at all, only logic: algorithms, tracing, variables, decisions and repetition. It is the foundation of everything.'),
      W('ada', 'Cuidado com os Bugs da Desordem: eles embaralham os passos de quem passa. Na batalha, use o ataque de Código: eles só perguntam o que você já aprendeu nas Pedras.', 'Watch out for Disorder Bugs: they shuffle the steps of anyone passing by. In battle, use the Code attack: they only ask about what you already learned at the Stones.', 'worry'),
      W('ada', 'E colete madeira e pedra. O rio a leste nos separa do resto do mundo; vamos precisar de uma ponte.', 'And gather wood and stone. The river to the east cuts us off from the rest of the world; we will need a bridge.')
    ],
    campos_intro: [
      W('ada', 'Os Campos de Sintaxe! A Nação da Expressão. O Arquiteto daqui deu ao mundo a sua LÍNGUA: Python, um jeito de escrever algoritmos que as máquinas entendem.', 'The Syntax Fields! The Nation of Expression. Its Architect gave the world its LANGUAGE: Python, a way to write algorithms that machines understand.', 'smile'),
      W('ada', 'Os moinhos pararam quando o Null apagou o Selo. Os Glitches de Sintaxe que você vê por aí são frases quebradas: aspas sem fim, parênteses órfãos.', 'The windmills stopped when Null erased the Seal. The Syntax Glitches you see around are broken sentences: endless quotes, orphan parentheses.', 'worry'),
      W('ada', 'Tudo que você aprendeu na Vila vai virar código aqui: as caixinhas viram variáveis, o ← vira =. Vamos!', 'Everything you learned in the Village becomes code here: boxes become variables, ← becomes =. Let\'s go!', 'smile')
    ],
    floresta_intro: [
      W('lia', 'Alto! ...Você tem o brilho do Código nos olhos. Então é verdade o que o vento contou. Eu sou Lia, guardiã da Floresta Lógica, a Nação da Escolha.', 'Halt! ...You have the glow of the Code in your eyes. So the wind told the truth. I am Lia, guardian of the Logic Forest, the Nation of Choice.'),
      W('lia', 'A névoa do Null deixou as árvores indecisas. Elas crescem para todos os lados ao mesmo tempo, e as Bifurcações Indecisas nascem desse caos.', 'Null\'s fog left the trees undecided. They grow in every direction at once, and Undecided Forks are born from that chaos.', 'worry'),
      W('lia', 'Para curá-las, ensine decisões em Python: comparações, if, elif e condições combinadas. Os desafios daqui são funções com testes escondidos.', 'To heal them, teach decisions in Python: comparisons, if, elif and combined conditions. Challenges here are functions with hidden tests.'),
      W('hero', 'Testes escondidos? Como vou saber se acertei?', 'Hidden tests? How will I know I got it right?', 'worry'),
      W('lia', 'Pensando em TODOS os casos, não só no exemplo. Um bom programador desconfia do próprio código. Boa sorte, viajante.', 'By thinking of ALL cases, not just the example. A good programmer doubts their own code. Good luck, traveler.', 'smile')
    ],
    montanha_intro: [
      W('lia', 'Eu vim com você. A raiz mais antiga da floresta nasce aqui em cima, na Montanha dos Laços, a Nação do Ciclo.', 'I came with you. The forest\'s oldest root grows up here, on Loop Mountain, the Nation of Cycles.'),
      W('lia', 'O Arquiteto daqui ensinou o mundo a repetir: as estações, as marés, o bater do coração. Mas o Null quebrou a condição de parada.', 'The Architect here taught the world to repeat: seasons, tides, heartbeats. But Null broke the stop condition.', 'worry'),
      W('lia', 'Agora tudo gira sem fim e os Loops Infinitos guardam o caminho. Você vai precisar de for, while e muita atenção ao recuo.', 'Now everything spins endlessly and Infinite Loops guard the path. You will need for, while and close attention to indentation.')
    ],
    torre_intro: [
      W('bit', 'Bip! Bip-bip! Chegamos! A Torre dos Dados é a minha casa! Eu era um arquivista daqui antes de... antes de...', 'Beep! Beep-beep! We made it! The Data Tower is my home! I was an archivist here before... before...', 'smile'),
      W('bit', '...antes do Null apagar a memória da Torre. E a minha. Só sobrou meu talento para vender coisas.', '...before Null erased the Tower\'s memory. And mine. Only my talent for selling things survived.', 'worry'),
      W('bit', 'A Nação da Memória guardava tudo em listas e dicionários. Restaure o Selo e talvez a gente descubra quem você é. Os NullPointers são perigosos: treine antes!', 'The Nation of Memory kept everything in lists and dictionaries. Restore the Seal and maybe we will find out who you are. NullPointers are dangerous: train first!')
    ],
    bit_hello: [
      W('bit', 'Bip! Eu sou Bit, mercador e ex-arquivista! Moedas viram ferramentas, poções e vantagens. Prometo preço justo... quase sempre.', 'Beep! I am Bit, merchant and former archivist! Coins become tools, potions and perks. Fair prices, I promise... almost always.', 'smile')
    ],
    /* Fim de cada nação: o Selo volta, um fragmento de memória do herói e a reação do Null. */
    'end_vila.l5': [
      W('narr', 'O Cristal da Vila explode em luz. Por um instante, o herói vê uma sala branca, seis vultos e uma voz: "Se tudo falhar, ele vai precisar aprender do zero".', 'The Village Crystal bursts with light. For an instant, the hero sees a white room, six figures and a voice: "If everything fails, he will have to learn from scratch".'),
      W('hero', 'Eu... ouvi uma voz. Alguém falava de mim.', 'I... heard a voice. Someone was talking about me.', 'worry'),
      W('ada', 'O Selo da Ordem voltou! Pensar em passos, testar de cabeça, guardar, decidir, repetir: tudo isso existe em qualquer linguagem. Agora vamos escrever em Python.', 'The Seal of Order is back! Thinking in steps, tracing, storing, deciding, repeating: these exist in every language. Now let\'s write them in Python.', 'smile'),
      W('ada', 'Construa a ponte a leste do rio. Os Campos de Sintaxe nos esperam, e eu vou com você.', 'Build the bridge east of the river. The Syntax Fields await, and I am coming with you.')
    ],
    'end_campos.c5': [
      W('narr', 'Os moinhos voltam a girar. Outro fragmento: as mesmas seis figuras escrevendo juntas uma única linha luminosa, guardada numa caixa de cristal.', 'The windmills turn again. Another fragment: the same six figures writing together a single glowing line, kept in a crystal box.'),
      W('nul', 'Então é você que anda reescrevendo o que eu apaguei. Uma linha solta, sem dono. Cada palavra que você escreve é um Bug que ainda não nasceu.', 'So you are the one rewriting what I erased. A loose line, with no owner. Every word you write is a Bug not yet born.'),
      W('ada', 'Era... o Null? Ele nunca tinha aparecido para ninguém! Você está incomodando de verdade. Rápido, para a Floresta.', 'Was that... Null? He never showed himself to anyone! You are really bothering him. Quick, to the Forest.', 'worry')
    ],
    'end_floresta.c5': [
      W('lia', 'As árvores voltaram a decidir! A névoa recua para o leste, em direção à montanha.', 'The trees are deciding again! The fog retreats east, toward the mountain.', 'smile'),
      W('narr', 'Fragmento: a Arquiteta da Escolha coloca a caixa de cristal na mão de alguém. "Uma cópia de nós. Se o Coletor vencer, esta linha reescreve o mundo".', 'Fragment: the Architect of Choice places the crystal box in someone\'s hand. "A copy of us. If the Collector wins, this line rewrites the world".'),
      W('hero', 'Uma cópia... uma linha guardada... Lia, acho que essa linha sou eu.', 'A copy... a stored line... Lia, I think that line is me.', 'worry'),
      W('lia', 'Então os Arquitetos não sumiram de vez. Eles deixaram você. Vamos subir a Montanha dos Laços, e eu vou junto.', 'Then the Architects did not vanish for good. They left you. Let\'s climb Loop Mountain, and I am coming along.')
    ],
    'end_montanha.c5': [
      W('narr', 'O sol finalmente se põe e não nasce no mesmo instante. Pela primeira vez em quinhentos anos, a montanha tem uma noite.', 'The sun finally sets and does not rise in the same instant. For the first time in five hundred years, the mountain has a night.'),
      W('nul', 'Você está aprendendo rápido, cópia. Rápido demais. Os Arquitetos também aprendiam rápido... e mesmo assim erraram.', 'You learn fast, copy. Too fast. The Architects learned fast too... and they still made mistakes.'),
      W('hero', 'Errar faz parte. A gente testa, corrige e tenta de novo. É assim que se programa.', 'Making mistakes is part of it. We test, fix and try again. That is how you program.', 'smile'),
      W('nul', 'Veremos. A Torre dos Dados guarda o que eu mais quero esquecer. Vá até lá... se tiver coragem.', 'We will see. The Data Tower holds what I most want to forget. Go there... if you dare.')
    ],
    'end_torre.c5': [
      W('bit', 'Bip... bip... memória restaurada! Eu lembro! Eu catalogava cada linha que entrava na Torre... e me lembro da última.', 'Beep... beep... memory restored! I remember! I cataloged every line that entered the Tower... and I remember the last one.', 'worry'),
      W('bit', 'Seu nome no catálogo é "Linha Zero". Escrita pelos seis Arquitetos juntos. Inclusive... pelo Null, antes de ele mudar.', 'Your name in the catalog is "Line Zero". Written by all six Architects together. Including... Null, before he changed.', 'worry'),
      W('nul', 'Então agora você sabe. Uma parte de você fui eu que escrevi. Venha ao Trono do Vazio, Linha Zero. Vamos ver qual de nós dois está certo.', 'So now you know. Part of you was written by me. Come to the Void Throne, Line Zero. Let\'s see which of us is right.'),
      W('narr', 'Os cinco Selos brilham juntos. A leste, uma escada de luz sobe até o Trono do Vazio. (Continua em breve!)', 'The five Seals shine together. To the east, a stairway of light climbs to the Void Throne. (To be continued!)')
    ]
  };

  var NAMES = { ada: T('Ada', 'Ada'), lia: T('Lia', 'Lia'), bit: T('Bit', 'Bit'), hero: T('Você', 'You'), nul: T('Null', 'Null'), narr: T('', '') };
  var api = { ENEMIES: ENEMIES, CODEQ: CODEQ, AFTER: AFTER, NAMES: NAMES, ITEMS: ITEMS, GEAR: GEAR, CONSUM: CONSUM, SELL: SELL, BIT_LINES: BIT_LINES, TITLES: TITLES, CH: CH, REGIONS: REGIONS, DIALOG: DIALOG };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Content = api;
})(typeof window !== 'undefined' ? window : this);
