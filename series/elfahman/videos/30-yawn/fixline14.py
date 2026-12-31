# Line 14: "إنه معدي!" -> "إنه بيتنقل من واحد للتاني!" (the voice drops the u of معدي). Everything else in audio/vo_v3.mp3 stays sample for sample. 0 credits.
import json,subprocess,numpy as np
SR=44100
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
x=rd('audio/vo_v3.mp3');W=json.load(open('audio/v3.json'))['words'];y=rd('audio/line14.mp3');N=json.load(open('audio/line14.json'))['words'][14:19]
i=next(k for k,w in enumerate(W) if w['text']=='معدي!')-1;assert W[i]['text']=='إنه' and [w['text'] for w in N]==['إنه','بيتنقل','من','واحد','للتاني!']
a=(W[i-1]['end']+W[i]['start'])/2;b=W[i+2]['start']-.05;n0=N[0]['start']-.05;e=N[-1]['end']+.07;p=y[int(n0*SR):int(e*SR)].copy()
rms=lambda q:10*np.log10((q[np.abs(q)>.01]**2).mean()+1e-12);g=rms(x[int(W[i]['start']*SR):int(W[i+1]['end']*SR)])-rms(p);p*=10**(g/20);m=int(.008*SR);p[:m]*=np.linspace(0,1,m);p[-m:]*=np.linspace(1,0,m)
lead=np.zeros(int(max(0,W[i-1]['end']+.32-a-.05)*SR),np.float32);tail=np.zeros(int((.40-.07-.05)*SR),np.float32);h=x[:int(a*SR)].copy();h[-m:]*=np.linspace(1,0,m);t=x[int(b*SR):].copy();t[:m]*=np.linspace(0,1,m)
o=np.concatenate([h,lead,p,tail,t]);s=(len(h)+len(lead))/SR-n0;d=(len(h)+len(lead)+len(p)+len(tail))/SR-b
R=W[:i]+[{**w,'start':round(w['start']+s,3),'end':round(w['end']+s,3)} for w in N]+[{**w,'start':round(w['start']+d,3),'end':round(w['end']+d,3)} for w in W[i+2:]]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k','audio/vo.mp3'],input=o.tobytes(),check=True)
json.dump({'words':R},open('scribe_words.json','w'),ensure_ascii=False);print('gain %.1f dB'%g,len(R),'words %.2f s'%(len(o)/SR),[(w['text'],w['start'],w['end']) for w in R[i-2:i+7]])
