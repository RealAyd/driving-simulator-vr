import type {Location,Road} from '../contracts';
import listed from '../../content/onewayStreets.json';
import {roadLength} from './roadParts';

/**
 * Streets that are one-way on the map and two-way in the files we have (content/onewayStreets.json, by the map's way): `on` the way the street is
 * drawn, `back` against it (oneway=-1, which the generator did not read: everyday cars drove them both ways). `back with <way>`: only where our
 * map has that way too (Fort William, Carmichael Way: our copy of the set's map has its two halves as one two-way road). Scenes made since have them right.
 */
const LISTED=listed as Readonly<Record<string,string>>;
const wayOf=(road:Road)=>/-(\d{4,})(?:-[^-]*)?$/.exec(road.id)?.[1]??'';

/** Makes the listed streets of a place one-way, turned round where that is against the way they are drawn, with all that lies on them. Once, as it opens. */
export function onewayStreets(location:Location):void{
  const has=new Set(location.roads.map(wayOf));
  for(const road of location.roads){
    const [how,,other]=(LISTED[wayOf(road)]??'').split(' ');
    if(!how||road.oneway||other&&!has.has(other))continue;
    const back=how==='back',long=roadLength(road),turned=(along:number)=>back?long-along:along;
    if(back){
      road.centreline=[...road.centreline].reverse();
      if(road.ends){const {start,end}=road.ends;road.ends={...(end?{start:end}:{}),...(start?{end:start}:{})}}
      if(road.splitter&&road.splitter!=='none')road.splitter=road.splitter==='none-at-start'?'none-at-end':'none-at-start';
      if(road.pavementProfile)road.pavementProfile=road.pavementProfile.map(p=>({...p,along:long-p.along,left:p.right,right:p.left})).reverse();
    }
    road.oneway=true;road.markings={...road.markings,centre:'none',centreFrom:0};
    for(const c of location.crossings)if(c.roadId===road.id)c.along=turned(c.along);
    for(const g of location.signals){
      // (Nobody comes to the lights the other way now.)
      g.stops=g.stops.filter(s=>s.roadId!==road.id||s.dir===(back?-1:1));
      for(const s of g.stops){if(s.roadId===road.id){s.along=turned(s.along);s.dir=1}for(const m of s.mapped??[])if(m.roadId===road.id)m.along=turned(m.along)}
      for(const s of g.studs??[])if(s.roadId===road.id)s.along=turned(s.along);
    }
  }
  location.signals=location.signals.filter(g=>g.stops.length);
}
