// Types for routeEvidence.mjs (imported by tests/unit/routeEvidence.test.ts).
export declare const KIND_LABEL:Record<string,string>;
export declare const LABEL_ORDER:string[];
export declare const NEW_BAR:{share:number;known:number};
export interface EvidenceEntry{share:number;known:number|null;sourceKinds:string[];sourceCount:number;challenges:Record<string,{at:string;sources:number}>}
export declare function evidenceEntry(r:{share:number;known:number|null;sourceIds:Iterable<string>;sources:Array<{id:string;kind:string}>;challenges:Record<string,{at:string;sources:number}>}):EvidenceEntry;
export declare function belowNewBar(share:number,known:number|null):string[];
