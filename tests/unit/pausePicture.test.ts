import {describe,expect,it} from 'vitest';
import {hullOf,judgePause,judgeView,type Picture,type View} from '../../tools/centres/pausePicture.mjs';

const VIEW={w:844,h:390},FOV=95*Math.PI/180;
const blank=():Picture=>({w:VIEW.w,h:VIEW.h,channels:3,data:new Uint8Array(VIEW.w*VIEW.h*3)});
/** The picture with a rectangle painted on it (the part of the road user that shows). */
const paint=(x0:number,y0:number,x1:number,y1:number)=>{const p=blank();for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)p.data[(y*VIEW.w+x)*3]=200;return p};
const box=(x0:number,y0:number,x1:number,y1:number)=>[{x:x0,y:y0},{x:x1,y:y0},{x:x1,y:y1},{x:x0,y:y1}];
const view=(state:View['state'],look='right')=>({state,share:.1,height:9,pixels:50,look});

describe('can the learner see the road user a decision is about',()=>{
  it('places a road user in the picture as the app draws it, the camera held at a tilt',()=>{
    // (Borehamwood, the pedestrian across Stirling Court: drawn at about x 165 to 184, y 172 to 207.)
    const hull=hullOf({position:[239.6688,3.4461,-1.5888],forward:[-.05323,-.27747,-.95926],up:[.20496,.9765,.06659]},FOV,VIEW,{x:226.4188,z:-20.4745,heading:3.4871},'pedestrian')!;
    const x=hull.reduce((n,p)=>n+p.x,0)/hull.length,y=hull.reduce((n,p)=>n+p.y,0)/hull.length;
    expect(x).toBeGreaterThan(160);expect(x).toBeLessThan(190);
    expect(y).toBeGreaterThan(170);expect(y).toBeLessThan(210);
    // (Behind the camera: nowhere in it.)
    expect(hullOf({position:[0,3,0],forward:[0,0,-1],up:[0,1,0]},FOV,VIEW,{x:0,z:20,heading:0},'car')).toBeNull();
  });
  it('seen, hidden behind something, too small, outside the frame, under the panel',()=>{
    const hull=box(100,100,120,150),none=blank(),all=paint(103,100,117,150),v=(shown:Picture,more:object={})=>judgeView({shown,gone:none,again:shown,hull,panel:null,kind:'pedestrian',...more});
    expect(v(all).state).toBe('seen');
    expect(v(none).state).toBe('hidden');
    expect(v(paint(103,100,105,150)).state).toBe('hidden');
    // (Its head over a parked car's roof.)
    expect(v(paint(100,100,120,112)).state).toBe('small');
    expect(v(paint(100,100,104,108),{hull:box(100,100,104,108)}).state).toBe('small');
    expect(v(all,{hull:box(-60,100,-40,150)}).state).toBe('outside');
    expect(v(all,{panel:{x:90,y:90,w:60,h:80}}).state).toBe('outside');
    // (What changes by itself, a flashing indicator, is not the road user.)
    expect(v(all,{again:none}).state).toBe('hidden');
  });
  it('out of the first view is a note when a look or the marker leads to it; hidden once looked for is a fault',()=>{
    expect(judgePause(view('seen'),[],false).verdict).toBe('ok');
    expect(judgePause(view('outside'),[view('outside','left'),view('seen')],true)).toEqual({verdict:'note',why:'outside the first view; right shows it'});
    expect(judgePause(view('outside'),[view('hidden')],true).verdict).toBe('fault');
    expect(judgePause(view('outside'),[],true).verdict).toBe('note');
    expect(judgePause(view('outside'),[],false).verdict).toBe('fault');
    expect(judgePause(view('hidden'),[],true).verdict).toBe('fault');
  });
});
