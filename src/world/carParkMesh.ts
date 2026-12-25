import {Color3,CreateCylinder,CreateGround,DynamicTexture,Mesh,StandardMaterial,TransformNode,VertexData,type Scene} from '../engine/babylon';
import type {Bay,Location,Vec2} from '../contracts';
import {bayFrame,bayLines,fromBay} from './carPark';
import {roadWords} from './roadWords';

/**
 * A car park's markings and the practice bay's highlight. The lines are flat quads a little above the tarmac (well
 * clear of it, so they never flicker into it at a distance), merged into one mesh per material by buildWorld.
 */

/** Paint heights above the carriageway (m): the practice bay's green under the lines. */
const LINE_Y=.012,FILL_Y=.008,LINE_WIDTH=.1;

/** A flat quad between two points, `width` across. */
function strip(name:string,a:Vec2,b:Vec2,width:number,y:number,scene:Scene):Mesh{
  const len=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/len,uz=(b.z-a.z)/len,rx=-uz*width/2,rz=ux*width/2;
  // (The line runs on half its width past each end, so the corners of a bay are square.)
  const ex=ux*width/2,ez=uz*width/2;
  const p=[[a.x-ex-rx,a.z-ez-rz],[a.x-ex+rx,a.z-ez+rz],[b.x+ex+rx,b.z+ez+rz],[b.x+ex-rx,b.z+ez-rz]];
  const mesh=new Mesh(name,scene),data=new VertexData();
  data.positions=p.flatMap(([x,z])=>[x!,y,z!]);
  data.indices=[0,2,1,0,3,2];
  data.normals=[0,1,0,0,1,0,0,1,0,0,1,0];
  data.uvs=[0,0,1,0,1,1,0,1];
  data.applyToMesh(mesh);
  return mesh;
}

/** The wheelchair sign painted in a blue badge bay (white on the tarmac, drawn once). */
function wheelchairMaterial(scene:Scene):StandardMaterial{
  const tex=new DynamicTexture('bay-wheelchair',{width:256,height:256},scene,true);
  const c=tex.getContext() as unknown as CanvasRenderingContext2D;
  c.clearRect(0,0,256,256);
  c.strokeStyle=c.fillStyle='#f2f2ee';c.lineWidth=18;c.lineCap='round';c.lineJoin='round';
  c.beginPath();c.arc(112,40,20,0,Math.PI*2);c.fill();
  c.beginPath();c.moveTo(104,78);c.lineTo(112,150);c.lineTo(176,150);c.lineTo(200,210);c.stroke();
  c.beginPath();c.moveTo(108,104);c.lineTo(160,104);c.stroke();
  c.lineWidth=14;c.beginPath();c.arc(116,172,52,Math.PI*.15,Math.PI*1.55);c.stroke();
  tex.update(true);tex.hasAlpha=true;
  const m=new StandardMaterial('bay-wheelchair',scene);
  m.diffuseTexture=tex;m.useAlphaFromDiffuseTexture=true;m.specularColor=new Color3(0,0,0);m.emissiveColor=new Color3(.25,.25,.25);
  m.freeze();
  return m;
}

/** The car park's lines (for the road paint material) and its painted signs (with their own material). */
export function carParkMarkings(scene:Scene,location:Location):{lines:Mesh[];signs:Mesh[]}{
  if(location.bays.length===0)return {lines:[],signs:[]};
  const lines=bayLines(location.bays).map(([a,b],i)=>strip(`bay-line-${i}`,a,b,LINE_WIDTH,LINE_Y,scene));
  const disabled=location.bays.filter(b=>b.kind==='disabled');
  const signs:Mesh[]=[];
  if(disabled.length){
    const mat=wheelchairMaterial(scene);
    for(const bay of disabled){
      // Read from the aisle: its top towards the back of the bay.
      const f=bayFrame(bay),c=fromBay(f,bay.depth*.55,0);
      const g=roadWords(`bay-sign-${bay.id}`,{width:1.5,height:1.5},c,bay.headingDeg*Math.PI/180,LINE_Y,scene);
      g.material=mat;
      signs.push(g);
    }
  }
  return {lines,signs};
}

/**
 * The bay to park in, in practice: a green fill inside its lines and a green pin over where to stop (reversing in)
 * or where to turn (driving in). Shown while the drill asks for it.
 */
/** How far the pin is raised (metres) with the car this far from it (middle to pin): on the ground from afar, over the roof before
 * the car's front is under it, so it never stands in the car. */
