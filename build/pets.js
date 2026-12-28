/* 小狐拼读 V1.0 · 宠物造型（每种宠物有独立耳朵/角/尾巴，并随「进阶」增加装饰） */
'use strict';
var PALS = {
  fox: { c1: '#ffb44e', c2: '#ed6b33', ear: '#a3492d', belly: '#fff5dc', tip: '#fff1d0', dkg: '#e5682d', paw: '#734432', paw2: '#fa913c', col: '#147969', col2: '#158576', coin: '#ffda67' },
  rabbit: { c1: '#ffffff', c2: '#e8e0d7', ear: '#f4a9bb', belly: '#ffffff', tip: '#ffffff', dkg: '#cfc5bb', paw: '#a2968c', paw2: '#f6dbe1', col: '#e58aa5', col2: '#f3a8bd', coin: '#ffd1dc' },
  cat: { c1: '#dcd6ce', c2: '#9a9087', ear: '#f2a8a0', belly: '#fff8ec', tip: '#f3ead9', dkg: '#7d746b', paw: '#6f665e', paw2: '#dcd2c7', col: '#5b9bd5', col2: '#7db3e3', coin: '#ffe07a' },
  dragon: { c1: '#9fe0b4', c2: '#3fa06e', ear: '#2f7f58', belly: '#f4ffd9', tip: '#e9ffd0', dkg: '#2f8a5c', paw: '#256b49', paw2: '#7fd39b', col: '#d36926', col2: '#e8863f', coin: '#ffda67' },
  unicorn: { c1: '#ffffff', c2: '#e9d7f7', ear: '#f5c6ea', belly: '#ffffff', tip: '#fff0fb', dkg: '#cbb0e2', paw: '#a98fc4', paw2: '#f3cdea', col: '#ff9ecb', col2: '#ffc2de', coin: '#ffe07a' },
  ninefox: { c1: '#fffbfd', c2: '#f1d3e6', ear: '#f7a8c8', belly: '#ffffff', tip: '#ffd166', dkg: '#d5b0d0', paw: '#b489c4', paw2: '#f4d6ec', col: '#d6402f', col2: '#ee6a4a', line: '#ffd76b', coin: '#ffd76b' },
  deer: { c1: '#fffdf6', c2: '#f0e2c4', ear: '#f6c3bd', belly: '#ffffff', tip: '#ffffff', dkg: '#e0c9a2', paw: '#8a6a45', paw2: '#f3e4c9', col: '#d9a441', col2: '#f0c469', line: '#ffd76b', coin: '#ffe08a' },
  qilin: { c1: '#a6ead0', c2: '#2ea081', ear: '#3f9c7c', belly: '#fffbe8', tip: '#fff3c4', dkg: '#1f7c62', paw: '#1c6650', paw2: '#7fd6b8', col: '#d94f36', col2: '#f0704f', line: '#ffd76b', coin: '#ffe07a' }
};
var PC = 0;
function coat(g) { return 'url(#coat' + g + ')'; }

