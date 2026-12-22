import {Color3,Color4,CreateBox,CreateCapsule,CreateCylinder,CreateDisc,CreateGround,CreateSphere,EngineStore,FreeCamera,HemisphericLight,Mesh,Scene,StandardMaterial,
  TransformNode,Vector3,VertexData,Viewport,type Engine} from '../engine/babylon';
import {BEHIND_EYE} from '../cockpit/behindView';
import {CAR,LAYOUTS,poseAt,timeline,travel,type Aspect,type Demo,type DemoFrame,type Layout,type LookAt,type Paint,type Pose} from './demos';

/**
 * The 3D demonstration of a guide: a small made-up place drawn on the simulator's own canvas, with a car that carries
 * out the guide's steps (demos.ts says what each step shows). Its own scene on the same engine: while a guide is open
 * the render loop draws this instead of the drive, and nothing of the drive (the learner's car, its physics, the
 * marking) is touched. Seen from behind the car by default, from the same spot as the drive's behind view.
 */
export type GuideView='behind'|'above'|'seat';
export const GUIDE_VIEWS:readonly GuideView[]=['behind','above','seat'];

const RAD=Math.PI/180;
const PAINT:Record<Paint,{colour:string;y:number}>={pavement:{colour:'#9ca3af',y:.05},tarmac:{colour:'#3f444d',y:.08},bay:{colour:'#15803d',y:.09},white:{colour:'#f8fafc',y:.1},island:{colour:'#4d7c0f',y:.12}};
/** Where each look points from the driver (degrees clockwise from straight ahead) and how wide it is. */
const LOOK:Record<LookAt,{at:number;wide:number;reach:number}>={ahead:{at:0,wide:50,reach:16},left:{at:-80,wide:60,reach:16},right:{at:80,wide:60,reach:16},
  interior:{at:180,wide:22,reach:18},'left-door':{at:-162,wide:26,reach:16},'right-door':{at:162,wide:26,reach:16},'left-shoulder':{at:-112,wide:50,reach:9},'right-shoulder':{at:112,wide:50,reach:9}};
const LAMPS:Record<Aspect,readonly boolean[]>={red:[true,false,false],'red-amber':[true,true,false],green:[false,false,true],amber:[false,true,false]};
/** How fast the demonstration's car goes (m/s): forwards, and in reverse. */
const SPEED=7,REVERSE=2.2;

interface CarMesh{node:TransformNode;left:StandardMaterial;right:StandardMaterial;brake:StandardMaterial;body:Mesh[]}

export class GuideStage{
  private scene:Scene|null=null;
  private camera:FreeCamera|null=null;
  private frames:DemoFrame[]=[];
  private car:CarMesh|null=null;
  private actors=new Map<string,TransformNode>();
  private looks=new Map<LookAt,Mesh>();
  private lamps:StandardMaterial[][]=[];
  private index=0;
  private t=1;
  private duration=1;
  private clock=0;
  private yaw=0;
  private north=0;
  private pose:Pose={x:0,z:0,h:0};
  view:GuideView='behind';
  /** Called when a step has finished playing. */
  onDone:()=>void=()=>{};

  constructor(private readonly engine:Engine,private readonly mainScene:Scene){}

  get active(){return !!this.scene}
  get playing(){return this.t<1}
  get step(){return this.index}

