# -*- coding: utf-8 -*-
"""批量生成 V1.0 语音：单词(正常/慢速)、句子(正常/慢速)、宠物语音。输出 build/voice3/<key>.mp3"""
import asyncio, json, pathlib, sys
import edge_tts

ROOT = pathlib.Path('build')
OUT = ROOT / 'voice3'; OUT.mkdir(exist_ok=True)
C = json.loads((ROOT / 'curriculum.json').read_text(encoding='utf-8'))
WORDS = C['words']; DAYS = C['days']; SAY = C.get('sayAs', {})

SONIA = 'en-GB-SoniaNeural'; RYAN = 'en-GB-RyanNeural'
# 个别词读音修正（自动转写发现 Sonia 把 dog 读成 Doug）
VOICE = {'dog': RYAN, 'dogs': RYAN}
UI = {
    'u_praise': 'Great job!', 'u_again': 'Try again!', 'u_hello': 'Hello!', 'u_write': 'Listen and write.',
    'u_great': 'Well done!', 'u_look': 'Look and listen.', 'u_read': 'Read with me.',
    'u_bye': 'See you tomorrow!', 'u_hatch': 'I am hatching!', 'u_grow': 'I am growing!',
    'u_coin': 'Coins for you!', 'u_teacher': 'I am the teacher today!', 'u_listen': 'Listen carefully.',
    'u_wake': 'Good morning! Let us play a sound game!', 'u_paper': 'Take out your notebook and pencil. Listen and write.',
    'u_seg': 'Listen carefully. How many sounds do you hear?', 'u_blend': 'Put the sounds together.',
}

def jobs():
    js = []
    for w in WORDS:
        text = SAY.get(w, w)
        v = VOICE.get(w, SONIA)
        js.append((f'w_{w}', text, v, '+0%'))
        js.append((f'ws_{w}', text, v, '-32%'))
    for d in DAYS:
        if d.get('sentence'):
            js.append((f's_{d["d"]}', d['sentence'], SONIA, '-8%'))
            js.append((f'ss_{d["d"]}', d['sentence'], SONIA, '-28%'))
        if d.get('passage'):
            for i, sent in enumerate(d['passage']['sentences']):
                js.append((f'p_{d["d"]}_{i}', sent, SONIA, '-8%'))
                js.append((f'ps_{d["d"]}_{i}', sent, SONIA, '-28%'))
    for k, t in UI.items():
        js.append((k, t, SONIA, '+0%'))
    return js

async def one(sem, key, text, voice, rate):
    out = OUT / f'{key}.mp3'
    if out.exists() and out.stat().st_size > 800:
        return key, 'cached'
    async with sem:
        for attempt in range(4):
            try:
                c = edge_tts.Communicate(text, voice, rate=rate)
                await c.save(str(out))
                if out.exists() and out.stat().st_size > 800:
                    return key, 'ok'
            except Exception as e:
                err = str(e)[:60]
                await asyncio.sleep(1.2 + attempt)
        return key, 'FAILED ' + err

async def main():
    js = jobs()
    only = sys.argv[1:] 
    if only:
        js = [j for j in js if any(j[0] == o or j[0].startswith(o) for o in only)]
    sem = asyncio.Semaphore(6)
    res = await asyncio.gather(*[one(sem, *j) for j in js])
    bad = [r for r in res if r[1].startswith('FAILED')]
    print('total', len(res), 'failed', len(bad))
    for b in bad: print(b)
    (ROOT / 'gen_audio_report.json').write_text(json.dumps(res))

if __name__ == '__main__':
    asyncio.run(main())
