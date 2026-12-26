// Runs in the page (questions.cjs --people): how much of someone a question is about can be seen in its picture, and how far they
// stand out. The street is drawn again with them painted one flat colour, without them, and they alone: `free`, the share of them
// that is seen; `px`, their height in the picture; `body` and `legs`, how far each half is from what is right behind it (CIELAB,
// lighter or darker counted with the hue; about 10 is plain to see); `by`, what stands before them, by its name in the scene.
window.__clear=(()=>{
  const PAINT=[255,0,255],ALONE=0x10000000;
  const d=()=>window.__drivingPractice.stillScene(),wait=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)});
  let paint=null;
  const lab=([r,g,b])=>{const l=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},R=l(r),G=l(g),B=l(b),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=f((.4124*R+.3576*G+.1805*B)/.9505),y=f(.2126*R+.7152*G+.0722*B),z=f((.0193*R+.1192*G+.9505*B)/1.089);return [116*y-16,500*(x-y),200*(y-z)]};
  const off=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  /** The nodes a road user is drawn by: a rigged person, one with a pram or a dog, or a cyclist. */
  function nodes(id){
    const {scene,people}=d(),own=`actor-${id}`,slot=people.animated?.slots.find(s=>s.owner===own),w=people.things?.of(own);
    const list=[slot?.node,w?.one.node,w?.gear.node,w?.gear.dog?.node,scene.getTransformNodeByName(own)].filter(Boolean);
    return {list,look:slot?people.animated.urls[slot.model].split('/').pop().replace('.glb',''):w?w.one.url.split('/').pop().replace('.glb','')+'+':'cyclist'};
  }
  /** One picture of the scene as it is now, its pixels. */
  function take(){
    const {scene}=d(),c=scene.getEngine().getRenderingCanvas(),clock=window.__clock,was=clock.drawing;
    clock.drawing=true;scene.render();
    const o=document.createElement('canvas');o.width=c.width;o.height=c.height;
    const g=o.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0);clock.drawing=was;
    return g.getImageData(0,0,c.width,c.height);
  }
  return async id=>{
    const {scene}=d(),{list,look}=nodes(id),mine=[...new Set(list.flatMap(n=>n.getChildMeshes(false)))].filter(m=>m.isEnabled()&&m.isVisible&&m.getTotalVertices()>0);
    if(!mine.length)return {id,look,none:true};
    if(!paint){const S=scene.materials.find(m=>m.getClassName()==='StandardMaterial').constructor;paint=new S('clear-paint',scene);paint.disableLighting=true;paint.emissiveColor.set(1,0,1);paint.fogEnabled=false;paint.backFaceCulling=false}
    const views=scene.activeCameras?.length?scene.activeCameras:[scene.activeCamera],had=mine.map(m=>({m,material:m.material,mask:m.layerMask,fog:m.applyFog})),masks=views.map(v=>v.layerMask);
    const as=take();
    for(const m of mine)m.isVisible=false;
    const without=take();
    for(const m of mine){m.isVisible=true;m.material=paint;m.applyFog=false}
    // (The paint's own program is made in the background.)
    for(let i=0;i<400;i++){take();if(mine.every(m=>m.isReady(true)))break;await wait()}
    const painted=take();
    for(const h of had)h.m.layerMask=ALONE;views.forEach(v=>{v.layerMask=ALONE});
    const alone=take();
    for(const h of had)h.m.isVisible=false;
    const empty=take();
    for(const h of had){h.m.isVisible=true;h.m.material=h.material;h.m.layerMask=h.mask;h.m.applyFog=h.fog}views.forEach((v,i)=>{v.layerMask=masks[i]});
    const W=as.width,H=as.height,at=(p,i)=>[p.data[i],p.data[i+1],p.data[i+2]],gap=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]);
    let whole=0,seen=0,top=H,foot=-1,left=W,right=-1,hidden=null;const cells=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=(y*W+x)*4;if(gap(at(alone,i),at(empty,i))<60)continue;
      // (How much of a pixel at an edge is theirs, alone and in the street: a small figure is mostly edge.)
      const part=(as,bare)=>{const a=at(as,i),b=at(bare,i);let n=0,m=0;for(let k=0;k<3;k++){n+=(a[k]-b[k])*(PAINT[k]-b[k]);m+=(PAINT[k]-b[k])**2}return Math.max(0,Math.min(1,n/m))},own=part(alone,empty),shown=Math.min(own,part(painted,without)),free=shown>own/2;
      whole+=own;seen+=shown;top=Math.min(top,y);foot=Math.max(foot,y);left=Math.min(left,x);right=Math.max(right,x);
      cells.push([x,y,i,free,own,shown]);
    }
    const scale=scene.getEngine().getRenderingCanvas().clientHeight/H,half=y=>(y-top)/(foot-top+1)<.52;
    const share=up=>{const c=cells.filter(c=>half(c[1])===up);return c.length?c.reduce((n,c)=>n+c[5],0)/c.reduce((n,c)=>n+c[4],0):0};
    /** A half of them as drawn, and what is behind it: the mean of the picture without them there and a little round it. */
    const stand=up=>{
      const c=cells.filter(c=>c[3]&&c[4]>.6&&half(c[1])===up);if(c.length<3)return null;
      const mean=l=>[0,1,2].map(k=>l.reduce((n,v)=>n+v[k],0)/l.length),own=mean(c.map(q=>lab(at(as,q[2])))),back=mean(c.map(q=>lab(at(without,q[2]))));
      return {off:Math.round(off(own,back)),own:own.map(Math.round),back:back.map(Math.round)};
    };
    // What stands before them: the first solid thing on the way to a few of the pixels not seen.
    const by={},hid=cells.filter(c=>!c[3]&&c[4]>.5);
    if(hid.length&&seen<whole*.9){
      const cam=views[0],off_=new Map();
      for(let k=0;k<12;k++){
        const c=hid[Math.floor((k+.5)*hid.length/12)],ray=scene.createPickingRay(c[0]/W*scene.getEngine().getRenderWidth(),c[1]/H*scene.getEngine().getRenderHeight(),null,cam);
        const far=Math.min(...list.map(n=>{const p=n.getAbsolutePosition(),o=ray.origin;return Math.hypot(p.x-o.x,p.z-o.z)}));
        const hit=scene.pickWithRay(ray,m=>!mine.includes(m)&&m.isEnabled()&&m.isVisible&&!/sky|cloud/.test(m.name));
        const name=hit?.hit&&hit.distance<far+.6?hit.pickedMesh.name.replace(/[-_]?\d+([-_]\d+)*$/,''):'?';
        by[name]=(by[name]??0)+1;off_.set(name,1);
      }
    }
    return {id,look,free:whole?Math.round(seen/whole*100)/100:0,upper:Math.round(share(true)*100)/100,lower:Math.round(share(false)*100)/100,px:whole?Math.round((foot-top+1)*scale):0,box:[left,top,right,foot].map(v=>Math.round(v*scale)),body:stand(true),legs:stand(false),...(Object.keys(by).length?{by}:{})};
  };
})();
