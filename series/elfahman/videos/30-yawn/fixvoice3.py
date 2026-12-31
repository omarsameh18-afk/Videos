# Third voice (Omar: after a "b" the verb needs a hard closed double t; بيعدي -> معدي; lines 17-18 reworded). 0 credits here: it cuts audio/yawnfix4 (gaps set by unpace.py) into audio/vo_v2 (paced).
# Every b-form of the verb gets its t closure held to HOLD seconds (silence added inside the closure, where the voice is already silent).
import json,subprocess,numpy as np
from unpace import load
SR=44100;HOLD=.170
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
S=[l.split() for l in open('script.txt') if l.strip()];V2=[l.split() for l in open('audio/script_v2.txt') if l.strip()]
xN,wN=load();A={'V':rd('audio/vo_v2.mp3'),'N':xN};W={'V':json.load(open('audio/v2.json'))['words'],'N':wN}
def lev(x,h):return np.array([10*np.log10((x[i*h:i*h+2*h]**2).mean()+1e-12) for i in range(len(x)//h-2)])
def hp(x):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);X[f<900]=0;return np.fft.irfft(X,len(x)).astype(np.float32)
def edit(k,at,d):   # insert d s of silence at time at, shift words after it (words that end after it grow)
    x=A[k];i=int(at*SR);m=int(.004*SR);a=x[:i].copy();b=x[i:].copy();a[-m:]*=np.linspace(1,0,m);b[:m]*=np.linspace(0,1,m)
    A[k]=np.concatenate([a,np.zeros(int(d*SR),np.float32),b])
    for w in W[k]:
        if w['start']>at:w['start']+=d
        if w['end']>at:w['end']+=d
def cut(k,a,b):     # remove a..b, both ends moved to the best matching pitch phase, 6 ms crossfade
    x=A[k];i=int(a*SR);n=int(.012*SR);r=x[i:i+n];best=max(range(int(b*SR)-250,int(b*SR)+250),key=lambda j:float((r*x[j:j+n]).sum()/(np.linalg.norm(x[j:j+n])+1e-6)));m=int(.006*SR);f=np.linspace(0,1,m)
    A[k]=np.concatenate([x[:i],x[i:i+m]*(1-f)+x[best:best+m]*f,x[best+m:]]);d=(best-i)/SR
    for w in W[k]:
        if w['start']>a:w['start']-=d
        if w['end']>a:w['end']-=d
    return d
for q in range(len(W['N'])):
    w=W['N'][q]
    if 'اوب' in w['text']:
        s=w['start']-.02;h=int(.002*SR);y=hp(A['N'][int(s*SR):int((s+.32)*SR)]);d=lev(y,h);lo=d<d.max()-28;runs=[];k=0
        while k<len(lo):
            j=k
            while j<len(lo) and lo[j]:j+=1
            if j>k:runs.append((j-k,k,j))
            k=j+1
        runs=[r for r in runs if r[1]*.002>.05];n,k,j=max(runs);L=n*.002;full=lev(A['N'][int(s*SR):int((s+.32)*SR)],h);p=k+int((j-k)*.55)+int(full[k+int((j-k)*.55):j-4].argmin())
        add=max(0,HOLD-L);edit('N',s+p*.002,add);print(w['text'],'closure %.0f ms at %.2f, held to %.0f, level at cut %.0f dB'%(L*1000,s+k*.002,(L+add)*1000,full[p]))
g=next(w for w in W['N'] if w['text']=='معدي!');t=g['start']
print('معدي: throat sound shortened by %.0f ms'%(1000*cut('N',t+.125,t+.155)))
on=np.cumsum([0]+[len(l) for l in V2]);oN={};k=0
for n,a,b in ((2,0,None),(4,5,None),(5,0,None),(12,0,None),(13,0,5),(14,0,None),(15,5,None),(17,0,None),(18,0,None)):
    b=b or len(S[n-1]);oN[n]=(k,a,b);k+=b-a
assert k==len(W['N'])
P=[]
for n in range(1,20):
    v=lambda a,b:(n,'V',on[n-1]+a,on[n-1]+b)
    if n not in oN:P.append(v(0,len(V2[n-1])));continue
    k,a,b=oN[n]
    if a:P.append(v(0,a))
    P.append((n,'N',k,k+b-a))
    if b<len(S[n-1]):P.append(v(b,len(V2[n-1])))
assert [w['text'] for n,s,a,b in P for w in W[s][a:b]]==[w for l in S for w in l]
rms=lambda x:10*np.log10((x[np.abs(x)>.01]**2).mean()+1e-12)
out=[];ws=[];t=0.;tail=0
for i,(n,s,a,b) in enumerate(P):
    w=W[s][a:b];x=A[s];t0=w[0]['start'];t1=w[-1]['end'];p0=W[s][a-1]['end'] if a else 0;q=W[s][b]['start'] if b<len(W[s]) else len(x)/SR
    c0=max(t0-.05,(p0+t0)/2 if a else 0);c1=min(t1+.09,(t1+q)/2 if b<len(W[s]) else q);y=x[int(c0*SR):int(c1*SR)].copy()
    if s=='N':
        o=W['V'][on[n-1]:on[n]];r=A['V'][int(o[0]['start']*SR):int(o[-1]['end']*SR)];gn=rms(r)-rms(y);y*=10**(gn/20);print(n,'gain %.1f dB, %.2f s'%(gn,t1-t0))
    m=int(.008*SR);y[:m]*=np.linspace(0,1,m);y[-m:]*=np.linspace(1,0,m)
    if i:
        last=ws[-1]['text'];gap=.32 if last[-1]=='…' else .40;z=max(0,gap-tail-(t0-c0));out.append(np.zeros(int(z*SR),np.float32));t+=int(z*SR)/SR
    for u in w:ws.append({'text':u['text'],'type':'word','start':round(t+u['start']-c0,3),'end':round(t+u['end']-c0,3)})
    out.append(y);t+=len(y)/SR;tail=c1-t1
out.append(np.zeros(int(max(0,.16-tail)*SR),np.float32));y=np.concatenate(out);ws[0]['start']=0.0
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k','audio/vo.mp3'],input=y.astype(np.float32).tobytes(),check=True)
json.dump({'words':ws},open('scribe_words.json','w'),ensure_ascii=False);print(len(ws),'words %.2f s'%(len(y)/SR),'gaps > .45:',[(ws[i]['text'],round(ws[i+1]['start']-ws[i]['end'],2)) for i in range(len(ws)-1) if ws[i+1]['start']-ws[i]['end']>.45])
