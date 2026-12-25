"""The motorbike and its rider (public/assets/models/road-users/uk-motorbike-rider.glb), our own work, made here:

  python3 tools/assets/build-motorbike.py            (needs numpy)

An ordinary UK road bike (no make), 2.1 m long, ridden sitting up a little forward: metres, forward -z, the ground at y = 0,
one mesh with smooth normals and a colour at each point (no picture to load). Looked at from 5 to 60 m on a phone, so what
shows there has the points: round tyres, the rider's shape, the helmet and visor, lamps, the yellow plate behind.
"""
import json,struct,sys
from pathlib import Path
import numpy as np

OUT=Path(__file__).resolve().parents[2]/'public/assets/models/road-users/uk-motorbike-rider.glb'
P,N,C,F=[],[],[],[]
def col(h):return [int(h[i:i+2],16) for i in (1,3,5)]
TYRE,RIM,METAL,DARK,BLACK=map(col,('#1b1c1f','#8d939b','#a4a9b0','#33373d','#141518'))
PAINT,PAINT2,SEAT=map(col,('#a3202a','#7d1720','#1e2023'))
JACKET,PANEL,JEANS,BOOT,GLOVE,HELMET,VISOR,SKIN=map(col,('#262b38','#c9ced6','#39485f','#1c1b1b','#1f1f22','#e9ebee','#15181d','#b98a6c'))
LAMP,TAIL,PLATE,AMBER,HIVIS=map(col,('#fff6df','#c01818','#f2c313','#e58a1f','#d6e63a'))

def add(p,f,c):
    """A part: its points, its faces (outwards), its colour (one, or one for each point); normals are the faces' about each point."""
    p=np.asarray(p,float);f=np.asarray(f,int)
    fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);n=np.zeros_like(p)
    for k in range(3):np.add.at(n,f[:,k],fn)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
    F.append(f+sum(map(len,P)));P.append(p);N.append(n);C.append(np.broadcast_to(np.asarray(c,float),p.shape))

def outward(p,f):
    """The faces turned to face out of the part (its volume positive)."""
    p=np.asarray(p,float);f=np.asarray(f,int);v=np.einsum('ij,ij->',p[f[:,0]],np.cross(p[f[:,1]],p[f[:,2]]))
    return f if v>0 else f[:,::-1]

def loft(rings,c,n=10,cap=True,power=2.0):
    """A skin over cross-sections: (x,y,z, half its height, half its width) each, square to the way they run; rounder ends if capped.
    x forward, y up, z to the right. `power` above 2: squarer sections."""
    R=np.asarray(rings,float);k=len(R);pts=[];cs=[];way=np.gradient(R[:,:3],axis=0) if k>2 else np.repeat(R[1:2,:3]-R[:1,:3],2,axis=0)
    cc=c if isinstance(c[0],(list,tuple)) else [c]*k
    for i in range(k):
        t=way[i]/np.linalg.norm(way[i]);side=np.cross(t,[0,1,0]) if abs(t[1])<.95 else np.array([0,0,1.]);side/=np.linalg.norm(side);up=np.cross(side,t)
        for a in np.arange(n)*2*np.pi/n:
            ca,sa=np.cos(a),np.sin(a);r=(abs(ca)**power+abs(sa)**power)**(-1/power)
            pts.append(R[i,:3]+up*ca*r*R[i,3]+side*sa*r*R[i,4]);cs.append(cc[i])
    f=[]
    for i in range(k-1):
        for j in range(n):a,b=i*n+j,i*n+(j+1)%n;f+=[(a,b,a+n),(b,b+n,a+n)]
    if cap:
        for i,o in ((0,0),(k-1,(k-1)*n)):
            e=way[i]/np.linalg.norm(way[i])*(-1 if i==0 else 1)*min(R[i,3],R[i,4])*.45;pts.append(R[i,:3]+e);cs.append(cc[i]);m=len(pts)-1
            f+=[(o+j,o+(j+1)%n,m) if i==0 else (o+(j+1)%n,o+j,m) for j in range(n)]
        f=outward(pts,f)
    add(pts,f,cs)
