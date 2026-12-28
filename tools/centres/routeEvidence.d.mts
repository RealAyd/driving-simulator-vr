// Types for routeEvidence.mjs (imported by tests/unit/routeEvidence.test.ts).
export declare const NEW_BAR:{share:number;known:number};
export interface EvidenceEntry{share:number;known:number|null;challenges:string[]}
export declare function evidenceEntry(r:{share:number;known:number|null;challenges:Record<string,unknown>}):EvidenceEntry;
export declare function belowNewBar(share:number,known:number|null,least?:number):string[];
export declare function roadKey(name:string):string;
export declare function sameRoad(source:string,map:string):boolean;
export declare function hasKind(name:string):boolean;
export interface EvidenceRoad{name:string;map?:{osm?:string;lat?:number;lon?:number}|null}
export interface MapRoad{id:string;name?:string;centreline:{x:number;z:number}[]}
export declare function evidenceRoads<P extends EvidenceRoad>(roads:readonly P[],mapRoads:readonly MapRoad[],at:(p:P)=>{x:number;z:number}|null):Map<string,P>;
