import type {Vec2} from '../contracts';

/** Places (lamps, trees, posts) found by where they are: whether one is nearer than `d` metres, `d` no more than `cell`. The same answer
 * as trying each of them; a town has thousands, asked about at every few metres of every street. */
export class Spots{
  private readonly cells=new Map<number,Vec2[]>();
  constructor(private readonly cell:number,places:Iterable<Vec2>=[]){for(const p of places)this.add(p)}
  add(p:Vec2):void{
    const k=Math.floor(p.x/this.cell)*65537+Math.floor(p.z/this.cell),list=this.cells.get(k);
    if(list)list.push(p);else this.cells.set(k,[p]);
  }
  near(p:Vec2,d:number):boolean{
    const i=Math.floor(p.x/this.cell),j=Math.floor(p.z/this.cell);
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const list=this.cells.get((i+a)*65537+j+b);
      if(list)for(const q of list)if(Math.hypot(q.x-p.x,q.z-p.z)<d)return true;
    }
    return false;
  }
}
