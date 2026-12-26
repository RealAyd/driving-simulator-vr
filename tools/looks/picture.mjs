// What a picture is made of, by looking along rays through the part of it that nothing covers: how much of the learner's car and
// of the one asked about something stands before, what fills the picture near the camera, how large the one asked about is.
// Measured, not weighed: src/decision/framing.ts chooses the camera, this says what came of it (frames.mjs, again.mjs).
export const lens=(w,h)=>({halfAcross:95*Math.PI/360,halfUp:Math.atan(Math.tan(95*Math.PI/360)*h/w)});
/** The part of the picture the question's panel leaves free (main.ts questionShot), on a phone held upright and on its side, where the
 * panel is on the right for some places. */
export const screens=panel=>({upright:{w:432,h:768,free:{left:-1,right:1,bottom:.1,top:1-120/768}},side:{w:844,h:390,free:{left:panel==='right'?-1:2*381/844-1,right:panel==='right'?1-2*381/844:1,bottom:-1,top:1-120/390}}});
const ACROSS=40,UP=30,NEAR=15,HOUSE=25;
const CAR=[-.8,-.27,.27,.8].flatMap(x=>[-2,-1,0,1,2].flatMap(z=>[.35,.9,1.35].map(y=>({x,y,z}))));

/** How far along a ray (from `e`, by `d`) it meets a box, and whether by its top; null: it does not. */
function meets(e,d,t){
  const c=t.c,s=t.s,x=e.x-t.x,z=e.z-t.z,o=[x*c+z*s,-x*s+z*c,e.y],v=[d.x*c+d.z*s,-d.x*s+d.z*c,d.y],lo=[-t.halfWidth,-t.halfDepth,t.from],hi=[t.halfWidth,t.halfDepth,t.height];
  let a=0,b=Infinity,by=-1;
  for(let i=0;i<3;i++){
    if(Math.abs(v[i])<1e-9){if(o[i]<lo[i]||o[i]>hi[i])return null;continue}
    let p=(lo[i]-o[i])/v[i],q=(hi[i]-o[i])/v[i];if(p>q)[p,q]=[q,p];
    if(p>a){a=p;by=i}if(q<b)b=q;
    if(a>=b)return null;
  }
  if(t.ring){const u=o[0]+v[0]*a,w=o[1]+v[1]*a;if(!t.ring.reduce((hit,p,i)=>{const q=t.ring[(i||t.ring.length)-1];return (p.z>w)!==(q.z>w)&&u<p.x+(w-p.z)*(q.x-p.x)/(q.z-p.z)?!hit:hit},false))return null}
  return {d:a,top:by===2};
}
/** The ground round the car, in its own frame, a letter a cell: road, pavement, paved, water or bare grass. */
const CELL=1.5,REACH=24,GROUND={r:'road',p:'pavement',d:'paved',g:'grass'};
export const groundOf=cells=>{const n=2*REACH+1,f=(x,z)=>GROUND[cells[(Math.round(z/CELL)+REACH)*n+Math.round(x/CELL)+REACH]]??'paved';f.cells=cells;return f};
export function groundRound(place,car,surfaceAt,insidePolygon){
  const far=(REACH+1)*CELL*1.5,areas=place.areas.filter(a=>{const xs=a.polygon.map(p=>p.x),zs=a.polygon.map(p=>p.z);return Math.min(...xs)<car.x+far&&Math.max(...xs)>car.x-far&&Math.min(...zs)<car.z+far&&Math.max(...zs)>car.z-far});
  const cos=Math.cos(car.heading),sin=Math.sin(car.heading);let cells='';
  for(let j=-REACH;j<=REACH;j++)for(let i=-REACH;i<=REACH;i++){
    const u=i*CELL,v=j*CELL,p={x:car.x+u*cos-v*sin,z:car.z+u*sin+v*cos},s=surfaceAt(place,p.x,p.z);
    if(s){cells+=s.kind==='carriageway'?'r':'p';continue}
    const on=areas.filter(a=>insidePolygon(p,a.polygon)).map(a=>a.kind);
    cells+=on.some(k=>['yard','parking','access','street','paved'].includes(k))?'d':on.length||place.ground!=='paved'?'g':'d';
  }
  return groundOf(cells);
}
const kind=(t,top)=>t.low&&t.thin?'rail':t.thin?'post':t.small?'thing':t.leaves?'tree':t.low?'fence':top||t.from>0?'roof':'wall';

