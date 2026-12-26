const fs=require('fs'),D='/tmp/claude-0/s/176942545815/scratchpad/g/',R=f=>JSON.parse(fs.readFileSync(f));
const bad=J=>{const l=[];if(J.passed!==true||J.faults)l.push('NOT PASSED');for(const [k,n] of [['red','RED'],['off','OFF'],['hits','HIT'],['met','TOUCH own']])if(J[k].length)l.push(n);if(J.closestTraffic<=.25)l.push('NEAR '+J.closestTraffic.toFixed(2));if(J.stand>=47)l.push('STAND '+J.stand.toFixed(0));for(const p of J.pauses){if(p.quiet.length)l.push('quiet '+p.k);if(p.kind==='moving'&&p.v<=1.5)l.push('slow '+p.k)}return l};
const far=J=>new Map(J.pauses.map(p=>[p.k,p.off??0])),sets={};let same=0,n=0;
for(const f of fs.readdirSync(D+'new').filter(f=>f.endsWith('.json'))){if(!fs.existsSync(D+'old/'+f))continue;const a=R(D+'old/'+f),b=R(D+'new/'+f);n++;const id=a.id,m=f.slice(id.length+1,-5),x=bad(a),y=bad(b),fa=far(a);
 for(const [k,v] of far(b))if(v>2&&v>(fa.get(k)??0)+1)y.push('misplaced '+k+' '+v);const eq=JSON.stringify(a.pauses.map(p=>[p.t,p.v]))===JSON.stringify(b.pauses.map(p=>[p.t,p.v]));if(eq)same++;
 const s=sets[id]??={o:0,n:0,r:[]};s.o+=x.length;s.n+=y.length;s.r.push(`${m}${eq?'=':''} [${x}]>[${y}] st ${a.stand|0}>${b.stand|0}`)}
for(const [k,s] of Object.entries(sets))if(process.argv[2]||s.o||s.n)console.log(s.n>s.o?'WORSE ':s.n<s.o?'better':'same  ',k,s.r.join(' | '));
console.log(n,'pairs,',same,'identical');