def tube(a,b,r,c,r2=None,n=7):loft([(*a,r,r),(*b,r2 or r,r2 or r)],c,n)
def ball(at,size,c,n=12,m=8,only=None):
    pts=[];cs=[]
    for i in range(m+1):
        for j in range(n):
            u,v=np.pi*i/m,2*np.pi*j/n;d=np.array([np.sin(u)*np.cos(v),np.cos(u),np.sin(u)*np.sin(v)]);pts.append(np.asarray(at)+d*size);cs.append(only(d) if only else c)
    f=[]
    for i in range(m):
        for j in range(n):
            a,b=i*n+j,i*n+(j+1)%n
            if i>0:f.append((a,b,a+n))
            if i<m-1:f.append((b,b+n,a+n))
    add(pts,outward(pts,f),cs)
def ring(at,R,r,w,c,n=22,m=6):
    """A tyre or a rim, its axle along z."""
    pts=[];f=[]
    for i in range(n):
        for j in range(m):
            u,v=2*np.pi*i/n,2*np.pi*j/m+np.pi/m;q=R+np.cos(v)*r;pts.append((at[0]+np.cos(u)*q,at[1]+np.sin(u)*q,at[2]+np.sin(v)*w))
            a,b=i*m+j,i*m+(j+1)%m;A,B=(i+1)%n*m+j,(i+1)%n*m+(j+1)%m;f+=[(a,b,A),(b,B,A)]
    add(pts,outward(pts,f),c)
def slab(at,size,c,tilt=0):
    """A box with its own flat faces, tilted about z (degrees)."""
    a=np.radians(tilt);x,y,z=np.asarray(size)/2;M=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]])
    for k in range(3):
        for s in (-1,1):
            q=[]
            for u,v in ((-1,-1),(1,-1),(1,1),(-1,1)):
                d=np.zeros(3);d[k]=s;d[(k+1)%3]=u;d[(k+2)%3]=v;q.append(np.asarray(at)+M@(d*[x,y,z]))
            f=[(0,1,2),(0,2,3)] if s>0 else [(0,2,1),(0,3,2)];add(q,f,c)

# ---- The bike ----
FRONT,REAR,HUB=.715,-.7,.305
for x,w in ((FRONT,.055),(REAR,.075)):
    ring((x,HUB,0),.262,.044,w,TYRE);ring((x,HUB,0),.212,.014,w*.75,RIM,20,4)
    for k in range(5):
        a=2*np.pi*k/5+.3;tube((x+np.cos(a)*.04,HUB+np.sin(a)*.04,0),(x+np.cos(a)*.21,HUB+np.sin(a)*.21,0),.018,RIM,.013,5)
    tube((x,HUB,-.07),(x,HUB,.07),.034,DARK,n=8)
    ring((x,HUB,.062 if x<0 else -.062),.1,.03,.004,METAL,16,4)
for s in (-1,1):
    tube((FRONT,HUB,s*.095),(.56,.68,s*.095),.03,METAL,.028);tube((.56,.68,s*.095),(.425,1.0,s*.095),.022,DARK)
    tube((REAR,HUB,s*.1),(-.18,.42,s*.1),.028,DARK,.034)                                  # swinging arm
    tube((.36,.9,s*.05),(.02,.5,s*.13),.026,BLACK);tube((-.02,.78,s*.08),(-.2,.42,s*.12),.024,BLACK) # frame
    tube((-.1,.72,s*.09),(-.72,.84,s*.07),.018,BLACK)
    tube((-.22,.36,s*.1),(-.22,.36,s*.24),.014,METAL)                                      # footrest
    tube((.4,1.03,s*.04),(.345,1.07,s*.24),.013,BLACK);tube((.345,1.07,s*.24),(.3,1.05,s*.37),.017,BLACK) # bars
    tube((.35,1.07,s*.25),(.37,1.2,s*.33),.007,BLACK,n=5);ball((.375,1.225,s*.35),(.02,.04,.07),DARK,8,5)  # mirrors
    ball((.5,.86,s*.17),(.035,.022,.03),AMBER,7,4);ball((-.87,.77,s*.13),(.03,.02,.028),AMBER,7,4)
