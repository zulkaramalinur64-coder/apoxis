"""Одна запись -> 19 реплик разными голосами. build/rec.wav -> voice/<id>.wav (сухой голос, без эха)"""
import numpy as np, pyworld as pw, wave, subprocess, os
from concurrent.futures import ProcessPoolExecutor
SR=44100; FP=5.0
w=wave.open('build/rec.wav'); REC=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768.
# id: (герой, [(начало, конец)…], паузы внутри, мелодия [(место 0..1, полутоны)…], растяжение)
J={'n1':('nil',[(.06,2.19),(2.49,3.81)],[.38],None,1),'n2':('nil',[(4.22,5.98)],[],None,1),'n3':('nil',[(6.25,8.25)],[],None,1),
'n4':('nil',[(8.71,9.98),(10.28,12.50)],[.32],None,1),'n5':('nil',[(12.77,14.02)],[],None,1),'n6':('nil',[(15.35,16.10)],[],None,1),
'n7':('nil',[(23.50,24.23),(24.52,25.77)],[.45],None,1),'n8':('nil',[(32.18,32.94)],[],None,1),'n9':('nil',[(33.26,33.78)],[],None,1),
'g1':('grosh',[(14.29,15.08)],[],[(0,0),(.6,1),(1,3)],1.08),'g2':('grosh',[(16.44,17.57)],[],[(0,1),(1,-2)],1.0),'g3':('grosh',[(19.01,20.26)],[],[(0,0),(.5,2.5),(1,2)],1.08),
'v0':('veya',[(17.90,18.76)],[],[(0,1),(.6,2),(1,1)],1.0),'v1':('veya',[(28.20,29.26),(29.48,30.50)],[.45],[(0,0),(.5,0),(.8,.8),(1,-1)],1.07),'v2':('veya',[(30.89,31.90)],[],[(0,0),(.6,1),(1,2)],1.04),
'c1':('coll',[(20.60,23.04)],[],None,1.10),'d1':('ded',[(26.00,26.74),(27.00,27.86)],[.18],[(0,1),(.4,-1),(.55,2),(1,-1)],1.10),
'a1':('appr',[(34.13,35.09)],[],[(0,0),(1,-1.5)],1.16),'a2':('appr',[(35.33,37.37)],[],[(0,0),(.7,0),(1,-1.5)],1.14)}
#        высота, тембр, размах мелодии, фильтры
C={'nil':(1.075,1.075,1,'highpass=f=85,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1.1:g=2,treble=g=1.5:f=9000'),
'grosh':(1.95,1.32,1.12,'highpass=f=180,equalizer=f=1500:t=q:w=1:g=2.5,equalizer=f=4200:t=q:w=1.2:g=-2'),
'veya':(1.66,1.165,.85,'highpass=f=140,equalizer=f=400:t=q:w=1:g=-2,equalizer=f=3400:t=q:w=1.2:g=1.5,treble=g=2:f=9500'),
'coll':(.74,.86,.45,'highpass=f=60,bass=g=4:f=140,equalizer=f=2400:t=q:w=1:g=3'),
'ded':(1.02,.93,1.1,'highpass=f=80,bass=g=2:f=180,equalizer=f=2800:t=q:w=1:g=1'),
'appr':(.80,.90,.75,'highpass=f=55,bass=g=4:f=120,equalizer=f=3000:t=q:w=1:g=2')}
def ff(x,af,r=SR): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(r),'-ac','1','-i','-','-af',af,'-ar',str(SR),'-f','f32le','-'],input=x.astype('<f4').tobytes(),capture_output=True,check=True).stdout,'<f4').astype(float)
def cut(s,e):
    a=REC[int((s-.05)*SR):int((e+.07)*SR)].copy(); n=int(.02*SR); a[:n]*=np.linspace(0,1,n); m=int(.05*SR); a[-m:]*=np.linspace(1,0,m)**2; return a
