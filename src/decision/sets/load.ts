import {fetchArriving} from '../../assets/arriving';
import {fetchPacked} from '../../assets/packed';
import type {DecisionRoute} from '../route';
import {readMarking,readSet,type CentreFile,type MarkingBook,type SharedFile} from './form';
import {ALL_SETS,type SetEntry} from './index';

/** Before a failed file is asked for again (milliseconds). */
const AGAIN=600;

/** The sets' files as the app fetches them: a centre's when one of its sets is opened, each once a visit. */
export class SetLoader{
  private shared:Promise<SharedFile>|null=null;
  private readonly centres=new Map<string,Promise<DecisionRoute[]>>();
  constructor(private readonly fetcher:typeof fetch=fetchArriving,private readonly again=AGAIN){}

  private async file<T extends {version:number}>(name:string,init?:RequestInit):Promise<T>{
    for(let left=1;;left--){
      const f=await fetchPacked<T>(`routes/${name}.json.gz`,this.fetcher,init);
      if(f?.version===1)return f;
      if(!left)throw new Error(`Routes ${name} not loaded`);
      await new Promise(r=>setTimeout(r,this.again));
    }
  }
  private markings(init?:RequestInit):Promise<SharedFile>{
    return this.shared??=this.file<SharedFile>('markings',init).catch(e=>{this.shared=null;throw e});
  }
  private centre(key:string):Promise<DecisionRoute[]>{
    let c=this.centres.get(key);
    if(!c){c=this.read(key).catch(e=>{this.centres.delete(key);throw e});this.centres.set(key,c)}
    return c;
  }
  private async read(key:string):Promise<DecisionRoute[]>{
    const [file,first]=await Promise.all([this.file<CentreFile>(key),this.markings()]);
    let shared:MarkingBook=first;
    // (Markings kept by the browser from before the centre's file was changed: asked for afresh.)
    const known=(k:string)=>Object.hasOwn(file.own.markings,k)||Object.hasOwn(shared.markings,k);
    if(!file.sets.every(s=>s.challenges.every(c=>known(c.marking[0])))){this.shared=null;shared=await this.markings({cache:'reload'})}
    return file.sets.map(s=>readSet(s,c=>{
      const m=readMarking(file.own,c.marking)??readMarking(shared,c.marking);
      if(!m)throw new Error(`${s.id}: no marking ${c.marking[0]}`);
      return m;
    }));
  }
  /** The route a set is, ready to drive. */
  async route({id,key}:SetEntry):Promise<DecisionRoute>{
    const route=(await this.centre(key)).find(r=>r.id===id);
    if(!route)throw new Error(`No set ${id}`);
    return route;
  }
  /** Every route on a scene, the held ones too (gather.ts). */
  async onScene(scene:string):Promise<DecisionRoute[]>{
    const keys=new Set(ALL_SETS.filter(s=>s.scene===scene).map(s=>s.key));
    return (await Promise.all([...keys].map(k=>this.centre(k)))).flat().filter(r=>r.scene===scene);
  }
}
