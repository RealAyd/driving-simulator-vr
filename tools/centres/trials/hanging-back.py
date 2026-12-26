import sys,re,glob,math,collections
fs=sorted(sum((glob.glob(f'C-{t}-1-*.txt') for t in sys.argv[1].split(',')),[]))
tot=[];secs=0
for f in fs:
  L=open(f).read().split('\n');cur=None
  for l in L+['']:
    p=l.split(' | ');m=re.match(r'(\d+) (\S+) car (-?[\d.]+),(-?[\d.]+) h(-?\d+) v(-?[\d.]+) ?(.*)',p[0]);ok=False
    if m:
      secs+=1;v=float(m[6]);b=re.match(r'behind traffic-(\d+)',m[7])
      if m[2]=='drive' and b and 2<=v<=4.9:
        t=re.search(r'(?:^|; )t%s (-?\d+),(-?\d+) h(-?\d+) v(-?[\d.]+)'%b[1],p[1] if len(p)>1 else '')
        gap=math.hypot(int(t[1])-float(m[3]),int(t[2])-float(m[4]))-4.3 if t else 99
        if gap>=18: ok=True
    if ok:
      if cur is None:cur=[int(m[1]),0,[],[],m[3]+','+m[4]]
      cur[1]+=1;cur[2].append(v);cur[3].append(gap)
    elif cur:
      if cur[1]>=5:tot.append((f,cur[0],cur[1],min(cur[2]),sum(cur[2])/len(cur[2]),min(cur[3]),cur[4]))
      cur=None
print(len(fs),'drives',secs,'s;',len(tot),'stretches of 5 s and more in',len({t[0] for t in tot}),'drives;',sum(t[2] for t in tot),'s; >=8 s:',sum(t[2]>=8 for t in tot),'; at 3.3 or less:',sum(t[3]<=3.3 for t in tot))
print('lengths',sorted(t[2] for t in tot))
for t in sorted(tot,key=lambda t:-t[2])[:14]:print(re.sub(r'C-|\.txt|-1-','  ',t[0],count=2),'at',t[1],'s for',t[2],'s, least',t[3],'mean %.1f'%t[4],'gap from %.0f m'%t[5],t[6])
