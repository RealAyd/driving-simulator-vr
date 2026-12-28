import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BUSHFIELD_PEDESTRIAN,BUSHFIELD_TURN_CAR,CYCLIST,KINGS_MILL_RIGHT_CAR,SPENCER_RIGHT_CAR,TEST_CENTRE_TURN_CAR,THREE_ARCH_ROUNDABOUT_CAR} from './redhillAerodromeRoute1Paths';

/**
 * Redhill Aerodrome, Kings Mill Lane and Mason's Bridge Road: eight challenges from the test centre at the aerodrome. Chosen from the map and the published evidence (content/packs/redhill-aerodrome/ROUTES.md). Scene redhill-aerodrome-route-1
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
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};
void HORN;void WRONG_LEFT;void WRONG_RIGHT;void NOT_TURNING;void PED_HORN;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'kings-mill-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-177.7,346.5)},when:{actor:'kings-mill-right-car',at:p(-209.0,336.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Kings Mill Lane, at the edge of Mason\'s Bridge Road.'}},
  'three-arch-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-986.7,-290.0)},when:{actor:'three-arch-roundabout-car',at:p(-979.7,-314.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'bushfield-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-830.1,-177.4)},when:{actor:'bushfield-turn-car',at:p(-795.5,-162.8)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Bushfield Drive.'}},
  'spencer-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-483.1,103.1)},when:{actor:'spencer-right-car',at:p(-460.4,148.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Spencer Way, at the edge of Mason\'s Bridge Road.'}},
  'test-centre-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(576.2,-255.8)},when:{actor:'test-centre-turn-car',at:p(604.1,-276.3)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into the test centre.'}}
};

export const REDHILL_AERODROME_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'redhill-aerodrome-1',
  title:'Redhill Aerodrome: Kings Mill Lane and Mason\'s Bridge Road',
  scene:'redhill-aerodrome-route-1',
  briefing:'Redhill Aerodrome: Kings Mill Lane and Mason\'s Bridge Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:580.3,z:-253.7,headingDeg:260},
  through:pts([[-375,260],[-538,-76],[-725,-160],[-920,-240],[-883,-209],[-832,-90],[-759,71],[-609,112],[-564,133],[-375,260],[112,118],[590,-215]]),
  shifts:[{from:p(-600.5,132.9),to:p(-589.7,138.8),left:-0.35},{from:p(-450.0,180.6),to:p(-458.1,157.0),left:.5}],
  // (Yeoman Way, narrow between parked cars: those coming in from Spencer Way met those going up it, the learner among them, 57 s.)
  clear:[{x:-612,z:102,radius:42,from:p(-722.4,90.7),to:p(-540,122.5)}],
  actors:[
    {id:'kings-mill-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(KINGS_MILL_RIGHT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'three-arch-roundabout-car',name:'grey car',colour:'#9ca3af',speed:8,path:pts(THREE_ARCH_ROUNDABOUT_CAR)},
    {id:'bushfield-turn-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(BUSHFIELD_TURN_CAR)},
    {id:'bushfield-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(BUSHFIELD_PEDESTRIAN)},
    {id:'spencer-right-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(SPENCER_RIGHT_CAR)},
    {id:'test-centre-turn-car',name:'black car',colour:'#1f2328',speed:9,path:pts(TEST_CENTRE_TURN_CAR)}
  ],
  challenges:[
    {
      id:'kings-mill-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Kings Mill Lane, right on to Mason\'s Bridge Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-167.9,258.4),
      starts:[{actor:'kings-mill-right-car',at:p(-167.9,258.4),delay:0}],
      endAt:p(-227.6,330.8),
      quiet:[{x:-178,z:347,radius:18},{x:-209,z:337,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-174.2,328.9)},frame:{yaw:0,pitch:22},state:'On Kings Mill Lane, Mason\'s Bridge Road ahead.'},
        line:{pause:{kind:'stop',at:p(-177.7,346.5)},when:{actor:'kings-mill-right-car',at:p(-209.0,336.9)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-177.7,346.5)},when:{actor:'kings-mill-right-car',at:p(-165.3,368.6)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Mason\'s Bridge Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Mason\'s Bridge Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Mason\'s Bridge Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Mason\'s Bridge Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Mason\'s Bridge Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'masons-bridge-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Mason\'s Bridge Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-438.7,208.2),
      starts:[{actor:'cyclist',at:p(-438.7,208.2),delay:0}],
      endAt:p(-458.1,157.0),
      selfCancel:false,
      quiet:[{x:-458,z:157,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-450.0,180.6)},frame:{yaw:-15,pitch:28},state:'On Mason\'s Bridge Road.'},
        stopped:{pause:{kind:'stop',at:p(-458.1,157.0)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the junctions.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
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
      id:'masons-bridge-move-off',
      turn:'right',
      title:'Moving off',
      where:'Mason\'s Bridge Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-458.1,157.0),
      starts:[{actor:'cyclist',at:p(-438.7,208.2),delay:0}],
      endAt:p(-469.0,123.7),
      quietUntil:p(-482.1,85.9),
      quiet:[{x:-458,z:157,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(-458.1,157.0)},when:{actor:'cyclist',at:p(-450.1,176.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-458.1,157.0)},when:{actor:'cyclist',at:p(-469.0,123.8)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'three-arch-roundabout',
      turn:'right',
      title:'Roundabout, all the way round (fourth exit)',
      where:'Three Arch Road at the hospital roundabout, fourth exit, back along Three Arch Road',
      instruction:'At the roundabout, take the fourth exit, please.',
      instructAt:p(-915.2,-229.2),
      starts:[{actor:'three-arch-roundabout-car',at:p(-915.2,-229.2),delay:0}],
      endAt:p(-970.5,-276.1),
      quiet:[{x:-999,z:-310,radius:22},{x:-974,z:-279,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-967.7,-271.5)},frame:{yaw:0,pitch:22},state:'On Three Arch Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-986.7,-290.0)},when:{actor:'three-arch-roundabout-car',at:p(-979.7,-314.4)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-986.7,-290.0)},when:{actor:'three-arch-roundabout-car',at:p(-1009.6,-294.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are taking the fourth exit.'}},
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car in the grey car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'bushfield-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Three Arch Road, right into Bushfield Drive',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-894.5,-218.3),
      starts:[{actor:'bushfield-turn-car',at:p(-901.6,-220.9),delay:0}],
      endAt:p(-828.2,-145.2),
      quiet:[{x:-830,z:-177,radius:14},{x:-796,z:-163,radius:22},{x:-902,z:-221,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-859.3,-192.5)},frame:{yaw:0,pitch:20},state:'On Three Arch Road.'},
        centre:{pause:{kind:'stop',at:p(-830.1,-177.4)},when:{actor:'bushfield-turn-car',at:p(-795.5,-162.8)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Bushfield Drive.'},
        clear:{pause:{kind:'stop',at:p(-830.1,-177.4)},when:{actor:'bushfield-turn-car',at:p(-857.8,-189.0)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The blue car was coming along Three Arch Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming along Three Arch Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Bushfield Drive',
              message:'Look into Bushfield Drive before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Bushfield Drive is clear, then turn: the blue car had gone by.'
        }
      ]
    },
    {
      id:'bushfield-pedestrian',
      title:'Pedestrian stepping out',
      where:'Bushfield Drive, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-777.0,31.4),
      starts:[{actor:'bushfield-pedestrian',at:p(-777.0,31.4),delay:0}],
      endAt:p(-676.3,75.8),
      quiet:[{x:-749,z:87,radius:26},{x:-712,z:90,radius:38}],
      place:{
        approach:{pause:{kind:'moving',at:p(-771.9,42.3)},when:{actor:'bushfield-pedestrian',at:p(-747.3,85.9)},frame:{yaw:0,pitch:28},
          state:'On Bushfield Drive.'},
        held:{pause:{kind:'stop',at:p(-756.2,72.5)},when:{actor:'bushfield-pedestrian',at:p(-753.6,89.1)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    },
    {
      id:'spencer-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Spencer Way, right on to Mason\'s Bridge Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-567.7,132.2),
      starts:[{actor:'spencer-right-car',at:p(-567.7,132.2),delay:0}],
      endAt:p(-458.0,148.5),
      quiet:[{x:-483,z:103,radius:18},{x:-460,z:149,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-500.0,109.2)},frame:{yaw:0,pitch:22},state:'On Spencer Way, Mason\'s Bridge Road ahead.'},
        line:{pause:{kind:'stop',at:p(-483.1,103.1)},when:{actor:'spencer-right-car',at:p(-460.4,148.7)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-483.1,103.1)},when:{actor:'spencer-right-car',at:p(-478.2,97.1)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Mason\'s Bridge Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Mason\'s Bridge Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Mason\'s Bridge Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Mason\'s Bridge Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Mason\'s Bridge Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'test-centre-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Kings Mill Lane, right into the test centre',
      instruction:'Take the next road on the right, please.',
      instructAt:p(470.8,-232.3),
      starts:[{actor:'test-centre-turn-car',at:p(470.8,-232.3),delay:0}],
      endAt:p(593.9,-211.7),
      quiet:[{x:576,z:-256,radius:14},{x:604,z:-276,radius:22},{x:471,z:-232,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(535.3,-246.5)},frame:{yaw:0,pitch:20},state:'On Kings Mill Lane.'},
        centre:{pause:{kind:'stop',at:p(576.2,-255.8)},when:{actor:'test-centre-turn-car',at:p(604.1,-276.3)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(576.2,-255.8)},when:{actor:'test-centre-turn-car',at:p(538.8,-244.0)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The black car was coming along Kings Mill Lane towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the black car coming along Kings Mill Lane towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the test centre',
              message:'Look into the test centre before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the test centre is clear, then turn: the black car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
