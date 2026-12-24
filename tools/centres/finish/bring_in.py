import subprocess,re,json,os,sys
g=lambda *a:subprocess.run(['git',*a],capture_output=True,text=True,check=True).stdout
# args: branch:centre:Name ...
P={'idx':'src/decision/routes/index.ts','rc':'src/decision/routeCentres.ts','html':'sim/index.html','dt':'tests/unit/decision.test.ts'}
T={k:open(p).read() for k,p in P.items()};btn=[];imps=[];cons=[];names=[];ahead=[]
for a in sys.argv[1:]:
    b,c,nm=a.split(':');ref='origin/claude/'+b;tree=g('ls-tree','-r','--name-only',ref).split('\n')
    f=os.path.basename(g('grep','-lE',f'''^ *"?id"?: ?['"]{c}-1['"]''',ref,'--','src/decision/routes').strip())[:-3]
    files=[x for x in tree if x and (f'/{c}/' in x or re.search(rf'/{c}(-evidence|-route-1|-routes|\.spec)?\.(json|json\.gz|png)$',x) or re.search(rf'routes/{f}(Paths)?\.ts$',x))]
    subprocess.run(['git','checkout',ref,'--',*files],check=True)
    subprocess.run(['python3','tools/centres/finish/tidy.py',f'src/decision/routes/{f}.ts'],check=True)
    k=re.search(r'export const (\w+_ROUTE_1)\b',open(f'src/decision/routes/{f}.ts').read()).group(1);imps.append(f"import {{{k}}} from './{f}';");cons.append(k)
    if not re.search(rf"'?\b{c}'?:['\"]",T['rc']): names.append(f"'{c}':'{nm}'")
    mod=[x for x in T['html'].split('\n') if 'data-decision-route="swindon-1"' in x][0];btn.append(mod.replace('swindon-1',f'{c}-1').replace('Swindon',nm))
    ahead+=[x for x in re.findall(rf"'{c}-1:[^']+'",g('show',f'{ref}:{P["dt"]}')) if x not in T['dt']];print(c,f,k,len(files))
last=[x for x in T['idx'].split('\n') if x.startswith('import ')][-1];T['idx']=T['idx'].replace(last,last+'\n'+'\n'.join(imps))
a='GUILDFORD_ROUTE_1,GOODMAYES_ROUTE_1,';assert T['idx'].count(a)==1;T['idx']=T['idx'].replace(a,a+'\n  '+','.join(cons)+',')
m=re.search(r"'pinner-london':'[^']+',?\n",T['rc'])
T['rc']=re.sub(r"('pinner-london':'[^']+')",lambda q:q.group(1)+''.join(',\n  '+n for n in names),T['rc'],count=1)
l=[x for x in T['html'].split('\n') if 'data-decision-route=' in x][-1];T['html']=T['html'].replace(l,l+'\n'+'\n'.join(btn))
if ahead:a="'guildford-1:woking-roundabout',";T['dt']=T['dt'].replace(a,a+','.join(ahead)+',')
for k,p in P.items():open(p,'w').write(T[k])
print(ahead,names)
