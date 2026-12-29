/* 小狐拼读 V1.0 · 界面与学习流程 */
'use strict';
var KEY = 'lili.phonics.v1';
var TOTAL = CUR.days.length;
var st = loadState();
var S = null, KQ = null, tok = 0, curA = null;
/* 首次触摸/点击时同步播放一段极短的静音，解锁移动端浏览器的自动播放限制 */
var UNLOCK = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAABErAAABAAgAZGF0YQAAAAA=';
var unlocked = false;
/* 语音和音效各复用一个音频元素：反复 new Audio(dataURI) 在学习机浏览器上容易累积占用、
   到某一天突然播不出声；复用同一元素还能在首次触摸后一直保持「已解锁」状态 */
var voiceA = null, fxA = null;
function audioEl(which) {
  var a = which === 'fx' ? fxA : voiceA;
  if (!a) {
    try { a = new Audio(); a.preload = 'auto'; } catch (e) { a = null; }
    if (which === 'fx') fxA = a; else voiceA = a;
  }
  return a;
}
function unlockAudio() {
  if (unlocked) return; unlocked = true;
  ['v', 'fx'].forEach(function (w) {
    try {
      var a = audioEl(w); if (!a) return;
      if (w === 'fx') a.volume = 0.85;
      a.src = UNLOCK;
      a.play().catch(function () { });
    } catch (e) { }
  });
}
document.addEventListener('pointerdown', unlockAudio, true);
document.addEventListener('touchstart', unlockAudio, true);

function el(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function dw(w) { return w === 'i' ? 'I' : w; }
function loadState() {
  try { var raw = localStorage.getItem(KEY); if (raw) { var s = JSON.parse(raw); if (s && s.v === 1) { if (!s.pet) s.pet = CORE.fresh().pet; if (!s.pet.up) s.pet.up = {}; if (!s.pet.wornBy) { s.pet.wornBy = {}; s.pet.wornBy[s.pet.kind || 'fox'] = (s.pet.worn || []).slice(); } if (s.pet.worn) delete s.pet.worn; if (typeof s.love !== 'number') s.love = 0; if (!s.carry) s.carry = []; return s; } } } catch (e) { }
  return CORE.fresh();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } }

/* ---------------- 声音 ---------------- */
function stop() { var a = voiceA || curA; if (a) { try { a.pause(); } catch (e) { } } curA = null; tok++; }
function say(key, cb) {
  var src = AUDIO[key];
  if (!src) { if (cb) cb(); return; }
  stop();
  var t = ++tok, a = audioEl('v');
  if (!a) { if (cb) cb(); return; }
  curA = a;
  a.onended = function () { if (t === tok && cb) cb(); };
  a.onerror = function () { if (t === tok && cb) cb(); };
  try { a.pause(); } catch (e) { }
  try { a.src = src; } catch (e) { if (t === tok && cb) cb(); return; }
  try { a.currentTime = 0; } catch (e) { }
  try { a.play().catch(function () { if (t === tok && cb) cb(); }); } catch (e) { if (t === tok && cb) cb(); }
}
function sayPhon(k, cb) { say('phon_' + k, cb); }
/* 依次播放多个音素：等上一个真的播完再播下一个（音素长短不一，固定 420ms 会把长音切掉） */
function saySeq(keys, cb) {
  var i = 0;
  (function go() {
    if (i >= keys.length) { if (cb) cb(); return; }
    var k = keys[i++];
    say('phon_' + k, function () { setTimeout(go, 140); });
  })();
}
function playItem(id, cb) { var it = CUR.items[id]; if (!it) { if (cb) cb(); return; } if (it.phon.length === 1) say('phon_' + it.phon[0], cb); else saySeq(it.phon, cb); }
function sayWord(w, slow) { say((slow ? 'ws_' : 'w_') + w); }
/* 界面短音效（独立音频元素，不打断朗读语音） */
function fx(n) {
  var src = AUDIO['fx_' + n]; if (!src) return;
  try {
    var a = audioEl('fx'); if (!a) return;
    a.volume = 0.85;
    try { a.pause(); } catch (e) { }
    a.src = src;
    try { a.currentTime = 0; } catch (e) { }
    a.play().catch(function () { });
  } catch (e) { }
}
/* 例词里把今天学的字母/组合加粗，帮助发现拼读规律 */
function hlWord(w, g) {
  var i = w.toLowerCase().indexOf(String(g).toLowerCase());
  if (i < 0) return esc(w);
  return esc(w.slice(0, i)) + '<b class="hlg">' + esc(w.slice(i, i + g.length)) + '</b>' + esc(w.slice(i + g.length));
}

/* ---------------- 宠物（造型见 pets.js） ---------------- */
function paintPet(celebrate) {
  var lv = CORE.level(st), sg = CORE.stageOf(lv), nx = CORE.nextStage(lv);
  el('petbox').innerHTML = petSVG();
  el('petname').textContent = st.pet.name;
  el('level').textContent = 'Lv.' + lv + ' · ' + sg.name;
  el('coins').textContent = st.coins;
  var pct = nx ? (lv - sg.lv) / (nx.lv - sg.lv) : 1, n = 10, html = '';
  for (var i = 0; i < n; i++) html += '<i class="' + (i < Math.round(pct * n) ? 'on' : '') + '"></i>';
  el('growth').innerHTML = html;
  if (celebrate) { el('garden').classList.add('hop'); setTimeout(function () { el('garden').classList.remove('hop'); }, 1300); }
}
function talk(t) { el('talk').textContent = t; }
function flash(t) {
  var a = el('alert'); if (!a) return; a.textContent = t; a.hidden = false;
  clearTimeout(flash.t); flash.t = setTimeout(function () { a.hidden = true; }, 1900);
}

/* ---------------- 首页 ---------------- */
function home(msg) {
  S = null; KQ = null; stop(); paintPet();
  el('saveState').textContent = '进度只保存在这台设备上';
  var lv = CORE.level(st), D = st.day;
  if (CORE.graduated(st)) {
    el('phase').textContent = '毕业啦'; el('dots').innerHTML = '<b>' + TOTAL + ' / ' + TOTAL + '</b>';
    el('stage').innerHTML = '<div class="center"><h1>🎉 恭喜毕业！</h1><p>你和' + esc(st.pet.name) + '一起学完了 ' + TOTAL + ' 天的自然拼读！</p><div class="cert"><h2>毕业证书</h2><p>兹证明 <b>' + esc(st.pet.name) + '</b> 的小老师</p><p>已完成《小狐拼读 · 我的魔法宠物学院》全部 ' + TOTAL + ' 天课程</p><p>掌握 26 个字母音、常见组合音、魔法 e 与拼写规律</p><p>共获得金币 <b>' + (st.coins + st.spent) + '</b> 枚 · 宠物等级 <b>Lv.' + lv + '</b></p></div><button class="go start" id="freePlay">自由复习</button></div>';
    el('freePlay').onclick = function () { startFree(); };
    talk('我们毕业啦！想我的时候随时来听声音哦～');
    return;
  }
  var day = CUR.days[D - 1], plan = CORE.buildPlan(st, D);
  el('phase').textContent = '第 ' + day.stage + ' 阶段 · ' + CUR.stages[day.stage];
  el('dots').innerHTML = '<b>Day ' + D + ' / ' + TOTAL + '</b>';
  var steps = daySteps(plan);
  var ph = steps.map(function (s, i) { return '<div class="part"><b>' + (i + 1) + '</b>' + (s.icon ? s.icon + ' ' : '') + s.label + ' · ' + s.info + '</div>'; }).join('');
  var newChips = plan.new.map(function (id) { var it = CUR.items[id]; return '<span class="chunk hl">' + esc(it.g) + '</span>'; }).join('');
  var wchips = (plan.todayWords || []).map(function (w) { return '<button class="wchip" data-w="' + w + '">' + esc(dw(w)) + '</button>'; }).join('');
  var html = '<div class="center"><h1>Day ' + D + ' · ' + esc(day.title) + '</h1>' + (plan.assess ? '<p class="sub">综合评估日</p>' : plan.passage ? '<p class="sub">综合挑战 · 读一篇小短文</p>' : (!plan.new.length && !plan.rule ? '<p class="sub">拼读练习日 · 用学过的声音拼新单词</p>' : ''));
  if (newChips) html += '<p class="sub">今天的新声音</p><div class="chunks">' + newChips + '</div>';
  if (plan.rule) html += '<p class="sub">📌 ' + esc(plan.rule.title) + '</p>';
  if (plan.passage) html += '<p class="sub">📖 ' + esc(plan.passage.title) + '</p>';
  html += '<div class="parts">' + ph + '</div>';
  if (wchips) html += '<p class="sub">今日单词</p><div class="wordchips" id="homeWords">' + wchips + '</div>';
  if (msg) html += '<p class="note good">' + esc(msg) + '</p>';
  html += '<button class="go start" id="start">' + (plan.assess ? '开始综合评估' : '开始今天的学习') + '</button>';
  html += '<button class="soft" id="outlineBtn" style="margin-top:10px">📋 课程大纲</button></div>';
  el('stage').innerHTML = html;
  el('start').onclick = function () { startDay(); };
  el('outlineBtn').onclick = outlineModal;
  var hw = el('homeWords');
  if (hw) Array.prototype.forEach.call(hw.children, function (b) { b.onclick = function () { sayWord(b.getAttribute('data-w')); }; });
  var lv2 = CORE.level(st);
  if (D === 1) talk('你好！我是你的新伙伴，我们一起收集声音吧！');
  else if (CORE.stageOf(lv2).key === 'egg' && lv2 >= 3) talk('我正坐在蛋壳里，再学几天就能跳出来啦！');
  else if (plan.assess) talk('今天来玩个大闯关，别紧张，我陪着你！');
  else talk(['今天也来陪我学习吧！', '我准备好啦，开始吧！', '昨天的声音，我还记得哦～', '今天会学到什么新声音呢？'][D % 4]);
}

/* 每天的学习环节（首页清单与学习流程共用） */
function daySteps(plan) {
  var steps = [];
  if (plan.assess) {
    steps.push({ k: 'assess', icon: '🏆', label: '综合评估', info: plan.review.length + ' 题', fn: runReview });
    steps.push({ k: 'reward', icon: '🎁', label: '宠物奖励', info: '金币 + 成长', fn: runReward });
    return steps;
  }
  steps.push({ k: 'wake', icon: '☀️', label: '宠物起床', info: plan.review.length ? '复习 ' + plan.review.length + ' 题' : '打招呼', fn: runWake });
  if (plan.new.length || plan.rule) steps.push({ k: 'learn', icon: '🔤', label: plan.new.length ? '今日新声音' : '拼写小规律', info: plan.new.length ? plan.new.length + ' 个' : '1 条', fn: runLearn });
  if (plan.blendWords.length) steps.push({ k: 'blend', icon: '✨', label: '魔法合成', info: plan.blendWords.length + ' 词', fn: runBlend });
  if (plan.segWords.length) steps.push({ k: 'seg', icon: '💎', label: '拆音实验室', info: plan.segWords.length + ' 词', fn: runSeg });
  if (plan.spell.length) steps.push({ k: 'spell', icon: '⌨️', label: '听音拼写', info: plan.spell.length + ' 词', fn: runSpell });
  if (plan.dictation.length) steps.push({ k: 'dictation', icon: '✍️', label: '听写小挑战', info: plan.dictation.length + ' 词', fn: runDictation });
  if (plan.game.length) steps.push({ k: 'game', icon: '👩‍🏫', label: '宠物小老师', info: plan.game.length + ' 轮', fn: runGame });
  if (plan.passage) steps.push({ k: 'passage', icon: '📖', label: '短文阅读', info: '1 篇', fn: runPassage });
  else if (plan.sentence) steps.push({ k: 'sentence', icon: '📖', label: '句子阅读', info: '1 句', fn: runSentence });
  steps.push({ k: 'reward', icon: '🎁', label: '宠物奖励', info: '金币 + 成长', fn: runReward });
  return steps;
}

