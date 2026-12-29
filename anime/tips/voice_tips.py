"""Энергичный голос Нила (Piper «dmitri»/«denis», оба CC0): 14 дублей на фразу, берём самый живой. Кладёт voice/<id>.wav.
Нужен sherpa-onnx<1.13: python3 voice_tips.py <папка модели> <высота> <темп> <куда>"""
import sys,os,glob,subprocess,numpy as np,sherpa_onnx,pyworld as pw
from concurrent.futures import ProcessPoolExecutor
d,P,Q,OUT=sys.argv[1].rstrip('/')+'/',float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
T={'h1':'Твои видео набирают всего пятьсот, тысячу просмотров?!','h2':'А хотелось бы больше?!','h3':'Тогда запоминай! Три шага, как попасть в рекомендации!',
's1a':'Шаг первый! Не здоровайся!','s1b':'Начни с самого интересного! У тебя всего две секунды!','s2a':'Шаг второй!','s2b':'Вырежи всё, где скучно!','s2c':'Чем больше людей досмотрит, тем лучше!',
's3a':'Шаг третий! Снимай об одном!','s3b':'Пусть люди знают, зачем на тебя подписались!','e1a':'Я проверяю это на своём аниме!','e1b':'Моя цена пока... ноль!','e2a':'Посмотрим, сколько будет через месяц!','e2b':'Серии в профиле!'}
def f0s(x,r):
    f,t=pw.harvest(x,r,f0_floor=65,f0_ceil=420,frame_period=5);return f,t
def job(a):
    k,s=a;best=None;todo=[]
    for ns in(.75,.9):
        m=sherpa_onnx.OfflineTtsVitsModelConfig(model=glob.glob(d+'*.onnx')[0],tokens=d+'tokens.txt',data_dir=d+'espeak-ng-data',noise_scale=ns,noise_scale_w=.85)
        tts=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=m,num_threads=1)))
        for _ in range(7):
            g=tts.generate(s,sid=0,speed=Q/P);x=np.array(g.samples,dtype=np.float64);r=g.sample_rate;f,t=f0s(x,r);v=f[f>0];st=12*np.log2(v/np.median(v));jump=(abs(np.diff(st))>7).mean()
            rg=np.percentile(st,92)-np.percentile(st,8);todo.append((rg-60*jump,rg,x,r,f,t))
    todo.sort(key=lambda z:-z[0]);_,rg,x,r,f,t=todo[0]
    e=min(1.35,max(1,13/rg))  # недобор размаха мелодии добираем
    if e>1.03:
        sp=pw.cheaptrick(x,f,t,r);ap=pw.d4c(x,f,t,r);m=np.median(f[f>0]);g=np.where(f>0,m*(np.maximum(f,1)/m)**e,0);x=pw.synthesize(g,sp,ap,r,5)
    af=f'asetrate={int(r*P)},aresample=44100,silenceremove=start_periods=1:start_threshold=-42dB,highpass=f=95,equalizer=f=260:t=q:w=1:g=-3,equalizer=f=2800:t=q:w=1:g=4.5,treble=g=4:f=6500,deesser=i=0.35,acompressor=threshold=0.06:ratio=4.5:attack=4:release=70:makeup=3,alimiter=limit=0.9'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(r),'-ac','1','-i','-','-af',af,'-ar','44100',f'{OUT}/{k}.wav'],input=x.astype('<f4').tobytes(),check=True)
    return f'{k}: {len(x)/r/P:.2f}s размах {rg:.0f}→{rg*e:.0f} пт, высота {np.median(f[f>0])*P:.0f}'
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    with ProcessPoolExecutor(4) as ex: print('\n'.join(ex.map(job,T.items())))
