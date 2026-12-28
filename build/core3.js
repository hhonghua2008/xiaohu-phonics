/* 小狐拼读 V1.0 · 核心逻辑（纯函数，不依赖 DOM，可在 Node 中测试） */
'use strict';
var TOTAL = CUR.days.length;
var INT = [0, 1, 3, 7, 14, 30, 60];
var LABELS = ['尚未学习', '已经接触', '正在练习', '基本掌握', '稳定掌握'];
var STAGES = [
  { lv: 1, key: 'egg', name: '神秘宠物蛋' },
  { lv: 5, key: 'hatch', name: '孵化期' },
  { lv: 10, key: 'baby', name: '幼年期' },
  { lv: 20, key: 'grow', name: '成长期' },
  { lv: 32, key: 'explore', name: '探索期' },
  { lv: 42, key: 'magic', name: '魔法期' },
  { lv: 52, key: 'evo', name: '进化期' },
  { lv: TOTAL, key: 'grad', name: '毕业' }
];
var SHOP = [
  { id: 'ribbon', name: '蝴蝶结', price: 0 },
  { id: 'flower', name: '小花环', price: 30 },
  { id: 'glasses', name: '圆眼镜', price: 40 },
  { id: 'scarf', name: '绿围巾', price: 50 },
  { id: 'hat', name: '探险帽', price: 60 },
  { id: 'clip', name: '星星发卡', price: 70 },
  { id: 'crown', name: '小皇冠', price: 80 },
  { id: 'bag', name: '小书包', price: 90 },
  { id: 'wand', name: '星星魔杖', price: 100 },
  { id: 'headphones', name: '小耳机', price: 140 },
  { id: 'cape', name: '小披风', price: 170 },
  { id: 'wings', name: '蝴蝶翅膀', price: 220 },
  { id: 'halo', name: '天使光环', price: 300 }
];
/* 装扮栏位：同一栏位只能戴一件 */
var SLOT = { ribbon: 'head', flower: 'head', glasses: 'head', hat: 'head', crown: 'head', clip: 'head', headphones: 'head', halo: 'head', scarf: 'neck', cape: 'neck', wings: 'back', wand: 'hand', bag: 'body' };
var PETS = [
  { id: 'fox', name: '小狐狸', dname: '栗栗', up: '尾巴上的星星' },
  { id: 'rabbit', name: '小兔子', dname: '团团', up: '耳朵上的小花' },
  { id: 'cat', name: '小猫咪', dname: '咪咪', up: '脖子上的小铃铛' },
  { id: 'dragon', name: '小飞龙', dname: '焰焰', up: '身边的小火苗' },
  { id: 'unicorn', name: '独角兽', dname: '云朵', up: '彩虹小星星' },
  { id: 'ninefox', name: '九尾狐', dname: '玖玖', up: '多一条尾巴', up9: '仙气光环' },
  { id: 'deer', name: '九色鹿', dname: '虹虹', up: '多一个彩色斑点', up9: '九色齐全 + 光环' },
  { id: 'qilin', name: '小麒麟', dname: '麟麟', up: '祥云小火苗', up9: '金色光环' }
];
/* 宠物进阶：每只宠物单独 9 阶，越往后越贵 */
var UP_COST = [50, 80, 120, 170, 230, 300, 380, 470, 580];
var FEED_COST = 15, FEED_MAX = 3;

function fresh() {
  return {
    v: 1, day: 1, coins: 0, spent: 0, items: {}, words: {}, carry: [], days: {}, assess: {},
    pet: { kind: 'fox', name: '栗栗', owned: ['ribbon'], wornBy: { fox: ['ribbon'] }, up: {} },
    love: 0, feed: null, last: null
  };
}
function today() {
  var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h; }