function foxTail(p, g) {
  return '<g><path fill="' + p.dkg + '" d="M202 302C282 259 242 195 365 166Q360 184 383 198C408 292 337 354 202 302"/><path fill="' + coat(g) + '" d="M232 304C301 281 236 188 363 155Q355 169 374 189C395 243 344 315 232 304"/><path fill="' + p.tip + '" d="M306 180Q327 160 364 154Q359 171 375 189Q388 212 372 249L349 229L341 240L329 212L311 220Z"/></g>';
}
function nineTail(p, g) {
  return '<g><path fill="' + p.dkg + '" d="M202 302C282 259 242 195 365 166Q360 184 383 198C408 292 337 354 202 302"/>' +
    '<path fill="' + coat(g) + '" stroke="#e8c4e2" stroke-width="3.5" d="M232 304C301 281 236 188 363 155Q355 169 374 189C395 243 344 315 232 304"/>' +
    '<path fill="' + p.tip + '" d="M348 176Q360 158 368 162Q364 176 378 192Q386 208 378 226Q364 204 354 190Z"/>' +
    '<circle cx="357" cy="196" r="6" fill="#fff6cf" opacity=".95"/><circle cx="342" cy="216" r="4" fill="#fff6cf" opacity=".85"/></g>';
}
function foxBase(p, o) {
  var g = coat(o.gid), s = '';
  if (!o.noTail) s += (o.tailFn || foxTail)(p, o.gid);
  s += '<path d="M116 264Q87 307 128 323H273Q311 299 268 266L245 208H148Z" fill="' + p.dkg + '"/><path fill="' + g + '" d="M136 204Q88 316 188 321H213Q309 305 254 202Z"/><ellipse cx="197" cy="274" rx="57" ry="44" fill="' + p.belly + '"/>' +
    '<g fill="' + p.paw + '"><rect x="117" y="294" width="57" height="33" rx="17"/><rect x="223" y="294" width="57" height="33" rx="17"/></g><path d="M150 241Q153 297 171 299T190 245M211 247Q209 301 227 299T249 240" fill="' + p.paw2 + '"/>' +
    '<path d="M125 206Q186 237 270 202L261 239Q191 275 134 237Z" fill="' + p.col + '"/><path d="M239 232Q279 235 298 273L272 271L265 285Q242 273 239 232" fill="' + p.col2 + '"/><path d="M128 213Q197 250 266 211" stroke="' + (p.line || '#4ec59b') + '" stroke-width="12" fill="none"/><circle cx="207" cy="245" r="15" fill="#e19731"/><circle cx="207" cy="242" r="13" fill="' + p.coin + '"/><path d="M202 243l4 4 7-10" fill="none" stroke="#a06325" stroke-width="3"/>';
  if (!o.noEars) s += '<path d="M69 136Q36 67 67 14Q88 6 147 81L241 79Q293 9 321 14Q353 71 323 144Q325 163 350 178Q327 228 199 234Q74 227 44 177Q76 154 69 136" fill="' + g + '"/><g fill="' + p.ear + '"><path d="M89 126Q58 77 74 36Q98 42 133 95"/><path d="M256 94Q289 45 313 34Q330 80 301 127"/></g>';
  s += '<path d="M61 164Q65 62 177 65L170 50L201 61L198 43Q220 46 232 67Q320 79 331 163L344 181Q323 223 200 236Q77 226 47 181Z" fill="' + g + '"/><path d="M47 178Q78 134 142 162Q169 171 197 198Q237 152 284 152Q320 152 344 178Q306 235 197 235Q89 232 47 178" fill="' + p.belly + '"/>' +
    '<g id="eyes" fill="#383032"><ellipse cx="136" cy="146" rx="12" ry="16"/><ellipse cx="257" cy="146" rx="12" ry="16"/><g fill="white"><circle cx="132" cy="140" r="4"/><circle cx="253" cy="140" r="4"/></g></g><g fill="#ffad8c"><ellipse cx="110" cy="176" rx="17" ry="8"/><ellipse cx="281" cy="176" rx="17" ry="8"/></g>' +
    '<path fill="#412e2a" d="M182 173Q197 166 210 173Q215 178 197 187Q180 181 182 173"/><path d="M197 184V192M177 191Q181 204 197 192Q211 204 216 191" stroke="#59362c" stroke-width="4" stroke-linecap="round" fill="none"/>';
  return s;
}

/* ---------- 小装饰图标 ---------- */
function icStar(cx, cy, s, fill) {
  return '<path d="M0-15Q4-4 15 0Q4 4 0 15Q-4 4-15 0Q-4-4 0-15Z" transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" fill="' + fill + '"/>';
}
function icFlower(cx, cy, s, col) {
  var h = '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')">';
  for (var i = 0; i < 5; i++) { var a = i * 72 * Math.PI / 180; h += '<circle cx="' + (Math.cos(a) * 7.5).toFixed(1) + '" cy="' + (Math.sin(a) * 7.5).toFixed(1) + '" r="6" fill="' + col + '"/>'; }
  return h + '<circle r="4.2" fill="#ffe07a"/></g>';
}
function icBell(cx, cy, s) {
  return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')"><path d="M-10 7Q-10-11 0-11Q10-11 10 7Z" fill="#ffd75e" stroke="#d9a93f" stroke-width="2.5"/><circle cy="10" r="3.6" fill="#d9a93f"/></g>';
}
function icFlame(cx, cy, s, col) {
  return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')"><path d="M0-15Q10-2 7 7Q4 15-2 14Q-10 12-9 2Q-8-4 0-15Z" fill="' + col + '"/></g>';
}
function halo() {
  return '<g><ellipse cx="197" cy="6" rx="66" ry="14" fill="none" stroke="#ffd75e" stroke-width="10"/><ellipse cx="197" cy="6" rx="66" ry="14" fill="none" stroke="#fff6c9" stroke-width="4"/></g>';
}

