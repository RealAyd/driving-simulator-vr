import {Mesh,VertexData,type Scene} from '../engine/babylon';
import type {Location,Vec2} from '../contracts';
import {BRIDGE,onBridge,roadBridges} from './roadBridges';

/** What a face is made of (buildWorld.ts has the materials). */
export type BridgePart='road'|'grass'|'concrete'|'rail';
type V3=[number,number,number];
/** The parapet: its thickness, and the edge of the deck below it (metres). Rails: their heights above the deck, and a post this often. */
/** This far past its edge (metres), a road beside it on the same bridge. */
const BESIDE=.2;
const PARAPET={thick:.3,edge:1} as const,RAIL={at:[.35,.7,1.05],high:.09,post:2.5,wide:.1} as const;

/** The bridges over the roads here (roadBridges.ts): the decks with their edges and parapets, the ramps and their banks. */
export function bridgeMeshes(scene:Scene,location:Location):Array<{part:BridgePart;mesh:Mesh}>{
  const faces:Record<BridgePart,V3[][]>={road:[],grass:[],concrete:[],rail:[]};
  /** A four-sided face, seen from the side `towards` points to (the engine shows a face from the side its corners go
   * clockwise round, right-handed: the side (b-a)x(d-a) points away from). */
  const face=(part:BridgePart,p:[V3,V3,V3,V3],towards:V3)=>{
    const [a,b,,d]=p,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
    const n=[u[1]!*v[2]!-u[2]!*v[1]!,u[2]!*v[0]!-u[0]!*v[2]!,u[0]!*v[1]!-u[1]!*v[0]!];
    faces[part].push(n[0]!*towards[0]+n[1]!*towards[1]+n[2]!*towards[2]<0?p:[p[3],p[2],p[1],p[0]]);
  };
  const at=(p:Vec2,y:number):V3=>[p.x,y,p.z];
  /** Along one edge from `a` to `b` (heights `ya`, `yb`), `out` pointing away from the road on top: the parapet. */
  const parapet=(rails:boolean,a:Vec2,b:Vec2,ya:number,yb:number,out:V3)=>{
    // (None where another road on the bridge, or coming down from it, runs on beside this one.)
    const past={x:(a.x+b.x)/2+out[0]*BESIDE,z:(a.z+b.z)/2+out[2]*BESIDE};
    if(roadBridges(location).some(o=>onBridge(o,past)))return;
    const inwards:V3=[-out[0],0,-out[2]],h=BRIDGE.parapet;
    if(!rails){
      const k=(p:Vec2)=>({x:p.x-out[0]*PARAPET.thick,z:p.z-out[2]*PARAPET.thick});
      face('concrete',[at(a,ya),at(b,yb),at(b,yb+h),at(a,ya+h)],out);
      face('concrete',[at(k(a),ya),at(k(b),yb),at(k(b),yb+h),at(k(a),ya+h)],inwards);
      face('concrete',[at(a,ya+h),at(b,yb+h),at(k(b),yb+h),at(k(a),ya+h)],[0,1,0]);
      return;
    }
    const both=(p:[V3,V3,V3,V3])=>{face('rail',p,out);face('rail',p,inwards)};
    for(const y of RAIL.at)both([at(a,ya+y),at(b,yb+y),at(b,yb+y+RAIL.high),at(a,ya+y+RAIL.high)]);
    const l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.round(l/RAIL.post));
    for(let i=0;i<n;i++){
      const t=i/n,e=t+RAIL.wide/l,p=(k:number)=>({x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k}),y=ya+(yb-ya)*t;
      both([at(p(t),y),at(p(e),y),at(p(e),y+h),at(p(t),y+h)]);
    }
  };
  const outward=(from:Vec2,to:Vec2):V3=>{const l=Math.hypot(to.x-from.x,to.z-from.z)||1;return [(to.x-from.x)/l,0,(to.z-from.z)/l]};
  for(const bridge of roadBridges(location)){
    const [al,ar,br,bl]=bridge.deck,{top,clear}=BRIDGE;
    face('concrete',[at(al,clear),at(ar,clear),at(br,clear),at(bl,clear)],[0,-1,0]);
    face('road',[at(al,top),at(ar,top),at(br,top),at(bl,top)],[0,1,0]);
    for(const [a,b,from] of [[al,bl,ar],[ar,br,al]] as const){
      const out=outward(from,a);
      face('concrete',[at(a,top-PARAPET.edge),at(b,top-PARAPET.edge),at(b,top),at(a,top)],out);
      parapet(bridge.rails,a,b,top,top,out);
    }
    for(const {rows,bank} of bridge.ramps){
      // (The face beside each road below: the bank's end, and above the abutment. A ramp has one, at its top.)
      for(const [first,next] of [[rows[0]!,rows[1]!],...rows.at(-1)!.y>1?[[rows.at(-1)!,rows.at(-2)!] as const]:[]] as const){
        const off=outward(next.left,first.left);
        for(const [edge,toe] of [[first.left,first.toeLeft],[first.right,first.toeRight]] as const)
          if(edge!==toe)face('concrete',[at(edge,0),at(toe,0),at(toe,0),at(edge,first.y)],off);
        face('concrete',[at(first.left,clear),at(first.right,clear),at(first.right,first.y),at(first.left,first.y)],off);
      }
      for(let i=1;i<rows.length;i++){
        const p=rows[i-1]!,q=rows[i]!;
        face('road',[at(p.left,p.y),at(p.right,p.y),at(q.right,q.y),at(q.left,q.y)],[0,1,0]);
        for(const [pe,qe,pt,qt,po,grass] of [[p.left,q.left,p.toeLeft,q.toeLeft,p.right,bank.left],[p.right,q.right,p.toeRight,q.toeRight,p.left,bank.right]] as const){
          const out=outward(po,pe);
          if(grass)face('grass',[at(pe,p.y),at(qe,q.y),at(qt,0),at(pt,0)],[out[0],.5,out[2]]);
          else face('concrete',[at(pe,p.y),at(qe,q.y),at(qe,0),at(pe,0)],out);
          if(q.y>.6)parapet(bridge.rails,pe,qe,p.y,q.y,out);
        }
      }
    }
  }
  return (Object.entries(faces) as Array<[BridgePart,V3[][]]>).filter(([,f])=>f.length>0).map(([part,list])=>{
    const data=new VertexData(),positions:number[]=[],indices:number[]=[],normals:number[]=[];
    list.forEach((f,i)=>{positions.push(...f.flat());indices.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
    VertexData.ComputeNormals(positions,indices,normals);
    data.positions=positions;data.indices=indices;data.normals=normals;data.uvs=positions.filter((_,i)=>i%3<2);
    const mesh=new Mesh(`bridge-${part}`,scene);
    data.applyToMesh(mesh);
    return {part,mesh};
  });
}
