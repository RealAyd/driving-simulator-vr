import type {Vec2} from '../contracts';

/** Places (lamps, trees, posts) found by where they are: whether one is nearer than `d` metres (and is `also` so), `d` no more than `cell`. The same answer
 * as trying each of them; a town has thousands, asked about at every few metres of every street. */
export class Spots<T extends Vec2=Vec2>{
  private readonly cells=new Map<number,T[]>();
  constructor(private readonly cell:number,places:Iterable<T>=[]){for(const p of places)this.add(p)}
  add(p:T):void{
    const k=Math.floor(p.x/this.cell)*65537+Math.floor(p.z/this.cell),list=this.cells.get(k);
    if(list)list.push(p);else this.cells.set(k,[p]);
  }
  near(p:Vec2,d:number,also:(q:T)=>boolean=()=>true):boolean{
    const i=Math.floor(p.x/this.cell),j=Math.floor(p.z/this.cell);
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const list=this.cells.get((i+a)*65537+j+b);
      if(list)for(const q of list)if(Math.hypot(q.x-p.x,q.z-p.z)<d&&also(q))return true;
    }
    return false;
  }
}

export interface Box{x0:number;x1:number;z0:number;z1:number}
/** Things with a box round each (roads, mostly), found by where: the few whose box may be there, in their own order, for the caller to
 * look at as it would have looked at all of them. */
export class Boxes<T extends Box>{
  private readonly cells=new Map<number,number[]>();
  constructor(private readonly all:readonly T[],private readonly cell=50){
    all.forEach((b,n)=>this.each(b,k=>{const list=this.cells.get(k);if(list)list.push(n);else this.cells.set(k,[n])}));
  }
  private each({x0,x1,z0,z1}:Box,f:(k:number)=>void):void{
    const c=this.cell;
    for(let i=Math.floor(x0/c);i<=Math.floor(x1/c);i++)for(let j=Math.floor(z0/c);j<=Math.floor(z1/c);j++)f(i*65537+j);
  }
  at({x,z}:Vec2):T[]{
    const out:T[]=[];
    for(const n of this.cells.get(Math.floor(x/this.cell)*65537+Math.floor(z/this.cell))??[]){const b=this.all[n]!;if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)out.push(b)}
    return out;
  }
  /** Whether any may be there. */
  any(box:Box):boolean{
    for(let i=Math.floor(box.x0/this.cell);i<=Math.floor(box.x1/this.cell);i++)for(let j=Math.floor(box.z0/this.cell);j<=Math.floor(box.z1/this.cell);j++)
      for(const n of this.cells.get(i*65537+j)??[]){const b=this.all[n]!;if(box.x1>=b.x0&&box.x0<=b.x1&&box.z1>=b.z0&&box.z0<=b.z1)return true}
    return false;
  }
  over(box:Box):T[]{
    const found=new Set<number>();
    this.each(box,k=>{for(const n of this.cells.get(k)??[]){const b=this.all[n]!;if(box.x1>=b.x0&&box.x0<=b.x1&&box.z1>=b.z0&&box.z0<=b.z1)found.add(n)}});
    return [...found].sort((a,b)=>a-b).map(n=>this.all[n]!);
  }
}
