"""Озвучка, звуки, музыка и тайминг серии -> build/audio.wav, build/timeline.json"""
import subprocess, json, glob, numpy as np, wave
from concurrent.futures import ThreadPoolExecutor
SR=44100; FPS=30; rng=np.random.default_rng(7)
# голос RHVoice, высота, темп, доп. фильтр
V={'nil':('aleksandr',1.17,1.16,''),'grosh':('anna',1.42,1.0,''),'veya':('irina',1.06,1.12,''),
   'coll':('aleksandr',.80,1.05,',aecho=0.8:0.7:18:0.4'),'appr':('aleksandr',.86,.92,',aecho=0.8:0.6:90|160:0.3|0.18'),
   'ded':('aleksandr',.95,1.15,'')}
L={'n1':('nil','Меня пытались продать девять раз. И девять раз вернули.'),
'n2':('nil','Здесь у каждого есть цена.'),'n3':('nil','Чем она выше, тем ты сильнее.'),
'n4':('nil','Продать можно всё. Этот дед только что продал свой смех.'),'n5':('nil','За мешок картошки.'),
'g1':('grosh','Дай монетку!'),'n6':('nil','У меня ноль.'),'g2':('grosh','Тогда мы не знакомы.'),
'v0':('veya','Спрячь меня!'),'g3':('grosh','Девять миллионов!'),
'c1':('coll','Твоё будущее продано. Возврата нет.'),
'n7':('nil','Извините. А чек у вас есть?'),
'd1':('ded','Ха-ха-ха! Ха-ха-ха-ха!'),
'v1':('veya','Ты не бесплатный. Ты не продаёшься.'),
'v2':('veya','Как ты это сделал?'),'n8':('nil','Что сделал?'),'n9':('nil','А ты кто?'),
'a1':('appr','Нашёлся.'),'a2':('appr','Самый дорогой мальчик в мире.')}
# Свои записи: положить voice/<id>.mp3|wav|m4a|ogg — тайминг и губы подстроятся. Без записи линия немая.
REC={f.split('/')[-1].rsplit('.',1)[0]:f for f in glob.glob('voice/*.*')}
STRETCH=1.18  # запас на живую речь, пока записи нет
SHOTS=[('box',[.25,'n1',1.5]),('title',[2.0]),('crowd',[.2,'n2',.25]),('strong',[.1,'n3',.6]),
('old',[.2,'n4',.15,'n5',.6]),('grosh',[.7,'g1',.2,'n6',.45,'g2',1.3]),
('veya',[1.3,'v0',2.0]),('faint',[.3,'g3',1.3]),('coll',[.7,'c1',.5]),
('ask',[.9,'n7',.7]),('hit',[3.6]),('eye',[1.5]),('grab',[2.3]),('burn',[3.0]),('mem',[2.4]),
('laugh',[1.5,'d1',.6]),('real',[.4,'v1',.8]),('roof',[1.5,'v2',.3]),
('who',[.3,'n8',.8,'n9',.6]),('fade',[2.0]),('office',[1.9,'a1',.6,'a2',1.3]),('end',[2.4])]
def synth(k):
    who,txt=L[k]; v,p,t,x=V[who]; f=f'build/{k}.raw.wav'
    if k in REC:
        r=subprocess.run(['ffmpeg','-v','error','-i',REC[k],'-af','silenceremove=start_periods=1:start_threshold=-42dB','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
        a=np.frombuffer(r,np.float32).copy(); a=a[:np.where(abs(a)>.01)[0][-1]+3000]; rm=np.sqrt((a[abs(a)>.03]**2).mean()); return k,a/rm*.16  # одинаковая громкость героев
    t/=STRETCH
    subprocess.run(['RHVoice-test','-p',v,'-o',f],input=txt.encode(),check=True)
    af=f'silenceremove=start_periods=1:start_threshold=-45dB,asetrate=24000*{p},aresample={SR},atempo={t/p:.4f},highpass=f=90{x}'
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout
    a=np.frombuffer(r,np.float32).copy()
    nz=np.where(abs(a)>.006)[0]; a=a[:nz[-1]+800]
    return k,a/abs(a).max()*.85
with ThreadPoolExecutor(4) as ex: A=dict(ex.map(synth,L))
t=0; lines=[]; shots={}
for n,items in SHOTS:
    t0=t
    for it in items:
        if isinstance(it,str):
            a=A[it]; h=SR//FPS; e=[float(np.sqrt((a[i:i+h]**2).mean())) for i in range(0,len(a),h)]; m=max(e)
            lines.append(dict(id=it,who=L[it][0],text=L[it][1],t=t,d=len(a)/SR,env=[round(min(1,x/m*1.3),2) for x in e])); t+=len(a)/SR
        else: t+=it
    t=round(t*FPS)/FPS; shots[n]=[t0,t]
json.dump(dict(fps=FPS,total=t,shots=shots,lines=lines),open('build/timeline.json','w'),ensure_ascii=False)
N=int((t+.1)*SR); voice=np.zeros(N); fx=np.zeros((N,2)); wet=np.zeros((N,2))
def put(b,a,at,g=1,pan=.5):
    i=int(at*SR); a=a[max(0,-i):]; i=max(0,i); a=a[:max(0,N-i)]
    if b.ndim==1: b[i:i+len(a)]+=a*g
    else: b[i:i+len(a)]+=(a[:,None]*[np.cos(pan*1.571)*1.41,np.sin(pan*1.571)*1.41] if a.ndim==1 else a)*g
def verb(a,d,wet,pre=.012,lpk=6):  # эхо помещения
    n=int(d*SR); x=np.arange(n)/SR; ir=np.convolve(np.random.default_rng(3).normal(size=n),np.ones(lpk)/lpk,'same')*np.exp(-x*6.9/d); ir/=np.sqrt((ir**2).sum()); ir=np.concatenate([np.zeros(int(pre*SR)),ir]); m=len(a)+len(ir); z=1<<int(np.ceil(np.log2(m)))
    y=np.fft.irfft(np.fft.rfft(a,z)*np.fft.rfft(ir,z),z)[:m]*wet; y[:len(a)]+=a; return y
ROOM={'n1':(.18,.07),'n2':(.18,.07),'n3':(.18,.07),'n4':(.18,.07),'n5':(.18,.07),'c1':(.9,.28),'a1':(2.2,.38),'a2':(2.2,.38),'v2':(.6,.12),'n8':(.6,.10),'n9':(1.0,.18)}
GAIN={'g1':.92,'g2':.92,'g3':1.0,'a1':1.1,'a2':1.1,'c1':1.1,'d1':1.2}
for l in lines:
  if l['id'] in REC: put(voice,verb(A[l['id']],*ROOM.get(l['id'],(.35,.12))),l['t'],GAIN.get(l['id'],1))
from music import score,hall,filt,taiko
T=lambda d:np.arange(int(d*SR))/SR
nz=lambda d,lo,hi:(lambda y:y/np.sqrt((y**2).mean()))(filt(rng.normal(size=int(d*SR)+1),lo,hi))[:int(d*SR)]
s=lambda n:shots[n][0]; e=lambda n:shots[n][1]
lt={l['id']:l['t'] for l in lines}; le={l['id']:l['t']+l['d'] for l in lines}
VL=s('veya')+1.2; HC=s('hit')+.72; HX=s('hit')+1.5  # прыжок в коробку; удар; падение в тыквы
# --- музыка: начало, конец, долей, пьеса, громкость
cues=[(0,s('title'),12,'lonely',-1),(s('title'),e('title'),4,'title',0),(s('crowd'),e('crowd'),12,'market',1),(s('strong'),e('strong'),5,'power',2),
(s('old'),e('old'),8,'sorrow',0),(s('grosh'),e('grosh'),12,'spy',1),(s('veya'),VL,4,'chase',1),(VL,e('veya'),4,'wonder',0),
(s('faint'),s('faint')+2.0,4,'gold',1),(s('coll'),e('coll'),8,'dread',2),(s('ask'),e('ask'),8,'silence',-9),(s('hit'),HC,4,'windup',-2),(HX+.35,e('hit'),5,'dizzy',-7),
(s('eye'),e('grab')-.16,8,'pulse',2),(s('burn'),e('burn'),4,'triumph',4.5),(s('mem'),e('mem'),4,'forget',-3),
(s('laugh')+1.15,e('laugh'),8,'dance',2),(s('real'),e('real'),8,'tender',0),(s('roof'),e('roof'),8,'rock',2.5),
(s('who'),lt['n9']-.3,4,'warm',-4),(lt['n9']-.3,e('who'),4,'blank',-6),(s('fade'),e('fade'),4,'cello',-1),(s('office'),e('office'),16,'cathedral',1.5),(s('end'),e('end')-.1,5,'outro',0)]
H=[('swell1.0',s('title')+.05,.5),('taiko',s('title')+.05,1.3),('boom',s('title')+.05,1.2),('taiko',s('strong')+1.04,1.3),
('swell.6',VL,.5),('taiko',VL,1.2),('boom',VL,.8),('taiko',s('faint')+2.02,1.1),('boom',s('faint')+2.02,.9),
('taiko',s('coll')+.28,1.6),('taiko',s('coll')+.66,1.6),('braam',s('coll')+.28,1.1,-1),
('riser.7',HC-.02,1),('taiko',HC,1.9),('boom',HC,1.5),('taiko',HX,1.5),('boom',HX,.8),
('swell2.2',s('burn')-.16,1.1),('taiko',s('burn'),1.8),('boom',s('burn'),1.6),('taiko',s('burn')+1.45,1.8),('boom',s('burn')+1.45,1.3),
('swell1.0',s('laugh')+1.15,.5),('shine',s('laugh')+1.15,.8,5),('boom',lt['n9']-.3,.6),('boom',s('office')+.05,1.3),('braam',lt['a1']-.25,.7,-2),
('swell1.3',s('end')+.02,.5),('taiko',s('end')+.02,1.5),('boom',s('end')+.02,1.3)]
mus=score(N,cues,H)
# --- звуки действия
def whoosh(d=.45,lo=300,hi=3500): x=T(d); y=nz(d,lo,hi); return y[:len(x)]*np.sin(np.pi*x/d)**2.4*.55
def thud(g=1): return taiko(rng,g,48,.7)
def step(hard=1): x=T(.12); return nz(.12,150,900*hard)*np.exp(-x*48)*.6+np.sin(2*np.pi*88*x)*np.exp(-x*42)*.5
def crack(d,dens=.004): x=T(d); y=np.where(rng.random(len(x))<dens,rng.normal(size=len(x))*4,0); return filt(y,700,7000)*1.5
def coin(f=2100): x=T(.7); return sum(np.sin(2*np.pi*f*q*x)*np.exp(-x*r)*g for q,r,g in((1,9,.5),(1.51,12,.35),(2.63,18,.2)))
def crash(): x=T(1.1); return nz(1.1,120,2600)*np.exp(-x*7)*.9+crack(1.1,.01)*np.exp(-x*4)
def P(a,at,g=1,pan=.5,w=.35): put(fx,a,at,g,pan); put(wet,a,at,g*w,pan)
def amb(a,b,lo,hi,g,rate=1.3):
    d=b-a; x=T(d); m=.7+.3*np.sin(2*np.pi*rate*.31*x)*np.sin(2*np.pi*rate*.17*x+1); f=np.minimum(1,np.minimum(x/.3,(d-x)/.3).clip(0))
    for p in(.2,.8): put(fx,nz(d,lo,hi)*m*f,a,g,p)
amb(0,s('title'),250,1100,.020,5); amb(s('crowd'),s('faint'),250,1100,.022,5); amb(s('ask'),s('hit'),150,700,.012); amb(s('laugh'),e('real'),250,1100,.018,5)
amb(s('roof'),e('fade'),200,900,.045,.8); amb(s('mem'),e('mem'),300,2500,.03); amb(s('office'),e('office'),60,300,.05,.5)
P(crack(e('office')-s('office'),.0004),s('office'),.25,.8)
for k in range(5): P(step(),s('crowd')+.12+k*.42,.35,.35); P(step(),s('crowd')+.3+k*.42,.28,.7)
P(whoosh(.4),lt['n1']+.7,.35); P(thud(),lt['n1']+2.2,.4)
P(whoosh(.6,100,900),s('strong')+.45,.6); P(thud(),s('strong')+1.03,.9); P(crack(.5,.01),s('strong')+1.0,.4)
P(coin(1500),s('old')+3.0,.10); P(thud(),lt['n5']+.3,.7)
for k in range(4): P(step(1.4),s('grosh')+.08+k*.16,.4,.8-k*.04)
P(coin(),le['g2']-.1,.22,.65); P(coin(2600),le['g2']+.02,.16,.7)
for k in range(4): P(step(1.5),s('veya')+.12+k*.17,.6,.1+k*.05)
P(whoosh(.6),s('veya')+.68,.8,.35); P(thud(),VL,.9); P(crash(),VL,.35)
P(thud(),s('faint')+2.0,.7); P(coin(1900),s('faint')+2.05,.2); P(coin(2500),s('faint')+2.2,.13)
for q,p in((.28,.35),(.66,.7)): P(whoosh(.3,200,1800),s('coll')+q-.24,.6,p); P(thud(),s('coll')+q,1,p)
for k in range(3): P(step(),s('ask')+.12+k*.27,.4,.2)
for k in range(4): P(coin(3200+k*170),s('ask')+.5+k*.63,.05,.65)
P(whoosh(.5,100,900),s('hit')+.1,.5,.7); P(whoosh(.22,500,5000),HC-.17,1,.6); P(thud(1.3),HC,1.2); P(nz(.09,300,5000)*np.exp(-T(.09)*45),HC,.9)
P(whoosh(.7,250,2600),HC+.12,.9,.3); P(crash(),HX,1); P(thud(),HX,1.1); P(thud(),HX+.22,.5)
for k in(.1,.32,.95,1.17): P(thud(.8),s('eye')+k,.6)
P(whoosh(1.1,200,6000),e('grab')-1.1,.8)
for k in range(7): P(coin(2200+k*190),s('grab')+1.15+k*.05,.10,.2+k*.1)
P(whoosh(.9,100,2500),s('burn'),1); P(crack(2.8,.006),s('burn'),.55); P(nz(2.8,80,600)*np.hanning(int(2.8*SR)),s('burn'),.14); P(thud(1.2),s('burn')+1.45,1.2)
P(crack(1.6,.003),s('mem')+.7,.4); P(whoosh(1.4,300,4000),s('mem')+.8,.3)
P(whoosh(1.1),s('laugh')+.1,.5,.8)
P(whoosh(.5),s('real')+.1,.2)
for k in range(9): P(step(1.6),s('roof')+.05+k*.33,.5,.6); P(step(1.6),s('roof')+.2+k*.33,.4,.4)
P(nz(1.3,200,1500)*np.linspace(0,1,int(1.3*SR))**2,s('fade')+.6,.05)
P(whoosh(.8,150,1500),s('office')+.4,.35,.7); P(thud(.6),s('office')+1.2,.5)
fx+=hall(wet,1.3)
# музыка уступает голосу, но не проваливается
lp=lambda x,k:np.convolve(x,np.ones(k)/k,'same')
d=lp((lp(abs(voice),2400)>.012).astype(float),11000).clip(0,1); fx=fx*.21*(1-.3*d)[:,None]; mus=mus*.112
g=np.ones(N); LR={}  # для каждой реплики своё приглушение: голос минимум на 11 дБ выше музыки
for l in lines:
    a_,b_=int(l['t']*SR),int((l['t']+l['d'])*SR); r=20*np.log10(np.sqrt((voice[a_:b_]**2).mean())*1.25/np.sqrt((mus[a_:b_]**2).mean())); k_=min(.5,10**((r-11)/20)); g[max(0,a_-int(.16*SR)):b_+int(.12*SR)]=k_
g=lp(np.pad(g,6000,mode='edge'),7000)[6000:-6000]; mus=mus*g[:,None]
mix=voice[:,None]*1.25+mus+fx
f=int(.7*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]
mix=np.tanh(mix*1.05); mix/=abs(mix).max()/.93
with wave.open('build/audio.wav','wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
rv=np.sqrt((voice[abs(voice)>.02]**2).mean()); print('голос/музыка дБ',round(20*np.log10(rv*1.25/np.sqrt((mus[d>.9]**2).mean())),1))
print('по репликам дБ',{l['id']:float(round(20*np.log10(np.sqrt((voice[(a_:=int(l['t']*SR)):(b_:=int((l['t']+l['d'])*SR))]**2).mean())*1.25/np.sqrt((mus[a_:b_]**2).mean())),1)) for l in lines}); print('total',t); subprocess.run(['ffmpeg','-v','error','-y','-i','build/audio.wav','-af','volume=-0.8dB,alimiter=limit=0.89:attack=3:release=60:level=0','-ar','44100','build/a2.wav'],check=True); import os; os.replace('build/a2.wav','build/audio.wav')
print({k:[round(x,2) for x in v] for k,v in shots.items()})
