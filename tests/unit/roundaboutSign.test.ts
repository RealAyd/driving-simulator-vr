import {expect,it} from 'vitest';
import {drawRoundaboutAhead} from '../../src/world/signageMesh';

// Diagram 510: the lowest of the three arrows lay on the red border, and past the sign's edge.
it('the three arrows of "roundabout ahead" are inside the white of the triangle',()=>{
  const W=172,black:Array<{x:number;y:number}>=[];let path:Array<{x:number;y:number}>=[];
  const ctx={fillStyle:'',strokeStyle:'',lineWidth:0,lineCap:'',
    beginPath(){path=[]},closePath(){},moveTo(x:number,y:number){path.push({x,y})},lineTo(x:number,y:number){path.push({x,y})},
    arc(cx:number,cy:number,r:number,a0:number,a1:number){for(let k=0;k<=12;k++){const a=a0+(a1-a0)*k/12;for(const e of [-.5,.5])path.push({x:cx+Math.cos(a)*(r+e*ctx.lineWidth),y:cy+Math.sin(a)*(r+e*ctx.lineWidth)})}},
    fill(){if(ctx.fillStyle==='#111')black.push(...path)},stroke(){if(ctx.strokeStyle==='#111')black.push(...path)}};
  drawRoundaboutAhead(ctx as unknown as CanvasRenderingContext2D,W,W);
  expect(black.length).toBeGreaterThan(9);
  // (The white: a triangle in a circle .72 of the sign's, so each side is .18 of its width from the middle.)
  for(const p of black)for(const a of [Math.PI/2,-Math.PI/6,-5*Math.PI/6])expect((p.x-W/2)*Math.cos(a)+(p.y-W/2)*Math.sin(a)).toBeLessThan(.18*W);
});
