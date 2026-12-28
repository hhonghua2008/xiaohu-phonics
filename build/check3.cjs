/* V1.0 回归测试（Node）：课程数据完整性、间隔复习调度、升级、评估、音频覆盖 */
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..');
const CUR = JSON.parse(fs.readFileSync(path.join(ROOT, 'build/curriculum.json'), 'utf8'));
const mod = { exports: {} };
new Function('CUR', 'module', 'exports', fs.readFileSync(path.join(ROOT, 'build/core3.js'), 'utf8'))(CUR, mod, mod.exports);
const C = mod.exports;
const AUDIO = JSON.parse(fs.readFileSync(path.join(ROOT, 'build/audio3.json'), 'utf8'));
let n = 0; const ok = (m) => { n++; };

/* 1 课程数据 */
assert.strictEqual(CUR.days.length, 66); assert.strictEqual(C.TOTAL, 66); ok();
const letters = new Set();
CUR.days.forEach((d, i) => {
  assert.strictEqual(d.d, i + 1);
  d.new.forEach(id => { assert(CUR.items[id], 'item ' + id); const g = CUR.items[id].g; if (g.length === 1) letters.add(g); if (g === 'qu') { letters.add('q'); letters.add('u'); } });
  assert(d.words.length >= 3, 'day words ' + d.d);
  d.words.forEach(w => assert(CUR.words[w], 'word ' + w));
  if (d.rule) d.rule.words.forEach(w => assert(CUR.words[w], 'rule word ' + w));
});
assert.strictEqual(letters.size, 26, 'missing letters: ' + 'abcdefghijklmnopqrstuvwxyz'.split('').filter(x => !letters.has(x))); ok();
let nw = 0;
for (const w in CUR.words) {
  const o = CUR.words[w];
  assert.strictEqual(o.chunks.join('').toLowerCase(), w.toLowerCase(), 'chunks ' + w);
  assert(o.phon.length >= 1 && o.its.length >= 1, 'phon/its ' + w);
  assert(Array.isArray(o.cphon) && o.cphon.length === o.chunks.length, 'cphon len ' + w);
  assert.deepStrictEqual([].concat.apply([], o.cphon), o.phon, 'cphon phon ' + w);
  o.phon.forEach(k => assert(AUDIO['phon_' + k], 'phon audio ' + k + ' for ' + w));
  assert(AUDIO['w_' + w] && AUDIO['ws_' + w], 'word audio ' + w);
  nw++;
}
ok();
for (const id in CUR.items) CUR.items[id].phon.forEach(k => assert(AUDIO['phon_' + k], 'phon audio ' + k));
for (const d of CUR.days) if (d.sentence) { assert(AUDIO['s_' + d.d] && AUDIO['ss_' + d.d], 'sentence audio ' + d.d); assert(d.sw.length >= 2); }
['u_praise', 'u_great', 'u_hello', 'u_hatch', 'u_wake', 'u_paper', 'u_seg', 'u_blend'].forEach(k => assert(AUDIO[k], k));
['fx_ok', 'fx_combo', 'fx_coin', 'fx_step', 'fx_soft', 'fx_gem'].forEach(k => assert(AUDIO[k], k)); ok();

