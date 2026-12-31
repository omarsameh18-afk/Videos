# Raw take audio/yawnfix4.mp3 -> /tmp paced copy WITHOUT losing final stops (b, k, t): a word's end is moved to after its release burst, then only silence is added or cut.
import json,subprocess,numpy as np
SR=44100
def load():
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/yawnfix4.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy();W=json.load(open('audio/n4raw.json'))['words'];h=int(.005*SR)
    d=np.array([10*np.log10((x[i*h:i*h+2*h]**2).mean()+1e-12) for i in range(len(x)//h-2)])
    out=[];t=0.;pos=max(0,W[0]['start']-.03);ws=[]
    for i,w in enumerate(W):
        nx=W[i+1]['start'] if i+1<len(W) else len(x)/SR
        if w['text'][-1] in '.!…،':
            hot=[k*.005 for k in range(int(w['end']/.005),min(len(d),int((nx-.03)/.005))) if d[k]>-58]
            # stop at the last sound before the next word
            e=max([w['end']]+[k+.02 for k in hot]);e=min(e,nx-.02);print(w['text'],'end %.2f -> %.2f, next %.2f'%(w['end'],e,nx))
            c={'.':.38,'!':.38,'…':min(.36,max(.26,nx-e)),'،':min(.25,max(.15,nx-e))}[w['text'][-1]]
            ws.append({**w,'end':e});cutb=min(e+.02,nx-.02);seg=x[int(pos*SR):int(cutb*SR)].copy();m=int(.006*SR);seg[-m:]*=np.linspace(1,0,m)
            nxt=max(cutb,nx-.03)
            for u in ws:out_w.append({**u,'start':round(t+u['start']-pos,4),'end':round(t+u['end']-pos,4)})
            ws=[];z=np.zeros(max(0,int((c-(cutb-e)-(nx-nxt))*SR)),np.float32) if i+1<len(W) else np.zeros(int(.1*SR),np.float32)
            out+= [seg,z];t+=(len(seg)+len(z))/SR;pos=nxt
        else:ws.append(w)
    return np.concatenate(out),out_w
out_w=[]
