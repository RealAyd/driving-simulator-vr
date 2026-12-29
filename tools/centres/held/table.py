import json,glob,sys,re
from collections import Counter,defaultdict
def load(pat):
    R={}
    for f in glob.glob(pat):
        for l in open(f):
            if l.startswith('H '):
                g=json.loads(l[2:]);R[(g['id'],g['c'],g['v'])]=g
    return R
def st(g):
    if not g['asked']:return 'NOT ASKED'
    if g['secs'] is None or g['ahead']<3:return 'UNTRUE'
    if g['ahead']<12:return 'near'
    return 'true'
def table(R,name):
    vs=[];[vs.append(k[2]) for k in R if k[2] not in vs]
    print('==',name,len({k[:2] for k in R}))
    for v in vs:
        G=[g for k,g in R.items() if k[2]==v];C=Counter(st(g) for g in G);sl=sum((g['speed'] or 0)<=1.5 for g in G if g['asked'])
        print(f"{v:8} {dict(C)} asked standing {sl}, off place {sum(bool(g['mis']) for g in G)}, short max {max((g['short'] or 0) for g in G)}, other stood >1s {sum(g['stood']>1 for g in G)} (max {max(g['stood'] for g in G)}), hardest slowing {max(g['hard'] for g in G)}")