/* ---------- 后层：耳朵 / 多尾 / 角 / 尾巴 ---------- */
function petBack(kind, p, g, n) {
  var s = '', c = coat(g);
  if (kind === 'rabbit') {
    s += '<g><ellipse cx="146" cy="22" rx="30" ry="88" transform="rotate(-8 146 22)" fill="' + c + '" stroke="' + p.dkg + '" stroke-width="3"/><ellipse cx="146" cy="30" rx="14" ry="64" transform="rotate(-8 146 30)" fill="' + p.ear + '"/><ellipse cx="258" cy="22" rx="30" ry="88" transform="rotate(8 258 22)" fill="' + c + '" stroke="' + p.dkg + '" stroke-width="3"/><ellipse cx="258" cy="30" rx="14" ry="64" transform="rotate(8 258 30)" fill="' + p.ear + '"/></g>';
    s += '<g fill="#ffffff" stroke="' + p.dkg + '" stroke-width="3"><circle cx="318" cy="264" r="40"/><circle cx="304" cy="248" r="22"/><circle cx="334" cy="256" r="22"/><circle cx="320" cy="282" r="20"/></g>';
  } else if (kind === 'cat') {
    s += '<g stroke="' + p.dkg + '" stroke-width="3" stroke-linejoin="round"><path d="M52 152Q58 64 100 26Q120 76 146 104Z" fill="' + c + '"/><path d="M358 152Q352 64 310 26Q290 76 264 104Z" fill="' + c + '"/></g>' +
      '<g fill="' + p.ear + '"><path d="M74 130Q80 84 100 58Q112 86 128 104Z"/><path d="M336 130Q330 84 310 58Q298 86 282 104Z"/></g>';
  } else if (kind === 'dragon') {
    s += '<g fill="#f7e7a8" stroke="#c9a94e" stroke-width="3" stroke-linejoin="round"><path d="M104 84Q92 32 130 14Q126 48 146 68Z"/><path d="M290 84Q302 32 264 14Q268 48 248 68Z"/></g>';
  } else if (kind === 'unicorn') {
    s += '<g stroke="' + p.dkg + '" stroke-width="3" stroke-linejoin="round"><path d="M108 122Q96 70 122 42Q142 70 146 106Z" fill="' + c + '"/><path d="M302 122Q314 70 288 42Q268 70 264 106Z" fill="' + c + '"/></g>' +
      '<g fill="' + p.ear + '"><path d="M116 106Q110 74 124 58Q134 76 136 100Z"/><path d="M294 106Q300 74 286 58Q276 76 274 100Z"/></g>';
    s += '<g fill="none" stroke-linecap="round"><path d="M286 284Q374 260 388 192" stroke="#ff9ecb" stroke-width="20"/><path d="M290 296Q372 280 396 218" stroke="#c9a0ff" stroke-width="17"/><path d="M292 308Q364 298 392 244" stroke="#8fd3ff" stroke-width="14"/><path d="M290 318Q352 312 378 272" stroke="#ffe08a" stroke-width="11"/></g>' +
      '<g fill="none" stroke-linecap="round"><path d="M124 96Q54 104 30 176" stroke="#ff9ecb" stroke-width="16"/><path d="M142 66Q68 70 40 142" stroke="#c9a0ff" stroke-width="15"/><path d="M166 44Q92 44 60 112" stroke="#8fd3ff" stroke-width="14"/><path d="M194 30Q122 24 86 86" stroke="#ffe08a" stroke-width="13"/></g>';
  } else if (kind === 'ninefox') {
    /* 仙气光晕 + 白玉尾巴（金色尾尖）+ 小星星 */
    s += '<defs><radialGradient id="glow' + g + '"><stop stop-color="#fff0bf" stop-opacity=".92"/><stop offset=".55" stop-color="#ffe1ec" stop-opacity=".45"/><stop offset="1" stop-color="#ffe1ec" stop-opacity="0"/></radialGradient></defs>' +
      '<circle cx="212" cy="206" r="206" fill="url(#glow' + g + ')"/>';
    var ang = [2, 9, 16, 23, 30, 37, 44, 51, 58];
    var total = Math.min(n + 1, ang.length);
    for (var i = 0; i < total; i++) s += '<g transform="translate(236 300) rotate(' + ang[i] + ') scale(1.05) translate(-236 -300)">' + nineTail(p, g) + '</g>';
    var sp = [[62, 92], [342, 60], [36, 252], [374, 234], [122, 22], [286, 18], [52, 330], [358, 322], [200, 26]];
    for (var j = 0; j < n && j < sp.length; j++) s += icStar(sp[j][0], sp[j][1], 0.8, '#fff3c4') + icStar(sp[j][0] + 8, sp[j][1] + 12, 0.42, '#ffd1e8');
  } else if (kind === 'deer') {
    /* 敦煌飘带（后层） */
    s += '<g fill="none" stroke-linecap="round">' +
      '<path d="M124 186Q52 168 24 204Q10 226 28 236" stroke="#ff9ecb" stroke-width="14" opacity=".85"/>' +
      '<path d="M286 186Q358 168 386 204Q400 226 382 236" stroke="#8fd3ff" stroke-width="14" opacity=".85"/>' +
      '<path d="M118 204Q58 210 38 250Q30 268 46 274" stroke="#ffe08a" stroke-width="8" opacity=".9"/>' +
      '<path d="M292 204Q352 210 372 250Q380 268 364 274" stroke="#c9a0ff" stroke-width="8" opacity=".9"/></g>';
    /* 耳朵 */
    s += '<g stroke="' + p.dkg + '" stroke-width="3" stroke-linejoin="round"><path d="M100 116Q56 98 36 62Q82 54 118 94Z" fill="' + c + '"/><path d="M310 116Q354 98 374 62Q328 54 292 94Z" fill="' + c + '"/></g>' +
      '<g fill="' + p.ear + '"><path d="M102 108Q68 94 52 72Q82 68 110 96Z"/><path d="M308 108Q342 94 358 72Q328 68 300 96Z"/></g>';
    /* 金色鹿角 + 角上小花 */
    var dAnt = '<path d="M152 76Q142 34 118 8"/><path d="M134 40Q112 34 100 14"/><path d="M144 56Q162 32 168 6"/><path d="M248 76Q258 34 282 8"/><path d="M266 40Q288 34 300 14"/><path d="M256 56Q238 32 232 6"/>';
    s += '<g fill="none" stroke="#d9a13c" stroke-width="10" stroke-linecap="round">' + dAnt + '</g>' +
      '<g fill="none" stroke="#ffe6a0" stroke-width="3.5" stroke-linecap="round">' + dAnt + '</g>' +
      '<g><circle cx="118" cy="8" r="7" fill="#ff9ecb"/><circle cx="100" cy="14" r="6" fill="#ffe08a"/><circle cx="168" cy="6" r="7" fill="#8fd3ff"/><circle cx="282" cy="8" r="7" fill="#ff9ecb"/><circle cx="300" cy="14" r="6" fill="#ffe08a"/><circle cx="232" cy="6" r="7" fill="#c9a0ff"/></g>';
    /* 彩色小尾巴 */
    s += '<g><path d="M286 256Q332 236 350 272Q332 300 286 292Z" fill="#ffd1e8" stroke="' + p.dkg + '" stroke-width="3"/><path d="M294 262Q326 250 338 274Q324 290 294 284Z" fill="#ffe9a8"/><circle cx="322" cy="272" r="6" fill="#8fd3ff"/></g>';
  } else if (kind === 'qilin') {
    /* 金色龙角 + 耳朵 */
    var qHorn = '<path d="M150 74Q140 32 116 8"/><path d="M132 38Q110 32 98 12"/><path d="M246 74Q256 32 280 8"/><path d="M264 38Q286 32 298 12"/>';
    s += '<g fill="none" stroke="#d9a13c" stroke-width="11" stroke-linecap="round">' + qHorn + '</g>' +
      '<g fill="none" stroke="#ffe6a0" stroke-width="4" stroke-linecap="round">' + qHorn + '</g>' +
      '<g stroke="' + p.dkg + '" stroke-width="3" stroke-linejoin="round"><path d="M100 116Q58 96 40 60Q84 54 118 94Z" fill="' + c + '"/><path d="M310 116Q352 96 370 60Q326 54 292 94Z" fill="' + c + '"/></g>';
    /* 肩部火焰鬃毛 */
    s += '<g><path d="M96 200Q56 170 62 124Q86 146 100 140Q92 172 118 190Z" fill="#ff9d3c"/><path d="M298 200Q338 170 332 124Q308 146 294 140Q302 172 276 190Z" fill="#ff9d3c"/>' +
      '<path d="M102 190Q72 168 76 138Q92 154 102 150Q98 172 114 184Z" fill="#ffd76b"/><path d="M292 190Q322 168 318 138Q302 154 292 150Q296 172 280 184Z" fill="#ffd76b"/></g>';
    /* 火焰尾 */
    s += '<g><path d="M280 288Q356 264 370 196Q386 246 354 292Q386 270 394 222Q398 292 336 314Z" fill="#ff9d3c"/><path d="M296 292Q350 276 360 232Q372 270 344 296Q370 282 378 248Q380 296 330 314Z" fill="#ffd76b"/><path d="M312 300Q346 290 352 262Q362 288 342 304Z" fill="#fff3c4"/></g>';
  }
  if (n >= 9 && (kind === 'ninefox' || kind === 'deer' || kind === 'qilin')) s += halo();
  return s;
}

