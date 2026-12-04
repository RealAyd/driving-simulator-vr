/**
 * Rolling frame-time statistics. Frame pacing (p95, worst) matters more than
 * average FPS for comfort, especially in a headset.
 */
export interface PerfStats{
  frames:number;
  averageFps:number;
  p50Ms:number;
  p95Ms:number;
  worstMs:number;
}

export class PerfProbe{
  /** A ring of the last `capacity` samples (recorded every frame: nothing is moved or allocated). */
  private readonly samples:Float64Array;
  private next=0;
  private count=0;

  constructor(private readonly capacity=600){
    this.samples=new Float64Array(capacity);
  }

  record(frameMs:number):void{
    if(!(frameMs>0)||!Number.isFinite(frameMs))return;
    this.samples[this.next]=frameMs;
    this.next=(this.next+1)%this.capacity;
    if(this.count<this.capacity)this.count++;
  }

  stats():PerfStats{
    const n=this.count;
    if(n===0)return {frames:0,averageFps:0,p50Ms:0,p95Ms:0,worstMs:0};
    const sorted=this.samples.slice(0,n).sort();
    const at=(q:number)=>sorted[Math.min(n-1,Math.floor(q*(n-1)))]!;
    const mean=sorted.reduce((a,b)=>a+b,0)/n;
    return {frames:n,averageFps:1000/mean,p50Ms:at(.5),p95Ms:at(.95),worstMs:sorted[n-1]!};
  }

  reset():void{
    this.next=0;
    this.count=0;
  }
}
