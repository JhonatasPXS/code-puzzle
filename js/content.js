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

  /* ---------- Inimigos ---------- */
  var ENEMIES = {
    bug:     { name: T('Bug', 'Bug'), hp: 18, atk: 5, def: 0, xp: 8, coins: 4, speed: 34, drops: { shard: [1, 2], wood: [0, 2] },
               taunt: T('Um Bug pula do mato! Ele troca seus = por ==.', 'A Bug jumps out! It swaps your = for ==.') },
    glitch:  { name: T('Glitch', 'Glitch'), hp: 30, atk: 7, def: 1, xp: 14, coins: 7, speed: 42, drops: { shard: [1, 3], stone: [0, 2] },
               taunt: T('Um Glitch pisca na sua frente, embaralhando pixels.', 'A Glitch flickers in front of you, scrambling pixels.') },
    loop:    { name: T('Loop Infinito', 'Infinite Loop'), hp: 48, atk: 10, def: 3, xp: 22, coins: 10, speed: 40, drops: { shard: [2, 3], crystal: [0, 1] },
               taunt: T('O Loop Infinito gira sem parar... falta uma condição de saída!', 'The Infinite Loop spins forever... it lacks an exit condition!') },
    nullptr: { name: T('NullPointer', 'NullPointer'), hp: 70, atk: 13, def: 5, xp: 34, coins: 15, speed: 46, drops: { shard: [2, 4], crystal: [0, 1] },
               taunt: T('Um NullPointer surge do vazio. Servo do Null!', 'A NullPointer rises from the void. Servant of Null!') }
  };

  /* ---------- Perguntas rápidas de código (ataque especial) ---------- */
  var Q = function (d, q, code, opts, a) { return { d: d, q: q, code: code, opts: opts, a: a }; };
  var WHAT = T('O que aparece na tela?', 'What is printed?');
  var CODEQ = [
    Q(1, WHAT, 'print(2 + 3 * 2)', ['8', '10', '7', '12'], 0),
    Q(1, WHAT, 'x = 5\nx = x + 1\nprint(x)', ['5', '6', 'x + 1', '51'], 1),
    Q(1, WHAT, 'print(len("bug"))', ['2', '3', '4', 'bug'], 1),
    Q(1, WHAT, 'print("ha" * 3)', ['ha3', 'hahaha', '6', 'erro'], 1),
    Q(1, WHAT, 'print(10 // 3)', ['3.33', '3', '1', '4'], 1),
    Q(1, WHAT, 'print(10 % 3)', ['1', '3', '0', '3.3'], 0),
    Q(1, WHAT, 'print(type(3.0))', ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'bool'>"], 1),
    Q(1, WHAT, 'print(5 > 3 and 2 > 4)', ['True', 'False', 'None', 'erro'], 1),
    Q(1, WHAT, 'print(not True)', ['True', 'False', 'not True', '0'], 1),
    Q(1, WHAT, 'print("Oi" + "!")', ['Oi !', 'Oi!', '"Oi!"', 'erro'], 1),
    Q(2, T('Quantas vezes "bip" aparece?', 'How many times is "bip" printed?'), 'for i in range(3):\n    print("bip")', ['2', '3', '4', '1'], 1),
    Q(2, WHAT, 'print(list(range(2, 5)))', ['[2, 3, 4, 5]', '[2, 3, 4]', '[3, 4, 5]', '[2, 5]'], 1),
    Q(2, WHAT, 'print([1, 2, 3][-1])', ['1', '3', '-1', 'erro'], 1),
    Q(2, WHAT, 'print(len([0] * 4))', ['1', '4', '0', '[0, 0, 0, 0]'], 1),
    Q(2, T('Qual o valor final de x?', 'What is the final value of x?'), 'x = 0\nwhile x < 3:\n    x += 1', ['2', '3', '4', 'loop infinito'], 1),
    Q(2, WHAT, 'print("python"[0:2])', ['pyt', 'py', 'p', 'yt'], 1),
    Q(2, WHAT, 'n = 7\nif n % 2 == 0:\n    print("par")\nelse:\n    print("impar")', ['par', 'impar', '7', 'nada'], 1),
    Q(2, WHAT, 'print(sum([1, 2, 3]))', ['6', '123', '[1, 2, 3]', '3'], 0),
    Q(3, WHAT, 'def f(n):\n    return n * 2\nprint(f(f(3)))', ['6', '12', '9', '18'], 1),
    Q(3, WHAT, 'd = {"a": 1, "b": 2}\nprint(d["b"])', ['1', '2', 'b', 'erro'], 1),
    Q(3, WHAT, 'print([x * x for x in range(4)])', ['[1, 4, 9, 16]', '[0, 1, 4, 9]', '[0, 1, 2, 3]', '[0, 2, 4, 6]'], 1),
    Q(3, WHAT, 'print("a,b,c".split(","))', ["['a', 'b', 'c']", "['a,b,c']", 'a b c', "('a', 'b', 'c')"], 0),
    Q(3, WHAT, 'print(max([3, 9, 2]))', ['3', '9', '2', '[9]'], 1),
    Q(3, WHAT, 'def g():\n    pass\nprint(g())', ['pass', 'None', '0', 'erro'], 1),
    Q(3, WHAT, 'print(bool(""))', ['True', 'False', '""', 'None'], 1)
  ];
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

  /* ---------- Desafios ---------- */
  var CH = {};

  /* ---------- Parte 1: lógica de programação (sem código) ---------- */
  var QC = function (q, opts, ans, why) { return { t: 'choice', q: q, opts: opts, ans: ans, why: why }; };
  var QO = function (q, items, why) { return { t: 'order', q: q, items: items, why: why }; };

  CH['vila.l1'] = {
    kind: 'quiz',
    title: T('O que é um algoritmo?', 'What is an algorithm?'),
    lesson: [
      T('Antes de escrever código, aprendemos a pensar como o computador. Um algoritmo é uma sequência de passos, bem definidos e em ordem, que resolve um problema. Uma receita de bolo é um algoritmo.',
        'Before writing code, we learn to think like a computer. An algorithm is a sequence of clear steps, in order, that solves a problem. A cake recipe is an algorithm.'),
      T('O computador faz exatamente o que mandamos, nem mais nem menos. Por isso a ordem dos passos e a clareza de cada um importam muito.',
        'The computer does exactly what we tell it, no more and no less. That is why the order and clarity of each step matter so much.')
    ],
    steps: [
      QO(T('Monte o algoritmo para fazer um chá. Toque nos passos na ordem certa.', 'Build the algorithm for making tea. Tap the steps in the right order.'),
        [T('Ferver a água', 'Boil the water'), T('Colocar o saquinho na xícara', 'Put the tea bag in the cup'), T('Despejar a água quente', 'Pour in the hot water'), T('Esperar três minutos', 'Wait three minutes'), T('Tirar o saquinho e beber', 'Remove the bag and drink')],
        T('Trocar a ordem estraga o resultado: é por isso que a sequência importa.', 'Swapping the order ruins the result: that is why sequence matters.')),
      QC(T('Qual frase descreve melhor um algoritmo?', 'Which sentence best describes an algorithm?'),
        [T('Um programa que só funciona em Python', 'A program that only works in Python'), T('Uma sequência de passos claros para resolver um problema', 'A sequence of clear steps to solve a problem'), T('Um tipo de computador muito rápido', 'A very fast kind of computer')], 1,
        T('Algoritmo é a ideia; o código é só uma forma de escrevê-la.', 'The algorithm is the idea; code is just one way of writing it down.')),
      QC(T('Um robô recebeu o passo "abra a porta", mas a porta está trancada e o passo anterior não pedia a chave. O que faltou?', 'A robot was told "open the door", but the door is locked and no earlier step asked for the key. What was missing?'),
        [T('Um passo claro e completo (pegar a chave)', 'A clear, complete step (get the key)'), T('Um robô mais forte', 'A stronger robot'), T('Nada, o robô é que errou', 'Nothing, the robot is at fault')], 0,
        T('Algoritmos precisam prever tudo que é necessário: o computador não adivinha.', 'Algorithms must spell out everything needed: the computer cannot guess.'))
    ],
    reward: { xp: 25, coins: 15, crystal: 0 }
  };

  CH['vila.l2'] = {
    kind: 'quiz',
    title: T('Seguindo instruções', 'Following instructions'),
    lesson: [
      T('Um programa roda uma instrução por vez, de cima para baixo. Para entender o que ele faz, você pode simular: acompanhe cada linha e anote o que muda. Isso se chama teste de mesa.',
        'A program runs one instruction at a time, from top to bottom. To understand what it does you can simulate it: follow each line and note what changes. This is called tracing.'),
      T('Imagine um robô num tabuleiro. "Avançar" move uma casa na direção em que ele olha. "Virar à direita" só gira o robô, sem andar.',
        'Imagine a robot on a grid. "Move forward" goes one square in the direction it faces. "Turn right" only rotates the robot, with no movement.')
    ],
    steps: [
      QC(T('O robô está em (0,0) olhando para cima (norte). Instruções: avançar, avançar, virar à direita, avançar. Onde ele termina? (x,y — avançar para cima aumenta y, para a direita aumenta x)', 'The robot is at (0,0) facing up (north). Instructions: forward, forward, turn right, forward. Where does it end? (x,y — going up raises y, going right raises x)'),
        [T('(1, 2)', '(1, 2)'), T('(0, 3)', '(0, 3)'), T('(2, 1)', '(2, 1)')], 0,
        T('Duas casas para cima, giro para a direita, uma para a direita: (1, 2).', 'Two squares up, turn right, one to the right: (1, 2).')),
      QO(T('Para o robô ir do (0,0) até (2,0) olhando para cima e voltar a olhar para cima, qual sequência funciona? Ordene.', 'For the robot to go from (0,0) to (2,0) facing up, and end facing up again, which sequence works? Order it.'),
        [T('Virar à direita', 'Turn right'), T('Avançar', 'Move forward'), T('Avançar', 'Move forward'), T('Virar à esquerda', 'Turn left')],
        T('Gira, anda duas vezes e gira de volta: a ordem muda o destino.', 'Turn, walk twice, turn back: order changes the destination.')),
      QC(T('Se você trocar a ordem para: virar à direita, avançar, avançar, avançar, o que acontece com o resultado da primeira pergunta?', 'If you swap to: turn right, forward, forward, forward, what happens compared to the first question?'),
        [T('Fica igual', 'It stays the same'), T('Muda: o robô termina em outro lugar', 'It changes: the robot ends up elsewhere'), T('O robô desliga', 'The robot shuts down')], 1,
        T('Mesmos passos, ordem diferente, resultado diferente.', 'Same steps, different order, different result.'))
    ],
    reward: { xp: 25, coins: 15, crystal: 0 }
  };

  CH['vila.l3'] = {
    kind: 'quiz',
    title: T('Variáveis: caixinhas com nome', 'Variables: named boxes'),
    lesson: [
      T('Uma variável é uma caixinha com um nome que guarda um valor. Podemos trocar o valor guardado a qualquer momento. Escrevemos "moedas ← 5" para dizer: guarde 5 na caixinha moedas.',
        'A variable is a named box that holds a value. We can change the stored value at any time. We write "coins ← 5" to say: put 5 in the box called coins.'),
      T('Atenção: "b ← a" copia o valor de a naquele momento. Se a mudar depois, b continua com o valor antigo.',
        'Careful: "b ← a" copies the value a has at that moment. If a changes later, b keeps the old value.')
    ],
    steps: [
      QC(T('moedas ← 5\nmoedas ← moedas + 3\nQuanto vale moedas?', 'coins ← 5\ncoins ← coins + 3\nWhat is coins now?'),
        [T('5', '5'), T('8', '8'), T('3', '3')], 1, T('Pega o 5, soma 3 e guarda de volta: 8.', 'Take 5, add 3 and store it back: 8.')),
      QC(T('a ← 5\nb ← a\na ← 9\nQuanto vale b?', 'a ← 5\nb ← a\na ← 9\nWhat is b?'),
        [T('9', '9'), T('5', '5'), T('14', '14')], 1, T('b copiou o 5 antes de a mudar. Cada caixinha é independente.', 'b copied 5 before a changed. Each box is independent.')),
      QO(T('Para trocar o conteúdo de duas caixinhas (a e b), precisamos de uma terceira, temp. Ordene os passos.', 'To swap the contents of two boxes (a and b) we need a third one, temp. Order the steps.'),
        [T('temp ← a', 'temp ← a'), T('a ← b', 'a ← b'), T('b ← temp', 'b ← temp')],
        T('Guardamos a em temp antes de sobrescrever, e depois devolvemos.', 'We save a in temp before overwriting it, then give it back.'))
    ],
    reward: { xp: 30, coins: 15, crystal: 0 }
  };

  CH['vila.l4'] = {
    kind: 'quiz',
    title: T('Decisões: se... senão', 'Decisions: if... else'),
    lesson: [
      T('Programas tomam decisões com condições. "Se chover, leve guarda-chuva; senão, leve óculos de sol." Uma condição é uma pergunta de resposta verdadeiro ou falso.',
        'Programs make decisions with conditions. "If it rains, take an umbrella; otherwise take sunglasses." A condition is a question with a true or false answer.'),
      T('Podemos combinar condições: E (as duas precisam ser verdadeiras) e OU (basta uma). Só um dos caminhos do se/senão é executado.',
        'We can combine conditions: AND (both must be true) and OR (one is enough). Only one path of an if/else is executed.')
    ],
    steps: [
      QC(T('SE energia < 20 ENTÃO descansar SENÃO explorar\nCom energia = 35, o que o herói faz?', 'IF energy < 20 THEN rest ELSE explore\nWith energy = 35, what does the hero do?'),
        [T('Descansar', 'Rest'), T('Explorar', 'Explore'), T('As duas coisas', 'Both')], 1, T('35 não é menor que 20: vale o SENÃO.', '35 is not less than 20: the ELSE applies.')),
      QC(T('SE tem_chave E nivel >= 3 ENTÃO abrir\nCom tem_chave = verdadeiro e nivel = 2, a porta...', 'IF has_key AND level >= 3 THEN open\nWith has_key = true and level = 2, the door...'),
        [T('Abre', 'Opens'), T('Não abre', 'Stays closed'), T('Quebra', 'Breaks')], 1, T('Com E, as duas condições precisam ser verdadeiras, e o nível não basta.', 'With AND both conditions must be true, and the level is not enough.')),
      QC(T('SE sol OU feriado ENTÃO passear\nCom sol = falso e feriado = verdadeiro, o que acontece?', 'IF sunny OR holiday THEN go out\nWith sunny = false and holiday = true, what happens?'),
        [T('Passeia', 'Goes out'), T('Fica em casa', 'Stays home'), T('Depende do dia da semana', 'Depends on the weekday')], 0, T('Com OU basta uma condição verdadeira.', 'With OR a single true condition is enough.')),
      QO(T('Monte a decisão de nota: ordene do primeiro teste ao último (o mais restrito vem primeiro).', 'Build the grade decision: order from first test to last (the most restrictive comes first).'),
        [T('SE nota >= 90 ENTÃO A', 'IF score >= 90 THEN A'), T('SENÃO SE nota >= 70 ENTÃO B', 'ELSE IF score >= 70 THEN B'), T('SENÃO C', 'ELSE C')],
        T('O computador para no primeiro teste verdadeiro, por isso a ordem importa.', 'The computer stops at the first true test, so order matters.'))
    ],
    reward: { xp: 30, coins: 20, crystal: 0 }
  };

  CH['vila.l5'] = {
    kind: 'quiz',
    title: T('Repetições: laços', 'Repetition: loops'),
    lesson: [
      T('Quando uma tarefa se repete, usamos um laço: "repita 3 vezes: ...". Em vez de escrever o mesmo passo várias vezes, escrevemos uma vez e mandamos repetir.',
        'When a task repeats, we use a loop: "repeat 3 times: ...". Instead of writing the same step many times, we write it once and tell the computer to repeat it.'),
      T('Todo laço precisa terminar. Se a condição de parada nunca acontece, o programa fica preso para sempre: é um laço infinito.',
        'Every loop must end. If the stop condition never happens, the program is stuck forever: that is an infinite loop.')
    ],
    steps: [
      QC(T('total ← 0\nrepita 3 vezes: total ← total + 2\nQuanto vale total no fim?', 'total ← 0\nrepeat 3 times: total ← total + 2\nWhat is total at the end?'),
        [T('2', '2'), T('6', '6'), T('5', '5')], 1, T('0 → 2 → 4 → 6.', '0 → 2 → 4 → 6.')),
      QC(T('Quantas linhas o programa mostra?\nrepita 4 vezes: mostrar "Olá"', 'How many lines does this program show?\nrepeat 4 times: show "Hi"'),
        [T('1', '1'), T('4', '4'), T('Infinitas', 'Infinitely many')], 1, T('Uma linha por repetição.', 'One line per repetition.')),
      QC(T('x ← 10\nENQUANTO x > 0: mostrar x\nO que há de errado?', 'x ← 10\nWHILE x > 0: show x\nWhat is wrong?'),
        [T('x nunca diminui, então o laço nunca termina', 'x never decreases, so the loop never ends'), T('Falta mostrar o x', 'x is not shown'), T('Nada', 'Nothing')], 0, T('É preciso mudar x dentro do laço (por exemplo, x ← x − 1).', 'x must change inside the loop (for example x ← x − 1).')),
      QO(T('Ordene o laço de contagem regressiva para que ele funcione e termine.', 'Order the countdown loop so it works and ends.'),
        [T('x ← 3', 'x ← 3'), T('ENQUANTO x > 0:', 'WHILE x > 0:'), T('    mostrar x', '    show x'), T('    x ← x − 1', '    x ← x − 1')],
        T('Valor inicial, condição, ação e atualização: os quatro ingredientes de um laço.', 'Start value, condition, action and update: the four ingredients of a loop.'))
    ],
    reward: { xp: 35, coins: 20, crystal: 1 }
  };

  /* ---------- Parte 2: Python ---------- */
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
  var N = function (kind, x, y) { return { type: 'node', kind: kind, x: x, y: y }; };
  var REGIONS = {
    vila: {
      id: 'vila', name: T('Vila Byte', 'Byte Village'), theme: 'meadow', w: 46, h: 34, seed: 7, forest: 0.5, qd: 1,
      enemies: [{ kind: 'bug', n: 5 }, { kind: 'glitch', n: 3 }],
      start: { x: 4, y: 17 },
      river: { x0: 38, amp: 1.5, per: 6, w: 2 }, bridge: { y1: 17, y2: 18 },
      ponds: [{ x: 10, y: 29, rx: 5, ry: 3 }, { x: 33, y: 8, rx: 3, ry: 2 }, { x: 31, y: 29, rx: 4, ry: 3 }],
      plazas: [{ x: 19, y: 14, w: 6, h: 5 }],
      trails: [
        [[4, 17], [9, 17], [9, 14], [14, 14], [14, 16], [19, 16]],
        [[9, 14], [9, 8], [5, 8]],
        [[21, 14], [21, 9], [16, 9], [16, 5]],
        [[21, 9], [21, 6]],
        [[21, 9], [27, 9], [27, 5]],
        [[24, 16], [30, 16], [30, 17], [37, 17]],
        [[40, 17], [45, 17]],
        [[21, 18], [21, 25], [15, 25], [15, 28]],
        [[21, 25], [28, 25], [28, 28]],
        [[10, 17], [10, 22], [6, 22]]
      ],
      houses: [{ x: 11, y: 2, style: 'cabin' }, { x: 23, y: 3, style: 'hut' }, { x: 29, y: 2, style: 'dome' }, { x: 4, y: 4, style: 'hut' }, { x: 3, y: 24, style: 'hut' }, { x: 33, y: 22, style: 'cabin' }],
      fences: [{ x: 2, y: 19, len: 4, dir: 'h' }, { x: 17, y: 20, len: 3, dir: 'h' }],
      exits: [{ side: 'E', y1: 16, y2: 18, to: 'floresta', spawn: { x: 2, y: 17 } }],
      order: ['vila.l1', 'vila.l2', 'vila.l3', 'vila.l4', 'vila.l5', 'vila.c1', 'vila.c2', 'vila.c3', 'vila.c4', 'vila.c5'],
      gate: { level: 4, cost: { wood: 8, stone: 6, crystal: 3 } },
      objects: [
        { type: 'sign', x: 6, y: 16, text: T('Vila Byte. Fale com Ada para começar. As Pedras do Saber ensinam lógica e depois Python.', 'Byte Village. Talk to Ada to begin. The Stones of Knowledge teach logic first, then Python.') },
        { type: 'npc', id: 'ada', x: 7, y: 18, name: 'Ada' },
        { type: 'crystal', x: 21, y: 16, solid: true },
        { type: 'stone', id: 'vila.l1', x: 10, y: 11 }, { type: 'stone', id: 'vila.l2', x: 7, y: 9 },
        { type: 'stone', id: 'vila.l3', x: 15, y: 8 }, { type: 'stone', id: 'vila.l4', x: 20, y: 7 }, { type: 'stone', id: 'vila.l5', x: 28, y: 8 },
        { type: 'stone', id: 'vila.c1', x: 22, y: 22 }, { type: 'stone', id: 'vila.c2', x: 17, y: 26 }, { type: 'stone', id: 'vila.c3', x: 14, y: 23 },
        { type: 'stone', id: 'vila.c4', x: 27, y: 27 }, { type: 'stone', id: 'vila.c5', x: 30, y: 15 },
        { type: 'shop', x: 26, y: 14 }, { type: 'bench', x: 18, y: 19 },
        { type: 'bridge', x: 36, y: 17, solid: false },
        N('tree', 6, 13), N('tree', 13, 7), N('tree', 18, 3), N('tree', 26, 11), N('tree', 32, 12), N('tree', 8, 24),
        N('tree', 24, 21), N('tree', 12, 20), N('tree', 20, 29), N('tree', 25, 30), N('tree', 41, 12),
        N('rock', 12, 13), N('rock', 25, 8), N('rock', 3, 15), N('rock', 18, 23), N('rock', 25, 24), N('rock', 35, 14), N('rock', 42, 22), N('rock', 14, 10)
      ]
    },
    floresta: {
      id: 'floresta', name: T('Floresta Lógica', 'Logic Forest'), theme: 'forest', w: 46, h: 34, seed: 21, forest: 0.8, qd: 2,
      enemies: [{ kind: 'glitch', n: 3 }, { kind: 'loop', n: 4 }, { kind: 'nullptr', n: 2 }],
      start: { x: 2, y: 17 },
      ponds: [{ x: 22, y: 6, rx: 4, ry: 2 }, { x: 14, y: 28, rx: 4, ry: 3 }],
      plazas: [{ x: 20, y: 15, w: 5, h: 4 }],
      trails: [
        [[0, 17], [8, 17], [8, 13], [14, 13], [14, 17], [20, 17]],
        [[24, 16], [30, 16], [30, 20], [36, 20], [36, 17], [45, 17]],
        [[8, 13], [8, 8], [12, 8]],
        [[22, 15], [22, 11], [28, 11]],
        [[22, 19], [22, 24], [27, 24]],
        [[14, 17], [14, 23], [10, 23]]
      ],
      exits: [
        { side: 'W', y1: 16, y2: 18, to: 'vila', spawn: { x: 43, y: 17 } },
        { side: 'E', y1: 16, y2: 18, to: null }
      ],
      houses: [{ x: 3, y: 4, style: 'cabin' }, { x: 38, y: 22, style: 'hut' }, { x: 33, y: 5, style: 'dome' }],
      fences: [{ x: 4, y: 21, len: 4, dir: 'h' }],
      order: ['floresta.c1', 'floresta.c2', 'floresta.c3', 'floresta.c4'],
      objects: [
        { type: 'npc', id: 'lia', x: 4, y: 15, name: 'Lia' },
        { type: 'stone', id: 'floresta.c1', x: 13, y: 8 }, { type: 'stone', id: 'floresta.c2', x: 29, y: 12 },
        { type: 'stone', id: 'floresta.c3', x: 28, y: 25 }, { type: 'stone', id: 'floresta.c4', x: 9, y: 24 },
        { type: 'shop', x: 17, y: 15 }, { type: 'bench', x: 11, y: 15 },
        N('tree', 6, 11), N('tree', 17, 11), N('tree', 26, 7), N('tree', 33, 12), N('tree', 7, 28), N('tree', 20, 26), N('tree', 31, 27), N('tree', 40, 14),
        N('rock', 10, 11), N('rock', 25, 13), N('rock', 18, 22), N('rock', 33, 23), N('rock', 41, 26), N('rock', 5, 24)
      ]
    }
  };

  /* ---------- História e falas ---------- */
  var W = function (who, pt, en, mood) { var o = T(pt, en); o.who = who; if (mood) o.mood = mood; return o; };
  var DIALOG = {
    intro: [
      W('narr', 'Codélia era um mundo escrito em código. Rios, árvores, até as pessoas: tudo existia porque o Código Raiz mandava existir.', 'Codelia was a world written in code. Rivers, trees, even people: everything existed because the Root Code said so.'),
      W('narr', 'Até que surgiu o Null, o Vazio, e apagou linhas inteiras do Código Raiz. As vilas ficaram cobertas de musgo, esquecidas.', 'Then came Null, the Void, and erased whole lines of the Root Code. Villages were swallowed by moss and forgotten.'),
      W('ada', 'Você acordou! Eu sou Ada, guardiã da Vila Byte. Encontrei você desacordado perto do Cristal Raiz. Ele está fraco, mas reagiu à sua presença.', 'You are awake! I am Ada, guardian of Byte Village. I found you unconscious near the Root Crystal. It is faint, but it reacted to you.', 'smile'),
      W('hero', 'Onde estou? O que aconteceu com este lugar?', 'Where am I? What happened to this place?', 'worry'),
      W('ada', 'O Null levou nosso Código. Mas as Pedras do Saber guardam cópias: cada uma que você despertar devolve um pedaço do mundo. Só que elas obedecem a quem pensa como um programador.', 'Null took our Code. But the Stones of Knowledge keep copies: every one you awaken gives a piece of the world back. They only obey those who think like a programmer.'),
      W('ada', 'Por isso começamos pela lógica, sem código nenhum. Depois vem o Python. Use o joystick para andar e o botão de ação para falar e resolver. Vá até a primeira Pedra!', 'So we start with logic, no code at all. Python comes after. Use the joystick to walk and the action button to talk and solve. Go to the first Stone!', 'smile')
    ],
    ada_intro: [
      W('ada', 'Ainda aqui? Perfeito. Cada Pedra ensina uma ideia antes do desafio. Resolva as da vila na ordem: primeiro a lógica, depois o Python.', 'Still here? Perfect. Each Stone teaches an idea before the challenge. Solve the village ones in order: logic first, then Python.'),
      W('ada', 'Colete madeira e pedra nas árvores e rochas. Com o suficiente, você constrói a ponte sobre o rio e chega à Floresta Lógica.', 'Gather wood and stone from trees and rocks. With enough, you can build the bridge over the river and reach the Logic Forest.', 'smile')
    ],
    lia_intro: [
      W('lia', 'Alto! Ah, é você. Eu sou Lia, a guardiã da Floresta Lógica. A névoa do Null deixou as árvores indecisas: elas não sabem mais o que fazer em cada situação.', 'Halt! Oh, it is you. I am Lia, guardian of the Logic Forest. Null’s fog left the trees indecisive: they no longer know what to do in each situation.'),
      W('lia', 'Para curá-las, você precisa ensinar decisões: comparações, if, elif e condições combinadas. Os desafios aqui são funções, com testes escondidos. Boa sorte!', 'To heal them you must teach decisions: comparisons, if, elif and combined conditions. The challenges here are functions with hidden tests. Good luck!', 'smile')
    ],
    bit_hello: [
      W('bit', 'Bip! Eu sou Bit, o mascote-mercador. Moedas viram estilo e vantagens. Cuidado com o Null: ele não paga em dinheiro, só em silêncio.', 'Beep! I am Bit, the merchant mascot. Coins turn into style and perks. Beware of Null: he pays in silence, not in coins.', 'smile')
    ],
    sign_forest_end: T('Além daqui fica a Montanha dos Laços. O caminho ainda está em obras.', 'Beyond here lies Loop Mountain. The path is still under construction.'),
    end_vila_logic: [
      W('ada', 'Você terminou a parte de lógica! Algoritmos, sequências, variáveis, decisões e laços: tudo isso existe em qualquer linguagem. Agora vamos escrever em Python, a língua que o computador entende.', 'You finished the logic part! Algorithms, sequences, variables, decisions and loops: all of this exists in every language. Now let us write it in Python, the language the computer understands.', 'smile')
    ],
    end_forest: [
      W('lia', 'As árvores voltaram a decidir! Olhe, a névoa está recuando para o leste.', 'The trees are deciding again! Look, the fog is retreating to the east.', 'smile'),
      W('nul', 'Interessante... alguém está reescrevendo o que eu apaguei. Continue, aprendiz. Vou esperar nas montanhas, onde tudo se repete sem fim.', 'Interesting... someone is rewriting what I erased. Keep going, apprentice. I will wait in the mountains, where everything repeats without end.', 'cold'),
      W('lia', 'Era o Null. Ele está de olho em você. Treine bem: a Montanha dos Laços vem a seguir.', 'That was Null. He is watching you. Train well: Loop Mountain is next.', 'worry')
    ]
  };

  /* Comentário do mentor depois de despertar cada pedra pela primeira vez. */
  var AFTER = {
    'vila.l1': W('ada', 'Um pedaço do muro da vila reapareceu! Algoritmo é isso: passos claros, na ordem certa. O Null adora bagunçar a ordem.', 'A piece of the village wall came back! That is an algorithm: clear steps in the right order. Null loves scrambling the order.', 'smile'),
    'vila.l2': W('ada', 'Simular o programa na cabeça é uma superpotência. Programadores fazem isso o tempo todo.', 'Simulating the program in your head is a superpower. Programmers do it all the time.'),
    'vila.l3': W('ada', 'Uma fonte voltou a jorrar! Variáveis são a memória do mundo: sem elas nada lembra de nada.', 'A fountain flows again! Variables are the memory of the world: without them nothing remembers anything.', 'smile'),
    'vila.l4': W('ada', 'O Cristal Raiz brilhou mais forte. Decidir é o que torna um programa inteligente.', 'The Root Crystal shone brighter. Deciding is what makes a program smart.'),
    'vila.l5': W('ada', 'Os sinos da vila tocaram sozinhos! Laços poupam trabalho: escreva uma vez, repita mil.', 'The village bells rang by themselves! Loops save work: write once, repeat a thousand times.', 'smile'),
    'vila.c1': W('ada', 'Seu primeiro "Hello, world!" Todo programador do mundo começou assim.', 'Your first "Hello, world!" Every programmer in the world started this way.', 'smile'),
    'vila.c2': W('ada', 'Agora o computador lembra do que você guardou. Isso é uma variável de verdade.', 'Now the computer remembers what you stored. That is a real variable.'),
    'vila.c3': W('ada', 'Matemática no código! O Python calcula mais rápido que qualquer um de nós.', 'Math in code! Python calculates faster than any of us.'),
    'vila.c4': W('ada', 'Você montou uma frase com valores dentro dela. Assim os jogos escrevem "Olá, nome!".', 'You built a sentence with values inside. That is how games write "Hello, name!".', 'smile'),
    'vila.c5': W('ada', 'Sua primeira função! Você ensinou o computador uma habilidade nova. A ponte está quase ao seu alcance.', 'Your first function! You taught the computer a new skill. The bridge is almost within reach.', 'smile'),
    'floresta.c1': W('lia', 'Verdadeiro ou falso: toda decisão começa com uma pergunta assim.', 'True or false: every decision starts with a question like that.'),
    'floresta.c2': W('lia', 'Duas portas, uma escolha. O if e o else dividem o caminho.', 'Two doors, one choice. if and else split the road.', 'smile'),
    'floresta.c3': W('lia', 'Vários caminhos e você escolheu o certo. As árvores já estão menos confusas.', 'Many paths and you picked the right one. The trees are less confused already.', 'smile'),
    'floresta.c4': W('lia', 'E, ou, não: você domina a lógica das decisões!', 'And, or, not: you master the logic of decisions!', 'smile')
  };

  var NAMES = { ada: T('Ada', 'Ada'), lia: T('Lia', 'Lia'), bit: T('Bit', 'Bit'), hero: T('Você', 'You'), nul: T('Null', 'Null'), narr: T('', '') };
  var api = { ENEMIES: ENEMIES, CODEQ: CODEQ, AFTER: AFTER, NAMES: NAMES, ITEMS: ITEMS, GEAR: GEAR, CONSUM: CONSUM, SELL: SELL, BIT_LINES: BIT_LINES, TITLES: TITLES, CH: CH, REGIONS: REGIONS, DIALOG: DIALOG };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Content = api;
})(typeof window !== 'undefined' ? window : this);
