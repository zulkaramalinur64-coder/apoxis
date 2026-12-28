"""Оригинальная кинематографичная музыка серии: струнные, хор, рояль, валторны, барабаны. Всё синтезируется здесь."""
import numpy as np
from concurrent.futures import ProcessPoolExecutor
SR=44100
hz=lambda m:440*2**((m-69)/12)
TT=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo=0,hi=1e9,sl=2):
    n=len(x);z=1<<int(np.ceil(np.log2(n+2000)));F=np.fft.rfftfreq(z,1/SR)+1e-9
    H=1/(1+(F/hi)**(2*sl))
    if lo: H=H/(1+(lo/F)**(2*sl))
    return np.fft.irfft(np.fft.rfft(x,z,axis=0)*(H if x.ndim==1 else H[:,None]),z,axis=0)[:n]
PH=np.random.default_rng(5).random(64)*2*np.pi
def table(f,br,tilt,forms=()):
    H=np.arange(1,max(2,min(60,int(min(br*2.2,15000)/f))+1));F=H*f
    a=H**-tilt/(1+(F/br)**4)
    if forms: a=a*(.12+sum(g*np.exp(-((F-c)/w)**2) for c,w,g in forms))
    x=np.arange(4097)/4096*2*np.pi;t=sum(q*np.sin(h*x+PH[h%64]) for h,q in zip(H,a));return t/np.sqrt((t**2).mean())
STR=((280,200,1),(520,260,.9),(1100,500,.55),(2600,900,.4)); AH=((650,160,1),(1080,200,.7),(2700,350,.25)); OO=((340,120,1),(780,160,.3))
def tone(m,d,rng,br=2600,tilt=1.0,forms=STR,nv=5,det=7,vib=.0035,a=.18,r=.35,br2=None,trem=0,wid=.8):
    f=hz(m);n=int((d+r)*SR);x=np.arange(n)/SR;out=np.zeros((n,2))
    e=np.minimum(1,x/a);e=e*e*(3-2*e)*np.where(x>d,np.clip(1-(x-d)/r,0,1)**1.6,1)
    A=table(f,br,tilt,forms);B=table(f,br2 or br*.45,tilt+.35,forms);xs=np.arange(4097)
    for v in range(nv):
        c=(v-(nv-1)/2)/max(1,(nv-1)/2)*det+rng.normal()*1.5;vr=4.7+rng.random()*1.1
        ph=f*2**(c/1200)*(x+vib*np.minimum(1,x/.5)*np.sin(2*np.pi*vr*x+rng.random()*6)/(2*np.pi*vr))+rng.random()
        ph=(ph%1)*4096;w=e*np.interp(ph,xs,A)+(1-e)*np.interp(ph,xs,B)
        if trem: w=w*(.55+.45*np.sin(2*np.pi*(trem+rng.random())*x+rng.random()*6))
        p=.5+wid*.5*(v/(nv-1)*2-1 if nv>1 else 0)*(1 if v%2 else -1);out[:,0]+=w*np.sqrt(1-p);out[:,1]+=w*np.sqrt(p)
    return out*e[:,None]/np.sqrt(nv)
def spic(m,rng,g=1,br=3200):
    y=tone(m,.13,rng,br=br*(.6+.4*g),a=.012,r=.14,vib=0,nv=4);x=TT(len(y)/SR+.001)[:len(y)]
    nz=filt(rng.normal(size=len(y)),1500,5000)*np.exp(-x*60)*.12;return y*np.exp(-x*7)[:,None]+nz[:,None]
def piano(m,d,rng,g=1,bright=.55):
    f=hz(m);x=TT(d+.5);y=np.zeros((len(x),2));pan=.5+(m-64)*.008
    for h in range(1,16):
        F=f*h*np.sqrt(1+.00035*h*h)
        if F>9000: break
        A=h**-1.15*np.exp(-F/(1900*bright+900*g));r=.55+F/1500
        s=(np.sin(2*np.pi*F*x+h)*.6+np.sin(2*np.pi*F*1.0006*x)*.4)*(.7*np.exp(-x*r*2.6)+.3*np.exp(-x*r*.7));y[:,0]+=A*s*np.cos(pan*1.57);y[:,1]+=A*s*np.sin(pan*1.57)
    th=filt(rng.normal(size=len(x)),80,700)*np.exp(-x*55)*.35;y+=th[:,None]
    return y*np.minimum(1,x/.003)[:,None]*np.clip((d+.5-x)/.3,0,1)[:,None]*g
def harp(m,rng,g=1): return piano(m,1.3,rng,g,.35)*np.array([.8,1.15])
def taiko(rng,g=1,f=52,d=1.3):
    x=TT(d);b=np.sin(2*np.pi*(f*x+f*.09*(1-np.exp(-x*22))))*np.exp(-x*4.2);n=filt(rng.normal(size=len(x)),60,420)*np.exp(-x*16)*1.6;k=filt(rng.normal(size=len(x)),900,4000)*np.exp(-x*90)*.5
    y=np.tanh((b+n+k)*1.4)*g;return np.stack([y,y],1)
