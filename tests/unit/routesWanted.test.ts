import {describe,expect,it} from 'vitest';
import {HELD_ROUTES} from '../../src/decision/routes';
import {routesWanted} from './routesWanted';

describe('the routes a drive is asked for',()=>{
  it('are driven when they are held back too: Blyth 1 was passed without being driven',()=>{
    expect(HELD_ROUTES.has('blyth-1')).toBe(true);
    expect(routesWanted('blyth-1').map(r=>r.id)).toEqual(['blyth-1']);
    expect(routesWanted([...HELD_ROUTES].join(',')).length).toBe(HELD_ROUTES.size);
  });
  it('are none unless asked for, and an id no route has is an error',()=>{
    expect(routesWanted(undefined)).toEqual([]);
    expect(()=>routesWanted('morden-london-1,mordon-london-2')).toThrow('mordon-london-2');
  });
  it('by centre are those on offer',()=>{
    expect(routesWanted(undefined,'morden-london').length).toBeGreaterThan(1);
    expect(routesWanted(undefined,'blyth')).toEqual([]);
  });
});
