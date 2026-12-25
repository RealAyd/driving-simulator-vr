import type {Building,Vec2} from '../contracts';
import {areaOf,insidePolygon} from './roadGeometry';

/**
 * A church from its outline: its walls as mapped, a steep roof along the nave and over whatever stands out from it
 * (transepts, a chancel), and a tower at the west end, or over the crossing of a cathedral, where the church is of a size
 * or height to have one. A chapel or a hall has the roof only; a mosque or a temple a flat roof and a dome. Plain data;
 * drawn by churchMesh.ts.
 */
export interface GableRoof{
  /** The middle, the way the ridge runs, and half its length and width (metres). */
  c:Vec2;along:Vec2;half:number;wide:number;
  /** Walls from the church's own up to `eaves`, the ridge at `ridge` (metres above the ground). */
  eaves:number;ridge:number;
}
export interface ChurchPlan{
  style:'church'|'chapel'|'domed';
  /** How high the walls round the outline are, and whether anything there is left under a flat roof. */
  walls:number;flat:boolean;
  roofs:GableRoof[];
  tower?:{c:Vec2;along:Vec2;half:number;height:number;spire:number;
    /** An eight-sided stage on top in place of a spire, open all round (Boston's Stump): how tall. */
    lantern?:number};
  dome?:{c:Vec2;radius:number};
  /** The main door: its middle at the ground, and the way out of it. */
  door:{at:Vec2;out:Vec2}|null;
}

const DOMED=/masjid|mosque|islamic|muslim|jam[ei]?\b|gurdwara|sikh|mandir|hindu|buddhist/i;
const CHAPEL=/salvation|citadel|kingdom hall|\bhall\b|meeting|gospel|evangelical|baptist|methodist|wesley|pentecostal|assembly|community|united reformed|congregational|quaker|friends|christadelphian|latter|scientist|spiritualist|elim|capel|chapel|cent(re|er)|tabernac|bethel|ebenezer|zion|sion|family|new life|vineyard/i;
const CATHEDRAL=/cathedral|minster|\babbey\b/i;

const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));

/** The way the outline's tightest box lies: along its long side. */
function longWay(ring:readonly Vec2[]):Vec2{
  let best=Infinity,way={x:1,z:0};
  ring.forEach((a,i)=>{
    const b=ring[(i+1)%ring.length]!,l=Math.hypot(b.x-a.x,b.z-a.z);
    if(l<.8)return;
    const d={x:(b.x-a.x)/l,z:(b.z-a.z)/l},u=ring.map(p=>p.x*d.x+p.z*d.z),v=ring.map(p=>-p.x*d.z+p.z*d.x);
    const L=Math.max(...u)-Math.min(...u),W=Math.max(...v)-Math.min(...v);
    if(L*W<best-.01){best=L*W;way=L>=W?d:{x:-d.z,z:d.x}}
  });
  return way;
}

interface Cells{u0:number;v0:number;size:number;n:number;m:number;on:Uint8Array}
interface Rect{i0:number;i1:number;j0:number;j1:number}
/** The largest rectangle of cells still on (a cell's row is across the church). */
function largest({n,m,on}:Cells):Rect|null{
  const run=new Int32Array(m);let best:Rect|null=null,most=0;
  for(let i=0;i<n;i++){
    for(let j=0;j<m;j++)run[j]=on[i*m+j]?run[j]!+1:0;
    for(let j=0;j<m;j++){
      let low=run[j]!;
      for(let k=j;k<m&&low>0;k++){
        low=Math.min(low,run[k]!);
        const size=low*(k-j+1);
        if(size>most){most=size;best={i0:i-low+1,i1:i+1,j0:j,j1:k+1}}
      }
    }
  }
  return best;
}

