import json,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100
J=json.loads(subprocess.check_output(['node','-p','const E=require("./ep");JSON.stringify({S:E.SH,T:E.TOTAL})']));T=J['T'];N=int(T*SR)+SR
S={s['id']:s for s in J['S']};st=lambda i:S[i]['t0'];en=lambda i:S[i]['t0']+S[i]['d'];R=np.random.default_rng(3)
mus=np.zeros(N);wet=np.zeros(N);fx=np.zeros(N);fw=np.zeros(N);vo=np.zeros(N)
def put(b,x,t,g=1):
    i=int(t*SR)
    if i<0 or i>=N:return
    n=min(len(x),N-i);b[i:i+n]+=x[:n]*g
f=lambda m:440*2**((m-69)/12);tt=lambda d:np.arange(int(d*SR))/SR
def flt(x,c,k='low'):return sosfilt(butter(2,c,k,fs=SR,output='sos'),x)
def env(n,a,r):e=np.ones(n);A=min(int(a*SR),n//2);B=min(int(r*SR),n//2);e[:A]=np.linspace(0,1,A);e[n-B:]*=np.linspace(1,0,B);return e
def box(m,d=1.6):t=tt(d);return sum(a*np.sin(2*np.pi*f(m)*k*t)*np.exp(-t*q) for k,a,q in((1,1,3),(3,.3,6),(5.4,.15,12)))
def pluck(m,d=.35):t=tt(d);return (np.sin(2*np.pi*f(m)*t)+.4*np.sin(4*np.pi*f(m)*t))*np.exp(-t*13)
def saw(m,d,c=1800,det=.006):t=tt(d);x=sum(2*((f(m)*(1+q)*t+q*77)%1)-1 for q in(-det,0,det))/3;return flt(x,c)*env(len(t),.008,.05)
def pad(ns,d,c=900):t=tt(d);x=sum(2*((f(m)*(1+q)*t+q*99+m*.13)%1)-1 for m in ns for q in(-.004,.004));return flt(flt(x,c),c)*env(len(t),.7,.9)/len(ns)
def voice(m,d): # sung "a": harmonics shaped by formants
    t=tt(d);ph=2*np.pi*np.cumsum(f(m)*(1+.007*np.sin(2*np.pi*5.4*t)*np.clip(t*3,0,1)))/SR;x=np.zeros(len(t))
    for k in range(1,14):
        F=f(m)*k;x+=np.sin(ph*k)*sum(a*np.exp(-((F-c)/w)**2) for c,w,a in((850,260,1),(1300,260,.6),(2900,400,.25),(f(m),120,.7)))
    return x*env(len(t),.09,.16)
nz=lambda d:R.standard_normal(int(d*SR))
def kick():t=tt(.35);return np.sin(2*np.pi*(45*t+14*(1-np.exp(-t*30))/3))*np.exp(-t*9)
def snare():t=tt(.2);return (flt(nz(.2),1500,'high')*.5+np.sin(2*np.pi*190*t)*.5)*np.exp(-t*20)
def hat():return flt(nz(.05),7000,'high')*np.exp(-tt(.05)*70)
def boom(d=2.5):t=tt(d);return (np.sin(2*np.pi*(38*t+6*(1-np.exp(-t*9))))*1.1+flt(nz(d),260)*1.6)*np.exp(-t*2.3)
def whoosh(d=.5):t=tt(d);return flt(flt(nz(d),2600),350,'high')*np.sin(np.pi*t/d)**2
def riser(d):t=tt(d);return (flt(nz(d),3000)*.5+np.sin(2*np.pi*(120*t+240*t*t/d)))*(t/d)**2
def crash(d=1.8):return flt(nz(d),3000,'high')*np.exp(-tt(d)*3)
def bell(m,d=4):t=tt(d);return sum(a*np.sin(2*np.pi*f(m)*k*t)*np.exp(-t*q) for k,a,q in((.5,.6,.8),(1,1,1.2),(1.19,.5,1.6),(2,.4,2),(2.74,.3,3)))
def snap():t=tt(.7);return np.sin(2*np.pi*(1800*t-900*t*t))*np.exp(-t*18)+flt(nz(.7),2500,'high')*np.exp(-t*14)
LUL=[(69,1),(74,1),(72,1),(69,1),(65,1),(67,1),(69,2),(69,1),(74,1),(76,1),(77,1),(76,1),(72,1),(74,2)]
def lull(t0,b,ins,g,upto=99,sh=0,buf=None):
    t=t0
    for m,l in LUL:
        if t>=upto:break
        x=ins(m+sh,l*b);put(mus,x,t,g);put(wet,x,t,g*.9);t+=l*b
def P(t0,t1,chs,b,g,c=900):
    i=0;t=t0
    while t<t1-.05:d=min(b,t1-t);x=pad(chs[i%len(chs)],d+.6,c);put(mus,x,t,g);put(wet,x,t,g*.6);t+=b;i+=1
Dm=[50,57,62,65];Bb=[46,58,62,65];F_=[53,57,60,65];C_=[48,60,64,67];Gm=[43,58,62,67];A_=[45,57,61,64]
# night
P(st('altar'),en('baby'),[Dm,Bb,Gm,A_],3.2,.16,700);lull(st('altar')+.8,.62,lambda m,d:box(m),.10)
put(fx,flt(nz(en('baby')),1500,'high')*env(int(en('baby')*SR),.5,.4),0,.02)
for t in(0,1.9,en('baby')-.75):put(fx,boom(3),t,.55);put(fw,crash(),t,.10)
# titles
for id_ in('title','end'):
    t=st(id_);put(fx,whoosh(.4),t,.5)
    for q in(.35,.75) if id_=='title' else(.7,1.3,3.6):put(fx,boom(1.6),t+q,.7);put(fw,crash(),t+q,.16)
    be=60/150;k=0;q=t+.75
    while q<en(id_)-.5:
        ch=[Dm,Bb,F_,C_][k//8%4];put(mus,saw(ch[k%4]+12*(k%2),be*.5),q,.13);put(mus,saw(ch[0]-12,be*.5,500),q,.28)
        if k%4==0:put(mus,kick(),q,.6)
        if k%4==2:put(mus,snare(),q,.35)
        q+=be/2;k+=1
    P(t+.75,en(id_)-.3,[Dm,Bb,F_,C_],be*4,.14,1600)
# playful
def play(a,b,g):
    be=60/126/2;k=0;q=a;pr=[F_,C_,Dm,Bb]
    while q<b-.15:
        ch=pr[k//8%4]
        if [1,0,1,1,0,1,1,0][k%8]:x=pluck(ch[1+k%3]+12);put(mus,x,q,.17*g);put(wet,x,q,.06*g)
        if k%4==0:put(mus,pluck(ch[0]-12+12*(ch[0]<48),.4),q,.32*g)
        if k%2:put(mus,hat(),q,.10*g)
        if k%8==4:put(mus,snare(),q,.10*g)
        q+=be;k+=1
play(st('w1'),en('w5'),1.0);play(st('ex1'),st('ex3'),.75);play(st('ex4'),en('ex5'),.8)
for i in('w1','w2','w3','w4','w5'):put(fx,whoosh(.4),st(i)-.15,.45)
put(fx,flt(nz(2),900)*env(2*SR,.2,.5),st('w2')+.2,.25);put(fx,bell(93,1),st('w4')+1.9,.12)
put(fx,riser(2.2),st('ex3'),.18);put(fx,flt(nz(.9),900)*np.exp(-tt(.9)*5),st('ex3')+2.2,.8);put(fx,boom(.6),st('ex4')+1,.35)
for i in range(14):t=tt(.13);put(fx,sum(np.sin(2*np.pi*(260+60*(i%4))*k*t)/k for k in(1,2,3))*np.sin(np.pi*t/.13),S['ex4']['L'][1]['s']+st('ex4')+i*.14+R.random()*.04,.035)
# roof
P(st('rf1'),en('rf3'),[F_,C_,Dm,Bb],2.9,.13,1100);lull(st('rf1')+.2,.5,lambda m,d:box(m),.07,st('rf2'))
lull(st('rf3')+.1,.36,lambda m,d:voice(m,d*1.05),.12,st('rf3')+S['rf3']['L'][0]['s']-.1);put(fx,riser(1.3),en('rf3')-1.3,.25)
# red
P(st('c1'),en('c4')-2.4,[Dm,[50,56,62,65]],2.6,.17,500);put(fx,bell(45,5),st('c1'),.35);put(fw,bell(45,5),st('c1'),.3);put(fx,bell(45,4),st('c1')+2.4,.3)
q=st('c1');k=0
while q<st('c4'):put(mus,saw([26,26,27,26][k//8%4],.22,300),q,.4);put(mus,kick(),q,.3*(k%2==0));q+=.26;k+=1
for i in range(6):put(fx,boom(.4),st('c1')+.1+i*.35,.22)
put(fx,whoosh(.4),st('c3'),.6);put(fx,boom(.9),st('c3')+S['c3']['L'][0]['e']+.05,.8)
t=st('c4')+S['c4']['L'][0]['s'];put(fx,boom(2),t,1);put(fw,crash(),t,.2)
t=st('c4')+S['c4']['L'][0]['e']+.15
for i,m in enumerate([74,76,77,76,74,72,69,65,62]):x=voice(m,.33);put(fw,x,t+.1+i*.24,.13*(1-i*.07))
put(fx,bell(98,.8),en('c4')-.35,.25)
# silence with heartbeats
q=st('c5')+.5
while q<st('p2'):put(fx,kick(),q,.5);put(fx,kick(),q+.22,.32);q+=1.05
P(st('p1'),st('p2')+.6,[[38,50]],9,.14,300);t0=st('p2')+S['p2']['L'][0]['s'];put(fx,riser(1.6),t0-1.6,.35)
put(fx,boom(2),t0,1);put(fw,crash(2.5),t0,.25)
# battle 160 bpm
be=60/160;q=t0;k=0;end=st('p5')+.1;sn=st('p5')+1.1
def beat(q,k,full):
    ch=[Dm,Bb,F_,C_][k//16%4]
    put(mus,saw(ch[0]-12,be*.42,700),q,.34);put(mus,saw(ch[1+[0,1,2,1,2,0,1,2][k%8]]+12,be*.45,3200),q,.12)
    if k%4==0 or(full and k%8==3):put(mus,kick(),q,.75)
    if k%8==4:put(mus,snare(),q,.55);
    put(mus,hat(),q,.16)
while q<end:beat(q,k,1);q+=be/2;k+=1
mel=[74,None,77,79,81,None,79,77,76,None,72,None,74,None,None,None]
t=st('f1');k=0
while t<end:
    m=mel[k%16]
    if m:x=saw(m,be*.95,4200,.009);put(mus,x,t,.17);put(wet,x,t,.1)
    t+=be;k+=1
for i in range(9):put(fw,box(74+[0,3,7,10,12][i%5],1),st('p3')+i*.13,.07)
for j in(1,2.1,3.2):put(fx,whoosh(.35),st('f2')+j-.4,.9);put(fx,boom(.7),st('f2')+j-.08,.8);put(fx,bell(80,.5),st('f2')+j-.08,.15)
put(fx,whoosh(.6),st('f2')+4,.9);put(fx,riser(1.1),st('p5'),.7)
put(fx,snap(),sn,.9);put(fw,snap(),sn,.6);put(fx,boom(3),sn,1.1);put(fw,crash(3),sn,.3)
P(sn+.1,en('p5')+.3,[Bb,C_,Dm],1.5,.25,2200)
for i in range(6):put(fx,snap(),st('p5')+3.4+i*.19,.12)
put(fx,boom(1.5),st('p5')+4.5,.8);put(fw,crash(),st('p5')+4.5,.3)
# after
P(st('a1'),st('a3'),[F_,C_,Dm,Bb],2.7,.14,1200);lull(st('a1')+.1,.5,lambda m,d:box(m),.09,st('a2')+1)
P(st('a3'),en('a4'),[Dm,Gm,A_],3,.17,600)
for i in range(26):put(fx,hat(),st('a3')+.5+i*.05,.35)
put(fx,boom(1.6),st('a3')+1.8,.8);t=st('a3')+2.8
while t<en('a4')-.3:put(fx,hat(),t,.5);put(fx,pluck(86,.06),t,.05);t+=1
# bank: the same lullaby, hummed by the masked Lady
P(st('b1'),en('b2'),[Dm,Bb,Gm,Dm],3.2,.13,600)
hum=lambda m,d:flt(voice(m,d*1.08),700)
lull(st('b1')+.6,.55,hum,.30,st('b1')+S['b1']['L'][0]['s']-.2,-12);lull(st('b2')+.1,.48,hum,.34,en('b2')-.6,-12)
put(fx,boom(1.4),en('b2')-.35,.8)
for s in J['S']:
    for l in s['L']:sr,d=wavfile.read(f"vo/{l['k']}.wav");put(vo,d/32768,s['t0']+l['s'],1.0)
ir=nz(2.4)*np.exp(-tt(2.4)*2.6);ir=flt(ir,4500);ir/=np.sqrt((ir**2).sum());iR=np.roll(ir,311)
e=fftconvolve(np.abs(vo),np.ones(5000)/5000,'same');duck=1-.58*np.clip(e/.05,0,1);duck=fftconvolve(duck,np.ones(4000)/4000,'same')
ch=[]
for r_ in(ir,iR):
    w=fftconvolve(wet*.55+fw*.6,r_)[:N];x=(mus*.8+w*.8)*duck+fx*.6*(.45+.55*duck)+vo*1.25;ch.append(np.tanh(x*.95))
o=np.stack(ch,1)[:int(T*SR)];fo=np.ones(len(o));fo[-SR:]=np.linspace(1,0,SR);o*=fo[:,None];o/=np.abs(o).max()/.95
wavfile.write('mix.wav',SR,(o*32767).astype(np.int16));print('mix',len(o)/SR,'voice rms',np.sqrt((vo[np.abs(vo)>.01]**2).mean()),'music rms',np.sqrt((mus**2).mean()))
for s in J['S']:a=o[int(s['t0']*SR):int((s['t0']+s['d'])*SR)];print(s['id'],round(20*np.log10(np.sqrt((a**2).mean())+1e-9),1),end=' | ')
