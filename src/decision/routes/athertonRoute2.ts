import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EXIT_CAR,MINI_CAR,TALBOT_CAR} from './athertonRoute2Paths';

/**
 * Atherton (Manchester), Wigan Road and Flapper Fold Lane: eight challenges from the test centre on Gibfield Park
 * Avenue: left out of the test centre on to Gibfield Park Avenue, round its roundabout on to Gibfield Park Way, pulling
 * up and moving off on Gibfield Park Way, left (the first exit) at the Talbot Roundabout, east along Wigan Road (the A577)
 * into Atherton, the signal crossing on Mealhouse Lane, left at the Flapper Fold Lane lights over the crossing, left at
 * the Gloucester Street mini-roundabout, back by Gloucester Street, Bag Lane and Gibfield Park Avenue, and left into the
 * test centre past someone walking across its way in. Chosen from the map and the published evidence
 * (content/packs/atherton-manchester/ROUTES.md). Scene atherton-manchester-route-2 (OpenStreetMap). A practice route,
 * not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the parked cars and the hedge along Gibfield Park Avenue hide the road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-413.2,-307.9)},when:{actor:'exit-car',at:p(-382.7,-329.4)},frame:{yaw:-70,pitch:36,shift:-4},
    state:'At the end of the test centre\'s way out.'}},
  // (At the line: the island and the bend of the entry hide the traffic coming round until there.)
  'talbot-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-478,372)},when:{actor:'talbot-car',at:p(-483.4,382.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Talbot Roundabout.'}},
  'mealhouse-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(237,306.4)},lights:'red',when:{actor:'crossing-pedestrian',at:p(318.4,292.6)},panel:'right',frame:{yaw:0,pitch:48,shift:4},
    state:'On Mealhouse Lane at 20 mph. The crossing\'s lights are red.'}},
  'flapper-fold-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(524.6,271)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Flapper Fold Lane lights on Mealhouse Lane. They are red.'}},
  // (At the line: the houses on the corner hide Gloucester Street to the right until there.)
  'gloucester-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(562.2,44.1)},when:{actor:'mini-car',at:p(590.6,26.7)},frame:{yaw:-50,pitch:36,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'test-centre-turn':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(-403.7,-321.9)},when:{actor:'walker',at:p(-409.5,-316.3)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Gibfield Park Avenue, turning left into the test centre.'}}
};

export const ATHERTON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'atherton-manchester-2',
  title:'Atherton (Manchester): Wigan Road and Flapper Fold Lane',
  scene:'atherton-manchester-route-2',
  briefing:'Atherton (Manchester), Wigan Road and Flapper Fold Lane: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-399.03,z:-265.25,headingDeg:341.16},
  // The test centre's way out, Gibfield Park Avenue west and its roundabout, Gibfield Park Way south, the Talbot
  // Roundabout, Wigan Road east and its roundabout, Mealhouse Lane, Flapper Fold Lane, the Gloucester Street
  // mini-roundabout, Gloucester Street, the Bag Lane lights, Bag Lane, the Nelson Street mini-roundabout, Gibfield Park
  // Avenue's roundabout, Gibfield Park Avenue and back into the test centre.
  through:pts([[-414,-318],[-488,-293],[-575,-100],[-420,363],[-390,350],[-340,334],[-110,203],[150,245],[260,306],[470,280],[575,180],
    [440,43],[272,10],[60,-125],[-100,-260],[-180,-390],[-300,-360],[-408,-322],[-405,-290]]),
  // Pulled in to the kerb on Gibfield Park Way (no side roads along it here: room for the cyclist to pass).
  shifts:[{from:p(-573.4,-113.5),to:p(-573.3,-88.5),left:.5}],
  actors:[
    {id:'exit-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(EXIT_CAR)},
    // Behind the car down Gibfield Park Way, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'talbot-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(TALBOT_CAR)},
    // On the crossing on Mealhouse Lane, from the kerb on the car's left, across in front of it.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[318.5,290.6],[318.4,292.6],[318,298],[317.6,303.5],[317.4,305.6]])},
    // On the crossing on Flapper Fold Lane, from the kerb on the right, across the lane the car turns into.
    {id:'flapper-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[585.6,245.9],[584.2,245.8],[580.1,245.4],[575.6,245],[574.4,244.9]])},
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:7,path:pts(MINI_CAR)},
    // Along the footway on the car's side of Gibfield Park Avenue, across the test centre's way in.
    {id:'walker',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-401.7,-319.1],[-405.5,-317.7],[-409.5,-316.3],[-413,-315],[-416.8,-313.7],[-420.5,-312.3]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre, emerging left',
      where:'Out of the test centre, left on to Gibfield Park Avenue',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-398.9,-265.3),
      starts:[{actor:'exit-car',at:p(-398.9,-265.3),delay:0}],
      endAt:p(-445.7,-306.9),
      // The way out's mouth, Gibfield Park Avenue to the right (east), where the orange car comes from, and to the west,
      // where it and the car go.
      quiet:[{x:-416,z:-319,radius:14},{x:-385,z:-330,radius:20},{x:-350,z:-342,radius:18},{x:-450,z:-306,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-408.6,-293.6)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-413.2,-307.9)},when:{actor:'exit-car',at:p(-382.7,-329.4)},frame:{yaw:-70,pitch:30},state:'At the end of the way out.'},
        clear:{pause:{kind:'stop',at:p(-413.2,-307.9)},when:{actor:'exit-car',at:p(-456.1,-303.2)},frame:{yaw:-30,pitch:30},state:'Still at the end of the way out.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the way out, so the traffic on Gibfield Park Avenue knows where you are going.'}},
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car was coming along Gibfield Park Avenue from the right, close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'Edging out put the car\'s nose into the orange car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Gibfield Park Avenue from the right was close, in the lane you were turning into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: a car overtaking parked cars, or a cyclist, can be in your lane coming the other way.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and nothing was coming from the right: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the orange car had gone by and nothing was coming from the right.'
        }
      ]
    },
    {
      id:'gibfield-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Gibfield Park Way, on the straight south of its roundabout with Gibfield Park Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-575.2,-158.5),
      starts:[{actor:'cyclist',at:p(-575.2,-158.5),delay:0}],
      endAt:p(-573.3,-88.5),
      selfCancel:false,
      // The pull-up, and Gibfield Park Way behind it.
      quiet:[{x:-573,z:-88,radius:34},{x:-575,z:-150,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-573.4,-113.5)},frame:{yaw:-15,pitch:28},state:'On Gibfield Park Way at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-573.3,-88.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the roundabout and the side roads.'}},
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
      id:'gibfield-move-off',
      turn:'right',
      title:'Moving off',
      where:'Gibfield Park Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-573.3,-88.5),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-575.2,-158.5),delay:0}],
      endAt:p(-573.8,-58.6),
      quiet:[{x:-573,z:-88,radius:40},{x:-575,z:-150,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-573.3,-88.5)},when:{actor:'cyclist',at:p(-575,-111.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-573.3,-88.5)},when:{actor:'cyclist',at:p(-574.5,-54.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Gibfield Park Way, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'talbot-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Gibfield Park Way at the Talbot Roundabout, the first exit, on to Wigan Road east',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-537.9,266.8),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'talbot-car',at:p(-537.9,266.8),delay:0}],
      endAt:p(-411.6,352.9),
      // The entry, the roundabout, Wigan Road west, where the blue car comes from, and Wigan Road east, where it and the
      // car go.
      quiet:[{x:-476,z:374,radius:14},{x:-466,z:396,radius:26},{x:-515,z:405,radius:18},{x:-440,z:369,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-502.4,338.4)},frame:{yaw:0,pitch:22},state:'On Gibfield Park Way, the Talbot Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-478,372)},when:{actor:'talbot-car',at:p(-483.4,382.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-478,372)},when:{actor:'talbot-car',at:p(-426.3,361.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach: you are taking the first exit, on to Wigan Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Slow down for the roundabout: you may have to give way to traffic coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: you were taking the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car was coming round from Wigan Road, on your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car in the blue car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Wigan Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Wigan Road and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along Wigan Road.'
        }
      ]
    },
    {
      id:'mealhouse-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Mealhouse Lane, the signal crossing by Sumner Street',
      instruction:'Follow the road ahead, please.',
      instructAt:p(208.3,314.1),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(237,306.4),delay:0}],
      lights:p(315.6,298.2),
      endAt:p(356.2,292.9),
      // The crossing, Mealhouse Lane before it, and on past it.
      quiet:[{x:318,z:298,radius:22},{x:290,z:301,radius:16},{x:345,z:294,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(237,306.4)},lights:'red',frame:{yaw:0,pitch:24},state:'On Mealhouse Lane at 20 mph, the signal crossing ahead.'},
        line:{pause:{kind:'stop',at:p(311.6,298.5)},lights:'red',when:{actor:'crossing-pedestrian',at:p(318,298)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(311.6,298.5)},when:{actor:'crossing-pedestrian',at:p(317.4,305.6)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have turned green.'}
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
          explain:'Interior mirror, then slow down: the crossing was at red, with someone stepping out to cross.'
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
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was past your lane.'
        }
      ]
    },
    {
      id:'flapper-fold-lights',
      turn:'left',
      title:'Traffic lights and pedestrian crossing, left turn',
      where:'Mealhouse Lane, left at the Flapper Fold Lane lights, over the pedestrian crossing',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(440.2,281),
      // (Set going as the car comes up to the lights, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'flapper-pedestrian',at:p(524.6,271),delay:0}],
      lights:p(565.2,266.9),lightsAll:true,
      endAt:p(579.1,211.1),
      // Mealhouse Lane on the approach, the junction, the crossing, Flapper Fold Lane north, where the car goes, and
      // Mealhouse Lane east.
      quiet:[{x:572,z:266,radius:18},{x:580,z:245,radius:12},{x:579,z:215,radius:16},{x:610,z:264,radius:16},{x:582,z:290,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(524.6,271)},lights:'red',when:{actor:'flapper-pedestrian',at:p(584.2,245.8)},frame:{yaw:0,pitch:30},
          state:'On Mealhouse Lane, the Flapper Fold Lane lights ahead. They are red.'},
        line:{pause:{kind:'stop',at:p(562.4,266.8)},lights:'red',when:{actor:'flapper-pedestrian',at:p(580.1,245.4)},frame:{yaw:-20,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(562.4,266.8)},lights:'red',when:{actor:'flapper-pedestrian',at:p(574.4,244.9)},frame:{yaw:-30,pitch:30},
          state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning into Flapper Fold Lane.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone on the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was on the crossing you were turning over. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing for anyone late across, and Mealhouse Lane for anyone late through the lights, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Check the crossing and Mealhouse Lane, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'gloucester-mini',
      turn:'left',
      title:'Mini-roundabout, turn left',
      where:'Flapper Fold Lane at the Gloucester Street mini-roundabout, left on to Gloucester Street',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(568.2,101.7),
      // (Set going as the direction is given: paced to come to the mini-roundabout as the car stops at the line.)
      starts:[{actor:'mini-car',at:p(568.2,101.7),delay:0}],
      endAt:p(524.3,33.5),
      // The mini-roundabout, Gloucester Street to the right, where the red car comes from, and to the left, where it and
      // the car go.
      quiet:[{x:561,z:27,radius:14},{x:595,z:25,radius:18},{x:530,z:33,radius:14},{x:558,z:5,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(565.5,80)},frame:{yaw:0,pitch:22},state:'On Flapper Fold Lane at 20 mph, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(562.2,44.1)},when:{actor:'mini-car',at:p(590.6,26.7)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(562.2,44.1)},when:{actor:'mini-car',at:p(530.1,32.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach: you are turning left at the mini-roundabout, on to Gloucester Street.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: you may have to give way to traffic from the right.'}}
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Gloucester Street, on your right, was there first, going across in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone across.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Gloucester Street, on your right, was there first.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along Gloucester Street since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on along Gloucester Street and nothing else was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on along Gloucester Street.'
        }
      ]
    },
    {
      id:'test-centre-turn',
      turn:'left',
      title:'Turning left into the test centre',
      where:'Gibfield Park Avenue, left into the test centre',
      instruction:'At the roundabout, turn left, then left into the test centre, please.',
      instructAt:p(-205.2,-389.5),
      // (Set going as the direction is given: paced to come to the way in's mouth as the car gets there.)
      starts:[{actor:'walker',at:p(-330.1,-347.9),delay:0}],
      endAt:p(-407.1,-297.5),
      // Bag Lane up to Gibfield Park Avenue's roundabout, the roundabout, the way in's mouth, the footway across it, and
      // Gibfield Park Avenue on past it.
      quiet:[{x:-166,z:-345,radius:20},{x:-190,z:-398,radius:20},{x:-414,z:-318,radius:14},{x:-408,z:-300,radius:12},{x:-445,z:-307,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-330.1,-347.9)},frame:{yaw:0,pitch:20},state:'On Gibfield Park Avenue at 30 mph.'},
        give:{pause:{kind:'stop',at:p(-403.7,-321.9)},when:{actor:'walker',at:p(-409.5,-316.3)},frame:{yaw:-30,pitch:32},
          state:'Turning left into the test centre.'},
        clear:{pause:{kind:'stop',at:p(-403.7,-321.9)},when:{actor:'walker',at:p(-420.5,-312.3)},frame:{yaw:-40,pitch:32},
          state:'Still waiting to turn left.'}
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
              message:'Someone was walking across the test centre\'s way in. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the way in, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check the way in and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across the way in and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check the way in and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