loft([(.93,.47,0,.012,.05),(.85,.585,0,.014,.062),(FRONT,.628,0,.014,.066),(.57,.585,0,.014,.06),(.47,.48,0,.012,.05)],PAINT,8)     # front mudguard
loft([(-.94,.6,0,.012,.06),(-.8,.645,0,.014,.07),(-.6,.6,0,.013,.06)],BLACK,8)
loft([(.34,.4,0,.13,.1),(.2,.43,0,.19,.15),(-.02,.42,0,.18,.17),(-.18,.4,0,.13,.13)],DARK,10,power=3.4)                            # engine
loft([(.21,.56,0,.07,.13),(.17,.7,0,.075,.13)],METAL,10,power=3.4)
for s in (-1,1):ball((-.05,.38,s*.165),(.09,.09,.03),METAL,10,5)
loft([(.33,.52,0,.02,.02),(.4,.36,.05,.022,.022),(.2,.24,.1,.024,.024),(-.2,.25,.15,.03,.03)],METAL,7)                               # exhaust
loft([(-.2,.27,.16,.034,.034),(-.32,.32,.18,.055,.05),(-.72,.47,.19,.06,.052),(-.76,.485,.19,.045,.04)],[DARK,METAL,METAL,BLACK],10)
loft([(.44,.9,0,.045,.07),(.36,.93,0,.1,.13),(.2,.93,0,.125,.155),(.04,.89,0,.105,.13),(-.08,.83,0,.06,.09)],PAINT,14,power=2.4)   # tank
for s in (-1,1):loft([(.44,.8,s*.13,.045,.02),(.3,.77,s*.15,.09,.022),(.12,.72,s*.145,.05,.018)],PAINT2,8)
loft([(-.05,.82,0,.04,.1),(-.22,.805,0,.045,.14),(-.42,.825,0,.045,.145),(-.6,.88,0,.04,.12),(-.78,.915,0,.028,.09)],SEAT,12,power=3)
loft([(-.36,.76,0,.05,.12),(-.6,.8,0,.055,.115),(-.8,.86,0,.045,.085),(-.95,.9,0,.02,.05)],PAINT,12,power=2.6)                   # tail
slab((-.935,.845,0),(.03,.045,.13),TAIL);slab((-.985,.655,0),(.008,.17,.2),PLATE,-14);tube((-.86,.8,0),(-.98,.73,0),.012,BLACK)
ball((.53,.9,0),(.09,.095,.1),DARK,12,8);ball((.572,.9,0),(.065,.078,.082),LAMP,12,6)                                            # headlamp
loft([(.585,1.0,0,.012,.09),(.52,1.09,0,.01,.12),(.45,1.17,0,.008,.105)],col('#2c333b'),8)                                      # fly screen
slab((.43,1.05,0),(.05,.05,.13),BLACK,30)

# ---- The rider ----
loft([(-.33,.9,0,.12,.165),(-.31,.98,0,.125,.165),(-.265,1.1,0,.12,.165),(-.205,1.24,0,.125,.19),(-.16,1.35,0,.115,.2),(-.125,1.42,0,.075,.13),(-.105,1.47,0,.055,.06)],
     [JEANS,JACKET,JACKET,JACKET,PANEL,JACKET,JACKET],14,power=2.3)
