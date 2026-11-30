/* Trilha 1: Lógica de programação. Textos em pt e en.
   grid: S = início, G = objetivo, # = parede, * = moeda. dir: direção inicial. */
(function (root) {
  var LEVELS = [
    {
      id: 'l1', allowed: ['move'], max: 4, par: 4, dir: 'E',
      grid: ['S...G'],
      title: { pt: 'Sequência', en: 'Sequence' },
      lesson: {
        pt: 'Um programa é uma lista de instruções executadas em ordem, uma após a outra. O computador faz exatamente o que você manda, nada mais.',
        en: 'A program is a list of instructions run in order, one after another. The computer does exactly what you say, nothing more.'
      },
      goal: { pt: 'Leve o robô até a estrela.', en: 'Get the robot to the star.' }
    },
    {
      id: 'l2', allowed: ['move', 'right'], max: 5, par: 5, dir: 'E',
      grid: ['S..#', '##.#', '##G#'],
      title: { pt: 'A ordem importa', en: 'Order matters' },
      lesson: {
        pt: 'Virar muda a direção do robô. Trocar a ordem das instruções muda o resultado. Planeje o caminho antes de montar.',
        en: 'Turning changes the robot\'s direction. Swapping the order of instructions changes the result. Plan the path before building.'
      },
      goal: { pt: 'Ande, vire à direita e continue.', en: 'Walk, turn right and keep going.' }
    },
    {
      id: 'l3', allowed: ['move', 'repeat'], max: 2, par: 2, dir: 'E',
      grid: ['S......G'],
      title: { pt: 'Laços (repetição)', en: 'Loops' },
      lesson: {
        pt: 'Em vez de copiar a mesma instrução várias vezes, use um laço. "Repetir 7 vezes" faz o trabalho de 7 blocos com apenas 2. Toque no número para mudar a quantidade.',
        en: 'Instead of copying the same instruction many times, use a loop. "Repeat 7 times" does the job of 7 blocks with just 2. Tap the number to change the count.'
      },
      goal: { pt: 'Use no máximo 2 blocos.', en: 'Use at most 2 blocks.' }
    },
    {
      id: 'l4', allowed: ['move', 'right', 'left', 'repeat'], max: 5, par: 5, dir: 'E',
      grid: ['S....', '####.', '####G'],
      title: { pt: 'Laços e sequência', en: 'Loops and sequence' },
      lesson: {
        pt: 'Programas reais combinam sequência e laços. Toque num bloco "repetir" ou na sua área para escolher onde o próximo bloco entra.',
        en: 'Real programs mix sequences and loops. Tap a "repeat" block or its area to choose where the next block goes.'
      },
      goal: { pt: 'Dois trechos retos, uma curva. Máximo 5 blocos.', en: 'Two straight stretches, one turn. At most 5 blocks.' }
    },
    {
      id: 'l5', allowed: ['move', 'right', 'repeat', 'if'], max: 5, par: 4, dir: 'E',
      grid: ['S...#', '###.#', '###G#'],
      title: { pt: 'Decisões (condição)', en: 'Decisions (conditions)' },
      lesson: {
        pt: 'Uma condição deixa o programa escolher o que fazer. "Se houver parede à frente, faça isto; senão, faça aquilo." Assim o mesmo programa funciona em caminhos diferentes.',
        en: 'A condition lets the program choose what to do. "If there is a wall ahead, do this; otherwise, do that." The same program then works on different paths.'
      },
      goal: { pt: 'Repetir [ se parede: virar à direita, senão: andar ].', en: 'Repeat [ if wall: turn right, else: move ].' }
    },
    {
      id: 'l6', allowed: ['move', 'right', 'left', 'repeat'], max: 5, par: 5, dir: 'E',
      grid: ['S....', '.....', '.....', '.....'],
      title: { pt: 'Padrões', en: 'Patterns' },
      lesson: {
        pt: 'Procure o padrão que se repete e coloque só ele dentro do laço. Aqui o padrão é uma escada.',
        en: 'Find the pattern that repeats and put only that inside the loop. Here the pattern is a staircase.'
      },
      goal: { pt: 'Chegue ao canto em escada. Use o padrão: andar, virar, andar, virar.', en: 'Reach the corner in a staircase. Use the pattern: move, turn, move, turn.' }
    },
    {
      id: 'l7', allowed: ['move', 'repeat'], max: 2, par: 2, dir: 'E',
      grid: ['S*.*.*G'],
      title: { pt: 'Objetivos extras', en: 'Extra goals' },
      lesson: {
        pt: 'Às vezes o objetivo tem mais de uma condição. Aqui você precisa coletar todas as moedas antes de chegar à estrela.',
        en: 'Sometimes a goal has more than one condition. Here you must collect every coin before reaching the star.'
      },
      goal: { pt: 'Colete as 3 moedas e chegue à estrela.', en: 'Collect the 3 coins and reach the star.' }
    }
  ];

  // Fase 6: define o objetivo (G) no canto em escada.
  LEVELS[5].grid = ['S....', '.....', '.....', '...G.'];

  if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS;
  else root.LEVELS = LEVELS;
})(typeof window !== 'undefined' ? window : this);
