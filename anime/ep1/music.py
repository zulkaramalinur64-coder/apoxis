"""Оригинальная музыка серии: каждой сцене своя пьеса, жанр и состав. Всё синтезируется здесь."""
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
# === ещё инструменты ===
def mbox(m,rng,g=1,d=1.8):  # музыкальная шкатулка
    f=hz(m);x=TT(d);y=sum(np.sin(2*np.pi*f*q*x)*np.exp(-x*r)*a for q,r,a in((1,3.2,.7),(2.0,5,.12),(3.98,9,.22),(6.7,18,.12)));y+=filt(rng.normal(size=len(x)),3000,8000)*np.exp(-x*220)*.25
    return np.stack([y,y*.8],1)*g*np.clip((d-x)/.1,0,1)[:,None]
def vibes(m,rng,g=1,d=1.6): f=hz(m);x=TT(d);y=(np.sin(2*np.pi*f*x)+.18*np.sin(8*np.pi*f*x)*np.exp(-x*8))*np.exp(-x*2.2)*(1+.35*np.sin(2*np.pi*5.5*x))*np.minimum(1,x/.004);return np.stack([y*.75,y],1)*g*.7
def gtr(m,d,rng,g=1,br=.5,damp=.996,pan=.5):  # струна Карплуса-Стронга
    f=hz(m);n=int(np.ceil(SR/f-.5));b=filt(np.tile(rng.normal(size=n),3),0,1500+7000*br)[n:2*n];b-=b.mean();o=[]
    for _ in range(int(d*SR/n)+2): o.append(b);b=damp*(.5*b+.5*np.roll(b,1))
    o=np.concatenate(o);T_=n+.5;x=np.arange(int(d*SR));y=np.interp(x*(f*T_/SR),np.arange(len(o)),o,right=0);y=y/(abs(y).max()+1e-9)*np.clip((d*SR-x)/2500,0,1)*g
    return np.stack([y*np.cos(pan*1.57),y*np.sin(pan*1.57)],1)*1.3
def dist(m,d,rng,g=1):  # перегруженная гитара, квинта, два дубля по краям
    o=[]
    for _ in(0,1): y=sum(gtr(m+q,d,rng,1,.9,.9992)[:,0] for q in(0,7,12));y=np.tanh(filt(y,90,3000)*7);o.append(filt(y,80,3800))
    return np.stack(o,1)*g*.6
def lead(m,d,rng,g=1): y=tone(m,d,rng,br=5000,tilt=.6,forms=(),nv=3,det=5,vib=.007,a=.012,r=.12);return filt(np.tanh(y*3),150,4500)*g*.5
def organ(m,d,rng,g=1):
    x=TT(d+.5);f=hz(m);y=np.zeros((len(x),2))
    for q,a in((.5,.6),(1,1),(2,.75),(3,.35),(4,.5),(6,.2),(8,.28)):
        if f*q<9000:
            for c,dt in((0,1),(1,1.0015)): y[:,c]+=a*np.sin(2*np.pi*f*q*dt*x+q)
    return y*(np.minimum(1,x/.05)*np.clip((d+.5-x)/.45,0,1))[:,None]*g*.4
def accord(m,d,rng,g=1): return tone(m,d,rng,br=3200,tilt=.75,forms=((500,300,1),(1500,600,.6)),nv=3,det=11,vib=0,a=.03,r=.08,wid=.4)*g
def synth(m,d,rng,br,g=1): return tone(m,d,rng,br=br,tilt=.9,forms=(),nv=4,det=12,vib=0,a=.004,r=.06)*g
def bass(m,d,rng,g=1):
    a=gtr(m,d,rng,g,.10,.998);b=tone(m,d*.8,rng,br=380,tilt=1.4,forms=(),nv=1,det=0,vib=0,a=.01,r=.1)*g*.5;n=min(len(a),len(b));a[:n]+=b[:n];return a
