"""Ролик «3 шага»: озвучка, звуки, музыка и тайминг -> build/audio.wav, build/timeline.json"""
import os,sys; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"../ep1"))
import subprocess, json, glob, numpy as np, wave
from concurrent.futures import ThreadPoolExecutor
SR=44100; FPS=30; rng=np.random.default_rng(7)
# голос RHVoice, высота, темп, доп. фильтр
V={'nil':('aleksandr',1.17,1.16,''),'grosh':('anna',1.42,1.0,''),'veya':('irina',1.06,1.12,''),
   'coll':('aleksandr',.80,1.05,',aecho=0.8:0.7:18:0.4'),'appr':('aleksandr',.86,.92,',aecho=0.8:0.6:90|160:0.3|0.18'),
   'strong':('aleksandr',.84,1.05,''),'ded':('aleksandr',.95,1.15,'')}
L={k:('nil',v) for k,v in {'h1':'Твои видео набирают всего 500–1000 просмотров?','h2':'А хотелось бы больше?','h3':'Тогда запоминай 3 шага, как попасть в рекомендации!',
's1a':'Шаг первый. Не здоровайся!','s1b':'Начни с самого интересного. У тебя всего 2 секунды.','s2a':'Шаг второй.','s2b':'Вырежи всё, где скучно.','s2c':'Чем больше людей досмотрит, тем лучше.',
's3a':'Шаг третий. Снимай об одном.','s3b':'Пусть люди знают, зачем на тебя подписались.','e1a':'Я проверяю это на своём аниме.','e1b':'Моя цена пока — ноль.','e2a':'Посмотрим, сколько будет через месяц.','e2b':'Серии в профиле!'}.items()}
# Свои записи: положить voice/<id>.mp3|wav|m4a|ogg — тайминг и губы подстроятся. Без записи линия немая.
REC={f.split('/')[-1].rsplit('.',1)[0]:f for f in glob.glob('voice/*.*')}
STRETCH=1.18  # запас на живую речь, пока записи нет
FULL='s3b' in REC
SHOTS=[('hook',[.02,'h1',.08]),('dream',[.02,'h2',.15]),('steps',[.02,'h3',.12]),('st1',[.08,'s1a',.12,'s1b',.15]),
('st2',[.08,'s2a',.1,'s2b',.25]),('st2b',[.02,'s2c',.25]),('st3',[.08,'s3a',.15,'s3b',.2]),('e1',[.1,'e1a',.15,'e1b',.3]),('fin',[.02,'e2a',.12,'e2b',.7])]
if not FULL:  # запись короче текста: шаг 3 и финал идут надписями под музыку
    SHOTS=SHOTS[:5]+[('st2b',[1.7]),('st3',[3.3]),('fin',[4.0])]; L={k:L[k] for k in L if k in REC}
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
ROOM={}
GAIN={}
for l in lines:
  if l['id'] in REC: put(voice,verb(A[l['id']],*ROOM.get(l['id'],(.35,.12))),l['t'],GAIN.get(l['id'],1))
from music import score,hall,filt,taiko
T=lambda d:np.arange(int(d*SR))/SR
nz=lambda d,lo,hi:(lambda y:y/np.sqrt((y**2).mean()))(filt(rng.normal(size=int(d*SR)+1),lo,hi))[:int(d*SR)]
s=lambda n:shots[n][0]; e=lambda n:shots[n][1]
lt={l['id']:l['t'] for l in lines}; le={l['id']:l['t']+l['d'] for l in lines}
X3=lt['h3']+(le['h3']-lt['h3'])*.30; B1=lt['s1b']-.1; B3=lt['s3b']-.25 if FULL else s('st3')+1.45; EF=lt['e2b']-.1 if FULL else s('fin')+1.5
cues=[(0,s('dream'),8,'chase',0),(s('dream'),e('dream'),4,'gold',1),(s('steps'),e('steps'),4,'title',0),(s('st1'),e('st1'),12,'rock',0),(s('st2'),e('st2b'),16,'bakery',0),
(s('st3'),e('st3'),12,'stroll',0),*([(s('e1'),e('e1'),8,'evening',0)] if FULL else []),(s('fin'),e('fin')-.05,8,'chase',1)]
H=[('taiko',.03,1.4),('taiko',1.15,1.7),('boom',1.15,1.1),('shine',s('dream')+.1,.8),('taiko',X3,2),('boom',X3,1.4),('taiko',s('st1')+.03,1.5),('taiko',s('st2')+.03,1.5),('taiko',s('st3')+.03,1.5),('taiko',B3,1.8),('boom',B3,1.1),*([('taiko',lt['e1b']-.1,1.2)] if FULL else []),('taiko',EF,1.9),('boom',EF,1.3)]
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
def scr(d): x=T(d); return nz(d,2000,7000)*(.5+.5*np.sin(2*np.pi*9*x))**2*.10
for k in range(14): P(coin(1600+k*90),.1+k*.075,.07,.3+k*.03)
P(thud(1.2),1.15,.9); P(whoosh(.5,300,6000),s('dream')-.1,.6)
for k in range(9): P(coin(1800+k*160),s('dream')+.15+k*.09,.07,.3+k*.05)
P(whoosh(.3,400,8000),X3-.25,.8); P(thud(1.3),X3,1)
for q in('st1','st2','st3'): P(whoosh(.3,400,7000),s(q)-.12,.7)
P(scr(.2),lt['s1a']+.55,1.2); P(scr(.2),lt['s1a']+.78,1.2); P(whoosh(.8,200,6000),B1,.8); P(crack(.8,.008),B1,.5)
for q in(.95,1.37):
    for j in(0,.12): P(nz(.05,2500,9000)*np.exp(-T(.05)*50)*1.2,s('st2')+q+j,.7)
    P(whoosh(.35,200,2500),s('st2')+q+.2,.4)
P(coin(2700),e('st2b')-.3,.2); P(whoosh(.45,300,7000),B3-.4,.8); P(thud(1.2),B3,1)
n_=(EF-s('fin'))/5
for k in range(5): P(whoosh(.22,400,8000),s('fin')+k*n_-.08,.6); P(thud(.9),s('fin')+k*n_,.6)
P(coin(2400),EF+.05,.2)
fx+=hall(wet,1.1)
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
