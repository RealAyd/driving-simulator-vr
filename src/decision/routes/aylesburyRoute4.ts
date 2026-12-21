import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BRUNSWICK_CAR,COLDHARBOUR_CAR,CYCLIST,GRIFFIN_CAR,HAYDON_CAR,MEADOW_CAR} from './aylesburyRoute4Paths';

/**
 * Aylesbury, Meadowcroft and Weedon Road: eight challenges from the test centre at Bell Business Park, Smeaton Close:
 * left at the Meadowcroft roundabout, straight ahead at the Brunswick Close mini-roundabout, pulling up and moving off on
 * Meadowcroft, the signal crossing on Weedon Road, the third exit at the Haydon Road roundabout, left at the Griffin
 * Lane mini-roundabout, and ahead at the Griffin Lane roundabout on to Coldharbour Way. Chosen from the map and the
 * published evidence (content/packs/aylesbury/ROUTES.md). Scene aylesbury-route-4 (OpenStreetMap). A practice route,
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
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the planting on the island hides the traffic coming round from Bicester Road east until there.)
  'meadowcroft-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-58.7,-133.1)},when:{actor:'meadow-car',at:p(-28.3,-110.2)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Meadowcroft roundabout.'}},
  // (At the line: the hedges on the corner hide Meadowcroft to the right until there.)
  'brunswick-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(209.1,-490.8)},when:{actor:'brunswick-car',at:p(244.1,-513.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'weedon-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(929.0,-233.8)},lights:'red',when:{actor:'weedon-pedestrian',at:p(900.5,-215.5)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Weedon Road, the crossing ahead, at red.'}},
  // (At the line: the planting on the island hides the traffic coming round from Bicester Road west until there.)
  'haydon-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(671.1,110.1)},when:{actor:'haydon-car',at:p(647.3,119.0)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Haydon Road roundabout.'}},
  // (At the line: the trees on the corner hide Bicester Road beyond the mini-roundabout until there.)
  'griffin-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(452.0,58.7)},when:{actor:'griffin-car',at:p(407.5,38.2)},frame:{yaw:-30,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the planting on the island hides the traffic coming round from Coldharbour Way west until there.)
  'griffin-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(4.9,608.5)},when:{actor:'coldharbour-car',at:p(-37.4,597.7)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Griffin Lane roundabout.'}}
};

export const AYLESBURY_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'aylesbury-4',
  title:'Aylesbury: Meadowcroft and Weedon Road',
  scene:'aylesbury-route-4',
  briefing:'Aylesbury, Meadowcroft and Weedon Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-538.59,z:212.21,headingDeg:46.54},
  // The business park's service way, Smeaton Close to its arm, the arm to Brunel Road, Brunel Road north-west to the
  // mini-roundabout, Rabans Lane north-east to Bicester Road, Bicester Road (the A41) east to the Meadowcroft
  // roundabout, Meadowcroft north-east and east to Weedon Road, Weedon Road south-west, Haydon Road to the Haydon Road
  // roundabout, Bicester Road west to the Griffin Lane mini-roundabout, Griffin Lane south-west to the Griffin Lane
  // roundabout, Coldharbour Way west through the Trenchard Street roundabout to the Brunel Road roundabout, Brunel Road
  // north-west, the arm into Smeaton Close, and the service way.
  through:pts([[-487.6,251.5],[-499.4,270.6],[-618.8,248.2],[-518,2.1],[-316,-149.6],[-129.1,-152.4],[-6.4,-196.9],[76.2,-320.2],[265.6,-529.1],[459.6,-588.1],[784.8,-605.4],[889.4,-543.0],[953.6,-393.0],[883.2,-207.1],[754.4,-70.8],[685.9,68.4],[504.9,73.4],[365.4,175.3],[244.1,387.4],[-129.3,595.9],[-349.3,487.9],[-462.5,356.2],[-499.4,270.6],[-553.4,229.3]]),
  // Pulled in to the kerb on Meadowcroft (between Berryfield Road and St. Peter's Avenue, room for the cyclist to pass); and
  // kept off the near corner turning left from Smeaton Close into the service way at the end (as route 3).
  shifts:[{from:p(585.9,-604.3),to:p(613.9,-605.5),left:.5},{from:p(-507.7,206.2),to:p(-527.5,205.6),left:-.8}],
  actors:[
    {id:'meadow-car',name:'green car',colour:'#16a34a',speed:8,path:pts(MEADOW_CAR)},
    {id:'brunswick-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(BRUNSWICK_CAR)},
    // Along Meadowcroft from behind the car at the kerb, past it, and on east.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the crossing on Weedon Road, from the pavement on the car's left across to the far one.
    {id:'weedon-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[902.6,-212.1],[902.1,-213.0],[901.6,-213.8],[901.1,-214.7],[900.5,-215.5],[900.0,-216.4],[899.5,-217.2],[899.0,-218.1],[898.5,-219.0],[898.0,-219.8],[897.4,-220.7],[896.9,-221.5],[896.4,-222.4],[895.9,-223.2]])},
    {id:'haydon-car',name:'red car',colour:'#dc2626',speed:8,path:pts(HAYDON_CAR)},
    {id:'griffin-car',name:'white van',colour:'#f3f4f6',speed:8,path:pts(GRIFFIN_CAR)},
    {id:'coldharbour-car',name:'black car',colour:'#1f2328',speed:8,path:pts(COLDHARBOUR_CAR)}
  ],
  challenges:[
    {
      id:'meadowcroft-roundabout',
      turn:'left',
      title:'Roundabout, left turn (first exit)',
      where:'Bicester Road at the Meadowcroft roundabout, first exit, Meadowcroft',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-146.6,-161.6),
      // (Set going as the car comes along Bicester Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'meadow-car',at:p(-146.6,-161.6),delay:0}],
      endAt:p(-23.5,-167.8),
      // The entry, the roundabout's south and west sides, where the green car comes round from Bicester Road east, and
      // Meadowcroft, where it and the car go.
      quiet:[{x:-42,z:-122,radius:24},{x:-20,z:-102,radius:20},{x:-30,z:-150,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-100.3,-142.6)},frame:{yaw:0,pitch:22},state:'On Bicester Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-58.7,-133.1)},when:{actor:'meadow-car',at:p(-28.3,-110.2)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-58.7,-133.1)},when:{actor:'meadow-car',at:p(-37.2,-139.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Meadowcroft.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit, Meadowcroft.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from Bicester Road east, on your right, was close, going off into Meadowcroft, the road you were taking. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Bicester Road east, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off up Meadowcroft and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off up Meadowcroft.'
        }
      ]
    },
    {
      id:'brunswick-mini',
      title:'Mini-roundabout, straight ahead',
      where:'Meadowcroft at the Brunswick Close mini-roundabout, ahead along Meadowcroft',
      instruction:'At the mini-roundabout, go straight ahead, please.',
      instructAt:p(139.7,-419.1),
      starts:[{actor:'brunswick-car',at:p(139.7,-419.1),delay:0}],
      endAt:p(254.3,-523.7),
      // The mini-roundabout, Meadowcroft east, where the blue car comes from and the car goes, and Brunswick Close, where
      // the blue car goes.
      quiet:[{x:221,z:-500,radius:16},{x:250,z:-517,radius:24},{x:198,z:-532,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(179.1,-464.3)},frame:{yaw:0,pitch:22},state:'On Meadowcroft, approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(209.1,-490.8)},when:{actor:'brunswick-car',at:p(244.1,-513.3)},frame:{yaw:-60,pitch:30},
          state:'At the give way line of the mini-roundabout.'},
        clear:{pause:{kind:'stop',at:p(209.1,-490.8)},when:{actor:'brunswick-car',at:p(202.0,-527.2)},frame:{yaw:-15,pitch:30},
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
              message:'A left signal says you are turning into Brunswick Close. Going straight ahead, give no signal.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round past Meadowcroft: the blue car\'s driver would be misled.'}},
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
              message:'The blue car coming along Meadowcroft, on your right, was close, going round the mini-roundabout into Brunswick Close across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Meadowcroft, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone into Brunswick Close and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone into Brunswick Close.'
        }
      ]
    },
    {
      id:'meadowcroft-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Meadowcroft, between Berryfield Road and St. Peter\'s Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(541.1,-600.4),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(610.9,-605.5),
      selfCancel:false,
      // The pull-up, and the stretch of Meadowcroft behind it.
      quiet:[{x:610.9,z:-605.5,radius:34},{x:580.9,z:-603.9,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(580.9,-603.9)},frame:{yaw:-15,pitch:28},state:'On Meadowcroft.'},
        stopped:{pause:{kind:'stop',at:p(610.9,-605.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of junctions and driveways.'}},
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
      id:'meadowcroft-move-off',
      turn:'right',
      title:'Moving off',
      where:'Meadowcroft, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(610.9,-605.5),
      // (Set going 2 s after the car reaches the kerb, 100 m behind it, so the car has stood still first.)
      starts:[{actor:'cyclist',at:p(610.9,-605.5),delay:2}],
      endAt:p(640.8,-604.6),
      quiet:[{x:610.9,z:-605.5,radius:40},{x:580.9,z:-603.9,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(610.9,-605.5)},when:{actor:'cyclist',at:p(598.0,-603.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(610.9,-605.5)},when:{actor:'cyclist',at:p(633.9,-603.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Meadowcroft, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'weedon-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Weedon Road, the signal crossing south-west of Meadowcroft',
      instruction:'Follow the road ahead, please.',
      instructAt:p(968.8,-255.0),
      // (Set going as the car comes close, so they step out as it arrives, whatever held it up on the way.)
      starts:[{actor:'weedon-pedestrian',at:p(933.3,-236.4),delay:0}],
      lights:p(905.1,-219.3),
      endAt:p(882.6,-204.3),
      // The crossing, the approach to it, and Weedon Road past it.
      quiet:[{x:899,z:-217,radius:18},{x:928,z:-233,radius:18},{x:878,z:-202,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(929.0,-233.8)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(907.7,-220.8)},lights:'red',when:{actor:'weedon-pedestrian',at:p(900.5,-215.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(907.7,-220.8)},lights:'red',when:{actor:'weedon-pedestrian',at:p(895.9,-223.2)},frame:{yaw:0,pitch:30},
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
      id:'haydon-roundabout',
      turn:'right',
      title:'Roundabout, right turn (third exit)',
      where:'Haydon Road at the Haydon Road roundabout, third exit, Bicester Road west',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(719.2,-5.4),
      // (Set going as the car comes down Haydon Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'haydon-car',at:p(719.2,-5.4),delay:0}],
      endAt:p(633.4,125.9),
      // The entry, the roundabout's north and west sides, where the red car comes round from Bicester Road west, and
      // Gatehouse Road, where it goes.
      quiet:[{x:660,z:122,radius:24},{x:640,z:115,radius:20},{x:665,z:155,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(686.4,67.5)},frame:{yaw:0,pitch:22},state:'On Haydon Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(671.1,110.1)},when:{actor:'haydon-car',at:p(647.3,119.0)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(671.1,110.1)},when:{actor:'haydon-car',at:p(667.5,148.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Bicester Road west, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Bicester Road east: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit, Bicester Road west, is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round the roundabout from Bicester Road west, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Bicester Road west, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off down Gatehouse Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off down Gatehouse Road. Keep the right signal on until you pass Gatehouse Road, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'griffin-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Bicester Road at the Griffin Lane mini-roundabout, left into Griffin Lane',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(523.4,81.8),
      // (Set going as the car comes along Bicester Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'griffin-car',at:p(523.4,81.8),delay:0}],
      endAt:p(401.5,115.2),
      // The mini-roundabout, Bicester Road west, where the white van comes from, and Griffin Lane, where it and the car go.
      quiet:[{x:432,z:55,radius:16},{x:400,z:40,radius:24},{x:415,z:90,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(485.4,69.2)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(452.0,58.7)},when:{actor:'griffin-car',at:p(407.5,38.2)},frame:{yaw:-30,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(452.0,58.7)},when:{actor:'griffin-car',at:p(420.3,82.7)},frame:{yaw:10,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to turn left at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for Griffin Lane.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic on it from the right, here the van turning right across it.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van coming along Bicester Road towards you was turning right round the mini-roundabout into Griffin Lane, the road you were turning into, and it was on the roundabout first. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white van coming towards you was turning right round the mini-roundabout into Griffin Lane.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior','look-left'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white van went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white van had gone off down Griffin Lane and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white van had gone off down Griffin Lane.'
        }
      ]
    },
    {
      id:'griffin-roundabout',
      title:'Roundabout, ahead (second exit)',
      where:'Griffin Lane at the Griffin Lane roundabout, second exit, Coldharbour Way west',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(93.4,575.4),
      // (Set going as the car comes down Griffin Lane, so it comes round whatever held the car up on the way.)
      starts:[{actor:'coldharbour-car',at:p(93.4,575.4),delay:0}],
      endAt:p(-85.4,606.7),
      // The entry, the roundabout's north side, where the black car comes round from Coldharbour Way west, and
      // Coldharbour Way south, where it goes; the car's way out on Coldharbour Way west.
      quiet:[{x:-30,z:611,radius:24},{x:-60,z:602,radius:20},{x:-22,z:645,radius:18},{x:-85,z:606,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(47.8,595.6)},frame:{yaw:0,pitch:22},state:'On Griffin Lane, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(4.9,608.5)},when:{actor:'coldharbour-car',at:p(-37.4,597.7)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(4.9,608.5)},when:{actor:'coldharbour-car',at:p(-24.4,644.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Coldharbour Way south.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Coldharbour Way west, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Coldharbour Way west, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on Coldharbour Way south and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on Coldharbour Way south.'
        }
      ]
    }
  ]
},BEFORE));
