// Types for bannedTurns.mjs (imported by the unit test).
import type {Location,Vec2} from '../../src/contracts';
import type {RouteLeg} from '../../src/test/route';
export interface Ban{id:number;kind:string;doubt?:string;when?:string;from:Vec2[];via:Vec2[];to:Vec2[]}
export declare function bansAt(place:Location,data:unknown):Ban[];
export declare function middleOf(legs:readonly RouteLeg[]):Vec2[];
export declare function bannedTurns(way:readonly Vec2[],bans:readonly Ban[]):{id:number;kind:string;s:number;x:number;z:number}[];
export declare function turnsFor(net:unknown,bans:readonly Ban[]):string[][];