for s in (-1,1):
    loft([(-.32,.9,s*.09,.095,.09),(-.12,.9,s*.17,.09,.085),(.1,.855,s*.215,.07,.068),(.15,.82,s*.215,.066,.064)],JEANS,10)               # thigh
    loft([(.145,.83,s*.215,.066,.062),(.06,.66,s*.215,.062,.058),(-.06,.46,s*.2,.05,.047),(-.1,.39,s*.195,.045,.043)],[JEANS,JEANS,JEANS,BOOT],10) # shin
    loft([(-.16,.375,s*.195,.045,.042),(-.08,.375,s*.2,.05,.045),(.03,.352,s*.205,.036,.045),(.09,.345,s*.205,.024,.034)],BOOT,8)
    loft([(-.15,1.36,s*.17,.072,.07),(-.11,1.31,s*.235,.07,.066),(-.03,1.2,s*.3,.058,.055),(.04,1.12,s*.335,.05,.05)],[PANEL,JACKET,JACKET,JACKET],10) # upper arm
    loft([(.03,1.13,s*.335,.052,.05),(.14,1.1,s*.34,.047,.045),(.25,1.085,s*.335,.038,.038)],JACKET,9)
    loft([(.235,1.09,s*.335,.04,.04),(.3,1.075,s*.33,.046,.05),(.345,1.05,s*.33,.03,.045)],GLOVE,8)
def head(d):
    # (The visor: across the front, from below the brow to the chin bar.)
    return VISOR if d[0]>.38 and -.28<d[1]<.5 else HELMET
ball((-.055,1.6,0),(.152,.158,.132),HELMET,22,14,head)
loft([(-.02,1.5,0,.035,.1),(.06,1.51,0,.04,.085),(.09,1.52,0,.03,.05)],HELMET,10)                                           # chin bar
tube((-.11,1.4,0),(-.085,1.52,0),.066,BLACK,.07,9)

# ---- Written: our frame is x forward, z right; the file's is -z forward, x right ----
p=np.concatenate(P);n=np.concatenate(N);c=np.concatenate(C);f=np.concatenate(F)
p[:,0]=(p[:,0]-(p[:,0].max()+p[:,0].min())/2)*2.1/(p[:,0].max()-p[:,0].min())   # (Traffic's motorbike box: 2.1 m)
p=np.c_[p[:,2],p[:,1],-p[:,0]];n=np.c_[n[:,2],n[:,1],-n[:,0]]
v=len(p);assert v<65536
data=[p.astype('<f4').tobytes(),np.c_[np.round(n*127).astype('i1'),np.zeros((v,1),'i1')].tobytes(),np.c_[c.astype('u1'),np.full((v,1),255,'u1')].tobytes(),f.astype('<u2').tobytes()]
views,off=[],0
for i,b in enumerate(data):
    b+=b'\0'*(-len(b)%4);data[i]=b;views.append({'buffer':0,'byteOffset':off,'byteLength':len(b),'target':34963 if i==3 else 34962,**({'byteStride':12 if i==0 else 4} if i<3 else {})});off+=len(b)
g={'asset':{'version':'2.0','generator':'tools/assets/build-motorbike.py'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':'motorbike','mesh':0}],
   'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'COLOR_0':2},'indices':3,'material':0}]}],'materials':[{'name':'motorbike','pbrMetallicRoughness':{'metallicFactor':0}}],
   'extensionsUsed':['KHR_mesh_quantization'],'extensionsRequired':['KHR_mesh_quantization'],
   'accessors':[{'bufferView':0,'componentType':5126,'count':v,'type':'VEC3','min':p.min(0).round(5).tolist(),'max':p.max(0).round(5).tolist()},{'bufferView':1,'componentType':5120,'normalized':True,'count':v,'type':'VEC3'},
     {'bufferView':2,'componentType':5121,'normalized':True,'count':v,'type':'VEC4'},{'bufferView':3,'componentType':5123,'count':f.size,'type':'SCALAR'}],'bufferViews':views,'buffers':[{'byteLength':off}]}
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4);b=b''.join(data)
out=Path(sys.argv[1]) if len(sys.argv)>1 else OUT
out.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b)
print(out.name,len(f),'triangles',v,'points',out.stat().st_size,'bytes; size',(p.max(0)-p.min(0)).round(3))
