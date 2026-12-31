# Second voice: the verb "to yawn" with ONE tight double t (bit-taaweb / biyit-taaweb / biyit-tawbu). Pieces of the new recordings replace the wrong ones in the paced voice. 0 credits.
import json,subprocess,sys,numpy as np
SR=44100; V='/home/claude/w/v/'
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
L=[l.split() for l in open('script.txt').read().split('\n') if l.strip()]; off=np.cumsum([0]+[len(l) for l in L])
A={'F':rd('audio/vo_v1.mp3'),'G':rd(V+'G.mp3'),'D':rd(V+'D.mp3'),'K':rd(V+'K.mp3')}
W={k:json.load(open(V+f))['words'] for k,f in (('F','f.json'),('G','g9.json'),('D','da.json'),('K','ka.json'))}
N9=[1,2,4,5,8,12,13,15,19]; go={}; k=0
for n in N9: go[n]=k; k+=len(L[n-1])
F=lambda n,a=0,b=None:('F',off[n-1]+a,off[n-1]+(len(L[n-1]) if b is None else b)); G=lambda n,a=0,b=None:('G',go[n]+a,go[n]+(len(L[n-1]) if b is None else b))
P=[]
for n in range(1,20):
    if n==5: P+=[(n,)+F(5,0,2),(n,)+G(5,2,4),(n,'K',0,7)]
    elif n==8: P+=[(n,)+F(8,0,5),(n,'D',10,13)]
    elif n==13: P+=[(n,'D',13,18),(n,)+G(13,5)]
    elif n in(1,2,12,15,19): P+=[(n,)+G(n)]
    else: P+=[(n,)+F(n)]
rms=lambda x:10*np.log10((x[np.abs(x)>.01]**2).mean()+1e-12)
out=[];ws=[];t=0.;gi=0
for i,(n,s,a,b) in enumerate(P):
    w=W[s][a:b]; txt=[x['text'] for x in w]; j=sum(len(q[3:]) and q[3]-q[2] for q in P[:i]); assert txt==[y for l in L for y in l][j:j+b-a],(n,txt)
    x=A[s]; t0=w[0]['start']; t1=w[-1]['end']; p0=W[s][a-1]['end'] if a else 0; q=W[s][b]['start'] if b<len(W[s]) else len(x)/SR
    c0=max(t0-.05,(p0+t0)/2 if a else 0); c1=min(t1+.09,(t1+q)/2 if b<len(W[s]) else q); y=x[int(c0*SR):int(c1*SR)].copy()
    if s!='F':
        o=W['F'][off[n-1]:off[n]]; r=A['F'][int(o[0]['start']*SR):int(o[-1]['end']*SR)]; g=rms(r)-rms(y); y*=10**(g/20); print(n,s,' '.join(txt)[:40],'gain %.1f'%g,'%.2f s'%(t1-t0))
    m=int(.008*SR); y[:m]*=np.linspace(0,1,m); y[-m:]*=np.linspace(1,0,m)
    if i:
        last=ws[-1]['text']; gap=.32 if last[-1]=='…' else .40; z=max(0,gap-tail-(t0-c0)); out.append(np.zeros(int(z*SR),np.float32)); t+=int(z*SR)/SR
    for u in w: ws.append({**u,'start':round(t+u['start']-c0,3),'end':round(t+u['end']-c0,3)})
    out.append(y); t+=len(y)/SR; tail=c1-t1
out.append(np.zeros(int(max(0,.16-tail)*SR),np.float32)); y=np.concatenate(out); ws[0]['start']=0.0
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k','audio/vo.mp3'],input=y.astype(np.float32).tobytes(),check=True)
json.dump({'words':ws},open('scribe_words.json','w'),ensure_ascii=False); print(len(ws),'words',len(y)/SR,'s; gaps >.45:',[(ws[i]['text'],round(ws[i+1]['start']-ws[i]['end'],2)) for i in range(159) if ws[i+1]['start']-ws[i]['end']>.45])
