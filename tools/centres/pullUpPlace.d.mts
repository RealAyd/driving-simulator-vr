// Types for pullUpPlace.mjs (imported by tests/unit/pullUpPlace.test.ts).
import type {Location,Vec2} from '../../src/contracts';
import type {ChallengeDef} from '../../src/decision/route';
export declare const JUNCTION_CLEAR:number;
export declare const KERB_MOST:number;
export declare const BUS_STOP_CLEAR:number;
export declare const TOO_FAST:number;
export declare const ROOM_LEFT:number;
export interface PullUpPlace{kerb:number;mph:number|null;room:number;road:string;beside:string|null;junctions:{road:string;side:'left'|'right';gap:number}[];busStops:{gap:number}[]}
export declare function pullUpPlace(place:Location,c:ChallengeDef,path?:readonly Vec2[]):PullUpPlace|null;
export declare function pullUpProblems(place:Location,c:ChallengeDef,path?:readonly Vec2[]):string[];
