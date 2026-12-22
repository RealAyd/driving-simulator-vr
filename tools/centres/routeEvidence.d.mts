// Types for routeEvidence.mjs (imported by tests/unit/routeEvidence.test.ts).
export declare const NEW_BAR:{share:number;known:number};
export interface EvidenceEntry{share:number;known:number|null;challenges:string[]}
export declare function evidenceEntry(r:{share:number;known:number|null;challenges:Record<string,unknown>}):EvidenceEntry;
export declare function belowNewBar(share:number,known:number|null):string[];
export declare function roadKey(name:string):string;
export declare function sameRoad(source:string,map:string):boolean;
