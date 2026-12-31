"""Серия 4: озвучка, звуки, музыка и тайминг -> build/audio.wav, build/timeline.json"""
import os,sys; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"../ep1"))
import subprocess, json, glob, numpy as np, wave
from concurrent.futures import ThreadPoolExecutor
SR=44100; FPS=30; rng=np.random.default_rng(7)
# голос RHVoice, высота, темп, доп. фильтр
V={'nil':('aleksandr',1.17,1.16,''),'grosh':('anna',1.42,1.0,''),'veya':('irina',1.06,1.12,''),
   'coll':('aleksandr',.80,1.05,',aecho=0.8:0.7:18:0.4'),'appr':('aleksandr',.86,.92,',aecho=0.8:0.6:90|160:0.3|0.18'),
   'strong':('aleksandr',.84,1.05,''),'ded':('aleksandr',.95,1.15,''),'sell':('aleksandr',1.03,1.12,'')}
L={'d1':('ded','Мальчик за одну монету! Беру!'),'n1':('nil','Вчера я стоил ноль. А сегодня — один. Теперь меня можно купить.'),
'v1':('veya','Нил, сюда! Прячемся!'),'s1':('sell','Добро пожаловать! Смех! Храбрость! Первая любовь! Всё свежее!'),'g1':('grosh','А жадность есть?'),'s2':('sell','Вам своей хватит.'),
'n3':('nil','Не горит... Моя сила пропала?'),'v2':('veya','Нил... Тут твоё имя.'),'n4':('nil','Моя грусть? Так вот почему я никогда не плачу.'),
's3':('sell','Её продала твоя мама.'),'n5':('nil','Мама?..'),'s4':('sell','Банка стоит сто. А ты — всего один. Покупаю!'),'g2':('grosh','Стойте! Я первый!'),
'n6':('nil','Грош... Ты опять меня продал?'),'g3':('grosh','Нет. Теперь я тебя купил.'),'g4':('grosh','Ты мой. И я говорю: ты свободен!'),'v3':('veya','Ноль! Снова ноль!'),
'n7':('nil','Вея, запиши. Грош — друг. Без «наверное».'),'n8':('nil','Что это? Мокрое...'),'v4':('veya','Это слеза. Тебе грустно.'),
'n9':('nil','Я помню её голос. Мама плакала, когда отдавала банку.'),'n10':('nil','Значит, она меня любит. И я её найду!')}
# Свои записи: положить voice/<id>.mp3|wav|m4a|ogg — тайминг и губы подстроятся. Без записи линия немая.
REC={f.split('/')[-1].rsplit('.',1)[0]:f for f in glob.glob('voice/*.*')}
STRETCH=1.18  # запас на живую речь, пока записи нет
SHOTS=[('mob',[.3,'d1',.3]),('count',[.15,'n1',.35]),('run4',[.15,'v1',.35]),('title4',[1.8]),('shop',[1.3,'s1',.35]),('greed4',[.2,'g1',.3,'s2',.45]),
('touch',[1.0,'n3',.4]),('name',[.35,'v2',.7]),('sad',[.35,'n4',.45]),('bill',[.6,'s3',.35,'n5',.9]),('price4',[.15,'s4',.3]),('dash',[.12,'g2',.55]),('sold4',[.75,'n6',.45]),('bought',[.4,'g3',.7]),
('free',[.2,'g4',.75,'v3',.5]),('write4',[.3,'n7',.9]),('burn4',[2.75]),('tear4',[1.25,'n8',.35,'v4',.6]),('mum',[.4,'n9',.6]),('find4',[.4,'n10',1.0]),('end4',[2.8])]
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
ROOM={k:(.7,.16) for k in('s1','g1','s2','n3','v2','s4','g2','n6','g3','g4','v3','n8','v4')}; ROOM.update(n4=(1.1,.22),s3=(1.1,.24),n5=(1.6,.34),n9=(1.8,.32))
GAIN={'g1':.95}
for l in lines:
  if l['id'] in REC: put(voice,verb(A[l['id']],*ROOM.get(l['id'],(.35,.12))),l['t'],GAIN.get(l['id'],1))
