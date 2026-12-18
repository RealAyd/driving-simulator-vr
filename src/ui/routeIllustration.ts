type Point={x:number;z:number};
type Street={centreline:readonly Point[]};
type Summary={route_id:string;line:[number,number][]};

export function drawRoute(canvas:HTMLCanvasElement,path:readonly Point[],roads:readonly Street[]=[]){
  const ctx=canvas.getContext('2d');
  if(!ctx||path.length<2)return false;
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const {x,z} of path){
    if(!Number.isFinite(x)||!Number.isFinite(z))return false;
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,z);bottom=Math.max(bottom,z);
  }
  const w=canvas.width,h=canvas.height,small=w===h;
  const scale=.82*Math.min(w/Math.max(1e-9,right-left),h/Math.max(1e-9,bottom-top));
  const X=(p:Point)=>w/2+(p.x-(left+right)/2)*scale;
  const Y=(p:Point)=>h/2+(p.z-(top+bottom)/2)*scale;
  ctx.fillStyle='#091520';ctx.fillRect(0,0,w,h);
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

// Only request visible rows. Share requests within a centre, never persist coordinates.
export function setupIllustrations(panel:HTMLElement){
  const allowed=()=>document.body.classList.contains('staging-admin');
  const pending=new Map<string,Promise<Summary[]>>();
  let generation=0;
  function reset(){
    generation++;panel.hidden=true;panel.replaceChildren();
  }
  async function show(label:string,make:()=>{path:readonly Point[]|null;roads:readonly Street[]}){
    reset();
    if(!allowed())return;
    const token=generation;
    try{
      const check=await fetch('/route-maps/config.js',{method:'HEAD',cache:'no-store',credentials:'same-origin'});
      if(!check.ok||!check.headers.get('content-type')?.includes('javascript')||!allowed()||token!==generation)return;
      const {path,roads}=make();
      if(!path||token!==generation)return;
      const canvas=document.createElement('canvas');canvas.width=900;canvas.height=360;
      if(!drawRoute(canvas,path,roads))return;
      canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label);
      const credit=document.createElement('small');credit.textContent='© OpenStreetMap contributors';
      panel.replaceChildren(canvas,credit);panel.hidden=false;
    }catch{/* The drive remains available even if the illustration cannot be drawn. */}
  }
  async function thumbnail(row:HTMLElement){
    const id=row.dataset.decisionRoute??row.dataset.mapRoute;
    if(!allowed()||!id||!/^[a-z0-9-]+-\d+$/.test(id))return;
    const key=id.replace(/-\d+$/,'');
    const slot=row.querySelector<HTMLElement>('.ico,.tile');
    if(!slot||slot.querySelector('canvas'))return;
    const epoch=accessEpoch;
    let request:Promise<Summary[]>|undefined=pending.get(key);
    if(!request){
      request=fetch('/route-maps/centres/'+key+'.json',{cache:'no-store',credentials:'same-origin'})
        .then(async res=>res.ok&&res.headers.get('content-type')?.includes('json')?(await res.json()).routes as Summary[]:[])
        .catch(()=>[]).finally(()=>{if(pending.get(key)===request)pending.delete(key)});
      pending.set(key,request);
    }
    const route=(await request)?.find((r:Summary)=>r.route_id===id);
    if((row.dataset.decisionRoute??row.dataset.mapRoute)!==id||slot.querySelector("canvas")||!route?.line?.length||!row.isConnected||!allowed()||epoch!==accessEpoch)return;
    const cos=Math.cos(route.line[0]![1]*Math.PI/180);
    const canvas=document.createElement('canvas');canvas.width=canvas.height=160;
    canvas.setAttribute('aria-hidden','true');
    if(drawRoute(canvas,route.line.map(([lon,lat])=>({x:lon*cos,z:-lat}))))slot.append(canvas);
  }
  let accessEpoch=0;
  const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting&&allowed()){
      observer?.unobserve(entry.target);
      void thumbnail(entry.target as HTMLElement).catch(()=>{});
    }
  });
  function watch(){
    observer?.disconnect();
    if(allowed())document.querySelectorAll('[data-decision-route],[data-map-route]').forEach(el=>observer?.observe(el));
  }
  let admin=allowed();
  new MutationObserver(()=>{
    if(admin===allowed())return;
    admin=allowed();accessEpoch++;pending.clear();
    if(!admin){
      reset();
      document.querySelectorAll('[data-decision-route] canvas,[data-map-route] canvas').forEach(c=>c.remove());
    }
    watch();
  }).observe(document.body,{attributes:true,attributeFilter:['class']});
  watch();
  return {reset,show,watch};
}