def st(y,g=1,p=.5): return np.stack([y*np.cos(p*1.57),y*np.sin(p*1.57)],1)*1.41*g
def kick(rng,g=1): x=TT(.38);return st(np.tanh((np.sin(2*np.pi*(48*x+7*(1-np.exp(-x*38))))*np.exp(-x*9)+filt(rng.normal(size=len(x)),1500,6000)*np.exp(-x*200)*.6)*1.7),g)
def snare(rng,g=1): x=TT(.26);return st(filt(rng.normal(size=len(x)),900,9000)*np.exp(-x*20)*1.1+np.sin(2*np.pi*190*x)*np.exp(-x*26)*.7,g)
def hat(rng,g=1,o=0): x=TT(.3 if o else .07);return st(filt(rng.normal(size=len(x)),6500,14000)*np.exp(-x*(11 if o else 70)),g,.62)
def clap(rng,g=1): x=TT(.2);return st(filt(rng.normal(size=len(x)),900,4500)*sum(np.where(x>q,np.exp(-(x-q).clip(0)*(70 if q<.02 else 26)),0) for q in(0,.01,.021)),g*.9,.4)
def snap(rng,g=1): x=TT(.12);return st(filt(rng.normal(size=len(x)),1700,3600)*np.exp(-x*75)*2+np.sin(2*np.pi*2100*x)*np.exp(-x*90)*.5,g,.35)
def tamb(rng,g=1): x=TT(.16);return st(filt(rng.normal(size=len(x)),5000,13000)*np.exp(-x*28)*(1+.6*np.sin(2*np.pi*38*x)),g*.8,.7)
def tick(rng,g=1,hi=0): x=TT(.07);return st(filt(rng.normal(size=len(x)),1800,5000)*np.exp(-x*110)+np.sin(2*np.pi*(1850 if hi else 2350)*x)*np.exp(-x*120)*.5,g,.4 if hi else .6)
def toll(m,rng,g=1,d=3.5): f=hz(m);x=TT(d);return st(sum(np.sin(2*np.pi*f*q*x+q)*np.exp(-x*r)*a for q,r,a in((.5,.7,.6),(1,1,.8),(1.19,1.3,.7),(1.5,1.7,.4),(2,2,.6),(2.7,3.5,.3),(4.1,6,.2))),g*.6)
# === сцены: у каждой свой жанр, тональность и состав ===
class Sc:
    def __init__(s,L,n,i): s.L=L;s.B=L/n;s.n=n;s.r=np.random.default_rng(200+i);s.o=np.zeros((int((L+3.6)*SR),2))
    def p(s,y,b,g=1,sec=0):
        k=max(0,int((b*(1 if sec else s.B)+(0 if sec else s.r.normal()*.004))*SR));y=y[:max(0,len(s.o)-k)];s.o[k:k+len(y)]+=y*g
    def mel(s,f,N,g=1,leg=1.0):
        b=0
        for m,d in N:
            if m: s.p(f(m,d*s.B*leg,s.r),b,g)
            b+=d
WALTZ=[(76,2),(72,1),(74,2),(69,1),(71,1),(72,1),(71,1),(69,3)]
def lonely(z):  # одинокая шкатулка и аккордеон: мальчика никто не берёт
    z.mel(lambda m,d,r:mbox(m+12,r),WALTZ,1);z.mel(lambda m,d,r:mbox(m,r),WALTZ,.35)
    for b,(ba,c) in enumerate(((45,(57,60,64)),(38,(57,62,65)),(40,(56,59,64)),(45,(57,60,64)))):
        z.p(gtr(ba,1.2,z.r,1,.15),b*3,.5)
        for q in(1,2): [z.p(accord(m,z.B*.55,z.r),b*3+q,.20) for m in c]
def title(z):
    for m in(38,50,57,62,66,69,74): z.p(horn(m,1.5,z.r,2200),.05,.5);z.p(tone(m+12,1.6,z.r,br=4000,a=.04,r=.5),.05,.3)
def market(z):  # средневековая ярмарка: лютня, флейта, бубен
    N=[74,78,81,83,81,78,79,76,79,81,78,74]
    for k,m in enumerate(N):
        z.p(flute(m,z.B*.9,z.r),k,.75);z.p(gtr(m-12,.5,z.r,1,.5,.99,.35),k,.45);z.p(tamb(z.r,1 if k%3==0 else .5),k,.45)
        if k%3==0: z.p(taiko(z.r,.9,82,.5),k,.7);[z.p(gtr(q,.9,z.r,1,.4,.995,.65),k+i*.05,.5) for i,q in enumerate((50,57,62,66) if k<6 else (43,55,59,62))]
def power(z):  # тяжёлый марш силача
    for b,m in((0,28),(.75,31),(1,33),(1.5,34)): z.p(horn(m+12,.3,z.r,2600),b,1);z.p(horn(m,.3,z.r,1500),b,1);z.p(taiko(z.r,1,50),b,.8)
    for m in(28,40,47,52,56,59,64): z.p(horn(m,2.4*z.B,z.r,2800),2,.75)
    for b in(2,2.5,3,3.25,3.5,3.75,4,4.5): z.p(taiko(z.r,1,46),b,.9);z.p(snare(z.r),b,.35)
