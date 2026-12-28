import type {Road} from '../contracts';
import closed from '../../content/closedEnds.json';

/**
 * Road ends closed to cars: bollards or a gate, only a path on, or nothing at all (content/closedEnds.json, by the map's way: `s` its start,
 * `e` its end; tools/centres/closed_ends.mjs). Our map has only the roads, so an end a few metres short of another road looks like a way on to it.
 */
const CLOSED=closed as Readonly<Record<string,string>>;

/** Whether the map says a road is closed to cars at its end (or its start). Of a way in several pieces, only its first piece has the way's start. */
export function closedEnd(road:Road,atEnd:boolean):boolean{
  const id=/-(\d{4,})(?:-(\w+))?$/.exec(road.id),ends=id&&CLOSED[id[1]!];
  return !!ends&&(id[2]===undefined||id[2]==='0'&&!atEnd)&&ends.includes(atEnd?'e':'s');
}
