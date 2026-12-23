# split.py scene.json.gz roadIdSubstring where
import json,gzip,sys
f,rid,w=sys.argv[1:4];d=json.load(gzip.open(f));R=d['location']['roads'];h=[r for r in R if r['id'].endswith(rid)]
print([(r['id'],r.get('splitter'),r.get('width'),r.get('name')) for r in h]);assert len(h)==1
h[0]['splitter']=w
with open(f,'wb') as o:
    with gzip.GzipFile(filename='',mode='wb',fileobj=o,mtime=0,compresslevel=9) as z:z.write(json.dumps(d,separators=(',',':'),ensure_ascii=False).encode())
