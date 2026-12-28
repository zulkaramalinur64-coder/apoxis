"""Серия 2: озвучка, звуки, музыка и тайминг -> build/audio.wav, build/timeline.json"""
import os,sys; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"../ep1"))
import subprocess, json, glob, numpy as np, wave
from concurrent.futures import ThreadPoolExecutor
SR=44100; FPS=30; rng=np.random.default_rng(7)
# голос RHVoice, высота, темп, доп. фильтр
V={'nil':('aleksandr',1.17,1.16,''),'grosh':('anna',1.42,1.0,''),'veya':('irina',1.06,1.12,''),
   'coll':('aleksandr',.80,1.05,',aecho=0.8:0.7:18:0.4'),'appr':('aleksandr',.86,.92,',aecho=0.8:0.6:90|160:0.3|0.18'),
   'strong':('aleksandr',.84,1.05,''),'ded':('aleksandr',.95,1.15,'')}
L={'r1':('nil','Меня зовут Нил. Моя цена — ноль.'),'r2':('nil','Одно моё касание сжигает любую сделку.'),
'r3':('nil','Но за это я забываю целый день.'),'r4':('nil','Говорят, вчера я кого-то спас.'),
'w1':('veya','Меня! Меня зовут Вея. Третий раз говорю!'),'m1':('nil','Очень приятно. В третий раз.'),
'w2':('veya','Держи. Здесь всё, что ты забыл.'),'m2':('nil','Тут написано: Грошу не верить.'),'h1':('grosh','Это клевета!'),
'm3':('nil','Какой красивый парень.'),'w3':('veya','Нил... Это ты.'),'h2':('grosh','Сто миллиардов!'),
'e1':('ded','Ничего личного, парень.'),'s1':('strong','Дальше хода нет.'),'s2':('strong','Я же хотел танцевать!'),
'm4':('nil','Здравствуйте. А вы кто?'),'w4':('veya','Вея. Меня зовут Вея.'),
'a1':('appr','Сколько ты хочешь за друга?'),'h3':('grosh','А... сколько дадите?')}
# Свои записи: положить voice/<id>.mp3|wav|m4a|ogg — тайминг и губы подстроятся. Без записи линия немая.
REC={f.split('/')[-1].rsplit('.',1)[0]:f for f in glob.glob('voice/*.*')}
STRETCH=1.18  # запас на живую речь, пока записи нет
SHOTS=[('r1',[.35,'r1',.3]),('r2',[.15,'r2',.45]),('r3',[.15,'r3',.45]),('r4',[.15,'r4',.12]),
('meet',[.08,'w1',.4,'m1',.7]),('title2',[2.0]),('book',[.35,'w2',.45]),('page',[.45,'m2',.35,'h1',.6]),
('street',[1.15,'m3',.6,'w3',.45]),('poster',[2.3]),('greed',[.25,'h2',.8]),('hunt',[.65,'e1',.45]),('chase',[1.35]),
('block',[.55,'s1',.75]),('touch',[3.0]),('ballet',[.45,'s2',2.1]),('lost',[1.6]),('again',[.7,'m4',1.3,'w4',1.7]),
('office2',[1.7,'a1',.7]),('doubt',[1.3,'h3',1.0]),('end2',[2.5])]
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
ROOM={'r1':(.9,.2),'r2':(.9,.2),'r3':(.9,.2),'r4':(.9,.2),'a1':(2.2,.38),'h3':(1.6,.25),'s1':(.5,.15)}
GAIN={'h1':.92,'h2':1.0,'h3':.92,'a1':1.1}
for l in lines:
  if l['id'] in REC: put(voice,verb(A[l['id']],*ROOM.get(l['id'],(.35,.12))),l['t'],GAIN.get(l['id'],1))