/**
 * `q`: a question's {subject, tall, ground} in the car's own frame (`ground(x,z)`: 'road', 'pavement', 'paved' or 'grass'), `shot` its
 * camera, `free` the part of the picture nothing covers, `usual` its lens; F: framing.ts.
 */
export function measure(F,q,shot,free,usual){
  const lens=F.lensOf(shot,usual),e=F.shotEye(shot),f={x:shot.look.x-e.x,y:shot.look.y-e.y,z:shot.look.z-e.z},n=Math.hypot(f.x,f.y,f.z),flat=Math.hypot(f.x,f.z)||1e-9;
  const r={x:-f.z/flat,z:f.x/flat},sin=f.y/n,cos=flat/n,u={x:-f.x/flat*sin,y:cos,z:-f.z/flat*sin},tx=Math.tan(lens.halfAcross),ty=Math.tan(lens.halfUp);
  const at=q.subject.at,[foot,top]=q.subject.up??[.1,1.6],own=t=>t.small&&Math.hypot(t.x,t.z)<=1||(t.small||t.thin&&q.subject.up)&&Math.hypot(t.x-at.x,t.z-at.z)<=(q.subject.up?.6:1);
  const tall=q.tall.map(t=>({...t,c:Math.cos(t.heading),s:Math.sin(t.heading)}));
  const carFar=Math.hypot(e.x,e.z),nearer=t=>(t.ring||Math.hypot(t.x-e.x,t.z-e.z)<carFar)&&!(t.small&&!t.out);
  // Everything in the free part of the picture, by what it is.
  const near=tall.filter(t=>Math.hypot(t.x-e.x,t.z-e.z)-Math.hypot(t.halfWidth,t.halfDepth)<HOUSE);
  // (What stands nearer the camera than the car and is neither road nor traffic: trees, walls, posts, people; `crown`: the trees of it.)
  let front=0,crown=0;
  const n2={sky:0,road:0,pavement:0,paved:0,grass:0,far:0,wall:0,roof:0,fence:0,rail:0,tree:0,post:0,thing:0},all=ACROSS*UP;
  let house=0;
  for(let i=0;i<ACROSS;i++)for(let j=0;j<UP;j++){
    const X=(free.left+(free.right-free.left)*(i+.5)/ACROSS)*tx,Y=(free.bottom+(free.top-free.bottom)*(j+.5)/UP)*ty;
    const d={x:f.x/n+r.x*X+u.x*Y,y:f.y/n+u.y*Y,z:f.z/n+r.z*X+u.z*Y},m=Math.hypot(d.x,d.y,d.z);d.x/=m;d.y/=m;d.z/=m;
    let best=d.y<-1e-6?-e.y/d.y:Infinity,what=null,by=null;
    for(const t of near){const h=meets(e,d,t);if(h&&h.d<best){best=h.d;what=kind(t,h.top);by=t}}
    if(by&&best<carFar&&nearer(by)){front++;if(by.leaves)crown++}
    if(what&&best<HOUSE&&['wall','roof','fence'].includes(what))house++;
    // (Over the sky line, whatever stands there far off.)
    if(best>NEAR)n2[d.y>0?'sky':'far']++;
    else n2[what??q.ground(e.x+d.x*best,e.z+d.z*best)]++;
  }
  const before=(p,only)=>tall.some(t=>{if(own(t)||only&&!only(t))return false;const d={x:p.x-e.x,y:p.y-e.y,z:p.z-e.z},h=meets(e,d,t);return !!h&&h.d<.98&&h.d>0});
  // (Of what is in the free part, how much is covered; whoever is out of it is not in the picture at all.)
  const inside=p=>{const s=F.onScreen(e,shot.look,p,lens);return !!s&&s.x>=free.left&&s.x<=free.right&&s.y>=free.bottom&&s.y<=free.top};
  const far=Math.hypot(at.x,at.z)||1,wide=q.subject.up?.3:.7,user=[-1,0,1].flatMap(k=>[.12,.5,.88].map(h=>({x:at.x-at.z/far*wide*k,y:foot+(top-foot)*h,z:at.z+at.x/far*wide*k})));
  // (The whole of a car asked about, end to end: how much of it a sign, a name plate or its posts stand before.)
  const him=q.subject.up?null:tall.find(t=>t.small&&!t.sign&&!t.out&&Math.hypot(t.x-at.x,t.z-at.z)<=1&&Math.hypot(t.x,t.z)>1),sides=him?[-1,1].flatMap(i=>[-1,-.6,-.2,.2,.6,1].flatMap(j=>[.3,.8,1.3].map(y=>{const u=i*him.halfWidth*.9,v=j*him.halfDepth*.95;return {x:him.x+u*him.c-v*him.s,y,z:him.z+u*him.s+v*him.c}}))):user;
  const share=(ps,only)=>+(ps.filter(p=>before(p,only)).length/ps.length).toFixed(2);
  const lo=F.onScreen(e,shot.look,{...at,y:foot},lens),hi=F.onScreen(e,shot.look,{...at,y:top},lens),mid=F.onScreen(e,shot.look,{...at,y:(foot+top)/2},lens);
  const pct=k=>+(n2[k]/all).toFixed(3);
  // (Behind the learner's own car.)
  const cs=CAR.map(p=>F.onScreen(e,shot.look,p,lens)).filter(Boolean),X=cs.map(p=>p.x),Y=cs.map(p=>p.y),behindCar=!!mid&&mid.x>Math.min(...X)&&mid.x<Math.max(...X)&&mid.y>Math.min(...Y)&&mid.y<Math.max(...Y);
  const into=q.subject.into,cross=q.subject.meets;
  const road=cross&&!q.subject.up?[0,.17,.33,.5,.67,.83].map(k=>({x:at.x+(cross.x-at.x)*k,y:.6,z:at.z+(cross.z-at.z)*k})).filter(inside):[];
  // (The learner's car: how much of the whole picture's width it takes.)
  const carWide=+((Math.max(...X)-Math.min(...X))/2).toFixed(3);
  // (The GIVE WAY or STOP sign the car waits at, its face to the camera: how much of it is behind another sign or a post. A post or a lamp
  // so near the camera that it is cut open. The backs of lights and signs within 6 m of it.)
  const signs=tall.filter(t=>t.says&&Math.hypot(t.x,t.z)<9&&(e.x-t.x)*t.says.x+(e.z-t.z)*t.says.z>0&&inside({x:t.x,y:(t.from+t.height)/2,z:t.z})),apart=t=>Math.hypot(Math.max(0,Math.hypot(t.x-e.x,t.z-e.z)-Math.max(t.halfWidth,t.halfDepth)),Math.max(0,t.from-e.y,e.y-t.height));
  const sign=Math.max(0,...signs.map(t=>{const by=tall.filter(o=>o!==t&&(o.small||o.thin)&&Math.hypot(o.x-t.x,o.z-t.z)>.6);return [-.6,0,.6].filter(k=>F.standsBetween(e,{x:t.x+Math.cos(t.heading)*t.halfWidth*k,y:(t.from+t.height)/2,z:t.z+Math.sin(t.heading)*t.halfWidth*k},by)).length/3}));
  const cut=tall.filter(t=>(t.thin||t.out)&&!t.low&&apart(t)<1.9).length,backs=tall.filter(t=>t.faces&&t.small&&apart(t)<6&&(F.turnedAway?F.turnedAway(e,t):!t.sign&&!F.showsLamps?.(e,t))).length;
  return {own:carWide,sign:+sign.toFixed(2),cut,backs,
    ...(into?{into:inside({x:into.x,y:.3,z:into.z})?1:0}:{}),
    car:share(CAR),carBy:share(CAR,t=>t.small||t.thin),user:behindCar?1:share(user),userBy:share(user,t=>t.small||t.thin),plate:q.subject.up?0:share(sides,t=>t.sign&&t.small),wall:q.subject.up?0:share(sides,t=>!t.small&&!t.thin&&!t.leaves&&!t.low),out:+(user.filter(p=>!inside(p)).length/user.length).toFixed(2),
    high:lo&&hi?+((hi.y-lo.y)/2).toFixed(4):0,edge:mid?+Math.min(mid.x-free.left,free.right-mid.x,mid.y-free.bottom,free.top-mid.y).toFixed(2):-1,
    built:+(pct('wall')+pct('roof')+pct('fence')).toFixed(3),house:+(house/all).toFixed(3),front:+(front/all).toFixed(3),crown:+(crown/all).toFixed(3),next:road.length?share(road,t=>!(t.small&&!t.out)):0,grass:pct('grass'),thing:pct('thing'),post:pct('post'),tree:pct('tree'),sky:pct('sky'),road:pct('road')
  };
}

