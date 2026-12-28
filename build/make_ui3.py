# -*- coding: utf-8 -*-
"""由 V0.3 模板生成 V1.0 界面模板 build/ui3.html（沿用样式与背景，新增界面骨架与样式）"""
import pathlib, re
src = pathlib.Path('build/ui2.html').read_text(encoding='utf-8')
style = re.search(r'<style>(.*?)</style>', src, re.S).group(1)
# 取世界背景与符号定义
world = re.search(r'(<svg width="0" height="0".*?</svg>\s*<svg id="world".*?</svg>)', src, re.S).group(1)

EXTRA = r"""
.coin{width:26px;height:26px;vertical-align:middle}.badge.coins{background:#fff6da}
.parts{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0 4px}
.part{background:#eef6f0;border-radius:14px;padding:7px 13px;font-size:15px;font-weight:700;color:#2c5a52;display:flex;gap:6px;align-items:center}
.part b{background:#177c6b;color:#fff;border-radius:50%;width:23px;height:23px;display:inline-flex;align-items:center;justify-content:center;font-size:12px}
.part.off{opacity:.4}
.start{font-size:23px;min-height:62px;padding:13px 42px;border-radius:36px;margin-top:8px}
.center{text-align:center}
.sub{font-size:16px;color:#56726f;margin:4px 0 2px}
.opts{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:14px auto 6px;max-width:760px}
.opt{font:700 clamp(34px,4.4vw,54px)/1.1 'Trebuchet MS',sans-serif;min-width:clamp(90px,11vw,138px);min-height:clamp(74px,10vh,100px);background:#ddf4f0;border:2px solid #a3cec9;box-shadow:0 6px #a3cec9;border-radius:22px;padding:8px 14px;color:#205445}
.opt:nth-child(2){background:#fff0c9;border-color:#ecc886;box-shadow:0 6px #ecc886}
.opt:nth-child(3){background:#fce3dc;border-color:#ecb4a4;box-shadow:0 6px #ecb4a4}
.opt.snd{background:#fff3d6;border-color:#f0cf8e;box-shadow:0 6px #e9c47c;color:#7a4a12;font-size:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-width:clamp(108px,13vw,170px)}
.opt.snd svg{width:30px;height:30px;margin:0}
.opt.snd.sel{outline:4px solid #ffb64e;background:#ffe9b8}
.opt.ok{background:#d4f6d9!important;border-color:#59b586!important;box-shadow:0 6px #59b586!important;outline:4px solid #4ca472}
.opt.bad{background:#ffe4d6!important;border-color:#e58b63!important;box-shadow:0 6px #e58b63!important}
.opt:disabled{opacity:.8}
.gcard{background:#e9f7f1;border-radius:26px;padding:14px 18px;margin:10px auto;max-width:760px;display:flex;align-items:center;gap:18px;flex-wrap:wrap;justify-content:center}
.gcard .g{font:700 clamp(66px,7.4vw,104px)/1 'Trebuchet MS',sans-serif;color:#177c6b;letter-spacing:2px}
.gcard .ipa{font-size:26px;font-weight:800;color:#d36926}
.tip{font-size:16px;color:#3c625d;max-width:540px;text-align:left;line-height:1.65;margin:0}
.exrow{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:8px 0}
.exrow button{background:#fff;border:2px solid #c8ded4;box-shadow:0 3px #c8ded4;font-size:17px;min-height:42px;padding:6px 14px}
.exrow button small{font-weight:600;color:#6a837e;margin-left:4px}
.chunks{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:10px 0}
.chunk{font:700 clamp(32px,4.2vw,54px)/1 'Trebuchet MS',sans-serif;background:#fff;border:2px solid #c8ded4;border-radius:14px;padding:10px 16px;color:#205445;min-height:0}
.chunk.hl{background:#fff3d6;border-color:#f0cf8e}
.chunk.blank{background:#eef4f1;border-style:dashed;color:#9fb5ae}
.chunkbtn{font:700 clamp(30px,4vw,50px)/1 'Trebuchet MS',sans-serif;min-width:clamp(84px,10vw,128px);min-height:clamp(70px,9vh,96px);background:#fff;border:2px solid #c8ded4;box-shadow:0 5px #c8ded4;border-radius:18px;color:#205445}
.petspell{font:700 clamp(42px,5.2vw,72px)/1.2 'Trebuchet MS',sans-serif;letter-spacing:8px;color:#205445;margin:8px 0}
.petspell em{font-style:normal;color:#d36926;text-decoration:underline wavy #e58b63}
.sent{font:700 clamp(22px,2.5vw,34px)/1.6 'Trebuchet MS',sans-serif;color:#205445;margin:8px 0;letter-spacing:1px}
.sentzh{font-size:16px;color:#6a837e;margin:0 0 8px}
.chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0}
.wchip{background:#fff;border:2px solid #c8ded4;box-shadow:0 3px #c8ded4;font-size:19px;min-height:44px;padding:6px 14px;border-radius:14px}
.wchip.used{opacity:.32}
.wchip.bad{background:#ffe4d6;border-color:#e58b63}
.rrow{display:flex;justify-content:space-between;align-items:center;padding:9px 4px;border-bottom:1px dashed #d4ded4;font-weight:700;max-width:560px;margin:0 auto}
.pill{display:inline-block;border-radius:12px;padding:3px 8px;font-size:13px;font-weight:800;min-width:30px;text-align:center}
.pill.s0{background:#eef1ee;color:#7a8a85}.pill.s1{background:#fff3d6;color:#8a5a12}.pill.s2{background:#e3f1fb;color:#1d5e8a}.pill.s3{background:#e2f5e9;color:#14755c}.pill.s4{background:#d4f6d9;color:#0f6b45}
.pgrid{display:grid;grid-template-columns:minmax(110px,1fr) repeat(4,44px);gap:6px 8px;font-size:14px;align-items:center;margin-top:6px;max-width:520px}
.pgrid .h{font-weight:800;color:#41736d;font-size:12px;text-align:center}
.pgrid .g{font-weight:800;font-size:17px;color:#205445}
.pgrid .g small{font-weight:600;color:#6a837e;font-size:12px;margin-left:4px}
.stageblk{margin:12px 0;border-top:1px dashed #d4ded4;padding-top:8px}
.stageblk h4{margin:4px 0;font-size:16px;color:#177c6b}
.shopgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px;margin:12px 0}
.shopitem{background:#f4faf6;border:2px solid #d5e8e0;border-radius:18px;padding:10px;text-align:center;font-weight:700;font-size:15px}
.shopitem .ic{font-size:30px;display:block;line-height:1.3}
.shopitem button{width:100%;margin-top:6px;min-height:38px;font-size:14px}
.shopitem.owned{background:#fff8e2;border-color:#f0cf8e}
.shopitem.worn{outline:3px solid #48ba90}
.petpick{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:10px 0}
.petpick button{min-height:40px;font-size:15px;padding:6px 12px}
.petpick button.sel{background:#ffe6a6;outline:3px solid #ffb64e}
.phonlib{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;margin:10px 0}
.phonlib button{min-height:46px;font-size:15px;display:flex;flex-direction:column;gap:2px;align-items:center;padding:6px 4px;background:#f4faf6;border:2px solid #d5e8e0;box-shadow:0 3px #cfe3da}
.phonlib small{font-weight:600;color:#6a837e;font-size:11px}
.petwrap{width:100%;height:100%;line-height:0}
.petwrap svg{width:100%;height:auto;max-height:44vh;overflow:visible}
.cert{background:#fffdf2;border:4px double #d9b25f;border-radius:18px;padding:16px 14px;max-width:560px;margin:12px auto;text-align:center}
.cert h2{margin:4px 0 6px;color:#a06325;letter-spacing:3px}
.cert p{margin:4px 0;font-size:15px}
.celebrate{animation:hop .58s ease-in-out 2}
.smallbtn{min-height:36px;font-size:14px;padding:5px 12px}
.growline{display:flex;justify-content:center;gap:8px;align-items:center;margin:8px 0;font-weight:700;color:#2c5a52}
.wakebox{display:flex;align-items:center;justify-content:center;gap:8px;margin:4px auto}
.wakePet{width:min(36vw,170px);height:min(27vw,130px);line-height:0}
.wakePet svg{width:100%;height:100%;max-height:none}
.wakesun{font-size:34px;animation:hop .9s ease-in-out infinite}
.bchunk{cursor:pointer;transition:transform .12s}
.bchunk.on{background:#fff3d6;border-color:#f0cf8e;box-shadow:0 4px #e9c47c}
.bchunk.hl{outline:4px solid #ffb64e;transform:scale(1.08)}
.bchunk.ok,.chunk.ok{background:#d4f6d9;border-color:#59b586}
.bchunk small{display:block;font-size:11px;font-weight:700;color:#8a9c97;margin-top:2px}
.giftbox{min-height:46px;margin:4px 0}
.gift{font-size:40px;display:inline-block;animation:hop .6s ease-in-out 2}
.gems{display:flex;gap:10px;justify-content:center;margin:14px 0 6px;min-height:50px}
.gem{width:46px;height:46px;border-radius:50%;border:2px dashed #a3cec9;background:#f2fbf8;display:inline-flex;align-items:center;justify-content:center;font-size:24px}
.gem.on{border-style:solid;border-color:#59b586;background:#e8fbf1}
.gemBtn{font-size:20px;min-height:54px}
.chunkbtn.used{opacity:.25;pointer-events:none}
.chunkbtn.bad{background:#ffe4d6;border-color:#e58b63;box-shadow:0 5px #e58b63}
.paperbox{background:#fffdf5;border:2px solid #e7dcc0;border-radius:20px;padding:12px 16px;max-width:520px;margin:10px auto;text-align:center}
.paperline{display:flex;justify-content:space-between;font-size:15px;color:#6a837e;font-weight:700}
.pword{font:700 clamp(34px,4.6vw,58px)/1.3 'Trebuchet MS',sans-serif;letter-spacing:6px;color:#205445;margin:6px 0;border-bottom:2px dashed #d9c9a0;padding-bottom:6px}
.chunk.small{font-size:22px;padding:6px 12px;border-radius:12px}
.shoppet{display:flex;flex-direction:column;align-items:center;gap:4px;background:linear-gradient(#eaf7f2,#f8fcf9);border:2px solid #d5e8e0;border-radius:22px;padding:8px;margin-bottom:8px}
.shopstage{width:min(52vw,220px);height:min(42vw,180px);line-height:0}
.shopstage svg{width:100%;height:100%;max-height:none;overflow:visible}
.shopmeta{font-size:15px;color:#2c5a52}
.shopmeta b{font-size:19px;color:#177c6b}
.shopitem.owned button.soft{background:#eef6f0}
.badge.coins{position:relative}
.badge.coins.bump{animation:bump .45s ease-out}
.fly{position:absolute;right:-4px;top:-8px;font-size:13px;font-weight:800;color:#d36926;opacity:0;pointer-events:none;white-space:nowrap}
.fly.go{animation:flyup 1.1s ease-out}
@keyframes bump{40%{transform:scale(1.14)}}
@keyframes flyup{0%{opacity:0;transform:translateY(8px) scale(.7)}25%{opacity:1;transform:translateY(-4px) scale(1.1)}100%{opacity:0;transform:translateY(-30px) scale(1)}}
.combo{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:6;background:#fff3d6;border:2px solid #f0cf8e;border-radius:20px;padding:6px 16px;font-weight:800;color:#8a5a12;opacity:0;pointer-events:none;box-shadow:0 4px #e9c47c;white-space:nowrap}
.combo.go{animation:comboPop 1.4s ease-out}
@keyframes comboPop{0%{opacity:0;transform:translate(-50%,-12px) scale(.8)}18%{opacity:1;transform:translate(-50%,0) scale(1.08)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-8px)}}
.hlg{color:#d36926}
.wordchips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0 4px}
.wordchips .wchip{font-size:17px;min-height:40px;padding:5px 12px}
.badges{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:8px 0 4px}
.badge-item{width:74px;padding:8px 4px;border-radius:16px;background:#f1f5f2;border:2px dashed #cfdcd6;display:flex;flex-direction:column;align-items:center;font-size:26px;line-height:1.25;opacity:.45}
.badge-item.on{opacity:1;background:#fff8e2;border:2px solid #f0cf8e;animation:hop .5s ease-in-out}
.badge-item small{font-size:12px;font-weight:700;color:#41736d}
.cntbtn{font-size:24px;min-width:88px}
.gem.on{animation:gemPop .45s ease-out}
@keyframes gemPop{0%{transform:scale(.4)}60%{transform:scale(1.2)}100%{transform:scale(1)}}
.sound button:disabled{opacity:.45;filter:grayscale(.7);box-shadow:none}
.exrow button b.hlg{font-size:1.15em}
.exrow button.found{background:#d4f6d9;border-color:#59b586;box-shadow:0 3px #59b586}
.exrow button.bad{background:#ffe4d6;border-color:#e58b63;box-shadow:0 3px #e58b63}
.nav button:disabled{opacity:.45;filter:grayscale(.5);box-shadow:none}
.tools{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:10px 0 4px}
.tools button:disabled{opacity:.45;filter:grayscale(.6);box-shadow:none}
.opt.sel{outline:4px solid #ffb64e;background:#ffe9b8}
.outline{margin:6px 0 4px}
.ostage{margin:14px 0 4px;font-size:15px;color:#177c6b;font-weight:800;border-bottom:2px dashed #cfe3da;padding-bottom:4px}
.orow{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:#f6faf7;border:2px solid #d9e9e1;border-radius:14px;padding:7px 12px;margin:6px 0;font-size:15px;line-height:1.35;min-height:44px;box-shadow:none}
.orow .od{font-weight:800;color:#177c6b;flex:0 0 auto}
.orow .ot{flex:1;font-weight:700}
.orow .ot small{display:block;font-weight:600;color:#5b8078;font-size:12.5px}
.orow .otag{flex:0 0 auto;font-size:12px;font-weight:800;border-radius:10px;padding:3px 8px;background:#e3f1ec;color:#2c6b5f}
.orow .otag.new{background:#fff0c9;color:#8a5a12}
.orow .otag.test{background:#ffe1d6;color:#a24a2c}
.orow.done{background:#eef8f1}
.orow.cur{border-color:#ffb64e;background:#fff8e2}
@media(max-width:760px){.garden{flex-direction:row;align-items:center;width:100%;gap:10px;min-height:104px;height:auto}.pet{order:-1;width:126px;flex:0 0 126px}.pet svg{max-height:150px}.talk{margin:0;padding:10px 14px;max-width:none;flex:1;font-size:15px}}
@media(max-width:760px){.opt{min-width:84px;border-radius:16px;padding:6px 10px}.opt.snd{min-width:98px}.gcard{gap:10px;padding:10px}.pgrid{grid-template-columns:minmax(90px,1fr) repeat(4,38px);gap:5px 6px}.pgrid .g{font-size:15px}.petspell{letter-spacing:4px}}
.psg{background:#f3faf6;border:2px solid #cfe3da;border-radius:22px;padding:14px 16px;margin:10px auto;max-width:760px}
.pline{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;margin:6px 0;font:700 clamp(18px,2.1vw,26px)/1.5 'Trebuchet MS',sans-serif;color:#205445}
.pword{font:inherit;font-weight:700;background:#fff;border:2px solid #c8ded4;border-radius:12px;min-height:0;padding:2px 9px;color:#205445;box-shadow:0 2px #c8ded4}
.pword.found{background:#d4f6d9;border-color:#59b586;box-shadow:0 2px #59b586}
.pword.bad{background:#ffe4d6;border-color:#e58b63;box-shadow:0 2px #e58b63}
.pdicsent{font:700 clamp(20px,2.4vw,30px)/1.6 'Trebuchet MS',sans-serif;color:#177c6b;background:#fff8e2;border:2px dashed #f0cf8e;border-radius:18px;padding:12px 16px;margin:12px auto;max-width:720px}
.petspell{display:flex;align-items:center;justify-content:center;gap:8px}
.petchunk{font:inherit;font-weight:700;letter-spacing:0;background:#fff;border:2px solid #c8ded4;box-shadow:0 4px #c8ded4;border-radius:14px;min-height:0;padding:4px 12px;color:#205445}
.petchunk.wrong{color:#d36926;border-color:#f0cf8e;background:#fff8e2;box-shadow:0 4px #e9c47c}
.petchunk.tapped{background:#fff3d6;transform:translateY(2px)}
.upbox{background:linear-gradient(#fffaf0,#fff4d9);border:2px solid #f0cf8e;border-radius:22px;padding:12px 16px;margin:10px auto;max-width:620px;text-align:center}
.uphead{display:flex;justify-content:space-between;align-items:center;font-size:17px;color:#8a5a12;gap:8px}
.uphead span{font-weight:800;color:#d36926}
.pips{display:flex;gap:6px;justify-content:center;margin:10px 0 6px}
.pip{width:22px;height:22px;border-radius:50%;border:2px dashed #e0c48a;background:#fffdf6;display:inline-block}
.pip.on{border-style:solid;border-color:#f0a93c;background:radial-gradient(circle at 35% 30%,#fff3c4,#ffb64e);box-shadow:0 2px #e09a3a}
.upsub{margin:2px 0 8px;font-size:14.5px;color:#7a5a2a;font-weight:700}
.petpick button{display:flex;flex-direction:column;align-items:center;gap:1px;line-height:1.25}
.petpick button small{font-weight:700;font-size:11.5px;color:#7a8f89}
.petpick button.sel small{color:#8a5a12}
.shopitem .owner{display:block;font-size:11.5px;font-weight:700;color:#8a5a12;margin-top:2px}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.shake{animation:shake .32s ease-in-out}
/* 旧版浏览器内核（X5/Chromium<79）不支持 clamp()：先写固定尺寸兜底，再用 clamp 覆盖（新内核仍用 clamp） */
.opt{font:700 44px/1.1 'Trebuchet MS',sans-serif;font-size:clamp(34px,4.4vw,54px);min-width:104px;min-width:clamp(90px,11vw,138px);min-height:84px;min-height:clamp(74px,10vh,100px)}
.opt.snd{min-width:120px;min-width:clamp(108px,13vw,170px);font-size:20px}
.gcard .g{font:700 84px/1 'Trebuchet MS',sans-serif;font-size:clamp(66px,7.4vw,104px)}
.chunk{font:700 42px/1 'Trebuchet MS',sans-serif;font-size:clamp(32px,4.2vw,54px)}
.chunkbtn{font:700 40px/1 'Trebuchet MS',sans-serif;font-size:clamp(30px,4vw,50px);min-width:96px;min-width:clamp(84px,10vw,128px);min-height:78px;min-height:clamp(70px,9vh,96px);padding:10px 18px}
.petspell{font:700 54px/1.2 'Trebuchet MS',sans-serif;font-size:clamp(42px,5.2vw,72px)}
.petchunk{font-size:inherit;min-height:56px;padding:6px 14px}
.sent{font:700 27px/1.6 'Trebuchet MS',sans-serif;font-size:clamp(22px,2.5vw,34px)}
.pline{font:700 22px/1.5 'Trebuchet MS',sans-serif;font-size:clamp(18px,2.1vw,26px)}
.pdicsent{font:700 24px/1.6 'Trebuchet MS',sans-serif;font-size:clamp(20px,2.4vw,30px)}
"""