  /** Builds the place for a demonstration and stands the car at its start. */
  open(demo:Demo,stepIds:readonly string[]):void{
    this.close();
    // (Drawn sharp: this small place costs little, whatever the drive's own picture is scaled to.)
    this.scaling=this.engine.getHardwareScalingLevel();
    this.engine.setHardwareScalingLevel(1/Math.min(window.devicePixelRatio||1,2));
    const scene=new Scene(this.engine);
    // (Anything the drive builds meanwhile still goes to the drive's scene.)
    EngineStore._LastCreatedScene=this.mainScene;
    scene.useRightHandedSystem=true;
    scene.clearColor=new Color4(.62,.8,.93,1);
    scene.ambientColor=new Color3(1,1,1);
    const light=new HemisphericLight('guide-light',new Vector3(.3,1,.4),scene);
    light.intensity=1.05;light.groundColor=new Color3(.55,.55,.6);
    this.camera=new FreeCamera('guide-camera',new Vector3(0,BEHIND_EYE.y,BEHIND_EYE.z),scene);
    this.camera.minZ=.1;this.camera.maxZ=600;
    this.camera.fov=1;
    scene.activeCamera=this.camera;
    this.frame();
    this.scene=scene;
    const layout:Layout=LAYOUTS[demo.layout];
    const grass=CreateGround('guide-grass',{width:600,height:600},scene);
    grass.material=this.flat('#5b8c3a');
    for(const s of layout.shapes){
      const p=PAINT[s.paint];
      const m=s.kind==='rect'?CreateGround('guide-shape',{width:s.w,height:s.d},scene):CreateDisc('guide-shape',{radius:s.r,tessellation:48},scene);
      if(s.kind==='disc')m.rotation.x=-Math.PI/2;
      // (A disc a touch above the roads it lies over, so the two never flicker.)
      m.position.set(s.x,p.y+(s.kind==='disc'?.012:0),s.z);
      m.material=this.flat(p.colour);
    }
    for(const p of layout.parked??[])this.place(this.buildCar('#64748b').node,p);
    this.lamps=(layout.lights??[]).map(p=>this.buildLights(p));
    this.car=this.buildCar('#f1f5f9',true);
    this.looks=new Map((Object.keys(LOOK) as LookAt[]).map(k=>[k,this.buildLook(k)]));
    this.actors=new Map((demo.actors??[]).map(a=>[a.id,a.kind==='car'?this.buildCar(a.colour).node:this.buildPerson(a.colour,a.kind==='cyclist')]));
    this.frames=timeline(demo,stepIds);
    this.index=0;this.t=1;this.clock=0;
    this.yaw=this.north=demo.start.h;
    this.apply();
  }

  close():void{
    if(this.scene&&this.scaling!==null){this.engine.setHardwareScalingLevel(this.scaling);this.scaling=null}
    this.scene?.dispose();
    this.scene=null;this.camera=null;this.car=null;this.frames=[];this.actors.clear();this.looks.clear();this.lamps=[];
    EngineStore._LastCreatedScene=this.mainScene;
  }

  /** Goes to a step: played from the step before's end, or shown as it ends. */
  show(index:number,play:boolean):void{
    if(!this.frames.length)return;
    this.index=Math.max(0,Math.min(this.frames.length-1,index));
    const f=this.frames[this.index]!,step=f.step;
    const actorTime=Math.max(0,...Object.values(step.actors??{}).map(m=>travel(m)/11));
    const reversing=(step.moves??[]).some(m=>m.d<0);
    this.duration=Math.max(1.1,Math.min(7,Math.max(travel(step.moves)/(reversing?REVERSE:SPEED),actorTime,(step.looks?.length??0)*.9)));
    this.t=play?0:1;
    this.apply();
  }

  setView(view:GuideView):void{this.view=view;this.apply()}

  /** The part of the canvas not covered by the guide's sheet (fractions from the top left): the place is drawn there. */
  setRegion(x:number,y:number,w:number,h:number):void{
    this.region={x:Math.max(0,x),y:Math.max(0,y),w:Math.max(.1,Math.min(1,w)),h:Math.max(.1,Math.min(1,h))};
    this.frame();
  }
  private region={x:0,y:0,w:1,h:1};
  /** The drive's picture scale, put back on closing. */
  private scaling:number|null=null;
  private frame():void{
    const r=this.region;
    if(this.camera)this.camera.viewport=new Viewport(r.x,1-r.y-r.h,r.w,r.h);
  }

  /** One frame: moves the demonstration on and draws it. */
  render(dt:number):void{
    if(!this.scene)return;
    this.clock+=dt;
    if(this.t<1){
      this.t=Math.min(1,this.t+dt/this.duration);
      if(this.t>=1){this.apply(dt);this.scene.render();this.onDone();return}
    }
    this.apply(dt);
    this.scene.render();
  }

  /** For the tests: where things are now. */
  state(){
    const c=this.camera?.position,h=this.pose.h*RAD;
    const behind=c?(c.x-this.pose.x)*Math.sin(h)+(c.z-this.pose.z)*-Math.cos(h):0;
    return {active:this.active,view:this.view,step:this.index,playing:this.playing,car:{...this.pose},
      camera:c?{x:c.x,y:c.y,z:c.z}:null,
      /** How far behind the car the camera is (metres along its heading; negative: in front). */
      behindBy:-behind,
      signal:this.frames[this.index]?.to.signal??'off',lights:this.frames[this.index]?.to.lights??null};
  }

