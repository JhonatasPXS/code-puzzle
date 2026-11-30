# Code Puzzle

Jogo de puzzle para aprender programação, do iniciante ao avançado. Bilíngue: português (Brasil) e inglês.

A game of puzzles that teaches programming from beginner to advanced. Bilingual: Brazilian Portuguese and English.

## Trilhas / Tracks

1. **Lógica de programação / Programming logic** (pronta, 7 fases): sequência, laços, condições, padrões.
2. **Python** (planejada / planned): código real no navegador, via Pyodide.

## Rodar / Run

Abra `index.html` no navegador ou publique com GitHub Pages. Sem build, sem dependências.

## Testes / Tests

```
node tests/levels.test.js
```

Valida que cada fase tem uma solução de referência dentro do limite de blocos.

## Estrutura / Structure

- `js/engine.js`: executa o programa na grade
- `js/levels.js`: fases e aulas (pt/en)
- `js/i18n.js`: textos da interface
- `js/app.js`: interface e editor de blocos
