// Can the learner see the road user a decision is about? The measuring half of pause_pictures.mjs (no browser here, so
// a unit test can hold it): where the road user should be in the picture, how much of it is really there, and the verdict.
import zlib from 'node:zlib';

/** Drawn size of each kind of road user (metres), and how much of its outline's hull it fills. */
const SIZE={car:{l:4.3,w:1.8,h:1.5,fill:.75},cyclist:{l:1.8,w:.5,h:1.75,fill:.4},pedestrian:{l:.5,w:.5,h:1.75,fill:.5}};
/** Less of it than this in view: hidden. */
export const HIDDEN_SHARE=.3;
/** Shorter than this in the picture (CSS pixels, a phone on its side): too small to see. */
export const SMALLEST={car:10,cyclist:14,pedestrian:14};

/** An 8-bit PNG screenshot as pixels: {w,h,channels,data}. */
export function readPng(buf){
  let at=8,w=0,h=0,type=0;const parts=[];
  while(at<buf.length){const n=buf.readUInt32BE(at),k=buf.toString('latin1',at+4,at+8),d=buf.subarray(at+8,at+8+n);
    if(k==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);type=d[9]}else if(k==='IDAT')parts.push(d);at+=12+n}
  const c=type===6?4:3,raw=zlib.inflateSync(Buffer.concat(parts)),row=w*c,data=new Uint8Array(row*h);
  for(let y=0;y<h;y++){const f=raw[y*(row+1)],s=y*(row+1)+1,o=y*row;
    for(let x=0;x<row;x++){const a=x>=c?data[o+x-c]:0,b=y?data[o+x-row]:0,e=x>=c&&y?data[o+x-row-c]:0;let p=0;
      if(f===1)p=a;else if(f===2)p=b;else if(f===3)p=(a+b)>>1;else if(f===4){const q=a+b-e,pa=Math.abs(q-a),pb=Math.abs(q-b),pc=Math.abs(q-e);p=pa<=pb&&pa<=pc?a:pb<=pc?b:e}
      data[o+x]=raw[s+x]+p}}
  return {w,h,channels:c,data};
}

/** Where a road user's box falls in the picture (x east, z south, y up): its outline's hull in pixels, or null (behind the camera). */
export function hullOf(camera,fov,view,pose,kind){
  // (The camera's up is the way it is held, not square to where it looks: made so.)
  const F=camera.forward,u=camera.up,uf=u[0]*F[0]+u[1]*F[1]+u[2]*F[2],q=u.map((v,i)=>v-uf*F[i]),ul=Math.hypot(...q),U=q.map(v=>v/ul);
  const s=SIZE[kind]??SIZE.car,R=[F[1]*U[2]-F[2]*U[1],F[2]*U[0]-F[0]*U[2],F[0]*U[1]-F[1]*U[0]],k=view.w/2/Math.tan(fov/2);
  const fx=Math.sin(pose.heading),fz=-Math.cos(pose.heading),pts=[];
  for(const i of [-1,1])for(const j of [-1,1])for(const y of [0,s.h]){
    const p=[pose.x+fx*i*s.l/2-fz*j*s.w/2-camera.position[0],(pose.y??0)+y-camera.position[1],pose.z+fz*i*s.l/2+fx*j*s.w/2-camera.position[2]],dot=a=>a[0]*p[0]+a[1]*p[1]+a[2]*p[2],d=dot(F);
    if(d<.3)return null;
    pts.push({x:view.w/2+dot(R)/d*k,y:view.h/2-dot(U)/d*k});
  }
  pts.sort((a,b)=>a.x-b.x||a.y-b.y);const cross=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x),half=ps=>{const o=[];for(const p of ps){while(o.length>1&&cross(o.at(-2),o.at(-1),p)<=0)o.pop();o.push(p)}o.pop();return o};
  return [...half(pts),...half(pts.slice().reverse())];
}
const inRect=(r,x,y)=>!!r&&x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
const inHull=(h,x,y)=>h.every((a,i)=>{const b=h[(i+1)%h.length];return (b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x)>=0});

/**
 * One view: `shown` and `gone` are the same picture with the road user drawn and not, `again` drawn once more (what
 * moves by itself, a flashing indicator, is in both differences and does not count). `panel`: what covers the picture.
 * @returns {{state:'seen'|'hidden'|'small'|'outside',share:number,height:number,pixels:number}}
 */
export function judgeView({shown,gone,again,hull,panel,kind}){
  const {w,h,channels:c}=shown,differ=(a,b,i)=>Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2])>24;
  let expected=0,pixels=0,top=h,bottom=-1;
  const xs=hull?hull.map(p=>p.x):[],ys=hull?hull.map(p=>p.y):[],pad=12;
  const box=hull?{x0:Math.max(0,Math.floor(Math.min(...xs))-pad),x1:Math.min(w,Math.ceil(Math.max(...xs))+pad),y0:Math.max(0,Math.floor(Math.min(...ys))-pad),y1:Math.min(h,Math.ceil(Math.max(...ys))+pad)}:null;
  if(box)for(let y=box.y0;y<box.y1;y++)for(let x=box.x0;x<box.x1;x++){
    if(inRect(panel,x,y))continue;
    if(inHull(hull,x+.5,y+.5))expected++;
    const i=(y*w+x)*c;if(differ(shown,gone,i)&&!differ(shown,again,i)){pixels++;if(y<top)top=y;if(y>bottom)bottom=y}
  }
  expected*=(SIZE[kind]??SIZE.car).fill;
  const share=expected?Math.min(1,pixels/expected):0,height=bottom<0?0:bottom-top+1;
  // (Nearly all of it out of the frame, or under the panel: outside this view, not hidden in it.)
  const whole=hull?hull.reduce((n,a,i)=>{const b=hull[(i+1)%hull.length];return n+a.x*b.y-b.x*a.y},0)/2*(SIZE[kind]??SIZE.car).fill:0;
  if(!expected||expected<whole*.25)return {state:'outside',share,height,pixels};
  if(whole&&Math.max(...ys)-Math.min(...ys)<SMALLEST[kind])return {state:'small',share,height,pixels};
  return {state:share<HIDDEN_SHARE?'hidden':height<SMALLEST[kind]?'small':'seen',share,height,pixels};
}

/**
 * A pause, from its first view, the looks its buttons give, and whether the app pins its marker (seconds, at the edge).
 * A road user outside the first view is a note when something leads to it (the marker, or a look that shows it).
 * @returns {{verdict:'ok'|'note'|'fault',why:string}}
 */
export function judgePause(first,looks,marker){
  if(first.state==='seen')return {verdict:'ok',why:'in the first view'};
  const by=looks.find(l=>l.state==='seen'),was={outside:'outside the first view',hidden:'hidden in the first view',small:'too small in the first view'}[first.state];
  if(by)return {verdict:'note',why:`${was}; ${by.look} shows it`};
  const best=looks.slice().sort((a,b)=>b.share-a.share).find(l=>l.state!=='outside');
  if(best)return {verdict:'fault',why:`${was}, and ${best.state==='small'?'too small':'hidden'} on ${best.look} (${Math.round(best.share*100)}% of it, ${best.height} px high)`};
  if(first.state==='outside'&&marker)return {verdict:'note',why:`${was}; only the marker leads to it`};
  return {verdict:'fault',why:`${was}${first.state==='hidden'?` (${Math.round(first.share*100)}% of it)`:''}, and no look shows it`};
}
