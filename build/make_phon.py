# -*- coding: utf-8 -*-
"""整理 V1.0 全部音素：Phonicademy 原始素材 + 从英式慢速朗读中截取的音素。输出 build/phon3/<key>.wav"""
import pathlib, subprocess, wave, array, math

P = pathlib.Path
OUT = P('build/phon3'); OUT.mkdir(parents=True, exist_ok=True)
TMP = P('build/phon3/_tmp'); TMP.mkdir(parents=True, exist_ok=True)

def read_wav(path):
    with wave.open(str(path)) as w:
        hz = w.getframerate(); ch = w.getnchannels(); a = array.array('h', w.readframes(w.getnframes()))
    if ch == 2:
        a = array.array('h', [(a[i] + a[i + 1]) // 2 for i in range(0, len(a), 2)])
    return hz, a

def write_wav(path, hz, a):
    with wave.open(str(path), 'wb') as w:
        w.setparams((1, 2, hz, 0, 'NONE', 'not compressed')); w.writeframes(array.array('h', a).tobytes())

def mp3_to_wav(mp3):
    wav = TMP / (P(mp3).stem + '.wav')
    subprocess.run(['afconvert', '-f', 'WAVE', '-d', 'LEI16@22050', '-c', '1', str(mp3), str(wav)], check=True, capture_output=True)
    return wav

def trim(a, hz, thr=0.008, pad=0.03):
    mx = max(map(abs, a)) or 1
    idx = [i for i, x in enumerate(a) if abs(x) > mx * thr]
    if not idx: return a
    p = int(hz * pad)
    return a[max(0, min(idx) - p): min(len(a), max(idx) + p)]

def norm(a, peak=25000, maxgain=3.0):
    mx = max(map(abs, a)) or 1
    g = min(maxgain, peak / mx)
    return array.array('h', (max(-32768, min(32767, int(x * g))) for x in a))

def fade(a, hz, ms=14):
    n = int(hz * ms / 1000)
    a = array.array('h', a)
    for i in range(min(n, len(a))):
        k = i / n
        a[i] = int(a[i] * k); a[-1 - i] = int(a[-1 - i] * k)
    return a

# Phonicademy 里有些辅音音素把同一个音念了三遍（如 t-t-t），只保留第一遍
REPEAT3 = {'b', 'ch', 'd', 'g', 'h', 'j', 'k', 'nk', 'p', 'qu', 't', 'w', 'y'}

def one_rep(a, hz, pad=0.08):
    """只保留第一段发声（第一遍），后面重复的去掉；末尾加淡出。"""
    win = int(hz * 0.02); thr = 800
    segs = []; on = False; st = 0
    for i in range(0, len(a) - win, win):
        mx = max(abs(x) for x in a[i:i + win])
        if mx > thr and not on: on = True; st = i
        elif mx <= thr and on: on = False; segs.append((st, i))
    if on: segs.append((st, len(a)))
    if not segs: return a
    # 合并间隔小于 0.2 秒的段（同一个音的连续气流）
    merged = [list(segs[0])]
    for s, e in segs[1:]:
        if s - merged[-1][1] < hz * 0.2: merged[-1][1] = e
        else: merged.append([s, e])
    if len(merged) < 2: return a
    s, e = merged[0]
    end = min(len(a), e + int(hz * pad))
    out = array.array('h', a[max(0, s - int(hz * 0.01)):end])
    return fade(out, hz, 22)

# 1) 来自 Phonicademy 的音素
PHONIC = ['a', 'ai', 'b', 'ch', 'd', 'e', 'ee', 'f', 'g', 'h', 'i', 'igh', 'j', 'k', 'm', 'n', 'ng', 'nk', 'oi', 'oo_long', 'ow', 'p', 'qu', 'r', 's', 'sh', 't', 'th', 'u', 'v', 'w', 'y', 'z']
# 已下载但键名不同
ALIAS = {'oo_long': 'oo'}
# 2) 从英式慢速朗读中截取的音素：key -> (源 wav, 起始秒, 结束秒, 最大增益)
SLICES = {
    'thv': ('build/slice/ws_that.wav', 0.165, 0.290, 9.0),
    'oo_short': ('build/slice/ws_book.wav', 0.285, 0.495, 3.0),
    'ur': ('build/slice/ws_bird.wav', 0.295, 0.610, 3.0),
    'ar': ('build/slice/ws_car.wav', 0.315, 0.715, 3.0),
    'air': ('build/slice/ws_hair.wav', 0.305, 0.635, 3.0),
    'ear': ('build/slice/ws_hear.wav', 0.305, 0.705, 3.0),
    'oa': ('build/slice/ws_boat.wav', 0.295, 0.545, 3.0),
    'aw': ('build/slice/ws_saw.wav', 0.435, 0.865, 3.0),
}

done = []
for k in PHONIC:
    src = P('build/voice1') / f'phonicademy-{ALIAS.get(k, k)}.mp3'
    if not src.exists() or src.stat().st_size < 3000:
        src = P('build/voice2') / f'phonicademy-{ALIAS.get(k, k)}.wav'
    if not src.exists():
        print('MISSING', k); continue
    wav = src if src.suffix == '.wav' else mp3_to_wav(src)
    hz, a = read_wav(wav)
    a = trim(a, hz, 0.012, 0.03)
    a = fade(norm(a, 25000, 3.0), hz, 12)
    if k in REPEAT3: a = one_rep(a, hz)
    write_wav(OUT / f'{k}.wav', hz, a)
    done.append((k, len(a) / hz, 'phonicademy'))

# o：从 dog 慢速朗读截取的英式 /ɒ/（沿用 V0.3 已验证素材）
hz, a = read_wav('build/voice2/phon-o.wav')
a = fade(norm(trim(a, hz, 0.02, 0.01), 25000, 2.5), hz, 10)
write_wav(OUT / 'o.wav', hz, a); done.append(('o', len(a) / hz, 'slice dog'))

# l：Phonicademy 的 /l/ 偏「暗 l」（舌根抬起，F2 仅约 700Hz，听感像「欧/乌」），
# 换用 boringacademy.com 的「亮 l」示范音频（截取第一遍），F2 约 1050Hz，更接近 lip 开头的 l
hz, a = read_wav('build/voice2/phon-l-light.wav')
a = fade(norm(trim(a, hz, 0.012, 0.03), 25000, 2.5), hz, 12)
write_wav(OUT / 'l.wav', hz, a); done.append(('l', len(a) / hz, 'boringacademy'))

for k, (src, t0, t1, g) in SLICES.items():
    hz, a = read_wav(src)
    seg = array.array('h', a[int(hz * t0):int(hz * t1)])
    seg = norm(seg, 25000, g)
    seg = fade(seg, hz, 14)
    write_wav(OUT / f'{k}.wav', hz, seg)
    done.append((k, len(seg) / hz, 'slice ' + P(src).stem))

for k, dur, s in done:
    print(f'{k:9s} {dur:.2f}s  {s}')
print('total', len(done))
