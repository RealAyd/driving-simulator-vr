import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {MINI_CAR,ONCOMING_CAR,PARADE_CAR,CYCLIST,CROSSING_PEDESTRIAN,RING_CAR} from './clactonRoute1Paths';

/**
 * Clacton-on-Sea, Holland Road and the seafront: eight challenges from the test centre at 103-105 Carnarvon Road: the
 * first exit at the Pier Avenue mini-roundabout, ahead at the Carnarvon Road lights, right into St Pauls Road, right out of
 * St Pauls Road on to Marine Parade East, pulling up and moving off on Marine Parade East, the signal crossing on Carnarvon
 * Road and the first exit at the Carnarvon Road roundabout on the way back. Wellesley Road, Rosemary Road, High Street,
 * Holland Road, Anglefield and Carnarvon Road are driven between them. Chosen from the map and the published evidence
 * (content/packs/clacton-on-sea/ROUTES.md). Scene clacton-on-sea-routes (OpenStreetMap). A practice route, not a confirmed
 * test route.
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
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'pier-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-136.5,79.6)},when:{actor:'mini-car',at:p(-148.7,76.8)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the Pier Avenue mini-roundabout.'}},
  'high-street-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(222.3,84.5)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Carnarvon Road lights. They are red.'}},
  'st-pauls-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(611.5,-203.1)},when:{actor:'oncoming-car',at:p(627.5,-232.1)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Holland Road to turn right into St Pauls Road.'}},
  'st-pauls-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(725.1,67.2)},when:{actor:'parade-car',at:p(585.2,119.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of St Pauls Road, at the edge of Marine Parade East.'}},
  'carnarvon-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(152.8,-93.7)},lights:'red',when:{actor:'crossing-pedestrian',at:p(131.2,-119.7)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Carnarvon Road, the signal crossing ahead. Its lights are red.'}},
  'carnarvon-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-16.4,-328.5)},when:{actor:'ring-car',at:p(-15,-339.9)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Carnarvon Road roundabout.'}}
};

export const CLACTON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'clacton-on-sea-1',
  title:'Clacton: Holland Road and the seafront',
  scene:'clacton-on-sea-routes',
  briefing:'Clacton, Holland Road and the seafront: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // On Wellesley Road behind the test centre, facing south, away from the roundabout.
  start:{x:-50,z:-273,headingDeg:195},
  // Wellesley Road south to the Pier Avenue mini-roundabout, Pier Avenue, Rosemary Road east through its lights to
  // Station Road, High Street east over the Carnarvon Road lights, Holland Road, St Pauls Road, Marine Parade East west,
  // Anglefield, Carnarvon Road north-west, the roundabout and back on to Wellesley Road.
  through:pts([[-127,111],[41,193],[151,134],[320,22],[534,-118],[678,-56],[638,146],[483,254],[331,167],[90,-211],[-46,-284]]),
  // Pulled in to the kerb on Marine Parade East (no side road on the left along this stretch, and room for the cyclist to pass).
  shifts:[{from:p(506.3,241.7),to:p(480.6,257.1),left:0.5},{from:p(-68,160.6),to:p(-61.3,162.4),left:2.8}],
  actors:[
    {id:'mini-car',name:'red car',colour:'#dc2626',speed:8,path:pts(MINI_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:8,path:pts(ONCOMING_CAR)},
    {id:'parade-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(PARADE_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts(CROSSING_PEDESTRIAN)},
    {id:'ring-car',name:'green car',colour:'#16a34a',speed:8,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'pier-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Wellesley Road at the Pier Avenue mini-roundabout, first exit, on along Pier Avenue',
      instruction:'At the mini-roundabout, take the first exit, please.',
      instructAt:p(-115.5,19.7),
      starts:[{actor:'mini-car',at:p(-115.5,19.7),delay:0}],
      endAt:p(-134.5,99.1),
      quiet:[{x:-145,z:85,radius:14},{x:-159,z:63,radius:18},{x:-132,z:103,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-124,55.5)},frame:{yaw:0,pitch:20},state:'On Wellesley Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-136.5,79.6)},when:{actor:'mini-car',at:p(-148.7,76.8)},frame:{yaw:-40,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-136.5,79.6)},when:{actor:'mini-car',at:p(-134.8,98.6)},frame:{yaw:-5,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are leaving at the first exit, on along Pier Avenue towards Rosemary Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round past Pier Avenue: the drivers waiting there would hold back for nothing, or pull out late.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming down Pier Avenue, on your right, was going round the mini-roundabout across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car from Pier Avenue, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along Pier Avenue and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on along Pier Avenue.'
        }
      ]
    },
    {
      id:'high-street-lights',
      title:'Traffic lights, ahead',
      where:'High Street at the Carnarvon Road lights, ahead towards Holland Road',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(177.8,115.1),
      starts:[],
      lights:p(249.7,66.8),lightsAll:true,
      endAt:p(283.4,44.4),
      quiet:[{x:250,z:67,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(222.3,84.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Carnarvon Road lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(245.8,69.3)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(245.8,69.3)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic on Carnarvon Road at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on to High Street: a left signal says you are turning on to Carnarvon Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on to High Street: a right signal misleads the drivers round you.'}}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red. No signal: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-interior','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look along Carnarvon Road both ways for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look along Carnarvon Road both ways, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'st-pauls-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Holland Road, right into St Pauls Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(554.1,-139.4),
      starts:[{actor:'oncoming-car',at:p(554.1,-139.4),delay:0}],
      endAt:p(626.1,-202),
      quiet:[{x:614,z:-207,radius:14},{x:628,z:-232,radius:18},{x:631,z:-189,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(594.6,-180.9)},frame:{yaw:0,pitch:20},state:'On Holland Road, St Pauls Road ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(611.5,-203.1)},when:{actor:'oncoming-car',at:p(627.5,-232.1)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into St Pauls Road.'},
        clear:{pause:{kind:'stop',at:p(611.5,-203.1)},when:{actor:'oncoming-car',at:p(631.2,-189.1)},frame:{yaw:-40,pitch:32},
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
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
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
              message:'The silver car coming along Holland Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Holland Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into St Pauls Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into St Pauls Road, then go: the silver car had gone by.'
        }
      ]
    },
    {
      id:'st-pauls-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of St Pauls Road, right on to Marine Parade East',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(693.7,-17),
      starts:[{actor:'parade-car',at:p(693.7,-17),delay:0}],
      endAt:p(717.3,85.5),
      quiet:[{x:727,z:72,radius:14},{x:587,z:131,radius:18},{x:581,z:96,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(714.9,41.2)},frame:{yaw:0,pitch:22},state:'On St Pauls Road, Marine Parade East ahead.'},
        line:{pause:{kind:'stop',at:p(725.1,67.2)},when:{actor:'parade-car',at:p(585.2,119.3)},frame:{yaw:-70,pitch:26},state:'At the end of St Pauls Road, at the edge of Marine Parade East.'},
        clear:{pause:{kind:'stop',at:p(725.1,67.2)},when:{actor:'parade-car',at:p(580.9,96.1)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Marine Parade East.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Marine Parade East know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Marine Parade East, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Marine Parade East from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Marine Parade East from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left, from the Martello Bay end.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Marine Parade East was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Marine Parade East was clear both ways.'
        }
      ]
    },
    {
      id:'parade-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Marine Parade East, west of St Pauls Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(544.3,217.6),
      starts:[],
      endAt:p(480.6,257.1),
      selfCancel:false,
      quiet:[{x:476,z:259,radius:34},{x:503,z:244,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(523.3,231.1)},frame:{yaw:-15,pitch:28},state:'On Marine Parade East, past St Pauls Road.'},
        stopped:{pause:{kind:'stop',at:p(480.6,257.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction, or opposite one: drivers coming out of the side roads off Marine Parade East could not see past you.'}},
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
      id:'parade-move-off',
      turn:'right',
      title:'Moving off',
      where:'Marine Parade East, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(480.6,257.1),
      starts:[{actor:'cyclist',at:p(480.6,257.1),delay:0}],
      endAt:p(461,267.1),
      quiet:[{x:481,z:257,radius:40},{x:503,z:244,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(480.6,257.1)},when:{actor:'cyclist',at:p(491.8,248.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(480.6,257.1)},when:{actor:'cyclist',at:p(461,267)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Marine Parade East, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'carnarvon-crossing',
      title:'Pedestrian crossing',
      where:'Carnarvon Road, the signal crossing by Station Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(189.9,-38.9),
      starts:[{actor:'crossing-pedestrian',at:p(164.9,-76.3),delay:0}],
      lights:p(135.1,-123.4),
      endAt:p(125.1,-135.3),
      quiet:[{x:134,z:-121,radius:14},{x:130,z:-119,radius:18},{x:139,z:-125,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(152.8,-93.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(137.2,-116.9)},lights:'red',when:{actor:'crossing-pedestrian',at:p(131.2,-119.7)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(137.2,-116.9)},lights:'red',when:{actor:'crossing-pedestrian',at:p(138.7,-124.6)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone waiting to cross. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone waiting to cross.'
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
      id:'carnarvon-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Carnarvon Road at its roundabout with Wellesley Road, first exit, back to the test centre',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(19.4,-291.8),
      starts:[{actor:'ring-car',at:p(19.4,-291.8),delay:0}],
      endAt:p(-43,-298.4),
      quiet:[{x:-24,z:-339,radius:24},{x:-22,z:-354,radius:18},{x:-38,z:-317,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(5.9,-313.1)},frame:{yaw:0,pitch:22},state:'On Carnarvon Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-16.4,-328.5)},when:{actor:'ring-car',at:p(-15,-339.9)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-16.4,-328.5)},when:{actor:'ring-car',at:p(-36,-319.6)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are leaving at the first exit, on to Wellesley Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round towards Wellesley Road north: the drivers waiting there would hold back for nothing.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round from Wellesley Road, on your right, was going on past your way in. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from your right was going on past your way in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off along Wellesley Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on round.'
        }
      ]
    }
  ]
},BEFORE));
