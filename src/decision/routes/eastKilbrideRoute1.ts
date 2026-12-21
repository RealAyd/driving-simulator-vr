import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EXIT_CAR,MAIN_CAR,MARKETHILL_CAR,MAVOR_CAR,WMR_CAR} from './eastKilbrideRoute1Paths';

/**
 * East Kilbride, Old Coach Road and East Mains Road: eight challenges from the test centre at the British Legion on
 * Bosfield Place: out of the car park, left from Bosfield Place on to Old Coach Road, left (the first exit) at the Mavor
 * Roundabout, west along East Mains Road (the B783), left (the first exit) at the Markethill Roundabout, pulling up and
 * moving off on East Mains Road, left (the first exit) at its roundabout with West Mains Road, West Mains Road and
 * Kittoch Street, left on to Main Street, north to Old Coach Road, and left into Bosfield Place past someone walking across it, and back into the car
 * park. Chosen from the map and the published evidence (content/packs/east-kilbride/ROUTES.md). Scene
 * east-kilbride-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the hedges and parked cars on the corner hide Old Coach Road to the right until there.)
  'old-coach-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(273.9,-152.9)},when:{actor:'exit-car',at:p(255.1,-127.1)},frame:{yaw:-70,pitch:36,shift:-4},
    state:'At the end of Bosfield Place.'}},
  // (At the line: the island and the bend of the entry hide the traffic coming round until there.)
  'mavor-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(277.7,-405.2)},when:{actor:'mavor-car',at:p(298.6,-413.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Mavor Roundabout.'}},
  // (At the line: the island and the bend of the entry hide the traffic coming round until there.)
  'markethill-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-123.9,-329.3)},when:{actor:'markethill-car',at:p(-136.0,-345.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Markethill Roundabout.'}},
  // (At the line: the island and the bend of the entry hide the traffic coming round until there.)
  'west-mains-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-356.4,245.7)},when:{actor:'wmr-car',at:p(-375.8,256.0)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the West Mains Road roundabout.'}},
  // (At the line: the buildings on the corner hide Main Street to the right until there.)
  'main-street-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(96.0,388.8)},when:{actor:'main-car',at:p(115.0,414.7)},frame:{yaw:-70,pitch:36,shift:-4},
    state:'At the end of Kittoch Street.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'bosfield-place-turn':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(270.1,-142.0)},when:{actor:'walker',at:p(274.8,-152.7)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Old Coach Road, turning left into Bosfield Place.'}}
};

export const EAST_KILBRIDE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'east-kilbride-1',
  title:'East Kilbride: Old Coach Road and East Mains Road',
  scene:'east-kilbride-route-1',
  briefing:'East Kilbride, Old Coach Road and East Mains Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:163.33,z:-216.07,headingDeg:112.29},
  // The car park, Bosfield Place, Old Coach Road north-east, the Mavor Roundabout, East Mains Road west, the Markethill
  // Roundabout, East Mains Road south, its roundabout with West Mains Road, West Mains Road, Kittoch Street, Main Street
  // north, Old Coach Road north-east, Bosfield Place and back into the car park.
  through:pts([[200,-241],[235,-205],[327,-191],[372,-279],[100,-393],[-115,-355],[-191,-290],[-239,-256],[-340,0],[-357,240],[-265,299],[-133,387],[-36,456],[70,402],[59,266],[17,125],[100,18],[278,-148],[235,-205],[205,-238]]),
  // Pulled in to the kerb on East Mains Road (no side roads along it here: room for the cyclist to pass).
  // (And kept to the left of the splitter island where East Mains Road meets its roundabout with West Mains Road, and Old Coach Road the Mavor Roundabout.)
  shifts:[{from:p(-328.0,-112.8),to:p(-335.8,-89.1),left:.5},{from:p(-356.8,229.4),to:p(-356.2,246.5),left:1.3},{from:p(284.1,-387.5),to:p(277.6,-405.4),left:.8}],
  actors:[
    {id:'exit-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(EXIT_CAR)},
    {id:'mavor-car',name:'blue car',colour:'#2563eb',speed:11,path:pts(MAVOR_CAR)},
    {id:'markethill-car',name:'black car',colour:'#1f2328',speed:11,path:pts(MARKETHILL_CAR)},
    // Behind the car down East Mains Road, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'wmr-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(WMR_CAR)},
    {id:'main-car',name:'grey car',colour:'#555b63',speed:9,path:pts(MAIN_CAR)},
    // Along the footway on the car's side of Old Coach Road, across the mouth of Bosfield Place.
    {id:'walker',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[279.1,-156.9],[277.7,-155.5],[276.2,-154.1],[274.8,-152.7],[273.4,-151.3],[271.9,-149.9],[270.5,-148.5],[269.1,-147.1]])}
  ],
  challenges:[
    {
      id:'old-coach-left',
      turn:'left',
      title:'Emerging left',
      where:'Bosfield Place, left on to Old Coach Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(209.5,-228.7),
      starts:[{actor:'exit-car',at:p(209.5,-228.7),delay:0}],
      endAt:p(297.2,-166.8),
      // The junction, Old Coach Road to the right (south-west), where the orange car comes from, and to the north-east, where it and the car go.
      quiet:[{x:278,z:-148,radius:14},{x:255.1,z:-127.1,radius:20},{x:300.9,z:-170.1,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(257.8,-171.4)},frame:{yaw:0,pitch:22},state:'On Bosfield Place, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(273.9,-152.9)},when:{actor:'exit-car',at:p(255.1,-127.1)},frame:{yaw:-70,pitch:30},state:'At the end of Bosfield Place.'},
        clear:{pause:{kind:'stop',at:p(273.9,-152.9)},when:{actor:'exit-car',at:p(302.5,-171.5)},frame:{yaw:-30,pitch:30},state:'Still at the end of Bosfield Place.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the road, so the traffic on Old Coach Road knows where you are going.'}},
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
              message:'The orange car was coming along Old Coach Road from the right, close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'Edging out put the car\'s nose into the orange car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car was coming along Old Coach Road from the right was close, in the lane you were turning into.'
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
              message:'The orange car had gone by and Old Coach Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the orange car had gone by and Old Coach Road was clear both ways.'
        }
      ]
    },
    {
      id:'mavor-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Old Coach Road at the Mavor Roundabout, the first exit, on to East Mains Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(310.4,-355.4),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'mavor-car',at:p(310.4,-355.4),delay:0}],
      endAt:p(243.5,-415.2),
      // The entry, the roundabout, East Mains Road east, where the blue car comes from, and East Mains Road, where the car goes.
      quiet:[{x:277.7,z:-405.2,radius:14},{x:276.4,z:-409.4,radius:20},{x:301.4,z:-414.7,radius:18},{x:243.5,z:-415.2,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(287.2,-381.6)},frame:{yaw:0,pitch:22},state:'On Old Coach Road, the Mavor Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(277.7,-405.2)},when:{actor:'mavor-car',at:p(298.6,-413.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(277.7,-405.2)},when:{actor:'mavor-car',at:p(252.7,-414.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach: you are taking the first exit, on to East Mains Road.'}},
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
              message:'The blue car was coming round from East Mains Road east, on your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car in the blue car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from East Mains Road east, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along East Mains Road west and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along East Mains Road west.'
        }
      ]
    },
    {
      id:'markethill-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'East Mains Road at the Markethill Roundabout, the first exit, on to East Mains Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-56.4,-367.4),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'markethill-car',at:p(-56.4,-367.4),delay:0}],
      endAt:p(-184.8,-293.1),
      // The entry, the roundabout, Markethill Road, where the black car comes from, and East Mains Road, where the car goes.
      quiet:[{x:-123.9,z:-329.3,radius:14},{x:-127.6,z:-326.8,radius:20},{x:-138.9,z:-346.3,radius:18},{x:-184.8,z:-293.1,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-103.0,-344.0)},frame:{yaw:0,pitch:22},state:'On East Mains Road, the Markethill Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-123.9,-329.3)},when:{actor:'markethill-car',at:p(-136.0,-345.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-123.9,-329.3)},when:{actor:'markethill-car',at:p(-146.6,-311.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach: you are taking the first exit, on to East Mains Road.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car was coming round from Markethill Road, on your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'Edging out put the car in the black car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Markethill Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off down East Mains Road and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off down East Mains Road.'
        }
      ]
    },
    {
      id:'east-mains-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'East Mains Road, on the stretch south of the Markethill Roundabout',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-291.8,-184.0),
      starts:[{actor:'cyclist',at:p(-291.8,-184.0),delay:0}],
      selfCancel:false,
      endAt:p(-335.8,-89.1),
      // The pull-up, and East Mains Road behind it.
      quiet:[{x:-335.8,z:-89.1,radius:34},{x:-306.7,z:-157.9,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-328.0,-112.8)},frame:{yaw:-15,pitch:28},state:'On East Mains Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-335.8,-89.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the cyclist behind knows what you are doing.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop: on the stretch, well clear of the roundabout and any side road.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop at or opposite a junction: you block the view and the way of anyone turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are pulling in on the left: a right signal tells everyone you are turning right.'}}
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
              message:'Put the handbrake on when you stop: the car can roll.'}},
            {kind:'required',id:'neutral',anyOf:['neutral'],fault:{level:'minor',heading:'Control - gears',title:'Left in gear',
              message:'Select neutral once the handbrake is on.'}},
            {kind:'required',id:'cancel',anyOf:['signal-off'],fault:{level:'minor',heading:'Signals - correctly',title:'Signal left on',
              message:'Cancel the signal once you have stopped: left on, it misleads everyone.'}},
            {kind:'before',id:'handbrake-first',action:'neutral',needs:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Neutral before the handbrake',
              message:'Handbrake first, then neutral, so the car cannot roll.'}},
            {kind:'distractor',id:'hazards',action:'hazards',fault:{level:'feedback',heading:'Signals - correctly',title:'Hazard lights not needed',
              message:'Hazard lights are for warning of an obstruction, not for an ordinary stop at the kerb.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['handbrake','neutral','signal-off'],['handbrake','signal-off','neutral'],['signal-off','handbrake','neutral']],
          next:{then:'done'},
          explain:'Handbrake on, neutral, and cancel the signal.'
        }
      ]
    },
    {
      id:'east-mains-move-off',
      turn:'right',
      title:'Moving off',
      where:'East Mains Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-335.8,-89.1),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-291.8,-184.0),delay:0}],
      endAt:p(-343.7,-62.2),
      quiet:[{x:-335.8,z:-89.1,radius:40},{x:-306.7,z:-157.9,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-335.8,-89.1)},when:{actor:'cyclist',at:p(-330.7,-108.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-335.8,-89.1)},when:{actor:'cyclist',at:p(-345.1,-56.7)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the right mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-cyclist',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the cyclist',
              message:'The cyclist was coming up East Mains Road beside you, in your blind spot. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal says the opposite.'}}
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
              message:'Look over your right shoulder just before you move off: the mirrors do not show everything beside you.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The cyclist had gone by and East Mains Road was clear behind: this was the time to go.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'west-mains-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'East Mains Road at the West Mains Road roundabout, the first exit, on to West Mains Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-356.8,211.5),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'wmr-car',at:p(-356.8,211.5),delay:0}],
      endAt:p(-323.4,269.0),
      // The entry, the roundabout, West Mains Road west, where the red car comes from, and West Mains Road, where the car goes.
      quiet:[{x:-356.4,z:245.7,radius:14},{x:-354.6,z:249.7,radius:20},{x:-378.7,z:256.5,radius:18},{x:-323.4,z:269.0,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-357.1,220.2)},frame:{yaw:0,pitch:22},state:'On East Mains Road, the roundabout with West Mains Road ahead.'},
        line:{pause:{kind:'stop',at:p(-356.4,245.7)},when:{actor:'wmr-car',at:p(-375.8,256.0)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-356.4,245.7)},when:{actor:'wmr-car',at:p(-334.0,266.0)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach: you are taking the first exit, on to West Mains Road.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car was coming round from West Mains Road west, on your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from West Mains Road west, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along West Mains Road and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off along West Mains Road.'
        }
      ]
    },
    {
      id:'main-street-left',
      turn:'left',
      title:'Emerging left',
      where:'Kittoch Street, left on to Main Street',
      instruction:'Turn left into Kittoch Street, then at the end of the road, turn left, please.',
      instructAt:p(-98.3,422.0),
      starts:[{actor:'main-car',at:p(-98.3,422.0),delay:0}],
      endAt:p(87.4,363.2),
      // The corner into Kittoch Street, the junction, Main Street to the right (south), where the grey car comes from, and to the north, where it and the car go.
      quiet:[{x:-66,z:470,radius:16},{x:102,z:388,radius:14},{x:115.0,z:414.7,radius:18},{x:85.3,z:358.7,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(72.9,399.8)},frame:{yaw:0,pitch:22},state:'On Kittoch Street, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(96.0,388.8)},when:{actor:'main-car',at:p(115.0,414.7)},frame:{yaw:-70,pitch:30},state:'At the end of Kittoch Street.'},
        clear:{pause:{kind:'stop',at:p(96.0,388.8)},when:{actor:'main-car',at:p(84.6,357.2)},frame:{yaw:-30,pitch:30},state:'Still at the end of Kittoch Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the road, so the traffic on Main Street knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car was coming up Main Street from the right, close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car\'s nose into the grey car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car was coming up Main Street from the right was close, in the lane you were turning into.'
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
              message:'The grey car had gone by and Main Street was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the grey car had gone by and Main Street was clear both ways.'
        }
      ]
    },
    {
      id:'bosfield-place-turn',
      turn:'left',
      title:'Turning left into Bosfield Place',
      where:'Old Coach Road, left into Bosfield Place',
      instruction:'Take the next road on the left, please.',
      instructAt:p(191.4,-62.3),
      // (Set going as the direction is given: paced to come to the mouth of Bosfield Place as the car gets there.)
      starts:[{actor:'walker',at:p(247.6,-119.2),delay:0}],
      endAt:p(255.8,-171.6),
      // Old Coach Road up to Bosfield Place, its mouth, the footway across it, and Old Coach Road on past it.
      quiet:[{x:247.6,z:-119.2,radius:18},{x:278,z:-148,radius:14},{x:259.1,z:-167.8,radius:12},{x:265.5,z:-160.1,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(247.6,-119.2)},frame:{yaw:0,pitch:20},state:'On Old Coach Road at 30 mph.'},
        give:{pause:{kind:'stop',at:p(270.1,-142.0)},when:{actor:'walker',at:p(274.8,-152.7)},frame:{yaw:-30,pitch:32},state:'Turning left into Bosfield Place.'},
        clear:{pause:{kind:'stop',at:p(270.1,-142.0)},when:{actor:'walker',at:p(269.1,-147.1)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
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
              message:'Someone was walking across the mouth of Bosfield Place. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Bosfield Place, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Bosfield Place and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Bosfield Place and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Bosfield Place and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
