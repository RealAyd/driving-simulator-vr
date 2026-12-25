import type {AreaRequest} from '../generator/area';

/** The learner's test centre, kept on this device; for this visit where nothing can be kept (private browsing, no room). */
const KEY='dp-centre';
let visit:AreaRequest|null=null;

export function savedCentre():AreaRequest|null{
  if(visit)return visit;
  try{const v=JSON.parse(localStorage.getItem(KEY)??'null');return v&&typeof v.lat==='number'&&typeof v.lon==='number'&&typeof v.label==='string'?v:null}catch{return null}
}
export function saveCentre(r:AreaRequest):void{
  try{localStorage.setItem(KEY,JSON.stringify(r));visit=null}catch{visit=r}
}
