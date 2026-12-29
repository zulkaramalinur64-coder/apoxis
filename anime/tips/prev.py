"""python3 prev.py -> кадры-превью: по 2 на каждую сцену, build/p_*.jpg"""
import json,subprocess
s=json.load(open('build/timeline.json'))['shots'];t=[f'{a+(b-a)*k:.2f}' for a,b in s.values() for k in(.2,.55,.9)]
subprocess.run('rm -f build/p_*.jpg',shell=True);subprocess.run(['node','render.js',*t]);print(len(t))
