"""Numbers for a folder of pictures made by take.cjs: the colour of known surfaces, and how much is nearly black or burnt out.
  python3 tools/looks/measure.py <folder> [<folder after>]"""
import json,sys
from pathlib import Path
import numpy as np
from PIL import Image

# Where each surface is in a picture taken from behind (x, y): the middle of a 12-pixel square with nothing else in it.
POINTS=json.loads((Path(__file__).parent/'points.json').read_text())
CONDITIONS=['day','rain','dusk','night','night-rain']
folders=[Path(f) for f in sys.argv[1:]]

def picture(f):return np.asarray(Image.open(f).convert('RGB')).astype(float)
def light(a):return a@np.array([.2126,.7152,.0722])
for c in CONDITIONS:
    print(f'\n{c}')
    for surface,at in POINTS.items():
        row=[]
        for folder in folders:
            got=[]
            for place,x,y in at:
                f=folder/f'{place}-{c}-behind.png'
                if all((g/f.name).exists() for g in folders):got.append(np.median(picture(f)[y-6:y+6,x-6:x+6].reshape(-1,3),0))
            row.append('%3d %3d %3d  (light %3d)'%(*np.mean(got,0),light(np.mean(got,0))) if got else '-')
        print(f'  {surface:20}','   ->   '.join(row))
    for view in ['behind','seat']:
        row=[]
        for folder in folders:
            fs=[light(picture(f)) for p in {a[0] for at in POINTS.values() for a in at} if all((g/(f:=folder/f'{p}-{c}-{view}.png').name).exists() for g in folders)]
            if fs:row.append('nearly black %4.1f%%, burnt out %4.1f%%, middle %3d'%(100*np.mean([np.mean(a<16) for a in fs]),100*np.mean([np.mean(a>250) for a in fs]),np.mean([np.median(a) for a in fs])))
        print(f'  {view:20}','   ->   '.join(row))
