import re,pathlib,urllib.parse,subprocess,time,concurrent.futures as cf
need=['b','c','k','d','g','p','t','n','h','l','r','v','w','y','z','x','qu','ch','sh','th','ng','nk','e','u','ai','ee','igh','oi','ow','oo']
outdir=pathlib.Path('build/voice1')
def fetch(p):
    out=outdir/f'phonicademy-{p}.mp3'
    if out.exists() and out.stat().st_size>3000: return p,'cached'
    s=pathlib.Path(f'/tmp/phpages/{p}.html').read_text(encoding='utf-8',errors='replace')
    m=re.search(r'https://firebasestorage\.googleapis\.com[^"\\]+?\.mp3\?alt=media\\u0026token=[0-9a-f-]+', s)
    if not m: return p,'no-url'
    url=m.group(0).replace('\\u0026','&'); enc=urllib.parse.quote(url,safe='')
    for attempt in range(14):
        proxy='https://api.allorigins.win/raw?url='+enc
        r=subprocess.run(['curl','-s','--max-time','20','-o',str(out),'-w','%{http_code} %{size_download} %{content_type}',proxy],capture_output=True,text=True)
        if r.stdout.startswith('200') and 'audio' in r.stdout:
            return p,f'ok {r.stdout}'
        time.sleep(0.8)
    return p,'FAILED'
with cf.ThreadPoolExecutor(max_workers=4) as ex:
    for p,res in ex.map(fetch,need):
        print(p,res,flush=True)
