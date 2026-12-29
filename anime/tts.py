import subprocess,json,os,sys
import numpy as np
from scipy.io import wavfile
from concurrent.futures import ThreadPoolExecutor
S=json.loads(subprocess.check_output(['node','-p','JSON.stringify(require("./script.js"))']))
# voice, tempo, pitch, extra filter
V={'ren':('aleksandr-hq',1.0,1.10,''),'lia':('victoria',1.0,1.22,''),'mother':('elena',.85,.97,'aecho=.8:.6:60:.25'),
'spirit':('evgeniy-rus',.8,.66,'aecho=.8:.7:90|170|260:.45|.3|.2,bass=g=6'),'exam':('pavel',1.0,.98,''),'man':('mikhail',1.08,1.0,''),
'coll':('vitaliy',.92,.86,'aecho=.8:.5:35:.3'),'gord':('yuriy',.9,.82,'bass=g=4'),'tik':('anna',1.15,1.6,''),'serv':('artemiy',.95,.93,'aecho=.8:.6:120:.3')}
os.makedirs('vo',exist_ok=True)
def go(a):
    k,who,txt=a; v,tempo,p,x=V[who]
    subprocess.run(['RHVoice-test','-p',v,'-o',f'vo/{k}.raw.wav'],input=txt.encode(),check=True)
    sr=wavfile.read(f'vo/{k}.raw.wav')[0]
    f=f'silenceremove=start_periods=1:start_threshold=-45dB,asetrate={int(sr*p)},aresample=44100,atempo={max(.5,tempo/p):.4f},areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
    if x:f+=','+x
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'vo/{k}.raw.wav','-af',f+',loudnorm=I=-16:TP=-2','-ar','44100','-ac','1','-c:a','pcm_s16le',f'vo/{k}.wav'],check=True)
    sr,d=wavfile.read(f'vo/{k}.wav');d=d/32768
    n=sr//24;e=[float(np.sqrt((d[i:i+n]**2).mean())) for i in range(0,len(d),n)];m=np.percentile(e,95)
    return k,{'dur':len(d)/sr,'env':[round(min(1,q/m),2) for q in e]}
J=[(f'{s[0]}_{i}',l[0],l[1]) for s in S for i,l in enumerate(s[4])]
with ThreadPoolExecutor(4) as ex:R=dict(ex.map(go,J))
json.dump(R,open('vo.json','w'))
for k,r in R.items():print(k,round(r['dur'],2),end=' | ')
print('\nTOTAL',sum(s[2]+s[3]+sum(l[2]+R[f'{s[0]}_{i}']['dur'] for i,l in enumerate(s[4])) for s in S))
