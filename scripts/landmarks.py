import json,gzip,re,collections
G='/tmp/claude-0/s/663532355912/scratchpad/gal';W='/home/user/cyc-wt/public/scenes/'
plan=json.load(open(G+'/plan.json'))
tags=json.load(open(G+'/osm/talltags.json'))
rx=re.compile(r"castle|tower|cathedral|minster|abbey|church|kirk|chapel|gate\b|keep\b|barbican|monument|memorial|chimney|stack|silo|tank|gasholder|gasometer|mill\b|priory|st\.? |steeple|spire|belfry|clock|windmill|lighthouse|town hall|water tower|bastion|prison|stadium|stand\b|arena|wheel|crane|cooling",re.I)
out=[]
for e in plan:
    L=json.loads(gzip.open(W+e['scene']+'.json.gz').read())['location']
    for b in L['buildings']:
        n=b.get('name') or '';t=tags.get(b['id'].split('-')[1] if b['id'].startswith('osm-') else '',{}) or {}
        if b['height']<12:continue
        w=(n+' '+' '.join(f'{k}={v}' for k,v in t.items() if k in('building','man_made','historic','amenity','tower:type','castle_type','ruins'))) 
        if rx.search(n) or t.get('man_made') or t.get('historic') or t.get('building') in('church','cathedral','chapel','castle','tower','silo','storage_tank','water_tower','chimney','ruins','gasometer','digester','grandstand','stadium','industrial'):
            c=b['footprint'];x=sum(p['x'] for p in c)/len(c);z=sum(p['z'] for p in c)/len(c)
            out.append((e['route'],b['id'],n,b['use'],b['levels'],b['height'],b['roof'],round(x),round(z),w[:90]))
json.dump(out,open(G+'/landmarks.json','w'))
print(len(out),collections.Counter(o[3] for o in out))
for o in out:
    if o[3] in('residential','shop','office','other','civic'):print(o[0],o[1][:22],'|',o[2],'|',o[3],o[4],o[5],(o[7],o[8]),o[9][len(o[2]):].strip())
