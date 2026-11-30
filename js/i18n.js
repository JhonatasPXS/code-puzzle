/* Textos da interface em pt-BR e en. Conteúdo das fases fica em levels.js. */
(function (root) {
  var STR = {
    pt: {
      appTitle: 'Code Puzzle',
      tagline: 'Aprenda programação resolvendo puzzles',
      track1: 'Trilha 1: Lógica de programação',
      track2: 'Trilha 2: Python',
      soon: 'Em breve',
      pythonSoon: 'Depois da lógica, você vai escrever Python de verdade, direto no navegador.',
      level: 'Fase',
      goal: 'Objetivo',
      lesson: 'Aula',
      yourProgram: 'Seu programa',
      emptyProgram: 'Toque nos blocos abaixo para montar o programa.',
      blocks: 'blocos',
      run: 'Executar',
      reset: 'Reiniciar',
      clear: 'Limpar',
      next: 'Próxima fase',
      back: 'Fases',
      move: 'Andar',
      left: 'Virar à esquerda',
      right: 'Virar à direita',
      repeat: 'Repetir',
      times: 'vezes',
      ifWall: 'Se houver parede à frente',
      then: 'então',
      otherwise: 'senão',
      win: 'Você conseguiu!',
      crash: 'O robô bateu na parede. Revise o caminho.',
      incomplete: 'O programa terminou antes de chegar ao objetivo.',
      loop: 'Programa longo demais. Verifique os laços.',
      tooMany: 'Limite de blocos atingido.',
      stars: 'Estrelas',
      allDone: 'Trilha concluída! Em breve: Python.',
      coins: 'Moedas'
    },
    en: {
      appTitle: 'Code Puzzle',
      tagline: 'Learn programming by solving puzzles',
      track1: 'Track 1: Programming logic',
      track2: 'Track 2: Python',
      soon: 'Coming soon',
      pythonSoon: 'After logic, you will write real Python right in your browser.',
      level: 'Level',
      goal: 'Goal',
      lesson: 'Lesson',
      yourProgram: 'Your program',
      emptyProgram: 'Tap the blocks below to build your program.',
      blocks: 'blocks',
      run: 'Run',
      reset: 'Reset',
      clear: 'Clear',
      next: 'Next level',
      back: 'Levels',
      move: 'Move',
      left: 'Turn left',
      right: 'Turn right',
      repeat: 'Repeat',
      times: 'times',
      ifWall: 'If there is a wall ahead',
      then: 'then',
      otherwise: 'else',
      win: 'You did it!',
      crash: 'The robot hit a wall. Check the path.',
      incomplete: 'The program ended before reaching the goal.',
      loop: 'Program too long. Check your loops.',
      tooMany: 'Block limit reached.',
      stars: 'Stars',
      allDone: 'Track complete! Python is coming soon.',
      coins: 'Coins'
    }
  };

  var lang = 'pt';
  try {
    var saved = localStorage.getItem('cp.lang');
    lang = saved || ((navigator.language || 'pt').toLowerCase().indexOf('pt') === 0 ? 'pt' : 'en');
  } catch (e) {}

  root.I18n = {
    get lang() { return lang; },
    set lang(v) { lang = v; try { localStorage.setItem('cp.lang', v); } catch (e) {} },
    t: function (k) { return (STR[lang] && STR[lang][k]) || k; },
    pick: function (obj) { return obj[lang] || obj.en; }
  };
})(window);