def sorrow(z):  # скрипка соло: дед продал смех
    z.mel(lambda m,d,r:tone(m,d,r,br=3800,nv=2,det=3,vib=.009,a=.09,r=.3,wid=.2),[(79,1.5),(77,.5),(75,1),(74,1),(72,1.5),(74,.5),(71,2)],.95,1.05)
    for b,c in((0,(36,55,60,63)),(2,(36,55,60,63)),(4,(32,56,60,63)),(6,(31,55,59,65))): [z.p(piano(m,2*z.B+.6,z.r,.7),b+i*.5,.6) for i,m in enumerate(c)]
def spy(z):  # шпионский джаз: хитрый Грош
    for b,m in enumerate([43,46,48,49,50,49,48,46,43,50,49,48]): z.p(bass(m-0,z.B*.95,z.r),b,1.3)
    for b in range(12):
        z.p(hat(z.r),b,.35);z.p(hat(z.r),b+.66,.22) if b%2 else 0
        if b%2: z.p(snap(z.r),b,.6)
    for b,c in((.66,(58,62,64,69)),(3.66,(58,62,64,69)),(4.66,(57,60,63,66)),(8.66,(58,62,64,69)),(11,(57,60,63,66))): [z.p(vibes(m+12,z.r),b,.42) for m in c]
def chase(z):  # погоня: барабаны разгоняются
    for k in range(16): z.p(kick(z.r) if k%4==0 else taiko(z.r,.8,60+k*4,.3),k*.25,.6+.03*k);z.p(spic(52+k,z.r,1),k*.25,1);z.p(spic(64+k,z.r,1),k*.25,.8);z.p(hat(z.r),k*.25,.4)
def wonder(z):  # волшебство: арфа, челеста, хор
    for i,m in enumerate((52,59,64,68,70,71,76,80,82,83,88,92)): z.p(harp(m,z.r,1),i*.05,.75,1)
    for m in(52,64,68,71,75): z.p(choir(m,z.L*.9,z.r,AH),.1,.42);
    for b,m in((1,88),(1.5,87),(2,83),(2.75,82),(3.25,80)): z.p(mbox(m,z.r),b,.75)
def gold(z):  # золотые фанфары
    for b,m in((0,(58,63,67)),(.66,(58,63,67)),(1,(58,63,67)),(1.33,(60,65,68)),(2,(63,67,70,75))): [z.p(horn(q+q_,(.28 if b<2 else 1.9)*z.B,z.r,3400),b,.7) for q in m for q_ in(0,12 if b==2 else 0)];z.p(taiko(z.r,1,58,.8),b,.8);z.p(snare(z.r),b,.5)
    for k in range(10): z.p(mbox(87+(0,4,7,12)[k%4],z.r),2+k*.2,.5)
def dread(z):  # индастриал: пришли коллекторы
    for k in range(16):
        m=(25,25,26,25,25,25,28,26)[k%8];y=synth(m,z.B*.42,z.r,1100);z.p(np.tanh(y*3)*.7,k*.5,1.0);z.p(np.tanh(synth(m+12,z.B*.4,z.r,1500)*2)*.5,k*.5,.5)
        if k%4==0: z.p(kick(z.r),k*.5,1.2)
        if k%8==4: z.p(snare(z.r),k*.5,.9);z.p(st(filt(z.r.normal(size=9000),400,2500)*np.exp(-np.arange(9000)/1500)),k*.5,.8)
        z.p(hat(z.r),k*.5+.25,.25)
    for m in(37,49,50,56): z.p(organ(m,z.L-.2,z.r),0,.42)
    for b in(.28,.66,2.2): z.p(toll(49,z.r),b,1,1)
def silence(z):  # тишина и часы: неловкий вопрос
    for b in range(z.n): z.p(tick(z.r,1,b%2),b,1)
    for m in(93,94): z.p(tone(m,z.L-.4,z.r,br=5000,a=1.5,r=.3,nv=3),0,.16)
    for b in range(0,z.n,4): z.p(kick(z.r),b,.55);z.p(kick(z.r),b+.45,.35)
def windup(z):
    for k in range(18): z.p(snare(z.r),k/18*z.n,.12+.05*k)