  private apply(dt=0):void{
    const f=this.frames[this.index];
    if(!f||!this.car||!this.camera)return;
    // (Easing in and out: the car pulls away and comes to rest, rather than jumping to speed.)
    const e=this.t<1?this.t*this.t*(3-2*this.t):1;
    this.pose=poseAt(f.from.car,f.step.moves,e);
    this.place(this.car.node,this.pose);
    for(const [id,node] of this.actors)this.place(node,poseAt(f.from.actors[id]!,f.step.actors?.[id],this.t));
    const lit=Math.floor(this.clock*2.6)%2===0,signal=f.to.signal;
    this.glow(this.car.left,signal==='left'&&lit?'#ffb020':'#3a2a05');
    this.glow(this.car.right,signal==='right'&&lit?'#ffb020':'#3a2a05');
    this.glow(this.car.brake,f.step.brake?'#ff2a1a':'#5a0d08');
    const looks=f.step.looks??[],now=this.t<1?looks[Math.min(looks.length-1,Math.floor(this.t*looks.length))]:undefined;
    for(const [k,m] of this.looks){
      const on=this.view!=='seat'&&(now?k===now:looks.includes(k));
      m.setEnabled(on);
      if(on)m.visibility=now?.55:.3;
    }
    const aspect=f.to.lights;
    for(const head of this.lamps)head.forEach((m,i)=>this.glow(m,aspect&&LAMPS[aspect][i]?['#ff2a1a','#ffb020','#22e06a'][i]!:'#1a1d22'));
    // The camera: behind the car (turning with it, a moment late), from above, or from the driver's seat.
    const k=dt?Math.min(1,dt*4):1;
    this.yaw+=((this.pose.h-this.yaw+540)%360-180)*k;
    // (From above the picture keeps the way it faced at the start, so a turn or a park reads as on a plan.)
    const yaw=(this.view==='seat'?this.pose.h:this.view==='above'?this.north:this.yaw)*RAD,fx=Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=Math.sin(yaw);
    const eye=this.view==='behind'?BEHIND_EYE:this.view==='above'?{x:0,y:27,z:5}:{x:.38,y:1.22,z:.1};
    this.camera.position.set(this.pose.x+rx*eye.x-fx*eye.z,eye.y,this.pose.z+rz*eye.x-fz*eye.z);
    const ahead=this.view==='seat'?30:this.view==='above'?1:6,height=this.view==='seat'?1:this.view==='above'?0:1;
    this.camera.setTarget(new Vector3(this.pose.x+rx*eye.x*(this.view==='seat'?1:0)+fx*ahead,height,this.pose.z+rz*eye.x*(this.view==='seat'?1:0)+fz*ahead));
    for(const m of this.car.body)m.setEnabled(this.view!=='seat');
  }

  private place(node:TransformNode,p:Pose):void{node.position.set(p.x,0,p.z);node.rotation.y=-p.h*RAD}

  private materials=new Map<string,StandardMaterial>();
  private material(colour:string,own=false):StandardMaterial{
    const kept=own?undefined:this.materials.get(colour);
    if(kept&&kept.getScene()===this.scene)return kept;
    const m=new StandardMaterial(`guide-${colour}`,this.scene!);
    m.diffuseColor=Color3.FromHexString(colour);m.specularColor=new Color3(0,0,0);
    m.emissiveColor=Color3.FromHexString(colour).scale(.25);
    m.backFaceCulling=false;
    if(!own)this.materials.set(colour,m);
    return m;
  }
  /** Paint on the ground: its own colour whatever way it faces the light. */
  private flat(colour:string):StandardMaterial{
    const m=this.material(`${colour}`,true);
    m.disableLighting=true;m.emissiveColor=Color3.FromHexString(colour);
    return m;
  }
  private glow(m:StandardMaterial,colour:string):void{
    const c=Color3.FromHexString(colour);
    if(!m.emissiveColor.equals(c)){m.emissiveColor=c;m.diffuseColor=c}
  }

  private box(name:string,parent:TransformNode,size:{w:number;h:number;d:number},at:{x:number;y:number;z:number},material:StandardMaterial):Mesh{
    const m=CreateBox(name,{width:size.w,height:size.h,depth:size.d},this.scene!);
    m.parent=parent;m.position.set(at.x,at.y,at.z);m.material=material;
    return m;
  }