def braam(rng,d=1.6,root=26,g=1):
    y=sum(tone(root+q,d,rng,br=b,tilt=.55,forms=(),nv=6,det=14,vib=.001,a=.05,r=.9)*w for q,w,b in((0,1,900),(12,.9,1300),(19,.45,1500),(24,.4,1600)));x=TT(len(y)/SR+.001)[:len(y)]
    return np.tanh(y*.5)*np.exp(-x*1.1)[:,None]*g*1.4
def swell(rng,d,lo=2500,hi=11000,g=1):
    x=TT(d);n=np.stack([filt(rng.normal(size=len(x)),lo,hi) for _ in(0,1)],1);return n*((x/d)**2.6)[:,None]*np.clip((d-x)/.03,0,1)[:,None]*g
def riser(rng,d,m=62,g=1):
    y=sum(tone(m+q,d,rng,br=4200,trem=13,a=d*.9,r=.03) for q in(0,1,7,12));return y*g*.5+swell(rng,d,1200,9000,.5*g)[:len(y)] if len(y)<=int(d*SR) else y*g*.5
def flute(m,d,rng): return tone(m,d,rng,br=1700,tilt=2.1,forms=(),nv=2,det=3,vib=.006,a=.08,r=.2,wid=.3)
def horn(m,d,rng,br=1100): return tone(m,d,rng,br=br,tilt=.8,forms=((420,260,1),(900,400,.4)),nv=4,det=6,vib=.0015,a=.09,r=.3)
def choir(m,d,rng,v=AH): return tone(m,d,rng,br=3500,tilt=.7,forms=v,nv=8,det=16,vib=.006,a=.35,r=.7)
# аккорды: бас, голоса
C={'Dm':(38,(57,62,65,69)),'Bb':(34,(58,62,65,70)),'F':(41,(57,60,65,69)),'C':(36,(55,60,64,67)),'Gm':(43,(58,62,67,70)),'A':(33,(57,61,64,69)),'Eb':(39,(58,63,67,70)),'Dm9':(38,(57,64,65,69)),'Bbm7':(34,(57,62,65,72))}
THEME=[[(0,1.5,69),(1.5,.5,74),(2,1,72),(3,1,69)],[(0,1.5,70),(1.5,.5,69),(2,2,65)],[(0,1.5,72),(1.5,.5,77),(2,1,76),(3,1,72)],[(0,1,74),(1,1,72),(2,2,67)]]
def cue(job):
    """job: t0,t1, bpm, аккорды по тактам, слои {имя: громкость}, кульминации"""
    i,t0,t1,bpm,ch,ly,cres=job;rng=np.random.default_rng(100+i);L=t1-t0
    nb=max(1,round(L*bpm/240));B=L/nb/4;out=np.zeros((int((L+3.2)*SR),2))
    def put(y,at,g=1):
        k=max(0,int(at*SR));y=y[:max(0,len(out)-k)];out[k:k+len(y)]+=y*g
    g=lambda n:ly.get(n,0)
    hum=lambda:rng.normal()*.008
    if g('drone'):
        for m,w in((26,.8),(38,.8),(45,.35)): put(tone(m,L,rng,br=500,tilt=.8,nv=6,det=10,a=min(.8,L/3),r=.7),0,g('drone')*w)
    for b in range(nb):
        T=b*4*B;ba,vo=C[ch[b%len(ch)]];v=1+(cres*(b+.5)/nb if cres else 0);d=4*B
        if g('pad'):
            for m in vo: put(tone(m,d*1.02,rng,br=2000*v,a=min(.45,d/3),r=.5),T,g('pad')*.5*v)
            for m in(ba,ba+12): put(tone(m,d*1.02,rng,br=900,a=.2,r=.4),T,g('pad')*.75*v)
        if g('high'):
            for m in(vo[-1]+12,vo[1]+24): put(tone(m,d,rng,br=5000,trem=12,a=min(.6,d/2.5),r=.4),T,g('high')*.35*v)
        if g('choir'):
            for m in vo[1:]: put(choir(m,d,rng,AH if g('aah') else OO),T,g('choir')*.5*v)
        if g('ost'):  # спиккато виолончелей и альтов
            pt=(0,7,12,7,3 if ch[b%len(ch)] in('Dm','Gm') else 4,7,12,7) if not g('phr') else (0,0,1,0,0,7,1,0)
            st=B/2 if not g('fast') else B/4
            for k in range(int(round(d/st))):
                a=(1,.6,.8,.6,.9,.6,.8,.7)[k%8];w=v+(cres*k*st/d/nb if cres else 0);put(spic(ba+12+pt[k%8],rng,a*min(1,.6+g('ost')*.3)),T+k*st+hum(),g('ost')*a*.62*w)
                if k%2==0: put(spic(vo[(k//2)%4]+(0 if k%4 else 12),rng,a),T+k*st+hum(),g('ost')*a*.34*w)
        if g('arp'):
            for k in range(8): put(harp(vo[(0,1,2,3,2,3,1,2)[k]]+(12 if k in(3,4,5) else 0),rng,.7),T+k*B/2+hum(),g('arp')*.42*v)
        th=THEME[(b+(2 if g('th2') else 0))%4]
        for s,dd,m in th:
            if g('pno'): put(piano(m+12*(g('oct')>0),dd*B+.9,rng,.8),T+s*B+hum(),g('pno')*.8);
            if g('vln'): put(tone(m+(12 if g('voct') else 0),dd*B*1.04,rng,br=3600,nv=6,vib=.006,a=.1,r=.3),T+s*B-.03,g('vln')*.75*v)
            if g('horn'):
                for q in(0,-12): put(horn(m+q,dd*B,rng,1500),T+s*B-.02,g('horn')*.55*v)
            if g('flt'): put(flute(m+12,dd*B,rng),T+s*B+hum(),g('flt')*.4)
        if g('pno'):
            put(piano(ba+12,d,rng,.6),T,g('pno')*.5);put(piano(ba+19,d-B,rng,.4),T+B,g('pno')*.4)
        if g('drum'):
            for s,a in((0,1),(1.5,.5),(2,.75),(3,.55),(3.5,.45)): put(taiko(rng,a,52 if s in(0,2) else 74),T+s*B+hum(),g('drum')*v)
        if g('beat'):
            for s in range(0,4,2): put(taiko(rng,.9,44),T+s*B,g('beat'));put(taiko(rng,.55,42),T+s*B+.22,g('beat'))
        if g('tick'):
            for s in range(4):
                x=TT(.06);y=filt(rng.normal(size=len(x)),1800,4800)*np.exp(-x*110)+np.sin(2*np.pi*(1900 if s%2 else 2300)*x)*np.exp(-x*140)*.4;put(np.stack([y*.6,y],1),T+s*B,g('tick'))
        if g('sly'):  # крадущиеся басы с паузами
            for s,q in((0,0),(.75,3),(1.5,1),(2.5,-1),(3.25,6)): put(spic(ba+12+q,rng,.8,1800),T+s*B+hum(),g('sly')*.9);put(spic(ba+24+q,rng,.6,2200),T+s*B+hum(),g('sly')*.4)
    y=out
    if g('fadeout'): e=np.ones(len(y));k=int(L*SR);n=int(g('fadeout')*SR);e[k-n:k]=np.linspace(1,0,n);e[k:]=0;y=y*e[:,None]
    return t0,y
def hits(H):
    rng=np.random.default_rng(9);o=[]
    for kind,at,g in H:
        if kind=='braam': o.append((at,braam(rng,1.5,26,g)))
        elif kind=='taiko': o.append((at,taiko(rng,g*1.2,46,1.8)))
        elif kind=='boom': x=TT(2.6);y=np.sin(2*np.pi*(34*x+2.2*(1-np.exp(-x*9))))*np.exp(-x*1.9)*g;o.append((at,np.stack([y,y],1)))
        elif kind=='stab':
            for m in(38,50,57,62,65,69,74): o.append((at,tone(m,.35,rng,br=4200,a=.01,r=.7)*g*.45));
        elif kind=='chor':
            for m in(50,57,62,65,69,74): o.append((at,choir(m,1.1,rng)*g*.4))
        elif kind=='shine':
            for k,m in enumerate((74,77,81,84,89,93)): o.append((at+k*.055,harp(m,rng,.8)*g))
        elif kind[:5]=='swell': d=float(kind[5:]);o.append((at-d,swell(rng,d,2500,11000,g)))
        elif kind[:5]=='riser': d=float(kind[5:]);o.append((at-d,riser(rng,d,62,g)))
        elif kind=='run':
            for k,m in enumerate((62,64,65,67,69,70,72,74,76,77,79,81)): o.append((at+k*.05,spic(m,rng,1)*g*(.5+k*.05)))
    return o
def hall(x,d=2.4):
    n=int(d*SR);t=np.arange(n)/SR;r=np.random.default_rng(2);z=1<<int(np.ceil(np.log2(len(x)+n)));out=np.zeros_like(x)
    for c in(0,1):
        ir=sum(filt(r.normal(size=n),lo,hi)*np.exp(-t*6.9/(d*k))*w for lo,hi,k,w in((60,500,1,1),(500,2500,.8,.9),(2500,9000,.42,.6)));ir*=np.minimum(1,t/.02);ir/=np.sqrt((ir**2).sum())
        out[:,c]=np.fft.irfft(np.fft.rfft(x[:,c],z)*np.fft.rfft(np.concatenate([np.zeros(900+c*170),ir])[:n],z),z)[:len(x)]
    return out
def score(N,cues,H):
    dry=np.zeros((N,2))
    with ProcessPoolExecutor(4) as ex:
        R=ex.submit(hits,H);A=list(ex.map(cue,[(i,*c) for i,c in enumerate(cues)]))+R.result()
    for at,y in A:
        k=int(at*SR)
        if k<0: y=y[-k:];k=0
        y=y[:max(0,N-k)];dry[k:k+len(y)]+=y
    y=filt(dry+hall(dry)*.55,28,14000)
    return y/np.sqrt((y**2).mean())