function shuffle(arr, seed) {
  var a = arr.slice(), s = seed || 1;
  for (var i = a.length - 1; i > 0; i--) { s = (s * 1664525 + 1013904223) >>> 0; var j = s % (i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function stateIdx(r) {
  if (!r) return 0;
  if (r.step <= 0) return 1;
  if (r.step <= 2) return 2;
  if (r.step <= 4) return 3;
  return 4;
}

/* 记录一次作答。kind: 'item'|'word'；ab: see/hear/blend/spell；ok 是否正确；first 是否独立首次答对 */
function touch(st, kind, key, ab, ok, D, first) {
  var bag = kind === 'item' ? (st.items[key] || (st.items[key] = {})) : (st.words[key] || (st.words[key] = {}));
  var r = bag[ab];
  if (!r) {
    r = bag[ab] = { step: 0, due: D, ok: 0, n: 0 };
    if (!bag.day) bag.day = D;
  }
  r.n++;
  if (ok) {
    r.ok++;
    if (first) { r.step = Math.min(6, r.step + 1); r.due = D + INT[r.step]; }
    else { r.step = Math.max(0, r.step); r.due = D + 1; }
  } else {
    r.step = Math.max(0, r.step - 1);
    r.due = D;
  }
  return r;
}

/* 到期复习队列（按到期日、掌握程度排序） */
function dueList(st, D) {
  var out = [];
  for (var id in CUR.items) {
    var r = st.items[id]; if (!r) continue;
    ['see', 'hear'].forEach(function (ab) {
      var x = r[ab];
      if (x && x.n > 0 && x.due <= D && x.step < 6) out.push({ t: ab, kind: 'item', id: id, step: x.step, due: x.due });
    });
  }
  for (var w in st.words) {
    if (!CUR.words[w]) continue;
    var rw = st.words[w];
    ['blend', 'spell'].forEach(function (ab) {
      var x = rw[ab];
      if (x && x.n > 0 && x.due <= D && x.step < 6) out.push({ t: ab, kind: 'word', w: w, step: x.step, due: x.due });
    });
  }
  out.sort(function (a, b) {
    if (a.due !== b.due) return a.due - b.due;
    if (a.step !== b.step) return a.step - b.step;
    var ka = a.id || a.w, kb = b.id || b.w;
    return hash(ka + a.t + D) - hash(kb + b.t + D);
  });
  return out;
}

/* 从到期队列里挑出今天的复习题：字母类与单词类约 2:1 交替，最多 limit 题 */
function pickReview(st, D, limit) {
  limit = limit || 10;
  var all = dueList(st, D);
  var items = all.filter(function (q) { return q.kind === 'item'; });
  var words = all.filter(function (q) { return q.kind === 'word'; });
  var out = [], i = 0, j = 0;
  while (out.length < limit && (i < items.length || j < words.length)) {
    if (i < items.length) out.push(items[i++]);
    if (out.length < limit && i < items.length) out.push(items[i++]);
    if (out.length < limit && j < words.length) out.push(words[j++]);
  }
  return out;
}

/* 评估日（Day 20 / 60）抽样 */
function assessPlan(st, D) {
  var seed = D * 7919, out = [];
  var taught = [], wt = [];
  for (var id in st.items) if (st.items[id].day && st.items[id].day <= D) taught.push(id);
  for (var w in st.words) if (st.words[w].day && st.words[w].day <= D) wt.push(w);
  if (D === 20) {
    taught = taught.filter(function (id) { return CUR.items[id].type === 'letter' || CUR.items[id].type === 'digraph'; });
    wt = wt.filter(function (w) { return w.length <= 4; });
  }
  var ti = shuffle(taught, seed), tw = shuffle(wt, seed + 1);
  var nSee = D === 20 ? 6 : 7, nHear = D === 20 ? 6 : 7, nBl = D === 20 ? 4 : 5, nSp = D === 20 ? 4 : 5;
  for (var a = 0; a < nSee && a < ti.length; a++) out.push({ t: 'see', kind: 'item', id: ti[a] });
  for (var b = 0; b < nHear && b < ti.length; b++) out.push({ t: 'hear', kind: 'item', id: ti[(b + nSee) % ti.length] });
  for (var c = 0; c < nBl && c < tw.length; c++) out.push({ t: 'blend', kind: 'word', w: tw[c] });
  for (var e = 0; e < nSp && e < tw.length; e++) out.push({ t: 'spell', kind: 'word', w: tw[(e + nBl) % tw.length] });
  return out;
}

/* 为一道题生成选项 */
function options(correct, pool, n, seed) {
  var others = pool.filter(function (x) { return x !== correct; });
  var sh = shuffle(others, seed || 1).slice(0, n - 1);
  return shuffle([correct].concat(sh), (seed || 1) + 3);
}

function level(st) { return Math.min(TOTAL, 1 + Object.keys(st.days).length); }
function stageOf(lv) {
  var s = STAGES[0];
  for (var i = 0; i < STAGES.length; i++) if (lv >= STAGES[i].lv) s = STAGES[i];
  return s;
}
function nextStage(lv) {
  for (var i = 0; i < STAGES.length; i++) if (STAGES[i].lv > lv) return STAGES[i];
  return null;
}
function owned(st, id) { return st.pet.owned.indexOf(id) >= 0; }
/* 每只宠物有自己的穿戴列表；同一件装扮同一时间只能穿在一只宠物身上 */
function wornBy(st, kind) {
  if (!st.pet.wornBy) st.pet.wornBy = {};
  if (!st.pet.wornBy[kind]) st.pet.wornBy[kind] = [];
  return st.pet.wornBy[kind];
}
function worn(st, id) { return wornBy(st, st.pet.kind).indexOf(id) >= 0; }
function wornOwner(st, id) {
  if (!st.pet.wornBy) return null;
  for (var k in st.pet.wornBy) if (st.pet.wornBy[k] && st.pet.wornBy[k].indexOf(id) >= 0) return k;
  return null;
}
function buy(st, id) {
  var it = SHOP.filter(function (x) { return x.id === id; })[0];
  if (!it || owned(st, id)) return false;
  if (st.coins < it.price) return false;
  st.coins -= it.price; st.spent += it.price; st.pet.owned.push(id); return true;
}
function wear(st, id) {
  if (!owned(st, id)) return false;
  var cur = wornBy(st, st.pet.kind);
  var i = cur.indexOf(id);
  if (i >= 0) { cur.splice(i, 1); return true; }
  var slot = SLOT[id];
  /* 一件装扮只能在一只宠物身上：先从别的宠物身上取下 */
  for (var k in st.pet.wornBy) if (k !== st.pet.kind && st.pet.wornBy[k]) st.pet.wornBy[k] = st.pet.wornBy[k].filter(function (x) { return x !== id; });
  var list = slot ? cur.filter(function (x) { return SLOT[x] !== slot; }) : cur;
  list.push(id);
  st.pet.wornBy[st.pet.kind] = list;
  return true;
}

/* 宠物进阶：每只宠物各自累计 0～9 阶 */
function upOf(st, kind) { return (st.pet.up && st.pet.up[kind]) || 0; }
function upNext(st, kind) { var n = upOf(st, kind); return n >= UP_COST.length ? 0 : UP_COST[n]; }
function upBuy(st, kind) {
  var n = upOf(st, kind);
  if (n >= UP_COST.length) return false;
  var c = UP_COST[n];
  if (st.coins < c) return false;
  st.coins -= c; st.spent += c;
  if (!st.pet.up) st.pet.up = {};
  st.pet.up[kind] = n + 1;
  return true;
}
/* 喂零食：每天最多 3 次，增加亲密度 */
function feedLeft(st) { var f = st.feed; return (!f || f.d !== today()) ? FEED_MAX : Math.max(0, FEED_MAX - f.n); }
function feedBuy(st) {
  if (feedLeft(st) <= 0 || st.coins < FEED_COST) return false;
  st.coins -= FEED_COST; st.spent += FEED_COST;
  st.feed = { d: today(), n: (st.feed && st.feed.d === today() ? st.feed.n : 0) + 1 };
  st.love = (st.love || 0) + 1;
  return true;
}

/* 评估达标线 */
var PASS_LINE = { 20: { see: 0.9, hear: 0.9, blend: 0.8, spell: 0.8 } };
PASS_LINE[TOTAL] = { see: 0.85, hear: 0.85, blend: 0.85, spell: 0.8 };
function assessResult(D, acc) {
  var line = PASS_LINE[D] || PASS_LINE[TOTAL], out = {}, allPass = true;
  ['see', 'hear', 'blend', 'spell'].forEach(function (ab) {
    var a = acc[ab] || { n: 0, ok: 0 }, rate = a.n ? a.ok / a.n : 0, pass = a.n > 0 && rate >= line[ab];
    out[ab] = { n: a.n, ok: a.ok, rate: rate, pass: pass };
    if (!pass) allPass = false;
  });
  return { parts: out, allPass: allPass };
}

/* 知识掌握清单 / 薄弱项 */
function itemAbility(st, id, ab) {
  if (ab === 'see' || ab === 'hear') {
    var r = st.items[id] && st.items[id][ab];
    return r ? stateIdx(r) : 0;
  }
  var best = -1;
  for (var w in CUR.words) {
    if (CUR.words[w].its.indexOf(id) >= 0) {
      var rw = st.words[w] && st.words[w][ab];
      if (rw) best = Math.max(best, stateIdx(rw));
    }
  }
  return best < 0 ? 0 : best;
}
function weakItems(st, n) {
  var out = [];
  for (var id in st.items) {
    var r = st.items[id], tot = 0, ok = 0, worst = 0;
    ['see', 'hear'].forEach(function (ab) { if (r[ab]) { tot += r[ab].n; ok += r[ab].ok; worst = Math.max(worst, 1 - r[ab].ok / r[ab].n); } });
    var ws = 0, wn = 0;
    for (var w in CUR.words) {
      if (CUR.words[w].its.indexOf(id) < 0) continue;
      ['blend', 'spell'].forEach(function (ab) {
        var x = st.words[w] && st.words[w][ab];
        if (x && x.n) { ws += x.n; wn += x.ok; tot += x.n; ok += x.ok; worst = Math.max(worst, 1 - x.ok / x.n); }
      });
    }
    if (tot >= 2) out.push({ id: id, n: tot, ok: ok, rate: ok / tot, worst: worst, state: itemAbility(st, id, 'hear') });
  }
  out.sort(function (a, b) { return a.rate - b.rate || b.worst - a.worst || b.n - a.n; });
  return out.filter(function (x) { return x.rate < 0.8 || x.state <= 1; }).slice(0, n || 6);
}
function dueForecast(st, D, span) {
  span = span || 7; var out = [];
  for (var k = 0; k <= span; k++) {
    var day = D + k, c = 0;
    for (var id in st.items) {
      var r = st.items[id];
      ['see', 'hear'].forEach(function (ab) { var x = r[ab]; if (x && x.n > 0 && x.step < 6 && x.due === day) c++; });
    }
    for (var w in st.words) {
      var rw = st.words[w];
      ['blend', 'spell'].forEach(function (ab) { var x = rw[ab]; if (x && x.n > 0 && x.step < 6 && x.due === day) c++; });
    }
    out.push({ day: day, n: c });
  }
  return out;
}

/* 结束一天：写记录、升级、进位 */
function finishDay(st, D, stats) {
  var before = level(st);
  var rec = { date: today(), title: stats.title || '', coins: stats.coins || 0, n: stats.n || 0, ok: stats.ok || 0, ms: stats.ms || 0, early: !!stats.early, acc: stats.acc || {}, assess: stats.assess || null };
  st.days[D] = rec;
  if (stats.assess) st.assess[D] = stats.assess;
  st.last = D;
  if (stats.early && stats.carry && stats.carry.length) {
    stats.carry.forEach(function (id) { if (st.carry.indexOf(id) < 0) st.carry.push(id); });
  }
  st.day = Math.min(TOTAL, D + 1);
  var after = level(st);
  return { before: before, after: after, up: after > before, stageBefore: stageOf(before), stageAfter: stageOf(after) };
}
function graduated(st) { return !!st.days[TOTAL]; }

/* 已教过的知识点（id、字母/组合、音素都记进来，含今天要学的与顺延的） */
function taughtG(st, D) {
  var set = {};
  function add(id) {
    var it = CUR.items[id]; if (!it) return;
    set[id] = 1;
    if (it.g) set[String(it.g).toLowerCase()] = 1;
    (it.phon || []).forEach(function (p) { set[p] = 1; });
  }
  for (var id in st.items) add(id);
  var day = CUR.days[D - 1] || {};
  (day.new || []).forEach(add);
  (st.carry || []).forEach(add);
  return set;
}
/* 只用已学过的字母块与音素就能独立拼读的单词 */
function decodable(w, set) {
  var o = CUR.words[w]; if (!o) return false;
  var ch = o.chunks.slice(), cph = o.cphon || [];
  if (ch.length >= 3 && ch[ch.length - 1].toLowerCase() === 'e' && o.phon.length < ch.length) {
    ch = ch.slice(0, -1);
    if (!(set.a_e || set.i_e || set.o_e || set.u_e || set.e_e)) return false;
  }
  for (var i = 0; i < ch.length; i++) {
    var c = ch[i].toLowerCase(), keys = cph[i] || [];
    if (!set[c]) return false;
    for (var k = 0; k < keys.length; k++) if (!set[keys[k]]) return false;
    if (c === 'c' && keys[0] === 's' && !set.c_soft) return false;
    if (c === 'g' && keys[0] === 'j' && !set.g_soft) return false;
    if (c === 'x' && keys.join('+') !== 'k+s' && !set.x_gz) return false;
    if (c === 's' && keys[0] === 'z' && !set.s_z) return false;
    if (c === 'y' && keys[0] === 'ee' && !set.y_e) return false;
    if (c === 'ed' && !set.ed) return false;
  }
  return true;
}
function uniqWords(a) { var o = [], s = {}; a.forEach(function (x) { if (x && CUR.words[x] && !s[x]) { s[x] = 1; o.push(x); } }); return o; }

/* 组装某一天的学习计划（纯数据，UI 按顺序呈现） */
function buildPlan(st, D) {
  var day = CUR.days[D - 1];
  var plan = { day: D, title: day.title, stage: day.stage, stageName: CUR.stages[day.stage], new: [], review: [], game: [], spell: [], blendWords: [], segWords: [], dictation: [], todayWords: [], sentence: day.sentence || null, sw: day.sw || [], rule: day.rule || null, passage: day.passage || null, assess: false, carry: [], demo: false };
  plan.demo = (D === 1);
  if (st.carry && st.carry.length) { plan.carry = st.carry.slice(); }
  if (D === 20 || D === TOTAL) {
    plan.assess = true;
    plan.review = assessPlan(st, D);
    return plan;
  }
  plan.review = pickReview(st, D, 10);
  plan.new = (day.new || []).concat(plan.carry.filter(function (id) { return (day.new || []).indexOf(id) < 0; }));
  var core = (day.words || []).slice();
  /* 今天新声音的例词（也就是「代表练习」词，不只是核心词） */
  var ex = [];
  plan.new.forEach(function (id) { ((CUR.items[id] && CUR.items[id].words) || []).forEach(function (w) { ex.push(w); }); });
  var exU = uniqWords(ex).filter(function (w) { return core.indexOf(w) < 0; });
  /* 到期复习词（之前练过的单词，按到期优先） */
  var dueW = [];
  for (var w in st.words) {
    if (!CUR.words[w]) continue;
    var r = st.words[w], hit = false;
    ['blend', 'spell'].forEach(function (ab) { var x = r[ab]; if (x && x.n > 0 && x.step < 6 && x.due <= D) hit = true; });
    if (hit) dueW.push(w);
  }
  dueW = shuffle(dueW, hash(D + 'rv')).slice(0, 3);
  /* 已学字母能独立拼读的词（用于补充今日单词与拼写） */
  var tg = taughtG(st, D);
  var decSh = shuffle(Object.keys(CUR.words).filter(function (x) { return x.length > 1 && decodable(x, tg); }), hash(D + 'dec'));
  var decPick = decSh.slice(0, 4);
  /* 今日单词 = 核心词 + 今天新声音的例词 + 到期复习词 + 可拼读复习词（最多 12 个） */
  plan.todayWords = uniqWords(core.concat(exU).concat(dueW).concat(decPick)).slice(0, 12);
  plan.blendWords = plan.todayWords.filter(function (x) { return CUR.words[x].phon.length >= 2 && CUR.words[x].chunks.length >= 2; }).slice(0, 6);
  var segPool = uniqWords([core[0]].concat(exU.slice(0, 2)).concat(dueW.slice(0, 1)).concat(core.slice(1)).concat(exU.slice(2)).concat(decPick)).filter(function (x) { return CUR.words[x].phon.length >= 2 && CUR.words[x].chunks.length >= 2; });
  plan.segWords = segPool.slice(0, 4);
  /* 听音拼写：当天核心词 + 已学字母能拼读的词（至少 6 个，规则日最多 8 个） */
  var sp = uniqWords(core);
  decSh.forEach(function (x) { if (sp.length < 6 && sp.indexOf(x) < 0) sp.push(x); });
  plan.spell = sp.slice(0, Math.max(6, Math.min(8, sp.length)));
  /* 听写：3 个词，优先能拼读的 */
  var dd = plan.spell.filter(function (x) { return x.length > 1 && decodable(x, tg); });
  if (dd.length < 3) dd = plan.spell.filter(function (x) { return x.length > 1; });
  if (dd.length < 3) dd = plan.spell.slice();
  plan.dictation = uniqWords([dd[dd.length - 1], dd[0], dd[Math.floor(dd.length / 2)]]).slice(0, 3);
  /* 小老师：例词优先，3 个 */
  var gm = uniqWords(exU.concat(core).concat(dueW)).filter(function (x) { return CUR.words[x].chunks.length >= 2; });
  plan.game = gm.slice(0, 3);
  return plan;
}

var CORE = {
  TOTAL: TOTAL, INT: INT, LABELS: LABELS, STAGES: STAGES, SHOP: SHOP, PETS: PETS, PASS_LINE: PASS_LINE,
  fresh: fresh, today: today, hash: hash, shuffle: shuffle, stateIdx: stateIdx, touch: touch,
  dueList: dueList, pickReview: pickReview, assessPlan: assessPlan, options: options,
  level: level, stageOf: stageOf, nextStage: nextStage, owned: owned, worn: worn, wornBy: wornBy, wornOwner: wornOwner, buy: buy, wear: wear,
  SLOT: SLOT, UP_COST: UP_COST, FEED_COST: FEED_COST, FEED_MAX: FEED_MAX, upOf: upOf, upNext: upNext, upBuy: upBuy, feedLeft: feedLeft, feedBuy: feedBuy,
  assessResult: assessResult, itemAbility: itemAbility, weakItems: weakItems, dueForecast: dueForecast,
  finishDay: finishDay, graduated: graduated, buildPlan: buildPlan, taughtG: taughtG, decodable: decodable
};
if (typeof module !== 'undefined' && module.exports) module.exports = CORE;
