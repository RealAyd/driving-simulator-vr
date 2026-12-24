# run.py [route...]: photographs each place of plan.json (all of them; pictures already taken are left out). One line a place in run.log.
# For each spot: the street from behind the car (the app's own picture), then the same spot from above (a diagnostic camera).
import json,os,sys,time,urllib.request,urllib.parse
S='/tmp/claude-0/s/663532355912/scratchpad';G=S+'/gal';U='http://localhost:7002'
plan=json.load(open(G+'/plan.json'));want=sys.argv[1:]
EACH=12
def get(path,t=600,**k):
    try:return urllib.request.urlopen(f'{U}{path}?'+urllib.parse.urlencode(k),timeout=t).read().decode().strip()
    except Exception as e:return 'failed '+str(e)
def say(*a):
    s=time.strftime('%H:%M:%S ')+' '.join(map(str,a));print(s,flush=True)
    open(G+'/run.log','a').write(s+'\n')
since=None
for e in plan:
    r=e['route']
    if want and r not in want:continue
    jobs=[]
    for s in e['shots']:
        if not s.get('street'):continue
        b=dict(x=s['x'],z=s['z'],h=s['h'],c='day')
        if 'cam' in s:jobs.append((s['kind'],'/tall',{**b,'cam':','.join(map(str,s['cam'])),'look':','.join(map(str,s['look']))}))
        else:
            jobs.append((s['kind'],'/street',b))
            jobs.append((s['kind']+'-above','/street',{**b,'back':45,'up':50,'far':30,'frames':2}))
    todo=[j for j in jobs if not os.path.exists(f"{G}/pics/{r}-{j[0]}.jpg")]
    if not todo:continue
    t=time.time();a='failed'
    for attempt in range(3):
        if since is None or since>=EACH or attempt:
            a=get('/open',route=r,q='phone',dsf=2,fix=1);since=0
        else:a=get('/go',route=r)
        if a.startswith('ok'):break
        say(r,'open',attempt+1,a[:300]);since=None
    if not a.startswith('ok'):say(r,'SKIPPED');continue
    since+=1;t1=time.time();out=[]
    for kind,path,k in todo:
        f=f"{G}/pics/{r}-{kind}.jpg";q=get(path,out=f+'.part.jpg',**k)
        if q.startswith('ok') and os.path.exists(f+'.part.jpg'):os.rename(f+'.part.jpg',f);out.append(kind+' '+q.replace('ok running ',''))
        else:say(r,kind,q[:300])
    lg=get('/log')
    say(r,'open',round(t1-t,1),'s, pictures',round(time.time()-t1,1),'s:',' | '.join(out),'' if lg.startswith('(') else 'LOG '+lg[:300].replace('\n',' / '))
say('finished')