/** What is wrong with a picture, each with how bad (0: nothing), from its numbers. */
export const FAULTS={
  'car covered (sign, post, person, car)':r=>r.carBy>=.1?r.carBy:0,
  'car covered by a quarter or more':r=>r.car>=.25?r.car:0,
  'the one asked about covered (sign, post, person, car)':r=>r.about!=='gone'&&r.userBy>=.3?r.userBy:0,
  'a sign or plate over a tenth of the one asked about':r=>r.about!=='gone'&&r.plate>=.1?r.plate:0,
  'a building over a quarter of the one asked about':r=>r.about!=='gone'&&r.wall>=.25?r.wall:0,
  'the one asked about half hidden or more':r=>r.about!=='gone'&&r.user>=.45?r.user:0,
  'the one asked about cut or out of the picture':r=>r.about!=='gone'&&r.out>0?r.out:0,
  'the one asked about at the very edge':r=>r.about!=='gone'&&r.out===0&&r.edge<.05?1:0,
  'the one asked about under 12 px high':r=>r.about==='user'&&r.px<12?1:0,
  'where the next would come from hidden or out':r=>r.about==='gone'&&(r.user>=.45||r.out>.4)?1:0,
  'a quarter or more walls, roofs, fences near':r=>r.built>=.25?r.built:0,
  'four tenths or more houses within 25 m':r=>r.house>=.4?r.house:0,
  'a third or more bare grass near':r=>r.grass>=.33?r.grass:0,
  'half or more of the two':r=>r.built+r.grass>=.5?r.built+r.grass:0,
  'a vehicle or sign over a tenth of the picture':r=>r.thing>=.1?r.thing:0,
  'a post over 4% of the picture':r=>r.post>=.04?r.post:0,
  'things before the car over an eighth of the picture':r=>r.front>=.125?r.front:0,
  'the same over a quarter':r=>r.front>=.25?r.front:0,
  'a tree over an eighth':r=>r.crown>=.125?r.crown:0,
  'the road the next comes along half hidden or more':r=>r.next>=.5?r.next:0,
  'the road turned into not in it':r=>r.into===0?1:0,
  'the learner\'s car under a tenth of the width upright, a twelfth on its side':r=>r.own<(r.screen==='upright'?.1:1/12)?1:0,
  'the sign it waits at behind another':r=>r.sign>=.5?1:0,
  'a post cut open by the near plane':r=>r.cut>0?1:0,
  'the back of a light or a sign within 6 m of the camera':r=>r.backs>0?1:0,
  'no sky line':r=>r.sky<=0?1:0
};
/** One number for a picture's faults, for telling a better from a worse one. */
export const badness=r=>4*r.carBy+3*Math.max(0,r.car-r.carBy)+(r.about==='gone'?1.5:5)*Math.min(1,Math.max(r.user,r.out))+3*Math.max(0,r.built-.12)+2.5*Math.max(0,r.house-.25)+2*Math.max(0,r.grass-.2)+4*Math.max(0,r.thing-.04)+6*Math.max(0,r.post-.02)+3*Math.max(0,r.front-.08)+2*r.next+(r.about==='user'?1.2*Math.max(0,1-r.px/16):0);
