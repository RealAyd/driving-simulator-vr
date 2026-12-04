import type {Engine,Scene} from '../engine/babylon';
import {PerfProbe} from '../engine/perfProbe';

/** Whether the address asks for the frame-rate readout (`?perf=1`). */
export function perfOverlayWanted(search:string):boolean{
  return new URLSearchParams(search).get('perf')==='1';
}

/** What the readout shows, from numbers gathered over the last few seconds (pure: tested on its own). */
export interface PerfReading{
  fps:number;
  frameP50:number;
  frameP95:number;
  frameWorst:number;
  /** The render loop's own JavaScript time per frame (the simulation and the draw calls sent), p50 and p95. */
  jsP50:number;
  jsP95:number;
  drawCalls:number;
  activeMeshes:number;
  /** Pictures drawn per frame other than the screen (mirrors, rear camera, shadow map). */
  renderTargets:number;
  /** Device pixels per drawn pixel, and the size drawn. */
  scale:number;
  width:number;
  height:number;
}

export function formatPerf(r:PerfReading):string{
  const f=(n:number)=>n.toFixed(1);
  // (A frame interval well above its JavaScript time: the graphics processor, or the browser, is what is slow.)
  return [
    `${Math.round(r.fps)} fps  frame p50 ${f(r.frameP50)} p95 ${f(r.frameP95)} max ${f(r.frameWorst)} ms`,
    `JS p50 ${f(r.jsP50)} p95 ${f(r.jsP95)} ms`,
    `draws ${Math.round(r.drawCalls)}  meshes ${r.activeMeshes}  targets ${f(r.renderTargets)}`,
    `scale 1/${r.scale} ${r.width}x${r.height}`
  ].join('\n');
}

/**
 * A small diagnostics readout on the left, under the camera button (`?perf=1` only; nothing is shown otherwise), so a frame rate can be read
 * off a phone: frame times, the render loop's JavaScript time, draw calls, active meshes and render-target passes.
 */
export class PerfOverlay{
  private readonly el:HTMLElement;
  private readonly frames=new PerfProbe(240);
  private readonly js=new PerfProbe(240);
  private begun=0;
  private last=0;
  private targets=0;
  private targetFrames=0;
  private shownAt=0;
  /** Babylon's draw-call count for the frame being drawn (reset as each frame starts). */
  private drawCounter:{current:number}|null=null;
  private draws=0;

  constructor(private readonly engine:Engine,private readonly scene:Scene,private readonly scale:()=>number){
    this.el=document.createElement('pre');
    this.el.id='perf-overlay';
    this.el.setAttribute('aria-hidden','true');
    Object.assign(this.el.style,{position:'fixed',left:'max(10px,env(safe-area-inset-left))',top:'calc(max(8px,env(safe-area-inset-top)) + 112px)',zIndex:'60',margin:'0',
      padding:'3px 6px',font:'10px/1.3 ui-monospace,Menlo,monospace',color:'#e2e8f0',background:'rgba(0,0,0,.6)',borderRadius:'6px',pointerEvents:'none',whiteSpace:'pre'});
    document.body.appendChild(this.el);
    // Passes into anything other than the screen, counted where the engine binds them.
    const e=engine as unknown as {bindFramebuffer:(...a:unknown[])=>unknown};
    const bind=e.bindFramebuffer.bind(engine);
    e.bindFramebuffer=(...a:unknown[])=>{this.targets++;return bind(...a)};
    void import('@babylonjs/core/Instrumentation/sceneInstrumentation').then(({SceneInstrumentation})=>{
      this.drawCounter=new SceneInstrumentation(scene).drawCallsCounter;
    });
  }

  /** At the start of the render loop's callback. */
  begin():void{
    const now=performance.now();
    if(this.last)this.frames.record(now-this.last);
    this.last=now;this.begun=now;
  }

  /** At its end (after the scene is drawn). */
  end():void{
    const now=performance.now();
    this.js.record(now-this.begun);
    this.targetFrames++;
    this.draws+=this.drawCounter?.current??0;
    if(now-this.shownAt<500)return;
    this.shownAt=now;
    const f=this.frames.stats(),j=this.js.stats();
    this.el.textContent=formatPerf({fps:f.averageFps,frameP50:f.p50Ms,frameP95:f.p95Ms,frameWorst:f.worstMs,jsP50:j.p50Ms,jsP95:j.p95Ms,
      drawCalls:this.draws/Math.max(1,this.targetFrames),activeMeshes:this.scene.getActiveMeshes().length,renderTargets:this.targets/Math.max(1,this.targetFrames),
      scale:Math.round(this.scale()*100)/100,width:this.engine.getRenderWidth(),height:this.engine.getRenderHeight()});
    this.targets=0;this.draws=0;this.targetFrames=0;
  }
}
