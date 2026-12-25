import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,MINI_CAR,RING_CAR} from './chelmsfordRoute3Paths';

/**
 * Chelmsford, Victoria Road and the Odeon Roundabout: eight challenges from the test centre on Cromar Way: the signal
 * crossing on Waterhouse Lane, pulling up and moving off on Rainsford Lane, right at the Victoria Road mini-roundabout,
 * the signal crossing on Victoria Road, the third exit at the Odeon Roundabout, and the signal crossings on New London
 * Road and Waterhouse Lane. Chosen from the recorded test routes and the map (content/packs/chelmsford/ROUTES.md). Scene
 * chelmsford-route-3 (OpenStreetMap). A practice route, not a confirmed test route.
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
  'waterhouse-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-787.3,13.1)},lights:'red',when:{actor:'waterhouse-pedestrian',at:p(-772.2,-14.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Waterhouse Lane, the signal crossing just ahead, at red.'}},
  'victoria-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(130.9,-380.5)},when:{actor:'mini-car',at:p(130.3,-388.1)},frame:{yaw:30,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'victoria-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(763.8,-460)},lights:'red',when:{actor:'victoria-pedestrian',at:p(787.5,-441)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Victoria Road, the signal crossing just ahead, at red.'}},
  'odeon-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(613.3,303.1)},when:{actor:'ring-car',at:p(597,301.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Odeon Roundabout.'}},
  'london-road-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-105.1,496.6)},lights:'red',when:{actor:'london-road-pedestrian',at:p(-126.1,515.6)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On New London Road, the signal crossing just ahead, at red.'}},
  'forest-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-976.1,299)},lights:'red',when:{actor:'forest-pedestrian',at:p(-965.1,271.6)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Waterhouse Lane, the signal crossing by Forest Drive just ahead, at red.'}}
};

export const CHELMSFORD_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'chelmsford-3',
  title:'Chelmsford: Victoria Road and the Odeon Roundabout',
  scene:'chelmsford-route-3',
  briefing:'Chelmsford, Victoria Road and the Odeon Roundabout: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-648.39,z:411.89,headingDeg:14.54},
  // Cromar Way, Waterhouse Lane and Rainsford Lane north, Rainsford Road, Coval Lane, Parkway east to the Market
  // Roundabout, Victoria Road South, Duke Street, Victoria Road east, Springfield Road, the Kings Meadow roundabout, High
  // Bridge Road, the Odeon Roundabout, Parkway west, New London Road, Writtle Road, Waterhouse Lane and Cromar Way.
  through:pts([[-773,-8],[-680,-165],[-528,-344],[-232,-548],[-180,-461],[-225,-317],[116,-240],[146,-367],[205,-486],[418,-505],[776,-448],[884,-339],[805,-159],[710,-55],[677,160],[620,314],[480,260],[315,165],[120,305],[-125,511],[-380,783],[-1047,674],[-1025,520],[-980,320],[-816,284],[-639,381]]),
  // Pulled in to the kerb on Rainsford Lane (room for the cyclist to pass); 0.8 m right on Parkway past Coval Lane (with traffic, the car closed to 0.2 m on a cyclist at the kerb there); 1 m right out of the Victoria Road mini-roundabout (as planned, the line passed 0.9 m from the speed limit post on the corner); and 0.8 m out from the Odeon Roundabout's island (as planned, the line in the right-hand lane ran over the chevron posts on the island's edge).
  // 1.2 m left on High Bridge Road where its one-way and two-way stretches meet (in traffic, a car waiting at that
  // point met the car);
  // 1 m left on Victoria Road South at the Market Road split, where its two-way stretch is 7.5 m long (with traffic,
  // the car's line there kept too near the middle for cars coming the other way).
  shifts:[{from:p(716.4,-25),to:p(717.5,0),left:1.2},{from:p(113.6,-194),to:p(115,-207),left:1},{from:p(-500.9,-387.6),to:p(-484.3,-410.1),left:.5},{from:p(-217.4,-308.1),to:p(-163.5,-256.5),left:-0.8},{from:p(120.9,-385.4),to:p(127.8,-397.9),left:-1},{from:p(615.6,311.6),to:p(583.4,365.6),left:0.8}],
  actors:[
    // On the crossing on Waterhouse Lane south of Beeches Road, from the pavement on the car's left across to the far one.
    {id:'waterhouse-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-774.6,-16.2],[-772.2,-14.8],[-769.9,-13.5],[-767.6,-12.2],[-765.2,-10.8]])},
    // Along Rainsford Lane from behind the car at the kerb, past it, and on north-east.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'mini-car',name:'yellow car',colour:'#eab308',speed:7,path:pts(MINI_CAR)},
    // On the crossing on Victoria Road by Regina Road, from the pavement on the car's left across to the far one.
    {id:'victoria-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[789.5,-442.8],[787.5,-441],[785.5,-439.2],[783.5,-437.4],[781.5,-435.6]])},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // On the crossing on New London Road by Queen Street, from the pavement on the car's left across to the far one.
    {id:'london-road-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-124.3,517.6],[-126.1,515.6],[-127.8,513.5],[-129.5,511.4],[-131.3,509.4]])},
    // On the crossing on Waterhouse Lane by Forest Drive, from the pavement on the car's left across to the far one.
    {id:'forest-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-967.5,270.4],[-965.1,271.6],[-962.7,272.8],[-960.3,274],[-957.9,275.2]])}
  ],
  challenges:[
    {
      id:'waterhouse-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Waterhouse Lane, the signal crossing south of Beeches Road, northbound',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-816.1,59.8),
      // (Set going as the car comes up Waterhouse Lane from the Cromar Way lights, so they are on it as the car arrives.)
      starts:[{actor:'waterhouse-pedestrian',at:p(-816.1,59.8),delay:0}],
      lights:p(-774.8,-8.6),
      endAt:p(-762.6,-30.4),
      // The crossing and the approach to it.
      quiet:[{x:-769.9,z:-13.5,radius:16},{x:-786.3,z:11.3,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-787.3,13.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-777.3,-4.3)},lights:'red',when:{actor:'waterhouse-pedestrian',at:p(-772.2,-14.8)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-777.3,-4.3)},lights:'red',when:{actor:'waterhouse-pedestrian',at:p(-765.2,-10.8)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
      id:'rainsford-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Rainsford Lane, between Andrews Place and the signal crossing',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-518.6,-360.9),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-484.3,-410.1),
      selfCancel:false,
      // The pull-up, and the stretch of Rainsford Lane behind it.
      quiet:[{x:-484.3,z:-410.1,radius:34},{x:-507.5,z:-377.6,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-498.8,-390.9)},frame:{yaw:-15,pitch:28},state:'On Rainsford Lane.'},
        stopped:{pause:{kind:'stop',at:p(-484.3,-410.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of Andrews Place behind and the signal crossing ahead.'}},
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
      id:'rainsford-move-off',
      turn:'right',
      title:'Moving off',
      where:'Rainsford Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-484.3,-410.1),
      // (Set going as the car stops at the kerb, 70 m behind it.)
      starts:[{actor:'cyclist',at:p(-484.3,-410.1),delay:0}],
      endAt:p(-469.8,-429.2),
      // (And the Market Road split on Victoria Road South, kept clear from here until the car is through it: a car
      // waiting there in view as the next challenge's quiet began stayed, and met the car.)
      quietUntil:p(114.4,-213.4),
      quiet:[{x:-484.3,z:-410.1,radius:40},{x:-507.5,z:-377.6,radius:30},{x:118,z:-199,radius:14}],
      place:{
        check:{pause:{kind:'stop',at:p(-484.3,-410.1)},when:{actor:'cyclist',at:p(-492.6,-396.3)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-484.3,-410.1)},when:{actor:'cyclist',at:p(-473,-422.8)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
              message:'The cyclist had gone by, on along Rainsford Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'victoria-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Duke Street at the Victoria Road mini-roundabout, right on to Victoria Road',
      instruction:'At the mini-roundabout, turn left, please. At the mini-roundabout, turn right, please.',
      instructAt:p(125.9,-312.7),
      // (Set going as the car comes up Victoria Road South, so it is there whatever held the car up at the crossing on the way.)
      starts:[{actor:'mini-car',at:p(125.9,-312.7),delay:0}],
      endAt:p(129.1,-401.4),
      // The mini-roundabout, Victoria Road, where the yellow car comes from, and Duke Street west, where it goes; and the
      // Market Road split on the way up, where Victoria Road South's carriageways and Market Road meet on one point (in
      // traffic cars waiting there met the car).
      quiet:[{x:125.4,z:-387.4,radius:14},{x:160,z:-440,radius:22},{x:85,z:-405,radius:18},{x:118,z:-199,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(140.9,-360.4)},frame:{yaw:0,pitch:20},state:'On Duke Street, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(130.9,-380.5)},when:{actor:'mini-car',at:p(130.3,-388.1)},frame:{yaw:30,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(130.9,-380.5)},when:{actor:'mini-car',at:p(103.1,-393.9)},frame:{yaw:-20,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to turn right at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for Victoria Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming down Victoria Road, on your right, was going round the mini-roundabout across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car coming down Victoria Road, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone round into Duke Street and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone round into Duke Street.'
        }
      ]
    },
    {
      id:'victoria-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Victoria Road, the signal crossing by Regina Road, eastbound',
      instruction:'Follow the road ahead, please.',
      instructAt:p(719.7,-482.8),
      // (Set going as the car comes along Victoria Road past Regina Road, so they are on it as the car arrives.)
      starts:[{actor:'victoria-pedestrian',at:p(719.7,-482.8),delay:0}],
      lights:p(782.9,-443.8),
      endAt:p(799.9,-425.4),
      // The crossing and the approach to it.
      quiet:[{x:785.5,z:-439.2,radius:16},{x:765.3,z:-458.7,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(763.8,-460)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(779.1,-447.1)},lights:'red',when:{actor:'victoria-pedestrian',at:p(787.5,-441)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(779.1,-447.1)},lights:'red',when:{actor:'victoria-pedestrian',at:p(781.5,-435.6)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
      turn:'right',
      title:'Roundabout, right turn',
      where:'High Bridge Road at the Odeon Roundabout, third exit, on to Parkway west',
      instruction:'At the roundabout, turn right, the third exit, please.',
      instructAt:p(632.6,228.9),
      // (Set going as the car comes down High Bridge Road, so it comes round whatever held the car up at the zebra on the way.)
      starts:[{actor:'ring-car',at:p(632.6,228.9),delay:0}],
      endAt:p(554,339.3),
      // The entry, the roundabout, Parkway west, where the black car comes from, and Parkway east, where it goes.
      quiet:[{x:591.5,z:332.8,radius:36},{x:540,z:290,radius:22},{x:650,z:350,radius:22},{x:690,z:380,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(611.6,281.2)},frame:{yaw:0,pitch:22},state:'On High Bridge Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(613.3,303.1)},when:{actor:'ring-car',at:p(597,301.1)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(613.3,303.1)},when:{actor:'ring-car',at:p(631.6,332.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Parkway, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Parkway east: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Parkway west, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Parkway west, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Parkway east and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Parkway east. Keep the right signal on until you pass Manor Road, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'london-road-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'New London Road, the signal crossing by Queen Street, southbound',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-66.8,464.5),
      // (Set going as the car comes down New London Road past Queen Street, so they are on it as the car arrives.)
      starts:[{actor:'london-road-pedestrian',at:p(-66.8,464.5),delay:0}],
      lights:p(-124.2,512.7),
      endAt:p(-143.3,528.9),
      // The crossing and the approach to it.
      quiet:[{x:-127.8,z:513.5,radius:16},{x:-106.6,z:497.9,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-105.1,496.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-120.4,509.5)},lights:'red',when:{actor:'london-road-pedestrian',at:p(-126.1,515.6)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-120.4,509.5)},lights:'red',when:{actor:'london-road-pedestrian',at:p(-131.3,509.4)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
      id:'forest-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Waterhouse Lane, the signal crossing by Forest Drive, northbound',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-990.1,347),
      // (Set going as the car comes up Waterhouse Lane past Forest Drive, so they are on it as the car arrives.)
      starts:[{actor:'forest-pedestrian',at:p(-990.1,347),delay:0}],
      lights:p(-966.3,276.1),
      endAt:p(-954.5,254),
      // The crossing and the approach to it.
      quiet:[{x:-962.7,z:272.8,radius:16},{x:-975.4,z:297.2,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-976.1,299)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-968.3,280.6)},lights:'red',when:{actor:'forest-pedestrian',at:p(-965.1,271.6)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-968.3,280.6)},lights:'red',when:{actor:'forest-pedestrian',at:p(-957.9,275.2)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
    }
  ]
},BEFORE));
