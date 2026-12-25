import {Color3,CreateBox,CreatePlane,DynamicTexture,Matrix,Mesh,Ray,StandardMaterial,TransformNode,Vector3,type Scene} from '../engine/babylon';

/** UK L plate (learner): a red L on a white square, about 18 cm a side (drawn a little larger, to read at a distance). */
const SIZE=.24;

/** The body's outline in the car's own frame, whichever way the car is facing when it is measured. */
export function outlineOf(body:TransformNode,parent:TransformNode):{lo:Vector3;hi:Vector3;toLocal:Matrix}{
  parent.computeWorldMatrix(true);body.computeWorldMatrix(true);
  const toLocal=Matrix.Invert(parent.getWorldMatrix()),lo=new Vector3(Infinity,Infinity,Infinity),hi=new Vector3(-Infinity,-Infinity,-Infinity);
  // Part by part, from each one's own box: a box round the whole car along the map's axes grows as the car turns.
  for(const m of body.getChildMeshes(false)){
    if(!m.getTotalVertices())continue;
    const own=m.computeWorldMatrix(true).multiply(toLocal);
    for(const c of m.getBoundingInfo().boundingBox.vectors){const p=Vector3.TransformCoordinates(c,own);lo.minimizeInPlace(p);hi.maximizeInPlace(p)}
  }
  return {lo,hi,toLocal};
}

/** A plate that reads the right way round from its own end of the car: a plane's picture reads right from +Z only. */
export function plateFacing(end:'front'|'back',id:string,size:number,scene:Scene):Mesh{
  const plate=CreatePlane(`${id}-${end}`,{size,sideOrientation:Mesh.DOUBLESIDE},scene);
  if(end==='front')plate.rotation.y=Math.PI;
  plate.isPickable=false;
  return plate;
}

/** The roof box (metres), and its L plate's side. */
const BOX={width:.6,height:.24,depth:.32},BOX_L=.2;
/**
 * The driving school's roof box, its picture (as wide and high as its front) on the front and the back, each the right
 * way round. The L is painted on it: as a plate a few millimetres proud of the box, it went in and out of the box (a
 * kilometre from the map's middle, the rounding of what is drawn is a centimetre deep at the camera behind the car).
 */
export function roofBox(scene:Scene):Mesh{
  const box=CreateBox('l-roof-box',BOX,scene),uv:number[]=[];
  const at=box.getVerticesData('position')!,normal=box.getVerticesData('normal')!;
  for(let i=0;i<at.length;i+=3){
    const end=normal[i+2]!;
    // (The other sides: a plain spot of the picture.)
    if(Math.abs(end)>.5)uv.push(.5+Math.sign(end)*at[i]!/BOX.width,.5+at[i+1]!/BOX.height);else uv.push(.02,.5);
  }
  box.setVerticesData('uv',uv);
  box.isPickable=false;
  return box;
}

/**
 * L plates on the front and back of the learner's car body (as the law requires when a learner drives), at bumper
 * height, and a driving-school roof box with an L each way: placed on the body's own outline, so they suit whichever
 * car model is drawn. Children of `body`'s parent;
 * shown and hidden with the body by the caller.
 */
export function addLPlates(body:TransformNode):TransformNode{
  const scene=body.getScene(),parent=body.parent as TransformNode;
  const node=new TransformNode('l-plates',scene);
  node.parent=parent;
  const {lo,hi,toLocal}=outlineOf(body,parent);

  /** The plate's picture, drawn at `x`, `y` and `size` pixels a side. */
  const drawL=(ctx:CanvasRenderingContext2D,x:number,y:number,size:number)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(size/128,size/128);
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,128,128);
    ctx.strokeStyle='#b8bcc2';ctx.lineWidth=4;ctx.strokeRect(2,2,124,124);
    ctx.fillStyle='#d4141c';
    ctx.fillRect(38,18,22,92);ctx.fillRect(38,88,56,22);
    ctx.restore();
  };
  const texture=new DynamicTexture('l-plate-texture',{width:128,height:128},scene,true);
  drawL(texture.getContext() as CanvasRenderingContext2D,0,0,128);
  texture.update();
  const material=new StandardMaterial('l-plate',scene);
  material.diffuseTexture=texture;
  material.emissiveColor=new Color3(.35,.35,.35);
  material.specularColor=Color3.Black();

  // Bumper height (where the number plate was), just proud of each end.
  const y=lo.y+(hi.y-lo.y)*.36;
  for(const [end,z] of [['front',lo.z-.03],['back',hi.z+.03]] as const){
    const plate=plateFacing(end,'l-plate',SIZE,scene);
    plate.parent=node;
    plate.position.set((lo.x+hi.x)/2,y,z);
    plate.material=material;
  }
  // The roof box: white, a little behind the middle of the roof, an L facing forward and back.
  const roof=new StandardMaterial('l-roof-box',scene),W=640,H=Math.round(W*BOX.height/BOX.width),side=W*BOX_L/BOX.width;
  const picture=(id:string,ground:string)=>{
    const t=new DynamicTexture(id,{width:W,height:H},scene,true),ctx=t.getContext() as CanvasRenderingContext2D;
    ctx.fillStyle=ground;ctx.fillRect(0,0,W,H);drawL(ctx,(W-side)/2,(H-side)/2,side);t.update();
    return t;
  };
  roof.diffuseTexture=picture('l-roof-texture','#f2f2f0');
  // (The L's own part a little lit, as the plates are: it reads in the shade.)
  const lit=picture('l-roof-lit','#000000');lit.level=.35;roof.emissiveTexture=lit;
  roof.specularColor=new Color3(.2,.2,.2);
  const box=roofBox(scene);
  box.parent=node;box.material=roof;
  const zMid=(lo.z+hi.z)/2,xMid=(lo.x+hi.x)/2;
  // On the roof itself (straight down onto the body; an aerial can stand above it), else the top of the outline.
  const toWorld=parent.getWorldMatrix(),top=Vector3.TransformCoordinates(new Vector3(xMid,hi.y+1,zMid),toWorld);
  const down=Vector3.TransformNormal(new Vector3(0,-1,0),toWorld).normalize();
  let roofY=hi.y;
  const hits=body.getChildMeshes(false).map(m=>new Ray(top,down,10).intersectsMesh(m as Mesh)).filter(h=>h.hit&&h.pickedPoint);
  if(hits.length){
    const nearest=hits.reduce((a,b)=>a.distance<b.distance?a:b);
    roofY=Vector3.TransformCoordinates(nearest.pickedPoint!,toLocal).y;
  }
  box.position.set(xMid,roofY+.11,zMid);
  return node;
}
