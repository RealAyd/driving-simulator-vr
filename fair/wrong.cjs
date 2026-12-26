// Whether any of the drives on stdin ("FAIR new {…}") has something wrong (exit 0), as fair/read.py counts it.
let t='';process.stdin.on('data',c=>t+=c).on('end',()=>{let any=false,n=0;for(const l of t.split('\n')){const j=l.match(/^FAIR \w+ (\{.*)$/);if(!j)continue;n++;let d;try{d=JSON.parse(j[1])}catch{any=true;continue}
  if(d.error||!d.passed||d.faults>0||d.near<=.25||d.stand>=47||d.slow.length||d.late.length||d.quiet.length||(Array.isArray(d.met)?d.met.length:d.met)||d.red||d.fixed||d.off)any=true}
  process.exit(any||!n?0:1)});