/* ---------- 前层：角 / 鬃毛 / 胡须 / 斑点 / 进阶装饰 ---------- */
var RING = [[46, 112], [366, 104], [28, 214], [384, 208], [86, 34], [314, 30], [200, 2], [58, 318], [354, 312]];
var SPOT_POS = [[197, 92], [152, 102], [242, 102], [86, 150], [310, 150], [76, 206], [320, 206], [128, 210], [268, 210]];
var SPOT_COL = ['#ff8a7a', '#ffb347', '#ffe066', '#7ed957', '#4fc3f7', '#7c9cff', '#b085f5', '#ff8fc7', '#ffd700'];
function petFront(kind, p, g, n) {
  var s = '';
  if (kind === 'cat') {
    s += '<path d="M70 176h-36M70 190h-36M72 204h-34M330 176h36M330 190h36M328 204h34" stroke="#6a837e" stroke-width="3.5" stroke-linecap="round" fill="none"/>';
    s += '<g stroke="' + p.c2 + '" stroke-width="7" stroke-linecap="round" fill="none"><path d="M180 82v22"/><path d="M197 74v26"/><path d="M214 82v22"/></g>';
  }
  if (kind === 'unicorn') {
    s += '<path d="M170 78Q197-12 224 78Q197 64 170 78Z" fill="#ffe08a" stroke="#d9b25f" stroke-width="3.5" stroke-linejoin="round"/><path d="M182 58Q197 50 212 58M185 42Q197 34 209 42M189 28Q197 22 205 28M192 16Q197 12 202 16" stroke="#d9b25f" stroke-width="3" fill="none" stroke-linecap="round"/>';
    s += '<g fill="none" stroke-linecap="round"><path d="M174 34Q130 30 104 64" stroke="#ff9ecb" stroke-width="11"/><path d="M206 30Q160 22 132 52" stroke="#ffe08a" stroke-width="10"/></g>';
  }
  if (kind === 'dragon') {
    s += '<g fill="' + p.c2 + '" opacity=".92"><path d="M74 214Q12 160 22 104Q58 132 86 130Q62 162 82 200Z"/><path d="M320 214Q382 160 372 104Q336 132 308 130Q332 162 312 200Z"/></g>';
  }
  if (kind === 'ninefox') {
    /* 眉心朱红花钿 + 金点，两颊金星 */
    s += '<path d="M197 68Q207 86 197 104Q187 86 197 68Z" fill="#e0473a"/><circle cx="197" cy="112" r="5.5" fill="#ffd76b"/>' +
      '<path d="M170 90Q182 98 190 90M204 90Q212 98 224 90" stroke="#e0473a" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      icStar(104, 122, 0.55, '#ffd76b') + icStar(290, 122, 0.55, '#ffd76b');
  }
  if (kind === 'deer') {
    for (var i = 0; i < n && i < SPOT_POS.length; i++) {
      var sx = SPOT_POS[i][0], sy = SPOT_POS[i][1];
      s += '<g transform="translate(' + sx + ' ' + sy + ')"><path d="M0-13Q10-6 8 4Q6 12 0 13Q-6 12-8 4Q-10-6 0-13Z" fill="' + SPOT_COL[i] + '" opacity=".92"/><circle cx="-2.5" cy="1" r="2.6" fill="#fff" opacity=".7"/></g>';
    }
    s += icStar(197, 62, 0.6, '#ffd76b');
  }
  if (kind === 'qilin') {
    /* 鳞片 + 火焰眉 + 脚踏祥云 */
    s += '<g fill="none" stroke="#1f8a6c" stroke-width="3" opacity=".34"><path d="M166 96Q182 84 198 96Q214 108 230 96"/><path d="M180 112Q196 100 212 112"/><path d="M96 168Q108 156 122 168Q136 180 150 168"/><path d="M244 168Q258 156 272 168Q286 180 300 168"/><path d="M104 196Q116 184 130 196Q144 208 158 196"/><path d="M238 196Q252 184 266 196Q280 208 294 196"/></g>' +
      '<g fill="#ff9d3c"><path d="M112 126Q124 112 142 116Q128 124 124 136Z"/><path d="M282 126Q270 112 252 116Q266 124 270 136Z"/></g>' +
      '<g><path d="M52 326Q38 304 64 300Q72 280 100 288Q116 272 140 290Q162 284 170 306Q192 306 190 326Z" fill="#ffffff" stroke="#a9dfd0" stroke-width="3.5" opacity=".96"/><path d="M214 330Q202 310 226 306Q234 288 260 296Q276 280 300 298Q322 292 330 312Q352 312 350 330Z" fill="#ffffff" stroke="#a9dfd0" stroke-width="3.5" opacity=".96"/><g fill="none" stroke="#8fd3c0" stroke-width="3" stroke-linecap="round"><path d="M78 314q10-12 22-2"/><path d="M116 314q8-10 18-2"/><path d="M246 320q10-12 22-2"/><path d="M286 320q8-10 18-2"/></g></g>';
  }
  /* 进阶装饰 */
  for (var k = 0; k < n && k < RING.length; k++) {
    var x = RING[k][0], y = RING[k][1];
    if (kind === 'fox') s += icStar(x, y, 1, '#ffd75e');
    else if (kind === 'rabbit') s += icFlower(x, y, 1, '#ffb3c6');
    else if (kind === 'cat') s += icBell(x, y, 1);
    else if (kind === 'dragon') s += icFlame(x, y, 1, '#ff9d3c');
    else if (kind === 'unicorn') s += icStar(x, y, 1, SPOT_COL[k]);
    else if (kind === 'qilin') s += icFlame(x, y, 1, '#ffb347');
  }
  return s;
}

