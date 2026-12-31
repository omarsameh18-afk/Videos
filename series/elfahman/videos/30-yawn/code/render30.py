"""Pictures of #30. python3 render30.py stills out/s.png 0.34 0 3.6 4:.5 ...   (12:.5 = middle of line 12, lines 0-18)
   python3 render30.py video out/pic.mp4 60 1 4    (fps, scale, parallel workers) -> silent H.264, no sound
   python3 render30.py thumb out/thumb.png
Needs words.json + env.json (mouth 0..1, 60 per second) beside it, else the estimated words. pip install playwright (python); browser: $CHROME or any installed chrome."""
import sys,json,os,glob,shutil,subprocess
from concurrent.futures import ProcessPoolExecutor
D=os.path.dirname(os.path.abspath(__file__)); f=lambda n:os.path.join(D,n)
W=json.load(open(f('words.json') if os.path.exists(f('words.json')) else f('words.est.json'))); END=round(round((W[-1]['e']+.15)*60)/60,4)
ENV=json.load(open(f('env.json'))) if os.path.exists(f('env.json')) else None
ST=[next(x['s'] for x in W if x['line']==i) for i in range(19)]+[END]
def exe():
    c=[os.environ.get('CHROME')]+[shutil.which(x) for x in('google-chrome','chromium','chromium-browser')]+sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium*/chrome-linux*/*'))+glob.glob('/opt/pw-browsers/chromium*/chrome-linux*/*')+glob.glob('node_modules/.remotion/**/chrome-headless-shell',recursive=True))
    for x in c:
        if x and os.access(x,os.X_OK) and os.path.isfile(x) and ('chrom' in os.path.basename(x) or 'headless' in os.path.basename(x)): return x
def page(p,sc,html='look.html'):
    b=p.chromium.launch(executable_path=exe(),args=['--no-sandbox','--allow-file-access-from-files']); g=b.new_page(viewport={'width':1080,'height':1920},device_scale_factor=sc)
    g.on('pageerror',lambda e:print('PAGE ERROR',e,flush=True)); g.goto('file://'+f(html)); g.evaluate('W=>{window.W=W}',W); return b,g
def go(g,t):
    m=0 if ENV is None else ENV[min(len(ENV)-1,int(t*60))]; g.evaluate(f'go({t},W,{END},{m},{1 if t%3.1>3 else 0})')
def seg(a):
    k,i0,i1,fps,sc,o=a
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b,g=page(p,sc); go(g,0); g.wait_for_timeout(700); go(g,i0/fps); g.wait_for_timeout(200)
        x=subprocess.Popen(f'ffmpeg -v error -y -f image2pipe -framerate {fps} -c:v mjpeg -i - -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p {o}'.split(),stdin=subprocess.PIPE)
        for i in range(i0,i1): go(g,i/fps); x.stdin.write(g.screenshot(type='jpeg',quality=93))
        x.stdin.close(); x.wait(); b.close()
    return o
if __name__=='__main__':
    m,o=sys.argv[1],sys.argv[2]; os.makedirs(os.path.dirname(os.path.abspath(o)),exist_ok=True)
    if m=='video':
        fps,sc,n=int(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5]); F=round(END*fps); c=[round(F*i/n) for i in range(n+1)]
        with ProcessPoolExecutor(n) as ex: r=list(ex.map(seg,[(i,c[i],c[i+1],fps,sc,f'{o}.{i}.mp4') for i in range(n)]))
        open(o+'.txt','w').write(''.join(f"file '{os.path.abspath(x)}'\n" for x in r)); subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',o+'.txt','-c','copy',o],check=True)
        [os.remove(x) for x in r+[o+'.txt']]; print(o,F,'frames',END,'s')
    else:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            if m=='thumb': b,g=page(p,1,'thumb.html'); g.evaluate('go()'); g.wait_for_timeout(700); g.evaluate('go()'); g.screenshot(path=o)
            else:
                b,g=page(p,float(sys.argv[3])); go(g,0); g.wait_for_timeout(700); L=[]
                for i,t in enumerate(sys.argv[4:]):
                    if ':' in t: l,q=t.split(':'); t=ST[int(l)]+float(q)*(ST[int(l)+1]-ST[int(l)])
                    go(g,float(t)); L.append(f'{o}.{i:03d}.png'); g.screenshot(path=L[-1])
                import math; subprocess.run(['ffmpeg','-v','error','-y','-framerate','1','-i',f'{o}.%03d.png','-vf',f'tile={min(8,len(L))}x{math.ceil(len(L)/8)}:padding=6:color=white','-frames:v','1',o],check=True); [os.remove(x) for x in L]
            b.close()
