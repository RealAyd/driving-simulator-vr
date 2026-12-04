/**
 * A learner for the bay parks, run inside the page each frame (the test's own round trips are too slow for the
 * pedals on a loaded machine): steering is the assistance; it works the pedals and the gear by keys, and looks by the
 * view keys, timed in the simulation's own seconds (on a slow machine the frames are few and far between): the door
 * mirrors before driving in, all round before each change of direction, over a shoulder now and then while reversing.
 * `window.__bayDriver.state()` reads where it is.
 */
export function installBayDriver(): void{
  type Fit={left:number;right:number;back:number;inside:number;angle:number};
  type M={phase:string;waiting:string;fit:Fit|null};
  const w=window as unknown as {__drivingPractice:{examiner():{phase:string;manoeuvre:M|null}|null;vehicle():{speed:number};gear():string;simTime():number};__bayDriver?:unknown};
  const d=w.__drivingPractice;
  const ALL_ROUND=['KeyQ','Digit1','Digit2','Digit3','KeyE'],LOOK=.8;
  let held:string|null=null,phase='',looked='',done=false,past=-99,fit:Fit|null=null,glance=0,glances=0,mirrors=false,stopped=0;
  const queue:string[]=[];let view:{code:string;until:number}|null=null;
  const key=(type:string,code:string)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}));
  // (The pedal held is pressed again each frame, as a held key repeats: the page lets go of every key when it loses
  // focus, and a slow machine is no reason for the car to stop.)
  const hold=(code:string|null)=>{if(held&&held!==code)key('keyup',held);if(code)window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,repeat:held===code}));held=code};
  const frame=()=>{
    if(done)return;
    const e=d.examiner(),m=e?.manoeuvre,s=d.vehicle().speed,a=Math.abs(s),gear=d.gear(),t=d.simTime();
    if(!m){if(phase){done=true;phase='done';hold(null);if(view)key('keyup',view.code);return}requestAnimationFrame(frame);return}
    // The looks, one view at a time.
    if(view&&t>=view.until){key('keyup',view.code);view=null}
    if(!view&&queue.length){view={code:queue.shift()!,until:t+LOOK};key('keydown',view.code)}
    const looking=!!view||queue.length>0;
    // Driving in: both door mirrors first (the one on the bay's side is asked for).
    if(m.phase==='in'&&!mirrors){mirrors=true;queue.push('Digit1','Digit3')}
    phase=m.phase;fit=m.fit;past=Number(/past (-?[\d.]+)/.exec(m.waiting??'')?.[1]??-99);
    // Directions: reversing in or out wants reverse gear; driving in, past the bay or away wants drive.
    const want=phase==='reverse'||phase==='out'?'reverse':'drive';
    let code:string|null=null;
    if(gear===want||a>=.05)stopped=t;
    if(gear!==want){
      code='KeyS';
      // (A moment at a standstill, a look all round, then the gear.)
      if(t-stopped<1||looking){}
      else if(looked!==phase){looked=phase;queue.push(...ALL_ROUND)}
      else{key('keydown','KeyX');key('keyup','KeyX')}
    }
    else switch(phase){
      case 'approach':code=past>4.2?'KeyS':a<1.2?'KeyW':null;break;
      case 'in':code=fit&&fit.back<.45?'KeyS':a<1.2?'KeyW':null;break;
      case 'reverse':code=fit&&fit.back<.4?'KeyS':a<.9?'KeyW':null;break;
      case 'out':code=fit&&fit.inside<-2.2?'KeyS':a<.9?'KeyW':null;break;
      case 'after':code=a<2?'KeyW':null;break;
    }
    hold(code);
    // While reversing: over a shoulder every 2 s, alternately.
    if(s<-.2&&t-glance>2&&!looking){glance=t;queue.push(glances++%2?'KeyE':'KeyQ')}
    requestAnimationFrame(frame);
  };
  w.__bayDriver={state:()=>({phase:done?'done':phase,past,fit,gear:d.gear()})};
  requestAnimationFrame(frame);
}
