import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BRITVIC_CAR,CYCLIST,ODEON_CAR,PRINCES_CAR} from './chelmsfordRoute4Paths';

/**
 * Chelmsford, Princes Road and the Britvic Roundabout: eight challenges from the test centre on Cromar Way: pulling up
 * and moving off on Writtle Road, the signal crossing on New London Road, the first exit at the Odeon Roundabout from
 * Parkway, the signal crossing on Van Dieman's Road, the second exit at the Princes Road roundabout, the signal crossing
 * on Princes Road, and the second exit at the Britvic Roundabout on to Westway. Chosen from the recorded test routes and
 * the map (content/packs/chelmsford/ROUTES.md). Scene chelmsford-route-4 (OpenStreetMap). A practice route, not a
 * confirmed test route.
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
  'southborough-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-212.9,-125.2)},lights:'red',when:{actor:'southborough-pedestrian',at:p(-192.6,-145.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On New London Road, the signal crossing just ahead, at red.'}},
  'odeon-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(655.8,-489.5)},when:{actor:'odeon-car',at:p(654.3,-474)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Odeon Roundabout.'}},
  'van-diemans-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(1021.9,-102)},lights:'red',when:{actor:'van-diemans-pedestrian',at:p(1010.8,-84.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Van Dieman\'s Road, the signal crossing just ahead, at red.'}},
  'princes-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(802.8,190.7)},when:{actor:'princes-car',at:p(792.8,188.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Princes Road roundabout.'}},
  'princes-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(378.3,430)},lights:'red',when:{actor:'princes-pedestrian',at:p(350.6,444.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Princes Road, the signal crossing just ahead, at red.'}},
  'britvic-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-907.4,508.8)},when:{actor:'britvic-car',at:p(-929.7,498.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Britvic Roundabout.'}}
};

export const CHELMSFORD_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'chelmsford-4',
  title:'Chelmsford: Princes Road and the Britvic Roundabout',
  scene:'chelmsford-route-4',
  briefing:'Chelmsford, Princes Road and the Britvic Roundabout: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-558.51,z:-378.15,headingDeg:14.54},
  // Cromar Way, Waterhouse Lane south, Writtle Road east, New London Road north, Parkway (round the Market
  // Roundabout) east to the Odeon Roundabout and the Army & Navy, Van Dieman's Road, Princes Road, the Princes Road
  // roundabout, Princes Road west to the Miami Roundabout, London Road and the Widford Viaduct, the Britvic Roundabout,
  // Westway, Waterhouse Lane and Cromar Way.
  through:pts([[-891,-470],[-935,-270],[-958,-117],[-606,-81],[-292,-2],[-36,-278],[210,-485],[576,-530],[665,-487],[793,-400],[1000,-199],[972,-7],[870,135],[718,232],[209,476],[-240,418],[-577,392],[-803,402],[-1046,424],[-974,-140],[-935,-280],[-891,-480],[-726,-506],[-549,-409]]),
  // 1.6 m left round the small roundabout at Parkinson Drive on Writtle Road (as planned, the car cut over the corner of its island); pulled in to the kerb on Writtle Road (room for the cyclist to pass); and 1.8 m out from the Army & Navy's island (in the right-hand lane the line ran over the chevron posts on the island's edge).
  // (Those the car's lane made needless are out: tools/centres/needless_shifts.mjs.)
  shifts:[{from:p(-614.8,-85.5),to:p(-588.1,-77.3),left:.5}],
  // (One ahead stood at the edge of the circle the pull-up keeps quiet.)
  clear:[{x:-557,z:-66,radius:22,from:p(-958,-117),to:p(-588.1,-77.3)}],
  actors:[
    // Along Writtle Road from behind the car at the kerb, past it, and on east.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the crossing on New London Road by Southborough Road, from the pavement on the car's left across to the far one.
    {id:'southborough-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-194.3,-147.5],[-192.6,-145.4],[-190.8,-143.4],[-189,-141.4],[-187.3,-139.3]])},
    {id:'odeon-car',name:'grey car',colour:'#555b63',speed:8,path:pts(ODEON_CAR)},
    // On the crossing on Van Dieman's Road, from the pavement on the car's left across to the far one.
    {id:'van-diemans-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[1013.2,-83.6],[1010.8,-84.8],[1008.3,-85.9],[1005.8,-87],[1003.4,-88.2]])},
    {id:'princes-car',name:'white car',colour:'#e5e7eb',speed:7,path:pts(PRINCES_CAR)},
    // On the crossing on Princes Road by Moulsham Drive, from the pavement on the car's left across to the far one.
    {id:'princes-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[351.3,445.8],[350.3,443.6],[349.2,441.1],[348.2,438.6],[347.1,435.8]])},
    {id:'britvic-car',name:'orange car',colour:'#cc5a14',speed:8,path:pts(BRITVIC_CAR)}
  ],
  challenges:[
    {
      id:'writtle-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Writtle Road, between Crompton Street and Cherry Garden Lane',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-638.3,-106),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-588.1,-77.3),
      selfCancel:false,
      // The pull-up, and the stretch of Writtle Road behind it.
      quiet:[{x:-588.1,z:-77.3,radius:34},{x:-625,z:-91.7,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-611.2,-83.9)},frame:{yaw:-15,pitch:28},state:'On Writtle Road.'},
        stopped:{pause:{kind:'stop',at:p(-588.1,-77.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so anyone behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, clear of Crompton Street behind and the side roads ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of a side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of junctions; mirrors, then signal left.'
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
              message:'Cancel the signal once you have stopped: left on, others may wait, thinking you are about to turn.'}},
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
      id:'writtle-move-off',
      turn:'right',
      title:'Moving off',
      where:'Writtle Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-588.1,-77.3),
      // (Set going as the car stops at the kerb, 70 m behind it.)
      starts:[{actor:'cyclist',at:p(-588.1,-77.3),delay:0}],
      endAt:p(-565,-71),
      quiet:[{x:-588.1,z:-77.3,radius:40},{x:-625,z:-91.7,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-588.1,-77.3)},when:{actor:'cyclist',at:p(-604.1,-79.6)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-588.1,-77.3)},when:{actor:'cyclist',at:p(-572.1,-71.4)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-cyclist',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the cyclist',
              message:'The cyclist was just behind you, coming past. Let them go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the cyclist behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the cyclist was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: another cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The cyclist had gone by, on along Writtle Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'southborough-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'New London Road, the signal crossing by Southborough Road, northbound',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-246.5,-88.2),
      // (Set going as the car comes up New London Road from the Writtle Road lights, so they are on it as the car arrives.)
      starts:[{actor:'southborough-pedestrian',at:p(-246.5,-88.2),delay:0}],
      lights:p(-194.6,-142.2),
      endAt:p(-176,-158.9),
      // The crossing and the approach to it.
      quiet:[{x:-190.8,z:-143.4,radius:16},{x:-211.4,z:-126.6,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-212.9,-125.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(-198.3,-138.9)},lights:'red',when:{actor:'southborough-pedestrian',at:p(-192.6,-145.4)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-198.3,-138.9)},lights:'red',when:{actor:'southborough-pedestrian',at:p(-187.3,-139.3)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone crossing.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'odeon-roundabout',
      title:'Roundabout, second exit',
      where:'Parkway at the Odeon Roundabout, from the west, second exit, ahead on Parkway east',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(587.1,-524.1),
      // (Set going as the car comes along Parkway, so it comes round whatever held the car up at the crossing on the way.)
      starts:[{actor:'odeon-car',at:p(587.1,-524.1),delay:0}],
      endAt:p(709.3,-473.7),
      // The entry, the roundabout, Parkway east, where the grey car comes from, and High Bridge Road, where it goes.
      quiet:[{x:681.6,z:-457.2,radius:38},{x:760,z:-410,radius:22},{x:720,z:-545,radius:18},{x:630,z:-500,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(634.5,-491.1)},frame:{yaw:0,pitch:22},state:'On Parkway, the Odeon Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(655.8,-489.5)},when:{actor:'odeon-car',at:p(654.3,-474)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(655.8,-489.5)},when:{actor:'odeon-car',at:p(691.5,-510.4)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know what is behind.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal on the approach says you are taking the first exit, High Bridge Road. For the second exit, give none until you pass it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past the exits to the right: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror and no signal yet: for the second exit, ahead on Parkway east, signal left only once you pass the first, High Bridge Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming round the roundabout from Parkway east, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from Parkway east, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone off up High Bridge Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone off up High Bridge Road.'
        }
      ]
    },
    {
      id:'van-diemans-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Van Dieman\'s Road, the signal crossing south of the Army & Navy, southbound',
      instruction:'Follow the road ahead, please.',
      instructAt:p(1068.1,-112.8),
      // (Set going as the car comes off the Army & Navy roundabout, so they are on it as the car arrives.)
      starts:[{actor:'van-diemans-pedestrian',at:p(1068.1,-112.8),delay:0}],
      lights:p(1006.5,-83.2),
      endAt:p(996,-60.5),
      // The crossing and the approach to it.
      quiet:[{x:1004.7,z:-78.5,radius:16},{x:1020.2,z:-100.9,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(1021.9,-102)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(1008.1,-87.9)},lights:'red',when:{actor:'van-diemans-pedestrian',at:p(1010.8,-84.8)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(1008.1,-87.9)},lights:'red',when:{actor:'van-diemans-pedestrian',at:p(1003.4,-88.2)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone crossing.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'princes-roundabout',
      title:'Roundabout, ahead',
      where:'Princes Road at the Princes Road roundabout, from the north-east, second exit, on along Princes Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(856.9,144.6),
      // (Set going as the car comes down Princes Road, so it comes round whatever held the car up at the crossing on the way.)
      starts:[{actor:'princes-car',at:p(856.9,144.6),delay:0}],
      endAt:p(769.4,220.1),
      // The entry, the roundabout, Fortinbras Way, where the white car comes from, and Waterson Vale, where it goes.
      quiet:[{x:778.7,z:200.3,radius:24},{x:755,z:160,radius:16},{x:815,z:245,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(811.5,171)},frame:{yaw:0,pitch:22},state:'On Princes Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(802.8,190.7)},when:{actor:'princes-car',at:p(792.8,188.2)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(802.8,190.7)},when:{actor:'princes-car',at:p(809.6,226.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Waterson Vale.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead, the second exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming round the roundabout from Fortinbras Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from Fortinbras Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone off into Waterson Vale and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone off into Waterson Vale. Signal left once you pass Waterson Vale.'
        }
      ]
    },
    {
      id:'princes-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Princes Road, the signal crossing by Moulsham Drive, westbound',
      instruction:'Follow the road ahead, please.',
      instructAt:p(422.7,407.1),
      // (Set going as the car comes along Princes Road, so they are on it as the car arrives.)
      starts:[{actor:'princes-pedestrian',at:p(422.7,407.1),delay:0}],
      lights:p(355.8,441),
      endAt:p(332.3,448.7),
      // The crossing and the approach to it.
      quiet:[{x:350.3,z:443.6,radius:16},{x:376.5,z:431,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(378.3,430)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(360.2,438.7)},lights:'red',when:{actor:'princes-pedestrian',at:p(350.6,444.4)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(360.2,438.7)},lights:'red',when:{actor:'princes-pedestrian',at:p(348.2,438.6)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone crossing.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'britvic-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'London Road at the Britvic Roundabout, from the east, second exit, on to Westway',
      instruction:'At the roundabout, turn right, the second exit, please.',
      instructAt:p(-863.9,444.2),
      // (Set going as the car comes along London Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'britvic-car',at:p(-863.9,444.2),delay:0}],
      endAt:p(-954.5,556.3),
      // The entry, the roundabout, Westway, where the orange car comes from, and London Road south, where it goes.
      quiet:[{x:-936.8,z:531.8,radius:36},{x:-1030,z:430,radius:22},{x:-940,z:620,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-901.2,487.9)},frame:{yaw:0,pitch:22},state:'On London Road, the Britvic Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-907.4,508.8)},when:{actor:'britvic-car',at:p(-929.7,498.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-907.4,508.8)},when:{actor:'britvic-car',at:p(-925.5,563.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the second exit',
              message:'Signal right on the way in: your exit, Westway, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, London Road towards Widford: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the second exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming round the roundabout from Westway, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming round from Westway, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone off down London Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the orange car had gone off down London Road. Keep the right signal on until you pass London Road towards Widford, the exit before yours, then signal left.'
        }
      ]
    }
  ]
},BEFORE));