/* ---------- 装扮 ---------- */
var SLOT = { ribbon: 'head', flower: 'head', glasses: 'head', hat: 'head', crown: 'head', clip: 'head', headphones: 'head', halo: 'head', scarf: 'neck', cape: 'neck', wings: 'back', wand: 'hand', bag: 'body' };
function accBack(id) {
  if (id === 'wings') return '<g><path d="M126 214Q24 128 18 60Q92 64 122 132Q134 166 126 214Z" fill="#ffd1e8" stroke="#f09ac0" stroke-width="4"/><path d="M288 214Q390 128 396 60Q322 64 292 132Q280 166 288 214Z" fill="#ffd1e8" stroke="#f09ac0" stroke-width="4"/><g fill="#fff6fb"><circle cx="72" cy="112" r="9"/><circle cx="96" cy="152" r="7"/><circle cx="330" cy="112" r="9"/><circle cx="306" cy="152" r="7"/></g></g>';
  if (id === 'cape') return '<g><path d="M96 198Q28 248 38 342Q197 374 356 342Q366 248 298 198Z" fill="#8f6ad6" stroke="#6b4bb0" stroke-width="4"/><path d="M96 198Q197 244 298 198" fill="none" stroke="#6b4bb0" stroke-width="6"/></g>';
  if (id === 'halo') return '<g><ellipse cx="197" cy="4" rx="62" ry="14" fill="none" stroke="#ffe07a" stroke-width="9"/><ellipse cx="197" cy="4" rx="62" ry="14" fill="none" stroke="#fff8d6" stroke-width="3.5"/></g>';
  return '';
}
function accSVG(id) {
  if (id === 'ribbon') return '<g transform="translate(312 88)"><path d="M0 0 L-36 -24 L-36 24 Z" fill="#ff8fa3" stroke="#e0647c" stroke-width="3" stroke-linejoin="round"/><path d="M0 0 L36 -24 L36 24 Z" fill="#ff8fa3" stroke="#e0647c" stroke-width="3" stroke-linejoin="round"/><circle r="9" fill="#ffb3c0" stroke="#e0647c" stroke-width="3"/></g>';
  if (id === 'flower') return '<g><use href="#flower" transform="translate(120 88) scale(1.15)"/><use href="#flower" transform="translate(158 66) scale(1.25)"/><use href="#flower" transform="translate(205 56) scale(1.35)"/><use href="#flower" transform="translate(250 66) scale(1.25)"/><use href="#flower" transform="translate(288 88) scale(1.15)"/></g>';
  if (id === 'glasses') return '<g fill="#bfe6ff" opacity=".28"><circle cx="136" cy="146" r="29"/><circle cx="257" cy="146" r="29"/></g><g fill="none" stroke="#3c4a56" stroke-width="6"><circle cx="136" cy="146" r="31"/><circle cx="257" cy="146" r="31"/><path d="M167 144Q196 128 226 144"/><path d="M105 142L74 134M288 142L318 134"/></g>';
  if (id === 'scarf') return '<g><path d="M118 232Q197 272 276 228L282 258Q197 302 112 262Z" fill="#2f9e7a" stroke="#1f7a5e" stroke-width="3"/><path d="M262 252L300 300L268 314L240 262Z" fill="#2f9e7a" stroke="#1f7a5e" stroke-width="3"/></g>';
  if (id === 'hat') return '<g><ellipse cx="197" cy="82" rx="128" ry="26" fill="#b98a4e"/><path d="M118 80Q122 20 197 18Q272 20 276 80Q197 96 118 80Z" fill="#d9a866" stroke="#a9783f" stroke-width="4"/><path d="M120 74Q197 92 274 74" stroke="#8a5a2b" stroke-width="8" fill="none"/></g>';
  if (id === 'crown') return '<g><path d="M150 74L146 30L172 52L196 18L220 52L246 30L242 74Z" fill="#ffcf58" stroke="#dea538" stroke-width="4" stroke-linejoin="round"/><circle cx="196" cy="48" r="5" fill="#e5682d"/><circle cx="170" cy="60" r="4" fill="#4ec59b"/><circle cx="222" cy="60" r="4" fill="#4ec59b"/></g>';
  if (id === 'clip') return '<g transform="translate(96 92) rotate(-16)"><rect x="-24" y="-8" width="48" height="15" rx="7.5" fill="#ff8fa3" stroke="#e0647c" stroke-width="3"/><path d="M0-16l4.5 9.5 10.5 1.4-7.6 7.2 1.9 10.4-9.3-5.2-9.3 5.2 1.9-10.4-7.6-7.2 10.5-1.4z" fill="#ffe07a" stroke="#dea538" stroke-width="2"/></g>';
  if (id === 'headphones') return '<g><path d="M58 152Q62 36 200 30Q338 36 342 152" fill="none" stroke="#4a86c0" stroke-width="15" stroke-linecap="round"/><rect x="30" y="138" width="40" height="64" rx="18" fill="#7db3e3" stroke="#4a86c0" stroke-width="3"/><rect x="330" y="138" width="40" height="64" rx="18" fill="#7db3e3" stroke="#4a86c0" stroke-width="3"/></g>';
  if (id === 'bag') return '<g transform="translate(310 238)"><path d="M-16-28Q0-48 16-28" fill="none" stroke="#c97f33" stroke-width="6" stroke-linecap="round"/><rect x="-34" y="-28" width="68" height="64" rx="18" fill="#f2a65a" stroke="#c97f33" stroke-width="3"/><rect x="-23" y="-6" width="46" height="27" rx="10" fill="#ffd39a" stroke="#c97f33" stroke-width="2.5"/></g>';
  if (id === 'wand') return '<g transform="translate(338 236) rotate(18)"><rect x="-4" y="0" width="8" height="92" rx="4" fill="#b98a4e"/><path d="M0 -10L8 10L28 12L12 26L17 46L0 34L-17 46L-12 26L-28 12L-8 10Z" fill="#ffe07a" stroke="#dea538" stroke-width="3"/></g>';
  return '';
}

