/* Retratos em SVG (vetoriais, sem pixel) para os diálogos. Estilo anime suave, personagens originais. */
(function (root) {
  var INK = '#2a1a33';

  function eye(p, mood) {
    /* Olho esquerdo (x≈122). O direito é espelhado. */
    var cx = 121, cy = 180, cold = mood === 'cold', worry = mood === 'worry';
    var top = cold ? 14 : 20;
    var clip = 'ec' + p.id;
    return '<defs><clipPath id="' + clip + '"><path d="M' + (cx - 19) + ' ' + (cy + 1) + ' C' + (cx - 15) + ' ' + (cy - top) + ' ' + (cx + 12) + ' ' + (cy - top - 2) + ' ' + (cx + 19) + ' ' + (cy - 3) + ' C' + (cx + 15) + ' ' + (cy + 15) + ' ' + (cx - 12) + ' ' + (cy + 17) + ' ' + (cx - 19) + ' ' + (cy + 1) + ' Z"/></clipPath>' +
      '<radialGradient id="ir' + p.id + '" cx="50%" cy="68%" r="70%"><stop offset="0" stop-color="' + p.eyeLight + '"/><stop offset=".55" stop-color="' + p.eye + '"/><stop offset="1" stop-color="' + p.eyeDark + '"/></radialGradient></defs>' +
      '<path d="M' + (cx - 19) + ' ' + (cy + 1) + ' C' + (cx - 15) + ' ' + (cy - top) + ' ' + (cx + 12) + ' ' + (cy - top - 2) + ' ' + (cx + 19) + ' ' + (cy - 3) + ' C' + (cx + 15) + ' ' + (cy + 15) + ' ' + (cx - 12) + ' ' + (cy + 17) + ' ' + (cx - 19) + ' ' + (cy + 1) + ' Z" fill="#fffaf5"/>' +
      '<g clip-path="url(#' + clip + ')">' +
      '<ellipse cx="' + (cx + 1) + '" cy="' + (cy + 1) + '" rx="14" ry="' + (cold ? 15 : 18) + '" fill="url(#ir' + p.id + ')"/>' +
      '<ellipse cx="' + (cx + 1) + '" cy="' + (cy + 2) + '" rx="6.2" ry="' + (cold ? 8 : 10) + '" fill="#241632"/>' +
      '<ellipse cx="' + (cx + 1) + '" cy="' + (cy - 12) + '" rx="15" ry="6" fill="#000" opacity=".22"/>' +
      '<circle cx="' + (cx - 5) + '" cy="' + (cy - 6) + '" r="4.6" fill="#fff"/><circle cx="' + (cx + 7) + '" cy="' + (cy + 8) + '" r="2.4" fill="#fff" opacity=".9"/>' +
      '<path d="M' + (cx - 12) + ' ' + (cy + 10) + ' Q' + (cx + 1) + ' ' + (cy + 16) + ' ' + (cx + 13) + ' ' + (cy + 9) + '" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/>' +
      '</g>' +
      '<path d="M' + (cx - 21) + ' ' + (cy + 2) + ' C' + (cx - 16) + ' ' + (cy - top - 1) + ' ' + (cx + 12) + ' ' + (cy - top - 3) + ' ' + (cx + 21) + ' ' + (cy - 5) + '" stroke="' + INK + '" stroke-width="4.2" stroke-linecap="round" fill="none"/>' +
      '<path d="M' + (cx - 20) + ' ' + (cy + 1) + ' l-5 -4 M' + (cx - 19) + ' ' + (cy - 5) + ' l-6 -4" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M' + (cx - 14) + ' ' + (cy + 14) + ' Q' + (cx) + ' ' + (cy + 19) + ' ' + (cx + 14) + ' ' + (cy + 12) + '" stroke="' + p.lash + '" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M' + (cx - 20) + ' ' + (cy - 30 + (worry ? 6 : 0)) + ' Q' + (cx - 2) + ' ' + (cy - (worry ? 30 : 38)) + ' ' + (cx + 18) + ' ' + (cy - (worry ? 40 : 33)) + '" stroke="' + p.brow + '" stroke-width="3.6" stroke-linecap="round" fill="none"/>';
  }

  function face(p, mood) {
    var mouth;
    if (mood === 'smile') mouth = '<path d="M134 233 Q150 247 166 233 Q150 239 134 233Z" fill="#c75a63" stroke="#8f3b49" stroke-width="1.6" stroke-linejoin="round"/><path d="M140 236 Q150 241 160 236" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>';
    else if (mood === 'worry') mouth = '<path d="M139 238 Q145 232 150 237 Q155 242 161 235" stroke="#8f3b49" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    else if (mood === 'cold') mouth = '<path d="M140 236 L160 236" stroke="#8f3b49" stroke-width="2.6" stroke-linecap="round"/>';
    else mouth = '<path d="M139 234 Q150 242 161 234" stroke="#a54a58" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    return '<defs><linearGradient id="sk' + p.id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.skinLight + '"/><stop offset="1" stop-color="' + p.skin + '"/></linearGradient></defs>' +
      '<path d="M130 246 L130 300 Q150 316 170 300 L170 246Z" fill="' + p.skinShade + '"/>' +
      '<path d="M130 246 L130 286 Q150 300 170 286 L170 246Z" fill="' + p.skin + '"/>' +
      '<path d="M130 262 Q150 280 170 262 L170 246 L130 246Z" fill="' + p.skinShade + '" opacity=".6"/>' +
      '<path d="M91 172 C91 120 117 90 150 90 C183 90 209 120 209 172 C209 207 191 240 169 257 C158 265 142 265 131 257 C109 240 91 207 91 172Z" fill="url(#sk' + p.id + ')" stroke="' + p.line + '" stroke-width="2"/>' +
      '<ellipse cx="108" cy="214" rx="12" ry="7" fill="#ff8f9a" opacity=".32"/><ellipse cx="192" cy="214" rx="12" ry="7" fill="#ff8f9a" opacity=".32"/>' +
      eye(p, mood) + '<g transform="translate(300,0) scale(-1,1)">' + eye({ id: p.id + 'r', eye: p.eye, eyeLight: p.eyeLight, eyeDark: p.eyeDark, lash: p.lash, brow: p.brow }, mood) + '</g>' +
      '<path d="M150 208 Q153 214 149 216" stroke="' + p.line + '" stroke-width="2" fill="none" stroke-linecap="round"/>' + mouth;
  }

  function glow(c1, c2) {
    return '<defs><radialGradient id="gl' + c1.slice(1) + '" cx="50%" cy="46%" r="55%"><stop offset="0" stop-color="' + c1 + '" stop-opacity=".55"/><stop offset="1" stop-color="' + c1 + '" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="150" cy="210" rx="150" ry="190" fill="url(#gl' + c1.slice(1) + ')"/>' +
      '<g fill="' + c2 + '" opacity=".8"><circle cx="40" cy="120" r="3"/><circle cx="262" cy="90" r="2.4"/><circle cx="252" cy="200" r="3.4"/><circle cx="30" cy="250" r="2"/><path d="M270 150 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/></g>';
  }

  /* ---------- Ada: maga mentora ---------- */
  function ada(mood) {
    var p = { id: 'a', skin: '#ffd9c2', skinLight: '#ffe9db', skinShade: '#e9b49b', line: '#9a6a5f', eye: '#f0a23a', eyeLight: '#ffe08a', eyeDark: '#b96a1b', lash: '#4b3a8c', brow: '#4b3a8c' };
    return glow('#8b6cff', '#ffe58a') +
      /* cabelo de trás */
      '<defs><linearGradient id="adh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a68cf0"/><stop offset="1" stop-color="#5a42b0"/></linearGradient></defs>' +
      '<path d="M82 150 C60 220 66 330 96 380 L130 330 L170 330 L204 380 C236 330 242 220 218 150 C214 100 90 100 82 150Z" fill="url(#adh)" stroke="#3b2a7a" stroke-width="2.5"/>' +
      /* roupa */
      '<path d="M30 420 C38 350 86 308 130 296 L150 330 L170 296 C214 308 262 350 270 420Z" fill="#33307a" stroke="#1d1b4d" stroke-width="2.5"/>' +
      '<path d="M130 296 L150 334 L170 296 L186 302 L150 352 L114 302Z" fill="#fff6e8" stroke="#c9b48a" stroke-width="1.6"/>' +
      '<path d="M96 318 C120 350 180 350 204 318" stroke="#f3c14a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M150 335 l6 13 -6 9 -6 -9z" fill="#f3c14a" stroke="#a97a1b" stroke-width="1.5"/>' +
      '<circle cx="150" cy="362" r="7" fill="#ffe58a" stroke="#a97a1b" stroke-width="1.6"/>' +
      face(p, mood) +
      /* franja */
      '<path d="M88 168 C84 110 120 82 150 84 C182 82 216 110 212 168 C206 140 196 124 178 116 C176 140 160 156 150 126 C140 156 124 140 122 116 C104 124 94 140 88 168Z" fill="url(#adh)" stroke="#3b2a7a" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M96 214 C84 250 88 292 100 330 C106 290 104 250 112 212Z" fill="url(#adh)" stroke="#3b2a7a" stroke-width="2"/>' +
      '<path d="M204 214 C216 250 212 292 200 330 C194 290 196 250 188 212Z" fill="url(#adh)" stroke="#3b2a7a" stroke-width="2"/>' +
      '<path d="M120 112 C132 124 140 132 150 128 M160 108 C170 118 184 126 196 128" stroke="#d9ccff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>' +
      /* chapéu */
      '<defs><linearGradient id="adc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a45b5"/><stop offset="1" stop-color="#241f66"/></linearGradient></defs>' +
      '<path d="M74 112 C110 134 190 134 226 112 C232 124 222 142 150 148 C78 142 68 124 74 112Z" fill="#2c2878" stroke="#14123f" stroke-width="2.5"/>' +
      '<path d="M96 120 C98 70 130 40 176 22 C168 42 190 64 204 120 C170 132 128 132 96 120Z" fill="url(#adc)" stroke="#14123f" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M96 116 C130 130 172 130 204 116 L206 126 C172 140 128 140 94 126Z" fill="#f3c14a" stroke="#a97a1b" stroke-width="1.5"/>' +
      '<path d="M150 74 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1z" fill="#ffe58a" stroke="#a97a1b" stroke-width="1.5"/>';
  }

  /* ---------- Lia: guardiã da floresta ---------- */
  function lia(mood) {
    var p = { id: 'l', skin: '#f7d2b4', skinLight: '#ffe6d0', skinShade: '#deae8f', line: '#97654f', eye: '#2fc4a5', eyeLight: '#b7ffe9', eyeDark: '#137a63', lash: '#1f6a42', brow: '#2b7a4b' };
    return glow('#4fd18b', '#fff3a0') +
      '<defs><linearGradient id="lih" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8be8a2"/><stop offset="1" stop-color="#2e9a5d"/></linearGradient></defs>' +
      /* rabo de cavalo atrás */
      '<path d="M200 120 C270 120 292 210 262 300 C254 340 232 372 214 392 C230 330 218 290 206 250 C222 210 216 160 190 140Z" fill="url(#lih)" stroke="#1f6a42" stroke-width="2.5"/>' +
      '<path d="M84 160 C70 230 80 290 100 330 L140 270 L160 270 L200 330 C220 290 230 230 216 160Z" fill="url(#lih)" stroke="#1f6a42" stroke-width="2.5"/>' +
      /* roupa */
      '<path d="M28 420 C36 352 84 310 130 298 L150 326 L170 298 C216 310 264 352 272 420Z" fill="#6b4a2f" stroke="#3a2616" stroke-width="2.5"/>' +
      '<path d="M130 298 L150 326 L170 298 L206 312 C226 340 236 380 240 420 L60 420 C64 380 74 340 94 312Z" fill="#3e8f58" stroke="#1f5a34" stroke-width="2.5"/>' +
      '<path d="M120 300 L150 340 L180 300" stroke="#e8d3a6" stroke-width="5" fill="none" stroke-linejoin="round"/>' +
      '<path d="M96 316 L200 420" stroke="#c99a52" stroke-width="7" stroke-linecap="round" opacity=".9"/>' +
      /* orelhas pontudas */
      '<path d="M92 176 L56 156 L86 206Z" fill="' + p.skin + '" stroke="' + p.line + '" stroke-width="2" stroke-linejoin="round"/><path d="M208 176 L244 156 L214 206Z" fill="' + p.skin + '" stroke="' + p.line + '" stroke-width="2" stroke-linejoin="round"/>' +
      face(p, mood) +
      '<path d="M86 176 C80 110 118 78 150 80 C184 78 220 110 214 176 C208 146 196 126 180 118 C178 142 166 160 154 128 C140 168 126 146 124 118 C106 126 94 146 86 176Z" fill="url(#lih)" stroke="#1f6a42" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M96 206 C88 240 94 270 108 296 C108 260 112 236 118 208Z" fill="url(#lih)" stroke="#1f6a42" stroke-width="2"/>' +
      '<path d="M118 108 C130 120 138 128 148 124 M164 108 C174 116 188 124 200 126" stroke="#d7ffe0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>' +
      /* presilha de folha */
      '<path d="M196 112 C216 96 236 100 240 116 C224 130 204 126 196 112Z" fill="#ffd45e" stroke="#a97a1b" stroke-width="2"/><path d="M200 114 L234 112" stroke="#a97a1b" stroke-width="1.6"/>' +
      '<path d="M214 148 L224 178 M236 100 C246 92 252 96 254 102" stroke="#e6f9d6" stroke-width="0" fill="none"/>';
  }

  /* ---------- Hero: aprendiz ---------- */
  function hero(mood) {
    var p = { id: 'h', skin: '#f5c9a3', skinLight: '#ffdcc0', skinShade: '#d9a37e', line: '#8f5c45', eye: '#4aa6e8', eyeLight: '#c8ecff', eyeDark: '#1d5b9a', lash: '#5a3920', brow: '#5a3920' };
    return glow('#5ab8ff', '#fff') +
      '<defs><linearGradient id="hrh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8754a"/><stop offset="1" stop-color="#5e3a22"/></linearGradient></defs>' +
      '<path d="M30 420 C38 350 86 310 130 298 L150 330 L170 298 C214 310 262 350 270 420Z" fill="#2f6ec2" stroke="#173b72" stroke-width="2.5"/>' +
      '<path d="M104 304 C126 346 174 346 196 304 L206 322 C176 366 124 366 94 322Z" fill="#fff6e8" stroke="#c9b48a" stroke-width="1.8"/>' +
      '<path d="M150 336 L150 420" stroke="#173b72" stroke-width="3"/>' +
      '<path d="M84 166 C70 210 78 236 90 246 L104 200Z M216 166 C230 210 222 236 210 246 L196 200Z" fill="url(#hrh)" stroke="#3b2414" stroke-width="2"/>' +
      face(p, mood) +
      '<path d="M86 176 C76 106 116 74 150 76 C186 74 226 106 214 176 C208 150 198 132 184 126 C176 146 168 154 158 134 C150 152 136 156 128 130 C116 134 100 148 86 176Z" fill="url(#hrh)" stroke="#3b2414" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M112 108 C124 100 138 98 150 104 M164 96 C178 98 192 106 200 118" stroke="#e1b37f" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".8"/>' +
      /* óculos de aviador na testa */
      '<path d="M84 126 C120 110 180 110 216 126" stroke="#8a5a2a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M84 126 C120 110 180 110 216 126" stroke="#d9a24b" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="124" cy="116" r="17" fill="#8ee6ff" fill-opacity=".75" stroke="#7a4d1f" stroke-width="4"/><circle cx="176" cy="116" r="17" fill="#8ee6ff" fill-opacity=".75" stroke="#7a4d1f" stroke-width="4"/>' +
      '<path d="M114 110 q6 -6 14 -4 M166 110 q6 -6 14 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>';
  }

  /* ---------- Bit: robô mercador ---------- */
  function bit(mood) {
    var eyes = mood === 'smile' || !mood
      ? '<path d="M112 186 Q124 168 136 186" stroke="#7ff3ff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M164 186 Q176 168 188 186" stroke="#7ff3ff" stroke-width="7" fill="none" stroke-linecap="round"/>'
      : '<circle cx="124" cy="182" r="11" fill="#7ff3ff"/><circle cx="176" cy="182" r="11" fill="#7ff3ff"/><circle cx="120" cy="178" r="3.5" fill="#fff"/><circle cx="172" cy="178" r="3.5" fill="#fff"/>';
    return glow('#ffc94d', '#7ff3ff') +
      '<defs><linearGradient id="bt1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d4e6"/></linearGradient><radialGradient id="bt2" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#2d4a7a"/><stop offset="1" stop-color="#0d1730"/></radialGradient></defs>' +
      '<path d="M40 420 C46 350 90 318 150 318 C210 318 254 350 260 420Z" fill="url(#bt1)" stroke="#6b7a99" stroke-width="3"/>' +
      '<circle cx="150" cy="366" r="26" fill="#ffd45e" stroke="#a97a1b" stroke-width="3"/><text x="150" y="376" font-size="30" font-weight="bold" text-anchor="middle" fill="#a97a1b" font-family="monospace">B</text>' +
      '<rect x="128" y="290" width="44" height="34" rx="8" fill="#9aa8c4" stroke="#6b7a99" stroke-width="3"/>' +
      '<circle cx="76" cy="190" r="26" fill="#ffd45e" stroke="#a97a1b" stroke-width="3"/><circle cx="224" cy="190" r="26" fill="#ffd45e" stroke="#a97a1b" stroke-width="3"/>' +
      '<rect x="84" y="96" width="132" height="190" rx="46" fill="url(#bt1)" stroke="#6b7a99" stroke-width="3.5"/>' +
      '<rect x="98" y="136" width="104" height="104" rx="30" fill="url(#bt2)" stroke="#6b7a99" stroke-width="3"/>' +
      eyes +
      (mood === 'worry' ? '<path d="M130 224 Q150 214 170 224" stroke="#7ff3ff" stroke-width="5" fill="none" stroke-linecap="round"/>' : '<path d="M130 216 Q150 232 170 216" stroke="#7ff3ff" stroke-width="5" fill="none" stroke-linecap="round"/>') +
      '<ellipse cx="116" cy="150" rx="16" ry="6" fill="#fff" opacity=".25" transform="rotate(-20 116 150)"/>' +
      '<path d="M150 96 L150 60" stroke="#6b7a99" stroke-width="5" stroke-linecap="round"/><circle cx="150" cy="52" r="12" fill="#ff6b8a" stroke="#a02347" stroke-width="3"/><circle cx="146" cy="48" r="4" fill="#fff" opacity=".8"/>' +
      '<circle cx="104" cy="254" r="9" fill="#ffb4c0" opacity=".55"/><circle cx="196" cy="254" r="9" fill="#ffb4c0" opacity=".55"/>';
  }

  /* ---------- Null: o Vazio ---------- */
  function nul(mood) {
    return glow('#c04bff', '#ff5ad1') +
      '<defs><linearGradient id="nlh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1f66"/><stop offset="1" stop-color="#0b0618"/></linearGradient><radialGradient id="nlf" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#1a0d33"/><stop offset="1" stop-color="#05020c"/></radialGradient></defs>' +
      '<path d="M20 420 C28 340 80 296 150 288 C220 296 272 340 280 420Z" fill="url(#nlh)" stroke="#8b3fd6" stroke-width="2.5"/>' +
      '<path d="M62 70 C100 8 200 8 238 70 C262 120 262 200 236 258 C214 300 186 300 150 306 C114 300 86 300 64 258 C38 200 38 120 62 70Z" fill="url(#nlh)" stroke="#8b3fd6" stroke-width="3"/>' +
      '<path d="M96 120 C108 84 192 84 204 120 C212 170 200 226 176 250 C162 262 138 262 124 250 C100 226 88 170 96 120Z" fill="url(#nlf)"/>' +
      '<path d="M104 176 L142 190 L104 196Z" fill="#ff5ad1"/><path d="M196 176 L158 190 L196 196Z" fill="#ff5ad1"/>' +
      (mood === 'cold' ? '<path d="M132 232 Q150 224 168 232" stroke="#ff5ad1" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>' : '') +
      '<g opacity=".9"><rect x="56" y="300" width="14" height="10" fill="#6ff2ff"/><rect x="74" y="312" width="9" height="9" fill="#ff5ad1"/><rect x="226" y="296" width="12" height="9" fill="#ff5ad1"/><rect x="244" y="316" width="16" height="9" fill="#6ff2ff"/><rect x="150" y="336" width="10" height="10" fill="#6ff2ff"/><rect x="40" y="160" width="8" height="8" fill="#ff5ad1"/><rect x="254" y="140" width="9" height="9" fill="#6ff2ff"/></g>';
  }

  function narr() {
    return '<defs><radialGradient id="gnr" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe58a" stop-opacity=".5"/><stop offset="1" stop-color="#ffe58a" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="150" cy="210" rx="140" ry="170" fill="url(#gnr)"/>' +
      '<path d="M150 70 L186 150 L270 160 L206 216 L226 300 L150 256 L74 300 L94 216 L30 160 L114 150Z" fill="#ffe58a" stroke="#a97a1b" stroke-width="3" stroke-linejoin="round" opacity=".92"/>' +
      '<circle cx="150" cy="190" r="26" fill="#fff6c9" opacity=".9"/>';
  }

  /* Retratos ilustrados (pintados); o narrador continua vetorial. */
  var ART = { ada: 'ada', lia: 'lia', hero: 'hero', bit: 'bit', nul: 'nul' };
  ['ada', 'lia', 'hero', 'bit', 'nul'].forEach(function (k) { var i = new Image(); i.src = 'assets/portraits/' + k + '.webp'; });
  var MAP = { ada: ada, lia: lia, hero: hero, bit: bit, nul: nul, narr: narr };
  root.Portraits = {
    svg: function (who, mood) {
      if (ART[who]) return '<img src="assets/portraits/' + ART[who] + '.webp" alt="" draggable="false">';
      var f = MAP[who]; if (!f) return '';
      return '<svg viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' + f(mood || '') + '</svg>';
    }
  };
})(window);