const PIN_LIFT=1.7,PIN_LOW_FROM=7,PIN_HIGH_AT=2.7;
export function pinLift(away:number):number{const k=Math.max(0,Math.min(1,(PIN_LOW_FROM-away)/(PIN_LOW_FROM-PIN_HIGH_AT)));return PIN_LIFT*k*k*(3-2*k)}
/** The bay park phases with the pin still to be driven to; after them it is out of the way. */
const PIN_PHASES:ReadonlySet<string>=new Set(['start','approach','in']);
/** Gone past the pin: this near it once, and now this much further off (metres). */
const PIN_REACHED=2,PIN_LEFT=1.2;

export class BayHighlight{
  private readonly root:TransformNode;
  private readonly fill:Mesh;
  private readonly pin:TransformNode;
  private readonly fillMat:StandardMaterial;
  private shownAt=0;
  private nearest=Infinity;
  constructor(scene:Scene){
    this.root=new TransformNode('bay-highlight',scene);
    this.fillMat=new StandardMaterial('bay-highlight-fill',scene);
    this.fillMat.diffuseColor=new Color3(.15,.8,.38);this.fillMat.emissiveColor=new Color3(.1,.6,.28);
    this.fillMat.specularColor=new Color3(0,0,0);this.fillMat.alpha=.55;
    // (Drawn after the tarmac and pulled towards the camera a little, so it never flickers into it.)
    this.fillMat.zOffset=-2;this.fillMat.disableDepthWrite=true;
    this.fill=CreateGround('bay-highlight-fill',{width:1,height:1},scene);
    this.fill.material=this.fillMat;this.fill.parent=this.root;this.fill.isPickable=false;
    const pinMat=new StandardMaterial('bay-highlight-pin',scene);
    pinMat.diffuseColor=new Color3(.15,.8,.35);pinMat.emissiveColor=new Color3(.06,.42,.18);pinMat.specularColor=new Color3(.3,.3,.3);
    this.pin=new TransformNode('bay-highlight-pin',scene);this.pin.parent=this.root;
    const post=CreateCylinder('bay-pin-post',{diameter:.24,height:.8,tessellation:16},scene);
    post.position.y=.4+.55;post.parent=this.pin;post.material=pinMat;
    const tip=CreateCylinder('bay-pin-tip',{diameterTop:.62,diameterBottom:0,height:.55,tessellation:16},scene);
    tip.position.y=.275;tip.parent=this.pin;tip.material=pinMat;
    const cap=CreateCylinder('bay-pin-cap',{diameter:.62,height:.08,tessellation:16},scene);
    cap.position.y=.59;cap.parent=this.pin;cap.material=pinMat;
    for(const m of [post,tip,cap])m.isPickable=false;
    this.root.setEnabled(false);
  }
  show(bay:Bay|null,pinAt:Vec2|null=null):void{
    this.root.setEnabled(!!bay);
    if(!bay)return;
    this.fill.scaling.set(bay.width-LINE_WIDTH,1,bay.depth-LINE_WIDTH/2);
    this.fill.position.set(bay.position.x,FILL_Y,bay.position.z);
    this.fill.rotation.y=bay.headingDeg*Math.PI/180;
    this.pin.setEnabled(!!pinAt);
    if(pinAt)this.pin.position.set(pinAt.x,0,pinAt.z);
    this.nearest=Infinity;
    this.shownAt=performance.now();
  }
  /** The pin bobs gently, rises over the car as it comes, and goes once the car has been there; the green breathes a little. */
  update(car:Vec2,phase:string):void{
    if(!this.root.isEnabled())return;
    const at=this.pin.position,away=Math.hypot(car.x-at.x,car.z-at.z);
    this.nearest=Math.min(this.nearest,away);
    if(this.pin.isEnabled()&&(!PIN_PHASES.has(phase)||this.nearest<PIN_REACHED&&away>this.nearest+PIN_LEFT))this.pin.setEnabled(false);
    const t=(performance.now()-this.shownAt)/1000;
    this.pin.position.y=.5+pinLift(away)+.15*Math.sin(t*2.4);
    this.fillMat.alpha=.5+.08*Math.sin(t*2.4);
  }
  dispose():void{this.root.dispose(false,true)}
  get enabled():boolean{return this.root.isEnabled()}
  /** The pin's place and height, while it is shown. */
  get pinPlace():{x:number;y:number;z:number}|null{const p=this.pin.position;return this.pin.isEnabled()?{x:p.x,y:p.y,z:p.z}:null}
}