/* 2 间隔复习调度 */
let st = C.fresh();
assert.strictEqual(st.day, 1);
let plan = C.buildPlan(st, 1);
assert.strictEqual(plan.new.join(','), 's,a,t'); assert.strictEqual(plan.review.length, 0); assert.strictEqual(plan.demo, true); assert.strictEqual(plan.assess, false);
assert.deepStrictEqual(plan.todayWords, ['sat', 'at', 'tap', 'sun', 'sit', 'sad', 'cat', 'map', 'ten', 'as']);
assert.deepStrictEqual(plan.blendWords, ['sat', 'at', 'tap', 'sun', 'sit', 'sad']); assert.deepStrictEqual(plan.segWords, ['sat', 'sun', 'sit', 'at']);
assert.deepStrictEqual(plan.spell, ['sat', 'at', 'tap', 'as']); assert.deepStrictEqual(plan.dictation, ['as', 'sat', 'at']); assert.deepStrictEqual(plan.game, ['sun', 'sit', 'sad']); ok();
// 第 2 天有新内容（不再与第 1 天重复），第 3 天是拼读练习日且词更多
assert.deepStrictEqual(CUR.days[1].new, ['p', 'i', 'n']); assert(CUR.days[1].words.join(',') !== CUR.days[0].words.join(','), 'day2 words differ from day1');
assert(CUR.days[2].new.length === 0 && CUR.days[2].words.length >= 6, 'day3 practice words');
let p2 = C.buildPlan(C.fresh(), 2);
assert.deepStrictEqual(p2.new, ['p', 'i', 'n']); assert(p2.todayWords.length >= 8, 'day2 todayWords ' + p2.todayWords.length);
assert(p2.blendWords.length >= 6 && p2.spell.length >= 5, 'day2 words ' + p2.blendWords.length + '/' + p2.spell.length); ok();
let p4 = C.buildPlan(C.fresh(), 4);
assert.deepStrictEqual(p4.blendWords, ['map', 'mat', 'sad', 'man', 'dog', 'dad']); assert.deepStrictEqual(p4.segWords, ['map', 'man', 'dog', 'mat']);
assert.deepStrictEqual(p4.spell, ['map', 'mat', 'sad']); assert.deepStrictEqual(p4.dictation, ['sad', 'map', 'mat']);
assert.deepStrictEqual(p4.game, ['man', 'dog', 'dad']); ok();
// 独立拼写只考已学字母能拼出来的词（未学魔法 e / 变音前不出现 bike、exam 等）
let st28 = C.fresh();
for (let d = 1; d <= 27; d++) {
  let pp = C.buildPlan(st28, d);
  pp.new.forEach(id => C.touch(st28, 'item', id, 'hear', true, d, true));
  pp.spell.forEach(w => C.touch(st28, 'word', w, 'spell', true, d, true));
  C.finishDay(st28, d, { title: pp.title, coins: 10, n: 1, ok: 1, ms: 1, acc: {} });
}
let p28 = C.buildPlan(st28, 28);
assert(p28.spell.every(w => C.decodable(w, C.taughtG(st28, 28))), 'spell decodable day28: ' + p28.spell.join(','));
assert(!p28.spell.includes('bike') && !p28.spell.includes('exam'), 'no magic-e/variant words before taught: ' + p28.spell.join(',')); ok();
C.touch(st, 'item', 's', 'hear', true, 1, true);
C.touch(st, 'item', 'a', 'hear', false, 1, true);
C.touch(st, 'item', 't', 'hear', true, 1, false);   // 提示后答对：不算独立首次
assert.strictEqual(st.items.s.hear.step, 1); assert.strictEqual(st.items.s.hear.due, 2);
assert.strictEqual(st.items.a.hear.step, 0); assert.strictEqual(st.items.a.hear.due, 1);
assert.strictEqual(st.items.t.hear.step, 0); assert.strictEqual(st.items.t.hear.due, 2);
assert.strictEqual(C.stateIdx(st.items.s.hear), 2); assert.strictEqual(C.stateIdx(st.items.a.hear), 1); assert.strictEqual(C.stateIdx(null), 0);
// 连续答对：间隔 1,3,7,14,30,60
let r = st.items.s.hear, day = 1, dues = [];
for (let k = 0; k < 6; k++) { day = r.due; C.touch(st, 'item', 's', 'hear', true, day, true); dues.push(r.due - day); }
assert.deepStrictEqual(dues, [3, 7, 14, 30, 60, 60]); assert.strictEqual(r.step, 6);
C.touch(st, 'item', 's', 'hear', true, 100, true); assert.strictEqual(r.step, 6); // 封顶
C.touch(st, 'item', 's', 'hear', false, 100, true); assert.strictEqual(r.step, 5); assert.strictEqual(r.due, 100); ok();
// 到期队列与复习抽题
st = C.fresh();
C.touch(st, 'item', 's', 'hear', true, 1, true);
C.touch(st, 'item', 'a', 'hear', true, 1, true);
C.touch(st, 'word', 'sat', 'spell', true, 1, true);
let due = C.dueList(st, 2);
assert.strictEqual(due.length, 3);
let pick = C.pickReview(st, 2, 10);
assert.strictEqual(pick.length, 3);
assert(pick.some(q => q.t === 'spell' && q.w === 'sat'));
assert.strictEqual(C.dueList(st, 1).length, 0); ok();
// 选项生成
let opts = C.options('s', Object.keys(CUR.items), 3, 42);
assert.strictEqual(opts.length, 3); assert(opts.includes('s')); assert.strictEqual(new Set(opts).size, 3); ok();