/* ---------------- 会话引擎 ---------------- */
function startDay() {
  var D = st.day, plan = CORE.buildPlan(st, D);
  S = { plan: plan, coins: 0, n: 0, ok: 0, acc: { see: { n: 0, ok: 0 }, hear: { n: 0, ok: 0 }, blend: { n: 0, ok: 0 }, spell: { n: 0, ok: 0 } }, t0: Date.now(), learnDone: 0, steps: [], si: 0, res: null, badges: [], combo: 0, bestCombo: 0 };
  S.steps = daySteps(plan);
  runStep();
}
function runStep() {
  if (!S) return;
  if (S.si >= S.steps.length) { S = null; KQ = null; home(); return; }
  var s = S.steps[S.si]; S.cur = s;
  s.fn(function () { if (S) { S.si++; runStep(); } });
}
function dots(i, total) {
  var h = '';
  for (var k = 1; k <= total; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'here' : '') + '"></i>';
  return h + '<b>' + i + ' / ' + total + '</b>';
}
function setPhase(txt, dotsHtml) { el('phase').textContent = txt; el('dots').innerHTML = dotsHtml || ''; }
function coin(n, why) {
  S.coins += n; st.coins += n; save(); el('coins').textContent = st.coins;
  flash(why + ' +' + n + ' 金币');
  fx('coin');
  var f = el('fly');
  if (f) { f.textContent = '+' + n; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
  var b = el('coins').parentNode;
  if (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
}
function track(ok, t) {
  S.n++; if (ok) S.ok++; if (t && S.acc[t]) { S.acc[t].n++; if (ok) S.acc[t].ok++; }
  if (ok) {
    S.combo = (S.combo || 0) + 1;
    if (S.combo > (S.bestCombo || 0)) S.bestCombo = S.combo;
    if (S.combo >= 3) showCombo(S.combo);
  } else S.combo = 0;
}
function showCombo(n) {
  var c = el('combo'); if (!c) return;
  c.textContent = '🔥 连对 ' + n + ' 题！'; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go');
  fx('combo');
}
function cheer() { el('garden').classList.add('hop'); setTimeout(function () { el('garden').classList.remove('hop'); }, 900); }
function awardStep(k) {
  if (!S) return;
  if (S.badges.indexOf(k) < 0) S.badges.push(k);
  fx('step'); cheer();
  talk(({ wake: '起床复习完成，脑袋清醒啦！', learn: '新声音学会啦！', blend: '魔法合成成功，好厉害！', seg: '拆音实验成功，耳朵真灵！', spell: '拼写全对，太棒啦！', dictation: '听写完成，写得真好！', game: '小老师当得真好！', sentence: '句子读得真流利！', passage: '短文读得真流利！', assess: '评估完成，辛苦啦！' }[k] || '完成啦！'));
}
function D() { return S.plan.day; }

function pauseBox() {
  confirmBox('今天先学到这里吗？已经得到的声音和金币都会保存，没学完的新知识会留到下次哦。', '今天先到这里', '继续学习', function () { endEarly(); });
}
function confirmBox(text, yes, no, onYes) {
  openModal('请确认', '<p>' + esc(text) + '</p><div class="finish"><button class="go" id="cy">' + esc(yes) + '</button><button class="soft" id="cn">' + esc(no) + '</button></div>');
  el('cy').onclick = function () { closeModal(); onYes(); };
  el('cn').onclick = closeModal;
}
function navHtml(left) {
  return '<div class="nav"><button class="soft" id="pauseBtn">' + (left || '今天先到这里') + '</button><span></span></div>';
}
function bindPause() { var b = el('pauseBtn'); if (b) b.onclick = pauseBox; }
function setNote(txt, cls) { var n = el('qnote'); if (!n) return; n.className = 'note ' + (cls || ''); n.textContent = txt; }
/* 舞台上的按钮统一走事件代理（click + touchend 双保险，避免个别浏览器/触屏点不动） */
var STAGE_TAP = null, tapLock = 0;
function pickTap(ev) {
  var t = ev.target || ev.srcElement;
  while (t && t !== el('stage')) {
    if (t.getAttribute && (t.getAttribute('data-k') !== null || t.getAttribute('data-c') !== null)) return t;
    t = t.parentNode;
  }
  return null;
}
function evBtn(t) {
  var s = el('stage');
  while (t && t !== s) {
    if (t.tagName === 'BUTTON' || t.tagName === 'A' || t.tagName === 'INPUT') return t;
    t = t.parentNode;
  }
  return null;
}
function evXY(ev) {
  if (ev.changedTouches && ev.changedTouches.length) return { x: ev.changedTouches[0].clientX, y: ev.changedTouches[0].clientY };
  if (ev.touches && ev.touches.length) return { x: ev.touches[0].clientX, y: ev.touches[0].clientY };
  if (typeof ev.clientX === 'number') return { x: ev.clientX, y: ev.clientY };
  return null;
}
/* 手指点偏了一点（落在字母块旁边的空隙）时，就近命中最近的字母块，避免「点了没反应」 */
function nearTap(ev) {
  var p = evXY(ev); if (!p || (p.x === 0 && p.y === 0)) return null;
  var bs = el('stage').querySelectorAll('.chunkbtn'), best = null, bd = 1e9;
  for (var i = 0; i < bs.length; i++) {
    var r = bs[i].getBoundingClientRect();
    var dx = Math.max(r.left - p.x, 0, p.x - r.right), dy = Math.max(r.top - p.y, 0, p.y - r.bottom);
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d < bd) { bd = d; best = bs[i]; }
  }
  return (best && bd <= 64) ? best : null;
}
(function () {
  var s = el('stage'); if (!s || !s.addEventListener) return;
  function h(ev) {
    if (!STAGE_TAP) return;
    if (Date.now() - tapLock < 260) return;
    var b = pickTap(ev);
    if (!b) {
      if (evBtn(ev.target || ev.srcElement)) return;
      b = nearTap(ev);
    }
    if (ev.type === 'touchend' && b) { try { ev.preventDefault(); } catch (e) { } }
    STAGE_TAP(b, ev);
  }
  s.addEventListener('click', h, false);
  s.addEventListener('touchend', h, false);
})();

/* 题目准备 */
function taughtItems(day) {
  var out = [];
  for (var id in st.items) if (st.items[id].day && st.items[id].day <= day) out.push(id);
  return out;
}
function allItemIds() { return Object.keys(CUR.items); }
function prepareQ(q) {
  var day = D(), qq = { t: q.t, kind: q.kind, id: q.id, w: q.w };
  if (q.t === 'see' || q.t === 'hear') {
    var pool = taughtItems(day); if (pool.indexOf(q.id) < 0) pool = pool.concat([q.id]);
    var all = allItemIds().filter(function (x) { return pool.indexOf(x) < 0; });
    qq.opts = CORE.options(q.id, pool.length >= 3 ? pool : pool.concat(all), 3, CORE.hash(q.id + q.t + day));
    qq.it = CUR.items[q.id];
  } else if (q.t === 'blend') {
    var w = CUR.words[q.w]; qq.word = w; qq.chunks = w.chunks.slice();
    var k = (w.hl && w.hl[0] < w.chunks.length) ? w.hl[0] : 0; qq.blank = k;
    var allch = []; for (var ww in CUR.words) CUR.words[ww].chunks.forEach(function (c) { if (c !== w.chunks[k]) allch.push(c); });
    qq.opts = CORE.options(w.chunks[k], allch, 3, CORE.hash(q.w + day));
  } else if (q.t === 'spell') { qq.word = CUR.words[q.w]; }
  return qq;
}
function record(q, ok, first) {
  var day = D();
  if (q.kind === 'item') CORE.touch(st, 'item', q.id, q.t, ok, day, first);
  else CORE.touch(st, 'word', q.w, q.t, ok, day, first);
  save();
}

/* ---------------- 各类题目 ---------------- */
function renderQuestion(q, cfg) {
  KQ = null; stop();
  setPhase(cfg.phase, dots(cfg.idx, cfg.total));
  if (q.t === 'see') return renderSee(q, cfg);
  if (q.t === 'hear') return renderHear(q, cfg);
  if (q.t === 'blend') return renderBlend(q, cfg);
  if (q.t === 'spell') return renderSpell(q, cfg);
}
function finishQ(cfg, q, ok, first, msg) {
  var good = ok;
  track(ok, q.t);
  if (q.t === 'spell' || q.t === 'blend' || q.t === 'see' || q.t === 'hear') { /* 由调用方决定是否 record */ }
  if (cfg.onDone) cfg.onDone(ok, first);
}

function renderSee(q, cfg) {
  var it = q.it, done = false, sel = null;
  var opts = q.opts.map(function (id, i) {
    return '<button class="opt snd" data-id="' + id + '"><svg><use href="#vol"/></svg><span>声音 ' + (i + 1) + '</span></button>';
  }).join('');
  el('stage').innerHTML = '<div class="center"><h1>看字母，选声音</h1>' +
    '<div class="gcard"><div class="g">' + esc(it.g) + '</div><div class="ipa">' + esc(it.ipa) + '</div></div>' +
    '<div class="opts" id="opts">' + opts + '</div>' +
    '<div class="tools"><button class="go" id="okBtn" disabled>✅ 确定</button></div>' +
    '<div class="note" id="qnote"></div>' + navHtml() + '</div>';
  bindPause();
  var okBtn = el('okBtn');
  Array.prototype.forEach.call(el('opts').children, function (b, idx) {
    b.onclick = function () {
      if (done) return;
      var id = b.getAttribute('data-id');
      sel = b;
      Array.prototype.forEach.call(el('opts').children, function (x) { x.classList.remove('sel'); });
      b.classList.add('sel');
      okBtn.disabled = false;
      playItem(id);
    };
  });
  okBtn.onclick = function () {
    if (done || !sel) return;
    stop(); done = true;
    var id = sel.getAttribute('data-id'), ok = id === q.id;
    Array.prototype.forEach.call(el('opts').children, function (x) { x.classList.remove('sel'); x.disabled = true; });
    okBtn.disabled = true;
    sel.classList.add(ok ? 'ok' : 'bad');
    if (!ok) { var rb = el('opts').querySelector('[data-id="' + q.id + '"]'); if (rb) rb.classList.add('ok'); }
    el('qnote').className = 'note ' + (ok ? 'good' : 'warn');
    el('qnote').textContent = ok ? '对啦！' + it.g + ' 读 ' + it.ipa : it.g + ' 读 ' + it.ipa;
    playItem(q.id);
    setTimeout(function () { cfg.onDone(ok, true); }, ok ? 1000 : 1800);
  };
}

function renderHear(q, cfg) {
  var it = q.it, done = false, sel = null;
  var opts = q.opts.map(function (id) { return '<button class="opt" data-id="' + id + '">' + esc(CUR.items[id].g) + '</button>'; }).join('');
  el('stage').innerHTML = '<div class="center"><h1>听声音，选字母</h1>' +
    '<div class="sound"><button class="speaker" id="play"><svg><use href="#vol"/></svg>再听一次</button></div>' +
    '<div class="opts" id="opts">' + opts + '</div>' +
    '<div class="tools"><button class="go" id="okBtn" disabled>✅ 确定</button></div>' +
    '<div class="note" id="qnote"></div>' + navHtml() + '</div>';
  bindPause();
  var okBtn = el('okBtn');
  setTimeout(function () { playItem(q.id); }, 250);
  el('play').onclick = function () { playItem(q.id); };
  Array.prototype.forEach.call(el('opts').children, function (b) {
    b.onclick = function () {
      if (done) return;
      sel = b;
      Array.prototype.forEach.call(el('opts').children, function (x) { x.classList.remove('sel'); });
      b.classList.add('sel');
      okBtn.disabled = false;
    };
  });
  okBtn.onclick = function () {
    if (done || !sel) return;
    stop(); done = true;
    var id = sel.getAttribute('data-id'), ok = id === q.id;
    Array.prototype.forEach.call(el('opts').children, function (x) { x.classList.remove('sel'); x.disabled = true; });
    okBtn.disabled = true;
    sel.classList.add(ok ? 'ok' : 'bad');
    if (!ok) { var rb = el('opts').querySelector('[data-id="' + q.id + '"]'); if (rb) rb.classList.add('ok'); }
    el('qnote').className = 'note ' + (ok ? 'good' : 'warn');
    el('qnote').textContent = ok ? '答对啦！' + it.g + ' 读 ' + it.ipa : it.g + ' 读 ' + it.ipa;
    setTimeout(function () { playItem(q.id); }, 350);
    setTimeout(function () { cfg.onDone(ok, true); }, ok ? 1000 : 1800);
  };
}

function renderBlend(q, cfg) {
  var w = q.word, done = false, tries = 0;
  var chunks = q.chunks.map(function (c, i) { return i === q.blank ? '<span class="chunk blank">?</span>' : '<span class="chunk">' + esc(c) + '</span>'; }).join('');
  var opts = q.opts.map(function (c) { return '<button class="chunkbtn" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
  el('stage').innerHTML = '<div class="center"><h1>拼一拼，补上缺的一块</h1>' +
    '<div class="sound"><button class="speaker" id="play"><svg><use href="#vol"/></svg>再听一次</button><button class="soft" id="slow">慢慢听</button></div>' +
    '<div class="chunks">' + chunks + '</div>' +
    '<div class="opts" id="opts">' + opts + '</div><div class="note" id="qnote">「' + esc(w.zh) + '」</div>' + navHtml() + '</div>';
  bindPause();
  setTimeout(function () { sayWord(q.w); }, 250);
  el('play').onclick = function () { sayWord(q.w); };
  el('slow').onclick = function () { sayWord(q.w, true); };
  Array.prototype.forEach.call(el('opts').children, function (b) {
    b.onclick = function () {
      if (done) return; stop(); done = true;
      var c = b.getAttribute('data-c'), ok = c === q.chunks[q.blank];
      b.classList.add(ok ? 'ok' : 'bad');
      if (!ok) { var rb = el('opts').querySelector('[data-c="' + q.chunks[q.blank] + '"]'); if (rb) rb.classList.add('ok'); }
      el('qnote').className = 'note ' + (ok ? 'good' : 'warn');
      el('qnote').textContent = (ok ? '拼对啦！' : '应该是 ' + q.chunks[q.blank] + ' 哦。') + w.w + ' = ' + q.chunks.join('-') + '，意思是「' + w.zh + '」';
      setTimeout(function () { sayWord(q.w); }, 350);
      setTimeout(function () { cfg.onDone(ok, true); }, ok ? 1200 : 2000);
    };
  });
}

function renderSpell(q, cfg) {
  var w = q.word, target = q.w, letters = target.split(''), sq = { typed: [], done: false, attempts: 0, first: true, hinted: false };
  var kb = [['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], ['z', 'x', 'c', 'v', 'b', 'n', 'm']]
    .map(function (row) { return '<div class="krow">' + row.map(function (c) { return '<button class="key" data-k="' + c + '">' + c + '</button>'; }).join('') + '</div>'; }).join('');
  el('stage').innerHTML = '<div class="center write"><h1>听一听，拼出来</h1><p class="sub" id="hint">「' + esc(w.zh) + '」· ' + letters.length + ' 个字母</p>' +
    '<div class="sound"><button class="speaker" id="play"><svg><use href="#vol"/></svg>再听一次</button><button class="soft" id="slow">慢慢听</button></div>' +
    '<div class="slots" id="slots"></div><div class="note" id="qnote"></div>' +
    '<div class="tools"><button class="soft" id="hintBtn">💡 提示</button><button class="soft" id="clearBtn">清空</button><button class="soft" id="backBtn">退格</button></div>' +
    '<div class="keys qwerty" id="kb">' + kb + '</div>' + navHtml() + '</div>';
  bindPause();
  function paint() {
    var h = '';
    for (var i = 0; i < letters.length; i++) {
      var ch = sq.typed[i] || '';
      if (!ch && sq.attempts >= 3) ch = '<span style="opacity:.25">' + esc(letters[i]) + '</span>';
      h += '<div class="slotbox' + (ch ? ' filled' : '') + (i === sq.typed.length && !sq.done ? ' active' : '') + '">' + ch + '</div>';
    }
    el('slots').innerHTML = h;
  }
  function type(ch) {
    if (sq.done || sq.typed.length >= letters.length) return;
    sq.typed.push(ch); paint();
    if (sq.typed.length === letters.length) setTimeout(check, 180);
  }
  function back() { if (sq.done) return; sq.typed.pop(); paint(); }
  function check() {
    if (sq.done) return;
    var s = sq.typed.join('');
    if (s === target) {
      sq.done = true; KQ = null;
      paint(); Array.prototype.forEach.call(el('slots').children, function (x) { x.classList.add('ok'); });
      el('qnote').className = 'note good'; el('qnote').textContent = '拼对啦！' + target + ' = ' + w.chunks.join('-') + '，' + w.zh;
      sayWord(target); fx('ok'); cheer();
      setTimeout(function () { say('u_praise'); }, 700);
      setTimeout(function () { cfg.onDone(true, sq.first); }, 1700);
    } else {
      sq.attempts++; sq.first = false;
      Array.prototype.forEach.call(el('slots').children, function (x, i) { if (sq.typed[i] !== letters[i]) x.classList.add('bad'); });
      el('qnote').className = 'note warn'; el('qnote').textContent = '再听一听，改一改';
      sayWord(target, true);
      if (sq.attempts >= 2) { sq.hinted = true; el('hint').textContent = '提示：' + w.chunks.join(' - ') + '，' + letters.length + ' 个字母'; }
      setTimeout(function () { if (!sq.done) { sq.typed = []; paint(); el('qnote').className = 'note'; el('qnote').textContent = ''; } }, 1000);
      if (sq.attempts >= 4) {
        sq.done = true; KQ = null;
        sq.typed = letters.slice(); paint();
        Array.prototype.forEach.call(el('slots').children, function (x) { x.classList.add('ok'); });
        el('qnote').className = 'note warn'; el('qnote').textContent = '答案是 ' + target + '（' + w.zh + '），跟着读一遍吧';
        sayWord(target);
        setTimeout(function () { cfg.onDone(false, false); }, 2200);
      }
    }
  }
  KQ = { type: type, back: back, hint: function () { hint(); } };
  function hint() {
    if (sq.done) return; sq.first = false; sq.hinted = true;
    el('hint').textContent = '提示：' + w.chunks.join(' - ') + '，' + letters.length + ' 个字母';
    el('qnote').className = 'note'; el('qnote').textContent = '提示：' + w.chunks.join(' - ');
    sayWord(target, true);
  }
  el('play').onclick = function () { sayWord(target); };
  el('slow').onclick = function () { sayWord(target, true); };
  el('hintBtn').onclick = hint;
  el('clearBtn').onclick = function () { if (sq.done) return; sq.typed = []; paint(); };
  el('backBtn').onclick = back;
  Array.prototype.forEach.call(el('kb').querySelectorAll('.key'), function (b) { b.onclick = function () { type(b.getAttribute('data-k')); }; });
  paint();
  setTimeout(function () { sayWord(target); }, 250);
}

/* ---------------- 各环节 ---------------- */
function runQuestions(qs, label, next, coinWhy, coinN) {
  var i = 0;
  (function go() {
    if (i >= qs.length) { if (coinN) coin(coinN, coinWhy); return next(); }
    var q = prepareQ(qs[i]);
    renderQuestion(q, {
      phase: label, idx: i + 1, total: qs.length, onDone: function (ok) {
        record(q, ok, true); track(ok, q.t);
        if (ok) { fx('ok'); cheer(); } else fx('soft');
        i++; go();
      }
    });
  })();
}
function runReview(next) {
  var qs = S.plan.review, label = S.plan.assess ? '综合评估' : '智能复习';
  runQuestions(qs, label, next, S.plan.assess ? '完成综合评估' : '完成声音复习', 10);
}

/* 第一环节：宠物起床（打招呼 + 听音复习旧声音） */
function runWake(next) {
  var qs = S.plan.review, hasQ = qs.length > 0, name = esc(st.pet.name);
  setPhase('宠物起床', dots(1, 1 + qs.length));
  el('stage').innerHTML = '<div class="center"><h1>早上好！' + name + '起床啦</h1>' +
    '<div class="wakebox"><span class="wakesun">☀️</span><div class="wakePet" id="wakePet">' + petSVG(st.pet) + '</div></div>' +
    '<div class="sound"><button class="speaker" id="wakePlay"><svg><use href="#vol"/></svg>听' + name + '说早安</button></div>' +
    '<div class="note">' + (hasQ ? '复习 ' + qs.length + ' 个学过的声音' : '第一天，先认识新朋友') + '</div>' +
    '<div class="finish"><button class="go" id="wakeGo">' + (hasQ ? '开始听音游戏<svg><use href="#arr"/></svg>' : '开始今天的学习<svg><use href="#arr"/></svg>') + '</button></div>' + navHtml() + '</div>';
  bindPause();
  el('garden').classList.add('hop'); setTimeout(function () { el('garden').classList.remove('hop'); }, 1300);
  setTimeout(function () { say('u_wake'); }, 300);
  el('wakePlay').onclick = function () { say('u_wake'); };
  el('wakeGo').onclick = function () {
    stop();
    if (!hasQ) { awardStep('wake'); return next(); }
    runQuestions(qs, '宠物起床 · 听音复习', function () { awardStep('wake'); next(); }, '完成起床复习', 10);
  };
}

function learnCard(id, cb) {
  var it = CUR.items[id], target = it.phon || [], ex = (it.words || []).slice(0, 5);
  function hasTarget(w) {
    var ph = CUR.words[w].phon;
    for (var i = 0; i + target.length <= ph.length; i++) {
      var ok = true;
      for (var j = 0; j < target.length; j++) if (ph[i + j] !== target[j]) { ok = false; break; }
      if (ok) return true;
    }
    return false;
  }
  var dist = null;
  CORE.shuffle(Object.keys(CUR.words), CORE.hash(id + 'spot')).some(function (w) {
    if (ex.indexOf(w) >= 0) return false;
    var o = CUR.words[w];
    if (o.phon.length < 2 || o.phon.length > 3) return false;
    if (hasTarget(w)) return false;
    for (var j = 0; j < target.length; j++) if (o.phon.indexOf(target[j]) >= 0) return false;
    dist = w; return true;
  });
  var opts = ex.slice();
  if (dist) opts.splice(CORE.hash(id + 'pos') % (opts.length + 1), 0, dist);
  var found = 0, done = false;
  setPhase('今日新知识', dots(0, 1));
  el('stage').innerHTML = '<div class="center"><h1>认识新声音</h1>' +
    '<div class="gcard"><div class="g">' + esc(it.g) + '</div><div class="ipa">' + esc(it.ipa) + '</div><p class="tip">' + esc(it.tip) + '</p></div>' +
    '<div class="sound"><button class="speaker" id="phon"><svg><use href="#vol"/></svg>听字母音 ' + esc(it.ipa) + '</button></div>' +
    '<p class="sub">点一点单词，找出有 <b class="hlg">' + esc(it.g) + '</b> 声音的词</p>' +
    '<div class="exrow" id="ex">' + opts.map(function (w) { return '<button data-w="' + w + '">' + esc(dw(w)) + '<small>' + esc(CUR.words[w].zh) + '</small></button>'; }).join('') + '</div>' +
    '<div class="note" id="qnote"></div>' +
    '<div class="nav"><button class="soft" id="pauseBtn">今天先到这里</button><button class="go" id="nextBtn" disabled>继续<svg><use href="#arr"/></svg></button></div></div>';
  bindPause();
  el('phon').onclick = function () { playItem(id); };
  Array.prototype.forEach.call(el('ex').children, function (b) {
    b.onclick = function () {
      if (done) return;
      var w = b.getAttribute('data-w');
      sayWord(w);
      if (hasTarget(w)) {
        if (b.classList.contains('found')) return;
        b.classList.add('found');
        var g = String(it.g).indexOf('_') >= 0 ? String(it.g).split('_')[0] : it.g;
        b.innerHTML = hlWord(w, g) + '<small>' + esc(CUR.words[w].zh) + '</small>';
        found++; fx('ok'); cheer();
        el('qnote').className = 'note good';
        el('qnote').textContent = found >= ex.length ? '全部找到啦！' + ex.length + ' 个词里都有 ' + it.ipa : '找到 ' + found + ' / ' + ex.length + ' 个';
        if (found >= ex.length) { done = true; el('nextBtn').disabled = false; }
      } else {
        b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 600);
        fx('soft');
        el('qnote').className = 'note warn';
        el('qnote').textContent = '这个词里没有 ' + it.ipa + ' 哦';
      }
    };
  });
  el('nextBtn').onclick = function () { if (!done) return; stop(); cb(); };
  setTimeout(function () { playItem(id); }, 300);
}

function runLearn(next) {
  var items = S.plan.new, rule = S.plan.rule, i = 0, sub = 0, ruleShown = false;
  function finish() {
    if (S._learnAwarded) return next();
    S._learnAwarded = true; coin(10, '完成声音练习'); awardStep('learn'); next();
  }
  (function go() {
    if (i >= items.length) {
      if (rule && !ruleShown) return ruleCard(rule, function () { ruleShown = true; finish(); });
      return finish();
    }
    var id = items[i];
    if (sub === 0) return learnCard(id, function () { sub = 1; go(); });
    if (sub === 1) {
      var q1 = prepareQ({ t: 'hear', kind: 'item', id: id });
      return renderQuestion(q1, {
        phase: '今日新知识', idx: i + 1, total: items.length, demo: S.plan.demo && i === 0, onDone: function (ok, first) {
          record(q1, ok, first); track(ok, 'hear'); if (ok) { fx('ok'); cheer(); } else fx('soft'); sub = 2; go();
        }
      });
    }
    var q2 = prepareQ({ t: 'see', kind: 'item', id: id });
    renderQuestion(q2, {
      phase: '今日新知识', idx: i + 1, total: items.length, demo: S.plan.demo && i === 0 && sub === 2 && i === 0 && !S._demo2, onDone: function (ok, first) {
        if (i === 0) S._demo2 = true;
        record(q2, ok, first); track(ok, 'see'); if (ok) { fx('ok'); cheer(); } else fx('soft'); i++; S.learnDone = i; sub = 0; go();
      }
    });
  })();
}

function ruleCard(rule, cb) {
  setPhase('拼写小规律', '');
  var ws = rule.words.map(function (w) { var o = CUR.words[w]; return '<button data-w="' + w + '">' + esc(dw(w)) + '<small>' + esc(o ? o.zh : '') + '</small></button>'; }).join('');
  var ruleTip = /高频词/.test(rule.title) ? '点一点单词，听一听它们的读音' : '点一点单词，听一听它们是不是都有这个声音';
  el('stage').innerHTML = '<div class="center"><h1>📌 ' + esc(rule.title) + '</h1><p class="sub">' + esc(rule.text) + '</p>' +
    '<div class="exrow" id="ex">' + ws + '</div><p class="sub">' + ruleTip + '</p>' + navHtml() + '</div>';
  bindPause();
  Array.prototype.forEach.call(el('ex').children, function (b) { b.onclick = function () { sayWord(b.getAttribute('data-w')); }; });
  var nav = el('stage').querySelector('.nav');
  nav.innerHTML = '<button class="soft" id="pauseBtn">今天先到这里</button><button class="go" id="okBtn">明白了，继续<svg><use href="#arr"/></svg></button>';
  bindPause();
  el('okBtn').onclick = function () { stop(); cb(); };
  if (rule.words.length) setTimeout(function () { sayWord(rule.words[0]); }, 350);
}

/* 第三环节：魔法合成（必须先听完每个声音，才能「合起来读」） */
function runBlend(next) {
  var words = S.plan.blendWords, i = 0, gifts = ['🗺️', '🍪', '⭐', '🎈', '🍎', '🧸'];
  (function go() {
    if (i >= words.length) { coin(15, '完成魔法合成'); awardStep('blend'); return next(); }
    var w = words[i], o = CUR.words[w], chunks = o.chunks, cph = o.cphon || [];
    var heard = [], done = false, busy = false, seqBusy = false;
    setPhase('魔法合成', dots(i + 1, words.length));
    el('stage').innerHTML = '<div class="center"><h1>✨ 魔法合成</h1>' +
      '<p class="sub">「' + esc(o.zh) + '」</p>' +
      '<div class="chunks" id="bchunks"></div>' +
      '<div class="sound"><button class="soft" id="blendSeq"><svg><use href="#vol"/></svg>① 听每个声音</button><button class="speaker" id="blendAll" disabled><svg><use href="#vol"/></svg>② 合起来读</button></div>' +
      '<div class="note" id="qnote">点 ① 听每个声音，或者点一点字母听一听～</div>' +
      '<div class="giftbox" id="gift"></div>' + navHtml() + '</div>';
    bindPause();
    function allHeard() { for (var k = 0; k < chunks.length; k++) if (heard.indexOf(k) < 0) return false; return true; }
    function paint(hl) {
      el('bchunks').innerHTML = chunks.map(function (c, k) {
        var silent = !(cph[k] && cph[k].length);
        return '<button class="chunk bchunk' + (heard.indexOf(k) >= 0 ? ' on' : '') + (hl === k ? ' hl' : '') + '" data-k="' + k + '">' + esc(c) + (silent ? '<small>不发音</small>' : '') + '</button>';
      }).join('');
      Array.prototype.forEach.call(el('bchunks').children, function (b) { b.onclick = function () { tap(+b.getAttribute('data-k')); }; });
      el('blendAll').disabled = !(allHeard() || done);
    }
    function sayChunk(k, cb) {
      var keys = cph[k] || [];
      if (!keys.length) { if (cb) setTimeout(cb, 260); return 300; }
      var n = 0;
      (function step() {
        if (n >= keys.length) { if (cb) setTimeout(cb, 160); return; }
        sayPhon(keys[n++], function () { setTimeout(step, 140); });
      })();
      return 0;
    }
    function ready() {
      if (done) return;
      el('qnote').className = 'note good';
      el('qnote').textContent = '点 ② 合起来读';
      fx('ok');
    }
    function tap(k) {
      if (busy || done || seqBusy) return;
      if (heard.indexOf(k) < 0) heard.push(k);
      paint(k);
      sayChunk(k);
      setTimeout(function () { if (!busy && !done) paint(-1); }, 520);
      if (allHeard()) ready();
    }
    function playSeq(k) {
      if (done || k >= chunks.length) { seqBusy = false; if (!done) paint(-1); if (allHeard() && !done) ready(); return; }
      if (heard.indexOf(k) < 0) heard.push(k);
      paint(k);
      sayChunk(k, function () { playSeq(k + 1); });
    }
    function blendNow() {
      if (busy || !allHeard()) return; busy = true; done = true;
      paint(-1);
      Array.prototype.forEach.call(el('bchunks').children, function (b) { b.classList.add('ok'); });
      el('qnote').className = 'note good';
      el('qnote').textContent = w + ' = ' + chunks.join('-') + '，' + st.pet.name + '得到小礼物啦！';
      el('gift').innerHTML = '<span class="gift">' + gifts[i % gifts.length] + '</span>';
      sayWord(w);
      fx('ok'); cheer();
      CORE.touch(st, 'word', w, 'blend', true, D(), false); save();
      setTimeout(function () { say('u_praise'); }, 900);
      setTimeout(function () { i++; go(); }, 2600);
    }
    el('blendSeq').onclick = function () { if (busy || seqBusy) return; seqBusy = true; stop(); playSeq(0); };
    el('blendAll').onclick = function () { if (busy || !allHeard()) return; stop(); blendNow(); };
    paint(-1);
    setTimeout(function () { sayWord(w, true); }, 300);
  })();
}

/* 第四环节：宠物拆音实验室（先数有几个声音，再听音亮宝石，最后找对应字母） */
function runSeg(next) {
  var words = S.plan.segWords, i = 0;
  (function go() {
    if (i >= words.length) { coin(15, '完成拆音实验'); awardStep('seg'); return next(); }
    var w = words[i], o = CUR.words[w], phon = o.phon, chunks = o.chunks, cph = o.cphon || [];
    var n = phon.length, placed = 0, done = false, stg = 1, wrongCnt = 0;
    var others = [];
    Object.keys(CUR.words).forEach(function (x) { (CUR.words[x].chunks || []).forEach(function (c) { if (chunks.indexOf(c) < 0 && others.indexOf(c) < 0) others.push(c); }); });
    var bank = CORE.shuffle(chunks.map(function (c) { return { c: c }; }).concat(CORE.shuffle(others, CORE.hash(w + 'd')).slice(0, 2).map(function (c) { return { c: c }; })), CORE.hash(w + 'seg'));
    var nopts = CORE.options(n, [Math.max(2, n - 1), n, n + 1, n + 2].filter(function (x, k, a) { return a.indexOf(x) === k; }), 3, CORE.hash(w + 'cnt'));
    setPhase('拆音实验室', dots(i + 1, words.length));
    function paintGems(cnt) {
      /* 先不显示圆圈：答对之后再一颗一颗亮出来，避免圆圈数量直接暴露答案 */
      if (!cnt) { el('gems').innerHTML = ''; return; }
      var h = '';
      for (var k = 0; k < n; k++) h += '<span class="gem' + (k < cnt ? ' on' : '') + '">' + (k < cnt ? '💎' : '') + '</span>';
      el('gems').innerHTML = h;
    }
    function stage1() {
      stg = 1;
      el('stage').innerHTML = '<div class="center"><h1>💎 拆音实验室</h1>' +
        '<div class="sound"><button class="speaker" id="segPlay"><svg><use href="#vol"/></svg>听一听这个词</button><button class="soft" id="segSlow">慢慢听</button></div>' +
        '<p class="sub"><b>这个词里有几个声音？</b></p>' +
        '<div class="opts" id="cntOpts">' + nopts.map(function (x) { return '<button class="chunkbtn cntbtn" data-n="' + x + '">' + x + ' 个</button>'; }).join('') + '</div>' +
        '<div class="gems" id="gems"></div>' +
        '<div class="note" id="qnote"></div>' + navHtml() + '</div>';
      bindPause();
      paintGems(0);
      el('segPlay').onclick = function () { sayWord(w); };
      el('segSlow').onclick = function () { sayWord(w, true); };
      Array.prototype.forEach.call(el('cntOpts').children, function (b) {
        b.onclick = function () {
          if (stg !== 1) return;
          var x = +b.getAttribute('data-n');
          if (x !== n) {
            wrongCnt++; b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 600);
            fx('soft');
            el('qnote').className = 'note warn';
            el('qnote').textContent = wrongCnt >= 2 ? '慢慢听，一颗宝石一个声音' : '再听一遍，数一数';
            sayWord(w, true);
            return;
          }
          stg = 2; stop();
          Array.prototype.forEach.call(el('cntOpts').children, function (y) { y.disabled = true; });
          b.classList.add('ok');
          el('qnote').className = 'note good'; el('qnote').textContent = n + ' 个声音：';
          fx('ok');
          /* 一颗宝石一个声音：等上一个音素播完再亮下一颗（u、r 这类长音不会被切掉） */
          var gi = 0;
          (function gemStep() {
            if (stg !== 2) return;
            if (gi >= n) { setTimeout(function () { if (stg === 2) stage2(); }, 480); return; }
            var k = gi++;
            setTimeout(function () {
              if (stg !== 2) return;
              paintGems(k + 1); fx('gem');
              sayPhon(phon[k], function () { setTimeout(gemStep, 220); });
            }, k === 0 ? 480 : 0);
          })();
        };
      });
      setTimeout(function () { say('u_seg', function () { setTimeout(function () { if (stg === 1) sayWord(w, true); }, 200); }); }, 250);
    }
    function paintSlots() {
      var h = '';
      for (var k = 0; k < chunks.length; k++) h += '<span class="chunk' + (k < placed ? ' on' : ' blank') + '">' + (k < placed ? esc(chunks[k]) : '?') + '</span>';
      el('segSlots').innerHTML = h;
    }
    function stage2() {
      stg = 3;
      el('stage').innerHTML = '<div class="center"><h1>💎 找到对应的字母</h1>' +
        '<div class="sound"><button class="speaker" id="segPlay"><svg><use href="#vol"/></svg>再听一遍这个词</button><button class="soft" id="segSlow">慢慢听</button></div>' +
        '<div class="chunks" id="segSlots"></div>' +
        '<div class="opts" id="segBank">' + bank.map(function (b) { return '<button class="chunkbtn" data-c="' + esc(b.c) + '">' + esc(b.c) + '</button>'; }).join('') + '</div>' +
        '<div class="note" id="qnote">「' + esc(o.zh) + '」</div>' + navHtml() + '</div>';
      bindPause();
      paintSlots();
      el('segPlay').onclick = function () { sayWord(w); };
      el('segSlow').onclick = function () { sayWord(w, true); };
      setTimeout(function () { if (!done) sayWord(w, true); }, 300);
      Array.prototype.forEach.call(el('segBank').children, function (b) {
        b.onclick = function () {
          if (done || b.classList.contains('used')) return;
          var c = b.getAttribute('data-c');
          if (c !== chunks[placed]) {
            b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 600);
            fx('soft');
            el('qnote').className = 'note warn'; el('qnote').textContent = '不是第 ' + (placed + 1) + ' 个声音，再听一听';
            sayWord(w, true);
            return;
          }
          b.classList.add('used');
          var keys = cph[placed] || [];
          placed++; paintSlots();
          if (keys.length === 1) sayPhon(keys[0]); else if (keys.length > 1) saySeq(keys);
          el('qnote').className = 'note'; el('qnote').textContent = '';
          if (placed >= chunks.length) {
            done = true;
            Array.prototype.forEach.call(el('segSlots').children, function (x) { x.classList.add('ok'); });
            el('qnote').className = 'note good';
            el('qnote').textContent = w + ' = ' + chunks.join('-') + '，' + o.zh;
            CORE.touch(st, 'word', w, 'blend', true, D(), false); save();
            fx('ok'); cheer();
            setTimeout(function () { sayWord(w); }, 500);
            setTimeout(function () { say('u_praise'); }, 1200);
            setTimeout(function () { i++; go(); }, 2700);
          }
        };
      });
    }
    stage1();
  })();
}

/* 第六环节：听写小挑战（先写在本子上，再用屏幕键盘打出来检查） */
function runDictation(next) {
  var words = S.plan.dictation, i = 0;
  (function go() {
    if (i >= words.length) { coin(15, '完成听写挑战'); awardStep('dictation'); return next(); }
    var w = words[i], o = CUR.words[w], target = w, letters = target.split('');
    var sq = { typed: [], done: false, first: true, attempts: 0, hinted: false };
    setPhase('听写小挑战', dots(i + 1, words.length));
    var kb = [['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], ['z', 'x', 'c', 'v', 'b', 'n', 'm']]
      .map(function (row) { return '<div class="krow">' + row.map(function (c) { return '<button class="key" data-k="' + c + '">' + c + '</button>'; }).join('') + '</div>'; }).join('');
    el('stage').innerHTML = '<div class="center write"><h1>✍️ 听写小挑战</h1><p class="sub">先写在本子上，再打出来检查</p>' +
      '<div class="sound"><button class="speaker" id="play"><svg><use href="#vol"/></svg>再听一次</button><button class="soft" id="slow">慢慢听</button></div>' +
      '<div class="slots" id="slots"></div><div class="note" id="qnote"></div>' +
      '<div class="tools"><button class="soft" id="clearBtn">清空</button><button class="soft" id="backBtn">退格</button><button class="soft" id="revealBtn">看答案</button></div>' +
      '<div class="keys qwerty" id="kb">' + kb + '</div>' + navHtml() + '</div>';
    bindPause();
    function paint() {
      var h = '';
      for (var k = 0; k < letters.length; k++) {
        var ch = sq.typed[k] || '';
        h += '<div class="slotbox' + (ch ? ' filled' : '') + (k === sq.typed.length && !sq.done ? ' active' : '') + '">' + ch + '</div>';
      }
      el('slots').innerHTML = h;
    }
    function finish(ok, first) {
      sq.done = true; KQ = null;
      CORE.touch(st, 'word', w, 'spell', ok, D(), !!first); save();
      if (ok) track(true, 'spell');
      var row = '<div class="finish">' + (ok ? '' : '<button class="soft" id="copyBtn">跟着读一遍</button>') + '<button class="go" id="nextW">' + (i + 1 >= words.length ? '写完了<svg><use href="#arr"/></svg>' : '下一个词<svg><use href="#arr"/></svg>') + '</button></div>';
      el('stage').querySelector('.nav').insertAdjacentHTML('beforebegin', row);
      if (el('copyBtn')) el('copyBtn').onclick = function () { sayWord(w, true); };
      el('nextW').onclick = function () { stop(); i++; go(); };
    }
    function type(ch) {
      if (sq.done || sq.typed.length >= letters.length) return;
      sq.typed.push(ch); paint();
      if (sq.typed.length === letters.length) setTimeout(check, 180);
    }
    function back() { if (sq.done) return; sq.typed.pop(); paint(); }
    function check() {
      if (sq.done) return;
      var s = sq.typed.join('');
      if (s === target) {
        paint(); Array.prototype.forEach.call(el('slots').children, function (x) { x.classList.add('ok'); });
        el('qnote').className = 'note good';
        el('qnote').textContent = '写对啦！' + target + ' = ' + o.chunks.join('-') + '，' + o.zh;
        sayWord(target); fx('ok'); cheer();
        setTimeout(function () { say('u_praise'); }, 650);
        finish(true, sq.first);
      } else {
        sq.attempts++; sq.first = false;
        Array.prototype.forEach.call(el('slots').children, function (x, k) { if (sq.typed[k] !== letters[k]) x.classList.add('bad'); });
        fx('soft');
        el('qnote').className = 'note warn'; el('qnote').textContent = '再听一听，改一改';
        sayWord(target, true);
        if (sq.attempts >= 2 && !sq.hinted) {
          sq.hinted = true;
          el('qnote').textContent = '提示：' + o.chunks.join(' - ');
        }
        setTimeout(function () { if (!sq.done) { sq.typed = []; paint(); } }, 1000);
        if (sq.attempts >= 4) reveal(false);
      }
    }
    function reveal(byUser) {
      if (sq.done) return;
      sq.typed = letters.slice(); paint();
      Array.prototype.forEach.call(el('slots').children, function (x) { x.classList.add('ok'); });
      el('qnote').className = 'note ' + (byUser ? '' : 'warn');
      el('qnote').textContent = '答案是 ' + target + '（' + o.zh + '），照着写一遍、读一读';
      sayWord(target);
      finish(false, false);
    }
    KQ = { type: type, back: back, hint: function () { if (!sq.done) { sq.hinted = true; sq.first = false; el('qnote').textContent = '提示：' + o.chunks.join(' - '); } } };
    el('play').onclick = function () { sayWord(target); };
    el('slow').onclick = function () { sayWord(target, true); };
    el('clearBtn').onclick = function () { if (sq.done) return; sq.typed = []; paint(); };
    el('backBtn').onclick = back;
    el('revealBtn').onclick = function () { stop(); reveal(true); };
    Array.prototype.forEach.call(el('kb').querySelectorAll('.key'), function (b) { b.onclick = function () { type(b.getAttribute('data-k')); }; });
    paint();
    if (i === 0) setTimeout(function () { say('u_paper', function () { setTimeout(function () { if (!sq.done && !sq.typed.length) sayWord(w, true); }, 250); }); }, 250);
    else setTimeout(function () { sayWord(w, true); }, 300);
  })();
}

var CONF = { a: 'e', e: 'a', i: 'e', o: 'u', u: 'o', c: 'k', k: 'c', s: 'z', z: 's', sh: 'ch', ch: 'sh', th: 'f', ai: 'ee', ee: 'ea', oa: 'ow', ow: 'oa', igh: 'ie', ie: 'igh', ar: 'or', or: 'ar', er: 'ur', ir: 'ur', ur: 'er', oi: 'oy', oy: 'oi', ou: 'ow', aw: 'au', au: 'aw', ng: 'nk', nk: 'ng', all: 'aw', are: 'air', air: 'are', ear: 'air', ue: 'ew', ew: 'ue', oo: 'ue', ea: 'ee', oy_: 'oi' };
function petAttempt(w, wrong) {
  var o = CUR.words[w], ch = o.chunks.slice(), idx = -1;
  if (wrong) {
    var cand = [];
    ch.forEach(function (c, i) { if (CONF[c.toLowerCase()]) cand.push(i); });
    if (!cand.length) return { chunks: ch, idx: -1, wrong: false };
    idx = cand[CORE.hash(w + 'p') % cand.length];
    ch[idx] = CONF[ch[idx].toLowerCase()];
  }
  return { chunks: ch, idx: idx, wrong: wrong && idx >= 0 };
}

function runGame(next) {
  var words = S.plan.game, i = 0, label = '拼读游戏';
  (function go() {
    if (i >= words.length) { STAGE_TAP = null; coin(15, '完成拼读游戏'); awardStep('game'); return next(); }
    var w = words[i], o = CUR.words[w];
    var att = petAttempt(w, i % 2 === 0);
    var rounds = { stage: 0, fixed: false };
    function render() {
      setPhase(label, dots(i + 1, words.length));
      if (rounds.stage === 0) {
        STAGE_TAP = null;
        var disp = att.chunks.map(function (c, k) { return '<button class="petchunk" data-k="' + k + '">' + esc(c) + '</button>'; }).join(' ');
        el('stage').innerHTML = '<div class="center"><h1>今天我是小老师</h1><p class="sub">' + esc(st.pet.name) + ' 拼了一个词，请你帮它看看对不对</p>' +
          '<div class="petspell">' + disp + '</div>' +
          '<div class="note" id="qnote">点字母可以听一听；觉得拼错了就点「❌ 不对」</div>' +
          '<div class="sound"><button class="speaker" id="play"><svg><use href="#vol"/></svg>听一听这个词</button></div>' +
          '<div class="finish"><button class="go" id="yesBtn">✅ 对</button><button class="go" id="noBtn" style="background:#ffb3a0;color:#6a2a12;box-shadow:0 4px #e08a72">❌ 不对</button></div>' +
          navHtml() + '</div>';
        bindPause();
        el('play').onclick = function () { sayWord(w); };
        el('yesBtn').onclick = function () { judge(true); };
        el('noBtn').onclick = function () { judge(false); };
        Array.prototype.forEach.call(el('stage').querySelectorAll('.petchunk'), function (b) {
          b.onclick = function () {
            if (rounds.stage !== 0 || rounds.fixed) return;
            var k = +b.getAttribute('data-k'), keys = (o.cphon && o.cphon[k]) || [];
            b.classList.add('tapped'); setTimeout(function () { b.classList.remove('tapped'); }, 500);
            if (keys.length === 1) sayPhon(keys[0]); else if (keys.length > 1) saySeq(keys); else sayWord(w, true);
            setNote('这一块读「' + att.chunks[k] + '」。觉得拼错了，就点下面的「❌ 不对」哦～', '');
          };
        });
        setTimeout(function () { if (rounds.stage === 0 && !rounds.fixed) sayWord(w); }, 350);
      } else if (rounds.stage === 1) {
        el('stage').innerHTML = '<div class="center"><h1>哪一块拼错了？</h1>' +
          '<div class="note" id="qnote">点一点 ' + esc(st.pet.name) + ' 拼错的那一块字母</div>' +
          '<div class="chunks" style="margin-top:6px">' + att.chunks.map(function (c, k) { return '<button class="chunkbtn" data-k="' + k + '">' + esc(c) + '</button>'; }).join('') + '</div>' +
          '<div class="sound"><button class="speaker" id="play"><svg><use href="#vol"/></svg>再听一次</button><button class="soft" id="slow">慢慢听</button></div>' +
          navHtml() + '</div>';
        bindPause();
        el('play').onclick = function () { sayWord(w); }; el('slow').onclick = function () { sayWord(w, true); };
        STAGE_TAP = function (b) {
          if (rounds.stage !== 1) return;
          if (!b) { setNote('点一点拼错的那一块字母哦', 'warn'); return; }
          var k = +b.getAttribute('data-k');
          if (k === att.idx) {
            rounds.stage = 2; tapLock = Date.now(); render();
            try { coin(10, '帮' + st.pet.name + '解决问题'); } catch (err) { }
            return;
          }
          b.classList.add('bad', 'shake'); setTimeout(function () { b.classList.remove('bad', 'shake'); }, 650);
          fx('soft');
          setNote('这一块没错哦，再听一听这个词～', 'warn');
          sayWord(w, true);
        };
      } else if (rounds.stage === 2) {
        var right = o.chunks[att.idx];
        var cand = [right].concat(Object.keys(CONF).map(function (k) { return CONF[k]; }).filter(function (x) { return x !== right; }));
        var opts = CORE.options(right, cand.filter(function (x, k, a) { return a.indexOf(x) === k; }), 3, CORE.hash(w + 'fix'));
        el('stage').innerHTML = '<div class="center"><h1>帮它改对</h1>' +
          '<div class="note" id="qnote">「' + esc(o.zh) + '」这里应该填哪一块？</div>' +
          '<div class="chunks">' + att.chunks.map(function (c, k) { return '<span class="chunk' + (k === att.idx ? ' blank' : '') + '">' + (k === att.idx ? '?' : esc(c)) + '</span>'; }).join('') + '</div>' +
          '<div class="sound"><button class="speaker" id="play"><svg><use href="#vol"/></svg>听一听这个词</button></div>' +
          '<div class="opts" id="opts">' + opts.map(function (c) { return '<button class="chunkbtn" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' +
          navHtml() + '</div>';
        bindPause();
        el('play').onclick = function () { sayWord(w); };
        STAGE_TAP = function (b) {
          if (rounds.stage !== 2 || rounds.fixed) return;
          if (!b) { setNote('点一点下面正确的字母块哦', 'warn'); return; }
          var c = b.getAttribute('data-c'); if (c === null) return;
          if (c === right) {
            rounds.fixed = true; b.classList.add('ok');
            setNote('改对啦！' + w + ' = ' + o.chunks.join('-') + '，' + o.zh, 'good');
            CORE.touch(st, 'word', w, 'blend', true, D(), true); save(); track(true, 'blend');
            sayWord(w); fx('ok'); cheer();
            setTimeout(function () { say('u_great'); }, 650);
            setTimeout(function () { i++; rounds.stage = 0; rounds.fixed = false; go(); }, 1800);
          } else {
            b.classList.add('bad', 'shake'); setTimeout(function () { b.classList.remove('bad', 'shake'); }, 650);
            fx('soft');
            setNote('再听一听，' + esc(st.pet.name) + ' 需要的是「' + esc(o.zh) + '」里的声音', 'warn');
            sayWord(w, true);
          }
        };
      }
    }
    function judge(saidRight) {
      if (rounds.fixed) return;
      stop();
      if (!att.wrong) {
        if (saidRight) {
          rounds.fixed = true; flash('小老师真仔细 +10 金币'); S.coins += 10; st.coins += 10; save(); el('coins').textContent = st.coins;
          CORE.touch(st, 'word', w, 'blend', true, D(), true); save(); track(true, 'blend');
          el('qnote').className = 'note good'; el('qnote').textContent = '没错！' + st.pet.name + ' 拼对了：' + w + '，' + o.zh;
          sayWord(w); fx('ok'); cheer();
          setTimeout(function () { i++; go(); }, 1500);
        } else {
          el('qnote').className = 'note warn'; el('qnote').textContent = '其实 ' + st.pet.name + ' 这次拼对啦，再读一读：' + o.chunks.join('-');
          sayWord(w, true);
        }
      } else {
        if (saidRight) {
          el('qnote').className = 'note warn'; el('qnote').textContent = '再仔细听一听「' + o.zh + '」，有一块好像不太对哦～';
          sayWord(w, true);
        } else {
          coin(5, '主动纠错'); rounds.stage = 1; render(); sayWord(w, true);
        }
      }
    }
    render();
  })();
}

function runSpell(next) {
  var words = S.plan.spell, i = 0;
  (function go() {
    if (i >= words.length) { coin(20, '完成听音拼写'); awardStep('spell'); return next(); }
    var q = prepareQ({ t: 'spell', kind: 'word', w: words[i] });
    renderQuestion(q, {
      phase: '听音拼写', idx: i + 1, total: words.length, onDone: function (ok, first) {
        record(q, ok, first); track(ok, 'spell'); if (!ok) fx('soft'); i++; go();
      }
    });
  })();
}

function runSentence(next) {
  var text = S.plan.sentence, words = text.replace(/[.,!?]/g, '').split(/\s+/), day = D(), done = false, pos = 0;
  setPhase('句子阅读', dots(1, 1));
  var chips = words.map(function (w, i) { return '<button class="wchip" data-i="' + i + '">' + esc(w) + '</button>'; }).join('');
  var shuf = CORE.shuffle(words.map(function (w, i) { return i; }), CORE.hash(text));
  var bank = shuf.map(function (i) { return '<button class="wchip" data-i="' + i + '">' + esc(words[i]) + '</button>'; }).join('');
  el('stage').innerHTML = '<div class="center"><h1>读一读这个句子</h1><div class="sent" id="sent">' + chips + '</div><p class="sentzh">' + esc(S.plan.szh || '') + '</p>' +
    '<div class="sound"><button class="speaker" id="play"><svg><use href="#vol"/></svg>听句子</button><button class="soft" id="slow">慢慢听</button></div>' +
    '<div class="chips" id="bank">' + bank + '</div><div class="note" id="qnote"></div>' + navHtml() + '</div>';
  bindPause();
  el('play').onclick = function () { say('s_' + day); };
  el('slow').onclick = function () { say('ss_' + day); };
  Array.prototype.forEach.call(el('sent').children, function (b) { b.onclick = function () { var w = b.textContent.toLowerCase(); if (CUR.words[w] && w !== 'a') sayWord(w); }; });
  function reset() { pos = 0; Array.prototype.forEach.call(el('bank').children, function (b) { b.classList.remove('used', 'bad'); }); Array.prototype.forEach.call(el('sent').children, function (b) { b.style.opacity = '.3'; }); el('sent').classList.remove('hl'); }
  reset();
  Array.prototype.forEach.call(el('bank').children, function (b) {
    b.onclick = function () {
      if (done || b.classList.contains('used')) return;
      var i = +b.getAttribute('data-i');
      if (i === pos) {
        b.classList.add('used'); el('sent').children[pos].style.opacity = '1'; pos++;
        var w = words[i].toLowerCase(); if (CUR.words[w] && w !== 'a') sayWord(w);
        el('qnote').className = 'note good'; el('qnote').textContent = '第 ' + pos + ' 个词对啦！';
        if (pos === words.length) {
          done = true; el('qnote').className = 'note good'; el('qnote').textContent = '句子拼好啦！跟着读一遍：' + text;
          say('s_' + day); coin(10, '完成句子阅读'); track(true); awardStep('sentence'); fx('ok'); cheer();
          setTimeout(function () { next(); }, 2600);
        }
      } else {
        b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 600);
        el('qnote').className = 'note warn'; el('qnote').textContent = '下一个词是「' + words[pos] + '」哦，再找找看';
        sayWord(words[pos].toLowerCase());
      }
    };
  });
  setTimeout(function () { say('s_' + day); }, 400);
}

/* 短文阅读（每个阶段末 1 篇）：听全文 → 找一找目标词 → 听写一句 */
function runPassage(next) {
  var P = S.plan.passage, day = D(), done = false, found = {}, nFound = 0;
  var ipa = '';
  if (P.find.phon) { for (var id in CUR.items) if (CUR.items[id].phon.length === 1 && CUR.items[id].phon[0] === P.find.phon) { ipa = CUR.items[id].ipa; break; } }
  function isT(w) {
    var o = CUR.words[w]; if (!o) return false;
    if (P.find.tricky) return !!o.tricky && w.length >= 3;
    return (o.phon || []).indexOf(P.find.phon) >= 0;
  }
  var targets = [];
  P.sentences.forEach(function (s) {
    s.replace(/[.,!?]/g, '').split(/\s+/).forEach(function (t) { var w = t.toLowerCase(); if (isT(w) && targets.indexOf(w) < 0) targets.push(w); });
  });
  setPhase('短文阅读', dots(1, 2));
  var lines = P.sentences.map(function (s) {
    return '<div class="pline">' + s.replace(/[.,!?]/g, '').split(/\s+/).map(function (t) {
      var w = t.toLowerCase();
      return '<button class="pword" data-w="' + w + '">' + esc(dw(w)) + '</button>';
    }).join(' ') + '</div>';
  }).join('');
  var task = P.find.tricky ? '找出短文里的高频词（3 个字母以上）' : '找出有 ' + ipa + ' 声音的词';
  el('stage').innerHTML = '<div class="center"><h1>📖 ' + esc(P.title) + '</h1>' +
    '<div class="sound"><button class="speaker" id="pAll"><svg><use href="#vol"/></svg>听全文</button><button class="soft" id="pSlow">慢慢听</button></div>' +
    '<div class="psg" id="psg">' + lines + '</div>' +
    '<p class="sub">' + task + '：找到 <b id="fc">0</b> / ' + targets.length + '</p>' +
    '<div class="note" id="qnote">点一点单词听发音</div>' +
    '<div class="nav"><button class="soft" id="pauseBtn">今天先到这里</button><button class="go" id="goDict" disabled>去听写<svg><use href="#arr"/></svg></button></div></div>';
  bindPause();
  function playAll(slow) {
    var i = 0;
    (function go() {
      if (i >= P.sentences.length) return;
      var k = (slow ? 'ps_' : 'p_') + day + '_' + i; i++;
      say(k, function () { setTimeout(go, 240); });
    })();
  }
  el('pAll').onclick = function () { playAll(false); };
  el('pSlow').onclick = function () { playAll(true); };
  Array.prototype.forEach.call(el('psg').querySelectorAll('.pword'), function (b) {
    b.onclick = function () {
      if (done) return;
      var w = b.getAttribute('data-w');
      if (CUR.words[w]) sayWord(w);
      if (found[w]) return;
      if (targets.indexOf(w) >= 0) {
        found[w] = 1; nFound++; fx('ok'); cheer();
        Array.prototype.forEach.call(el('psg').querySelectorAll('.pword[data-w="' + w + '"]'), function (x) { x.classList.add('found'); });
        el('fc').textContent = nFound;
        el('qnote').className = 'note good';
        el('qnote').textContent = nFound >= targets.length ? '全部找到啦！' + targets.length + ' 个词' : '找到 ' + nFound + ' / ' + targets.length + ' 个';
        if (nFound >= targets.length) { done = true; el('goDict').disabled = false; }
      } else {
        b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 600);
        fx('soft');
        el('qnote').className = 'note warn';
        el('qnote').textContent = P.find.tricky ? '这个词不是要我们找的高频词哦' : '这个词里没有 ' + ipa + ' 哦';
      }
    };
  });
  el('goDict').onclick = function () { if (!done) return; dictStage(); };

  function dictStage() {
    stop();
    setPhase('短文听写', dots(2, 2));
    var idx = P.dict, sent = P.sentences[idx];
    el('stage').innerHTML = '<div class="center"><h1>✍️ 听写一句</h1><p class="sub">先写在本子上，再对答案</p>' +
      '<div class="sound"><button class="speaker" id="dPlay"><svg><use href="#vol"/></svg>听这一句</button><button class="soft" id="dSlow">慢慢听</button></div>' +
      '<div class="note" id="qnote">这一句来自《' + esc(P.title) + '》</div>' +
      '<div class="pdicsent" id="dAns" hidden>' + esc(sent) + '</div>' +
      '<div class="nav"><button class="soft" id="pauseBtn">今天先到这里</button><button class="soft" id="dShow">对答案</button><button class="go" id="dDone">完成<svg><use href="#arr"/></svg></button></div></div>';
    bindPause();
    el('dPlay').onclick = function () { say('p_' + day + '_' + idx); };
    el('dSlow').onclick = function () { say('ps_' + day + '_' + idx); };
    el('dShow').onclick = function () {
      el('dAns').hidden = false;
      el('qnote').className = 'note good'; el('qnote').textContent = '对照一下，写对了吗？再读一遍吧';
    };
    el('dDone').onclick = function () { stop(); coin(10, '完成短文阅读'); track(true); awardStep('passage'); next(); };
    setTimeout(function () { say('ps_' + day + '_' + idx); }, 350);
  }
}

function runReward(next) {
  var day = S.plan.day, lvBefore = CORE.level(st), sgB = CORE.stageOf(lvBefore);
  var early = !!S.early;
  var carry = [];
  if (early && S.plan.new.length > S.learnDone) carry = S.plan.new.slice(S.learnDone);
  if (!early) { S.coins += 20; st.coins += 20; }
  /* 全勤宝箱：集齐今天所有环节徽章（没提前结束） */
  var stepKs = S.steps.filter(function (s) { return s.k !== 'reward' && s.k !== 'free'; }).map(function (s) { return s.k; });
  var chest = !early && stepKs.length > 0 && stepKs.every(function (k) { return (S.badges || []).indexOf(k) >= 0; });
  if (chest) { S.coins += 30; st.coins += 30; }
  var assess = S.plan.assess ? { see: S.acc.see, hear: S.acc.hear, blend: S.acc.blend, spell: S.acc.spell } : null;
  var res = CORE.finishDay(st, day, { title: S.plan.title, coins: S.coins, n: S.n, ok: S.ok, ms: Date.now() - S.t0, early: early, carry: carry, acc: S.acc, assess: assess });
  if (S.plan.assess) { st.assess[day] = assess; }
  save();
  S.res = res;
  paintPet(true);
  setPhase('宠物奖励', dots(1, 1));
  var acc = S.n ? Math.round(S.ok / S.n * 100) : 0;
  var rows = '<div class="rrow"><span>今天的题目</span><span>' + S.n + ' 题，答对 ' + S.ok + ' 题（' + acc + '%）</span></div>' +
    (S.bestCombo >= 3 ? '<div class="rrow"><span>最高连对</span><span>🔥 ' + S.bestCombo + ' 题</span></div>' : '') +
    '<div class="rrow"><span>获得金币</span><span>+' + S.coins + '（共 ' + st.coins + ' 枚）</span></div>' +
    (chest ? '<div class="rrow"><span>🎁 全勤宝箱</span><span>+30（集齐今天所有徽章）</span></div>' : '') +
    '<div class="rrow"><span>' + esc(st.pet.name) + '的等级</span><span>Lv.' + res.after + ' · ' + res.stageAfter.name + '</span></div>' +
    '<div class="rrow"><span>用时</span><span>' + Math.max(1, Math.round((Date.now() - S.t0) / 60000)) + ' 分钟</span></div>';
  var extra = '';
  /* 今日徽章墙 */
  if (stepKs.length) {
    var BI = { wake: '☀️', learn: '🔤', blend: '✨', seg: '💎', spell: '⌨️', dictation: '✍️', game: '👩‍🏫', sentence: '📖', passage: '📖', assess: '🏆' };
    var BN = { wake: '起床', learn: '新声', blend: '合成', seg: '拆音', spell: '拼写', dictation: '听写', game: '小老师', sentence: '句子', passage: '短文', assess: '评估' };
    var bh = stepKs.map(function (k) { var got = (S.badges || []).indexOf(k) >= 0; return '<span class="badge-item' + (got ? ' on' : '') + '">' + (BI[k] || '⭐') + '<small>' + (BN[k] || '') + '</small></span>'; }).join('');
    extra += '<p class="sub" style="margin-top:10px">🎖️ 今天收集的徽章 ' + (S.badges || []).length + ' / ' + stepKs.length + (chest ? ' · 全勤宝箱已打开！' : '') + '</p><div class="badges">' + bh + '</div>';
  }
  /* 今日单词卡片 */
  var tw = S.plan.todayWords || [];
  if (tw.length) {
    extra += '<p class="sub" style="margin-top:10px">今天的单词</p><div class="wordchips" id="rewardWords">' + tw.map(function (w) { return '<button class="wchip" data-w="' + w + '">' + esc(dw(w)) + '</button>'; }).join('') + '</div>';
  }
  if (early) extra += '<p class="note warn">今天先学到这里，没学完的新知识下次会先补上，放心休息吧～</p>';
  if (res.up) {
    extra += '<p class="note good">🎉 升级啦！Lv.' + res.before + ' → Lv.' + res.after + '（' + res.stageAfter.name + '）</p>';
    if (res.stageAfter.key !== res.stageBefore.key) extra += '<p class="note good">✨ ' + esc(st.pet.name) + '进入了「' + res.stageAfter.name + '」！' + ({ hatch: '蛋壳裂开了，它探出了小脑袋！', baby: '它长大了一点，开始学你说话啦！', grow: '它长高啦，可以陪你跑跑跳跳了！', explore: '它戴上了探险小围巾，想去看看更大的世界！', magic: '哇！它长出了闪闪发光的翅膀！', evo: '它进化成了更厉害的样子！', grad: '毕业啦！它戴上了毕业帽！' }[res.stageAfter.key] || '') + '</p>';
  }
  if (S.plan.assess) {
    var ar = CORE.assessResult(day, assess);
    var names = { see: '看字母选音', hear: '听音选字母', blend: '拼读单词', spell: '听音拼写' };
    var tr = ['see', 'hear', 'blend', 'spell'].map(function (ab) { var x = ar.parts[ab]; return '<div class="rrow"><span>' + names[ab] + '</span><span>' + x.ok + '/' + x.n + '（' + Math.round(x.rate * 100) + '%）' + (x.pass ? ' ✅ 达标' : ' 🌱 继续练习') + '</span></div>'; }).join('');
    extra += '<div style="margin-top:14px"><h3 style="text-align:center">综合评估结果</h3>' + tr + '<p class="note ' + (ar.allPass ? 'good' : '') + '" style="text-align:center">' + (ar.allPass ? '太棒了，全部达标！' : '没达标也没关系，接下来会增加巩固练习，不是惩罚哦。') + '</p></div>';
  }
  if (day === 1) extra += '<p class="note" style="text-align:center">入学观察正确率 ' + acc + '%</p>';
  var grad = day === TOTAL;
  if (grad) extra += '<div class="cert"><h2>毕业证书</h2><p>兹证明 <b>' + esc(st.pet.name) + '</b> 的小老师</p><p>已完成《小狐拼读 · 我的魔法宠物学院》全部 ' + TOTAL + ' 天课程</p><p>共获得金币 <b>' + (st.coins + st.spent) + '</b> 枚</p></div>';
  el('stage').innerHTML = '<div class="center"><h1>' + (grad ? '🎓 毕业啦！' : early ? '今天先到这里' : '今天的学习完成啦！') + '</h1><p class="sub">' + (grad ? '你和' + esc(st.pet.name) + '一起走完了 ' + TOTAL + ' 天！' : 'Day ' + day + ' · ' + esc(S.plan.title)) + '</p>' + rows + extra +
    '<div class="finish"><button class="soft" id="rewardShop">🎀 去装扮小屋</button><button class="go" id="doneBtn">' + (grad ? '回到小屋' : '完成，回到小屋') + '<svg><use href="#arr"/></svg></button></div></div>';
  el('rewardShop').onclick = function () { stop(); shopMsg = ''; shopModal(); };
  el('doneBtn').onclick = function () { stop(); next(); };
  var rw = el('rewardWords');
  if (rw) Array.prototype.forEach.call(rw.children, function (b) { b.onclick = function () { sayWord(b.getAttribute('data-w')); }; });
  if (!early) { say('u_great'); talk(chest ? '今天的徽章全收齐啦！宝箱里是奖励哦～' : '今天辛苦啦！金币和成长都记下来了～'); }
  if (grad) { say('u_hatch'); talk('谢谢你教我，我们毕业啦！'); }
}

function endEarly() {
  if (!S) return; stop(); KQ = null;
  S.early = true;
  var day = S.plan.day, lvBefore = CORE.level(st), sgB = CORE.stageOf(lvBefore);
  var carry = S.plan.new.slice(S.learnDone);
  var assess = S.plan.assess ? { see: S.acc.see, hear: S.acc.hear, blend: S.acc.blend, spell: S.acc.spell } : null;
  CORE.finishDay(st, day, { title: S.plan.title, coins: S.coins, n: S.n, ok: S.ok, ms: Date.now() - S.t0, early: true, carry: carry, acc: S.acc, assess: assess });
  save(); paintPet();
  home('今天先学到这里，已经得到 ' + S.coins + ' 枚金币，' + (carry.length ? '还有 ' + carry.length + ' 个新声音下次先学。' : '下次继续哦。'));
}

function startFree() {
  var D = TOTAL, qs = [];
  var pool = taughtItems(TOTAL);
  var sh = CORE.shuffle(pool, Date.now() % 99991).slice(0, 4);
  sh.forEach(function (id) { qs.push({ t: 'see', kind: 'item', id: id }); qs.push({ t: 'hear', kind: 'item', id: id }); });
  var ws = CORE.shuffle(Object.keys(CUR.words), Date.now() % 7777).slice(0, 2);
  ws.forEach(function (w) { qs.push({ t: 'blend', kind: 'word', w: w }); qs.push({ t: 'spell', kind: 'word', w: w }); });
  S = { plan: { day: TOTAL, title: '自由复习', stage: 6, stageName: '', new: [], review: qs, game: [], spell: [], sentence: null, sw: [], rule: null, passage: null, assess: false, carry: [], demo: false, free: true }, coins: 0, n: 0, ok: 0, acc: { see: { n: 0, ok: 0 }, hear: { n: 0, ok: 0 }, blend: { n: 0, ok: 0 }, spell: { n: 0, ok: 0 } }, t0: Date.now(), learnDone: 0, steps: [], si: 0, res: null };
  var i = 0;
  S.steps = [{ k: 'free', label: '自由复习', fn: function (next) { (function go() { if (i >= qs.length) { return next(); } var q = prepareQ(qs[i]); renderQuestion(q, { phase: '自由复习', idx: i + 1, total: qs.length, onDone: function (ok) { i++; go(); } }); })(); } }];
  runStep();
}

/* ---------------- 弹窗 ---------------- */
function openModal(title, html) { el('mt').textContent = title; el('body').innerHTML = html; el('overlay').hidden = false; }
function closeModal() { el('overlay').hidden = true; shopMsg = ''; stop(); }

/* 课程大纲：全部天数一览，点任意一天即可从那一课开始 */
function outlineModal() {
  var cur = st.day, html = '<p class="sub">' + TOTAL + ' 天 · 6 个阶段 · 每天 20～25 分钟。点任意一天，就能从那一课开始学习（学完后会接着进入下一天）。打 ✓ 的是已经学过的日子。</p><div class="outline">';
  for (var s = 1; s <= 6; s++) {
    var ds = CUR.days.filter(function (d) { return d.stage === s; });
    if (!ds.length) continue;
    html += '<div class="ostage">第 ' + s + ' 阶段 · ' + esc(CUR.stages[s]) + '（Day ' + ds[0].d + '～' + ds[ds.length - 1].d + '）</div>';
    ds.forEach(function (d) {
      var isTest = d.d === 20 || d.d === TOTAL;
      var tag = isTest ? '<span class="otag test">综合评估</span>' : (d.passage ? '<span class="otag new">短文</span>' : (d.new && d.new.length ? '<span class="otag new">新声音</span>' : (d.rule ? '<span class="otag">规律</span>' : '<span class="otag">拼读练习</span>')));
      var detail;
      if (d.new && d.new.length) {
        detail = '新学 ' + d.new.map(function (id) { var it = CUR.items[id]; return it ? it.g : id; }).join(' ') + ' · 例词 ' + d.words.slice(0, 3).join(' ');
      } else if (d.rule) {
        detail = d.rule.title + ' · 例词 ' + d.words.slice(0, 3).join(' ');
      } else {
        detail = '例词 ' + d.words.slice(0, 4).join(' ');
      }
      if (d.passage) detail = '📖 ' + d.passage.title + ' · ' + detail;
      var cls = 'orow' + (d.d === cur ? ' cur' : '') + (st.days[d.d] ? ' done' : '');
      html += '<button class="' + cls + '" data-d="' + d.d + '"><span class="od">Day ' + d.d + '</span><span class="ot">' + esc(d.title) + (st.days[d.d] ? ' ✓' : '') + '<small>' + esc(detail) + '</small></span>' + tag + '</button>';
    });
  }
  html += '</div>';
  openModal('📋 课程大纲（' + TOTAL + ' 天）', html);
  Array.prototype.forEach.call(el('body').querySelectorAll('[data-d]'), function (b) {
    b.onclick = function () {
      var d = +b.getAttribute('data-d');
      st.day = d; save(); closeModal(); home();
      flash('已切换到 Day ' + d + '，点「开始今天的学习」吧');
    };
  });
}

var shopMsg = '';
var SHOP_IC = { ribbon: '🎀', flower: '🌸', glasses: '👓', scarf: '🧣', hat: '🧢', clip: '⭐', crown: '👑', bag: '🎒', wand: '🪄', headphones: '🎧', cape: '🧥', wings: '🦋', halo: '😇' };
function shopModal() {
  var lv = CORE.level(st), sg = CORE.stageOf(lv), kind = st.pet.kind;
  var pet = CORE.PETS.filter(function (x) { return x.id === kind; })[0] || CORE.PETS[0];
  var up = CORE.upOf(st, kind), MAX = CORE.UP_COST.length, cost = CORE.upNext(st, kind);
  var pips = '';
  for (var k = 0; k < MAX; k++) pips += '<i class="pip' + (k < up ? ' on' : '') + '"></i>';
  var upLine = up >= MAX ? '已经满阶啦，' + esc(st.pet.name) + '的样子最厉害！' : '下一阶：' + esc(up + 1 === MAX && pet.up9 ? pet.up9 : pet.up) + '（第 ' + (up + 1) + ' / ' + MAX + ' 阶）';
  var upBtn = up >= MAX ? '<button class="soft" disabled>已满阶</button>' : '<button class="go" id="upBtn">' + (cost === 0 ? '免费进阶' : '进阶 · ' + cost + ' 金币') + '</button>';
  var grid = CORE.SHOP.map(function (it) {
    var own = CORE.owned(st, it.id), wn = CORE.worn(st, it.id), ow = own && !wn ? CORE.wornOwner(st, it.id) : null;
    var tip = '', btn;
    if (!own) btn = '<button class="go" data-b="' + it.id + '">' + (it.price === 0 ? '免费领取' : it.price + ' 金币') + '</button>';
    else if (wn) btn = '<button class="soft" data-w="' + it.id + '">取下</button>';
    else if (ow) {
      var op = CORE.PETS.filter(function (x) { return x.id === ow; })[0];
      tip = '<small class="owner">' + esc(op ? op.name : ow) + '戴着</small>';
      btn = '<button class="go" data-w="' + it.id + '">给' + esc(st.pet.name) + '戴</button>';
    } else btn = '<button class="go" data-w="' + it.id + '">戴上</button>';
    return '<div class="shopitem' + (own ? ' owned' : '') + (wn ? ' worn' : '') + '"><span class="ic">' + (SHOP_IC[it.id] || '⭐') + '</span>' + it.name + tip + btn + '</div>';
  }).join('');
  var picks = CORE.PETS.map(function (p) {
    var wn = (CORE.wornBy(st, p.id) || []).length;
    return '<button class="' + (st.pet.kind === p.id ? 'sel' : '') + '" data-k="' + p.id + '">' + p.name + '<small>' + CORE.upOf(st, p.id) + ' / ' + MAX + ' 阶' + (wn ? ' · 戴' + wn + '件' : '') + '</small></button>';
  }).join('');
  var left = CORE.feedLeft(st), love = st.love || 0;
  var feedBtn = '<button class="soft" id="feedBtn"' + (left <= 0 ? ' disabled' : '') + '>🍪 喂零食（' + CORE.FEED_COST + ' 金币）· 今天还能喂 ' + left + ' 次</button>';
  var preview = '<div class="shoppet"><div class="shopstage" id="shopPet">' + petSVG(st.pet) + '</div>' +
    '<div class="shopmeta"><b id="shopPetName">' + esc(st.pet.name) + '</b> <span>Lv.' + lv + ' · ' + sg.name + ' · 进阶 ' + up + ' / ' + MAX + '</span></div></div>';
  openModal('装扮小屋', preview +
    '<p class="sub">金币：<b id="shopCoins">' + st.coins + '</b> 枚 · 亲密度 ❤️ ' + love + (shopMsg ? ' · <span class="note good" id="shopMsg" style="display:inline">' + esc(shopMsg) + '</span>' : '') + '</p>' +
    '<div class="upbox"><div class="uphead"><b>✨ ' + pet.name + '的进阶</b><span>' + up + ' / ' + MAX + ' 阶</span></div><div class="pips">' + pips + '</div>' +
    '<p class="upsub">' + upLine + '</p><div class="finish">' + upBtn + '</div></div>' +
    '<h3>🎀 装扮</h3><div class="shopgrid">' + grid + '</div>' +
    '<div class="finish">' + feedBtn + '</div>' +
    '<h3>🐾 选择宠物伙伴</h3><div class="petpick">' + picks + '</div>' +
    '<p><label>它的英文名或小名：<input id="petnameIn" value="' + esc(st.pet.name) + '" maxlength="8" style="font:inherit;padding:8px 12px;border-radius:12px;border:2px solid #c8ded4;width:150px"></label> <button class="go smallbtn" id="saveName">保存名字</button></p>' +
    '<p><small>每只宠物有自己的进阶（0～' + MAX + ' 阶）和自己的穿戴，越往后越贵；换宠物不会清空别的宠物的进阶。每件装扮同一时间只能给一只宠物戴，给另一只戴时会自动从原来那只身上取下。装扮和进阶只是好玩，不会影响学习内容，答错也不会扣金币。</small></p>');
  function refresh(msg) { shopMsg = msg || ''; save(); paintPet(); shopModal(); }
  if (el('upBtn')) el('upBtn').onclick = function () {
    if (CORE.upBuy(st, kind)) {
      fx('ok'); cheer();
      refresh('进阶成功！' + st.pet.name + ' 现在 ' + CORE.upOf(st, kind) + ' 阶啦');
    } else refresh('金币还不够，再学几天就能进阶啦');
  };
  el('feedBtn').onclick = function () {
    if (CORE.feedBuy(st)) { fx('ok'); refresh('好吃！亲密度 +1'); talk('好吃！谢谢你～'); }
    else if (CORE.feedLeft(st) <= 0) refresh('今天已经喂饱啦，明天再来吧');
    else refresh('金币还不够，先去学习攒金币吧');
  };
  Array.prototype.forEach.call(el('body').querySelectorAll('[data-b]'), function (b) {
    b.onclick = function () {
      var id = b.getAttribute('data-b');
      if (CORE.buy(st, id)) { var nm = (CORE.SHOP.filter(function (x) { return x.id === id; })[0] || {}).name || ''; refresh('买到啦：' + nm + '！点「戴上」试试看'); }
      else refresh('金币还不够，继续学习就能攒到啦');
    };
  });
  Array.prototype.forEach.call(el('body').querySelectorAll('[data-w]'), function (b) {
    b.onclick = function () {
      var id = b.getAttribute('data-w'), was = CORE.worn(st, id), ow = CORE.wornOwner(st, id);
      CORE.wear(st, id);
      var nm = (CORE.SHOP.filter(function (x) { return x.id === id; })[0] || {}).name || '';
      if (was) refresh('已取下' + nm);
      else if (ow && ow !== st.pet.kind) {
        var op = CORE.PETS.filter(function (x) { return x.id === ow; })[0];
        refresh('已从' + (op ? op.name : ow) + '那里取下，给' + st.pet.name + '戴上' + nm + '啦');
      } else refresh('已戴上' + nm);
    };
  });
  Array.prototype.forEach.call(el('body').querySelectorAll('[data-k]'), function (b) {
    b.onclick = function () {
      var k = b.getAttribute('data-k'); st.pet.kind = k;
      var p = CORE.PETS.filter(function (x) { return x.id === k; })[0];
      if (p && (st.pet.name === '栗栗' || CORE.PETS.some(function (x) { return x.dname === st.pet.name; }))) st.pet.name = p.dname;
      refresh(p ? '换成' + p.name + '啦！' : '');
    };
  });
  function saveName() {
    var v = el('petnameIn').value.trim();
    if (!v) { refresh('名字不能是空的哦，再想一个吧'); return; }
    st.pet.name = v.slice(0, 8);
    refresh('名字保存好啦：' + st.pet.name);
    talk('我叫' + st.pet.name + '，记住我啦！');
  }
  el('saveName').onclick = saveName;
  el('petnameIn').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); saveName(); } };
}

var PHON_GROUPS = [
  ['单个字母音', ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'r', 's', 't', 'u', 'v', 'w', 'y', 'z']],
  ['组合音', ['sh', 'ch', 'th', 'thv', 'ng', 'ai', 'ee', 'igh', 'oa', 'ow', 'oi', 'oo_long', 'oo_short', 'ar', 'ur', 'aw', 'air', 'ear']]
];
var PHON_LABEL = { thv: 'th · this', oo_short: 'oo · book', oo_long: 'oo · moon', ow: 'ow · cow', ai: 'ai · rain', ee: 'ee · tree', igh: 'igh · night', oa: 'oa · boat', oi: 'oi · coin', ar: 'ar · car', ur: 'ur · bird', aw: 'aw · saw', air: 'air · hair', ear: 'ear · hear' };
function soundModal() {
  var html = '';
  PHON_GROUPS.forEach(function (g) {
    html += '<h3>' + g[0] + '</h3><div class="phonlib">' + g[1].map(function (k) {
      var ex = ''; for (var id in CUR.items) { if (CUR.items[id].phon[0] === k && CUR.items[id].phon.length === 1) { ex = CUR.items[id].words[0]; break; } }
      return '<button data-p="' + k + '">' + esc(PHON_LABEL[k] || k) + '<small>' + (ex ? esc(ex) : '&nbsp;') + '</small></button>';
    }).join('') + '</div>';
  });
  html += '<p><small>点一点就能单独听这个声音。语音来源：Phonicademy — phonicademy.com（部分英式元音由英式朗读音频中截取；/l/ 采用 boringacademy.com 的亮 l 示范音频）。每天学习时，背景里没有音乐干扰，听声音更清楚。</small></p>';
  openModal('声音小课堂', html);
  Array.prototype.forEach.call(el('body').querySelectorAll('[data-p]'), function (b) { b.onclick = function () { sayPhon(b.getAttribute('data-p')); }; });
}