def dizzy(z):  # звон в ушах, расстроенная шкатулка
    x=TT(z.L);z.p(st(np.sin(2*np.pi*3150*x)*np.exp(-x*1.6)),0,.35)
    for b,m in enumerate((88,84,86,81,83)): y=mbox(m-5,z.r);t=np.arange(len(y));q=t*(1-.03*np.sin(t/SR*9+b));z.p(np.stack([np.interp(q,t,y[:,c]) for c in(0,1)],1),b,.9)
def pulse(z):  # электронный пульс: сила просыпается
    n=z.n*4
    for k in range(n):
        q=k/n;m=(42,54,49,54,57,54,49,61)[k%8]+(0 if q<.5 else 2);z.p(synth(m,z.B*.2,z.r,350+5200*q*q),k*.25,.7+.5*q)
        if q>.5: z.p(synth(m+12,z.B*.2,z.r,300+5200*q*q),k*.25,.5*q)
        if q>.62: z.p(snare(z.r),k*.25,(q-.6)*1.4)
    for b in range(z.n): z.p(kick(z.r),b,1);z.p(kick(z.r),b+.5,.7) if b>=z.n/2 else 0
    for m in(30,42): z.p(synth(m,z.L-.1,z.r,420),0,.6)
def triumph(z):  # эпический хор: сделка сгорает (второй удар ровно на печати)
    for t,d,c in((0,.74,(33,45,57,61,64,69,73)),(.74,.71,(35,47,59,63,66,71,75)),(1.45,1.5,(28,40,56,59,64,68,71,76))):
        for m in c: z.p(horn(m,d,z.r,2600),t,.5,1);z.p(tone(m+12,d,z.r,br=4200,a=.05,r=.3),t,.42,1);z.p(choir(m+(12 if m<50 else 0),d,z.r),t,.42,1)
    for t,d,m in((0,.36,76),(.36,.36,78),(.74,.36,80),(1.1,.34,81),(1.45,1.4,83)): z.p(horn(m-12,d,z.r,3600),t,1.1,1);z.p(tone(m,d,z.r,br=5500,a=.03,r=.3,nv=6),t,.9,1)
    for t in(0,.37,.74,.92,1.1,1.28,1.45,2.18): z.p(taiko(z.r,1.1,46),t,1,1);z.p(snare(z.r),t,.4,1)
def forget(z):  # та же шкатулка, но завод кончается и плёнка плывёт
    t=0
    for k,(m,_) in enumerate(WALTZ[:7]):
        y=mbox(m+12,z.r,1,2.2);n=np.arange(len(y));q=n*(1-.012*k-.10*(k/6)**2*n/len(y)*2);z.p(np.stack([np.interp(q,n,y[:,c]) for c in(0,1)],1),t,1-.1*k,1);t+=.2+.055*k
    z.p(tone(57,z.L,z.r,br=700,a=.6,r=.4,nv=3),0,.25)
def dance(z):  # деревенский праздник: смех вернулся
    F=[79,83,86,83,84,81,78,81,79,83,86,91,90,86,81,83]
    for k,m in enumerate(F): z.p(tone(m,z.B*.42,z.r,br=4600,nv=2,det=4,vib=.003,a=.015,r=.07,wid=.2),k*.5,1);z.p(gtr(m-24,.4,z.r,1,.6,.99,.3),k*.5,.4)
    for b in range(8):
        c=((55,59,62),(55,59,62),(57,60,66),(57,60,66),(55,59,62),(55,59,62),(57,60,66),(55,59,62))[b]
        z.p(kick(z.r),b,.9);z.p(clap(z.r),b+.5,.9);z.p(tamb(z.r),b,.4);z.p(tamb(z.r),b+.5,.6);z.p(bass((43,43,38,38,43,43,38,43)[b],z.B*.8,z.r),b,.9);[z.p(accord(m,z.B*.3,z.r),b+.5,.42) for m in c]
def tender(z):  # акустическая гитара: «ты не продаёшься»
    for b,c in enumerate(((50,57,62,66),(49,57,61,64),(47,54,62,66),(43,55,59,62))):
        for k,i in enumerate((0,2,3,2)): z.p(gtr(c[i],1.6,z.r,1,.45,.9975,.4),b*2+k*.5,1.05 if k==0 else .8)
        for m in c[1:]: z.p(tone(m+12,2*z.B,z.r,br=1700,a=.35,r=.5),b*2,.16)
    z.mel(lambda m,d,r:tone(m,d,r,br=2600,nv=3,det=4,vib=.006,a=.15,r=.3),[(0,1),(78,1.5),(81,.5),(76,1.5),(78,.5),(74,1.5),(76,.5),(74,1)],.42)