def world(x,p,fm,rng,mel,st,who):
    f0,t=pw.harvest(x,SR,f0_floor=60,f0_ceil=480,frame_period=FP); f0=pw.stonemask(x,f0,t,SR); sp=pw.cheaptrick(x,f0,t,SR); ap=pw.d4c(x,f0,t,SR)
    v=f0>0
    if v.sum()>5:  # убрать одиночные скачки октавы и сгладить
        lg=np.interp(np.arange(len(f0)),np.where(v)[0],np.log2(f0[v])); med=np.median(lg[v])
        k=9; pad=np.pad(lg,k//2,'edge'); sm=np.median(np.lib.stride_tricks.sliding_window_view(pad,k),1); lg=np.where(abs(lg-sm)>.35,sm,lg); lg=np.convolve(np.pad(lg,2,'edge'),np.ones(5)/5,'valid')
        lg=med+np.clip((lg-med)*rng,-.75,.75)
        if mel: lg+=np.interp(np.linspace(0,1,len(lg)),*zip(*mel))/12
        tt=np.arange(len(lg))*FP/1000
        if who=='ded': lg+=.035*np.sin(2*np.pi*5.5*tt)
        f0=np.where(v,2**lg*p,0)
    n=sp.shape[1]; ix=np.minimum(np.arange(n)/fm,n-1); i0=ix.astype(int); i1=np.minimum(i0+1,n-1); q=ix-i0
    sp=np.exp(np.log(sp[:,i0]+1e-16)*(1-q)+np.log(sp[:,i1]+1e-16)*q); ap=ap[:,i0]*(1-q)+ap[:,i1]*q
    m=int(len(f0)*st); ti=np.linspace(0,len(f0)-1,m); a=ti.astype(int); b=np.minimum(a+1,len(f0)-1); r=(ti-a)[:,None]
    sp=np.ascontiguousarray(sp[a]*(1-r)+sp[b]*r); ap=np.ascontiguousarray(np.clip(ap[a]*(1-r)+ap[b]*r,1e-4,1)); f0=f0[np.round(ti).astype(int)].astype(float)
    y=pw.synthesize(f0,sp,ap,SR,FP)
    if who=='appr': wh=pw.synthesize(np.zeros_like(f0),sp,np.ones_like(ap),SR,FP); n=min(len(y),len(wh)); y=y[:n]+.28*wh[:n]          # шёпот под голосом
    if who=='coll': y2=pw.synthesize(f0*.5,sp,ap,SR,FP); n=min(len(y),len(y2)); y=y[:n]+.35*y2[:n]; y=y+.22*np.roll(y,int(.0065*SR)) # октава вниз + металл
    return y
def job(k):
    who,segs,gaps,mel,st=J[k]; p,fm,rng,af=C[who]; N=len(segs); out=[]
    for i,(s,e) in enumerate(segs):
        x=cut(s,e)
        if who=='nil': y=ff(x,'anull',int(SR*p))   # чистый сдвиг, без артефактов
        else:
            m=mel and [(z,float(np.interp((i+z)/N,*zip(*mel)))) for z in(0,.25,.5,.75,1)]
            y=world(x,p,fm,rng,m,st,who)
        y/=np.sqrt((y[abs(y)>.02*abs(y).max()]**2).mean()); out.append(y)
        if i<len(gaps): out.append(np.zeros(int(gaps[i]*SR)))
    y=np.concatenate(out); y=y/abs(y).max()*.5
    y=ff(y,af+',deesser=i=0.35,acompressor=threshold=0.09:ratio=3:attack=6:release=90:makeup=2.2,alimiter=limit=0.9')
    y=y/abs(y).max()*.9; os.makedirs('voice',exist_ok=True)
    with wave.open(f'voice/{k}.wav','wb') as o: o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes((y*32767).astype('<i2').tobytes())
    f,_=pw.harvest(y,SR,f0_floor=50,f0_ceil=700); f=f[f>0]; S=abs(np.fft.rfft(y))**2; fr=np.fft.rfftfreq(len(y),1/SR)
    return f"{k:3} {who:6} {len(y)/SR:.2f}s f0={np.median(f):.0f} [{np.percentile(f,10):.0f}-{np.percentile(f,90):.0f}] centroid={(S*fr).sum()/S.sum():.0f}"
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex: print('\n'.join(ex.map(job,J)))
