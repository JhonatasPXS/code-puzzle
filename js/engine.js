/* Motor do puzzle: executa um programa (árvore de blocos) numa grade.
   Blocos: {type:'move'|'left'|'right'} | {type:'repeat',count,children} | {type:'if',then,else} */
(function (root) {
  var DX = { N: 0, E: 1, S: 0, W: -1 };
  var DY = { N: -1, E: 0, S: 1, W: 0 };
  var RIGHT = { N: 'E', E: 'S', S: 'W', W: 'N' };
  var LEFT = { N: 'W', W: 'S', S: 'E', E: 'N' };
  var MAX_STEPS = 500;

  function countBlocks(list) {
    var n = 0;
    list.forEach(function (b) {
      n += 1;
      if (b.children) n += countBlocks(b.children);
      if (b.then) n += countBlocks(b.then);
      if (b.else) n += countBlocks(b.else);
    });
    return n;
  }

  function run(level, program) {
    var rows = level.grid, h = rows.length, w = rows[0].length;
    var st = { x: 0, y: 0, d: level.dir || 'E' };
    var coins = {}, total = 0, got = 0;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var ch = rows[y][x];
        if (ch === 'S') { st.x = x; st.y = y; }
        if (ch === '*') { coins[x + ',' + y] = true; total++; }
      }
    }
    var states = [snap()];
    var outcome = null, steps = 0;

    function snap(crash) { return { x: st.x, y: st.y, d: st.d, coins: got, crash: !!crash }; }
    function blocked(x, y) { return x < 0 || y < 0 || x >= w || y >= h || rows[y][x] === '#'; }

    function exec(list) {
      for (var i = 0; i < list.length; i++) {
        if (outcome) return;
        if (++steps > MAX_STEPS) { outcome = 'loop'; return; }
        var b = list[i];
        var nx = st.x + DX[st.d], ny = st.y + DY[st.d];
        if (b.type === 'move') {
          if (blocked(nx, ny)) { outcome = 'crash'; states.push(snap(true)); return; }
          st.x = nx; st.y = ny;
          var k = nx + ',' + ny;
          if (coins[k]) { delete coins[k]; got++; }
          states.push(snap());
          if (rows[ny][nx] === 'G' && got === total) outcome = 'win';
        } else if (b.type === 'left') { st.d = LEFT[st.d]; states.push(snap());
        } else if (b.type === 'right') { st.d = RIGHT[st.d]; states.push(snap());
        } else if (b.type === 'repeat') {
          for (var r = 0; r < b.count && !outcome; r++) exec(b.children);
        } else if (b.type === 'if') {
          exec(blocked(nx, ny) ? b.then : b.else);
        }
      }
    }

    exec(program);
    if (!outcome) outcome = 'incomplete';
    return { states: states, outcome: outcome, blocks: countBlocks(program) };
  }

  var api = { run: run, countBlocks: countBlocks };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof window !== 'undefined' ? window : this);