def rock(z):  # рок: побег по крышам
    for b,m in enumerate((40,36,43,38)):
        for k in range(4): z.p(dist(m,z.B*(.46 if k<3 else .5),z.r),b*2+k*.5,.9);z.p(bass(m-0,z.B*.45,z.r),b*2+k*.5,.8)
    for b in range(8): z.p(kick(z.r),b,1.1) if b%2==0 else z.p(snare(z.r),b,1.1);z.p(kick(z.r),b+.5,.8) if b%4==2 else 0;z.p(hat(z.r,1,1),b,.4);z.p(hat(z.r),b+.5,.5)
    z.mel(lead,[(76,.5),(79,.5),(83,1),(84,.5),(83,.5),(79,1),(81,.5),(83,.5),(86,1),(85,.5),(83,.5),(81,1)],.75,.95)
def warm(z): [z.p(gtr(m,2.2,z.r,1,.35,.998),i*.12,.9,1) for i,m in enumerate((43,55,59,62,67))]
def blank(z):  # пустота: одна нота и низ
    z.p(piano(82,2.5,z.r,.8),.3,1,1);z.p(piano(81,2.5,z.r,.7),1.05,.9,1);z.p(tone(31,z.L,z.r,br=300,a=.5,r=.4,nv=4,forms=()),0,.8)
def cello(z):  # виолончель одна
    z.mel(lambda m,d,r:tone(m,d,r,br=2200,nv=2,det=3,vib=.008,a=.1,r=.35,wid=.2),[(58,1),(57,1),(55,1),(54,1)],1.1,1.08);z.p(tone(43,z.L,z.r,br=700,a=.2,r=.3),0,.4)
def cathedral(z):  # орган и колокол: Оценщик
    for b,c in((0,(36,48,55,60,63)),(4,(36,49,56,61,65)),(8,(35,47,56,62,65)),(12,(36,48,55,60,63))): [z.p(organ(m,4*z.B,z.r),b,.75 if m>50 else 1) for m in c]
    z.mel(lambda m,d,r:organ(m,d,r),[(75,2),(74,1),(72,1),(73,2),(77,2),(74,2),(71,2),(72,4)],.6)
    for b in range(0,16): z.p(tick(z.r,1,b%2),b,.35)
    for b in(0,8): z.p(toll(48,z.r),b,1.1)
    for m in(36,48): z.p(choir(m,z.L*.9,z.r,OO),0,.5)
def outro(z):
    for m in(45,57,60,64,69): z.p(horn(m,1.2,z.r,1800),0,.4);z.p(choir(m,1.3,z.r),0,.35)
    z.mel(lambda m,d,r:mbox(m+12,r),[(76,1),(72,.5),(74,1),(69,2)],1.2)
# --- серия 2 ---
def legend(z):  # пролог: рассказчик, рояль, хор, нарастающие барабаны
    C4=((38,(57,62,65)),(34,(58,62,65)),(41,(57,60,65)),(36,(55,60,64)));n=z.n//4
    for b in range(n):
        ba,c=C4[b%4];v=.5+.8*b/max(1,n-1)
        for m in c: z.p(choir(m,4*z.B,z.r,AH if b>=n/2 else OO),b*4,.30*v);z.p(tone(m+12,4*z.B,z.r,br=2400,a=.3,r=.4),b*4,.22*v)
        z.p(tone(ba,4*z.B,z.r,br=700,a=.1,r=.4),b*4,.8*v)
        for k,q in enumerate((0,1,2,1,2,1,2,0)): z.p(piano(c[q]+12,1.4,z.r,.8),b*4+k*.5,.75)
        for t,g in((0,1),(1.5,.5),(2,.8),(3,.6),(3.5,.6)): z.p(taiko(z.r,1,54),b*4+t,g*v*.8) if b else 0
    z.mel(lambda m,d,r:tone(m,d,r,br=3600,nv=4,vib=.007,a=.08,r=.3),[(0,4),(74,1.5),(77,.5),(76,1),(74,1),(72,1.5),(77,.5),(81,2),(79,1.5),(77,.5),(76,2)][:3+4*(n-1)],.8)
