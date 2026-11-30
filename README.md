# Code Quest

Um RPG 2D no navegador para aprender programação (Python) do básico ao avançado. Você explora o mundo, conversa com NPCs, desperta Pedras do Saber resolvendo desafios de código, coleta materiais, fabrica equipamentos, compra itens e abre novas regiões. Bilíngue: português (Brasil) e inglês.

A 2D browser RPG that teaches programming (Python) from beginner to advanced. Explore, talk to NPCs, awaken Stones of Knowledge by solving code challenges, gather materials, craft gear, shop and unlock new regions. Bilingual: Brazilian Portuguese and English.

## Como funciona / How it works

- Cada **Pedra do Saber** ensina um conceito (aula) e depois propõe um desafio de Python com testes.
- Resolver dá **XP, moedas e Cristais de Código**. Subir de nível muda o título do personagem.
- **Árvores e rochas** dão madeira e pedra. A **Oficina** fabrica Botas e Picareta; a **Loja** vende Chapéu e Capa (bônus de XP e moedas).
- A **ponte** da Vila Byte exige nível, materiais e cristais, e abre a Floresta Lógica.
- O código roda com [Pyodide](https://pyodide.org) (Python real) dentro de um Web Worker, com limite de tempo contra laços infinitos.

## Regiões / Regions

| Região | Tema | Desafios |
|---|---|---|
| Vila Byte | print, variáveis, contas, texto, funções | 5 |
| Floresta Lógica | comparações, if/else, elif, and/or/not | 4 |
| Montanha dos Laços | for, while, listas (planejada) | em breve |

## Rodar / Run

Precisa de um servidor local (o Worker não carrega via `file://`):

```
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Funciona no celular. Na primeira vez que abrir um desafio, o Python é baixado de um CDN (alguns MB) e fica em cache.

Publicado com GitHub Pages: o repositório precisa ser público no plano gratuito.

## Testes / Tests

```
node tests/content.test.js
```

Roda as soluções de referência de cada desafio em Python de verdade, confirma que respostas erradas e o código inicial não passam, confere textos pt/en, alcance de todos os objetos nos mapas, economia (XP, recompensas, ponte) e salvamento.

## Estrutura / Structure

- `js/content.js`: regiões, aulas, desafios, itens (pt/en)
- `js/state.js`: XP, nível, inventário, bônus, portões, salvamento
- `js/check.js`: avalia a execução de um desafio
- `js/maps.js`: gera o mapa de cada região
- `js/world.js`: mundo Phaser (texturas por código, personagem, NPCs, coleta, interações)
- `js/ui.js`: painéis (diálogo, editor, mochila, loja, oficina, ponte, menu)
- `js/pyrunner.js`, `js/pyworker.js`: Python em Worker
- `vendor/phaser.min.js`: Phaser 3 (MIT), copiado localmente

## Adicionar conteúdo / Add content

Novo desafio: acrescente em `CH` (content.js) com `lesson`, `task`, `starter`, `check` e `hints`, inclua o id em `order` de uma região e um objeto `stone` no mapa. Depois adicione a solução de referência em `tests/content.test.js` e rode os testes.

## Celular / PWA
Funciona em tela cheia (botão ⛶ ou "Instalar app"), joystick flutuante, vibração, tela sempre ligada, teclado virtual e modo offline (service worker). No iPhone: Compartilhar → Adicionar à Tela de Início.

## Créditos
Arte: [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) por Pixel-boy (CC0). Retratos de diálogo, água, ponte e runas desenhados em código.




## 3D
Motor 3D com [Three.js](https://threejs.org). Modelos 3D: KayKit Adventurers, Skeletons e Medieval Hexagon de Kay Lousberg (CC0), otimizados com glTF-Transform + meshopt.
