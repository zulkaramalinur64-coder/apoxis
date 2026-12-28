"""Серия 3: озвучка, звуки, музыка и тайминг -> build/audio.wav, build/timeline.json"""
import os,sys; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"../ep1"))
import subprocess, json, glob, numpy as np, wave
from concurrent.futures import ThreadPoolExecutor
SR=44100; FPS=30; rng=np.random.default_rng(7)
# голос RHVoice, высота, темп, доп. фильтр
V={'nil':('aleksandr',1.17,1.16,''),'grosh':('anna',1.42,1.0,''),'veya':('irina',1.06,1.12,''),
   'coll':('aleksandr',.80,1.05,',aecho=0.8:0.7:18:0.4'),'appr':('aleksandr',.86,.92,',aecho=0.8:0.6:90|160:0.3|0.18'),
   'strong':('aleksandr',.84,1.05,''),'ded':('aleksandr',.95,1.15,'')}
L={'p1':('nil','Вчера за меня давали сто миллиардов.'),'p2':('nil','Сам я этого не помню. Но у меня всё записано.'),
'p3':('nil','Вея — подруга. Грош — друг. Наверное.'),'g1':('grosh','Нил! Там бесплатные пирожки!'),'n1':('nil','Бесплатные? Совсем как я!'),
'n2':('nil','Грош, ты настоящий друг.'),'v1':('veya','Он продал Нила?!'),'n3':('nil','Грош! Нас поймали!'),'g2':('grosh','Не нас... Тебя.'),
'c1':('coll','Товар принят.'),'n4':('nil','Я могу сжечь эту сделку. Но тогда я забуду Гроша.'),'n5':('nil','А друзей забывать я не хочу.'),
'g3':('grosh','Друзей?..'),'v2':('veya','Грош! Верни монету!'),'g4':('grosh','Но это моя первая монета!'),'g5':('grosh','Возврат!'),
'c2':('coll','Возврат... принят.'),'g6':('grosh','Прости меня...'),'n6':('nil','Прощаю. Но пирожок мой.'),
'n7':('nil','Сегодня я ничего не забыл. Ты — Вея!'),'v3':('veya','Нил... Твоя цена!'),'a1':('appr','Один. Теперь его можно купить.')}
# Свои записи: положить voice/<id>.mp3|wav|m4a|ogg — тайминг и губы подстроятся. Без записи линия немая.
REC={f.split('/')[-1].rsplit('.',1)[0]:f for f in glob.glob('voice/*.*')}
STRETCH=1.18  # запас на живую речь, пока записи нет
SHOTS=[('p1',[.3,'p1',.25]),('p2',[.15,'p2',.25]),('p3',[.15,'p3',.6]),('pies',[.3,'g1',.25,'n1',.75]),('title3',[1.8]),
('walk',[.35,'n2',.8]),('find',[.95,'v1',.2]),('deal',[2.6]),('trap',[1.4,'n3',.3]),('sold',[.55,'g2',.7]),('coll3',[.85,'c1',.4]),
('choice',[.4,'n4',.45,'n5',.6]),('guilt',[.45,'g3',.6]),('vrun',[.3,'v2',.2]),('refund',[.25,'g4',.5]),('spit',[.34,'g5',.45]),('bonk',[1.5,'c2',.6]),
('hug',[.35,'g6',.55,'n6',.7]),('sunset',[.6,'n7',1.6]),('flip',[.3,'v3',2.3]),('office3',[1.9,'a1',.6]),('end3',[3.0])]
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
ROOM={k:(1.0,.22) for k in('n3','g2','c1','n4','n5','g3','c2','g6','n6')}; ROOM.update(a1=(2.2,.38),c1=(1.4,.3))
GAIN={'g1':.95,'g5':.95,'a1':1.1}
for l in lines:
  if l['id'] in REC: put(voice,verb(A[l['id']],*ROOM.get(l['id'],(.35,.12))),l['t'],GAIN.get(l['id'],1))