/* 3 计划与结束一天、升级 */
st = C.fresh();
for (let d = 1; d <= 19; d++) {
  let p = C.buildPlan(st, d);
  p.new.forEach(id => { C.touch(st, 'item', id, 'hear', true, d, true); C.touch(st, 'item', id, 'see', true, d, true); });
  p.spell.forEach(w => { C.touch(st, 'word', w, 'spell', true, d, true); C.touch(st, 'word', w, 'blend', true, d, true); });
  let res = C.finishDay(st, d, { title: p.title, coins: 80, n: 10, ok: 9, ms: 900000, acc: {} });
  if (d === 4) { assert.strictEqual(res.after, 5); assert.strictEqual(res.stageAfter.key, 'hatch'); assert(res.up); }
}
assert.strictEqual(st.day, 20); assert.strictEqual(C.level(st), 20);
let p20 = C.buildPlan(st, 20);
assert.strictEqual(p20.assess, true);
assert.strictEqual(p20.review.length, 20, 'assess qs ' + p20.review.length);
assert.strictEqual(p20.game.length, 0); assert.strictEqual(p20.spell.length, 0);
assert.strictEqual(p20.blendWords.length, 0); assert.strictEqual(p20.segWords.length, 0); assert.strictEqual(p20.dictation.length, 0); assert.strictEqual(p20.todayWords.length, 0);
assert(p20.review.every(q => q.t === 'see' || q.t === 'hear' || q.t === 'blend' || q.t === 'spell'));
let acc = { see: { n: 6, ok: 6 }, hear: { n: 6, ok: 6 }, blend: { n: 4, ok: 4 }, spell: { n: 4, ok: 4 } };
let ar = C.assessResult(20, acc);
assert.strictEqual(ar.parts.spell.pass, true); assert.strictEqual(ar.allPass, true);
ar = C.assessResult(20, { see: { n: 6, ok: 5 }, hear: { n: 6, ok: 6 }, blend: { n: 4, ok: 4 }, spell: { n: 4, ok: 4 } });
assert.strictEqual(ar.allPass, false); assert.strictEqual(ar.parts.see.pass, false); ok();
// 提前结束：未教的新知识顺延
st = C.fresh(); st.day = 5;
let p5 = C.buildPlan(st, 5);
let res5 = C.finishDay(st, 5, { title: p5.title, coins: 20, n: 3, ok: 2, ms: 1000, early: true, carry: ['x1'], acc: {} });
assert.strictEqual(st.day, 6); assert.deepStrictEqual(st.carry, ['x1']);
C.finishDay(st, 6, { title: 't', coins: 0, n: 0, ok: 0, ms: 0, early: true, carry: [], acc: {} });
assert.strictEqual(C.level(st), 3); ok();

