/* Conteúdo do jogo: regiões, NPCs, aulas e desafios (pt/en). Dados puros, sem lógica de tela. */
(function (root) {
  var T = function (pt, en) { return { pt: pt, en: en }; };

  /* ---------- Itens, loja e receitas ---------- */
  var ITEMS = {
    coins:   { icon: '🪙', name: T('Moedas', 'Coins') },
    wood:    { icon: '🪵', name: T('Madeira', 'Wood') },
    stone:   { icon: '🪨', name: T('Pedra', 'Stone') },
    crystal: { icon: '💎', name: T('Cristal de Código', 'Code Crystal') }
  };

  var GEAR = {
    boots: { icon: '👢', name: T('Botas Velozes', 'Swift Boots'), desc: T('+25% de velocidade', '+25% speed') },
    pick:  { icon: '⛏️', name: T('Picareta', 'Pickaxe'), desc: T('Coleta o dobro de materiais', 'Gather double materials') },
    hat:   { icon: '🎩', name: T('Chapéu de Aprendiz', 'Apprentice Hat'), desc: T('+10% de XP', '+10% XP') },
    cape:  { icon: '🧣', name: T('Capa de Programador', 'Coder Cape'), desc: T('+10% de moedas', '+10% coins') }
  };

  var RECIPES = [
    { gear: 'boots', cost: { wood: 5, stone: 3 } },
    { gear: 'pick', cost: { wood: 4, stone: 6 } }
  ];
  var SHOP = [
    { gear: 'hat', cost: { coins: 40 } },
    { gear: 'cape', cost: { coins: 90 } }
  ];

  var TITLES = [
    T('Iniciante', 'Beginner'), T('Aprendiz', 'Apprentice'), T('Explorador', 'Explorer'),
    T('Programador', 'Coder'), T('Mago do Código', 'Code Mage'), T('Mestre', 'Master'),
    T('Lenda', 'Legend'), T('Lenda', 'Legend'), T('Lenda', 'Legend'), T('Lenda', 'Legend')
  ];

  /* ---------- Desafios ---------- */
  var CH = {};

  CH['vila.c1'] = {
    title: T('Primeiras palavras', 'First words'),
    lesson: [
      T('Um programa é uma lista de instruções que o computador executa de cima para baixo, na ordem. Python é uma linguagem que o computador entende, e uma das mais amigáveis para começar.',
        'A program is a list of instructions the computer runs from top to bottom, in order. Python is a language the computer understands, and one of the friendliest to start with.'),
      T('A instrução print() mostra um texto na tela. O texto vai entre aspas. Exemplo: print("Oi!") mostra Oi!',
        'The print() instruction shows text on the screen. The text goes between quotes. Example: print("Hi!") shows Hi!')
    ],
    task: T('Faça o programa mostrar exatamente: Hello, world!', 'Make the program show exactly: Hello, world!'),
    starter: T('# escreva seu código abaixo\n', '# write your code below\n'),
    check: { type: 'stdout', expect: 'Hello, world!' },
    hints: [T('Use print( ) com o texto entre aspas.', 'Use print( ) with the text between quotes.'),
            T('Resposta: print("Hello, world!")', 'Answer: print("Hello, world!")')],
    reward: { xp: 30, coins: 20, crystal: 1 }
  };

  CH['vila.c2'] = {
    title: T('Caixinhas com nome', 'Named boxes'),
    lesson: [
      T('Uma variável é uma caixinha com nome que guarda um valor. A linha coins = 10 guarda o número 10 na caixinha chamada coins.',
        'A variable is a named box that holds a value. The line coins = 10 stores the number 10 in the box called coins.'),
      T('Depois você usa o nome no lugar do valor: print(coins) mostra 10. Por convenção, nomes de variáveis no código ficam em inglês, sem espaços nem acentos.',
        'Then you use the name in place of the value: print(coins) shows 10. By convention, variable names in code are in English, with no spaces or accents.')
    ],
    task: T('Crie uma variável coins com o valor 10 e mostre-a com print.', 'Create a variable coins with the value 10 and show it with print.'),
    starter: T('# crie a variável e mostre\n', '# create the variable and show it\n'),
    check: {
      type: 'stdout', expect: '10',
      require: [
        { re: 'coins\\s*=\\s*10', msg: T('Crie a variável com coins = 10.', 'Create the variable with coins = 10.') },
        { re: 'print\\(\\s*coins\\s*\\)', msg: T('Mostre com print(coins), usando o nome da variável.', 'Show it with print(coins), using the variable name.') }
      ]
    },
    hints: [T('Primeira linha: coins = 10', 'First line: coins = 10'), T('Segunda linha: print(coins)', 'Second line: print(coins)')],
    reward: { xp: 35, coins: 20, crystal: 1 }
  };

  CH['vila.c3'] = {
    title: T('Contas de mercador', 'Merchant math'),
    lesson: [
      T('Python faz contas: + soma, - subtrai, * multiplica e / divide. O resultado pode ser mostrado direto ou guardado em outra variável.',
        'Python does math: + adds, - subtracts, * multiplies and / divides. The result can be shown directly or stored in another variable.'),
      T('Você pode misturar variáveis na conta: print(a + b). Assim o programa continua certo mesmo se os valores mudarem.',
        'You can mix variables in the math: print(a + b). That way the program stays correct even if the values change.')
    ],
    task: T('Você tem coins moedas e compra uma poção que custa price. Mostre quantas moedas sobram, usando as duas variáveis.',
            'You have coins coins and buy a potion that costs price. Show how many coins are left, using both variables.'),
    starter: T('coins = 10\nprice = 3\n\n# mostre o troco\n', 'coins = 10\nprice = 3\n\n# show the change\n'),
    check: {
      type: 'stdout', expect: '7',
      require: [{ re: 'coins\\s*-\\s*price', msg: T('Use as variáveis na conta: coins - price.', 'Use the variables in the math: coins - price.') }]
    },
    hints: [T('Subtração com o sinal -.', 'Subtraction uses the - sign.'), T('Resposta: print(coins - price)', 'Answer: print(coins - price)')],
    reward: { xp: 40, coins: 25, crystal: 1 }
  };

  CH['vila.c4'] = {
    title: T('Texto e variáveis', 'Text and variables'),
    lesson: [
      T('Texto em Python se chama string e fica entre aspas. Dá para juntar textos com +: "Hello, " + name.',
        'Text in Python is called a string and goes between quotes. You can join strings with +: "Hello, " + name.'),
      T('Há também a f-string, que encaixa variáveis dentro do texto: f"Hello, {name}!". A letra f vem antes das aspas e a variável vai entre chaves.',
        'There is also the f-string, which puts variables inside text: f"Hello, {name}!". The letter f comes before the quotes and the variable goes in braces.')
    ],
    task: T('A variável name já existe. Mostre exatamente: Hello, Ada! usando a variável (não escreva Ada direto no print).',
            'The variable name already exists. Show exactly: Hello, Ada! using the variable (do not type Ada directly in the print).'),
    starter: T('name = "Ada"\n\n# mostre a saudação\n', 'name = "Ada"\n\n# show the greeting\n'),
    check: {
      type: 'stdout', expect: 'Hello, Ada!',
      require: [{ re: 'print\\([^)]*name', msg: T('Use a variável name dentro do print.', 'Use the variable name inside the print.') }],
      forbid: [{ re: 'print\\([^)]*Ada', msg: T('Não escreva Ada direto no print. Use a variável.', 'Do not type Ada directly in the print. Use the variable.') }]
    },
    hints: [T('Junte "Hello, " com name e com "!".', 'Join "Hello, " with name and with "!".'),
            T('Resposta: print("Hello, " + name + "!")', 'Answer: print("Hello, " + name + "!")')],
    reward: { xp: 45, coins: 25, crystal: 1 }
  };

  CH['vila.c5'] = {
    title: T('Minha primeira função', 'My first function'),
    lesson: [
      T('Uma função é um bloco de código com nome, que você pode reutilizar. Ela recebe valores (parâmetros) e devolve um resultado com return.',
        'A function is a named block of code you can reuse. It receives values (parameters) and gives back a result with return.'),
      T('Exemplo: def triple(x): return x * 3. Depois, triple(4) devolve 12. Atenção: a linha com return fica recuada (4 espaços) dentro da função.',
        'Example: def triple(x): return x * 3. Then triple(4) gives 12. Note: the return line is indented (4 spaces) inside the function.')
    ],
    task: T('Escreva a função double que recebe um número e devolve o dobro dele. Ela será testada com vários valores.',
            'Write the function double that takes a number and returns twice its value. It will be tested with several values.'),
    starter: T('def double(x):\n    # devolva o dobro de x\n    pass\n', 'def double(x):\n    # return twice x\n    pass\n'),
    check: {
      type: 'function',
      cases: [
        { call: 'double(4)', expect: '8' }, { call: 'double(0)', expect: '0' },
        { call: 'double(-3)', expect: '-6' }, { call: 'double(2.5)', expect: '5.0' }
      ]
    },
    hints: [T('Troque o pass por uma linha com return.', 'Replace pass with a line using return.'),
            T('Resposta: return x * 2', 'Answer: return x * 2')],
    reward: { xp: 60, coins: 40, crystal: 1 }
  };

  CH['floresta.c1'] = {
    title: T('Verdadeiro ou falso', 'True or false'),
    lesson: [
      T('Uma comparação responde com True (verdadeiro) ou False (falso). Operadores: == igual, != diferente, < menor, > maior, <= menor ou igual, >= maior ou igual.',
        'A comparison answers with True or False. Operators: == equal, != different, < less, > greater, <= less or equal, >= greater or equal.'),
      T('Cuidado: um sinal = guarda valor em uma variável; dois sinais == comparam. É um dos erros mais comuns de quem está começando.',
        'Careful: one = stores a value in a variable; two == compare. It is one of the most common beginner mistakes.')
    ],
    task: T('A variável hp vale 40. Mostre se hp é menor que 50.', 'The variable hp is 40. Show whether hp is less than 50.'),
    starter: T('hp = 40\n\n# mostre a comparação\n', 'hp = 40\n\n# show the comparison\n'),
    check: {
      type: 'stdout', expect: 'True',
      require: [{ re: 'hp\\s*<\\s*50', msg: T('Compare a variável: hp < 50.', 'Compare the variable: hp < 50.') }]
    },
    hints: [T('Coloque a comparação dentro do print.', 'Put the comparison inside print.'), T('Resposta: print(hp < 50)', 'Answer: print(hp < 50)')],
    reward: { xp: 50, coins: 30, crystal: 1 }
  };

  CH['floresta.c2'] = {
    title: T('Se... senão', 'If... else'),
    lesson: [
      T('O if executa um bloco só quando a condição é verdadeira. O else cobre o caso contrário. A condição termina com dois-pontos e o bloco fica recuado.',
        'The if runs a block only when the condition is true. The else covers the opposite case. The condition ends with a colon and the block is indented.'),
      T('Exemplo: if hp > 0: return "alive" e depois else: return "down". Só uma das duas partes roda.',
        'Example: if hp > 0: return "alive" then else: return "down". Only one of the two parts runs.')
    ],
    task: T('Escreva a função door(key). Se key for "gold", devolva "open"; caso contrário, devolva "closed".',
            'Write the function door(key). If key is "gold", return "open"; otherwise, return "closed".'),
    starter: T('def door(key):\n    # use if e else\n    pass\n', 'def door(key):\n    # use if and else\n    pass\n'),
    check: {
      type: 'function',
      cases: [{ call: 'door("gold")', expect: "'open'" }, { call: 'door("iron")', expect: "'closed'" }, { call: 'door("")', expect: "'closed'" }]
    },
    hints: [T('if key == "gold": devolve "open"', 'if key == "gold": returns "open"'),
            T('Depois use else: e devolva "closed".', 'Then use else: and return "closed".')],
    reward: { xp: 55, coins: 30, crystal: 1 }
  };

  CH['floresta.c3'] = {
    title: T('Vários caminhos', 'Many paths'),
    lesson: [
      T('Quando há mais de duas opções, use elif (senão se) entre o if e o else. O Python testa de cima para baixo e para na primeira condição verdadeira.',
        'When there are more than two options, use elif (else if) between if and else. Python tests from top to bottom and stops at the first true condition.'),
      T('Por isso a ordem importa: teste primeiro a condição mais restrita (como nota maior ou igual a 90) e deixe as mais amplas para depois.',
        'That is why order matters: test the most restrictive condition first (like score at least 90) and leave the broader ones for later.')
    ],
    task: T('Escreva a função grade(score): 90 ou mais devolve "A", 70 ou mais devolve "B", senão devolve "C".',
            'Write the function grade(score): 90 or more returns "A", 70 or more returns "B", otherwise returns "C".'),
    starter: T('def grade(score):\n    # use if, elif e else\n    pass\n', 'def grade(score):\n    # use if, elif and else\n    pass\n'),
    check: {
      type: 'function',
      cases: [{ call: 'grade(95)', expect: "'A'" }, { call: 'grade(90)', expect: "'A'" }, { call: 'grade(75)', expect: "'B'" },
              { call: 'grade(70)', expect: "'B'" }, { call: 'grade(40)', expect: "'C'" }]
    },
    hints: [T('Comece com if score >= 90.', 'Start with if score >= 90.'), T('Depois elif score >= 70, e por fim else.', 'Then elif score >= 70, and finally else.')],
    reward: { xp: 60, coins: 35, crystal: 1 }
  };

  CH['floresta.c4'] = {
    title: T('E, ou, não', 'And, or, not'),
    lesson: [
      T('Para combinar condições use and (as duas precisam ser verdadeiras), or (basta uma) e not (inverte o resultado).',
        'To combine conditions use and (both must be true), or (one is enough) and not (flips the result).'),
      T('Uma função pode devolver direto o resultado de uma comparação: return level >= 3. Não precisa de if quando a resposta já é True ou False.',
        'A function can return the result of a comparison directly: return level >= 3. No if is needed when the answer is already True or False.')
    ],
    task: T('Escreva can_enter(level, has_key): só devolve True se level for 3 ou mais E has_key for True.',
            'Write can_enter(level, has_key): it only returns True if level is 3 or more AND has_key is True.'),
    starter: T('def can_enter(level, has_key):\n    # combine as duas condições\n    pass\n', 'def can_enter(level, has_key):\n    # combine both conditions\n    pass\n'),
    check: {
      type: 'function',
      cases: [{ call: 'can_enter(3, True)', expect: 'True' }, { call: 'can_enter(5, False)', expect: 'False' },
              { call: 'can_enter(2, True)', expect: 'False' }, { call: 'can_enter(1, False)', expect: 'False' }]
    },
    hints: [T('Una level >= 3 com has_key usando and.', 'Join level >= 3 with has_key using and.'),
            T('Resposta: return level >= 3 and has_key', 'Answer: return level >= 3 and has_key')],
    reward: { xp: 70, coins: 40, crystal: 1 }
  };

  /* ---------- Regiões ---------- */
  var REGIONS = {
    vila: {
      id: 'vila', name: T('Vila Byte', 'Byte Village'), theme: 'meadow', w: 34, h: 24, seed: 7, treeDensity: 0.11,
      start: { x: 3, y: 12 },
      river: { x: 26, w: 2 }, bridge: { x1: 26, y1: 11, x2: 27, y2: 13 },
      paths: [
        { x1: 2, y1: 12, x2: 33, y2: 12 },
        { x1: 9, y1: 9, x2: 9, y2: 12 }, { x1: 13, y1: 12, x2: 13, y2: 15 }, { x1: 17, y1: 9, x2: 17, y2: 12 },
        { x1: 20, y1: 12, x2: 20, y2: 15 }, { x1: 23, y1: 10, x2: 23, y2: 12 }, { x1: 6, y1: 11, x2: 6, y2: 12 }
      ],
      houses: [{ x: 2, y: 5, style: 'blue' }, { x: 12, y: 4, style: 'red' }, { x: 20, y: 4, style: 'blue' }, { x: 29, y: 5, style: 'red' }, { x: 29, y: 17, style: 'blue' }],
      fences: [{ x: 2, y: 8, len: 4, dir: 'h' }, { x: 6, y: 16, len: 5, dir: 'h' }],
      exits: [{ side: 'E', y1: 11, y2: 13, to: 'floresta', spawn: { x: 2, y: 12 } }],
      order: ['vila.c1', 'vila.c2', 'vila.c3', 'vila.c4', 'vila.c5'],
      gate: { level: 3, cost: { wood: 8, stone: 6, crystal: 3 } },
      objects: [
        { type: 'sign', x: 4, y: 10, text: T('Vila Byte. Siga a trilha para leste. As Pedras do Saber ensinam programação: fale com Ada para começar.', 'Byte Village. Follow the trail east. The Stones of Knowledge teach programming: talk to Ada to begin.') },
        { type: 'npc', id: 'ada', x: 6, y: 10, name: 'Ada', color: 0x8b5cf6 },
        { type: 'stone', id: 'vila.c1', x: 9, y: 9 }, { type: 'stone', id: 'vila.c2', x: 13, y: 15 },
        { type: 'stone', id: 'vila.c3', x: 17, y: 9 }, { type: 'stone', id: 'vila.c4', x: 20, y: 15 },
        { type: 'stone', id: 'vila.c5', x: 23, y: 10 },
        { type: 'shop', x: 7, y: 14 }, { type: 'bench', x: 10, y: 14 },
        { type: 'bridge', x: 25, y: 12, solid: false },
        { type: 'node', kind: 'tree', x: 6, y: 6 }, { type: 'node', kind: 'tree', x: 9, y: 5 }, { type: 'node', kind: 'tree', x: 16, y: 6 },
        { type: 'node', kind: 'tree', x: 18, y: 5 }, { type: 'node', kind: 'tree', x: 24, y: 6 },
        { type: 'node', kind: 'tree', x: 5, y: 19 }, { type: 'node', kind: 'tree', x: 9, y: 20 }, { type: 'node', kind: 'tree', x: 15, y: 19 },
        { type: 'node', kind: 'tree', x: 21, y: 19 }, { type: 'node', kind: 'tree', x: 24, y: 16 },
        { type: 'node', kind: 'rock', x: 13, y: 8 }, { type: 'node', kind: 'rock', x: 25, y: 6 }, { type: 'node', kind: 'rock', x: 3, y: 16 },
        { type: 'node', kind: 'rock', x: 18, y: 17 }, { type: 'node', kind: 'rock', x: 23, y: 20 }, { type: 'node', kind: 'rock', x: 12, y: 19 }
      ]
    },
    floresta: {
      id: 'floresta', name: T('Floresta Lógica', 'Logic Forest'), theme: 'forest', w: 34, h: 24, seed: 21, treeDensity: 0.2,
      start: { x: 2, y: 12 },
      paths: [
        { x1: 0, y1: 12, x2: 33, y2: 12 },
        { x1: 8, y1: 8, x2: 8, y2: 12 }, { x1: 13, y1: 12, x2: 13, y2: 15 }, { x1: 19, y1: 9, x2: 19, y2: 12 }, { x1: 24, y1: 12, x2: 24, y2: 15 },
        { x1: 4, y1: 11, x2: 4, y2: 12 }
      ],
      exits: [
        { side: 'W', y1: 11, y2: 13, to: 'vila', spawn: { x: 31, y: 12 } },
        { side: 'E', y1: 11, y2: 13, to: null }
      ],
      houses: [{ x: 2, y: 5, style: 'red' }, { x: 28, y: 16, style: 'blue' }],
      fences: [{ x: 5, y: 16, len: 4, dir: 'h' }],
      order: ['floresta.c1', 'floresta.c2', 'floresta.c3', 'floresta.c4'],
      objects: [
        { type: 'npc', id: 'lia', x: 4, y: 10, name: 'Lia', color: 0x10b981 },
        { type: 'stone', id: 'floresta.c1', x: 8, y: 8 }, { type: 'stone', id: 'floresta.c2', x: 13, y: 15 },
        { type: 'stone', id: 'floresta.c3', x: 19, y: 9 }, { type: 'stone', id: 'floresta.c4', x: 24, y: 15 },
        { type: 'shop', x: 10, y: 10 }, { type: 'bench', x: 7, y: 14 },
        { type: 'node', kind: 'tree', x: 5, y: 5 }, { type: 'node', kind: 'tree', x: 11, y: 6 }, { type: 'node', kind: 'tree', x: 16, y: 5 },
        { type: 'node', kind: 'tree', x: 22, y: 6 }, { type: 'node', kind: 'tree', x: 6, y: 19 }, { type: 'node', kind: 'tree', x: 12, y: 20 },
        { type: 'node', kind: 'tree', x: 18, y: 19 }, { type: 'node', kind: 'tree', x: 27, y: 18 },
        { type: 'node', kind: 'rock', x: 15, y: 8 }, { type: 'node', kind: 'rock', x: 27, y: 7 }, { type: 'node', kind: 'rock', x: 9, y: 17 },
        { type: 'node', kind: 'rock', x: 21, y: 18 }, { type: 'node', kind: 'rock', x: 29, y: 15 }
      ]
    }
  };

  /* ---------- Falas dos NPCs ---------- */
  var DIALOG = {
    ada_intro: [
      T('Olá, viajante! Eu sou Ada, guardiã da Vila Byte. Este mundo é movido por código, e só quem entende de programação consegue despertar as Pedras do Saber.',
        'Hello, traveler! I am Ada, guardian of Byte Village. This world runs on code, and only those who understand programming can awaken the Stones of Knowledge.'),
      T('Use o joystick para andar e o botão de ação para falar, coletar e resolver. Cada Pedra ensina um conceito de Python antes de propor o desafio.',
        'Use the joystick to walk and the action button to talk, gather and solve. Each Stone teaches a Python concept before posing the challenge.'),
      T('Resolva as pedras da vila na ordem, colete madeira e pedra nas árvores e rochas e construa a ponte sobre o rio, a leste. Comece pela primeira pedra!',
        'Solve the village stones in order, gather wood and stone from trees and rocks, and build the bridge over the river to the east. Start with the first stone!')
    ],
    lia_intro: [
      T('Bem-vindo à Floresta Lógica! Eu sou Lia. Aqui o código aprende a decidir: se acontece isso, faça aquilo.',
        'Welcome to the Logic Forest! I am Lia. Here code learns to decide: if this happens, do that.'),
      T('As pedras daqui ensinam comparações, if, elif e condições combinadas. Os desafios agora são funções, com testes escondidos. Boa sorte!',
        'The stones here teach comparisons, if, elif and combined conditions. The challenges are now functions with hidden tests. Good luck!')
    ],
    sign_forest_end: T('Além daqui fica a Montanha dos Laços. O caminho ainda está em obras.', 'Beyond here lies Loop Mountain. The path is still under construction.')
  };

  var api = { ITEMS: ITEMS, GEAR: GEAR, RECIPES: RECIPES, SHOP: SHOP, TITLES: TITLES, CH: CH, REGIONS: REGIONS, DIALOG: DIALOG };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Content = api;
})(typeof window !== 'undefined' ? window : this);
