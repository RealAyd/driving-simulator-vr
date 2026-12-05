import {expect,it} from 'vitest';
import {PerfProbe} from '../../src/engine/perfProbe';
import {formatPerf,perfOverlayWanted} from '../../src/ui/perfOverlay';

it('the frame-rate readout is shown only when the address asks for it',()=>{
  expect(perfOverlayWanted('')).toBe(false);
  expect(perfOverlayWanted('?shadows=1')).toBe(false);
  expect(perfOverlayWanted('?perf=1')).toBe(true);
  expect(perfOverlayWanted('?time=day&perf=1')).toBe(true);
});

it('reads frame rate, frame times, JavaScript time, draws, meshes, render targets and the picture size',()=>{
  const text=formatPerf({fps:59.6,frameP50:16.7,frameP95:18.04,frameWorst:33.3,jsP50:6.2,jsP95:9.9,drawCalls:241.4,activeMeshes:312,renderTargets:1.5,scale:2,width:1398,height:645});
  expect(text).toBe('60 fps  frame p50 16.7 p95 18.0 max 33.3 ms\nJS p50 6.2 p95 9.9 ms\ndraws 241  meshes 312  targets 1.5\nscale 1/2 1398x645');
});

it('frame statistics keep the latest samples only',()=>{
  const p=new PerfProbe(4);
  for(const ms of [100,100,10,20,30,40])p.record(ms);
  const s=p.stats();
  expect(s.frames).toBe(4);
  expect(s.worstMs).toBe(40);
  expect(s.p50Ms).toBe(20);
  expect(s.averageFps).toBeCloseTo(1000/25);
  p.reset();
  expect(p.stats().frames).toBe(0);
});