/* 4 宠物、装扮、掌握度、薄弱项、复习预告 */
st = C.fresh();
assert.strictEqual(C.stageOf(1).key, 'egg'); assert.strictEqual(C.stageOf(5).key, 'hatch'); assert.strictEqual(C.stageOf(10).key, 'baby');
assert.strictEqual(C.stageOf(20).key, 'grow'); assert.strictEqual(C.stageOf(32).key, 'explore'); assert.strictEqual(C.stageOf(42).key, 'magic');
assert.strictEqual(C.stageOf(52).key, 'evo'); assert.strictEqual(C.stageOf(66).key, 'grad'); ok();
st.coins = 60;
assert.strictEqual(C.buy(st, 'flower'), true); assert.strictEqual(st.coins, 30); assert.strictEqual(st.spent, 30);
assert.strictEqual(C.buy(st, 'flower'), false);
assert.strictEqual(C.buy(st, 'hat'), false);
assert.strictEqual(C.wear(st, 'flower'), true); assert(C.worn(st, 'flower'));
assert.strictEqual(C.wear(st, 'ribbon'), true); assert(C.worn(st, 'ribbon') && !C.worn(st, 'flower'), '头饰互斥：戴上蝴蝶结就取下花环');
assert.strictEqual(C.wear(st, 'scarf'), false, '未拥有不能戴'); ok();
st = C.fresh();
C.touch(st, 'item', 's', 'hear', true, 1, true); C.touch(st, 'item', 's', 'hear', false, 1, true); C.touch(st, 'item', 's', 'hear', false, 1, true);
C.touch(st, 'word', 'sat', 'spell', true, 1, true); C.touch(st, 'word', 'sat', 'spell', true, 1, true);
assert.strictEqual(C.itemAbility(st, 's', 'hear'), 1);
assert.strictEqual(C.itemAbility(st, 's', 'spell'), 2, '单词拼写掌握度记到包含它的知识点 s 上');
assert.strictEqual(C.itemAbility(st, 'a', 'spell'), 2);
assert.strictEqual(C.itemAbility(st, 't', 'spell'), 2);
let weak = C.weakItems(st, 6);
assert(weak.length >= 1 && weak[0].id === 's' && weak[0].rate < 0.8); ok();
let fc = C.dueForecast(st, 2, 7);
assert(fc.some(x => x.n > 0)); ok();

/* 5 评估日 60 与毕业 */
st = C.fresh();
for (let d = 1; d <= 65; d++) {
  let p = C.buildPlan(st, d);
  p.new.forEach(id => { C.touch(st, 'item', id, 'hear', true, d, true); });
  p.spell.forEach(w => { C.touch(st, 'word', w, 'spell', true, d, true); });
  C.finishDay(st, d, { title: p.title, coins: 60, n: 5, ok: 5, ms: 1000, acc: {} });
}
let p66 = C.buildPlan(st, 66);
assert.strictEqual(p66.assess, true); assert.strictEqual(p66.review.length, 24, 'day66 assess ' + p66.review.length);
assert.strictEqual(C.level(st), 66); assert.strictEqual(C.graduated(st), false);
C.finishDay(st, 66, { title: '毕业挑战', coins: 60, n: 20, ok: 18, ms: 1000, acc: {} });
assert.strictEqual(C.graduated(st), true); assert.strictEqual(st.day, 66); ok();

