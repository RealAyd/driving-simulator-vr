import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ABBOT_CAR,BLACK_CAR,HEATH_CAR,PASS_CAR,WEIR_CAR} from './colchesterRoute2Paths';

/**
 * Colchester route 2, Fingringhoe Road and Mersea Road: eight challenges from the test centre on Grange Way, left out
 * of the test centre on to Grange Way, left at the Whitehall Road mini-roundabout on to Old Heath Road, south by Old
 * Heath Road and Fingringhoe Road, pulling up and moving off on Fingringhoe Road, right into Weir Lane across the
 * oncoming traffic, right out of Weir Lane on to Blackheath, north up Mersea Road over the zebra crossing by Stansted
 * Road, right at the Abbot's Road mini-roundabout, and home by Abbot's Road, Old Heath Road, Whitehall Road and Grange
 * Way. Chosen from the map and the published evidence (content/packs/colchester/ROUTES.md).
 * Scene colchester-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Old Heath Road to the right until there.)
  'whitehall-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(263.24,-931.49)},when:{actor:'heath-car',at:p(244.5,-950)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (In the junction: traffic coming up Fingringhoe Road, not the map, sets when the car gets there.)
  'weir-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(845.52,996.99)},when:{actor:'weir-car',at:p(841.7,1037.2)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Fingringhoe Road to turn right into Weir Lane.'}},
  // (At the line: the hedges on the corner hide Blackheath to the right until there.)
  'blackheath-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-546.61,1038.83)},when:{actor:'black-car',at:p(-578.1,1013.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Weir Lane.'}},
  'mersea-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-879.41,184.61)},when:{actor:'zebra-pedestrian',at:p(-876,157.3)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Mersea Road, the zebra crossing just ahead.'}},
  // (At the line: the houses on the corner hide Abbot's Road to the right until there.)
  'abbots-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-786.1,-767.56)},when:{actor:'abbot-car',at:p(-766.3,-786.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}}
};

export const COLCHESTER_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'colchester-2',
  title:'Colchester: Fingringhoe Road and Mersea Road',
  scene:'colchester-route-2',
  briefing:'Colchester, Fingringhoe Road and Mersea Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:508.44,z:-820.99,headingDeg:39.61},
  // The test centre's way out, Grange Way, Whitehall Road, the mini-roundabout, Old Heath Road over the Abbot's Road
  // mini-roundabout, Fingringhoe Road, Weir Lane, Blackheath, the Berechurch Hall Road mini-roundabout, Mersea Road,
  // the Abbot's Road mini-roundabout, Abbot's Road, the Old Heath Road mini-roundabout, Old Heath Road, Whitehall Road,
  // Grange Way and the way in.
  through:pts([[299.3,-791.1],[437.4,-489.6],[892.1,433.2],[68.1,1060.1],[-895.3,309.6],[-313.5,-721.9],[299.3,-791.1],[342.6,-978],
    [521.9,-927.9],[531.85,-839.9]]),
  // Pulled in to the kerb on Fingringhoe Road, on the straight after the bend (no side roads, and no cars parked along
  // it in the scene).
  shifts:[{from:p(689.13,230.94),to:p(718.44,236.95),left:.5}],
  actors:[
    // Along the Grange Way footway across the mouth of the way out, from the left.
    {id:'leave-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',path:pts([[555.5,-862],[554.9,-828]])},
    {id:'heath-car',name:'green car',colour:'#15803d',speed:9,path:pts(HEATH_CAR)},
    // Behind the car along Fingringhoe Road, to its pull-up, out round it and on.
    {id:'pass-car',name:'grey car',colour:'#555b63',speed:11,yields:true,path:pts(PASS_CAR)},
    {id:'weir-car',name:'red car',colour:'#b91c1c',speed:11,path:pts(WEIR_CAR)},
    {id:'black-car',name:'black car',colour:'#1f2328',speed:10,path:pts(BLACK_CAR)},
    // Waiting at the Mersea Road zebra on the left, then across in front of the car.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-877,157],[-867.4,159.8]])},
    {id:'abbot-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(ABBOT_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, left on to Grange Way',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(508.44,-820.99),
      starts:[{actor:'leave-pedestrian',at:p(508.44,-820.99),delay:0}],
      endAt:p(555.68,-870.61),
      // The way out and Grange Way both ways.
      quiet:[{x:556,z:-846,radius:16},{x:559,z:-820,radius:24},{x:558,z:-875,radius:24}],
      place:{
        line:{pause:{kind:'stop',at:p(547.85,-845.05)},when:{actor:'leave-pedestrian',at:p(555.3,-851)},frame:{yaw:30,pitch:30},
          state:'At the end of the test centre\'s way out, short of the footway.'},
        clear:{pause:{kind:'stop',at:p(547.85,-845.05)},when:{actor:'leave-pedestrian',at:p(555,-836)},frame:{yaw:-30,pitch:30},
          state:'Still at the end of the way out.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-left','signal-left','signal-right','give-way','go','horn'],
          // (The pedestrian is in full view from the seat: no look is needed to see them. The looks for the road come
          // once they are past.)
          neutral:['look-right','look-left'],
          rules:[
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Grange Way, and the pedestrian, know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'across-footway',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove across the footway in front of a pedestrian',
              message:'People on the footway have priority across a way out. The pedestrian walking along Grange Way was about to cross in front of you: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:{level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
              message:'Sounding the horn to hurry someone on the footway is aggressive and can startle them. Wait for them to pass.'}}
          ],
          accepted:[['signal-left','give-way'],['signal-left','look-left','give-way'],['look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the pedestrian walking along the footway from the left has priority across the way out.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go: turning left, you join the near lane of Grange Way, and its traffic comes from the right.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be coming the other way, or someone else on the footway.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The pedestrian was past and Grange Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left, then go: the pedestrian was past and Grange Way was clear.'
        }
      ]
    },
    {
      id:'whitehall-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Whitehall Road at the Old Heath Road mini-roundabout, left on to Old Heath Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(325.02,-959.14),
      // (Set going as the direction is given: paced to come down to the mini-roundabout as the car stops at the line,
      // whatever traffic held the car up on the way.)
      starts:[{actor:'heath-car',at:p(325.02,-959.14),delay:0}],
      endAt:p(256.26,-889.67),
      // The mini-roundabout, Old Heath Road to the right, where the green car comes from, and Old Heath Road south, where
      // it goes.
      quiet:[{x:251,z:-931,radius:18},{x:236,z:-975,radius:28},{x:222,z:-1020,radius:30},{x:256,z:-895,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(289.13,-938.35)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(263.24,-931.49)},when:{actor:'heath-car',at:p(244.5,-950)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(263.24,-931.49)},when:{actor:'heath-car',at:p(253.1,-904.6)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the mini-roundabout knows you are turning on to Old Heath Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming down Old Heath Road, on your right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming down Old Heath Road, on your right, was at the mini-roundabout, going on south across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming down Old Heath Road, on your right, was there first, going on across in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went across. Look right again, up Old Heath Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on down Old Heath Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the green car had gone on down Old Heath Road.'
        }
      ]
    },
    {
      id:'fingringhoe-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Fingringhoe Road, past the bend',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(624.3,219.29),
      starts:[{actor:'pass-car',at:p(624.3,219.29),delay:0}],
      endAt:p(718.56,236.47),
      selfCancel:false,
      quiet:[{x:718,z:236,radius:34}],
      place:{
        approach:{pause:{kind:'moving',at:p(662.67,225.69)},frame:{yaw:15,pitch:28},state:'On Fingringhoe Road at 40 mph, the bend behind you, a car behind.'},
        stopped:{pause:{kind:'stop',at:p(718.56,236.47)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:{level:'serious',heading:'Use of mirrors - signalling',title:'Signalled before checking behind',
              message:'The grey car was behind. Check the mirrors before you signal and slow down, so you know how much warning it needs.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the grey car behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, well past the bend and Speedwell Road, where drivers behind can see you.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction or on a bend: drivers coming round could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, past the bend; mirrors (the grey car was behind), then signal left.'
        },
        {
          id:'stopped',safe:'approach',
          buttons:['handbrake','neutral','signal-off','hazards','horn'],
          rules:[
            {kind:'required',id:'handbrake',anyOf:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Handbrake not on',
              message:'Put the handbrake on when you stop: the car must not roll.'}},
            {kind:'required',id:'neutral',anyOf:['neutral'],fault:{level:'minor',heading:'Control - gears',title:'Left in gear',
              message:'Select neutral once the handbrake is on.'}},
            {kind:'required',id:'cancel',anyOf:['signal-off'],fault:{level:'minor',heading:'Signals - correctly',title:'Signal left on',
              message:'Cancel the signal once you have stopped: left on, the grey car behind may wait, thinking you are about to turn.'}},
            {kind:'before',id:'handbrake-first',action:'neutral',needs:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Neutral before the handbrake',
              message:'Handbrake first, then neutral: in that order the car cannot roll.'}},
            {kind:'distractor',id:'hazards',action:'hazards',fault:{level:'feedback',heading:'Signals - correctly',title:'Hazard lights not needed',
              message:'Hazard lights are for warning of a hazard or an obstruction, not for a normal stop at the kerb.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['handbrake','neutral','signal-off'],['handbrake','signal-off','neutral'],['signal-off','handbrake','neutral']],
          next:{then:'done'},
          explain:'Handbrake on, neutral, and cancel the signal.'
        }
      ]
    },
    {
      id:'fingringhoe-move-off',
      turn:'right',
      title:'Moving off',
      where:'Fingringhoe Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(718.56,236.47),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'pass-car',at:p(624.3,219.29),delay:0}],
      endAt:p(805.54,259.01),
      quiet:[{x:718,z:236,radius:50}],
      place:{
        check:{pause:{kind:'stop',at:p(718.56,236.47)},when:{actor:'pass-car',at:p(700.5,235.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(718.56,236.47)},when:{actor:'pass-car',at:p(741.5,243.4)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-interior','mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirrors first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off in front of the grey car',
              message:'The grey car was just behind you, coming past at 40 mph. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the grey car behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirrors, then wait: the grey car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The grey car had gone by along Fingringhoe Road and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the grey car had gone by.'
        }
      ]
    },
    {
      id:'weir-right',
      turn:'right',
      title:'Turning right, oncoming traffic',
      where:'Fingringhoe Road, right into Weir Lane',
      instruction:'Take the next road on the right, please.',
      instructAt:p(873.2,937.86),
      // (Set going as the car comes down Fingringhoe Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'weir-car',at:p(873.2,937.86),delay:0}],
      endAt:p(819.18,1032.46),
      // The junction, Fingringhoe Road ahead, where the red car comes from, and the mouth of Weir Lane.
      quiet:[{x:842,z:1003,radius:20},{x:845,z:1050,radius:32},{x:822,z:1028,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(858.03,970.08)},frame:{yaw:0,pitch:20},state:'On Fingringhoe Road at 40 mph, Weir Lane ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(845.52,996.99)},when:{actor:'weir-car',at:p(841.7,1037.2)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Weir Lane.'},
        clear:{pause:{kind:'stop',at:p(845.52,996.99)},when:{actor:'weir-car',at:p(852.7,974.4)},frame:{yaw:30,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
            {kind:'required',id:'no-position',anyOf:['position-right'],fault:{level:'minor',heading:'Positioning - normal driving',title:'Not positioned for the right turn',
              message:'Move to just left of the middle of the road to turn right: traffic behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the red car',
              message:'Turning right, you give way to traffic coming the other way. The red car coming up Fingringhoe Road, going ahead past Weir Lane, was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming up Fingringhoe Road the other way was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Weir Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be coming out of it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','go']],
          next:{go:'done'},
          explain:'Look along Fingringhoe Road and into Weir Lane, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'blackheath-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Weir Lane, right on to Blackheath',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-496.09,1046.99),
      // (Set going as the car comes along Weir Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'black-car',at:p(-496.09,1046.99),delay:0}],
      endAt:p(-590.96,1004.56),
      // The junction, Blackheath to the right, where the black car comes from, and Roman Hill to the left, where it goes.
      quiet:[{x:-558,z:1036,radius:18},{x:-590,z:1002,radius:30},{x:-530,z:1075,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-520.22,1044.73)},frame:{yaw:0,pitch:22},state:'Approaching the end of Weir Lane.'},
        line:{pause:{kind:'stop',at:p(-546.61,1038.83)},when:{actor:'black-car',at:p(-578.1,1013.3)},frame:{yaw:-60,pitch:26},state:'At the end of Weir Lane.'},
        clear:{pause:{kind:'stop',at:p(-546.61,1038.83)},when:{actor:'black-car',at:p(-534.9,1066.1)},frame:{yaw:20,pitch:26},state:'Still at the end of Weir Lane.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Blackheath and Roman Hill knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane, which you cross, comes down Blackheath from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming down Blackheath from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming down Blackheath from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes up Roman Hill from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and the road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the black car had gone by and the road was clear.'
        }
      ]
    },
    {
      id:'mersea-zebra',
      title:'Zebra crossing',
      where:'Mersea Road, the zebra crossing by Stansted Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-883.38,208.08),
      starts:[{actor:'zebra-pedestrian',at:p(-883.38,208.08),delay:0}],
      endAt:p(-865.14,132.85),
      // The crossing, and the Stansted Road mini-roundabout beyond it, with Mersea Road and Stansted Road coming to it.
      quiet:[{x:-872,z:158,radius:26},{x:-860,z:125,radius:22},{x:-848,z:85,radius:26},{x:-893,z:120,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-879.41,184.61)},frame:{yaw:0,pitch:22},state:'On Mersea Road at 30 mph, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-875.24,164.1)},when:{actor:'zebra-pedestrian',at:p(-873.2,158.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-875.24,164.1)},when:{actor:'zebra-pedestrian',at:p(-867.4,159.8)},frame:{yaw:0,pitch:30},
          state:'Still at the zebra crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Pedestrian crossings',title:'Did not slow for the crossing',
              message:'Someone was stepping on to the zebra crossing. Slow down in good time to stop for them.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a zebra crossing',
              message:'The pedestrian was stepping on to the zebra. Speeding up to get over first puts them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'zebra'},
          explain:'Interior mirror, then slow down: the pedestrian was stepping on to the zebra crossing.'
        },
        {
          id:'zebra',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'zebra',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove on to the zebra with someone crossing',
              message:'The pedestrian was on the zebra crossing in front of you. Give way to anyone on a zebra. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was on the zebra crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Before you drive over the crossing, look both ways along it for anyone else about to step on.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a clear crossing',
              message:'The pedestrian was across the road and on to the far kerb: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'abbots-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Mersea Road at the Abbot\'s Road mini-roundabout, right into Abbot\'s Road',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(-770.68,-716.02),
      // (Set going as the direction is given: paced to come along to the mini-roundabout as the car stops at the line,
      // whatever traffic held the car up on the way.)
      starts:[{actor:'abbot-car',at:p(-770.68,-716.02),delay:0}],
      endAt:p(-753.91,-795.27),
      // The mini-roundabout, Abbot's Road to the right, where the white car comes from, and Mersea Road north, where it
      // goes, up to the next junction (traffic coming down it was in the mini-roundabout at the line).
      quiet:[{x:-786,z:-780,radius:18},{x:-760,z:-790,radius:26},{x:-718,z:-809,radius:28},{x:-806,z:-815,radius:24},{x:-825,z:-858,radius:26},
        {x:-850,z:-898,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-778.91,-741.49)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-786.1,-767.56)},when:{actor:'abbot-car',at:p(-766.3,-786.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-786.1,-767.56)},when:{actor:'abbot-car',at:p(-806,-815.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so everyone at the mini-roundabout knows you are turning into Abbot\'s Road.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the white car was coming along Abbot\'s Road, on your right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Abbot\'s Road, on your right, was at the mini-roundabout, turning across your way towards the town. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Abbot\'s Road, on your right, was there first, turning across in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went across. Look right again, along Abbot\'s Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone on up Mersea Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white car had gone on up Mersea Road.'
        }
      ]
    }
  ]
},BEFORE));
