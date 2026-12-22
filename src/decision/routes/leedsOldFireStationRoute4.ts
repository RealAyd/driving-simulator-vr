import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,SELBY_CAR} from './leedsOldFireStationRoute4Paths';

/**
 * Leeds (The Old Fire Station), Osmondthorpe Lane and Halton Moor: eight challenges from the test centre on Gipton
 * Approach: out of the car park across to the south-west carriageway, right at the York Road lights, left at the
 * Osmondthorpe Lane lights, Osmondthorpe Lane south (pulling up and moving off), Halton Moor Road, left into Halton Moor
 * Avenue and north over its signal crossing, left on to Selby Road, ahead over York Road at the Selby Road lights,
 * Wykebeck Valley Road north and right into Gipton Approach back to the car park. Chosen from the map and the
 * published evidence (content/packs/leeds-old-fire-station/ROUTES.md). Scene leeds-old-fire-station-route-4
 * (OpenStreetMap). A practice route, not a confirmed test route.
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
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-88.4,-455.1)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Driving down Gipton Approach to the York Road lights. They are red.'}},
  'osmondthorpe-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-317.1,-358.8)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On York Road, the Osmondthorpe Lane lights ahead. They are red.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'halton-moor-left':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(-157,934.2)},when:{actor:'avenue-walker',at:p(-139,925.6)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Halton Moor Road, turning left into Halton Moor Avenue.'}},
  'halton-moor-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(249.1,174.7)},lights:'red',when:{actor:'crossing-pedestrian',at:p(276.4,151.2)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Halton Moor Avenue. The lights are red.'}},
  // (At the line: the trees on the corner hide Selby Road to the right until there.)
  'selby-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(696.1,-134.3)},when:{actor:'selby-car',at:p(717.1,-131.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Halton Moor Avenue.'}},
  'selby-york-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(356.7,-366.9)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Selby Road, the York Road lights ahead. They are red.'}}
};

export const LEEDS_OLD_FIRE_STATION_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'leeds-old-fire-station-4',
  title:'Leeds (The Old Fire Station): Osmondthorpe Lane and Halton Moor',
  scene:'leeds-old-fire-station-route-4',
  briefing:'Leeds (The Old Fire Station), Osmondthorpe Lane and Halton Moor: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-121,z:-504.3,headingDeg:179},
  // The car park and the gap across Gipton Approach, the York Road lights, York Road west, Osmondthorpe Lane, Halton Moor
  // Road, Halton Moor Avenue, Selby Road, the Selby Road lights, Wykebeck Valley Road and Gipton Approach back to the car park.
  through:pts([[-88.9,-456],[-143,-375],[-245,-372],[-374,-330],[-372,-220],[-395,-62],[-454,142],[-413,391],[-304,696],[-245,920],[-156,936],[-70,833],[15,579],
    [111,349],[256,169],[457,-10],[663,-107],[577,-219],[433,-320],[315,-404],[318,-425],[345,-445],[371,-470],[358,-546],[300,-760],[203,-712],[42,-569],
    [-89,-451],[-116,-458],[-140,-482]]),
  shifts:[
    // Pulled in to the kerb on Osmondthorpe Lane (nothing parked either side: room for the cyclist to pass).
    {from:p(-443.9,99.4),to:p(-452.8,153.1),left:0.4}],
  actors:[
    // Behind the car along Osmondthorpe Lane, past it at the kerb, and on towards Rookwood Street.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // Along the footway on the car's side of Halton Moor Road, across the mouth of Halton Moor Avenue.
    {id:'avenue-walker',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-124,925.6],[-127,925.6],[-130,925.6],[-133,925.6],[-136,925.6],[-139,925.6],[-142,925.6],[-145,925.6],[-148,925.6],[-151,925.5]])},
    // On the crossing on Halton Moor Avenue, from the far (east) kerb across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[278.8,153.4],[276.4,151.2],[274,149.1],[272.8,148],[271.6,147],[270.3,145.8],[269.2,144.8]])},
    {id:'selby-car',name:'grey car',colour:'#6b7280',speed:9,path:pts(SELBY_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: traffic lights, right turn',
      where:'Out of the car park and down Gipton Approach, right at the York Road lights',
      instruction:'When you\'re ready, drive out of the test centre, and at the traffic lights turn right, please.',
      instructAt:p(-121,-504.3),
      starts:[],
      lights:p(-106.2,-410.6),lightsAll:true,
      endAt:p(-118.3,-374),
      // The end of Gipton Approach, York Road both ways, and York Road west, where the car goes.
      quiet:[{x:-106,z:-405,radius:20},{x:-60,z:-370,radius:26},{x:-118,z:-374,radius:18},{x:-160,z:-376,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-88.4,-455.1)},lights:'red',frame:{yaw:0,pitch:22},state:'Driving down Gipton Approach to the York Road lights.'},
        line:{pause:{kind:'stop',at:p(-104.3,-423.7)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-104.3,-423.7)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with York Road traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look both ways along York Road for anyone late through the lights, and at the crossings, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways along York Road, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'osmondthorpe-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'York Road, left at the lights into Osmondthorpe Lane',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-297.5,-362.7),
      starts:[],
      lights:p(-359.2,-357.5),lightsAll:true,
      endAt:p(-371.2,-320.7),
      // The junction, its crossing, and Osmondthorpe Lane, where the car goes.
      quiet:[{x:-362,z:-355,radius:22},{x:-372,z:-320,radius:18},{x:-400,z:-350,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-317.1,-358.8)},lights:'red',frame:{yaw:0,pitch:22},state:'On York Road, the Osmondthorpe Lane lights ahead.'},
        line:{pause:{kind:'stop',at:p(-347.9,-355.9)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-347.9,-355.9)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with people crossing at the junction. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing over Osmondthorpe Lane and your left mirror for a cyclist before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Check the crossing and your left side, then turn left: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'osmondthorpe-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Osmondthorpe Lane, between Ings Road and Rookwood Street',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-443.9,99.4),
      // (Set going as the direction is given, behind the car.)
      starts:[{actor:'cyclist',at:p(-443.9,99.4),delay:0}],
      endAt:p(-452.8,153.1),
      selfCancel:false,
      // The pull-up, and the road behind it.
      quiet:[{x:-453,z:153,radius:34},{x:-444,z:100,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-451.5,123.2)},frame:{yaw:-15,pitch:28},state:'On Osmondthorpe Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-452.8,153.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the cyclist behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, clear of Ings Road and Rookwood Street.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Ings Road and Rookwood Street could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junctions; mirrors, then signal left.'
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
      id:'osmondthorpe-move-off',
      turn:'right',
      title:'Moving off',
      where:'Osmondthorpe Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-452.8,153.1),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-443.9,99.4),delay:0}],
      endAt:p(-447.4,227.6),
      quiet:[{x:-453,z:153,radius:40},{x:-447,z:228,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-452.8,153.1)},when:{actor:'cyclist',at:p(-454.9,147.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-452.8,153.1)},when:{actor:'cyclist',at:p(-452.9,195.1)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Osmondthorpe Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'halton-moor-left',
      turn:'left',
      title:'Turning left into Halton Moor Avenue',
      where:'Halton Moor Road, left into Halton Moor Avenue',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-196.4,927.3),
      // (Set going as the direction is given: paced to come to the mouth of Halton Moor Avenue as the car gets there.)
      starts:[{actor:'avenue-walker',at:p(-196.4,927.3),delay:0}],
      endAt:p(-127.6,914.1),
      // Halton Moor Road up to Halton Moor Avenue, its mouth, the footway across it, and Halton Moor Avenue.
      quiet:[{x:-160,z:933,radius:14},{x:-140,z:928,radius:14},{x:-128,z:914,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-178.7,930.2)},frame:{yaw:0,pitch:20},state:'On Halton Moor Road at 30 mph.'},
        give:{pause:{kind:'stop',at:p(-157,934.2)},when:{actor:'avenue-walker',at:p(-139,925.6)},frame:{yaw:-30,pitch:32},state:'Turning left into Halton Moor Avenue.'},
        clear:{pause:{kind:'stop',at:p(-157,934.2)},when:{actor:'avenue-walker',at:p(-150,925.5)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'give'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'give',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'turned-into-walker',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned in across the pedestrian',
              message:'Someone was walking across the mouth of Halton Moor Avenue. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Halton Moor Avenue, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Halton Moor Avenue and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Halton Moor Avenue and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Halton Moor Avenue and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    },
    {
      id:'halton-moor-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Halton Moor Avenue, the signal crossing by Neville Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(223,203.7),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(223,203.7),delay:0}],
      lights:p(272.5,150.9),
      endAt:p(295,123.2),
      // The crossing, the approach to it, and Halton Moor Avenue beyond it.
      quiet:[{x:274,z:149,radius:22},{x:249,z:175,radius:18},{x:295,z:123,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(249.1,174.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing on Halton Moor Avenue.'},
        line:{pause:{kind:'stop',at:p(263.7,158.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(272.8,148)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(263.7,158.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(270.3,145.8)},frame:{yaw:0,pitch:30},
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
      id:'selby-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Halton Moor Avenue, left on to Selby Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(654.4,-104.9),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'selby-car',at:p(654.4,-104.9),delay:0}],
      endAt:p(666.7,-164),
      // The junction, Selby Road to the right, where the grey car comes from, and to the left, where it goes.
      quiet:[{x:694,z:-140,radius:16},{x:725,z:-128,radius:22},{x:667,z:-164,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(672.3,-113.8)},frame:{yaw:0,pitch:22},state:'Approaching the end of Halton Moor Avenue.'},
        line:{pause:{kind:'stop',at:p(696.1,-134.3)},when:{actor:'selby-car',at:p(717.1,-131.1)},frame:{yaw:-60,pitch:30},state:'At the end of Halton Moor Avenue.'},
        clear:{pause:{kind:'stop',at:p(696.1,-134.3)},when:{actor:'selby-car',at:p(664.4,-165.6)},frame:{yaw:-20,pitch:30},state:'Still at the end of Halton Moor Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Selby Road knows where you are going.'}},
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
              message:'Look right first: the grey car coming along Selby Road from the right, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming along Selby Road from the right, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car\'s nose into the grey car\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming along Selby Road from the right, in the lane you were joining was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and Selby Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the grey car had gone by and Selby Road was clear.'
        }
      ]
    },
    {
      id:'selby-york-lights',
      title:'Traffic lights',
      where:'Selby Road, ahead over York Road at the lights into Wykebeck Valley Road',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(375.3,-357.2),
      starts:[],
      lights:p(318.6,-391.5),lightsAll:true,
      endAt:p(329.1,-437.9),
      // The junction, York Road both ways, and the way across into Wykebeck Valley Road.
      quiet:[{x:318,z:-395,radius:22},{x:290,z:-385,radius:22},{x:329,z:-438,radius:20},{x:360,z:-450,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(356.7,-366.9)},lights:'red',frame:{yaw:0,pitch:22},state:'On Selby Road, the York Road lights ahead.'},
        line:{pause:{kind:'stop',at:p(326.1,-381.4)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(326.1,-381.4)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts everyone crossing at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down for the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with York Road traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look both ways along York Road for anyone late through the lights before you go across.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways along York Road, then go ahead: the lights were green and the way was clear.'
        }
      ]
    }
  ]
},BEFORE));
