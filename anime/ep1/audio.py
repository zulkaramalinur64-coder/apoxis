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
('ask',[.9,'n7',.7]),('hit',[2.9]),('eye',[1.5]),('grab',[2.3]),('burn',[3.0]),('mem',[2.4]),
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
N=int((t+.1)*SR); voice=np.zeros(N); mus=np.zeros(N); fx=np.zeros(N)
def put(b,a,at,g=1):
    i=int(at*SR); a=a[:max(0,N-i)]; b[i:i+len(a)]+=a*g
def verb(a,d,wet,pre=.012,lpk=6):  # эхо помещения
    n=int(d*SR); x=np.arange(n)/SR; ir=np.convolve(np.random.default_rng(3).normal(size=n),np.ones(lpk)/lpk,'same')*np.exp(-x*6.9/d); ir/=np.sqrt((ir**2).sum()); ir=np.concatenate([np.zeros(int(pre*SR)),ir]); m=len(a)+len(ir); z=1<<int(np.ceil(np.log2(m)))
    y=np.fft.irfft(np.fft.rfft(a,z)*np.fft.rfft(ir,z),z)[:m]*wet; y[:len(a)]+=a; return y
ROOM={'n1':(.18,.07),'n2':(.18,.07),'n3':(.18,.07),'n4':(.18,.07),'n5':(.18,.07),'c1':(.9,.28),'a1':(2.2,.38),'a2':(2.2,.38),'v2':(.6,.12),'n8':(.6,.10),'n9':(1.0,.18)}
GAIN={'g1':.92,'g2':.92,'g3':1.0,'a1':1.1,'a2':1.1,'c1':1.1,'d1':.95}
for l in lines:
  if l['id'] in REC: put(voice,verb(A[l['id']],*ROOM.get(l['id'],(.35,.12))),l['t'],GAIN.get(l['id'],1))
T=lambda d:np.arange(int(d*SR))/SR
def env(d,a=.005,r=4): x=T(d); return np.minimum(1,x/a)*np.exp(-x*r)
def lp(x,k):  # сглаживание
    return np.convolve(x,np.ones(k)/k,'same')
def pluck(f,d=1.0,g=1):
    x=T(d); return g*sum(np.sin(2*np.pi*f*h*x)*np.exp(-x*(3+2.5*h))/h**1.3 for h in range(1,7))*np.minimum(1,x/.004)
def pad(f,d):
    x=T(d); w=np.minimum(1,np.minimum(x/.5,(d-x)/.5).clip(0)); return w*sum(np.sin(2*np.pi*f*q*x+rng.random()*6)*.3 for q in(1,1.004,.997,2.002))