  /** A simple car, its nose towards −z: a body, a cabin, wheels and lamps (the learner's car carries L plates' red). */
  private buildCar(colour:string,learner=false):CarMesh{
    const scene=this.scene!,node=new TransformNode('guide-car',scene),w=CAR.width,len=CAR.length;
    const paint=this.material(colour),glass=this.material('#1e293b'),tyre=this.material('#111827');
    const body=[this.box('guide-body',node,{w,h:.62,d:len},{x:0,y:.62,z:0},paint),this.box('guide-cabin',node,{w:w-.22,h:.5,d:len*.5},{x:0,y:1.18,z:.25},glass),
      this.box('guide-roof',node,{w:w-.26,h:.06,d:len*.46},{x:0,y:1.46,z:.25},paint)];
    for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
      const wheel=CreateCylinder('guide-wheel',{diameter:.64,height:.22,tessellation:16},scene);
      wheel.parent=node;wheel.rotation.z=Math.PI/2;wheel.position.set(x!*(w/2-.08),.32,z!*len*.31);wheel.material=tyre;
      body.push(wheel);
    }
    const left=this.material('#3a2a05',true),right=this.material('#3a2a05',true),brake=this.material('#5a0d08',true),head=this.material('#fff7d6',true);
    for(const z of [-1,1]){
      body.push(this.box('guide-ind',node,{w:.3,h:.16,d:.12},{x:-(w/2-.16),y:.8,z:z*(len/2)},left),this.box('guide-ind',node,{w:.3,h:.16,d:.12},{x:w/2-.16,y:.8,z:z*(len/2)},right));
    }
    body.push(this.box('guide-brake',node,{w:w-.8,h:.12,d:.1},{x:0,y:.82,z:len/2},brake),this.box('guide-head',node,{w:w-.8,h:.1,d:.1},{x:0,y:.74,z:-len/2},head));
    if(learner)body.push(this.box('guide-l',node,{w:.3,h:.3,d:.04},{x:0,y:.55,z:len/2+.03},this.material('#ffffff')),
      this.box('guide-l',node,{w:.3,h:.3,d:.04},{x:0,y:.55,z:-len/2-.03},this.material('#ffffff')));
    return {node,left,right,brake,body};
  }

  private buildPerson(colour:string,cyclist:boolean):TransformNode{
    const scene=this.scene!,node=new TransformNode('guide-person',scene);
    const body=CreateCapsule('guide-person-body',{height:1.7,radius:.26},scene);
    body.parent=node;body.position.y=cyclist?1.15:.85;body.material=this.material(colour);
    if(cyclist){
      this.box('guide-bike',node,{w:.08,h:.5,d:1.6},{x:0,y:.45,z:0},this.material('#111827'));
    }
    return node;
  }

  /** Traffic lights on a pole, facing the way the car comes from. */
  private buildLights(p:Pose):StandardMaterial[]{
    const scene=this.scene!,node=new TransformNode('guide-lights',scene);
    this.place(node,p);
    const dark=this.material('#1f2937');
    this.box('guide-pole',node,{w:.14,h:3.2,d:.14},{x:0,y:1.6,z:0},dark);
    this.box('guide-head',node,{w:.5,h:1.3,d:.3},{x:0,y:3.4,z:0},dark);
    return [3.82,3.4,2.98].map(y=>{
      const m=this.material('#1a1d22',true),lamp=CreateSphere('guide-lamp',{diameter:.34,segments:8},scene);
      lamp.parent=node;lamp.position.set(0,y,-.16);lamp.material=m;
      return m;
    });
  }

  /** Where a look reaches: a see-through wedge on the ground from the driver. */
  private buildLook(k:LookAt):Mesh{
    const {at,wide,reach}=LOOK[k],n=10,positions=[0,0,0],indices:number[]=[],normals=[0,1,0];
    for(let i=0;i<=n;i++){
      const a=(at-wide/2+wide*i/n)*RAD;
      positions.push(Math.sin(a)*reach,0,-Math.cos(a)*reach);normals.push(0,1,0);
      if(i)indices.push(0,i,i+1);
    }
    const m=new Mesh(`guide-look-${k}`,this.scene!);
    const data=new VertexData();
    data.positions=positions;data.indices=indices;data.normals=normals;
    data.applyToMesh(m);
    const mat=this.material('#22d3ee',true);
    mat.emissiveColor=Color3.FromHexString('#22d3ee');mat.disableLighting=true;
    m.material=mat;m.parent=this.car!.node;m.position.set(.38,.2,.1);m.visibility=.5;m.setEnabled(false);
    return m;
  }
}
