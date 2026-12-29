"""Временный голос Нила (Piper «denis», CC0). Кладёт voice/<id>.wav. Свои записи с теми же именами заменяют его.
Нужны sherpa-onnx<1.13 и папка модели vits-piper-ru_RU-denis-medium: python3 voice_tips.py <папка модели>"""
import sys,glob,subprocess,numpy as np,sherpa_onnx
d=sys.argv[1].rstrip('/')+'/'
T={'h1':('Твои видео набирают всего пятьсот, тысячу просмотров?',1.12),'h2':('А хотелось бы больше?',1.05),'h3':('Тогда запоминай три шага, как попасть в рекомендации!',1.1),
's1a':('Шаг первый. Не здоровайся!',1.05),'s1b':('Начни с самого интересного. У тебя всего две секунды.',1.12),
's2a':('Шаг второй.',1.05),'s2b':('Вырежи всё, где скучно.',1.05),'s2c':('Чем больше людей досмотрит, тем лучше.',1.12),
's3a':('Шаг третий. Снимай об одном.',1.05),'s3b':('Пусть люди знают, зачем на тебя подписались.',1.12),
'e1a':('Я проверяю это на своём аниме.',1.08),'e1b':('Моя цена пока ноль.',1.0),'e2a':('Посмотрим, сколько будет через месяц.',1.08),'e2b':('Серии в профиле!',1.0)}
m=sherpa_onnx.OfflineTtsVitsModelConfig(model=glob.glob(d+'*.onnx')[0],tokens=d+'tokens.txt',data_dir=d+'espeak-ng-data',noise_scale=.72,noise_scale_w=.9)
tts=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=m,num_threads=4)))
for k,(s,q) in T.items():
    a=tts.generate(s,sid=0,speed=q);x=np.array(a.samples,dtype='<f4');r=a.sample_rate
    af='highpass=f=85,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.1:g=4,treble=g=3:f=7000,deesser=i=0.3,acompressor=threshold=0.09:ratio=3:attack=6:release=90:makeup=2.2,alimiter=limit=0.9'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(r),'-ac','1','-i','-','-af',af,'-ar','44100',f'voice/{k}.wav'],input=x.tobytes(),check=True);print(k,round(len(x)/r,2),end=' ')