COIN = '<svg class="coin" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#ffcf58" stroke="#dea538" stroke-width="2"/><circle cx="16" cy="16" r="9" fill="none" stroke="#dea538" stroke-width="1.6"/><path d="M16 10v12M12.5 13.5h5.2a2.2 2.2 0 0 1 0 4.4h-4a2.2 2.2 0 0 0 0 4.4h5" stroke="#a06325" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'

html = f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#d5f2ee"><title>小狐拼读 · My Pet Phonics V1.0</title><style>{style}{EXTRA}</style></head><body>
{world}
<div class="page"><header><div class="brand"><svg class="logo" viewBox="0 0 50 50"><rect x="1" y="1" width="48" height="48" rx="17" fill="#166e60"/><g fill="#fff8dc"><ellipse cx="12" cy="22" rx="4" ry="5"/><ellipse cx="20" cy="15" rx="4.3" ry="5.5"/><ellipse cx="31" cy="15" rx="4.3" ry="5.5"/><ellipse cx="39" cy="22" rx="4" ry="5"/><path d="M13 34Q25 12 37 34Q39 42 26 38Q11 41 13 34"/></g></svg><div><strong>小狐拼读</strong><small>My Pet Phonics</small></div></div><div class="badge coins">{COIN}<span id="coins">0</span><span class="fly" id="fly"></span></div><button id="shopBtn" class="smallbtn">装扮</button><button id="soundBtn" class="smallbtn">声音</button><button id="parents" class="smallbtn"><svg><use href="#book"/></svg>家长</button></header>
<main><aside class="garden" id="garden"><div id="talk" class="talk">今天也来陪我学习吧！</div><button class="pet" id="pet" aria-label="和宠物打招呼"><div id="petbox" class="petwrap"></div></button><div class="tag"><span id="petname">栗栗</span> <span id="level">Lv.1</span><div class="meter" id="growth"></div></div></aside>
<section class="book" id="panel"><div class="line"><div class="phase" id="phase">我的魔法宠物学院</div><div id="dots" class="dots"></div></div><div id="stage"></div><div id="combo" class="combo"></div><div id="alert" role="alert" hidden></div></section></main><footer>小狐拼读 · 正式版 V1.1.2　<span id="saveState">进度只保存在这台设备上</span></footer></div>
<div class="overlay" hidden id="overlay"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><div class="line"><h2 id="mt"></h2><button id="close">关闭</button></div><div id="body"></div></section></div>
<script>const CUR=/*CUR*/;const AUDIO=/*SOUNDS*/;
/*CORE*/
/*APP*/
</script></body></html>
'''
pathlib.Path('build/ui3.html').write_text(html, encoding='utf-8')
print('ui3 ok', len(html))
