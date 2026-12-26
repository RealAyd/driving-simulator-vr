import type {PadLike} from './controllerInput';
import {handPad} from './handControllers';
import {yawOf} from './headOrientation';
import {Quaternion,Vector3,WebXRState,type Scene,type TransformNode,type WebXRDefaultExperience} from '../engine/babylon';

export interface XrSupport{
  available:boolean;
  reason:string;
}

/** Feature detection only; says nothing about comfort or performance. */
export async function detectXr(nav:Navigator=navigator):Promise<XrSupport>{
  const xr=(nav as Navigator&{xr?:{isSessionSupported(mode:string):Promise<boolean>}}).xr;
  if(!xr)return {available:false,reason:'WebXR is not available in this browser'};
  try{
    return (await xr.isSessionSupported('immersive-vr'))
      ?{available:true,reason:'immersive-vr supported'}
      :{available:false,reason:'This device does not offer immersive VR'};
  }catch(error){
    return {available:false,reason:`WebXR check failed: ${(error as Error).message}`};
  }
}

/**
 * Seated headset session. The XR camera is parented to the seat node, which
 * the app moves with the vehicle each frame; the headset only adds the
 * physical head pose. No forced head pitch or camera shake is applied.
 */
export class SeatedXr{
  private experience:WebXRDefaultExperience|null=null;
  /** The headset has been asked for: from the tap until it is left, or could not start (`active`: once it shows the picture). */
  wanted=false;
  onExit:()=>void=()=>{};
  /** The learner is away from the picture: the headset taken off, or its own menu over it; false once they are back, or have left. */
  onAway:(away:boolean)=>void=()=>{};

  constructor(private readonly scene:Scene,private readonly seatNode:TransformNode){}

  async enter():Promise<void>{
    this.wanted=true;
    try{await this.begin()}catch(error){this.wanted=false;throw error}
  }

  private async begin():Promise<void>{
    // WebXR code is loaded only when someone actually enters VR.
    const {WebXRDefaultExperience}=await import('@babylonjs/core/XR/webXRDefaultExperience');
    this.experience??=await WebXRDefaultExperience.CreateAsync(this.scene,{
      disableDefaultUI:true,
      disableTeleportation:true,
      disableNearInteraction:true,
      disablePointerSelection:true,
      // (Hands are not used, and their model, fetched from Babylon's own site, asks for materials this app does not carry:
      // it failed a few seconds into every drive in a headset, and the error ended the drive.)
      disableHandTracking:true,
      optionalFeatures:false
    });
    const base=this.experience.baseExperience;
    await base.enterXRAsync('immersive-vr','local');
    base.camera.parent=this.seatNode;
    base.camera.position.set(0,0,0);
    // (It takes the turn of the screen's camera in the world, which has the car's heading in it: with the car's own, twice over.)
    base.camera.rotationQuaternion.set(0,0,0,1);
    base.sessionManager.onXRSessionEnded.addOnce(()=>{this.wanted=false;this.onAway(false);this.onExit()});
    const session=base.sessionManager.session;
    session.addEventListener('visibilitychange',()=>this.onAway(session.visibilityState!=='visible'));
  }

  /** Makes where the head is now the driver's seat, and the way it points now straight ahead (up and down stay as they are). */
  recentre():void{
    if(!this.active)return;
    const {position,rotationQuaternion:turn}=this.experience!.baseExperience.camera,ahead=new Vector3(0,0,-1).applyRotationQuaternionInPlace(turn);
    position.set(0,0,0);
    // (Looking straight up or down, it points no way.)
    if(Math.hypot(ahead.x,ahead.z)>.1)Quaternion.RotationAxis(Vector3.Up(),yawOf(ahead)).multiplyToRef(turn,turn);
  }

  get active():boolean{
    return this.experience?.baseExperience.state===WebXRState.IN_XR;
  }

  /** The headset's own controllers, as a game controller (null: none, or not in the headset). */
  pad():PadLike|null{return this.active?handPad(this.experience!.baseExperience.sessionManager.session.inputSources):null}

  async exit():Promise<void>{
    if(this.active)await this.experience!.baseExperience.exitXRAsync();
  }

  dispose():void{
    this.experience?.dispose();
    this.experience=null;
  }
}