/* 6 V1.0.7：词尾/三字母连缀、高频词、阶段短文 */
assert(CUR.days[29].rule && /-nd/.test(CUR.days[29].rule.title) && CUR.days[29].rule.words.includes('jump'), 'day30 final blends');
assert(CUR.days[30].rule && /str/.test(CUR.days[30].rule.title) && CUR.days[30].rule.words.includes('string'), 'day31 3-letter blends');
assert(CUR.words.milk.chunks.join('') === 'milk' && CUR.words.milk.cphon[2].join('+') === 'l+k', 'milk chunked lk');
const tricky = Object.keys(CUR.words).filter(w => CUR.words[w].tricky);
assert(tricky.length >= 45, 'tricky count ' + tricky.length);
['a', 'i', 'be', 'all', 'like', 'little', 'there', 'were', 'where', 'here', 'could', 'would', 'should', 'many', 'any', 'water', 'people', 'their', 'find', 'friend', 'because', 'again', 'move', 'want', 'put'].forEach(w => assert(CUR.words[w] && CUR.words[w].tricky, 'tricky word ' + w));
let pzDays = CUR.days.filter(d => d.passage);
assert.strictEqual(pzDays.length, 6, 'passage days ' + pzDays.length);
pzDays.forEach(d => {
  const pz = d.passage;
  assert(d.d === 10 || d.d === 19 || d.d === 32 || d.d === 42 || d.d === 52 || d.d === 65, 'passage day ' + d.d);
  assert(!d.sentence, 'no sentence on passage day ' + d.d);
  assert(pz.sentences.length >= 3 && pz.sentences.length <= 7, 'passage sentences ' + d.d);
  const wc = pz.sentences.join(' ').split(/\s+/).length;
  assert(wc >= 25 && wc <= 50, 'passage word count ' + d.d + '=' + wc);
  assert(pz.szH !== '' && pz.szh, 'passage zh ' + d.d);
  assert(pz.dict >= 0 && pz.dict < pz.sentences.length, 'passage dict ' + d.d);
  pz.sentences.forEach((s, i) => { assert(AUDIO['p_' + d.d + '_' + i] && AUDIO['ps_' + d.d + '_' + i], 'passage audio ' + d.d + '_' + i); });
  // 所有短文单词都在词库里，且目标词至少有 3 个
  const words = pz.sentences.join(' ').replace(/[.,!?]/g, '').split(/\s+/).map(x => x.toLowerCase());
  words.forEach(w => assert(CUR.words[w], 'passage word ' + w));
  let tg = [];
  words.forEach(w => {
    const o = CUR.words[w];
    const hit = pz.find.tricky ? (o.tricky && w.length >= 3) : o.phon.indexOf(pz.find.phon) >= 0;
    if (hit && tg.indexOf(w) < 0) tg.push(w);
  });
  assert(tg.length >= 3, 'passage targets ' + d.d + '=' + tg.length);
  // 短文日：学习计划带 passage 且没有 sentence 步骤
  const stp = C.fresh(); stp.day = d.d;
  const pp = C.buildPlan(stp, d.d);
  assert(pp.passage && pp.passage.title === pz.title && !pp.sentence, 'plan passage ' + d.d);
});
let st55 = C.fresh(); st55.day = 55;
let p55 = C.buildPlan(st55, 55);
assert.deepStrictEqual(p55.todayWords, ['the', 'said', 'was', 'one', 'come', 'have', 'some', 'they']);
assert(p55.spell.includes('said') && p55.dictation.every(w => w.length > 1), 'day55 tricky plan');
let st57 = C.fresh(); st57.day = 57;
let p57 = C.buildPlan(st57, 57);
assert(p57.todayWords.includes('little') && p57.todayWords.includes('were') && p57.spell.includes('a'), 'day57 tricky plan');
assert(p57.blendWords.every(w => CUR.words[w].chunks.length >= 2), 'day57 blend multi-chunk');
assert(p57.dictation.every(w => w.length > 1), 'day57 dictation no 1-letter');
let st30 = C.fresh(); st30.day = 30;
let p30 = C.buildPlan(st30, 30);
assert.deepStrictEqual(p30.todayWords, ['hand', 'jump', 'milk', 'nest', 'lamp', 'fact']);
assert(p30.spell.includes('milk') && p30.blendWords.includes('hand'), 'day30 plan');
ok();

