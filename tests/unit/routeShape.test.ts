// The small drawings of the routes (tools/routes/shape.ts): each is the way the car drives, and says nothing of where on Earth it is.
import {describe,expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {BRENTWOOD_ROUTE_1} from '../../src/decision/routes/brentwoodRoute1';
import {fitted,shapeOf,SIDE,thinned} from '../../tools/routes/shape';
import {loadScene} from './decisionDrive';
// (Node's fs without its types: the app's tsconfig has none.)
const node=(m:string)=>import(/* @vite-ignore */ m);
const {readFileSync}=await node('node:fs'),{gunzipSync}=await node('node:zlib');

type P=[number,number];
const pairs=(shape:number[])=>Array.from({length:shape.length/2},(_,i):P=>[shape[2*i]!,shape[2*i+1]!]);
const toSegment=([x,y]:P,[ax,ay]:P,[bx,by]:P)=>{const l=(bx-ax)**2+(by-ay)**2||1e-9,t=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/l));return Math.hypot(ax+t*(bx-ax)-x,ay+t*(by-ay)-y)};
const off=(p:P,line:P[])=>Math.min(...line.slice(1).map((q,i)=>toSegment(p,line[i]!,q)));

describe('a route\'s drawing',()=>{
  it('fills a square, keeps its proportions and drops where it is',()=>{
    const line:P[]=[[5000,-900],[5400,-900],[5400,-700]];
    expect(fitted(line)).toEqual([0,50,SIDE,50,SIDE,150]);
    expect(fitted(line.map(([x,y]):P=>[x-9000,y+400]))).toEqual(fitted(line));
  });
  it('keeps the corners and leaves out what lies along the line',()=>{
    expect(thinned([[0,0],[10,.2],[20,0],[20,10],[20,20]],1)).toEqual([[0,0],[20,0],[20,20]]);
  });
  it('is the way the car drives, all of it',async()=>{
    const r=BRENTWOOD_ROUTE_1,scene=JSON.parse(gunzipSync(readFileSync(`public/scenes/${r.scene}.json.gz`)).toString());
    const shape=shapeOf(scene,{start:[r.start.x,r.start.z,r.start.headingDeg],through:r.through.map(p=>[p.x,p.z])})!;
    const {place,keepClear}=await loadScene(r),way=decisionPath(place,r,keepClear)!.map((p):P=>[p.x,p.z]);
    // (The way put on the same square, by its own size.)
    const drawn=pairs(shape),xs=way.map(p=>p[0]),ys=way.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),k=SIDE/Math.max(Math.max(...xs)-x0,Math.max(...ys)-y0);
    const mx=Math.min(...drawn.map(p=>p[0])),my=Math.min(...drawn.map(p=>p[1])),fit=way.map(([x,y]):P=>[mx+(x-x0)*k,my+(y-y0)*k]);
    expect(Math.max(...drawn.map(p=>off(p,fit)))).toBeLessThan(6);
    expect(Math.max(...fit.map(p=>off(p,drawn)))).toBeLessThan(14);
    expect(shape.length).toBeLessThan(200);
  });
  it('is none where the points cannot be reached',()=>{
    const r=BRENTWOOD_ROUTE_1,scene=JSON.parse(gunzipSync(readFileSync(`public/scenes/${r.scene}.json.gz`)).toString());
    expect(shapeOf(scene,{start:[r.start.x,r.start.z,r.start.headingDeg],through:[[9e5,9e5]]})).toBeNull();
  });
});
