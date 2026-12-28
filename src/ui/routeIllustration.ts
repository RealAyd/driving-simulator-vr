import {fetchPacked} from '../assets/packed';

type Point={x:number;z:number};
type Street={centreline:readonly Point[]};

export function drawRoute(canvas:HTMLCanvasElement,path:readonly Point[],roads:readonly Street[]=[]){
  const ctx=canvas.getContext('2d');
  if(!ctx||path.length<2)return false;
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const {x,z} of path){
    if(!Number.isFinite(x)||!Number.isFinite(z))return false;
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,z);bottom=Math.max(bottom,z);
  }
  // (The larger one has the map's credit along its foot, a fifth of its height on a phone: the way stays clear of it.)
  const w=canvas.width,small=w===canvas.height,h=canvas.height-(small?0:76);
  const scale=.82*Math.min(w/Math.max(1e-9,right-left),h/Math.max(1e-9,bottom-top));
  const X=(p:Point)=>w/2+(p.x-(left+right)/2)*scale;
  const Y=(p:Point)=>h/2+(p.z-(top+bottom)/2)*scale;
  ctx.fillStyle='#091520';ctx.fillRect(0,0,w,canvas.height);
  ctx.lineCap='round';ctx.lineJoin='round';
  function trace(points:readonly Point[]){
    if(!points.length)return;
    ctx!.moveTo(X(points[0]!),Y(points[0]!));
    for(const p of points)ctx!.lineTo(X(p),Y(p));
  }
  ctx.beginPath();
  for(const road of roads)trace(road.centreline);
  ctx.strokeStyle='#304354';ctx.lineWidth=4;ctx.stroke();
  ctx.beginPath();trace(path);
  ctx.strokeStyle='#04131c';ctx.lineWidth=small?12:18;ctx.stroke();
  ctx.strokeStyle='#30e1bd';ctx.lineWidth=small?7:10;ctx.stroke();
  const start=path[0]!;
  ctx.beginPath();ctx.arc(X(start),Y(start),small?9:13,0,2*Math.PI);
  ctx.fillStyle='#ffac50';ctx.fill();ctx.strokeStyle='#07121e';ctx.lineWidth=4;ctx.stroke();
  return true;
}

/** Every set's way as a small drawing: whole steps of a square, north up, made with the app (tools/routes/shapes.mjs). */
interface Shapes{version:1;shapes:Record<string,number[]>}

/** The drawings of the routes: a small one in each row that names a set, a larger one with its streets before the drive. */
export function setupIllustrations(panel:HTMLElement){
  function reset(){panel.hidden=true;panel.replaceChildren()}
  function show(label:string,{path,roads}:{path:readonly Point[]|null;roads:readonly Street[]}){
    reset();
    const canvas=document.createElement('canvas');canvas.width=900;canvas.height=360;
    if(!path||!drawRoute(canvas,path,roads))return;
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label);
    const credit=document.createElement('small');credit.textContent='© OpenStreetMap contributors';
    panel.replaceChildren(canvas,credit);panel.hidden=false;
  }
  let asked:Promise<Shapes|null>|null=null;
  // (Without them, no connection or a build with none, a row keeps its icon; the next row seen asks again.)
  const shapes=()=>asked??=fetchPacked<Shapes>('routes/shapes.json.gz',fetch.bind(globalThis),{cache:'no-cache'}).then(s=>{if(s?.version!==1)asked=null;return asked&&s});
  const named=(row:HTMLElement)=>row.dataset['decisionRoute']??row.dataset['mapRoute'];
  async function thumbnail(row:HTMLElement){
    const id=named(row),slot=row.querySelector<HTMLElement>('.ico,.tile');
    if(!id||!slot||slot.querySelector('canvas'))return;
    const shape=(await shapes())?.shapes[id];
    // (Another set, or drawn, meanwhile.)
    if(!shape||named(row)!==id||slot.querySelector('canvas'))return;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=160;canvas.setAttribute('aria-hidden','true');
    if(drawRoute(canvas,Array.from({length:shape.length/2},(_,i)=>({x:shape[2*i]!,z:shape[2*i+1]!}))))slot.append(canvas);
  }
  // (Drawn as a row comes into view: there are hundreds.)
  const seen=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){seen?.unobserve(e.target);void thumbnail(e.target as HTMLElement)}
  });
  /** The rows there are now: called whenever some are added, or name another set. */
  function watch(){
    seen?.disconnect();
    for(const row of document.querySelectorAll('[data-decision-route],[data-map-route]'))seen?.observe(row);
  }
  return {reset,show,watch};
}