from music import score,hall,filt,taiko
T=lambda d:np.arange(int(d*SR))/SR
nz=lambda d,lo,hi:(lambda y:y/np.sqrt((y**2).mean()))(filt(rng.normal(size=int(d*SR)+1),lo,hi))[:int(d*SR)]
s=lambda n:shots[n][0]; e=lambda n:shots[n][1]
lt={l['id']:l['t'] for l in lines}; le={l['id']:l['t']+l['d'] for l in lines}
cues=[(0,e('r4'),16,'legend',0),(s('meet'),e('meet'),8,'morning',-2),(s('title2'),e('title2'),4,'title',0),(s('book'),e('page'),8,'spy',-1),
(s('street'),e('street'),12,'market',0),(s('poster'),e('poster'),4,'western',2),(s('greed'),e('greed'),4,'gold',1),(s('hunt'),e('hunt'),4,'hunted',1),
(s('chase'),e('chase'),4,'chase',2),(s('block'),e('block'),5,'power',1),(s('touch'),e('touch'),4,'triumph',4),(s('ballet'),e('ballet'),12,'waltz',2),
(s('lost'),e('lost'),4,'forget',-2),(s('again'),e('again'),8,'alone',-1),(s('office2'),e('office2'),16,'cathedral',0),(s('doubt'),e('doubt'),7,'temptation',-3),(s('end2'),e('end2')-.1,5,'outro',0)]
TB=s('touch')+1.45
H=[('taiko',s('r1')+.05,1.3),('boom',s('r1')+.05,1),('taiko',s('r2'),1.3),('taiko',s('r2')+1.45,1.6),('boom',s('r2')+1.45,1),('taiko',s('r3'),1.2),('taiko',s('r4'),1.4),('swell.9',e('r4'),.6),
('swell.8',s('title2')+.05,.5),('taiko',s('title2')+.05,1.4),('boom',s('title2')+.05,1.2),('taiko',s('poster')+.05,1.8),('boom',s('poster')+.05,1.3),
('braam',s('hunt')+.1,1.1,2),('taiko',s('block')+.05,1.8),('boom',s('block')+.05,1.1),('swell1.3',TB,1),('taiko',TB,1.9),('boom',TB,1.5),('shine',s('ballet')+.1,.8,5),
('boom',s('office2')+.05,1.2),('braam',lt['a1']-.3,.7,-2),('swell1.0',s('end2')+.02,.5),('taiko',s('end2')+.02,1.5),('boom',s('end2')+.02,1.2)]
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
amb(s('r1'),e('r1'),250,1100,.02,5); amb(s('meet'),e('meet'),300,900,.008,.6); amb(s('street'),e('street'),250,1100,.024,5); amb(s('hunt'),e('hunt'),80,400,.03); amb(s('chase'),e('block'),250,1100,.015,5); amb(s('ballet'),e('ballet'),250,1500,.02,5); amb(s('again'),e('again'),200,800,.02,.8); amb(s('office2'),e('doubt'),60,300,.05,.5)
for q in('r2','r3','r4'): P(whoosh(.4,400,5000),s(q)-.2,.5)
P(thud(),lt['r1']+1.6,.3); P(whoosh(.9,200,6000),s('r2')+.55,.6); P(crack(1.3,.005),s('r2')+1.45,.5); P(crack(1.6,.003),s('r3')+.4,.4)
for k in range(6): P(step(1.6),s('r4')+.05+k*.3,.4,.4+.2*(k%2))
P(whoosh(.35),lt['w1']-.1,.5,.7); P(thud(.6),lt['w1'],.4)
P(whoosh(.3),s('book')+.15,.4,.6); P(coin(2600),s('book')+.6,.1)
def scr(d): x=T(d); return nz(d,2000,7000)*(.5+.5*np.sin(2*np.pi*9*x))**2*.10
P(scr(.35),s('page')+.15,.9); P(scr(.7),s('page')+.45,.9); P(scr(.4),s('page')+1.1,1); P(whoosh(.25,200,2000),lt['h1']-.3,.6); P(thud(.7),lt['h1']-.05,.5)
for k in range(4): P(step(),s('street')+.08+k*.25,.4,.3); P(step(),s('street')+.2+k*.25,.35,.75)
P(whoosh(.3,300,6000),s('poster')-.15,.8); P(thud(1.2),s('poster')+.05,1)
for k in range(16): P(coin(1500+(k*377)%1700),s('greed')+.05+k*.13,.07,.15+(k*.37)%.7)
for k in range(3): P(coin(3000),s('hunt')+.3+k*.12,.06,.2+k*.3); P(step(1.3),s('hunt')+.15+k*.12,.6,.2+k*.3)
for k in range(7): P(step(1.6),s('chase')+k*.2,.6,.6); P(step(1.4),s('chase')+.1+k*.2,.5,.2)
P(thud(1.4),s('block')+.03,1.2); P(whoosh(1.0,200,6000),s('touch')+.35,.7); P(crack(1.6,.006),TB,.55); P(thud(1.3),TB,1.2)
for k in range(5): P(whoosh(.45,500,3500),lt['s2']+1.5+k*.48,.3,.3+.1*(k%5))
P(crack(1.3,.003),s('lost')+.1,.45); P(whoosh(1.2,300,4000),s('lost')+.2,.35)
P(whoosh(.8,150,1500),s('office2')+.4,.3,.7)
for k in range(5): P(step(1.4),s('office2')+.55+k*.12,.35,.2)
P(coin(2100),le['h3']+.03,.2,.6)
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
