# -*- coding: utf-8 -*-
"""合成界面短音效（WAV）：正确/连对/金币/完成环节/温柔提示/宝石。不依赖外部素材。"""
import math, pathlib, wave, array

HZ = 22050
OUT = pathlib.Path('build/fx'); OUT.mkdir(parents=True, exist_ok=True)


def tone(buf, start, freq, dur, amp=0.5, decay=6.0, harmonics=(1.0, 0.28, 0.1)):
    i0 = int(start * HZ); n = int(dur * HZ)
    need = i0 + n
    if len(buf) < need:
        buf.extend([0.0] * (need - len(buf)))
    for i in range(n):
        t = i / HZ
        env = min(1.0, t / 0.006) * math.exp(-decay * t) * (1.0 if t < dur - 0.01 else max(0.0, (dur - t) / 0.01))
        v = 0.0
        for h, a in enumerate(harmonics):
            v += a * math.sin(2 * math.pi * freq * (h + 1) * t)
        buf[i0 + i] += amp * env * v / sum(harmonics)


def save(name, buf, peak=0.78):
    mx = max(1e-6, max(abs(x) for x in buf))
    g = peak / mx
    a = array.array('h', (max(-32767, min(32767, int(x * g * 32767))) for x in buf))
    with wave.open(str(OUT / (name + '.wav')), 'wb') as w:
        w.setparams((1, 2, HZ, 0, 'NONE', 'not compressed'))
        w.writeframes(a.tobytes())
    print(name, round(len(buf) / HZ, 2), 's')


def main():
    b = []
    tone(b, 0.00, 1046.5, 0.10, 0.5, 7)
    tone(b, 0.10, 1318.5, 0.20, 0.5, 7)
    save('fx_ok', b)

    b = []
    for k, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
        tone(b, k * 0.065, f, 0.12, 0.45, 7)
    save('fx_combo', b)

    b = []
    tone(b, 0.00, 1568.0, 0.06, 0.5, 12)
    tone(b, 0.06, 2093.0, 0.22, 0.5, 9)
    save('fx_coin', b)

    b = []
    for k, f in enumerate([784.0, 1046.5, 1318.5, 1568.0]):
        tone(b, k * 0.085, f, 0.12, 0.42, 7)
    for f in (784.0, 1046.5, 1318.5, 1568.0):
        tone(b, 0.34, f, 0.34, 0.2, 5)
    save('fx_step', b)

    b = []
    tone(b, 0.00, 392.0, 0.09, 0.4, 8, (1.0, 0.15))
    tone(b, 0.09, 294.0, 0.18, 0.4, 7, (1.0, 0.15))
    save('fx_soft', b, 0.55)

    b = []
    for k, f in enumerate([2093.0, 2637.0, 3136.0]):
        tone(b, k * 0.045, f, 0.10, 0.4, 11, (1.0, 0.15))
    save('fx_gem', b, 0.62)


if __name__ == '__main__':
    main()
