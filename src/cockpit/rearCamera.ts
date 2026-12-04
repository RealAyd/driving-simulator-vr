import {Color3,CreatePlane,FreeCamera,Frustum,Matrix,RenderTargetTexture,StandardMaterial,Vector3,type AbstractMesh,type Camera,type Mesh,type Scene,type TransformNode} from '../engine/babylon';
import {localToWorld,type Pose} from '../contracts';
import type {QualityProfile} from '../engine/quality';

/** Where the camera is on the car (car-local: x right, y up, z back): over the number plate, tilted down. */
const MOUNT={x:0,y:1.05,z:2.05},TILT=.5;
/** Wide, as a reversing camera is (degrees across), and its picture's shape. */
const FOV_ACROSS=110,ASPECT=16/9;
/** It sees the bay round the car, not the town. */
const RANGE=30;

/**
 * The reversing camera (parking in a bay, in reverse): a small picture on the right of the screen, as a car's
 * screen shows it (mirrored, as the door mirrors are). It costs a render of what is within 30 m behind the car, at a
 * small size, every other frame on a phone, and only while shown: in the raised view behind the car (the usual one
 * for the bay parks) the three mirrors are off, so it costs less than the mirrors do from the driver's seat.
 */
export class RearCamera{
  private readonly texture:RenderTargetTexture;
  private readonly camera:FreeCamera;
  /** The picture: a plane just in front of the main camera, drawn over everything. */
  private readonly screen:Mesh;
  private on=false;
  constructor(private readonly scene:Scene,private readonly view:Camera,carNode:TransformNode,quality:QualityProfile){
    const width=quality.id==='phone'?256:384,height=Math.round(width/ASPECT);
    this.texture=new RenderTargetTexture('rear-camera',{width,height},scene,false);
    this.texture.refreshRate=quality.id==='phone'?2:1;
    this.texture.uScale=-1;this.texture.uOffset=1;
    this.camera=new FreeCamera('rear-camera',Vector3.Zero(),scene);
    this.camera.inputs.clear();
    this.camera.minZ=.1;this.camera.maxZ=RANGE;
    const across=FOV_ACROSS*Math.PI/180,fov=2*Math.atan(Math.tan(across/2)/ASPECT);
    this.camera.fov=fov;
    this.camera.freezeProjectionMatrix(Matrix.PerspectiveFovRH(fov,ASPECT,this.camera.minZ,this.camera.maxZ));
    this.texture.activeCamera=this.camera;
    // (Its own list, culled to its view: given none, a render target draws the whole town.)
    const planes=Frustum.GetPlanes(Matrix.Identity());
    this.texture.getCustomRenderList=()=>{
      this.camera.getViewMatrix(true);
      Frustum.GetPlanesToRef(this.camera.getTransformationMatrix(),planes);
      const list:AbstractMesh[]=[];
      for(const mesh of scene.meshes)
        if(mesh.isEnabled()&&mesh.isVisible&&!mesh.name.startsWith('mirror-rear-camera')&&!mesh.isDescendantOf(carNode)&&(mesh.alwaysSelectAsActiveMesh||mesh.isInFrustum(planes)))list.push(mesh);
      return list;
    };
    const mat=new StandardMaterial('rear-camera-screen',scene);
    mat.disableLighting=true;mat.emissiveTexture=this.texture;mat.diffuseColor=Color3.Black();mat.backFaceCulling=false;
    // ("mirror-": the mirrors never draw it.)
    this.screen=CreatePlane('mirror-rear-camera-screen',{width:ASPECT,height:1},scene);
    this.screen.material=mat;this.screen.parent=view;this.screen.isPickable=false;
    // (Over the scene: its own rendering group, the depth cleared before it.)
    this.screen.renderingGroupId=3;
    // A dark frame round it, as a car's screen has (a child: shown and placed with it).
    const frameMat=new StandardMaterial('rear-camera-frame',scene);
    frameMat.disableLighting=true;frameMat.emissiveColor=new Color3(.04,.06,.1);frameMat.diffuseColor=Color3.Black();frameMat.backFaceCulling=false;
    const frame=CreatePlane('mirror-rear-camera-frame',{width:ASPECT+.08,height:1.08},scene);
    frame.material=frameMat;frame.parent=this.screen;frame.position.z=-.002;frame.renderingGroupId=3;frame.isPickable=false;
    this.screen.setEnabled(false);
  }

  /** Shown (and rendering) or not. */
  show(on:boolean):void{
    if(on===this.on)return;
    this.on=on;
    this.screen.setEnabled(on);
    const list=this.scene.customRenderTargets,i=list.indexOf(this.texture);
    if(on&&i<0)list.push(this.texture);
    if(!on&&i>=0)list.splice(i,1);
  }
  get shown():boolean{return this.on}

  /** Each rendered frame while shown: the camera on the car, the picture on the right under the top bar (clear of
   * the car in the middle and the pedals below). */
  update(car:Pose):void{
    if(!this.on)return;
    const p=localToWorld(car,MOUNT),back=localToWorld(car,{x:0,y:MOUNT.y-Math.tan(TILT)*4,z:MOUNT.z+4});
    this.camera.position.set(p.x,p.y,p.z);
    this.camera.setTarget(new Vector3(back.x,back.y,back.z));
    // At 1 m in front of the main camera (which looks down its -z), a quarter of the screen's height. (fovMode 1:
    // the main camera's angle is across the screen.)
    const aspect=this.scene.getEngine().getAspectRatio(this.view),t=Math.tan(this.view.fov/2);
    const half=this.view.fovMode===1?t/aspect:t,across=half*aspect,h=.5*half,w=h*ASPECT,gap=.03*half;
    this.screen.scaling.set(h,h,1);
    this.screen.position.set(across-w/2-gap,half-h/2-.32*half,-1);
  }
  dispose():void{this.show(false);this.screen.dispose(false,true);this.texture.dispose();this.camera.dispose()}
}
