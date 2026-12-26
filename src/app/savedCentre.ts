import type {AreaRequest} from '../generator/area';
import {TEST_CENTRES} from '../ui/areaSearch';

/** The learner's test centre, kept on this device; for this visit where nothing can be kept (private browsing, no room). */
const KEY='dp-centre';
let visit:AreaRequest|null=null;
/** The name of a saved test centre that is no longer on the list. */
let gone='';

/** A test centre must still be on the list (a town or a postcode is never on it): one taken off is chosen again. */
const listed=(r:AreaRequest)=>{
  const name=r.centre??(/ test centre$/.test(r.label)?r.label.replace(/ test centre$/,''):null);
  if(!name||TEST_CENTRES.some(c=>c.name===name))return true;
  gone=name;
  try{localStorage.removeItem(KEY)}catch{/* not there next time either */}
  return false;
};
/** Where to look for another, once: the town of a saved centre that was taken off the list ('' when none was). */
export function goneTown():string{const t=gone.replace(/ \(.*$/,'');gone='';return t}

export function savedCentre():AreaRequest|null{
  if(visit)return visit;
  try{const v=JSON.parse(localStorage.getItem(KEY)??'null');return v&&typeof v.lat==='number'&&typeof v.lon==='number'&&typeof v.label==='string'&&listed(v)?v:null}catch{return null}
}
export function saveCentre(r:AreaRequest):void{
  try{localStorage.setItem(KEY,JSON.stringify(r));visit=null}catch{visit=r}
}
