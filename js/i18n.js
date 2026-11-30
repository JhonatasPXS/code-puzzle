/* Textos da interface em pt-BR e en. Textos de conteúdo ficam em content.js. */
(function (root) {
  var STR = {
    pt: {
      title: 'Code Quest', tagline: 'Explore, aprenda Python e evolua',
      bag: 'Mochila', menu: 'Menu', close: 'Fechar', next: 'Continuar', back: 'Voltar',
      level: 'Nv', materials: 'Materiais', gear: 'Equipamentos', none: 'Nenhum ainda',
      talk: 'Falar', gather: 'Coletar', solve: 'Pedra', craft: 'Oficina', shop: 'Loja', read: 'Ler', bridge: 'Ponte',
      workbench: 'Oficina', shopTitle: 'Loja do Bit', bitHello: 'Bit: Moedas viram estilo e vantagens. Dê uma olhada!',
      craftTitle: 'Oficina', craftHint: 'Fabrique e melhore ferramentas com materiais. Cada nível exige um nível seu.',
      fixIndent: 'Ajustar recuo', indentFixed: 'Recuo ajustado para múltiplos de 4 espaços',
      indentTip: 'Recuo errado. Cada nível usa 4 espaços: o que está dentro de def/if/else/for fica 4 espaços mais à direita, e linhas do mesmo bloco precisam do mesmo recuo. Use ⇥ e ⇤ ou "Ajustar recuo".',
      syntaxTip: 'Erro de escrita: confira se if/else/def/for terminam com : e se aspas e parênteses estão fechados.',
      nearTip: 'Aceito! Só um detalhe: o computador compara letra por letra.\nSaiu: {got}\nO exato seria: {expect}\nMaiúsculas, acentos e espaços contam em programas de verdade.',
      opTip: 'Use >= e <= (o sinal vem antes do =). Em Python não existe => nem =<.',
      eqTip: 'Para comparar use == (dois iguais). Um = só serve para guardar valor numa variável.',
      battleOnly: 'Só pode ser usada em batalha.', fullHp: 'Sua vida já está cheia.',
      you: 'Você', attack: 'Atacar', codeAtk: 'Código', items: 'Itens', flee: 'Fugir', fled: 'Você fugiu!', noFlee: 'Não conseguiu fugir!',
      crit: 'Crítico!', youHit: 'Você causou {n} de dano!', codeHit: 'Código perfeito! {n} de dano!', codeMiss: 'Errou! A resposta era {a}.', noCodeYet: 'Desperte uma Pedra do Saber primeiro: o ataque de Código usa o que você aprendeu.',
      dodge: 'Você desviou!', foeHits: '{e} causou {n} de dano!', victory: 'Vitória!', defeat: 'Você foi derrotado... Ada te levou de volta para descansar.',
      rescued: 'Ada cuidou de você. Fique mais forte e tente de novo!', healed: '{n} curou suas feridas!',
      tabGear: 'Equipamentos', tabItems: 'Consumíveis', tabSell: 'Vender', gearNow: 'Atual: {e}', gearNone: 'Você ainda não tem',
      gearNext: 'Próximo: {e}', gearMax: 'Nível máximo!', max: 'Máx.', upgrade: 'Melhorar', have: 'Você tem {n}', sellPrice: '{n} 🪙 cada',
      keepCrystal: 'Guarde cristais para construir pontes!', useInBag: 'Use os consumíveis pela 🎒 Mochila.', use: 'Usar', used: 'ativado!',
      noItems: 'Nenhum consumível. Compre na loja do Bit.', active: 'Ativo', buffFocus: 'XP em dobro no próximo desafio',
      buffClover: '{n} coletas em dobro', buffCompass: 'bússola por {n}s',

      buy: 'Comprar', make: 'Fabricar', owned: 'Você já tem', needMore: 'Faltam recursos',
      boughtOk: 'Item adquirido!', craftedOk: 'Item fabricado!',
      stoneLocked: 'Esta pedra ainda dorme. Desperte a anterior primeiro.', stoneDone: 'Pedra já despertada. Você pode treinar de novo, sem recompensa.',
      resting: 'Ainda se recuperando...', soon: 'Este caminho ainda está em obras. Volte em breve!', regionLocked: 'Desperte todas as Pedras do Saber desta região para seguir viagem.',
      bridgeTitle: 'Construir a ponte', bridgeText: 'Reúna os recursos para atravessar o rio.', build: 'Construir', built: 'Ponte construída! O caminho está aberto.',
      req: 'Requisitos', reqLevel: 'Nível',
      adaTip: 'Seu próximo objetivo: a pedra {n} desta região. Se travar, use as dicas no desafio.',
      adaAll: 'Você despertou todas as pedras da vila! Junte madeira, pedra e cristais e construa a ponte, a leste do rio.',
      liaTip: 'Próximo objetivo: a pedra {n} da floresta. Lembre: a indentação importa!',
      liaAll: 'Todas as pedras da floresta despertaram. A Montanha dos Laços espera por você em breve!',
      lesson: 'Aula', task: 'Desafio', run: 'Executar', hint: 'Dica', hintsLeft: 'Sem mais dicas', reread: 'Rever aula', start: 'Resolver desafio',
      loadingPy: 'Carregando o Python (só na primeira vez, pode levar um pouco)...', running: 'Executando...',
      output: 'Saída', noOutput: '(sem saída)', passed: 'Passou! Pedra despertada.', failed: 'Ainda não passou.', allTests: 'Todos os testes passaram.',
      errorLine: 'Erro: {e}', gotExpected: 'Saída: {got}\nEsperado: {expect}', caseFail: '{call} deu {got}, esperado {expect}', caseErr: '{call} falhou: {e}',
      timeout: 'O código demorou demais (laço infinito?).', pyFail: 'Não foi possível carregar o Python. Verifique a internet e tente de novo.',
      reward: 'Recompensa', levelUp: 'Subiu para o nível {n}!',
      continue_: '', resume: 'Continuar', newGame: 'Novo jogo', question: 'Pergunta', check: 'Conferir', correct: 'Certo!', tryAgain: 'Não foi dessa vez. Tente outra opção.', orderHint: 'Toque nos passos abaixo na ordem certa.', saved: 'Progresso salvo', exportTitle: 'Backup do progresso', exportBtn: 'Copiar código de backup', importBtn: 'Restaurar de um código', importOk: 'Progresso restaurado!', importBad: 'Código inválido.', copied: 'Código copiado!', pasteHere: 'Cole o código aqui', map: 'Mapa', logicPart: 'Lógica', pyPart: 'Python', crystalMsg: 'O Cristal Raiz pulsa. Pedras despertadas: {n}/{m}.', youAreHere: 'Você', legStone: 'Pedra', legDone: 'Feita', language: 'Idioma', fullscreen: 'Tela cheia', install: 'Instalar app', installIos: 'No iPhone: toque em Compartilhar e depois em "Adicionar à Tela de Início".', credits: 'Arte: Kenney e Pixel-boy (CC0)', save: 'Salvar', reset: 'Apagar progresso', resetAsk: 'Apagar todo o progresso? Isso não pode ser desfeito.', confirm: 'Confirmar',
      controls: 'Joystick: andar. Botão de ação: interagir.', placeholder: 'Escreva seu código Python aqui'
    },
    en: {
      title: 'Code Quest', tagline: 'Explore, learn Python and level up',
      bag: 'Bag', menu: 'Menu', close: 'Close', next: 'Continue', back: 'Back',
      level: 'Lv', materials: 'Materials', gear: 'Gear', none: 'None yet',
      talk: 'Talk', gather: 'Gather', solve: 'Stone', craft: 'Workshop', shop: 'Shop', read: 'Read', bridge: 'Bridge',
      workbench: 'Workshop', shopTitle: "Bit's Shop", bitHello: 'Bit: Coins turn into style and perks. Take a look!',
      craftTitle: 'Workshop', craftHint: 'Craft and upgrade tools with materials. Each tier needs a player level.',
      fixIndent: 'Fix indent', indentFixed: 'Indentation snapped to multiples of 4 spaces',
      indentTip: 'Wrong indentation. Each level uses 4 spaces: code inside def/if/else/for goes 4 spaces further right, and lines in the same block need the same indent. Use ⇥ and ⇤ or "Fix indent".',
      syntaxTip: 'Syntax error: check that if/else/def/for end with : and that quotes and parentheses are closed.',
      nearTip: 'Accepted! One detail: computers compare letter by letter.\nYou got: {got}\nExact would be: {expect}\nCase, accents and spaces matter in real programs.',
      opTip: 'Use >= and <= (the sign comes before =). Python has no => or =<.',
      eqTip: 'To compare use == (two equals). A single = only stores a value in a variable.',
      battleOnly: 'Can only be used in battle.', fullHp: 'Your HP is already full.',
      you: 'You', attack: 'Attack', codeAtk: 'Code', items: 'Items', flee: 'Flee', fled: 'You escaped!', noFlee: "Couldn't escape!",
      crit: 'Critical!', youHit: 'You dealt {n} damage!', codeHit: 'Perfect code! {n} damage!', codeMiss: 'Wrong! The answer was {a}.', noCodeYet: 'Awaken a Stone of Knowledge first: the Code attack uses what you learned.',
      dodge: 'You dodged!', foeHits: '{e} dealt {n} damage!', victory: 'Victory!', defeat: 'You were defeated... Ada took you back to rest.',
      rescued: 'Ada patched you up. Get stronger and try again!', healed: '{n} healed your wounds!',
      tabGear: 'Gear', tabItems: 'Consumables', tabSell: 'Sell', gearNow: 'Now: {e}', gearNone: "You don't have it yet",
      gearNext: 'Next: {e}', gearMax: 'Max level!', max: 'Max', upgrade: 'Upgrade', have: 'You have {n}', sellPrice: '{n} 🪙 each',
      keepCrystal: 'Keep crystals to build bridges!', useInBag: 'Use consumables from the 🎒 Bag.', use: 'Use', used: 'activated!',
      noItems: "No consumables. Buy some at Bit's shop.", active: 'Active', buffFocus: 'double XP on the next challenge',
      buffClover: '{n} double gathers', buffCompass: 'compass for {n}s',

      buy: 'Buy', make: 'Craft', owned: 'You already own it', needMore: 'Not enough resources',
      boughtOk: 'Item acquired!', craftedOk: 'Item crafted!',
      stoneLocked: 'This stone is still asleep. Awaken the previous one first.', stoneDone: 'Stone already awakened. You can practice again, with no reward.',
      resting: 'Still recovering...', soon: 'This path is still under construction. Come back soon!', regionLocked: 'Awaken every Stone of Knowledge in this region to travel on.',
      bridgeTitle: 'Build the bridge', bridgeText: 'Gather the resources to cross the river.', build: 'Build', built: 'Bridge built! The way is open.',
      req: 'Requirements', reqLevel: 'Level',
      adaTip: 'Your next goal: stone {n} in this region. If you get stuck, use the hints in the challenge.',
      adaAll: 'You awakened every stone! Gather wood, stone and crystals and build the bridge to the east.',
      liaTip: 'Next goal: forest stone {n}. Remember: indentation matters!',
      liaAll: 'Every forest stone is awake. Loop Mountain will be waiting for you soon!',
      lesson: 'Lesson', task: 'Challenge', run: 'Run', hint: 'Hint', hintsLeft: 'No more hints', reread: 'Review lesson', start: 'Solve challenge',
      loadingPy: 'Loading Python (first time only, may take a moment)...', running: 'Running...',
      output: 'Output', noOutput: '(no output)', passed: 'Passed! Stone awakened.', failed: 'Not yet.', allTests: 'All tests passed.',
      errorLine: 'Error: {e}', gotExpected: 'Output: {got}\nExpected: {expect}', caseFail: '{call} gave {got}, expected {expect}', caseErr: '{call} failed: {e}',
      timeout: 'The code took too long (infinite loop?).', pyFail: 'Could not load Python. Check your connection and try again.',
      reward: 'Reward', levelUp: 'Reached level {n}!',
      continue_: '', resume: 'Continue', newGame: 'New game', question: 'Question', check: 'Check', correct: 'Correct!', tryAgain: 'Not this time. Try another option.', orderHint: 'Tap the steps below in the right order.', saved: 'Progress saved', exportTitle: 'Progress backup', exportBtn: 'Copy backup code', importBtn: 'Restore from a code', importOk: 'Progress restored!', importBad: 'Invalid code.', copied: 'Code copied!', pasteHere: 'Paste the code here', map: 'Map', logicPart: 'Logic', pyPart: 'Python', crystalMsg: 'The Root Crystal pulses. Stones awakened: {n}/{m}.', youAreHere: 'You', legStone: 'Stone', legDone: 'Done', language: 'Language', fullscreen: 'Fullscreen', install: 'Install app', installIos: 'On iPhone: tap Share, then "Add to Home Screen".', credits: 'Art: Kenney and Pixel-boy (CC0)', save: 'Save', reset: 'Erase progress', resetAsk: 'Erase all progress? This cannot be undone.', confirm: 'Confirm',
      controls: 'Joystick: move. Action button: interact.', placeholder: 'Write your Python code here'
    }
  };

  var lang = 'pt';
  try {
    var saved = localStorage.getItem('cpq.lang');
    lang = saved || ((navigator.language || 'pt').toLowerCase().indexOf('pt') === 0 ? 'pt' : 'en');
  } catch (e) {}

  var api = {
    STR: STR,
    get lang() { return lang; },
    set lang(v) { lang = v; try { localStorage.setItem('cpq.lang', v); } catch (e) {} },
    t: function (k, vars) {
      var s = (STR[lang] && STR[lang][k]) || STR.en[k] || k;
      if (vars) Object.keys(vars).forEach(function (n) { s = s.split('{' + n + '}').join(vars[n]); });
      return s;
    },
    pick: function (o) { return o ? (o[lang] || o.en) : ''; }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.I18n = api;
})(typeof window !== 'undefined' ? window : this);