export function planChurch(b:Pick<Building,'id'|'name'|'height'|'heightSource'|'towerHeight'>,ring:readonly Vec2[],apart=false):ChurchPlan{
  const area=areaOf(ring),name=b.name??'',style=DOMED.test(name)?'domed':CHAPEL.test(name)&&!b.towerHeight?'chapel':'church';
  let way=longWay(ring);
  // (Towards the east: the tower and the door are at the west end.)
  if(way.x<0)way={x:-way.x,z:-way.z};
  const side={x:-way.z,z:way.x},u=(p:Vec2)=>p.x*way.x+p.z*way.z,v=(p:Vec2)=>p.x*side.x+p.z*side.z;
  const at=(a:number,c:number):Vec2=>({x:way.x*a+side.x*c,z:way.z*a+side.z*c});
  const us=ring.map(u),vs=ring.map(v),u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs);
  /** The end wall's middle nearest (u,v) going west, for the door. */
  const westDoor=(c:number):ChurchPlan['door']=>{
    let best:ChurchPlan['door']=null,far=Infinity;
    ring.forEach((p,i)=>{
      const q=ring[(i+1)%ring.length]!,l=Math.hypot(q.x-p.x,q.z-p.z);
      if(l<2)return;
      let out={x:-(q.z-p.z)/l,z:(q.x-p.x)/l};const mid={x:(p.x+q.x)/2,z:(p.z+q.z)/2};
      if(insidePolygon({x:mid.x+out.x*.05,z:mid.z+out.z*.05},ring))out={x:-out.x,z:-out.z};
      if(out.x*way.x+out.z*way.z>-.8)return;
      const d=u(mid)-u0+Math.abs(v(mid)-c)*.5;
      if(d<far){far=d;best={at:mid,out}}
    });
    return best;
  };
  const middle=(v0+v1)/2;
  if(style==='domed'){
    const walls=clamp(b.height,4.5,11),c=at((u0+u1)/2,middle),radius=clamp(Math.min(u1-u0,v1-v0)*.2,1.5,5);
    return {style,walls,flat:true,roofs:[],...(area>=250&&insidePolygon(c,ring)?{dome:{c,radius}}:{}),door:westDoor(middle)};
  }
  // How tall it is to the ridge: as measured, but never lower than such a church is.
  const usual=5+Math.sqrt(area)*.35,top=clamp(b.heightSource==='estimated'?usual:Math.max(b.height,usual*.8),5.5,32);

  // The nave: the largest rectangle in the outline; then what stands out from it.
  const size=Math.max(.5,(u1-u0)/70,(v1-v0)/50),n=Math.max(1,Math.round((u1-u0)/size)),m=Math.max(1,Math.round((v1-v0)/size)),on=new Uint8Array(n*m);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)on[i*m+j]=insidePolygon(at(u0+(i+.5)*(u1-u0)/n,v0+(j+.5)*(v1-v0)/m),ring)?1:0;
  const cells:Cells={u0,v0,size,n,m,on},U=(i:number)=>u0+i*(u1-u0)/n,V=(j:number)=>v0+j*(v1-v0)/m;
  const nave=largest(cells)??{i0:0,i1:n,j0:0,j1:m};
  let [a0,a1,c0,c1]=[U(nave.i0),U(nave.i1),V(nave.j0),V(nave.j1)];
  const roofs:GableRoof[]=[],full=c1-c0,aisled=full>11,wide=aisled?clamp(full*.5,8,14)/2:full/2,axis=(c0+c1)/2;
  const rise=Math.min(wide*1.25,top*.55),eaves=Math.max(2.8,top-rise),walls=aisled?Math.max(3,eaves*.62):eaves;
  roofs.push({c:at((a0+a1)/2,axis),along:way,half:(a1-a0)/2,wide,eaves,ridge:eaves+rise});
  let covered=(a1-a0)*wide*2;
  const clear=(r:Rect)=>{for(let i=r.i0;i<r.i1;i++)for(let j=r.j0;j<r.j1;j++)on[i*m+j]=0};
  clear(nave);
  for(let k=0;k<4;k++){
    const r=largest(cells);
    if(!r)break;
    clear(r);
    const [p0,p1,q0,q1]=[U(r.i0),U(r.i1),V(r.j0),V(r.j1)],L=p1-p0,W=q1-q0;
    if(L*W<14||Math.min(L,W)<2.8)continue;
    if(p0>=a1-size||p1<=a0+size){
      // Beyond an end: a chancel, a porch, a hall. Its ridge runs on from the nave's.
      const w=W/2,up=Math.min(w*1.25,rise),e=Math.max(walls,eaves*.85),from=p0>=a1-size?p0-wide*.6:p0,to=p0>=a1-size?p1:p1+wide*.6;
      roofs.push({c:at((from+to)/2,(q0+q1)/2),along:way,half:(to-from)/2,wide:w,eaves:Math.min(e,eaves),ridge:Math.min(e,eaves)+up});
    }else if(W>=3.5&&L<=W*2.2){
      // Out to a side: a transept, gable end outwards, its ridge running in to the nave's.
      const w=L/2,up=Math.min(w*1.25,rise),out=(q0+q1)/2>axis,from=out?axis:q0,to=out?q1:axis;
      roofs.push({c:at((p0+p1)/2,(from+to)/2),along:side,half:(to-from)/2,wide:w,eaves:eaves*.96,ridge:eaves*.96+up});
    }else continue;
    covered+=L*W;
  }
  const plan:ChurchPlan={style,walls,flat:covered<area*.94,roofs,door:westDoor(axis)};
  // A tower (or a tower and spire): a church of some size and height, with none standing beside it.
  const known=b.towerHeight,roll=hash(b.id);
  if(style==='church'&&!apart&&(known||area>=230&&top>=11)){
    const total=known??clamp(top*1.45,top+4,34);
    let half=clamp(Math.max(wide*.62,known?known*.075:0),1.9,known?7.5:4);
    const fits=(c:number,h:number)=>[-1,0,1].every(i=>[-1,0,1].every(j=>insidePolygon(at(c+i*h*.96,axis+j*h*.96),ring)));
    for(;half>=1.9;half*=.85){
      let c:number|null=null;
      if(CATHEDRAL.test(name)){const cross=roofs.find(r=>r.along===side);c=cross?u(cross.c):(a0+a1)/2}
      else for(let s=u0+half;s<=(u0+u1)/2;s+=.4)if(fits(s,half)){c=s;break}
      if(c===null||!fits(c,half))continue;
      // (Just proud of the wall it stands at.)
      if(!CATHEDRAL.test(name))c-=.3;
      const lantern=known&&known>=60&&/botolph/i.test(name)?total*.26:0,spire=!lantern&&(known&&known>=60||!known&&total>=17&&roll%5<2)?total*.45:0;
      plan.tower={c:at(c,axis),along:way,half,height:total-spire-lantern,spire,...(lantern?{lantern}:{})};
      if(!CATHEDRAL.test(name))plan.door={at:at(c-half,axis),out:{x:-way.x,z:-way.z}};
      break;
    }
  }
  return plan;
}