from music import score,hall,filt,taiko
T=lambda d:np.arange(int(d*SR))/SR
nz=lambda d,lo,hi:(lambda y:y/np.sqrt((y**2).mean()))(filt(rng.normal(size=int(d*SR)+1),lo,hi))[:int(d*SR)]
s=lambda n:shots[n][0]; e=lambda n:shots[n][1]
lt={l['id']:l['t'] for l in lines}; le={l['id']:l['t']+l['d'] for l in lines}
CB=s('trap')+1.05; FL=le['v3']+.55; BK=s('bonk')+.28
cues=[(0,e('p3'),16,'mystery',-1),(s('pies'),e('pies'),12,'bakery',0),(s('title3'),e('title3'),4,'title',0),(s('walk'),e('walk'),8,'stroll',-1),
(s('find'),e('deal'),8,'suspense',1),(s('trap'),CB-.05,2,'bakery',-1),(CB+.1,e('trap'),3,'hunted',0),(s('sold'),e('sold'),4,'blank',-3),(s('coll3'),e('coll3'),4,'dread',1),
(s('choice'),e('choice'),8,'tender',-2),(s('guilt'),e('guilt'),4,'cello',-1),(s('vrun'),e('vrun'),4,'rock',1),(s('refund'),e('refund'),4,'windup',0),
(s('spit'),e('spit'),4,'gold',3),(BK+.45,e('bonk'),4,'silence',-3),(s('hug'),e('hug'),6,'warm',-1),(s('sunset'),e('sunset'),8,'evening',1),(s('flip'),e('flip'),5,'omen',1),
(s('office3'),e('office3'),14,'cathedral',0),(s('end3'),e('end3')-.1,5,'outro',0)]
H=[('taiko',s('p1')+.05,1.1),('swell.7',s('title3')+.05,.5),('taiko',s('title3')+.05,1.4),('boom',s('title3')+.05,1.2),('taiko',s('deal')+.03,1.8),('boom',s('deal')+.03,1.2),('taiko',s('deal')+.55,1.1),('taiko',s('deal')+.95,1.1),('stab',s('deal')+1.3,.9),
('taiko',CB,2),('boom',CB,1.5),('braam',s('coll3')+.05,.9),('swell.5',s('spit')+.32,.7),('shine',s('spit')+.34,.9),('taiko',s('spit')+.32,1.5),('taiko',BK,1.3),('taiko',BK+.42,1.8),('boom',BK+.42,1.2),
('shine',le['n7']+.1,.8,3),('riser1.2',FL,.6),('taiko',FL,2),('boom',FL,1.6),('braam',FL+.05,1.1),('boom',s('office3')+.05,1.2),('taiko',s('end3')+.5,1.3),('taiko',s('end3')+.77,1.9),('boom',s('end3')+.77,1.4)]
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
amb(s('p1'),e('pies'),300,900,.008,.6); amb(s('walk'),e('walk'),250,1100,.022,5); amb(s('trap'),e('guilt'),60,300,.045,.5); amb(s('vrun'),e('vrun'),250,1100,.02,5); amb(s('sunset'),e('sunset'),200,900,.02,.8); amb(s('office3'),e('office3'),60,300,.05,.5)
def scr(d): x=T(d); return nz(d,2000,7000)*(.5+.5*np.sin(2*np.pi*9*x))**2*.10
P(whoosh(.35),s('p1'),.5); P(scr(.5),s('p1')+.95,.9); P(whoosh(.3),s('p3')-.1,.4)
for q in(-.05,.2,1.0,1.4): P(scr(.3),lt['p3']+q,.8)
P(whoosh(.3),s('pies')+.02,.6,.8); P(thud(.7),s('pies')+.25,.6,.7); P(coin(2600),s('pies')+.75,.1,.7)
for k in range(6): P(step(),s('walk')+.1+k*.4,.5,.35); P(step(.7),s('walk')+.2+k*.4,.25,.7)
P(whoosh(.5,800,7000),s('find')+.35,.35)
for q in(.15,.55,.95): P(thud(.8),s('deal')+q+.05,.5)
P(thud(1.3),s('deal')+1.32,1)
def clang(): x=T(1.6); return sum(np.sin(2*np.pi*f*x+f)*np.exp(-x*r)*g for f,r,g in((211,3,.5),(347,4,.45),(563,5,.4),(911,7,.3),(1490,9,.2),(2410,13,.14)))+nz(1.6,300,6000)*np.exp(-x*30)*.6
P(whoosh(.35,200,3000),CB-.3,.8,.4); P(clang(),CB,.9,.4); P(crash(),CB,.35,.4)
for k in range(4): P(step(2),s('coll3')+.05+k*.19,.9,.75)
P(whoosh(.9,400,6000),lt['n4']-.1,.3,.65)
for k in range(8): P(step(1.6),s('vrun')+k*.17,.6,.35+.3*(k%2))
for k in range(9): P(coin(1700+(k*331)%900),s('refund')+.15+k*.2,.07,.45+.1*(k%2))
P(whoosh(.5,400,8000),s('spit')+.3,.9); P(coin(2900),s('spit')+.33,.35)
P(whoosh(.3,400,8000),BK-.28,.8,.4); P(coin(1500),BK,.5,.65); P(clang(),BK,.35,.65)
for k in range(4): P(coin(2300),BK+.75+k*.13,.12/(k+1),.45)
P(crack(.35,.03),BK+.45,.6); P(thud(1.4),BK+.42,1); P(whoosh(.7,200,3000),BK+.7,.5,.25)
P(crack(.5,.01),FL-.5,.5); P(thud(1.4),FL,1.1); P(whoosh(.8,150,1500),s('office3')+.4,.3,.7)
P(scr(.25),s('end3')+.5,1); P(thud(1.3),s('end3')+.77,1)
fx+=hall(wet,1.3)
# музыка уступает голосу, но не проваливается
lp=lambda x,k:np.convolve(x,np.ones(k)/k,'same')
d=lp((lp(abs(voice),2400)>.012).astype(float),11000).clip(0,1); fx=fx*.21*(1-.3*d)[:,None]; mus=mus*.112
g=np.ones(N); LR={}  # для каждой реплики своё приглушение: голос минимум на 11 дБ выше музыки
for l in lines:
    if l['id'] not in REC: continue
    a_,b_=int(l['t']*SR),int((l['t']+l['d'])*SR); r=20*np.log10(np.sqrt((voice[a_:b_]**2).mean())*1.25/np.sqrt((mus[a_:b_]**2).mean())); k_=min(.5,10**((r-11)/20)); g[max(0,a_-int(.16*SR)):b_+int(.12*SR)]=k_
g=lp(np.pad(g,6000,mode='edge'),7000)[6000:-6000]; mus=mus*g[:,None]
mix=voice[:,None]*1.25+mus+fx
f=int(.7*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]
mix=np.tanh(mix*1.05); mix/=abs(mix).max()/.93
with wave.open('build/audio.wav','wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
if REC: rv=np.sqrt((voice[abs(voice)>.02]**2).mean()); print('голос/музыка дБ',round(20*np.log10(rv*1.25/np.sqrt((mus[d>.9]**2).mean())),1))
print('по репликам дБ',{l['id']:float(round(20*np.log10(np.sqrt((voice[(a_:=int(l['t']*SR)):(b_:=int((l['t']+l['d'])*SR))]**2).mean())*1.25/np.sqrt((mus[a_:b_]**2).mean())),1)) for l in lines if l['id'] in REC})
print('total',t); subprocess.run(['ffmpeg','-v','error','-y','-i','build/audio.wav','-af','volume=-0.8dB,alimiter=limit=0.89:attack=3:release=60:level=0','-ar','44100','build/a2.wav'],check=True); import os; os.replace('build/a2.wav','build/audio.wav')
print({k:[round(x,2) for x in v] for k,v in shots.items()})