from music import score,hall,filt,taiko
T=lambda d:np.arange(int(d*SR))/SR
nz=lambda d,lo,hi:(lambda y:y/np.sqrt((y**2).mean()))(filt(rng.normal(size=int(d*SR)+1),lo,hi))[:int(d*SR)]
s=lambda n:shots[n][0]; e=lambda n:shots[n][1]
lt={l['id']:l['t'] for l in lines}; le={l['id']:l['t']+l['d'] for l in lines}
FX=lt['n1']+(le['n1']-lt['n1'])*.42; DX=lt['g2']+(le['g2']-lt['g2'])*.8; FR=le['g4']+.3; BN=s('burn4')+.85; ST=BN+.62
cues=[(0,e('mob'),4,'hunted',0),(s('count'),e('count'),8,'spy',0),(s('run4'),e('run4'),4,'rock',1),(s('title4'),e('title4'),4,'title',0),(s('shop'),e('greed4'),18,'musicshop',0),(s('touch'),e('touch'),4,'blank',-3),
(s('name'),e('sad'),12,'glassy',0),(s('bill'),e('bill'),5,'omen',-1),(s('price4'),e('price4'),6,'temptation',2),(s('dash'),e('dash'),3,'chase',1),(s('sold4'),e('sold4'),4,'cello',-1),(s('bought'),FR-.35,10,'tender',-1),
(FR,e('free'),4,'gold',2),(s('write4'),e('write4'),6,'warm',-1),(s('burn4'),e('burn4')-.2,4,'power',2),(s('tear4'),e('mum'),16,'firsttear',0),(s('find4'),e('find4'),6,'triumph',0),(s('end4'),e('end4')-.1,5,'outro',0)]
H=[('taiko',.06,1.5),('swell.4',FX,.5),('taiko',FX,1.5),('boom',FX,1.0),('swell.7',s('title4')+.05,.5),('taiko',s('title4')+.05,1.4),('boom',s('title4')+.05,1.2),('shine',s('shop')+.1,.8),
('shine',s('name')+.1,.5,-5),('taiko',lt['s3']+.55*(le['s3']-lt['s3']),1.6),('boom',lt['s3']+.55*(le['s3']-lt['s3']),1.2),('stab',lt['s4']+.78*(le['s4']-lt['s4']),.6),('taiko',DX,1.8),('boom',DX,1.2),('taiko',s('sold4')+.2,1.8),('braam',s('sold4')+.2,.7),
('riser.6',FR,.5),('taiko',FR,1.8),('boom',FR,1.2),('shine',FR+.05,.9),('riser.8',BN,.6),('taiko',BN,1.6),('taiko',ST,1.9),('boom',ST,1.4),('shine',s('tear4')+.95,.7,-2),('taiko',s('find4')+.05,1.0),('shine',lt['n10']+.55*(le['n10']-lt['n10']),.7),('taiko',s('end4')+.55,1.2)]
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
amb(0,e('mob'),250,1100,.03,5); amb(s('run4'),e('run4'),250,1100,.025,5); amb(s('shop'),e('greed4'),400,1200,.010,.6); amb(s('sad'),e('bill'),60,300,.03,.5); amb(s('mum'),e('mum'),1500,7000,.02,.4); amb(s('find4'),e('find4'),200,900,.02,.8)
def scr(d): x=T(d); return nz(d,2000,7000)*(.5+.5*np.sin(2*np.pi*9*x))**2*.10
def glass(f=2600,g=1): x=T(.9); return sum(np.sin(2*np.pi*f*q*x)*np.exp(-x*r)*h for q,r,h in((1,6,.4),(2.32,9,.25),(3.9,14,.12)))*g
P(whoosh(.35),.02,.8,.3); P(coin(2300),.35,.25,.3); P(coin(2700),.8,.12,.7)
P(whoosh(.25,400,6000),FX-.1,.6); P(thud(1.2),FX,.9)
for k in range(7): P(coin(1700+(k*331)%900),lt['n1']+(le['n1']-lt['n1'])*.68+k*.13,.07,.2+.1*k)
for k in range(int((e('run4')-s('run4'))/.165)): P(step(1.6),s('run4')+k*.165,.55,.35+.3*(k%2))
P(glass(2100),s('shop')+.02,.22,.6); P(glass(2800),s('shop')+.2,.14,.6)
for a_,f_ in((.3,2000),(.52,2350),(.68,2700)): P(glass(f_),lt['s1']+a_*(le['s1']-lt['s1']),.16,.6)
P(whoosh(.5,2500,9000),s('touch')+.75,.35,.65); P(glass(1500),s('touch')+.72,.12,.65)
P(glass(1900),s('name')+.05,.14); P(scr(.3),s('bill')+.12,.7); P(scr(.25),s('bill')+.45,.7); P(thud(1.2),lt['s3']+.55*(le['s3']-lt['s3']),.9)
P(thud(.6),lt['s4']+.12*(le['s4']-lt['s4']),.6,.3); P(thud(.7),lt['s4']+.48*(le['s4']-lt['s4']),.6,.7); P(coin(2400),lt['s4']+.78*(le['s4']-lt['s4']),.3,.7)
P(whoosh(.7,300,6000),s('dash')+.02,.9,.3); P(coin(2900),DX,.4); P(coin(1500),DX+.05,.3); P(crash(),DX,.25,.6); P(thud(1.5),s('sold4')+.2,1.1)
P(whoosh(.3,400,8000),FR-.15,.6); P(glass(2300),FR,.2)
P(scr(.35),lt['n7']+.02,.8); P(scr(.3),lt['n7']+.28*(le['n7']-lt['n7']),.8); P(scr(.4),lt['n7']+.72*(le['n7']-lt['n7']),1.2)
P(whoosh(.8,200,5000),BN-.5,.9); P(crack(1.0,.02),BN,.6); P(thud(1.5),ST,1.1)
P(glass(2500),s('tear4')+.02,.18,.7); P(whoosh(.8,900,7000),s('tear4')+.1,.45,.6); P(glass(3200),s('tear4')+1.75,.10)
P(whoosh(.4,300,3000),s('mum'),.6); P(whoosh(.5,300,5000),lt['n10']+.45*(le['n10']-lt['n10']),.5); P(glass(1700),s('end4')+.12,.2); P(scr(.4),s('end4')+.6,.8)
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