def morning(z):  # уютное утро на чердаке: гитара и кларнет
    C4=((48,55,60,64),(45,52,57,60),(41,53,57,60),(43,55,59,62))
    for b in range(z.n):
        c=C4[(b//2)%4]
        for k in(0,1): z.p(gtr(c[(b%2*2+k)%4]+(12 if k else 0),1.3,z.r,1,.45,.997,.4),b+k*.5,.9)
        if b%2==0: z.p(gtr(c[0]-12 if c[0]>45 else c[0],1.4,z.r,1,.15,.998),b,.7)
    M=[(76,1),(79,.5),(76,.5),(74,1),(72,1),(69,1),(72,.5),(74,.5),(67,2)]
    z.mel(lambda m,d,r:tone(m,d,r,br=1500,tilt=1.6,forms=(),nv=2,det=2,vib=.004,a=.04,r=.12,wid=.2),M*(z.n//8+1) if z.n>=8 else M[:4],.5)
def western(z):  # вестерн: свист, гулкая гитара, колокол
    for b,m in((0,40),(.5,47),(1,52),(2,40),(2.5,47),(3,52),(4,36),(4.5,43),(5,48),(6,35),(6.5,42),(7,47)):
        y=gtr(m+12,1.8,z.r,1,.8,.998,.35);z.p(y*(1+.45*np.sin(2*np.pi*6*np.arange(len(y))/SR))[:,None],b,.95) if b<z.n else 0
    x=lambda m,d,r:tone(m,d,r,br=9000,tilt=3.2,forms=(),nv=1,det=0,vib=.011,a=.05,r=.15)
    z.mel(x,[(88,.33),(91,.33),(88,.34),(91,.5),(88,1.5),(84,.5),(86,.5),(83,2),(83,2)][:9 if z.n>=8 else 6],.62)
    z.p(toll(52,z.r),0,.8)
def hunted(z):  # охота: низкие удары по струнам, шёпот, сердце
    for b in range(z.n): z.p(taiko(z.r,1,44),b,1);z.p(taiko(z.r,.6,42),b+.32,.8);[z.p(spic(m,z.r,1,1500),b+.5+i*.125,.7) for i,m in enumerate((40,41,40))]
    for m in(76,77,83): z.p(tone(m,z.L,z.r,br=5000,trem=14,a=z.L*.6,r=.1),0,.42)
    for m in(28,40): z.p(tone(m,z.L,z.r,br=600,a=.2,r=.2),0,.8)
def waltz(z):  # балетный вальс: мечта силача
    C4=((43,(59,62,67)),(38,(57,60,66)),(40,(59,62,67)),(36,(60,64,67)))
    for b in range(z.n//3):
        ba,c=C4[b%4];z.p(gtr(ba,.9,z.r,1,.2),b*3,1);z.p(tone(ba,.35,z.r,br=900,a=.02,r=.2),b*3,.7)
        for q in(1,2): [z.p(spic(m,z.r,.8),b*3+q,.6) for m in c]
    M=[(83,2),(86,1),(84,2),(81,1),(79,1),(83,1),(86,1),(91,3)]
    z.mel(lambda m,d,r:tone(m,d,r,br=4200,nv=6,det=8,vib=.007,a=.05,r=.25),M,.95);z.mel(lambda m,d,r:mbox(m+12,r),M,.35);z.mel(flute,M,.3)
def alone(z):  # рояль соло: он снова её забыл
    for b,c in enumerate(((45,52,60,64),(41,53,57,60),(48,55,60,64),(43,55,59,62))): [z.p(piano(m,2.2,z.r,.6),b*2+i*.25,.7) for i,m in enumerate(c)]
    z.mel(lambda m,d,r:piano(m,d+1.2,r,.85),[(0,.5),(76,1),(72,.5),(74,1.5),(69,.5),(67,1.5),(72,.5),(71,2)],1.0)
    for m in(69,76): z.p(tone(m,z.L*.6,z.r,br=1500,a=1,r=.5),3,.18)
def temptation(z):  # искушение: низ, тиканье и тихие монетки
    for m in(26,38,39): z.p(tone(m,z.L,z.r,br=420,a=.4,r=.3),0,.8)
    for b in range(z.n): z.p(tick(z.r,1,b%2),b,.55)
    for b,m in((1,86),(1.5,87),(3,86),(3.5,92),(5,86),(5.5,87)): z.p(mbox(m,z.r),b,.5) if b<z.n else 0
# --- серия 3 ---
def mystery(z):  # детектив: вибрафон, щелчки и шаги баса
    B=(38,41,43,44,45,44,43,41)
    for b in range(z.n): z.p(gtr(B[b%8],.7,z.r,1,.25,.995),b,1.1);z.p(snap(z.r,.5),b,.8) if b%2 else z.p(hat(z.r,.35),b,.8)
    for b,m in((0,77),(.5,74),(1.5,69),(4,80),(4.5,77),(5.5,74),(8,77),(8.5,74),(9.5,69),(10,68),(12,80),(13,81)): z.p(vibes(m,z.r),b,.8) if b<z.n-.5 else 0
def bakery(z):  # весёлая полька с аккордеоном: пирожки!
    for b in range(z.n):
        c=((48,(64,67,72)),(43,(62,65,71)))[(b//4)%2];z.p(gtr(c[0]-(5 if b%2 else 0),.5,z.r,1,.3),b,1.1);[z.p(accord(m,z.B*.3,z.r),b+.5,.35) for m in c[1]];z.p(tamb(z.r,.5),b+.5,.6)
    z.mel(lambda m,d,r:accord(m,d*.9,r),([(79,.5),(76,.5),(79,.5),(76,.5),(84,1),(79,1),(77,.5),(74,.5),(77,.5),(74,.5),(83,1),(79,1)]*2)[:12*(1+(z.n>8))],.7)
def stroll(z):  # прогулка: свист и гитара
    for b in range(z.n): c=((43,55,59,62),(48,55,60,64),(45,57,60,64),(50,57,62,66))[(b//2)%4];z.p(gtr(c[0] if b%2==0 else c[1],.8,z.r,1,.3),b,1);[z.p(gtr(m,.35,z.r,1,.5,.99),b+.5,.6) for m in c[1:]]
    z.mel(lambda m,d,r:tone(m,d,r,br=9000,tilt=3.2,forms=(),nv=1,det=0,vib=.009,a=.04,r=.1),[(86,.5),(88,.5),(91,1),(88,.5),(86,.5),(84,1),(81,.5),(84,.5),(86,2)],.5)
def suspense(z):  # тревога: тикающие струны, полутон вверх
    for k in range(z.n*4): z.p(spic((50,50,51,50)[k%4]+(1 if k>=z.n*2 else 0),z.r,.7+.4*(k%4==0),1800),k/4,.9)
    for m in(38,45,74,75): z.p(tone(m,z.L,z.r,br=2200,trem=9 if m>60 else 0,a=z.L*.5,r=.2),0,.45)
    for b in range(0,z.n,2): z.p(taiko(z.r,1,46),b,1)
def evening(z):  # закат: рояль, струнные, шкатулка, тема надежды
    C4=((41,(57,60,65)),(48,(55,60,64)),(43,(58,62,67)),(41,(57,60,65)))
    for b in range(z.n//2):
        ba,c=C4[b%4];z.p(piano(ba,2.5,z.r,.7),b*2,.8)
        for k,q in enumerate((0,1,2,1)): z.p(piano(c[q],1.6,z.r,.55),b*2+k*.5,.65)
        for m in c: z.p(tone(m,2*z.B,z.r,br=2600,a=.4,r=.5),b*2,.28)
    z.mel(lambda m,d,r:tone(m,d,r,br=4000,nv=5,vib=.006,a=.1,r=.35),[(72,1),(77,1),(76,.5),(77,.5),(79,1),(74,1),(72,.5),(74,.5),(77,2)],.75);z.mel(lambda m,d,r:mbox(m+12,r),[(72,1),(77,1),(76,.5),(77,.5),(79,1),(74,1),(72,.5),(74,.5),(77,2)],.3)
def omen(z):  # цена меняется: сердце, нарастание, пустота
    for b in range(z.n): z.p(taiko(z.r,1,42),b,1);z.p(taiko(z.r,.6,42),b+.3,.8)
    for m in(74,75,80): z.p(tone(m,z.L*.7,z.r,br=4500,trem=12,a=z.L*.6,r=.1),0,.5)
    for m in(26,33): z.p(tone(m,z.L,z.r,br=500,a=.3,r=.3),0,1)
# --- серия 4 ---
def musicshop(z):  # магазин чувств: хитрый вальс шкатулки и пиццикато
    C5=((45,(57,60,64)),(40,(56,59,64)),(41,(57,60,65)),(43,(55,59,65)),(45,(57,60,64)),(38,(57,62,65)))
    for b in range(z.n//3):
        ba,c=C5[b%6];z.p(gtr(ba,.8,z.r,1,.3),b*3,1);[z.p(gtr(m+12,.3,z.r,1,.5,.99),b*3+q,.55) for q in(1,2) for m in c];z.p(tamb(z.r,.4),b*3+2,.4)
    z.mel(lambda m,d,r:mbox(m+12,r),[(76,1),(75,.5),(76,.5),(81,1),(80,1),(76,1),(71,1),(77,1),(76,.5),(74,.5),(72,1),(74,1.5),(71,.5),(67,1),(76,1),(75,.5),(76,.5),(84,1),(81,1.5),(77,.5),(74,1)],.9)
    z.mel(lambda m,d,r:flute(m,d,r) if 0 else tone(m,d*.8,r,br=5000,nv=1,det=0,vib=.008,a=.03,r=.12),[(0,9),(72,.5),(74,.5),(76,1),(74,1),(72,1),(69,1),(68,1),(69,1),(74,1),(77,1)],.35)
def glassy(z):  # банка с моим именем: стеклянные ноты в пустоте
    for m in(45,52): z.p(tone(m,z.L,z.r,br=700,a=1,r=.5),0,.6)
    for b,m in enumerate((81,84,83,76,81,84,88,83,80,83,81,76)): z.p(vibes(m,z.r),b,.75) if b<z.n else 0;z.p(mbox(m+12,z.r),b+.5,.28) if b<z.n else 0
    for m in(69,72,76): z.p(tone(m,z.L*.6,z.r,br=1500,a=z.L*.3,r=.6),z.n*.35,.2)
def firsttear(z):  # первая слеза: рояль, потом струнные раскрываются
    P5=((41,(57,60,64)),(43,(59,62,67)),(40,(55,59,64)),(45,(57,60,64)),(41,(57,60,65)),(43,(59,62,67)),(48,(60,64,67)),(48,(59,64,67)))
    for b in range(z.n//2):
        ba,c=P5[b%8];z.p(piano(ba,2.6,z.r,.75),b*2,.9)
        for k,q in enumerate((0,1,2,1)): z.p(piano(c[q]+(12 if b>3 else 0),1.6,z.r,.55),b*2+k*.5,.6)
        for m in c: z.p(tone(m,2*z.B,z.r,br=1600+260*b,a=.5,r=.6),b*2,.10+.05*b)
        if b>3: z.p(tone(ba,2*z.B,z.r,br=900,a=.3,r=.5),b*2,.35)
    z.mel(lambda m,d,r:piano(m,d+1.2,r,.85),[(76,1.5),(74,.5),(74,1),(71,1),(72,1.5),(71,.5),(69,2)],1);z.mel(lambda m,d,r:tone(m,d,r,br=3800,nv=5,vib=.007,a=.12,r=.4),[(0,8),(81,1.5),(79,.5),(79,1),(74,1),(76,1.5),(79,.5),(84,2)],.7)
def cue(job):
    """job: номер, начало, конец, долей в сцене, пьеса, громкость (дБ)"""
    i,t0,t1,n,name,lv=job;L=t1-t0;z=Sc(L,n,i);globals()[name](z);y=z.o
    k=int(L*SR);f=int(min(.3,L*.2)*SR);e=np.zeros(len(y));e[:k]=1;e[k-f:k]=np.linspace(1,0,f)**1.5
    y=y*e[:,None];return t0,y/np.sqrt((y[:k]**2).mean())*10**(lv/20)
def hits(H):
    rng=np.random.default_rng(9);o=[]
    for kind,at,g,*tr in H:
        tr=tr[0] if tr else 0
        if kind=='braam': o.append((at,braam(rng,1.5,26+tr,g)))
        elif kind=='taiko': o.append((at,taiko(rng,g*1.2,46,1.8)))
        elif kind=='boom': x=TT(2.6);y=np.sin(2*np.pi*(34*x+2.2*(1-np.exp(-x*9))))*np.exp(-x*1.9)*g;o.append((at,np.stack([y,y],1)))
        elif kind=='stab':
            for m in(38,50,57,62,65,69,74): o.append((at,tone(m+tr,.35,rng,br=4200,a=.01,r=.7)*g*.45));
        elif kind=='chor':
            for m in(50,57,62,65,69,74): o.append((at,choir(m+tr,1.1,rng)*g*.4))
        elif kind=='shine':
            for k,m in enumerate((74,77,81,84,89,93)): o.append((at+k*.055,harp(m+tr,rng,.8)*g))
        elif kind[:5]=='swell': d=float(kind[5:]);o.append((at-d,swell(rng,d,2500,11000,g)))
        elif kind[:5]=='riser': d=float(kind[5:]);o.append((at-d,riser(rng,d,62+tr,g)))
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
    return filt(dry+hall(dry)*.42,28,15000)
