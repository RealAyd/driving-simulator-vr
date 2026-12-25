import {describe,expect,it} from 'vitest';
import {CHALLENGES,challengesFor,SEVEN_CHALLENGE_ROUTES} from '../../tools/centres/challengeCount.mjs';
import {DECISION_ROUTES} from '../../src/decision/routes';

describe('challenges a route',()=>{
  it('eight, and seven only for the routes named by the owner\'s decision',()=>{
    expect(CHALLENGES).toBe(8);
    expect(SEVEN_CHALLENGE_ROUTES).toEqual(['borehamwood-london-1','poole-1','sunderland-1','armagh-1','arbroath-1','rotherham-1']);
    for(const id of SEVEN_CHALLENGE_ROUTES)expect(challengesFor(id)).toBe(7);
    expect(challengesFor('borehamwood-london-2')).toBe(8);
    expect(challengesFor('stafford-1')).toBe(8);
  });
  it('every route has the number its rule gives',()=>{
    // (Brentwood 1, the roundabouts pilot, has twelve.)
    for(const r of DECISION_ROUTES)expect(r.challenges.length,r.id).toBe(r.id==='brentwood-1'?12:challengesFor(r.id));
  });
});
