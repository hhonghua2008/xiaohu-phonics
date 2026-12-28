# -*- coding: utf-8 -*-
"""V1.0 打包：把课程数据、AAC 语音、核心逻辑与界面合成单文件 web/index.html"""
import pathlib, subprocess, wave, array, base64, json, sys, struct, concurrent.futures as cf
sys.path.insert(0, str(pathlib.Path('build/mp3lib').resolve()))
import lameenc

P = pathlib.Path
ROOT = P('.')
TMP = ROOT / 'build/aac3'; TMP.mkdir(parents=True, exist_ok=True)
CUR = json.loads((ROOT / 'build/curriculum.json').read_text(encoding='utf-8'))

def read_wav(path):
    with wave.open(str(path)) as w:
        hz = w.getframerate(); ch = w.getnchannels(); a = array.array('h', w.readframes(w.getnframes()))
    if ch == 2:
        a = array.array('h', [(a[i] + a[i + 1]) // 2 for i in range(0, len(a), 2)])
    return hz, a

def write_wav(path, hz, a):
    with wave.open(str(path), 'wb') as w:
        w.setparams((1, 2, hz, 0, 'NONE', 'not compressed')); w.writeframes(array.array('h', a).tobytes())

def af(*args):
    subprocess.run(['afconvert'] + [str(x) for x in args], check=True, capture_output=True)

def trim(a, hz, thr=0.006, pad=0.045):
    mx = max(map(abs, a)) or 1
    idx = [i for i, x in enumerate(a) if abs(x) > mx * thr]
    if not idx: return a
    p = int(hz * pad)
    return a[max(0, min(idx) - p): min(len(a), max(idx) + p)]

def norm(a, peak=25000, maxgain=2.2):
    mx = max(map(abs, a)) or 1
    g = min(maxgain, peak / mx)
    return array.array('h', (max(-32768, min(32767, int(x * g))) for x in a))

def encode(key, hz, a):
    """把 16 位 PCM 编码为 32kbps 单声道 MP3（各浏览器与学习机 QQ 浏览器均可直接播放）"""
    e = lameenc.Encoder(); e.set_bit_rate(32); e.set_in_sample_rate(hz); e.set_channels(1); e.set_quality(5)
    out = e.encode(array.array('h', a).tobytes()) + e.flush()
    return key, 'data:audio/mpeg;base64,' + base64.b64encode(out).decode(), round(len(a) / hz, 2), len(out)

def do_mp3(key, mp3, kind):
    wav = TMP / f'{key}_src.wav'
    af('-f', 'WAVE', '-d', 'LEI16@22050', '-c', '1', mp3, wav)
    hz, a = read_wav(wav)
    if kind == 'word':
        a = trim(a, hz, 0.006, 0.045); a = norm(a, 25000, 2.2)
    elif kind == 'sent':
        a = trim(a, hz, 0.004, 0.08); a = norm(a, 25000, 2.2)
    else:
        a = trim(a, hz, 0.01, 0.04); a = norm(a, 25000, 2.2)
    assert len(a) / hz > 0.15, (key, len(a) / hz)
    return encode(key, hz, a)

def do_phon(k):
    hz, a = read_wav(ROOT / 'build/phon3' / f'{k}.wav')
    assert len(a) / hz > 0.08, (k, len(a) / hz)
    return encode('phon_' + k, hz, a)

def do_fx(k):
    hz, a = read_wav(ROOT / 'build/fx' / f'{k}.wav')
    assert len(a) / hz > 0.08, (k, len(a) / hz)
    return encode(k, hz, a)

def main():
    jobs = []
    for w in CUR['words']:
        for pre in ('w_', 'ws_'):
            mp3 = ROOT / 'build/voice3' / f'{pre}{w}.mp3'
            if not mp3.exists(): print('MISSING AUDIO', pre, w); continue
            jobs.append(('mp3', pre + w, mp3, 'word'))
    for d in CUR['days']:
        if d.get('sentence'):
            for pre in ('s_', 'ss_'):
                jobs.append(('mp3', f'{pre}{d["d"]}', ROOT / 'build/voice3' / f'{pre}{d["d"]}.mp3', 'sent'))
        if d.get('passage'):
            for i in range(len(d['passage']['sentences'])):
                for pre in ('p_', 'ps_'):
                    jobs.append(('mp3', f'{pre}{d["d"]}_{i}', ROOT / 'build/voice3' / f'{pre}{d["d"]}_{i}.mp3', 'sent'))
    for mp3 in sorted((ROOT / 'build/voice3').glob('u_*.mp3')):
        jobs.append(('mp3', mp3.stem, mp3, 'ui'))
    phon = sorted(p.stem for p in (ROOT / 'build/phon3').glob('*.wav'))
    fxw = sorted(p.stem for p in (ROOT / 'build/fx').glob('*.wav'))
    out = {}
    with cf.ThreadPoolExecutor(max_workers=8) as ex:
        futs = [ex.submit(do_mp3, k, m, kind) for _, k, m, kind in jobs] + [ex.submit(do_phon, k) for k in phon] + [ex.submit(do_fx, k) for k in fxw]
        for f in futs:
            key, uri, dur, size = f.result()
            out[key] = uri
    (ROOT / 'build/audio3.json').write_text(json.dumps(out), encoding='utf-8')
    total = sum(len(v) for v in out.values())
    print('clips', len(out), 'base64 MB', round(total / 1e6, 2))
    ui = (ROOT / 'build/ui3.html').read_text(encoding='utf-8')
    html = (ui.replace('/*CUR*/', json.dumps(CUR, ensure_ascii=False))
              .replace('/*SOUNDS*/', json.dumps(out))
              .replace('/*CORE*/', (ROOT / 'build/core3.js').read_text(encoding='utf-8'))
              .replace('/*APP*/', (ROOT / 'build/pets.js').read_text(encoding='utf-8') + '\n' + (ROOT / 'build/app3.js').read_text(encoding='utf-8')))
    (ROOT / 'web').mkdir(parents=True, exist_ok=True)
    (ROOT / 'web/index.html').write_text(html, encoding='utf-8')
    print('html MB', round(len(html) / 1e6, 2))

if __name__ == '__main__':
    main()
