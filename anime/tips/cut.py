"""Режет запись build/rec.wav (Fish Audio) на реплики voice/<id>.wav, голос не меняет."""
import numpy as np,soundfile as sf,subprocess
x,r=sf.read('build/rec.wav')
J={'h1':([(0,1.81),(1.97,2.98)],.34),'h2':([(3.47,4.55)],0),'h3':([(5.05,5.95),(6.11,8.21)],.12),'s1a':([(8.61,9.49),(9.77,10.84)],.14),'s1b':([(11.35,12.86),(13.17,14.69)],.16),'s2a':([(15.19,16.0)],0),'s2b':([(16.37,18.23)],0)}
for k,(g,p) in J.items():
    o=[]
    for i,(a,b) in enumerate(g):
        y=x[int(max(0,a-.04)*r):int((b+.06)*r)].copy();n=int(.012*r);m=int(.04*r);y[:n]*=np.linspace(0,1,n);y[-m:]*=np.linspace(1,0,m);o+=[y]+([np.zeros(int(p*r))] if i<len(g)-1 else [])
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(r),'-ac','1','-i','-','-af','highpass=f=80,equalizer=f=3200:t=q:w=1:g=1.5,acompressor=threshold=0.1:ratio=2.5:attack=6:release=90:makeup=1.8,alimiter=limit=0.9',f'voice/{k}.wav'],input=np.concatenate(o).astype('<f4').tobytes(),check=True)
