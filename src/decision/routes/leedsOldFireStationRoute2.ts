import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,ONCOMING_CAR,VALLEY_CAR,YORK_CAR} from './leedsOldFireStationRoute2Paths';

/**
 * Leeds (The Old Fire Station), York Road: eight challenges from the test centre on Gipton Approach, south and east
 * where route 1 goes north: pulling up and moving off on Gipton Approach, right at its end on to Wykebeck Valley Road,
 * left on to York Road, east to the Killingbeck lights and back along York Road over its crossing and through the Selby Road lights, and right at the
 * Gipton Approach lights for the centre. Chosen from the map and the published evidence
 * (content/packs/leeds-old-fire-station/ROUTES.md).
 * Scene leeds-old-fire-station-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the corner hides Wykebeck Valley Road to the south until there.)
  'valley-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-120.4,74.6)},when:{actor:'valley-car',at:p(-103.6,117.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Gipton Approach.'}},
  // (At the line: the bend hides York Road to the west until there.)
  'york-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-8.3,391.4)},when:{actor:'york-car',at:p(-29.4,410.7)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Wykebeck Valley Road.'}},
  'killingbeck-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(509.3,153.7)},lights:'red',when:{actor:'killingbeck-pedestrian',at:p(483.4,167.3)},frame:{yaw:0,pitch:52,shift:6},
    state:'Approaching the Killingbeck lights. They are red.'}},
  'highways-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(231.7,293.8)},lights:'red',when:{actor:'highways-pedestrian',at:p(193.9,315)},frame:{yaw:0,pitch:52,shift:6},
    state:'Approaching the crossing at 40 mph. The lights are red.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'gipton-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-528.3,492)},when:{actor:'oncoming-car',at:p(-563.5,474.9)},frame:{yaw:0,pitch:40,shift:-3},
    state:'Waiting at the Gipton Approach lights to turn right.'}},
  'selby-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(13.1,412.6)},lights:'red',when:{actor:'selby-pedestrian',at:p(-24.4,434.2)},frame:{yaw:0,pitch:52,shift:6},
    state:'Approaching the Selby Road lights. They are red.'}}
};

export const LEEDS_OLD_FIRE_STATION_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'leeds-old-fire-station-2',
  title:'Leeds (The Old Fire Station): York Road',
  scene:'leeds-old-fire-station-route-2',
  briefing:'Leeds (The Old Fire Station), York Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-515.2,z:364,headingDeg:179},
  // The car park, Gipton Approach north-east, Wykebeck Valley Road south, York Road east to Oak Tree Lane and
  // back west, right at the Gipton Approach lights, and Gipton Approach to the car park.
  through:pts([[-496.6,388.9],[-401.6,323.9],[-201.6,143.9],[-40,330],[150,320],[700,10],[300,250],[-150,478],[-501.6,415.9],[-521.6,393.9]]),
  // Out of the car park clear of the kerb tip between its way out and the gap across (as route 1). Kept out from the island tip turning right at the end of Gipton Approach (the car crossed it), and clear of the street-name post turning right off York Road into it. Pulled in to the kerb on Gipton Approach (no cars parked along it: room for the cyclist to pass).
  shifts:[{from:p(-492,395.1),to:p(-487.3,396.6),left:1.5},{from:p(-126,80),to:p(-110.8,88.1),left:0.8},{from:p(-543.4,487.7),to:p(-548,480.6),left:1},{from:p(-376,302.9),to:p(-357.4,286.3),left:0.5}],
  actors:[
    // Behind the car up Gipton Approach, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'valley-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(VALLEY_CAR)},
    {id:'york-car',name:'grey car',colour:'#555b63',speed:12,path:pts(YORK_CAR)},
    // On the crossing over York Road westbound at the Killingbeck lights, from the car's side.
    {id:'killingbeck-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[484.6,169.7],[480.6,161.7],[479.9,160.2]])},
    // On the crossing over York Road westbound by Highways, from the car's side.
    {id:'highways-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[195.2,317.4],[191,309.4],[190.3,308]])},
    // On the crossing over York Road westbound at the Selby Road lights, from the car's side.
    {id:'selby-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-23.4,436],[-27.8,428.2],[-28.5,426.8]])},
    {id:'oncoming-car',name:'orange car',colour:'#cc5a14',speed:11,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'gipton-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Gipton Approach, past Brander Approach',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-397,322),
      starts:[{actor:'cyclist',at:p(-435.8,354.7),delay:0}],
      endAt:p(-357.4,286.3),
      selfCancel:false,
      // The pull-up, and Brander Approach behind it.
      quiet:[{x:-337.8,z:269,radius:34},{x:-404,z:327,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-376,302.9)},frame:{yaw:-15,pitch:28},state:'On Gipton Approach at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-357.4,286.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight past Brander Approach, clear of the junction.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Brander Approach could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of Brander Approach; mirrors, then signal left.'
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
      id:'gipton-move-off',
      turn:'right',
      title:'Moving off',
      where:'Gipton Approach, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-357.4,286.3),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-435.8,354.7),delay:0}],
      endAt:p(-307,242),
      quiet:[{x:-337.8,z:269,radius:50}],
      place:{
        check:{pause:{kind:'stop',at:p(-357.4,286.3)},when:{actor:'cyclist',at:p(-376,302.8)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-357.4,286.3)},when:{actor:'cyclist',at:p(-331.4,263)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
              message:'The cyclist had gone by, on up Gipton Approach, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'valley-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Gipton Approach, right on to Wykebeck Valley Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-175.5,124.0),
      // (Set going as the car comes up Gipton Approach, so it is there whatever held the car up on the way.)
      starts:[{actor:'valley-car',at:p(-143.9,96),delay:0}],
      endAt:p(-103.9,107.7),
      // The junction, Wykebeck Valley Road to the right, where the blue car comes from, and to the left.
      quiet:[{x:-114,z:72,radius:20},{x:-100,z:125,radius:30},{x:-122,z:30,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-126,80)},frame:{yaw:0,pitch:22},state:'Approaching the end of Gipton Approach.'},
        line:{pause:{kind:'stop',at:p(-120.4,74.6)},when:{actor:'valley-car',at:p(-103.6,117.3)},frame:{yaw:-60,pitch:28},state:'At the end of Gipton Approach.'},
        clear:{pause:{kind:'stop',at:p(-120.4,74.6)},when:{actor:'valley-car',at:p(-120.1,36.8)},frame:{yaw:-20,pitch:28},state:'Still at the end of Gipton Approach.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Wykebeck Valley Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Wykebeck Valley Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up Wykebeck Valley Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up Wykebeck Valley Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Wykebeck Valley Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Wykebeck Valley Road was clear.'
        }
      ]
    },
    {
      id:'york-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Wykebeck Valley Road, left on to York Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-31.5,337.8),
      // (Set going as the car comes down Wykebeck Valley Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'york-car',at:p(-31.5,337.8),delay:0}],
      endAt:p(42.1,373.2),
      quietUntil:p(569.2,122.8),
      // The junction, York Road to the right, where the grey car comes from, and York Road ahead; and York Road westbound coming
      // back to the Killingbeck lights, kept quiet until the car is there (in traffic, it came up close behind a cyclist stopped there).
      quiet:[{x:-5,z:395,radius:18},{x:-45,z:420,radius:30},{x:30,z:380,radius:20},{x:560,z:128,radius:20},{x:590,z:113,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-25.7,367.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Wykebeck Valley Road.'},
        line:{pause:{kind:'stop',at:p(-8.3,391.4)},when:{actor:'york-car',at:p(-29.4,410.7)},frame:{yaw:-70,pitch:26},state:'At the end of Wykebeck Valley Road.'},
        clear:{pause:{kind:'stop',at:p(-8.3,391.4)},when:{actor:'york-car',at:p(23,382.4)},frame:{yaw:-30,pitch:26},state:'Still at the end of Wykebeck Valley Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on York Road knows where you are going.'}},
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
              message:'Look right first: York Road is a dual carriageway here, and all its traffic on this side comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming along York Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming along York Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be crossing the end of Wykebeck Valley Road on foot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and York Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the grey car had gone by and York Road was clear.'
        }
      ]
    },
    {
      id:'killingbeck-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'York Road westbound at the Killingbeck lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(569.2,122.8),
      // (Set going as the car comes up to the lights, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'killingbeck-pedestrian',at:p(569.2,122.8),delay:0}],
      lights:p(482.6,165.7),
      endAt:p(462.2,176.9),
      // The lights, the approach to them, and York Road just past them.
      quiet:[{x:483,z:166,radius:22},{x:510,z:153,radius:16},{x:462,z:177,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(509.3,153.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Killingbeck lights at 40 mph.'},
        line:{pause:{kind:'stop',at:p(490.3,163.9)},lights:'red',when:{actor:'killingbeck-pedestrian',at:p(483.4,167.3)},frame:{yaw:0,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(490.3,163.9)},lights:'red',when:{actor:'killingbeck-pedestrian',at:p(481,162.5)},frame:{yaw:0,pitch:30},state:'Still at the lights.'}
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
      id:'highways-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'York Road westbound, the signal crossing by Highways',
      instruction:'Follow the road ahead, please.',
      instructAt:p(291.7,260.7),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'highways-pedestrian',at:p(291.7,260.7),delay:0}],
      lights:p(193.1,313.4),
      endAt:p(168.9,327.9),
      quietUntil:p(13.1,412.6),
      // The crossing, the approach to it, and York Road just past it; and the lanes at the Selby Road lights, kept quiet
      // until the car comes to them.
      quiet:[{x:193,z:313,radius:22},{x:230,z:294,radius:16},{x:169,z:328,radius:16},{x:-5,z:425,radius:14},{x:-20,z:431,radius:12},{x:-30,z:438,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(231.7,293.8)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 40 mph.'},
        line:{pause:{kind:'stop',at:p(199,312.3)},lights:'red',when:{actor:'highways-pedestrian',at:p(193.9,315)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(199,312.3)},lights:'red',when:{actor:'highways-pedestrian',at:p(191.5,310.3)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
      id:'selby-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'York Road westbound at the Selby Road lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(26.7,405.0),
      // (Set going as the car comes up to the lights, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'selby-pedestrian',at:p(26.7,405.0),delay:0}],
      lights:p(-25.6,432.1),
      endAt:p(-119.7,483.4),
      // The lights, the approach to them, and York Road through the junction (one set of lights).
      quiet:[{x:-25,z:432,radius:22},{x:10,z:413,radius:16},{x:-70,z:460,radius:22},{x:-110,z:478,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(13.1,412.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Selby Road lights at 40 mph.'},
        line:{pause:{kind:'stop',at:p(-18.6,430.2)},lights:'red',when:{actor:'selby-pedestrian',at:p(-24.4,434.2)},frame:{yaw:0,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-18.6,430.2)},lights:'red',when:{actor:'selby-pedestrian',at:p(-27.4,428.9)},frame:{yaw:0,pitch:30},state:'Still at the lights.'}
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
      id:'gipton-turn',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'York Road at the Gipton Approach lights, right into Gipton Approach',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-479,497.5),
      // (Set going as the car comes up to the lights, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-479,497.5),delay:0}],
      lights:p(-466.6,500.8),lightsAll:true,
      endAt:p(-548,480.6),
      // The junction, York Road to the west where the orange car comes from, and Gipton Approach.
      quiet:[{x:-528,z:490,radius:20},{x:-570,z:476,radius:30},{x:-550,z:470,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-498,494.4)},frame:{yaw:0,pitch:20},state:'At the Gipton Approach lights on green, turning right.'},
        centre:{pause:{kind:'stop',at:p(-528.3,492)},when:{actor:'oncoming-car',at:p(-563.5,474.9)},frame:{yaw:0,pitch:32},state:'Waiting in the junction to turn right into Gipton Approach.'},
        clear:{pause:{kind:'stop',at:p(-528.3,492)},when:{actor:'oncoming-car',at:p(-494.8,476.1)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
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
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The orange car coming along York Road the other way had its green too and was a few seconds away; turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the orange car coming the other way through the lights has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Gipton Approach',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Gipton Approach is clear to turn into, then go: the orange car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