function petSVG(pv) {
  pv = pv || st.pet;
  var lv = CORE.level(st), kind = pv.kind, p = PALS[kind] || PALS.fox, worn = CORE.wornBy ? CORE.wornBy(st, kind) : (pv.worn || []);
  var n = (st.pet.up && st.pet.up[kind]) || 0;
  var g = ++PC, inner = '';
  var noEars = !(kind === 'fox' || kind === 'ninefox' || kind === 'dragon');
  var noTail = !(kind === 'fox' || kind === 'cat' || kind === 'dragon');
  inner += '<defs><linearGradient id="coat' + g + '" x2=".25" y2="1"><stop stop-color="' + p.c1 + '"/><stop offset="1" stop-color="' + p.c2 + '"/></linearGradient></defs>';
  if (lv >= 40) inner += '<g fill="#e6f8ff" stroke="#9fd3e8" stroke-width="3" opacity=".95"><path d="M96 206Q18 124 20 70Q70 86 78 112Q74 60 100 44Q112 100 120 154Z"/><path d="M304 206Q382 124 380 70Q330 86 322 112Q326 60 300 44Q288 100 280 154Z"/></g>';
  inner += petBack(kind, p, g, n);
  worn.forEach(function (id) { inner += accBack(id); });
  inner += foxBase(p, { gid: g, noEars: noEars, noTail: noTail });
  inner += petFront(kind, p, g, n);
  worn.forEach(function (id) { inner += accSVG(id); });
  if (lv >= TOTAL && worn.indexOf('hat') < 0 && worn.indexOf('crown') < 0) inner += '<g><path d="M120 66L197 40L274 66L197 92Z" fill="#2c3e50"/><rect x="186" y="76" width="22" height="34" rx="4" fill="#2c3e50"/><path d="M197 66L270 74L270 118" stroke="#ffcf58" stroke-width="4" fill="none"/><circle cx="270" cy="122" r="7" fill="#ffcf58"/></g>';
  if (lv >= TOTAL) inner += '<path d="M104 246Q197 286 290 246L310 342Q197 366 84 342Z" fill="#2c3e50" opacity=".9"/><path d="M170 262L197 300L224 262" fill="none" stroke="#ffcf58" stroke-width="6" stroke-linejoin="round"/>';
  if (lv < 5) {
    /* 刚入学的小宠物坐在裂开的蛋壳里，第一天就能看见它 */
    var shell = '<path d="M62 252L88 234L114 252L140 234L166 252L192 234L218 252L244 234L270 252L296 234L322 252L340 240C340 316 284 344 205 344C126 344 68 320 62 252Z" fill="#fff4d6" stroke="#e7c98f" stroke-width="5"/><g fill="#ffd9a0" opacity=".9"><circle cx="130" cy="296" r="15"/><circle cx="272" cy="302" r="12"/><circle cx="205" cy="318" r="10"/></g><path d="M108 196l24 14-14 20 26 12" stroke="#b58a4e" stroke-width="5" fill="none" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 410 365"><ellipse cx="205" cy="338" rx="140" ry="16" fill="#397d62" opacity=".2"/><g transform="translate(20 6) scale(.9)">' + inner + '</g>' + shell + '</svg>';
  }
  var s = 0.84 + 0.16 * Math.min(1, (lv - 5) / (TOTAL - 5));
  /* 九尾狐尾巴向右展开，画布加宽一点，别把尾巴裁掉 */
  var vw = kind === 'ninefox' ? 464 : 410, shx = kind === 'ninefox' ? 232 : 205;
  return '<svg viewBox="0 0 ' + vw + ' 365"><ellipse cx="' + shx + '" cy="332" rx="150" ry="17" fill="#397d62" opacity=".22"/><g transform="translate(' + (shx * (1 - s)).toFixed(1) + ' ' + (330 * (1 - s)).toFixed(1) + ') scale(' + s.toFixed(3) + ')">' + inner + '</g></svg>';
}
