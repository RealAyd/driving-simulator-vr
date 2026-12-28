import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EMERGE_CAR,GREYFRIARS_CAR,MINI_CAR,ONCOMING_CAR,RING_CAR} from './staffordRoute1Paths';

/**
 * Stafford, Stone Road and Beaconside: eight challenges from the test centre at Greyfriars Business Park, Frank Foley
 * Way: left out of Greyfriars Place on to Greyfriars (the A34), the signal crossing at the Stone Road, North Avenue and
 * Holmcroft Road lights, pulling up and moving off on Stone Road, right at the Beaconside roundabout, right into Parkside
 * Avenue across oncoming traffic, right out of Parkside Avenue on to Beaconside, and right at the Sandon Road and
 * Browning Street mini-roundabout on the way back down Sandon Road. Chosen from the map and the published evidence
 * (content/packs/stafford/ROUTES.md). Scene stafford-route-1 (OpenStreetMap). A practice route, not a confirmed test
 * route.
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
  // (At the line: the buildings on the corner hide Greyfriars to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-279.4,905.6)},when:{actor:'greyfriars-car',at:p(-257.3,935.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Greyfriars Place, at the edge of Greyfriars.'}},
  'north-avenue-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-605.9,-55)},lights:'red',when:{actor:'north-avenue-pedestrian',at:p(-618.5,-81.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Stone Road, the crossing at the North Avenue lights just ahead, at red.'}},
  // (At the line: the island and its planting hide the traffic coming round from Beaconside until there.)
  'beaconside-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-891.7,-1059.1)},when:{actor:'ring-car',at:p(-878,-1082.7)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Beaconside roundabout.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'parkside-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-738.9,-1151.1)},when:{actor:'oncoming-car',at:p(-690.6,-1159)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Beaconside to turn right into Parkside Avenue.'}},
  // (At the line: the hedges on the corner hide Beaconside to the right until there.)
  'parkside-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-342.1,-1207.9)},when:{actor:'emerge-car',at:p(-303.4,-1218.2)},frame:{yaw:-75,pitch:40,shift:-4},
    state:'At the end of Parkside Avenue.'}},
  // (At the line: the buildings on the corner hide Browning Street to the right until there.)
  'browning-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-19.3,1018.6)},when:{actor:'mini-car',at:p(-49.5,1036)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}}
};

export const STAFFORD_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'stafford-1',
  title:'Stafford: Stone Road and Beaconside',
  scene:'stafford-route-1',
  briefing:'Stafford, Stone Road and Beaconside: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-375.18,z:1083.74,headingDeg:352.41},
  // The way out, Greyfriars Way and Greyfriars Place, Greyfriars to its roundabout, Stone Road north through the North
  // Avenue and Balfour Grove lights to the Beaconside roundabout, Beaconside, the Parkside Avenue loop, Beaconside on
  // to the Sandon Road lights, Sandon Road down to the mini-roundabout, Browning Street, Greyfriars, Greyfriars Place,
  // Greyfriars Way and the way in.
  through:pts([[-316,916],[-305,830],[-335,650],[-610,-50],[-790,-790],[-860,-1000],[-760,-1143],[-700,-1000],[-450,-832],[-290,-1000],[-300,-1222],
    [195,-1156],[888,-332],[690,0],[540,361],[91,881],[-73,1049],[-225,1040],[-295,910],[-441,1001],[-372,1090]]),
  // Pulled in to the kerb on Stone Road past Gordon Avenue (nothing parked along this stretch, and a second lane for the
  // cyclist to pass in); and 0.9 m left waiting on Beaconside to turn right into Parkside Avenue (as planned, the line
  // left too little room for the oncoming car going by).
  // And 0.8 m right through the left turn from Greyfriars Way into the way in at the end (as planned, the car's corner
  // crossed the inside kerb).
  // (Two crossroads where everyday cars stood in knots, each waiting for another behind the learner's.)
  clear:[{x:-700,z:-944,radius:18,from:p(-710.1,-1078.4),to:p(-690.4,-923.8)},{x:-521,z:-816,radius:22,from:p(-673.5,-881),to:p(-488.5,-822.2)}],
  shifts:[{from:p(-696.7,-364.6),to:p(-700.8,-387.3),left:.88},{from:p(-780,-1138.5),to:p(-738.6,-1150.1),left:.9},
    {from:p(-429,1062.6),to:p(-416,1069.1),left:-.8}],
  actors:[
    {id:'greyfriars-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(GREYFRIARS_CAR)},
    // On the crossing at the North Avenue lights, from the pavement on the car's left across to the far one.
    {id:'north-avenue-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-621.1,-80.7],[-618.5,-81.8],[-612.7,-84.6],[-611.8,-85]])},
    // Along Stone Road from behind the car at the kerb, past it in the left lane, and on north.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:10,path:pts(ONCOMING_CAR)},
    {id:'emerge-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(EMERGE_CAR)},
    {id:'mini-car',name:'yellow car',colour:'#eab308',speed:7,path:pts(MINI_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The end of Greyfriars Place, left on to Greyfriars (the A34)',
      instruction:'When you\'re ready, drive along to the end of the road and turn left, please.',
      // (The start of the car's planned line: the route comes back along the way in past it at the end.)
      instructAt:p(-375.2,1083.7),
      // (Set going as the car comes up Greyfriars Way, so it comes up Greyfriars as the car reaches the end.)
      starts:[{actor:'greyfriars-car',at:p(-434.1,984),delay:0}],
      endAt:p(-291.3,862.8),
      // The end of Greyfriars Place, Greyfriars to the right, where the white car comes from, and ahead, where it goes.
      quiet:[{x:-275,z:905,radius:16},{x:-255,z:945,radius:24},{x:-290,z:865,radius:20},{x:-300,z:912,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-299.2,912)},frame:{yaw:0,pitch:22},state:'Driving along Greyfriars Place.'},
        line:{pause:{kind:'stop',at:p(-279.4,905.6)},when:{actor:'greyfriars-car',at:p(-257.3,935.2)},frame:{yaw:-70,pitch:26},state:'At the end of Greyfriars Place.'},
        clear:{pause:{kind:'stop',at:p(-279.4,905.6)},when:{actor:'greyfriars-car',at:p(-291.9,869.5)},frame:{yaw:-20,pitch:26},state:'Still at the end of Greyfriars Place.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Greyfriars know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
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
              message:'Look right first: Greyfriars is one way, and all its traffic comes up from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Greyfriars from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Greyfriars from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be crossing the end of the road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Greyfriars was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Greyfriars was clear.'
        }
      ]
    },
    {
      id:'north-avenue-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Stone Road, the signal crossing at the North Avenue and Holmcroft Road lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-569.6,21.9),
      // (Set going as the car comes up Stone Road past Walden Avenue, so they are on it as the car arrives, whatever
      // held it up.)
      starts:[{actor:'north-avenue-pedestrian',at:p(-569.6,21.9),delay:0}],
      // (The whole set held green but for the crossing's red: the crossing is mapped as part of the junction's set.)
      lights:p(-618.2,-85.3),lightsAll:true,
      endAt:p(-634.7,-113.2),
      // The crossing, the approach to it, and the junction past it.
      quiet:[{x:-618,z:-84,radius:22},{x:-605,z:-55,radius:18},{x:-630,z:-110,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-605.9,-55)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(-615.7,-75.8)},lights:'red',when:{actor:'north-avenue-pedestrian',at:p(-618.5,-81.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-615.7,-75.8)},lights:'red',when:{actor:'north-avenue-pedestrian',at:p(-612.7,-84.6)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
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
      id:'stone-road-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Stone Road, past Gordon Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-679.1,-276.4),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped, whenever traffic held the car up on Stone Road.)
      starts:[],
      endAt:p(-700.3,-384.3),
      selfCancel:false,
      // The pull-up, and the stretch of Stone Road behind it.
      quiet:[{x:-700,z:-384,radius:34},{x:-692,z:-340,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-698.6,-353.9)},frame:{yaw:-15,pitch:28},state:'On Stone Road, past the Gordon Avenue turning.'},
        stopped:{pause:{kind:'stop',at:p(-704.5,-383.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Gordon Avenue and the driveways\' mouths.'}},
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
      id:'stone-road-move-off',
      turn:'right',
      title:'Moving off',
      where:'Stone Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-700.3,-384.3),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-700.3,-384.3),delay:0}],
      endAt:p(-704.8,-408.9),
      quiet:[{x:-700,z:-384,radius:40},{x:-692,z:-340,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-704.5,-383.5)},when:{actor:'cyclist',at:p(-698.9,-368.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-704.5,-383.5)},when:{actor:'cyclist',at:p(-705.4,-404.3)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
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
              message:'The cyclist had gone by, on up Stone Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'beaconside-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Stone Road at the Beaconside roundabout, third exit, right on to Beaconside',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-850,-964.6),
      // (Set going as the car comes up Stone Road, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-850,-964.6),delay:0}],
      endAt:p(-862.1,-1120.7),
      // The entry, the roundabout's east side, where the black car comes round from Beaconside, Beaconside's way in, the
      // roundabout's west side and the A34 west, where it goes.
      quiet:[{x:-884,z:-1050,radius:14},{x:-878,z:-1085,radius:16},{x:-845,z:-1118,radius:22},{x:-925,z:-1062,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-873,-1025.4)},frame:{yaw:0,pitch:22},state:'On Stone Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-891.7,-1059.1)},when:{actor:'ring-car',at:p(-878,-1082.7)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-891.7,-1059.1)},when:{actor:'ring-car',at:p(-929.8,-1060.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, the A34: everyone round you would be misled.'}},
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
              message:'The black car coming round the roundabout from Beaconside, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Beaconside, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on the A34 and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on the A34. Keep the right signal on until you pass the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'parkside-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Beaconside, right into Parkside Avenue, at the crossroads with Andrus Way',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-804.1,-1131.7),
      // (Set going as the car comes along Beaconside, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-804.1,-1131.7),delay:0}],
      endAt:p(-721.8,-1129.8),
      // The crossroads, Beaconside ahead, where the silver car comes from, behind the car, where it goes, Andrus Way and
      // Parkside Avenue.
      quiet:[{x:-731,z:-1150,radius:20},{x:-690,z:-1160,radius:26},{x:-775,z:-1140,radius:22},{x:-742,z:-1182,radius:16},{x:-722,z:-1128,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-765.6,-1142.6)},frame:{yaw:0,pitch:20},state:'On Beaconside.'},
        centre:{pause:{kind:'stop',at:p(-738.9,-1151.1)},when:{actor:'oncoming-car',at:p(-690.6,-1159)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Parkside Avenue.'},
        clear:{pause:{kind:'stop',at:p(-738.9,-1151.1)},when:{actor:'oncoming-car',at:p(-765.2,-1139)},frame:{yaw:-40,pitch:32},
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
              message:'Move to just left of the middle of the road to turn right: anyone behind can pass on your left.'}},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The silver car coming along Beaconside towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Beaconside towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Parkside Avenue',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'required',id:'check-opposite',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look into Andrus Way',
              message:'This is a crossroads: look into Andrus Way on your left as well, as a driver coming out of it may be going ahead or turning.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Andrus Way and Parkside Avenue, then go: the silver car had gone by.'
        }
      ]
    },
    {
      id:'parkside-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Parkside Avenue, right on to Beaconside',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-332.3,-1149.7),
      // (Set going as the car comes up Parkside Avenue, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(-332.3,-1149.7),delay:0}],
      endAt:p(-310.9,-1221.3),
      // The junction, Beaconside to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-342,z:-1214,radius:16},{x:-300,z:-1220,radius:24},{x:-380,z:-1212,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-338.1,-1179.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Parkside Avenue.'},
        line:{pause:{kind:'stop',at:p(-342.1,-1207.9)},when:{actor:'emerge-car',at:p(-303.4,-1218.2)},frame:{yaw:-75,pitch:28},state:'At the end of Parkside Avenue.'},
        clear:{pause:{kind:'stop',at:p(-342.1,-1207.9)},when:{actor:'emerge-car',at:p(-380,-1211.5)},frame:{yaw:-10,pitch:28},state:'Still at the end of Parkside Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Beaconside know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Beaconside, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Beaconside from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Beaconside from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Beaconside was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Beaconside was clear both ways.'
        }
      ]
    },
    {
      id:'browning-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Sandon Road at the Browning Street mini-roundabout, right into Browning Street',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(44.5,940.3),
      // (Set going as the car comes down Sandon Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(44.5,940.3),delay:0}],
      endAt:p(-55,1042.2),
      // The mini-roundabout, Browning Street to the right, where the yellow car comes from, and Gaol Road, where it goes.
      // (And the mouth of Wogan Street just before: with traffic, a car turning into it from Sandon Road cut across the
      // car's way.)
      quiet:[{x:-25,z:1026,radius:16},{x:-70,z:1047,radius:22},{x:-23,z:1065,radius:24},{x:57,z:924,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-6.6,1001.8)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-19.3,1018.6)},when:{actor:'mini-car',at:p(-49.5,1036)},frame:{yaw:-70,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-19.3,1018.6)},when:{actor:'mini-car',at:p(-22.5,1062.7)},frame:{yaw:-20,pitch:36},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to turn right at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, down Gaol Road: the yellow car would come on expecting you to keep out of its way.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for Browning Street.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming along Browning Street, on your right, was going round the mini-roundabout across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car from Browning Street, on your right, was coming on to the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went round. Look right again, along Browning Street, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone off down Gaol Road and nothing more was coming along Browning Street: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go round: the yellow car had gone. Your right signal stays on until you turn; no left signal is needed to come off.'
        }
      ]
    }
  ]
},BEFORE));
