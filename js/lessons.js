/* Currículo: aulas, desafios, perguntas de batalha (por tema) e falas pós-desafio.
   Ordem pedagógica: Vila (lógica sem código) → Campos (Python básico) → Floresta (decisões)
   → Montanha (repetição) → Torre (dados). Cada pedra só abre depois da anterior. */
(function (root) {
  var T = function (pt, en) { return { pt: pt, en: en }; };
  /* Página de código numa aula (renderizada como bloco monoespaçado). */
  var CODE = function (pt, en) { return { pt: '```\n' + pt, en: '```\n' + (en == null ? pt : en) }; };
  var QC = function (q, opts, ans, why) { return { t: 'choice', q: q, opts: opts, ans: ans, why: why }; };
  var QO = function (q, items, why) { return { t: 'order', q: q, items: items, why: why }; };
  var W = function (who, pt, en, mood) { var o = T(pt, en); o.who = who; if (mood) o.mood = mood; return o; };
  var CH = {};

  /* =====================================================================
     REGIÃO 1 · VILA BYTE · Nação da Ordem — lógica, sem código
     ===================================================================== */
  CH['vila.l1'] = {
    kind: 'quiz',
    title: T('Algoritmos: passos em ordem', 'Algorithms: steps in order'),
    lesson: [
      T('Antes de escrever código, aprendemos a pensar como o computador. Um ALGORITMO é uma sequência finita de passos claros, em ordem, que resolve um problema.',
        'Before writing code, we learn to think like a computer. An ALGORITHM is a finite sequence of clear steps, in order, that solves a problem.'),
      T('Você já usa algoritmos todo dia: uma receita, o caminho para o trabalho, o jeito de amarrar o tênis. A diferença é que o computador não tem bom senso: ele faz exatamente o que está escrito.',
        'You already use algorithms every day: a recipe, the way to work, how you tie your shoes. The difference is that a computer has no common sense: it does exactly what is written.'),
      CODE('Algoritmo: fazer pipoca\n1. Pegar a panela\n2. Colocar óleo e milho\n3. Ligar o fogo\n4. Tampar e esperar estourar\n5. Desligar o fogo\n6. Servir', 'Algorithm: make popcorn\n1. Get the pot\n2. Add oil and corn\n3. Turn on the heat\n4. Cover and wait for popping\n5. Turn off the heat\n6. Serve'),
      T('Um bom algoritmo tem três qualidades: (1) cada passo é claro, sem "mais ou menos"; (2) a ordem está certa; (3) ele TERMINA. Se trocar o passo 3 com o 6, você serve milho cru!',
        'A good algorithm has three qualities: (1) each step is clear, no "sort of"; (2) the order is right; (3) it ENDS. Swap step 3 with step 6 and you serve raw corn!')
    ],
    steps: [
      QO(T('Monte o algoritmo de escovar os dentes. Toque nos passos na ordem certa.', 'Build the algorithm for brushing your teeth. Tap the steps in the right order.'),
        [T('Pegar a escova', 'Pick up the brush'), T('Colocar pasta na escova', 'Put toothpaste on the brush'), T('Escovar os dentes', 'Brush your teeth'), T('Enxaguar a boca', 'Rinse your mouth')],
        T('Cada passo depende do anterior: sem escova não há onde pôr a pasta.', 'Each step depends on the previous one: no brush, nowhere to put the paste.')),
      QC(T('Qual destas instruções é clara o bastante para um computador?', 'Which of these instructions is clear enough for a computer?'),
        [T('"Coloque um pouco de sal"', '"Add a bit of salt"'), T('"Coloque 5 gramas de sal"', '"Add 5 grams of salt"'), T('"Coloque sal a gosto"', '"Salt to taste"')], 1,
        T('"Um pouco" e "a gosto" dependem de opinião. O computador precisa de valores exatos.', '"A bit" and "to taste" depend on opinion. A computer needs exact values.')),
      QC(T('Um algoritmo diz: "1. Ande para frente. 2. Volte ao passo 1." O que há de errado?', 'An algorithm says: "1. Walk forward. 2. Go back to step 1." What is wrong?'),
        [T('Ele nunca termina', 'It never ends'), T('Falta dizer a velocidade', 'It lacks the speed'), T('Nada, está perfeito', 'Nothing, it is perfect')], 0,
        T('Todo algoritmo precisa terminar. Sem uma condição de parada, ele roda para sempre.', 'Every algorithm must end. With no stop condition it runs forever.')),
      QC(T('Um robô recebeu "abra a porta", mas a porta está trancada e nenhum passo pedia a chave. O que faltou?', 'A robot was told "open the door", but it is locked and no step asked for the key. What was missing?'),
        [T('Um passo completo: pegar a chave antes', 'A complete step: get the key first'), T('Um robô mais forte', 'A stronger robot'), T('Nada, o robô é que errou', 'Nothing, the robot is at fault')], 0,
        T('O computador não adivinha: tudo que é necessário precisa estar escrito.', 'The computer does not guess: everything needed must be written down.'))
    ],
    reward: { xp: 25, coins: 15, crystal: 0 }
  };

  CH['vila.l2'] = {
    kind: 'quiz',
    title: T('Teste de mesa: simular o programa', 'Tracing: simulating the program'),
    lesson: [
      T('O computador executa uma instrução por vez, de cima para baixo. Para entender um algoritmo sem computador, fazemos um TESTE DE MESA: seguimos cada linha e anotamos o que muda.',
        'The computer runs one instruction at a time, top to bottom. To understand an algorithm without a computer, we TRACE it: follow each line and write down what changes.'),
      T('Imagine um robô num tabuleiro. "Avançar" move uma casa na direção em que ele olha. "Virar à direita" e "Virar à esquerda" só giram o robô, sem andar.',
        'Picture a robot on a grid. "Move forward" goes one square in the direction it faces. "Turn right" and "Turn left" only rotate it, with no movement.'),
      CODE('Robô em (0,0) olhando para o norte\nlinha 1: avançar        → (0,1) norte\nlinha 2: virar à direita → (0,1) leste\nlinha 3: avançar        → (1,1) leste\nlinha 4: avançar        → (2,1) leste', 'Robot at (0,0) facing north\nline 1: forward     → (0,1) north\nline 2: turn right  → (0,1) east\nline 3: forward     → (1,1) east\nline 4: forward     → (2,1) east'),
      T('Repare: girar não muda a posição, só a direção. Programadores fazem teste de mesa o tempo todo para achar erros antes de rodar o código.',
        'Notice: turning changes direction, not position. Programmers trace code all the time to find bugs before running it.')
    ],
    steps: [
      QC(T('O robô está em (0,0) olhando para o norte. Instruções: avançar, avançar, virar à direita, avançar. Onde ele termina? (norte aumenta y, leste aumenta x)', 'The robot is at (0,0) facing north. Instructions: forward, forward, turn right, forward. Where does it end? (north raises y, east raises x)'),
        [T('(1, 2)', '(1, 2)'), T('(0, 3)', '(0, 3)'), T('(2, 1)', '(2, 1)')], 0,
        T('Duas casas para o norte, gira para o leste, uma casa para o leste: (1, 2).', 'Two squares north, turn east, one square east: (1, 2).')),
      QO(T('O robô está em (0,0) olhando para o norte. Ordene os passos para ele chegar em (2,0) e terminar olhando para o norte de novo.', 'The robot is at (0,0) facing north. Order the steps so it reaches (2,0) and ends facing north again.'),
        [T('Virar à direita', 'Turn right'), T('Avançar', 'Move forward'), T('Avançar', 'Move forward'), T('Virar à esquerda', 'Turn left')],
        T('Gira para o leste, anda duas casas e gira de volta: a ordem decide o destino.', 'Turn east, walk twice, turn back: order decides the destination.')),
      QC(T('Mesmos passos da primeira pergunta, mas em outra ordem: virar à direita, avançar, avançar, avançar. Onde ele termina?', 'Same steps as the first question, in another order: turn right, forward, forward, forward. Where does it end?'),
        [T('(1, 2)', '(1, 2)'), T('(3, 0)', '(3, 0)'), T('(0, 3)', '(0, 3)')], 1,
        T('Ele gira primeiro e anda três casas para o leste. Mesmos passos, ordem diferente, resultado diferente.', 'It turns first and walks three squares east. Same steps, different order, different result.')),
      QC(T('Quantas vezes o robô precisa "virar à direita" para olhar para o lado oposto?', 'How many times must the robot "turn right" to face the opposite way?'),
        [T('1', '1'), T('2', '2'), T('4', '4')], 1,
        T('Cada giro é um quarto de volta. Dois giros = meia volta.', 'Each turn is a quarter turn. Two turns = half a turn.'))
    ],
    reward: { xp: 25, coins: 15, crystal: 0 }
  };

  CH['vila.l3'] = {
    kind: 'quiz',
    title: T('Variáveis: caixinhas com nome', 'Variables: named boxes'),
    lesson: [
      T('Programas precisam lembrar coisas: pontos, vida, nome do jogador. Para isso usamos VARIÁVEIS: caixinhas com um nome que guardam um valor.',
        'Programs need to remember things: points, health, the player\'s name. For that we use VARIABLES: named boxes that hold a value.'),
      T('A seta ← significa "guarde na caixinha". A caixinha guarda UM valor por vez: guardar um valor novo apaga o antigo.',
        'The arrow ← means "store in the box". A box holds ONE value at a time: storing a new value erases the old one.'),
      CODE('vida ← 10        (vida vale 10)\nvida ← vida − 3   (pega 10, tira 3: vida vale 7)\nnome ← "Ada"      (texto vai entre aspas)\nvivo ← verdadeiro (sim ou não)', 'hp ← 10        (hp is 10)\nhp ← hp − 3     (take 10, subtract 3: hp is 7)\nname ← "Ada"   (text goes in quotes)\nalive ← true   (yes or no)'),
      T('Repare em "vida ← vida − 3": primeiro o computador calcula o lado direito com o valor ATUAL, depois guarda o resultado. Valores têm tipos: números, textos e verdadeiro/falso.',
        'Look at "hp ← hp − 3": the computer first computes the right side with the CURRENT value, then stores the result. Values have types: numbers, text and true/false.')
    ],
    steps: [
      QC(T('pontos ← 5\npontos ← pontos + 10\npontos ← pontos × 2\nQuanto vale pontos no fim?', 'points ← 5\npoints ← points + 10\npoints ← points × 2\nWhat is points at the end?'),
        [T('20', '20'), T('30', '30'), T('25', '25')], 1, T('5 → 15 → 30. Cada linha usa o valor atual.', '5 → 15 → 30. Each line uses the current value.')),
      QC(T('a ← 3\nb ← a\na ← 8\nQuanto vale b?', 'a ← 3\nb ← a\na ← 8\nWhat is b?'),
        [T('3', '3'), T('8', '8'), T('11', '11')], 0, T('b recebeu uma cópia do valor de a naquele momento (3). Mudar a depois não muda b.', 'b got a copy of a\'s value at that moment (3). Changing a later does not change b.')),
      QC(T('Qual destes valores é um TEXTO, e não um número?', 'Which of these values is TEXT, not a number?'),
        [T('42', '42'), T('"42"', '"42"'), T('4.2', '4.2')], 1, T('Entre aspas é texto, mesmo que pareça número.', 'In quotes it is text, even if it looks like a number.')),
      QO(T('Para trocar o conteúdo de duas caixinhas (a e b), precisamos de uma terceira, temp. Ordene os passos.', 'To swap the contents of two boxes (a and b), we need a third one, temp. Order the steps.'),
        [T('temp ← a', 'temp ← a'), T('a ← b', 'a ← b'), T('b ← temp', 'b ← temp')],
        T('Guarde a em temp antes de apagá-lo; depois a recebe b e b recebe o antigo a.', 'Save a in temp before overwriting it; then a gets b and b gets the old a.'))
    ],
    reward: { xp: 30, coins: 15, crystal: 1 }
  };

  CH['vila.l4'] = {
    kind: 'quiz',
    title: T('Decisões: se... senão', 'Decisions: if... else'),
    lesson: [
      T('Programas tomam decisões com CONDIÇÕES: perguntas cuja resposta é verdadeiro ou falso. "Está chovendo?" "A vida é menor que 20?"',
        'Programs make decisions with CONDITIONS: questions whose answer is true or false. "Is it raining?" "Is health below 20?"'),
      CODE('SE vida < 20 ENTÃO\n    beber poção\nSENÃO\n    atacar\n\nComparações: =  ≠  <  >  ≤  ≥', 'IF hp < 20 THEN\n    drink potion\nELSE\n    attack\n\nComparisons: =  ≠  <  >  ≤  ≥'),
      T('Só UM dos caminhos roda: se a condição for verdadeira, o bloco do SE; senão, o bloco do SENÃO. Com várias opções usamos SENÃO SE, e o computador para no primeiro teste verdadeiro.',
        'Only ONE path runs: if the condition is true, the IF block; otherwise the ELSE block. With many options we use ELSE IF, and the computer stops at the first true test.'),
      T('Dá para combinar condições: E (as duas precisam ser verdadeiras), OU (basta uma) e NÃO (inverte). "SE tem_chave E nível ≥ 3" exige as duas coisas.',
        'Conditions can be combined: AND (both must be true), OR (one is enough) and NOT (flips it). "IF has_key AND level ≥ 3" requires both.')
    ],
    steps: [
      QC(T('SE energia < 20 ENTÃO descansar SENÃO explorar\nCom energia = 35, o que o herói faz?', 'IF energy < 20 THEN rest ELSE explore\nWith energy = 35, what does the hero do?'),
        [T('Descansar', 'Rest'), T('Explorar', 'Explore'), T('As duas coisas', 'Both')], 1, T('35 não é menor que 20: vale o SENÃO.', '35 is not less than 20: the ELSE applies.')),
      QC(T('SE tem_chave E nível ≥ 3 ENTÃO abrir\nCom tem_chave = verdadeiro e nível = 2, a porta...', 'IF has_key AND level ≥ 3 THEN open\nWith has_key = true and level = 2, the door...'),
        [T('Abre', 'Opens'), T('Não abre', 'Stays closed'), T('Quebra', 'Breaks')], 1, T('Com E, as duas precisam ser verdadeiras, e o nível não basta.', 'With AND both must be true, and the level is not enough.')),
      QC(T('SE sol OU feriado ENTÃO passear\nCom sol = falso e feriado = verdadeiro, o que acontece?', 'IF sunny OR holiday THEN go out\nWith sunny = false and holiday = true, what happens?'),
        [T('Passeia', 'Goes out'), T('Fica em casa', 'Stays home'), T('Depende do dia', 'Depends on the day')], 0, T('Com OU basta uma condição verdadeira.', 'With OR one true condition is enough.')),
      QO(T('Monte a decisão de nota, do primeiro teste ao último (o mais restrito vem primeiro).', 'Build the grade decision, from first test to last (the strictest comes first).'),
        [T('SE nota ≥ 90 ENTÃO A', 'IF score ≥ 90 THEN A'), T('SENÃO SE nota ≥ 70 ENTÃO B', 'ELSE IF score ≥ 70 THEN B'), T('SENÃO C', 'ELSE C')],
        T('O computador para no primeiro teste verdadeiro. Se "≥ 70" viesse antes, um 95 viraria B!', 'The computer stops at the first true test. If "≥ 70" came first, a 95 would become B!'))
    ],
    reward: { xp: 30, coins: 20, crystal: 0 }
  };

  CH['vila.l5'] = {
    kind: 'quiz',
    title: T('Repetições: laços', 'Repetition: loops'),
    lesson: [
      T('Quando uma tarefa se repete, usamos um LAÇO. Em vez de escrever "avançar" dez vezes, escrevemos uma vez e mandamos repetir.',
        'When a task repeats, we use a LOOP. Instead of writing "move forward" ten times, we write it once and repeat it.'),
      CODE('REPITA 3 VEZES:\n    mostrar "Olá"\n\nx ← 3\nENQUANTO x > 0:\n    mostrar x\n    x ← x − 1', 'REPEAT 3 TIMES:\n    show "Hi"\n\nx ← 3\nWHILE x > 0:\n    show x\n    x ← x − 1'),
      T('"REPITA N VEZES" sabe quantas voltas dará. "ENQUANTO" repete enquanto a condição for verdadeira e testa ANTES de cada volta.',
        '"REPEAT N TIMES" knows how many rounds it will do. "WHILE" repeats as long as the condition is true and tests BEFORE each round.'),
      T('Todo laço precisa de quatro ingredientes: valor inicial, condição, ação e ATUALIZAÇÃO. Se nada muda a condição, o laço nunca termina: é um LAÇO INFINITO, o monstro favorito do Null.',
        'Every loop needs four ingredients: start value, condition, action and UPDATE. If nothing changes the condition, the loop never ends: an INFINITE LOOP, Null\'s favorite monster.')
    ],
    steps: [
      QC(T('total ← 0\nREPITA 3 VEZES: total ← total + 4\nQuanto vale total no fim?', 'total ← 0\nREPEAT 3 TIMES: total ← total + 4\nWhat is total at the end?'),
        [T('4', '4'), T('12', '12'), T('7', '7')], 1, T('0 → 4 → 8 → 12.', '0 → 4 → 8 → 12.')),
      QC(T('x ← 3\nENQUANTO x > 0: mostrar x; x ← x − 1\nO que aparece?', 'x ← 3\nWHILE x > 0: show x; x ← x − 1\nWhat is shown?'),
        [T('3 2 1', '3 2 1'), T('3 2 1 0', '3 2 1 0'), T('2 1 0', '2 1 0')], 0, T('Quando x vira 0, a condição x > 0 fica falsa e o laço para antes de mostrar.', 'When x becomes 0, x > 0 is false and the loop stops before showing it.')),
      QC(T('x ← 10\nENQUANTO x > 0: mostrar x\nO que há de errado?', 'x ← 10\nWHILE x > 0: show x\nWhat is wrong?'),
        [T('x nunca diminui, então o laço nunca termina', 'x never decreases, so the loop never ends'), T('Falta mostrar o x', 'x is not shown'), T('Nada', 'Nothing')], 0,
        T('Faltou a atualização: x ← x − 1 dentro do laço.', 'The update is missing: x ← x − 1 inside the loop.')),
      QO(T('Ordene o laço de contagem regressiva para que ele funcione e termine.', 'Order the countdown loop so it works and ends.'),
        [T('x ← 3', 'x ← 3'), T('ENQUANTO x > 0:', 'WHILE x > 0:'), T('    mostrar x', '    show x'), T('    x ← x − 1', '    x ← x − 1')],
        T('Valor inicial, condição, ação e atualização.', 'Start value, condition, action and update.'))
    ],
    reward: { xp: 35, coins: 20, crystal: 1 }
  };

  /* =====================================================================
     REGIÃO 2 · CAMPOS DE SINTAXE · Nação da Expressão — primeiros passos em Python
     ===================================================================== */
  CH['campos.c1'] = {
    title: T('Primeiras palavras: print', 'First words: print'),
    lesson: [
      T('Chegou a hora de falar a língua das máquinas. PYTHON é uma linguagem de programação: um jeito de escrever algoritmos que o computador consegue executar.',
        'Time to speak the machines\' language. PYTHON is a programming language: a way to write algorithms the computer can run.'),
      T('A primeira instrução é print(): ela mostra algo na tela. O texto vai entre aspas, que podem ser duplas "..." ou simples \'...\'.',
        'The first instruction is print(): it shows something on screen. Text goes in quotes, double "..." or single \'...\'.'),
      CODE('print("Olá, Codélia!")\nprint(\'Cada print é uma linha\')\nprint(2 + 3)   # números sem aspas: mostra 5\n# linhas com # são comentários: o Python ignora', 'print("Hello, Codelia!")\nprint(\'Each print is one line\')\nprint(2 + 3)   # numbers without quotes: shows 5\n# lines starting with # are comments: Python ignores them'),
      T('Erros comuns: esquecer de fechar aspas ou parênteses, ou escrever Print com P maiúsculo. Python diferencia maiúsculas de minúsculas, então print e Print são coisas diferentes.',
        'Common mistakes: forgetting to close quotes or parentheses, or writing Print with a capital P. Python is case-sensitive: print and Print are different things.')
    ],
    task: T('Faça o programa mostrar exatamente: Hello, world!', 'Make the program show exactly: Hello, world!'),
    starter: T('# escreva seu código abaixo\n', '# write your code below\n'),
    check: { type: 'stdout', expect: 'Hello, world!' },
    hints: [T('Use print( ) com o texto entre aspas.', 'Use print( ) with the text between quotes.'), T('Resposta: print("Hello, world!")', 'Answer: print("Hello, world!")')],
    reward: { xp: 30, coins: 20, crystal: 1 }
  };

  CH['campos.c2'] = {
    title: T('Variáveis em Python', 'Variables in Python'),
    lesson: [
      T('Lembra das caixinhas da Vila? Em Python a seta ← vira o sinal =. A linha coins = 10 guarda 10 na variável coins.',
        'Remember the Village boxes? In Python the arrow ← becomes =. The line coins = 10 stores 10 in the variable coins.'),
      CODE('coins = 10\nprint(coins)      # mostra 10 (sem aspas: é o nome da caixinha)\nprint("coins")    # mostra a palavra coins\ncoins = coins + 5\nprint(coins)      # mostra 15', 'coins = 10\nprint(coins)      # shows 10 (no quotes: it is the box name)\nprint("coins")    # shows the word coins\ncoins = coins + 5\nprint(coins)      # shows 15'),
      T('Regras de nomes: sem espaços, sem acentos, não começam com número. Use letras minúsculas e _ para separar palavras: max_hp, player_name. Por convenção, nomes no código ficam em inglês.',
        'Naming rules: no spaces, no accents, cannot start with a number. Use lowercase and _ between words: max_hp, player_name. By convention, code names are in English.'),
      T('Atenção: em Python = GUARDA um valor. Para COMPARAR usamos == (você verá isso na Floresta).',
        'Careful: in Python = STORES a value. To COMPARE we use == (you will see it in the Forest).')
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

  CH['campos.c3'] = {
    title: T('Contas de mercador', 'Merchant math'),
    lesson: [
      T('Python é uma calculadora poderosa. Operadores: + soma, - subtrai, * multiplica, / divide (sempre dá número com vírgula, como 2.5).',
        'Python is a powerful calculator. Operators: + adds, - subtracts, * multiplies, / divides (always gives a decimal, like 2.5).'),
      CODE('print(7 + 3)    # 10\nprint(7 / 2)    # 3.5\nprint(7 // 2)   # 3  divisão inteira (descarta o resto)\nprint(7 % 2)    # 1  resto da divisão\nprint(2 ** 3)   # 8  potência\nprint(2 + 3 * 4)    # 14: * vem antes de +\nprint((2 + 3) * 4)  # 20: parênteses primeiro', 'print(7 + 3)    # 10\nprint(7 / 2)    # 3.5\nprint(7 // 2)   # 3  integer division (drops the remainder)\nprint(7 % 2)    # 1  remainder\nprint(2 ** 3)   # 8  power\nprint(2 + 3 * 4)    # 14: * before +\nprint((2 + 3) * 4)  # 20: parentheses first'),
      T('O mais útil é usar variáveis na conta: print(coins - price). Assim o programa continua certo mesmo se os preços mudarem. O % é ótimo para saber se um número é par: n % 2 dá 0 nos pares.',
        'The most useful thing is using variables in the math: print(coins - price). The program stays correct even if prices change. % is great to test even numbers: n % 2 is 0 for evens.')
    ],
    task: T('Você tem coins moedas e compra uma poção que custa price. Mostre quantas moedas sobram, usando as duas variáveis.', 'You have coins coins and buy a potion that costs price. Show how many coins are left, using both variables.'),
    starter: T('coins = 10\nprice = 3\n\n# mostre o troco\n', 'coins = 10\nprice = 3\n\n# show the change\n'),
    check: { type: 'stdout', expect: '7', require: [{ re: 'coins\\s*-\\s*price', msg: T('Use as variáveis na conta: coins - price.', 'Use the variables in the math: coins - price.') }] },
    hints: [T('Subtração usa o sinal -.', 'Subtraction uses the - sign.'), T('Resposta: print(coins - price)', 'Answer: print(coins - price)')],
    reward: { xp: 40, coins: 25, crystal: 1 }
  };

  CH['campos.c4'] = {
    title: T('Texto e f-strings', 'Text and f-strings'),
    lesson: [
      T('Texto em Python se chama STRING. Dá para juntar strings com + e repetir com *: "ha" * 3 vira "hahaha". len("bug") conta as letras: 3.',
        'Text in Python is called a STRING. Join strings with + and repeat with *: "ha" * 3 becomes "hahaha". len("bug") counts letters: 3.'),
      CODE('name = "Ada"\nprint("Olá, " + name + "!")    # Olá, Ada!\nprint(f"Olá, {name}!")         # mesma coisa, com f-string\nlevel = 3\nprint(f"{name} está no nível {level}")\nprint("Nível " + str(level))   # número vira texto com str()', 'name = "Ada"\nprint("Hello, " + name + "!")   # Hello, Ada!\nprint(f"Hello, {name}!")        # same thing, with an f-string\nlevel = 3\nprint(f"{name} is level {level}")\nprint("Level " + str(level))    # str() turns a number into text'),
      T('A F-STRING é o jeito moderno: a letra f antes das aspas e as variáveis entre chaves. Ela converte números sozinha, sem precisar de str().',
        'The F-STRING is the modern way: the letter f before the quotes and variables inside braces. It converts numbers by itself, no str() needed.'),
      T('Erro comum: "Nível " + 3 dá TypeError, porque não se soma texto com número. Use str(3) ou uma f-string.',
        'Common mistake: "Level " + 3 raises TypeError, because you cannot add text and a number. Use str(3) or an f-string.')
    ],
    task: T('A variável name já existe. Mostre exatamente: Hello, Ada! usando a variável (não escreva Ada direto no print).', 'The variable name already exists. Show exactly: Hello, Ada! using the variable (do not type Ada directly in the print).'),
    starter: T('name = "Ada"\n\n# mostre a saudação\n', 'name = "Ada"\n\n# show the greeting\n'),
    check: {
      type: 'stdout', expect: 'Hello, Ada!',
      require: [{ re: 'print\\([^)]*name', msg: T('Use a variável name dentro do print.', 'Use the variable name inside the print.') }],
      forbid: [{ re: 'print\\([^)]*Ada', msg: T('Não escreva Ada direto no print. Use a variável.', 'Do not type Ada directly in the print. Use the variable.') }]
    },
    hints: [T('Com f-string: f"Hello, {name}!"', 'With an f-string: f"Hello, {name}!"'), T('Resposta: print(f"Hello, {name}!")', 'Answer: print(f"Hello, {name}!")')],
    reward: { xp: 45, coins: 25, crystal: 1 }
  };

  CH['campos.c5'] = {
    title: T('Funções: ensinar uma habilidade', 'Functions: teaching a skill'),
    lesson: [
      T('Uma FUNÇÃO é um bloco de código com nome que você reutiliza. Você já usou funções prontas: print() e len(). Agora vai criar as suas.',
        'A FUNCTION is a named block of code you reuse. You already used built-in ones: print() and len(). Now you will make your own.'),
      CODE('def triple(x):        # def + nome + parâmetro + dois-pontos\n    return x * 3      # recuo de 4 espaços: está DENTRO da função\n\nprint(triple(4))      # 12\nprint(triple(10))     # 30', 'def triple(x):        # def + name + parameter + colon\n    return x * 3      # 4-space indent: it is INSIDE the function\n\nprint(triple(4))      # 12\nprint(triple(10))     # 30'),
      T('O PARÂMETRO (x) é uma variável que recebe o valor passado na chamada. RETURN devolve o resultado e encerra a função. Sem return, a função devolve None (nada).',
        'The PARAMETER (x) is a variable that receives the value passed in the call. RETURN gives back the result and ends the function. Without return, it gives None (nothing).'),
      T('O RECUO (indentação) é obrigatório em Python: é ele que diz o que pertence à função. Daqui em diante, os desafios testam suas funções com vários valores escondidos, como um programador de verdade testaria.',
        'INDENTATION is mandatory in Python: it tells what belongs to the function. From now on, challenges test your functions with several hidden values, like a real programmer would.')
    ],
    task: T('Escreva a função double que recebe um número e devolve o dobro dele. Ela será testada com vários valores.', 'Write the function double that takes a number and returns twice its value. It will be tested with several values.'),
    starter: T('def double(x):\n    # devolva o dobro de x\n    pass\n', 'def double(x):\n    # return twice x\n    pass\n'),
    check: { type: 'function', cases: [{ call: 'double(4)', expect: '8' }, { call: 'double(0)', expect: '0' }, { call: 'double(-3)', expect: '-6' }, { call: 'double(2.5)', expect: '5.0' }] },
    hints: [T('Troque o pass por uma linha com return.', 'Replace pass with a line using return.'), T('Resposta: return x * 2', 'Answer: return x * 2')],
    reward: { xp: 60, coins: 40, crystal: 1 }
  };

  /* =====================================================================
     REGIÃO 3 · FLORESTA LÓGICA · Nação da Escolha — decisões
     ===================================================================== */
  CH['floresta.c1'] = {
    title: T('Verdadeiro ou falso', 'True or false'),
    lesson: [
      T('Toda decisão começa com uma pergunta de sim ou não. Em Python as respostas são True (verdadeiro) e False (falso), com a primeira letra maiúscula. Esse tipo de valor se chama bool.',
        'Every decision starts with a yes-or-no question. In Python the answers are True and False, capitalized. This type of value is called bool.'),
      CODE('hp = 40\nprint(hp < 50)     # True\nprint(hp == 40)    # True  (== compara)\nprint(hp != 40)    # False (!= é "diferente")\nprint(hp >= 41)    # False\nprint("a" == "A")  # False: maiúscula importa', 'hp = 40\nprint(hp < 50)     # True\nprint(hp == 40)    # True  (== compares)\nprint(hp != 40)    # False (!= means "not equal")\nprint(hp >= 41)    # False\nprint("a" == "A")  # False: case matters'),
      T('O erro mais famoso: = guarda, == compara. Escrever if hp = 40 dá erro de sintaxe. E cuidado com a ordem dos símbolos: é >= e <=, nunca => ou =<.',
        'The most famous mistake: = stores, == compares. Writing if hp = 40 is a syntax error. And mind the symbol order: it is >= and <=, never => or =<.')
    ],
    task: T('A variável hp vale 40. Mostre se hp é menor que 50.', 'The variable hp is 40. Show whether hp is less than 50.'),
    starter: T('hp = 40\n\n# mostre a comparação\n', 'hp = 40\n\n# show the comparison\n'),
    check: { type: 'stdout', expect: 'True', require: [{ re: 'hp\\s*<\\s*50', msg: T('Compare a variável: hp < 50.', 'Compare the variable: hp < 50.') }] },
    hints: [T('Coloque a comparação dentro do print.', 'Put the comparison inside print.'), T('Resposta: print(hp < 50)', 'Answer: print(hp < 50)')],
    reward: { xp: 50, coins: 30, crystal: 1 }
  };

  CH['floresta.c2'] = {
    title: T('if e else', 'if and else'),
    lesson: [
      T('O if executa um bloco só quando a condição é True. O else cobre o caso contrário. A linha do if termina com dois-pontos e o bloco de dentro fica recuado.',
        'if runs a block only when the condition is True. else covers the opposite case. The if line ends with a colon and the inner block is indented.'),
      CODE('def status(hp):\n    if hp > 0:\n        return "alive"\n    else:\n        return "down"\n\nprint(status(10))   # alive\nprint(status(0))    # down', 'def status(hp):\n    if hp > 0:\n        return "alive"\n    else:\n        return "down"\n\nprint(status(10))   # alive\nprint(status(0))    # down'),
      T('Repare nos dois níveis de recuo: 4 espaços para estar dentro da função, mais 4 para estar dentro do if. No editor, o botão ⇥ adiciona recuo e "Ajustar recuo" arruma tudo.',
        'Notice the two indent levels: 4 spaces to be inside the function, 4 more to be inside the if. In the editor, ⇥ adds indent and "Fix indent" tidies everything.')
    ],
    task: T('Escreva a função door(key). Se key for "gold", devolva "open"; caso contrário, devolva "closed".', 'Write the function door(key). If key is "gold", return "open"; otherwise, return "closed".'),
    starter: T('def door(key):\n    # use if e else\n    pass\n', 'def door(key):\n    # use if and else\n    pass\n'),
    check: { type: 'function', cases: [{ call: 'door("gold")', expect: "'open'" }, { call: 'door("iron")', expect: "'closed'" }, { call: 'door("")', expect: "'closed'" }] },
    hints: [T('if key == "gold": devolve "open"', 'if key == "gold": returns "open"'), T('Depois use else: e devolva "closed".', 'Then use else: and return "closed".')],
    reward: { xp: 55, coins: 30, crystal: 1 }
  };

  CH['floresta.c3'] = {
    title: T('Vários caminhos: elif', 'Many paths: elif'),
    lesson: [
      T('Com mais de duas opções, use elif (abreviação de "else if") entre o if e o else. Você pode ter quantos elif quiser.',
        'With more than two options, use elif (short for "else if") between if and else. You can have as many elifs as you need.'),
      CODE('def weather(temp):\n    if temp >= 30:\n        return "hot"\n    elif temp >= 15:\n        return "mild"\n    else:\n        return "cold"', 'def weather(temp):\n    if temp >= 30:\n        return "hot"\n    elif temp >= 15:\n        return "mild"\n    else:\n        return "cold"'),
      T('Python testa de cima para baixo e PARA no primeiro True. Por isso a condição mais restrita vem primeiro. Se o teste temp >= 15 viesse antes, 35 graus seria "mild"!',
        'Python tests top to bottom and STOPS at the first True. That is why the strictest condition comes first. If temp >= 15 came first, 35 degrees would be "mild"!')
    ],
    task: T('Escreva a função grade(score): 90 ou mais devolve "A", 70 ou mais devolve "B", senão devolve "C".', 'Write the function grade(score): 90 or more returns "A", 70 or more returns "B", otherwise returns "C".'),
    starter: T('def grade(score):\n    # use if, elif e else\n    pass\n', 'def grade(score):\n    # use if, elif and else\n    pass\n'),
    check: { type: 'function', cases: [{ call: 'grade(95)', expect: "'A'" }, { call: 'grade(90)', expect: "'A'" }, { call: 'grade(75)', expect: "'B'" }, { call: 'grade(70)', expect: "'B'" }, { call: 'grade(40)', expect: "'C'" }] },
    hints: [T('Comece com if score >= 90.', 'Start with if score >= 90.'), T('Depois elif score >= 70, e por fim else.', 'Then elif score >= 70, and finally else.')],
    reward: { xp: 60, coins: 35, crystal: 1 }
  };

  CH['floresta.c4'] = {
    title: T('and, or, not', 'and, or, not'),
    lesson: [
      T('Para combinar condições: and (as duas precisam ser True), or (basta uma) e not (inverte).',
        'To combine conditions: and (both must be True), or (one is enough) and not (flips it).'),
      CODE('print(True and False)   # False\nprint(True or False)    # True\nprint(not True)         # False\n\nage = 20\nprint(age >= 18 and age < 60)   # True', 'print(True and False)   # False\nprint(True or False)    # True\nprint(not True)         # False\n\nage = 20\nprint(age >= 18 and age < 60)   # True'),
      T('Atalho de programador: uma comparação JÁ É True ou False. Em vez de "if x >= 3: return True else: return False", escreva só return x >= 3.',
        'Programmer shortcut: a comparison ALREADY IS True or False. Instead of "if x >= 3: return True else: return False", just write return x >= 3.')
    ],
    task: T('Escreva can_enter(level, has_key): só devolve True se level for 3 ou mais E has_key for True.', 'Write can_enter(level, has_key): it only returns True if level is 3 or more AND has_key is True.'),
    starter: T('def can_enter(level, has_key):\n    # combine as duas condições\n    pass\n', 'def can_enter(level, has_key):\n    # combine both conditions\n    pass\n'),
    check: { type: 'function', cases: [{ call: 'can_enter(3, True)', expect: 'True' }, { call: 'can_enter(5, False)', expect: 'False' }, { call: 'can_enter(2, True)', expect: 'False' }, { call: 'can_enter(1, False)', expect: 'False' }] },
    hints: [T('Una level >= 3 com has_key usando and.', 'Join level >= 3 with has_key using and.'), T('Resposta: return level >= 3 and has_key', 'Answer: return level >= 3 and has_key')],
    reward: { xp: 70, coins: 40, crystal: 1 }
  };

  CH['floresta.c5'] = {
    title: T('Estratégia de batalha', 'Battle strategy'),
    lesson: [
      T('Agora junte tudo: decisões com várias condições combinadas. É assim que os inimigos dos jogos "pensam": uma árvore de decisões.',
        'Now put it all together: decisions with several combined conditions. That is how game enemies "think": a decision tree.'),
      CODE('def guard(seen_player, hp):\n    if seen_player and hp > 50:\n        return "chase"\n    elif seen_player:\n        return "call_help"\n    else:\n        return "patrol"', 'def guard(seen_player, hp):\n    if seen_player and hp > 50:\n        return "chase"\n    elif seen_player:\n        return "call_help"\n    else:\n        return "patrol"'),
      T('Leia em voz alta: "se viu o jogador E está forte, persegue; senão, se viu, pede ajuda; senão, patrulha". Testar cada caminho com valores diferentes é o teste de mesa da Vila, agora em Python.',
        'Read it aloud: "if it saw the player AND is strong, chase; else if it saw them, call for help; else patrol". Testing each path with different values is the Village tracing, now in Python.')
    ],
    task: T('Escreva battle_move(hp, has_potion): se hp for menor que 20 E tiver poção, devolva "heal"; se hp for menor que 20 sem poção, devolva "flee"; senão devolva "attack".', 'Write battle_move(hp, has_potion): if hp is below 20 AND there is a potion, return "heal"; if hp is below 20 without a potion, return "flee"; otherwise return "attack".'),
    starter: T('def battle_move(hp, has_potion):\n    # três caminhos: heal, flee, attack\n    pass\n', 'def battle_move(hp, has_potion):\n    # three paths: heal, flee, attack\n    pass\n'),
    check: { type: 'function', cases: [{ call: 'battle_move(10, True)', expect: "'heal'" }, { call: 'battle_move(10, False)', expect: "'flee'" }, { call: 'battle_move(19, True)', expect: "'heal'" }, { call: 'battle_move(20, False)', expect: "'attack'" }, { call: 'battle_move(80, True)', expect: "'attack'" }] },
    hints: [T('Primeiro: if hp < 20 and has_potion: return "heal"', 'First: if hp < 20 and has_potion: return "heal"'), T('Depois: elif hp < 20: return "flee", e else: return "attack"', 'Then: elif hp < 20: return "flee", and else: return "attack"')],
    reward: { xp: 80, coins: 45, crystal: 2 }
  };

  /* =====================================================================
     REGIÃO 4 · MONTANHA DOS LAÇOS · Nação da Repetição — for e while
     ===================================================================== */
  CH['montanha.c1'] = {
    title: T('O laço for e o range', 'The for loop and range'),
    lesson: [
      T('O laço FOR repete um bloco para cada item de uma sequência. range(n) gera os números de 0 até n-1, então "for i in range(3)" dá 3 voltas.',
        'The FOR loop repeats a block for each item in a sequence. range(n) yields the numbers from 0 to n-1, so "for i in range(3)" runs 3 rounds.'),
      CODE('for i in range(3):\n    print("bip", i)\n# bip 0\n# bip 1\n# bip 2\n\nfor n in range(2, 5):   # começa no 2, PARA ANTES do 5\n    print(n)            # 2, 3, 4', 'for i in range(3):\n    print("beep", i)\n# beep 0\n# beep 1\n# beep 2\n\nfor n in range(2, 5):   # starts at 2, STOPS BEFORE 5\n    print(n)            # 2, 3, 4'),
      T('range(início, fim) inclui o início e EXCLUI o fim. Para contar de 1 a 5 use range(1, 6). Esse "um a mais" confunde todo mundo no começo, então sempre faça o teste de mesa!',
        'range(start, stop) includes the start and EXCLUDES the stop. To count 1 to 5 use range(1, 6). This "one extra" confuses everyone at first, so always trace it!'),
      T('O bloco do for também usa recuo, igual ao if. Tudo que está recuado debaixo dele se repete.',
        'The for block is indented too, just like if. Everything indented under it repeats.')
    ],
    task: T('Use um for com range para mostrar os números de 1 a 5, um por linha.', 'Use a for loop with range to show the numbers 1 to 5, one per line.'),
    starter: T('# um laço for que mostra 1, 2, 3, 4, 5\n', '# a for loop that shows 1, 2, 3, 4, 5\n'),
    check: { type: 'stdout', expect: '1\n2\n3\n4\n5', require: [{ re: 'for\\s+\\w+\\s+in\\s+range', msg: T('Use um laço: for i in range(...):', 'Use a loop: for i in range(...):') }] },
    hints: [T('range(1, 6) gera 1, 2, 3, 4, 5.', 'range(1, 6) yields 1, 2, 3, 4, 5.'), T('Resposta:\nfor i in range(1, 6):\n    print(i)', 'Answer:\nfor i in range(1, 6):\n    print(i)')],
    reward: { xp: 70, coins: 40, crystal: 1 }
  };

  CH['montanha.c2'] = {
    title: T('O laço while', 'The while loop'),
    lesson: [
      T('O WHILE repete enquanto uma condição for True. Use quando não se sabe de antemão quantas voltas serão: "enquanto o inimigo estiver vivo, ataque".',
        'WHILE repeats as long as a condition is True. Use it when you do not know in advance how many rounds: "while the enemy is alive, attack".'),
      CODE('energy = 3\nwhile energy > 0:\n    print("pulo!")\n    energy = energy - 1   # ATUALIZAÇÃO: sem ela, laço infinito!\nprint("cansei")', 'energy = 3\nwhile energy > 0:\n    print("jump!")\n    energy = energy - 1   # UPDATE: without it, infinite loop!\nprint("tired")'),
      T('Os quatro ingredientes da Vila continuam valendo: valor inicial (energy = 3), condição (energy > 0), ação (print) e atualização (energy - 1). Atalho: energy -= 1 é o mesmo que energy = energy - 1.',
        'The four Village ingredients still apply: start value (energy = 3), condition (energy > 0), action (print) and update (energy - 1). Shortcut: energy -= 1 is the same as energy = energy - 1.')
    ],
    task: T('Use while para fazer uma contagem regressiva a partir de n = 3: mostre 3, 2, 1 (um por linha) e depois Go!', 'Use while to count down from n = 3: show 3, 2, 1 (one per line) and then Go!'),
    starter: T('n = 3\n\n# contagem regressiva com while\n', 'n = 3\n\n# countdown with while\n'),
    check: { type: 'stdout', expect: '3\n2\n1\nGo!', require: [{ re: 'while\\s', msg: T('Use um laço while.', 'Use a while loop.') }] },
    hints: [T('while n > 0: mostre n e diminua n em 1.', 'while n > 0: show n and decrease n by 1.'), T('O print("Go!") fica FORA do laço (sem recuo).', 'print("Go!") goes OUTSIDE the loop (no indent).')],
    reward: { xp: 75, coins: 40, crystal: 1 }
  };

  CH['montanha.c3'] = {
    title: T('Acumuladores', 'Accumulators'),
    lesson: [
      T('Um padrão que você vai usar a vida toda: o ACUMULADOR. Uma variável começa em 0 e, a cada volta do laço, recebe mais um pedaço.',
        'A pattern you will use forever: the ACCUMULATOR. A variable starts at 0 and, each round of the loop, gets one more piece.'),
      CODE('def total_coins(days):\n    total = 0                  # 1. começa vazio\n    for d in range(1, days + 1):\n        total = total + d * 10 # 2. soma a cada volta\n    return total               # 3. devolve DEPOIS do laço\n\nprint(total_coins(3))   # 10 + 20 + 30 = 60', 'def total_coins(days):\n    total = 0                  # 1. start empty\n    for d in range(1, days + 1):\n        total = total + d * 10 # 2. add each round\n    return total               # 3. return AFTER the loop\n\nprint(total_coins(3))   # 10 + 20 + 30 = 60'),
      T('Erro clássico: colocar o return DENTRO do laço (com recuo). Aí a função devolve na primeira volta! O return do acumulador fica alinhado com o for.',
        'Classic mistake: putting return INSIDE the loop (indented). Then the function returns on the first round! The accumulator\'s return lines up with the for.')
    ],
    task: T('Escreva total(n) que devolve a soma 1 + 2 + ... + n usando um laço. total(0) deve dar 0.', 'Write total(n) that returns the sum 1 + 2 + ... + n using a loop. total(0) must be 0.'),
    starter: T('def total(n):\n    soma = 0\n    # some de 1 até n com um laço\n    return soma\n', 'def total(n):\n    result = 0\n    # add 1 up to n with a loop\n    return result\n'),
    check: { type: 'function', cases: [{ call: 'total(3)', expect: '6' }, { call: 'total(1)', expect: '1' }, { call: 'total(10)', expect: '55' }, { call: 'total(0)', expect: '0' }],
      require: [{ re: '\\b(for|while)\\b', msg: T('Use um laço (for ou while) para somar.', 'Use a loop (for or while) to add up.') }] },
    hints: [T('for i in range(1, n + 1): some i ao acumulador.', 'for i in range(1, n + 1): add i to the accumulator.'), T('Dentro do laço: soma = soma + i (o return continua fora).', 'Inside the loop: result = result + i (return stays outside).')],
    reward: { xp: 80, coins: 45, crystal: 1 }
  };

  CH['montanha.c4'] = {
    title: T('Percorrendo listas', 'Walking through lists'),
    lesson: [
      T('Uma LISTA guarda vários valores em ordem, entre colchetes: [5, 12, 3]. O for consegue andar direto pelos itens da lista, sem range.',
        'A LIST holds several values in order, inside brackets: [5, 12, 3]. The for loop can walk straight through the items, no range needed.'),
      CODE('damages = [5, 12, 3, 20]\nfor d in damages:\n    print(d)          # 5, 12, 3, 20\n\nbig = 0\nfor d in damages:\n    if d > 10:        # laço + decisão juntos\n        big += 1\nprint(big)            # 2', 'damages = [5, 12, 3, 20]\nfor d in damages:\n    print(d)          # 5, 12, 3, 20\n\nbig = 0\nfor d in damages:\n    if d > 10:        # loop + decision together\n        big += 1\nprint(big)            # 2'),
      T('Isso é um CONTADOR: parecido com o acumulador, mas soma 1 só quando a condição é verdadeira. Repare nos três níveis de recuo: função, for e if.',
        'That is a COUNTER: like the accumulator, but it adds 1 only when the condition is true. Notice the three indent levels: function, for and if.')
    ],
    task: T('Escreva count_big(nums, limit) que devolve QUANTOS números da lista são maiores que limit.', 'Write count_big(nums, limit) that returns HOW MANY numbers in the list are greater than limit.'),
    starter: T('def count_big(nums, limit):\n    # conte os maiores que limit\n    pass\n', 'def count_big(nums, limit):\n    # count those greater than limit\n    pass\n'),
    check: { type: 'function', cases: [{ call: 'count_big([5, 12, 3, 20], 10)', expect: '2' }, { call: 'count_big([], 5)', expect: '0' }, { call: 'count_big([1, 2, 3], 0)', expect: '3' }, { call: 'count_big([7, 7, 7], 7)', expect: '0' }] },
    hints: [T('Comece com count = 0 e use for n in nums:', 'Start with count = 0 and use for n in nums:'), T('Dentro: if n > limit: count += 1. Depois do laço: return count', 'Inside: if n > limit: count += 1. After the loop: return count')],
    reward: { xp: 85, coins: 45, crystal: 1 }
  };

  CH['montanha.c5'] = {
    title: T('Parar no momento certo: break', 'Stopping at the right moment: break'),
    lesson: [
      T('Às vezes você quer sair do laço antes do fim: achou o que procurava. Dentro de uma função, return já sai na hora. Fora dela, use BREAK.',
        'Sometimes you want to leave a loop early: you found what you were looking for. Inside a function, return leaves right away. Outside one, use BREAK.'),
      CODE('def first_even(nums):\n    for n in nums:\n        if n % 2 == 0:\n            return n      # achou: sai da função na hora\n    return None           # percorreu tudo e não achou\n\nprint(first_even([3, 7, 8, 10]))   # 8\nprint(first_even([1, 3]))          # None', 'def first_even(nums):\n    for n in nums:\n        if n % 2 == 0:\n            return n      # found it: leave right away\n    return None           # went through everything, nothing found\n\nprint(first_even([3, 7, 8, 10]))   # 8\nprint(first_even([1, 3]))          # None'),
      T('None é o "nada" do Python. Repare que o return None está FORA do for: ele só roda se o laço terminar sem encontrar. Esse padrão de "procurar" está em todo lugar: buscar um contato, um item, um inimigo.',
        'None is Python\'s "nothing". Notice return None is OUTSIDE the for: it only runs if the loop ends without finding anything. This "search" pattern is everywhere: finding a contact, an item, an enemy.')
    ],
    task: T('Escreva first_negative(nums) que devolve o PRIMEIRO número negativo da lista, ou None se não houver nenhum.', 'Write first_negative(nums) that returns the FIRST negative number in the list, or None if there is none.'),
    starter: T('def first_negative(nums):\n    # procure o primeiro negativo\n    pass\n', 'def first_negative(nums):\n    # find the first negative\n    pass\n'),
    check: { type: 'function', cases: [{ call: 'first_negative([4, -2, -7])', expect: '-2' }, { call: 'first_negative([1, 2, 3])', expect: 'None' }, { call: 'first_negative([])', expect: 'None' }, { call: 'first_negative([-9])', expect: '-9' }] },
    hints: [T('for n in nums: if n < 0: return n', 'for n in nums: if n < 0: return n'), T('Depois do laço (sem recuo do for): return None', 'After the loop (out of the for indent): return None')],
    reward: { xp: 100, coins: 55, crystal: 2 }
  };

  /* =====================================================================
     REGIÃO 5 · TORRE DOS DADOS · Nação da Memória — listas, textos e dicionários
     ===================================================================== */
  CH['torre.c1'] = {
    title: T('Listas: índices e append', 'Lists: indexes and append'),
    lesson: [
      T('Cada item de uma lista tem uma posição, o ÍNDICE, que começa em 0. Índices negativos contam do fim: -1 é o último.',
        'Each list item has a position, the INDEX, starting at 0. Negative indexes count from the end: -1 is the last.'),
      CODE('bag = ["sword", "potion", "map"]\nprint(bag[0])      # sword\nprint(bag[-1])     # map\nprint(len(bag))    # 3\nbag.append("key")  # adiciona no fim\nprint(bag)         # [\'sword\', \'potion\', \'map\', \'key\']\nbag[1] = "elixir"  # troca o item da posição 1', 'bag = ["sword", "potion", "map"]\nprint(bag[0])      # sword\nprint(bag[-1])     # map\nprint(len(bag))    # 3\nbag.append("key")  # adds at the end\nprint(bag)         # [\'sword\', \'potion\', \'map\', \'key\']\nbag[1] = "elixir"  # replaces the item at position 1'),
      T('Erro comum: bag[3] numa lista de 3 itens dá IndexError, porque os índices vão de 0 a 2. append é um MÉTODO: uma função que pertence à lista, chamada com ponto.',
        'Common mistake: bag[3] on a 3-item list raises IndexError, because indexes go from 0 to 2. append is a METHOD: a function that belongs to the list, called with a dot.')
    ],
    task: T('Escreva ends(items) que devolve uma NOVA lista com o primeiro e o último item: ends(["a", "b", "c"]) devolve ["a", "c"].', 'Write ends(items) that returns a NEW list with the first and last item: ends(["a", "b", "c"]) returns ["a", "c"].'),
    starter: T('def ends(items):\n    # primeiro e último\n    pass\n', 'def ends(items):\n    # first and last\n    pass\n'),
    check: { type: 'function', cases: [{ call: 'ends(["a", "b", "c"])', expect: "['a', 'c']" }, { call: 'ends([1, 2])', expect: '[1, 2]' }, { call: 'ends([7, 8, 9, 10])', expect: '[7, 10]' }, { call: 'ends(["x"])', expect: "['x', 'x']" }] },
    hints: [T('O primeiro é items[0] e o último é items[-1].', 'The first is items[0] and the last is items[-1].'), T('Resposta: return [items[0], items[-1]]', 'Answer: return [items[0], items[-1]]')],
    reward: { xp: 90, coins: 50, crystal: 1 }
  };

  CH['torre.c2'] = {
    title: T('Fatiando e somando listas', 'Slicing and summing lists'),
    lesson: [
      T('FATIAS pegam um pedaço da lista: lista[início:fim], com o fim excluído, igual ao range. Funções prontas ajudam muito: sum, max, min e sorted.',
        'SLICES take a piece of a list: list[start:stop], stop excluded, just like range. Built-in functions help a lot: sum, max, min and sorted.'),
      CODE('scores = [40, 90, 75, 60]\nprint(scores[0:2])     # [40, 90]\nprint(scores[:3])      # [40, 90, 75]  (do início)\nprint(scores[1:])      # [90, 75, 60]  (até o fim)\nprint(sum(scores))     # 265\nprint(max(scores))     # 90\nprint(sorted(scores))  # [40, 60, 75, 90]\nprint(sorted(scores, reverse=True)[:2])  # [90, 75]: os 2 maiores', 'scores = [40, 90, 75, 60]\nprint(scores[0:2])     # [40, 90]\nprint(scores[:3])      # [40, 90, 75]  (from the start)\nprint(scores[1:])      # [90, 75, 60]  (to the end)\nprint(sum(scores))     # 265\nprint(max(scores))     # 90\nprint(sorted(scores))  # [40, 60, 75, 90]\nprint(sorted(scores, reverse=True)[:2])  # [90, 75]: the 2 highest'),
      T('Juntar ferramentas pequenas é o segredo da programação: ordenar e depois fatiar resolve "os 3 melhores" em uma linha.',
        'Combining small tools is the secret of programming: sort, then slice, solves "the top 3" in one line.')
    ],
    task: T('Escreva top_sum(scores, k) que devolve a SOMA dos k maiores valores da lista.', 'Write top_sum(scores, k) that returns the SUM of the k highest values in the list.'),
    starter: T('def top_sum(scores, k):\n    # ordene, fatie e some\n    pass\n', 'def top_sum(scores, k):\n    # sort, slice and sum\n    pass\n'),
    check: { type: 'function', cases: [{ call: 'top_sum([40, 90, 75, 60], 2)', expect: '165' }, { call: 'top_sum([5, 1, 3], 1)', expect: '5' }, { call: 'top_sum([5, 1, 3], 3)', expect: '9' }, { call: 'top_sum([2, 2], 0)', expect: '0' }] },
    hints: [T('sorted(scores, reverse=True) deixa os maiores na frente.', 'sorted(scores, reverse=True) puts the highest first.'), T('Resposta: return sum(sorted(scores, reverse=True)[:k])', 'Answer: return sum(sorted(scores, reverse=True)[:k])')],
    reward: { xp: 95, coins: 50, crystal: 1 }
  };

  CH['torre.c3'] = {
    title: T('Ferramentas de texto', 'Text tools'),
    lesson: [
      T('Strings também têm métodos. Os mais usados: upper() e lower() mudam maiúsculas, strip() tira espaços das pontas e split() quebra o texto numa lista de palavras.',
        'Strings have methods too. The most used: upper() and lower() change case, strip() removes spaces at the ends and split() breaks the text into a list of words.'),
      CODE('msg = "  Null está vindo  "\nprint(msg.strip())          # Null está vindo\nprint(msg.upper())          # "  NULL ESTÁ VINDO  "\nwords = msg.split()\nprint(words)                # [\'Null\', \'está\', \'vindo\']\nprint(len(words))           # 3\nprint("Null" in msg)        # True: in procura dentro do texto', 'msg = "  Null is coming  "\nprint(msg.strip())          # Null is coming\nprint(msg.upper())          # "  NULL IS COMING  "\nwords = msg.split()\nprint(words)                # [\'Null\', \'is\', \'coming\']\nprint(len(words))           # 3\nprint("Null" in msg)        # True: in searches inside the text'),
      T('Strings não mudam (são imutáveis): msg.upper() devolve um texto NOVO e msg continua igual. Para guardar o resultado, faça msg = msg.upper().',
        'Strings do not change (they are immutable): msg.upper() returns a NEW text and msg stays the same. To keep the result, do msg = msg.upper().')
    ],
    task: T('Escreva shout(text) que devolve o texto sem espaços nas pontas, todo em maiúsculas e com "!" no fim. shout("  oi ") devolve "OI!".', 'Write shout(text) that returns the text without spaces at the ends, all uppercase, with "!" at the end. shout("  hi ") returns "HI!".'),
    starter: T('def shout(text):\n    # strip, upper e "!"\n    pass\n', 'def shout(text):\n    # strip, upper and "!"\n    pass\n'),
    check: { type: 'function', cases: [{ call: 'shout("  oi ")', expect: "'OI!'" }, { call: 'shout("null")', expect: "'NULL!'" }, { call: 'shout("bug fix")', expect: "'BUG FIX!'" }] },
    hints: [T('Dá para encadear: text.strip().upper()', 'You can chain: text.strip().upper()'), T('Resposta: return text.strip().upper() + "!"', 'Answer: return text.strip().upper() + "!"')],
    reward: { xp: 95, coins: 50, crystal: 1 }
  };

  CH['torre.c4'] = {
    title: T('Dicionários: nome → valor', 'Dictionaries: name → value'),
    lesson: [
      T('Um DICIONÁRIO guarda pares CHAVE: VALOR, entre chaves {}. É como uma agenda: você procura pelo nome (chave) e acha o telefone (valor).',
        'A DICTIONARY stores KEY: VALUE pairs, inside braces {}. It is like a phone book: you look up a name (key) and find the number (value).'),
      CODE('shop = {"potion": 20, "bomb": 30}\nprint(shop["potion"])     # 20\nshop["map"] = 15          # adiciona um par novo\nprint("bomb" in shop)     # True: a chave existe?\nprint(shop.get("axe", 0)) # 0: valor padrão se não existir\nfor item in shop:\n    print(item, shop[item])', 'shop = {"potion": 20, "bomb": 30}\nprint(shop["potion"])     # 20\nshop["map"] = 15          # adds a new pair\nprint("bomb" in shop)     # True: does the key exist?\nprint(shop.get("axe", 0)) # 0: default value if missing\nfor item in shop:\n    print(item, shop[item])'),
      T('Pedir uma chave que não existe com shop["axe"] dá KeyError. Por isso usamos in ou get() quando não temos certeza.',
        'Asking for a missing key with shop["axe"] raises KeyError. That is why we use in or get() when we are not sure.')
    ],
    task: T('Escreva price_of(shop, item) que devolve o preço do item no dicionário shop, ou 0 se ele não estiver à venda.', 'Write price_of(shop, item) that returns the item\'s price in the shop dictionary, or 0 if it is not for sale.'),
    starter: T('def price_of(shop, item):\n    # use in ou get\n    pass\n', 'def price_of(shop, item):\n    # use in or get\n    pass\n'),
    check: { type: 'function', cases: [{ call: 'price_of({"potion": 20, "bomb": 30}, "bomb")', expect: '30' }, { call: 'price_of({"potion": 20}, "axe")', expect: '0' }, { call: 'price_of({}, "map")', expect: '0' }] },
    hints: [T('if item in shop: return shop[item]', 'if item in shop: return shop[item]'), T('Ou numa linha: return shop.get(item, 0)', 'Or in one line: return shop.get(item, 0)')],
    reward: { xp: 100, coins: 55, crystal: 1 }
  };

  CH['torre.c5'] = {
    title: T('O Selo da Memória', 'The Memory Seal'),
    lesson: [
      T('Último desafio da Torre: use TUDO. Dicionário para os dados, laço para percorrer, decisão para comparar e uma variável para lembrar o melhor até agora.',
        'The Tower\'s last challenge: use EVERYTHING. A dictionary for the data, a loop to walk through it, a decision to compare and a variable to remember the best so far.'),
      CODE('def cheapest(shop):\n    best = None\n    for item in shop:\n        if best is None or shop[item] < shop[best]:\n            best = item\n    return best\n\nprint(cheapest({"potion": 20, "map": 15, "bomb": 30}))   # map', 'def cheapest(shop):\n    best = None\n    for item in shop:\n        if best is None or shop[item] < shop[best]:\n            best = item\n    return best\n\nprint(cheapest({"potion": 20, "map": 15, "bomb": 30}))   # map'),
      T('Esse é o padrão "melhor até agora": comece sem ninguém (None), compare cada item com o campeão atual e troque quando achar um melhor. Ele aparece em rankings, buscas, jogos e até em GPS.',
        'This is the "best so far" pattern: start with nobody (None), compare each item with the current champion and swap when you find a better one. It shows up in rankings, searches, games and even GPS.')
    ],
    task: T('Escreva best_player(scores), onde scores é um dicionário nome → pontos. Devolva o NOME de quem tem mais pontos (ou None se estiver vazio).', 'Write best_player(scores), where scores is a name → points dictionary. Return the NAME of whoever has the most points (or None if it is empty).'),
    starter: T('def best_player(scores):\n    best = None\n    # percorra e compare\n    return best\n', 'def best_player(scores):\n    best = None\n    # walk through and compare\n    return best\n'),
    check: { type: 'function', cases: [{ call: 'best_player({"Ada": 90, "Lia": 120, "Bit": 75})', expect: "'Lia'" }, { call: 'best_player({"Null": 0})', expect: "'Null'" }, { call: 'best_player({})', expect: 'None' }, { call: 'best_player({"a": -5, "b": -1})', expect: "'b'" }] },
    hints: [T('for name in scores: if best is None or scores[name] > scores[best]: best = name', 'for name in scores: if best is None or scores[name] > scores[best]: best = name'), T('O return best fica depois do laço.', 'return best goes after the loop.')],
    reward: { xp: 150, coins: 80, crystal: 3 }
  };

  /* =====================================================================
     PERGUNTAS DE BATALHA — cada uma ligada a uma pedra (tp). O monstro só pergunta
     o que você já aprendeu, de um jeito diferente da aula.
     ===================================================================== */
  var Q = function (tp, q, code, opts, a) { return { tp: tp, q: q, code: code, opts: opts, a: a }; };
  var WHAT = T('O que aparece na tela?', 'What is printed?');
  var VAL = T('Qual o valor final?', 'What is the final value?');
  var FIX = T('Qual linha corrige o erro?', 'Which line fixes the bug?');
  var CODEQ = [
    /* vila.l1 algoritmos */
    Q('vila.l1', T('Qual passo está FORA de ordem em "trocar lâmpada"?', 'Which step is OUT of order in "change a bulb"?'), '1. Colocar a lâmpada nova\n2. Desligar o interruptor\n3. Tirar a lâmpada velha', [T('1', '1'), T('2', '2'), T('3', '3')], 0),
    Q('vila.l1', T('Qual destas NÃO é uma característica de um bom algoritmo?', 'Which of these is NOT a trait of a good algorithm?'), '', [T('Passos claros', 'Clear steps'), T('Terminar', 'It ends'), T('Ser escrito em inglês', 'Being written in English')], 2),
    Q('vila.l1', T('"Mexa até ficar bom." O que falta nesse passo?', '"Stir until it is good." What is missing in this step?'), '', [T('Um critério exato de parada', 'An exact stop criterion'), T('Uma colher maior', 'A bigger spoon'), T('Nada', 'Nothing')], 0),
    /* vila.l2 teste de mesa */
    Q('vila.l2', T('Robô em (0,0) olhando para o leste: avançar, virar à esquerda, avançar. Onde ele para?', 'Robot at (0,0) facing east: forward, turn left, forward. Where does it stop?'), '', [T('(1, 1)', '(1, 1)'), T('(2, 0)', '(2, 0)'), T('(0, 1)', '(0, 1)')], 0),
    Q('vila.l2', T('Quantas vezes "virar à esquerda" dá uma volta completa?', 'How many "turn left" make a full turn?'), '', [T('2', '2'), T('3', '3'), T('4', '4')], 2),
    Q('vila.l2', T('Robô olhando para o norte vira à direita três vezes. Para onde olha?', 'A robot facing north turns right three times. Where does it face?'), '', [T('Oeste', 'West'), T('Sul', 'South'), T('Leste', 'East')], 0),
    /* vila.l3 variáveis */
    Q('vila.l3', VAL, 'x ← 4\ny ← x + 1\nx ← y × 2\n(valor de x)', [T('8', '8'), T('10', '10'), T('5', '5')], 1),
    Q('vila.l3', VAL, 'a ← 1\nb ← 2\na ← b\nb ← a\n(valores de a e b)', [T('a=2, b=2', 'a=2, b=2'), T('a=2, b=1', 'a=2, b=1'), T('a=1, b=2', 'a=1, b=2')], 0),
    Q('vila.l3', T('vida ← 10. Qual linha deixa a vida em 7?', 'hp ← 10. Which line leaves hp at 7?'), '', [T('vida ← vida − 3', 'hp ← hp − 3'), T('vida − 3', 'hp − 3'), T('7 ← vida', '7 ← hp')], 0),
    /* vila.l4 decisões */
    Q('vila.l4', T('SE x > 5 E x < 10 ENTÃO "dentro". Para qual x aparece "dentro"?', 'IF x > 5 AND x < 10 THEN "inside". For which x is "inside" shown?'), '', [T('5', '5'), T('7', '7'), T('10', '10')], 1),
    Q('vila.l4', T('SE NÃO chovendo ENTÃO sair. Chovendo = verdadeiro. Sai?', 'IF NOT raining THEN go out. Raining = true. Goes out?'), '', [T('Sim', 'Yes'), T('Não', 'No')], 1),
    Q('vila.l4', T('SE ouro ≥ 50 ENTÃO "rico" SENÃO SE ouro ≥ 10 ENTÃO "ok" SENÃO "pobre". Com ouro = 50?', 'IF gold ≥ 50 THEN "rich" ELSE IF gold ≥ 10 THEN "ok" ELSE "poor". With gold = 50?'), '', [T('rico', 'rich'), T('ok', 'ok'), T('rico e ok', 'rich and ok')], 0),
    /* vila.l5 laços */
    Q('vila.l5', T('REPITA 4 VEZES: avançar 2 casas. Quantas casas no total?', 'REPEAT 4 TIMES: move 2 squares. How many squares in total?'), '', [T('6', '6'), T('8', '8'), T('4', '4')], 1),
    Q('vila.l5', T('Qual ingrediente falta?', 'Which ingredient is missing?'), 'n ← 1\nENQUANTO n < 5:\n    mostrar n', [T('Atualização (n ← n + 1)', 'Update (n ← n + 1)'), T('Valor inicial', 'Start value'), T('Condição', 'Condition')], 0),
    Q('vila.l5', T('Quantas vezes mostra?', 'How many times does it show?'), 'x ← 0\nENQUANTO x < 6:\n    mostrar x\n    x ← x + 2', [T('3', '3'), T('6', '6'), T('2', '2')], 0),
    /* campos.c1 print */
    Q('campos.c1', WHAT, 'print("Bug" + "!")', [T('Bug !', 'Bug !'), T('Bug!', 'Bug!'), T('"Bug!"', '"Bug!"')], 1),
    Q('campos.c1', WHAT, 'print(4 + 4)\nprint("4 + 4")', [T('8 e 4 + 4', '8 and 4 + 4'), T('8 e 8', '8 and 8'), T('4 + 4 e 8', '4 + 4 and 8')], 0),
    Q('campos.c1', FIX, 'Print("oi")', [T('print("oi")', 'print("oi")'), T('PRINT("oi")', 'PRINT("oi")'), T('print(oi)', 'print(oi)')], 0),
    Q('campos.c1', T('O que o Python faz com esta linha?', 'What does Python do with this line?'), '# print("segredo")', [T('Ignora: é comentário', 'Ignores it: it is a comment'), T('Mostra segredo', 'Shows secret'), T('Dá erro', 'Raises an error')], 0),
    /* campos.c2 variáveis */
    Q('campos.c2', WHAT, 'hp = 30\nhp = hp - 12\nprint(hp)', [T('18', '18'), T('30', '30'), T('hp - 12', 'hp - 12')], 0),
    Q('campos.c2', WHAT, 'gold = 5\nprint("gold")', [T('5', '5'), T('gold', 'gold'), T('erro', 'error')], 1),
    Q('campos.c2', T('Qual nome de variável é VÁLIDO?', 'Which variable name is VALID?'), '', [T('max hp', 'max hp'), T('2lives', '2lives'), T('max_hp', 'max_hp')], 2),
    /* campos.c3 contas */
    Q('campos.c3', WHAT, 'print(17 // 5)', [T('3.4', '3.4'), T('3', '3'), T('2', '2')], 1),
    Q('campos.c3', WHAT, 'print(17 % 5)', [T('2', '2'), T('3', '3'), T('3.4', '3.4')], 0),
    Q('campos.c3', WHAT, 'print((1 + 2) * 3 ** 2)', [T('27', '27'), T('81', '81'), T('11', '11')], 0),
    Q('campos.c3', WHAT, 'print(9 / 3)', [T('3', '3'), T('3.0', '3.0'), T('0', '0')], 1),
    /* campos.c4 strings */
    Q('campos.c4', WHAT, 'n = "Lia"\nprint(f"{n}{n}")', [T('LiaLia', 'LiaLia'), T('{n}{n}', '{n}{n}'), T('Lia Lia', 'Lia Lia')], 0),
    Q('campos.c4', WHAT, 'print(len("code") * 2)', [T('8', '8'), T('codecode', 'codecode'), T('4', '4')], 0),
    Q('campos.c4', FIX, 'level = 3\nprint("Nível " + level)', [T('print("Nível " + str(level))', 'print("Level " + str(level))'), T('print("Nível " + "level")', 'print("Level " + "level")'), T('print(Nível + level)', 'print(Level + level)')], 0),
    Q('campos.c4', WHAT, 'print("-" * 3 + ">")', [T('--->', '--->'), T('-3>', '-3>'), T('erro', 'error')], 0),
    /* campos.c5 funções */
    Q('campos.c5', WHAT, 'def f(x):\n    return x + 1\nprint(f(f(1)))', [T('2', '2'), T('3', '3'), T('1', '1')], 1),
    Q('campos.c5', WHAT, 'def g(x):\n    x * 2\nprint(g(5))', [T('10', '10'), T('None', 'None'), T('5', '5')], 1),
    Q('campos.c5', FIX, 'def half(x):\nreturn x / 2', [T('Recuar o return com 4 espaços', 'Indent return with 4 spaces'), T('Trocar / por //', 'Change / to //'), T('Tirar o def', 'Remove def')], 0),
    Q('campos.c5', WHAT, 'def area(w, h):\n    return w * h\nprint(area(3, 4))', [T('7', '7'), T('12', '12'), T('34', '34')], 1),
    /* floresta.c1 comparações */
    Q('floresta.c1', WHAT, 'print(7 != 7)', [T('True', 'True'), T('False', 'False'), T('7', '7')], 1),
    Q('floresta.c1', WHAT, 'x = 5\nprint(x >= 5)', [T('True', 'True'), T('False', 'False')], 0),
    Q('floresta.c1', FIX, 'if hp => 10:', [T('if hp >= 10:', 'if hp >= 10:'), T('if hp = 10:', 'if hp = 10:'), T('if hp => 10', 'if hp => 10')], 0),
    /* floresta.c2 if/else */
    Q('floresta.c2', WHAT, 'x = 3\nif x > 5:\n    print("A")\nelse:\n    print("B")', [T('A', 'A'), T('B', 'B'), T('A e B', 'A and B')], 1),
    Q('floresta.c2', WHAT, 'x = 8\nif x > 5:\n    print("A")\nprint("B")', [T('A', 'A'), T('B', 'B'), T('A e B', 'A and B')], 2),
    Q('floresta.c2', FIX, 'if key == "gold"\n    print("open")', [T('if key == "gold":', 'if key == "gold":'), T('if key = "gold":', 'if key = "gold":'), T('if (key == gold)', 'if (key == gold)')], 0),
    /* floresta.c3 elif */
    Q('floresta.c3', WHAT, 't = 20\nif t > 30:\n    print("quente")\nelif t > 10:\n    print("ameno")\nelse:\n    print("frio")', [T('quente', 'quente'), T('ameno', 'ameno'), T('frio', 'frio')], 1),
    Q('floresta.c3', WHAT, 'n = 95\nif n >= 70:\n    print("B")\nelif n >= 90:\n    print("A")', [T('A', 'A'), T('B', 'B'), T('A e B', 'A and B')], 1),
    Q('floresta.c3', T('Quantos blocos podem rodar num if/elif/elif/else?', 'How many blocks can run in an if/elif/elif/else?'), '', [T('Só 1', 'Only 1'), T('Até 4', 'Up to 4'), T('Nenhum', 'None')], 0),
    /* floresta.c4 and/or/not */
    Q('floresta.c4', WHAT, 'print(not (3 > 1))', [T('True', 'True'), T('False', 'False')], 1),
    Q('floresta.c4', WHAT, 'a = True\nb = False\nprint(a or b and b)', [T('True', 'True'), T('False', 'False')], 0),
    Q('floresta.c4', WHAT, 'lv = 2\nkey = True\nprint(lv >= 3 or key)', [T('True', 'True'), T('False', 'False')], 0),
    /* floresta.c5 estratégia */
    Q('floresta.c5', WHAT, 'def m(hp, p):\n    if hp < 20 and p:\n        return "heal"\n    elif hp < 20:\n        return "flee"\n    return "attack"\nprint(m(15, False))', [T('heal', 'heal'), T('flee', 'flee'), T('attack', 'attack')], 1),
    Q('floresta.c5', WHAT, 'def guard(seen, hp):\n    if seen and hp > 50:\n        return "chase"\n    elif seen:\n        return "help"\n    return "patrol"\nprint(guard(False, 99))', [T('chase', 'chase'), T('help', 'help'), T('patrol', 'patrol')], 2),
    /* montanha.c1 for/range */
    Q('montanha.c1', T('Quantas vezes "bip" aparece?', 'How many times is "beep" printed?'), 'for i in range(4):\n    print("bip")', [T('3', '3'), T('4', '4'), T('5', '5')], 1),
    Q('montanha.c1', WHAT, 'print(list(range(2, 6)))', [T('[2, 3, 4, 5]', '[2, 3, 4, 5]'), T('[2, 3, 4, 5, 6]', '[2, 3, 4, 5, 6]'), T('[3, 4, 5, 6]', '[3, 4, 5, 6]')], 0),
    Q('montanha.c1', WHAT, 'for i in range(0, 10, 3):\n    print(i)', [T('0 3 6 9', '0 3 6 9'), T('3 6 9', '3 6 9'), T('0 3 6', '0 3 6')], 0),
    /* montanha.c2 while */
    Q('montanha.c2', VAL, 'x = 1\nwhile x < 20:\n    x = x * 2\n# valor de x?', [T('16', '16'), T('32', '32'), T('20', '20')], 1),
    Q('montanha.c2', T('Este laço termina?', 'Does this loop end?'), 'n = 5\nwhile n > 0:\n    print(n)\n    n = n + 1', [T('Sim', 'Yes'), T('Não: laço infinito', 'No: infinite loop')], 1),
    Q('montanha.c2', T('Quantas linhas aparecem?', 'How many lines are printed?'), 'n = 10\nwhile n > 0:\n    print(n)\n    n -= 3', [T('3', '3'), T('4', '4'), T('10', '10')], 1),
    /* montanha.c3 acumulador */
    Q('montanha.c3', WHAT, 's = 0\nfor i in range(4):\n    s += i\nprint(s)', [T('6', '6'), T('10', '10'), T('4', '4')], 0),
    Q('montanha.c3', WHAT, 'def t(n):\n    s = 0\n    for i in range(1, n + 1):\n        s += i\n        return s\nprint(t(5))', [T('15', '15'), T('1', '1'), T('5', '5')], 1),
    Q('montanha.c3', WHAT, 'p = 1\nfor i in range(1, 4):\n    p = p * i\nprint(p)', [T('6', '6'), T('24', '24'), T('3', '3')], 0),
    /* montanha.c4 listas no laço */
    Q('montanha.c4', WHAT, 'c = 0\nfor n in [3, 8, 1, 9]:\n    if n > 2:\n        c += 1\nprint(c)', [T('3', '3'), T('4', '4'), T('2', '2')], 0),
    Q('montanha.c4', WHAT, 'for x in ["a", "b"]:\n    print(x * 2)', [T('aa bb', 'aa bb'), T('ab ab', 'ab ab'), T('a2 b2', 'a2 b2')], 0),
    Q('montanha.c4', WHAT, 'big = []\nfor n in [5, 12, 7, 30]:\n    if n > 10:\n        big.append(n)\nprint(big)', [T('[12, 30]', '[12, 30]'), T('[5, 7]', '[5, 7]'), T('2', '2')], 0),
    /* montanha.c5 busca / break */
    Q('montanha.c5', WHAT, 'for n in [1, 4, 6, 7]:\n    if n % 2 == 0:\n        print(n)\n        break', [T('4', '4'), T('4 6', '4 6'), T('6', '6')], 0),
    Q('montanha.c5', WHAT, 'def find(xs):\n    for x in xs:\n        if x < 0:\n            return x\n    return None\nprint(find([2, 3]))', [T('None', 'None'), T('0', '0'), T('erro', 'error')], 0),
    Q('montanha.c5', T('Onde fica o "return None" numa busca?', 'Where does "return None" go in a search?'), '', [T('Depois do laço, fora dele', 'After the loop, outside it'), T('Dentro do if', 'Inside the if'), T('Antes do for', 'Before the for')], 0),
    /* torre.c1 índices */
    Q('torre.c1', WHAT, 'xs = [10, 20, 30]\nprint(xs[1])', [T('10', '10'), T('20', '20'), T('30', '30')], 1),
    Q('torre.c1', WHAT, 'xs = ["a", "b", "c"]\nprint(xs[-2])', [T('b', 'b'), T('c', 'c'), T('erro', 'error')], 0),
    Q('torre.c1', WHAT, 'xs = [1]\nxs.append(5)\nxs.append(9)\nprint(len(xs))', [T('3', '3'), T('2', '2'), T('15', '15')], 0),
    Q('torre.c1', T('Qual dá IndexError?', 'Which one raises IndexError?'), 'xs = [4, 5, 6]', [T('xs[3]', 'xs[3]'), T('xs[-1]', 'xs[-1]'), T('xs[0]', 'xs[0]')], 0),
    /* torre.c2 fatias */
    Q('torre.c2', WHAT, 'xs = [1, 2, 3, 4, 5]\nprint(xs[1:3])', [T('[2, 3]', '[2, 3]'), T('[1, 2, 3]', '[1, 2, 3]'), T('[2, 3, 4]', '[2, 3, 4]')], 0),
    Q('torre.c2', WHAT, 'print(sorted([3, 1, 2])[-1])', [T('3', '3'), T('1', '1'), T('2', '2')], 0),
    Q('torre.c2', WHAT, 'xs = [4, 9, 1]\nprint(max(xs) - min(xs))', [T('8', '8'), T('5', '5'), T('3', '3')], 0),
    /* torre.c3 strings */
    Q('torre.c3', WHAT, 'print(" bit ".strip().upper())', [T('BIT', 'BIT'), T(' BIT ', ' BIT '), T('bit', 'bit')], 0),
    Q('torre.c3', WHAT, 'print(len("um dois tres".split()))', [T('3', '3'), T('12', '12'), T('2', '2')], 0),
    Q('torre.c3', WHAT, 'print("py" in "python")', [T('True', 'True'), T('False', 'False')], 0),
    Q('torre.c3', WHAT, 's = "oi"\ns.upper()\nprint(s)', [T('oi', 'oi'), T('OI', 'OI')], 0),
    /* torre.c4 dicionários */
    Q('torre.c4', WHAT, 'd = {"a": 1, "b": 2}\nprint(d["b"])', [T('1', '1'), T('2', '2'), T('b', 'b')], 1),
    Q('torre.c4', WHAT, 'd = {"hp": 10}\nd["hp"] += 5\nprint(d["hp"])', [T('15', '15'), T('10', '10'), T('5', '5')], 0),
    Q('torre.c4', WHAT, 'd = {"x": 1}\nprint(d.get("y", 0))', [T('0', '0'), T('None', 'None'), T('KeyError', 'KeyError')], 0),
    /* torre.c5 melhor até agora */
    Q('torre.c5', WHAT, 's = {"a": 3, "b": 7, "c": 5}\nbest = None\nfor k in s:\n    if best is None or s[k] > s[best]:\n        best = k\nprint(best)', [T('b', 'b'), T('7', '7'), T('c', 'c')], 0),
    Q('torre.c5', WHAT, 'm = None\nfor n in [4, 2, 9]:\n    if m is None or n < m:\n        m = n\nprint(m)', [T('2', '2'), T('4', '4'), T('9', '9')], 0)
  ];

  /* Comentário do mentor depois de despertar cada pedra pela primeira vez. */
  var AFTER = {
    'vila.l1': W('ada', 'Um pedaço do muro da vila reapareceu! Passos claros, na ordem certa: é disso que o Código Raiz é feito.', 'A piece of the village wall came back! Clear steps, in the right order: that is what the Root Code is made of.', 'smile'),
    'vila.l2': W('ada', 'Simular o programa na cabeça é uma superpotência. É assim que se caçam Bugs antes que eles nasçam.', 'Simulating a program in your head is a superpower. That is how you hunt Bugs before they hatch.'),
    'vila.l3': W('ada', 'A fonte voltou a jorrar! Variáveis são a memória do mundo: sem elas, nada lembra de nada.', 'The fountain flows again! Variables are the world\'s memory: without them nothing remembers anything.', 'smile'),
    'vila.l4': W('ada', 'O Cristal Raiz brilhou mais forte. Decidir é o que torna um programa inteligente.', 'The Root Crystal shone brighter. Deciding is what makes a program smart.'),
    'vila.l5': W('ada', 'Os sinos tocaram sozinhos! Laços poupam trabalho: escreva uma vez, repita mil.', 'The bells rang by themselves! Loops save work: write once, repeat a thousand times.', 'smile'),
    'campos.c1': W('ada', 'Seu primeiro "Hello, world!" Todo programador da história começou exatamente assim.', 'Your first "Hello, world!" Every programmer in history started exactly like this.', 'smile'),
    'campos.c2': W('ada', 'Agora o computador lembra do que você guardou. As caixinhas da Vila viraram código de verdade.', 'Now the computer remembers what you stored. The Village boxes became real code.'),
    'campos.c3': W('ada', 'Os moinhos voltaram a girar no ritmo certo. Matemática é a respiração destes campos.', 'The windmills turn at the right pace again. Math is the breath of these fields.', 'smile'),
    'campos.c4': W('ada', 'As placas da estrada voltaram a mostrar nomes! f-strings: texto vivo, com valores dentro.', 'The road signs show names again! f-strings: living text, with values inside.', 'smile'),
    'campos.c5': W('ada', 'Sua primeira função! Você não só usou o mundo: ensinou a ele uma habilidade nova.', 'Your first function! You did not just use the world: you taught it a new skill.', 'smile'),
    'floresta.c1': W('lia', 'Verdadeiro ou falso: toda escolha nasce de uma pergunta assim.', 'True or false: every choice is born from a question like that.'),
    'floresta.c2': W('lia', 'Duas trilhas, uma escolha. A névoa recuou deste lado da floresta.', 'Two trails, one choice. The fog pulled back from this side of the forest.', 'smile'),
    'floresta.c3': W('lia', 'Vários caminhos, e você escolheu o certo na ordem certa. As árvores já sabem para onde crescer.', 'Many paths, and you picked the right one in the right order. The trees know where to grow again.', 'smile'),
    'floresta.c4': W('lia', 'E, ou, não: as três palavras que o Null tentou apagar desta floresta.', 'And, or, not: the three words Null tried to erase from this forest.', 'smile'),
    'floresta.c5': W('lia', 'Uma árvore de decisões completa. Os guardas da floresta voltaram a pensar sozinhos!', 'A complete decision tree. The forest guards think for themselves again!', 'smile'),
    'montanha.c1': W('lia', 'Ouviu? O eco da montanha conta certinho de novo: 1, 2, 3, 4, 5.', 'Hear that? The mountain echo counts right again: 1, 2, 3, 4, 5.', 'smile'),
    'montanha.c2': W('lia', 'Um while que termina. Parece pouco, mas é exatamente o que os Loops Infinitos não sabem fazer.', 'A while that ends. It seems small, but it is exactly what Infinite Loops cannot do.'),
    'montanha.c3': W('lia', 'Acumuladores são como a neve: um floco por vez, até virar avalanche.', 'Accumulators are like snow: one flake at a time, until it is an avalanche.', 'smile'),
    'montanha.c4': W('lia', 'Laço e decisão juntos. Com isso você consegue analisar qualquer lista do mundo.', 'Loop and decision together. With this you can analyze any list in the world.'),
    'montanha.c5': W('lia', 'Saber a hora de parar... Foi isso que o Null esqueceu quando prendeu esta montanha num ciclo sem fim.', 'Knowing when to stop... That is what Null forgot when he trapped this mountain in an endless cycle.', 'worry'),
    'torre.c1': W('bit', 'Bip! Índice 0 restaurado! Os andares da Torre estão sendo renumerados.', 'Beep! Index 0 restored! The Tower floors are being renumbered.', 'smile'),
    'torre.c2': W('bit', 'Fatias e somas! Os arquivos da Torre voltaram a ficar em ordem.', 'Slices and sums! The Tower archives are in order again.', 'smile'),
    'torre.c3': W('bit', 'Os livros voltaram a ter letras. Que alívio, eu estava lendo só espaços em branco.', 'The books have letters again. What a relief, I was reading only blank spaces.', 'smile'),
    'torre.c4': W('bit', 'Chave e valor! A memória de Codélia lembra de novo o nome de cada coisa.', 'Key and value! Codelia\'s memory remembers the name of everything again.', 'smile'),
    'torre.c5': W('bit', 'O Selo da Memória brilha! Bip... sinto algo vindo do topo da Torre.', 'The Memory Seal shines! Beep... I sense something coming from the top of the Tower.', 'worry')
  };

  var api = { CH: CH, CODEQ: CODEQ, AFTER: AFTER };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Lessons = api;
})(typeof window !== 'undefined' ? window : this);