function parentModal() {
  openModal('家长入口', '<p>请家长回答：<b>6 × 7 = ?</b></p><div class="opts" id="gate"><button class="opt" data-a="36">36</button><button class="opt" data-a="42">42</button><button class="opt" data-a="48">48</button><button class="opt" data-a="40">40</button></div><p class="note" id="gnote"></p>');
  Array.prototype.forEach.call(el('gate').children, function (b) {
    b.onclick = function () { if (b.getAttribute('data-a') === '42') parentPanel(); else { el('gnote').className = 'note warn'; el('gnote').textContent = '答案不对，再算一算～'; } };
  });
}

function parentPanel() {
  var D = st.day, lv = CORE.level(st), html = '';
  /* 1 报告 */
  var lastDay = 0; for (var k in st.days) lastDay = Math.max(lastDay, +k);
  html += '<h3>📋 学习报告</h3>';
  if (!lastDay) html += '<p>还没有完成的学习日。今天开始 Day 1 的入学观察吧！</p>';
  else {
    var r = st.days[lastDay];
    var names = { see: '看字母说音', hear: '听音选字母', blend: '拼读单词', spell: '听音拼写' };
    var tr = ['see', 'hear', 'blend', 'spell'].map(function (ab) { var x = r.acc[ab]; return x && x.n ? '<div class="rrow"><span>' + names[ab] + '</span><span>' + x.ok + '/' + x.n + '（' + Math.round(x.ok / x.n * 100) + '%）</span></div>' : ''; }).join('');
    html += '<p><b>Day ' + lastDay + ' · ' + esc(r.title) + '</b>　' + esc(r.date) + (r.early ? '（提前结束）' : '') + '</p><div class="rrow"><span>题目 / 正确率</span><span>' + r.ok + '/' + r.n + '（' + (r.n ? Math.round(r.ok / r.n * 100) : 0) + '%）</span></div><div class="rrow"><span>金币 / 用时</span><span>+' + r.coins + ' / ' + Math.max(1, Math.round(r.ms / 60000)) + ' 分钟</span></div>' + tr;
    if (st.assess[lastDay]) {
      var ar = CORE.assessResult(lastDay, st.assess[lastDay]);
      html += '<p><b>综合评估（Day ' + lastDay + '）：' + (ar.allPass ? '全部达标 ✅' : '有项目需要继续练习 🌱') + '</b></p>';
      html += ['see', 'hear', 'blend', 'spell'].map(function (ab) { var x = ar.parts[ab]; return '<div class="rrow"><span>' + names[ab] + '</span><span>' + Math.round(x.rate * 100) + '% ' + (x.pass ? '达标' : '待巩固') + '</span></div>'; }).join('');
      html += '<p><small>参考线：Day 20 字母音约 90%、简单拼读约 80%；Day ' + TOTAL + ' 拼读约 85%、听写约 80%。未达标会增加巩固练习，不惩罚、不排名。</small></p>';
    }
  }
  /* 2 知识掌握清单 */
  html += '<h3>📚 知识掌握清单</h3><p><small><span class="pill s0">尚未学习</span> <span class="pill s1">已经接触</span> <span class="pill s2">正在练习</span> <span class="pill s3">基本掌握</span> <span class="pill s4">稳定掌握</span>　四列依次是：看（看字母说音）、听（听音选字母）、拼（拼读）、写（拼写）；格子里：未=尚未学习、触=已经接触、练=正在练习、熟=基本掌握、稳=稳定掌握</small></p>';
  for (var s = 1; s <= 6; s++) {
    var ids = Object.keys(CUR.items).filter(function (id) { return CUR.items[id].type && st.items[id] && st.items[id].day; }).filter(function (id) { var dd = st.items[id].day; return dd <= (D - 1) && CUR.days[dd - 1].stage === s; });
    if (!ids.length) continue;
    html += '<div class="stageblk"><h4>第 ' + s + ' 阶段 · ' + CUR.stages[s] + '</h4><div class="pgrid"><span class="h" style="text-align:left">知识点</span><span class="h">看</span><span class="h">听</span><span class="h">拼</span><span class="h">写</span>';
    ids.forEach(function (id) {
      var it = CUR.items[id];
      html += '<span class="g">' + esc(it.g) + '<small>' + esc(it.ipa) + '</small></span>';
      ['see', 'hear', 'blend', 'spell'].forEach(function (ab) { var idx = CORE.itemAbility(st, id, ab); html += '<span class="pill s' + idx + '" title="' + CORE.LABELS[idx] + '">' + ['未', '触', '练', '熟', '稳'][idx] + '</span>'; });
    });
    html += '</div></div>';
  }
  if (!Object.keys(st.items).some(function (id) { return st.items[id].day; })) html += '<p>还没有学习记录。</p>';
  /* 3 薄弱项 */
  var weak = CORE.weakItems(st, 6);
  html += '<h3>🔍 需要多听几遍的声音</h3>';
  if (!weak.length) html += '<p>暂时没有明显薄弱项，继续保持！</p>';
  else html += '<ul>' + weak.map(function (x) { var it = CUR.items[x.id]; return '<li><b>' + esc(it.g) + ' ' + esc(it.ipa) + '</b>　正确率 ' + Math.round(x.rate * 100) + '%（' + x.ok + '/' + x.n + '）· ' + CORE.LABELS[x.state] + '　<button class="soft smallbtn" data-p="' + it.phon[0] + '">听一听</button></li>'; }).join('') + '</ul><p><small>建议：在「声音小课堂」多听几遍，或在牛津树里找一找含有这个声音的单词。</small></p>';
  /* 4 下次复习 */
  var fc = CORE.dueForecast(st, D, 7).filter(function (x) { return x.n > 0; });
  html += '<h3>⏰ 下次复习</h3>';
  html += fc.length ? '<p>' + fc.map(function (x) { return (x.day === D ? '今天' : x.day === D + 1 ? '明天' : (x.day - D) + ' 天后') + '：' + x.n + ' 项'; }).join('　·　') + '</p>' : '<p>暂无到期的复习项。</p>';
  html += '<p><small>复习节奏：学会当天 → 第 1 天 → 第 3 天 → 第 7 天 → 第 14 天 → 第 30 天 → 第 60 天。答对会拉长间隔，答错会提前复习；答错不扣金币、不批评。</small></p>';
  /* 5 设置 */
  html += '<h3>⚙️ 设置与说明</h3><p><small>· 每天 20～25 分钟，每周 5 天即可；周末不强制补课，积压的复习会自动排进下一次。<br>· 首页「📋 课程大纲」可以看到 ' + TOTAL + ' 天每天学什么，点任意一天就能从那一课开始。<br>· 每天的学习环节：① 宠物起床（先按遗忘曲线复习到期声音）② 学习今天的新声音 ③ 魔法合成（必须先听完每个声音才能合起来读）④ 拆音实验室（先数几个声音，再找对应字母）⑤ 听音拼写 ⑥ 听写小挑战（先写在本子上，再用屏幕键盘打出来检查）⑦ 宠物小老师 ⑧ 句子阅读 / 短文阅读（每个阶段末读一篇小短文，找一找、听写一句）⑨ 领取奖励（金币、徽章、全勤宝箱）。<br>· 每日单词 = 当天核心词 + 新声音的例词 + 到期复习词，首页可以点一点听发音；独立拼写只考「已学字母能拼出来」的词。<br>· 阅读继续按牛津树 L7～L8 原水平进行，可让孩子在书里找当天学的声音（声音侦探）。<br>· 语音：单词与句子为英式朗读合成语音；单独音素来自 Phonicademy — phonicademy.com，/l/ 取自 boringacademy.com，另有部分音素从英式朗读中截取。所有语音仅供本课程使用。<br>· 进度只保存在本机浏览器，清理浏览器数据会丢失进度。</small></p>';
  html += '<p><button class="soft" id="resetBtn">重置全部进度（需再次确认）</button></p>';
  openModal('家长手册', html);
  Array.prototype.forEach.call(el('body').querySelectorAll('[data-p]'), function (b) { b.onclick = function () { sayPhon(b.getAttribute('data-p')); }; });
  el('resetBtn').onclick = function () {
    confirmBox('确定要清空全部学习进度、金币和宠物等级吗？此操作不能撤销。', '确定清空', '取消', function () { st = CORE.fresh(); save(); paintPet(); home(); });
  };
}

/* ---------------- 启动 ---------------- */
document.addEventListener('keydown', function (e) {
  if (!KQ) return;
  if (/^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); KQ.type(e.key.toLowerCase()); }
  else if (e.key === 'Backspace') { e.preventDefault(); KQ.back(); }
});
el('close').onclick = closeModal;
el('overlay').onclick = function (e) { if (e.target === el('overlay')) closeModal(); };
el('parents').onclick = parentModal;
el('shopBtn').onclick = function () { shopMsg = ''; shopModal(); };
el('soundBtn').onclick = soundModal;
el('pet').onclick = function () {
  el('garden').classList.add('hop'); setTimeout(function () { el('garden').classList.remove('hop'); }, 700);
  var lines = ['我会一直陪着你的！', '点一下我，我就会开心地跳一跳～', '金币可以给我买小装扮哦！', '今天想学什么声音呢？'];
  talk(lines[Math.floor(Math.random() * lines.length)]); say('u_hello');
};
home();