/* 7 V1.0.8：宠物进阶 / 更多宠物 / 更多装扮 / 喂零食 */
assert(C.SHOP.length >= 13, 'shop items ' + C.SHOP.length);
assert(C.PETS.length === 8, 'pets ' + C.PETS.length);
['fox', 'rabbit', 'cat', 'dragon', 'unicorn', 'ninefox', 'deer', 'qilin'].forEach(k => assert(C.PETS.some(p => p.id === k), 'pet ' + k));
assert.strictEqual(C.UP_COST.length, 9);
for (let i = 1; i < C.UP_COST.length; i++) assert(C.UP_COST[i] > C.UP_COST[i - 1], 'up cost increasing');
st = C.fresh();
assert.strictEqual(C.upOf(st, 'fox'), 0);
assert.strictEqual(C.upNext(st, 'fox'), C.UP_COST[0]);
st.coins = 40; assert.strictEqual(C.upBuy(st, 'fox'), false, '金币不够不能进阶');
st.coins = 500;
assert.strictEqual(C.upBuy(st, 'fox'), true); assert.strictEqual(C.upOf(st, 'fox'), 1); assert.strictEqual(st.coins, 450);
assert.strictEqual(C.upOf(st, 'ninefox'), 0, '每只宠物进阶独立');
assert.strictEqual(C.upNext(st, 'fox'), C.UP_COST[1]);
for (let i = 0; i < 8; i++) { st.coins = 9999; assert.strictEqual(C.upBuy(st, 'fox'), true); }
assert.strictEqual(C.upOf(st, 'fox'), 9); assert.strictEqual(C.upNext(st, 'fox'), 0); assert.strictEqual(C.upBuy(st, 'fox'), false, '满阶不能再进阶');
// 装扮栏位互斥（新栏位）
st = C.fresh(); st.coins = 9999;
['flower', 'glasses', 'clip', 'headphones', 'halo', 'crown', 'cape', 'scarf', 'wings', 'bag', 'wand'].forEach(id => assert.strictEqual(C.buy(st, id), true, 'buy ' + id));
assert.strictEqual(C.wear(st, 'clip'), true); assert.strictEqual(C.wear(st, 'headphones'), true);
assert(C.worn(st, 'headphones') && !C.worn(st, 'clip'), '头饰互斥：耳机换下星星发卡');
assert.strictEqual(C.wear(st, 'cape'), true); assert.strictEqual(C.wear(st, 'scarf'), true);
assert(C.worn(st, 'scarf') && !C.worn(st, 'cape'), '颈饰互斥：围巾换下披风');
assert.strictEqual(C.wear(st, 'wings'), true); assert.strictEqual(C.wear(st, 'bag'), true);
assert(C.worn(st, 'wings') && C.worn(st, 'bag') && C.worn(st, 'headphones') && C.worn(st, 'scarf'), '不同栏位可同时戴');
// 每件装扮同一时间只能给一只宠物戴（每只宠物独立穿戴）
st = C.fresh(); st.coins = 9999; C.buy(st, 'flower'); C.buy(st, 'scarf');
assert.strictEqual(C.wear(st, 'flower'), true); assert.strictEqual(C.wear(st, 'scarf'), true); assert(C.worn(st, 'flower') && C.worn(st, 'scarf'));
st.pet.kind = 'rabbit';
assert(!C.worn(st, 'flower') && !C.worn(st, 'scarf'), '换宠物后不会自动戴着别的宠物的装扮');
assert.strictEqual(C.wornOwner(st, 'flower'), 'fox');
assert.strictEqual(C.wear(st, 'flower'), true);
assert(C.worn(st, 'flower') && C.wornOwner(st, 'flower') === 'rabbit' && C.wornBy(st, 'fox').indexOf('flower') < 0, '同一件装扮只能一只宠物戴');
st.pet.kind = 'fox'; assert(!C.worn(st, 'flower'), '换回狐狸时花已经被兔子拿走了');
assert.strictEqual(C.worn(st, 'scarf'), true, '狐狸自己的围巾还在');
assert.strictEqual(C.wornOwner(st, 'scarf'), 'fox');
// 喂零食：每天 3 次，15 金币一次
st = C.fresh(); st.coins = 100;
assert.strictEqual(C.feedLeft(st), 3);
assert.strictEqual(C.feedBuy(st), true); assert.strictEqual(st.love, 1); assert.strictEqual(st.coins, 85);
C.feedBuy(st); C.feedBuy(st);
assert.strictEqual(C.feedLeft(st), 0); assert.strictEqual(C.feedBuy(st), false, '每天最多喂 3 次');
assert.strictEqual(st.love, 3);
ok();
console.log('PASS: curriculum(66d/26letters/' + nw + 'words/' + tricky.length + 'tricky/41phonemes/' + Object.keys(AUDIO).length + 'clips), day-plan words, decodable spell, scheduler, review pick, options, assess, early-finish carry, pet stages, shop, mastery, weak items, forecast, graduation, pets/upgrade/feed. checks=' + n);
