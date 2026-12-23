// Types for pausePicture.mjs (imported by tests/unit/pausePicture.test.ts).
export interface Picture{w:number;h:number;channels:number;data:Uint8Array}
export type Kind='car'|'cyclist'|'pedestrian';
export interface View{state:'seen'|'hidden'|'small'|'outside';share:number;height:number;pixels:number}
export declare const HIDDEN_SHARE:number;
export declare const SMALLEST:Record<Kind,number>;
export declare function readPng(buf:Uint8Array):Picture;
export declare function hullOf(camera:{position:number[];forward:number[];up:number[]},fov:number,view:{w:number;h:number},pose:{x:number;y?:number;z:number;heading:number},kind:Kind):{x:number;y:number}[]|null;
export declare function judgeView(v:{shown:Picture;gone:Picture;again:Picture;hull:{x:number;y:number}[]|null;panel:{x:number;y:number;w:number;h:number}|null;kind:Kind}):View;
export declare function judgePause(first:View,looks:(View&{look:string})[],marker:boolean):{verdict:'ok'|'note'|'fault';why:string};
