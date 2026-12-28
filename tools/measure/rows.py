"""Bench rows (bench.py's, or drives-1's rounds) in one form: {(set, pattern): row}."""
import json
def load(files):
    out={}
    for f in files:
        for l in open(f):
            r=json.loads(l);p=int(str(r['pattern']).lstrip('p'))
            if 'asks' in r:
                q=[(a['q'],a['t'],a['kind']) for a in r['asks']];s=[(x['t'],x['t']+x['s']) for x in r['stands']];red=r['red'];gap=r['closest']
            else:
                q=[tuple(a) for a in r['questions']];red=[r['why']] if r['why'] else [];gap=r['gap'];s=[tuple(x) for x in r['stands']]
            out[r['set'],p]=dict(red=red,stand=r['stand'],gap=gap,seconds=r['seconds'],stands=[(round(a,1),round(b-a,1)) for a,b in s],asks=q)
    return out
def kerb(r):
    """How long the learner stood at each question at a kerb before it came: {question: seconds}."""
    o={}
    for i,(q,t,k) in enumerate(r['asks']):
        if 'move-off' not in q or not q.endswith('/check'):continue
        o[q]=next((round(t-a,1) for a,d in r['stands'] if a<=t+.2 and a+d>=t-.3),0)
    return o