def bell(f,d=1.4): x=T(d); return sum(np.sin(2*np.pi*f*q*x)*np.exp(-x*r)*g for q,r,g in((1,3,.6),(2.76,5,.3),(5.4,8,.15)))
def whoosh(d=.45): n=lp(rng.normal(size=int(d*SR)),14); return n*np.sin(np.pi*T(d)/d)**2*1.6
def thud(d=.6): x=T(d); return np.sin(2*np.pi*(45*x+30*(1-np.exp(-x*18))/9))*np.exp(-x*8)*1.1+lp(rng.normal(size=len(x)),9)*np.exp(-x*22)
def crack(d=.8): x=T(d); return rng.normal(size=len(x))*(rng.random(len(x))>.985)*np.exp(-x*3)
hz=lambda m:440*2**((m-69)/12)
def groove(a,b,chords,bpm,pat,g=1,bass=True):
    s=60/bpm/2; i=0; tt=a
    while tt<b-.05:
        c=chords[(i//8)%len(chords)]
        n=pat[i%8]
        if n is not None: put(mus,pluck(hz(c[n%3]+12*(n//3)),.9),tt,.16*g)
        if bass and i%4==0: put(mus,pluck(hz(c[0]-24),.8),tt,.34*g)
        if i%4==2: x=T(.06); put(mus,rng.normal(size=len(x))*np.exp(-x*70),tt,.06*g)
        i+=1; tt+=s
s=lambda n:shots[n][0]; e=lambda n:shots[n][1]
maj=[(60,64,67),(57,60,64),(65,69,72),(55,59,62)]; mn=[(57,60,64),(53,57,60),(50,53,57),(52,56,59)]
groove(0,s('veya'),maj,112,[0,2,1,2,3,2,1,2])
groove(s('veya'),s('ask'),mn,150,[0,3,2,3,0,4,2,3],1.1)
for q in(45,52,57): put(mus,pad(hz(q),e('grab')-s('ask')),s('ask'),.10)
groove(s('ask'),s('hit'),mn,76,[0,None,None,2,None,None,1,None],.7,False)
for k in range(4): put(fx,thud(.35),s('grab')+.1+k*.42,.45)
for q in(60,67,72,76): put(mus,pad(hz(q),e('laugh')-s('burn')),s('burn'),.10)
groove(s('laugh'),e('real'),maj,112,[0,2,1,2,3,2,4,2])
groove(s('roof'),e('roof'),maj,126,[0,2,3,2,4,2,3,2],1.1)
for q in(57,64,72): put(mus,pad(hz(q),e('fade')-s('who')),s('who'),.10)
for i,q in enumerate((76,72,69,64)): put(mus,pluck(hz(q),2),s('fade')+.2+i*.42,.22)
for q in(33,40,45): put(mus,pad(hz(q),s('end')-s('office')),s('office'),.16)
put(mus,bell(hz(57),3),s('end'),.4); put(mus,bell(hz(64),3),s('end')+.25,.3); put(mus,bell(hz(72),3),s('end')+.5,.3)
lt={l['id']:l['t'] for l in lines}; le={l['id']:l['t']+l['d'] for l in lines}
for at in(e('box')-1.7,s('strong')+.5,le['g2']-.1,le['v0']+.2): put(fx,bell(1300,.9),at,.3)
put(fx,thud(),s('title')+.12,.7); put(fx,bell(880),s('title')+.15,.35)
for n in('crowd','strong','old','grosh','coll','roof'): put(fx,whoosh(),s(n)-.2,.3)
put(fx,whoosh(.9),s('veya')+.2,.5); put(fx,thud(),s('veya')+1.1,.8)
put(fx,thud(.4),s('faint')+2.0,.6); put(fx,bell(2000,.6),s('faint')+2.05,.25)
for k in range(2): put(fx,thud(),s('coll')+.15+k*.35,.7)
put(fx,whoosh(.3),s('hit')+.25,.8); put(fx,thud(),s('hit')+.5,1.1); put(fx,thud(),s('hit')+1.0,.9); put(fx,crack(.5),s('hit')+1.0,.5)
put(fx,bell(1300,.9),s('hit')+1.6,.3)
put(fx,whoosh(1.0),e('grab')-.8,.7)
for i,q in enumerate((72,76,79,84,88)): put(fx,bell(hz(q),2.4),s('burn')+i*.05,.28)
put(fx,crack(2),s('burn')+.2,.5); put(fx,crack(1.6),s('mem')+.7,.5); put(fx,bell(520,2),s('mem')+.5,.25); put(fx,whoosh(1.2),s('mem')+1.0,.35)
for k in(0,.28,.8,1.08): put(fx,thud(.35),s('eye')+k+.1,.6)
for k in range(9): put(fx,bell(1500+k*130,.5),s('grab')+1.2+k*.05,.10); put(fx,thud(),s('burn')+1.35,1.1)
put(fx,whoosh(1.1),s('laugh')+.1,.4); put(fx,bell(1760),s('laugh')+1.15,.3)
put(fx,thud(1),s('office'),.8); put(fx,bell(300,2),s('office')+1.2,.3)
# музыка тише под голосом, пауза перед касанием
d=lp((lp(abs(voice),2400)>.012).astype(float),9000); mus*=1-.5*d; fx*=1-.35*d
mix=voice*1.25+mus*.62+fx*.5
f=int(.6*SR); mix[-f:]*=np.linspace(1,0,f)
mix=np.tanh(mix*1.05); mix/=abs(mix).max()/.93
with wave.open('build/audio.wav','wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
rv=np.sqrt((voice[abs(voice)>.02]**2).mean()); print('голос/музыка дБ',round(20*np.log10(rv*1.25/np.sqrt(((mus*.62)[d>.9]**2).mean())),1))
print('total',t); subprocess.run(['ffmpeg','-v','error','-y','-i','build/audio.wav','-af','volume=4.5dB,alimiter=limit=0.89:attack=3:release=60:level=0','-ar','44100','build/a2.wav'],check=True); import os; os.replace('build/a2.wav','build/audio.wav')
print({k:[round(x,2) for x in v] for k,v in shots.items()})
