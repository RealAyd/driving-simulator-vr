import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,FERRY_CAR,MEYRICK_CAR,PEMBROKE_CAR,STRANRAER_CAR,VIC_CAR} from './pembrokeDockRoute3Paths';

/**
 * Pembroke Dock route 3, Pennar and Military Road: eight challenges from the test centre in the Royal Dockyard on
 * Admiralty Way: down Melville Terrace and left at its end on to Victoria Road, Bellevue Terrace and Treowen Road, right
 * into Military Road, pulling up and moving off on it, round by Stranraer Lane, Stranraer Road and Stranraer Avenue and
 * ahead at the Links Drive mini-roundabout, left out of Military Road on to Treowen Road, back up Bellevue Terrace and
 * Victoria Road to Pembroke Street, left at the Pembroke Street mini-roundabout into Melville Street, and ahead at the
 * Admiralty Way mini-roundabout from Melville Terrace. Chosen from the map and the published evidence
 * (content/packs/pembroke-dock/ROUTES.md). Scene pembroke-dock-route-3 (OpenStreetMap). A practice route, not a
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first taken where the
 * hazard is in view: at the line where a corner hides it until there, in the road where the oncoming car sets when the
 * car gets there. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Victoria Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-405.9,-190.5)},when:{actor:'victoria-car',at:p(-430.9,-187.6)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Melville Terrace.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'military-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-89.3,509.2)},when:{actor:'oncoming-car',at:p(-110.8,542.9)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Treowen Road to turn right into Military Road.'}},
  // (At the line: the houses on the corner hide Stranraer Lane to the right until there.)
  'links-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-584.2,432.6)},when:{actor:'stranraer-car',at:p(-579.5,461.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Links Drive mini-roundabout.'}},
  // (At the line: the houses on the corner hide Ferry Road to the right until there.)
  'military-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-108.6,516.7)},when:{actor:'treowen-car',at:p(-112.5,552.7)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Military Road.'}},
  'pembroke-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-77.4,-228.6)},when:{actor:'pembroke-car',at:p(-71.1,-257.2)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'At the give way line of the Pembroke Street mini-roundabout.'}},
  // (At the line: the walls on the corner hide Meyrick Owen Way to the right until there.)
  'admiralty-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-352.8,-430.9)},when:{actor:'meyrick-car',at:p(-325.4,-434.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Admiralty Way mini-roundabout.'}}
};

export const PEMBROKE_DOCK_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'pembroke-dock-3',
  title:'Pembroke Dock: Pennar and Military Road',
  scene:'pembroke-dock-route-3',
  briefing:'Pembroke Dock, Pennar and Military Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-324.53,z:-530.27,headingDeg:194.13},
  // Admiralty Way, Melville Terrace, Victoria Road, Bellevue Terrace, Treowen Road, Military Road west, Stranraer Lane,
  // Stranraer Road, Stranraer Avenue, Military Road east, Treowen Road, Bellevue Terrace, Victoria Road, Pembroke Street,
  // Melville Street, Melville Terrace and back up Admiralty Way past the start.
  through:pts([[-390,-250],[-250,-150],[-60,-70],[-14,50],[-50,250],[-85,450],[-300,480],[-590,500],[-683,502],[-664,417],[-400,462],[-150,508],[-60,300],[-14,50],[-60,-70],[-90,-170],[-250,-290],[-372,-360],[-320,-560]]),
  // Pulled in to the kerb on Military Road (no cars parked along it in the scene: room for the cyclist to pass). And kept
  // off the near corner turning left out of Military Road on to Treowen Road (the line touched the pavement).
  shifts:[{from:p(-405.3,463.5),to:p(-444.6,456.2),left:.35},{from:p(-105.1,517.3),to:p(-93.4,511.5),left:-.8}],
  actors:[
    {id:'victoria-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(VIC_CAR)},
    {id:'oncoming-car',name:'black car',colour:'#1f2328',speed:9,path:pts(FERRY_CAR)},
    // Behind the car along Military Road, past it at the kerb, and on through the Links Drive mini-roundabout.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'stranraer-car',name:'green car',colour:'#15803d',speed:8,path:pts(STRANRAER_CAR)},
    {id:'treowen-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(FERRY_CAR)},
    {id:'pembroke-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(PEMBROKE_CAR)},
    {id:'meyrick-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(MEYRICK_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'Melville Terrace, left on to Victoria Road',
      instruction:'When you\'re ready, drive on, go straight ahead at the mini-roundabout and at the crossroads, then turn left at the end of the road, please.',
      instructAt:p(-324.53,-530.27),
      // (Set going as the car comes down Melville Terrace past the crossroads, so it is there whatever the start.)
      starts:[{actor:'victoria-car',at:p(-382.6,-300.8),delay:0}],
      endAt:p(-365.8,-175.4),
      // The mini-roundabout and its arms, the crossroads with Melville Street and Fort Road, the end of Melville Terrace,
      // Victoria Road to the right, where the orange car comes from, and to the left, where it goes.
      quiet:[{x:-349,z:-441,radius:22},{x:-380,z:-460,radius:20},{x:-320,z:-433,radius:20},{x:-380,z:-320,radius:24},{x:-410,z:-330,radius:22},{x:-345,z:-311,radius:22},
        {x:-405,z:-184,radius:20},{x:-445,z:-188,radius:30},{x:-360,z:-175,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-399.8,-222.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of Melville Terrace at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-405.9,-190.5)},when:{actor:'victoria-car',at:p(-430.9,-187.6)},frame:{yaw:-70,pitch:26},state:'At the end of Melville Terrace.'},
        clear:{pause:{kind:'stop',at:p(-405.9,-190.5)},when:{actor:'victoria-car',at:p(-362.3,-174.6)},frame:{yaw:-20,pitch:26},state:'Still at the end of Melville Terrace.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come up to Victoria Road, so the drivers on it know where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes along Victoria Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Victoria Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Victoria Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be coming along Victoria Road or overtaking towards you.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Victoria Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Victoria Road was clear.'
        }
      ]
    },
    {
      id:'military-right',
      turn:'right',
      title:'Junction, right turn',
      where:'Treowen Road, right into Military Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-94.1,427.4),
      // (Set going as the car comes along Treowen Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-36.8,215),delay:0}],
      endAt:p(-130.3,515.8),
      // The junction, Ferry Road opposite, where the oncoming car comes from, and Military Road.
      quiet:[{x:-94,z:517,radius:22},{x:-110,z:560,radius:30},{x:-135,z:514,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-92,457.3)},frame:{yaw:0,pitch:20},state:'On Treowen Road at 20 mph.'},
        centre:{pause:{kind:'stop',at:p(-89.3,509.2)},when:{actor:'oncoming-car',at:p(-110.8,542.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Military Road.'},
        clear:{pause:{kind:'stop',at:p(-89.3,509.2)},when:{actor:'oncoming-car',at:p(-93,481.1)},frame:{yaw:30,pitch:32},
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
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The black car coming up Ferry Road towards you, going on along Treowen Road, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the black car coming up Ferry Road towards you was close, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Military Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing more was coming up Ferry Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Military Road is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'military-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Military Road, on the straight between Phillips Lane and Davies Lane',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-346.4,474.6),
      starts:[{actor:'cyclist',at:p(-346.4,474.6),delay:0}],
      endAt:p(-444.6,456.2),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:-445,z:456,radius:34},{x:-395,z:462,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-405.3,463.5)},frame:{yaw:-15,pitch:28},state:'On Military Road at 20 mph.'},
        stopped:{pause:{kind:'stop',at:p(-444.6,456.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Phillips Lane or Davies Lane could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the side roads; mirrors, then signal left.'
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
      id:'military-move-off',
      turn:'right',
      title:'Moving off',
      where:'Military Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-444.6,456.2),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-346.4,474.6),delay:0}],
      endAt:p(-484,448.8),
      // (And the way round by Stranraer Lane, Stranraer Road and Stranraer Avenue, narrow, kept quiet until the car is
      // back on Military Road: in traffic the car stood for good at the corner into Stranraer Avenue.)
      quietUntil:p(-642.9,420.1),
      quiet:[{x:-445,z:456,radius:50},{x:-500,z:446,radius:20},{x:-573,z:437,radius:22},{x:-585,z:490,radius:26},{x:-597,z:534,radius:22},
        {x:-640,z:532,radius:28},{x:-682,z:508,radius:24},{x:-675,z:465,radius:26},{x:-669,z:423,radius:24}],
      place:{
        check:{pause:{kind:'stop',at:p(-444.6,456.2)},when:{actor:'cyclist',at:p(-428.5,456.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-444.6,456.2)},when:{actor:'cyclist',at:p(-475.8,448.9)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on towards the mini-roundabout, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'links-mini',
      title:'Mini-roundabout, straight ahead',
      where:'Military Road at the Links Drive mini-roundabout, ahead',
      instruction:'At the mini-roundabout, go straight ahead, please.',
      instructAt:p(-642.9,420.1),
      starts:[{actor:'stranraer-car',at:p(-642.9,420.1),delay:0}],
      endAt:p(-551.9,434.7),
      // The mini-roundabout, Stranraer Lane to the right, where the green car comes from, Links Drive, and Military Road
      // on the far side.
      quiet:[{x:-573,z:437,radius:22},{x:-580,z:470,radius:28},{x:-590,z:405,radius:26},{x:-540,z:441,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-618.3,424.7)},frame:{yaw:0,pitch:22},state:'On Military Road, approaching the mini-roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-584.2,432.6)},when:{actor:'stranraer-car',at:p(-579.5,461.4)},frame:{yaw:-60,pitch:30},
          state:'At the give way line of the mini-roundabout.'},
        clear:{pause:{kind:'stop',at:p(-584.2,432.6)},when:{actor:'stranraer-car',at:p(-570.4,400.6)},frame:{yaw:-15,pitch:30},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know what is behind.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are turning into Links Drive. Going straight ahead, give no signal.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round into Stranraer Lane: the green car\'s driver would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: traffic from the right goes first.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming up Stranraer Lane, on your right, was close, going straight over the mini-roundabout across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming up Stranraer Lane, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went over. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on into Links Drive and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone into Links Drive.'
        }
      ]
    },
    {
      id:'military-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Military Road, left on to Treowen Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-197.9,499.5),
      // (Set going as the car comes back along Military Road, so it comes up Ferry Road as the car gets to the line.)
      starts:[{actor:'treowen-car',at:p(-414,458.8),delay:0}],
      endAt:p(-93,480.2),
      // The junction, Ferry Road to the right, where the red car comes from, and Treowen Road to the left.
      quiet:[{x:-96,z:517,radius:22},{x:-110,z:560,radius:30},{x:-93,z:480,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-129.2,512.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of Military Road at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-108.6,516.7)},when:{actor:'treowen-car',at:p(-112.5,552.7)},frame:{yaw:-70,pitch:26},state:'At the end of Military Road.'},
        clear:{pause:{kind:'stop',at:p(-108.6,516.7)},when:{actor:'treowen-car',at:p(-93,481.1)},frame:{yaw:-30,pitch:26},state:'Still at the end of Military Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Treowen Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes from the right, up Ferry Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up Ferry Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up Ferry Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be coming down Treowen Road or overtaking towards you.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Treowen Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Treowen Road was clear.'
        }
      ]
    },
    {
      id:'pembroke-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Pembroke Street at the mini-roundabout, left into Melville Street',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-102.5,-128.9),
      // (Set going as the car comes up Pembroke Street, so it comes down to the mini-roundabout as the car gets there.)
      starts:[{actor:'pembroke-car',at:p(-92.7,-167.7),delay:0}],
      endAt:p(-111.5,-247.9),
      // (And Melville Street, narrow with cars parked, kept quiet until the car is in Melville Terrace.)
      quietUntil:p(-372.1,-348.3),
      // The mini-roundabout, Pembroke Street ahead, where the white car comes from, Melville Street, the Market Street
      // mini-roundabout and the crossroads with Melville Terrace.
      // (Also the turn from Victoria Road into Pembroke Street just before: traffic crept past the car waiting there.)
      quiet:[{x:-106,z:-99,radius:24},{x:-140,z:-110,radius:22},{x:-60,z:-80,radius:20},{x:-73,z:-240,radius:22},{x:-65,z:-280,radius:26},{x:-110,z:-248,radius:22},{x:-144,z:-257,radius:22},{x:-210,z:-273,radius:40},
        {x:-300,z:-297,radius:45},{x:-380,z:-320,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-88,-187.1)},frame:{yaw:0,pitch:22},state:'On Pembroke Street, approaching the mini-roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-77.4,-228.6)},when:{actor:'pembroke-car',at:p(-71.1,-257.2)},frame:{yaw:-20,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-77.4,-228.6)},when:{actor:'pembroke-car',at:p(-124.4,-251.1)},frame:{yaw:-40,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers at the mini-roundabout know you are turning into Melville Street.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: you give way to traffic coming round from the right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Pembroke Street was going round the mini-roundabout into Melville Street, across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Creeping forward only puts the front of the car into the white car\'s way as it comes round.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down Pembroke Street was going round into Melville Street, across your way.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone on along Melville Street and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone on along Melville Street.'
        }
      ]
    },
    {
      id:'admiralty-mini',
      title:'Mini-roundabout, straight ahead',
      where:'Melville Terrace at the Admiralty Way mini-roundabout, ahead into Admiralty Way',
      instruction:'At the mini-roundabout, go straight ahead, please.',
      instructAt:p(-368.4,-367.9),
      starts:[{actor:'meyrick-car',at:p(-368.4,-367.9),delay:0}],
      endAt:p(-342.5,-471.5),
      // The mini-roundabout, Meyrick Owen Way to the right, where the blue car comes from, Whites Farm Way and Admiralty
      // Way.
      quiet:[{x:-349,z:-441,radius:22},{x:-310,z:-430,radius:30},{x:-385,z:-450,radius:24},{x:-340,z:-475,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-359.7,-401.8)},frame:{yaw:0,pitch:22},state:'On Melville Terrace, approaching the mini-roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-352.8,-430.9)},when:{actor:'meyrick-car',at:p(-325.4,-434.2)},frame:{yaw:-60,pitch:30},
          state:'At the give way line of the mini-roundabout.'},
        clear:{pause:{kind:'stop',at:p(-352.8,-430.9)},when:{actor:'meyrick-car',at:p(-382.8,-448)},frame:{yaw:-15,pitch:30},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know what is behind.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are turning into Whites Farm Way. Going straight ahead, give no signal.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round into Meyrick Owen Way: the blue car\'s driver would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: traffic from the right goes first.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Meyrick Owen Way, on your right, was close, going straight over the mini-roundabout across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Meyrick Owen Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went over. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone on into Whites Farm Way and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone into Whites Farm Way.'
        }
      ]
    }
  ]
},BEFORE));
