import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BICESTER_VAN,CYCLIST,HAYDON_CAR,RABANS_CYCLIST,SMEATON_CAR,ARNCOTT_CAR} from './aylesburyRoute1Paths';

/**
 * Aylesbury, Rabans Lane and Bicester Road: eight challenges from the test centre at Bell Business Park, Smeaton Close:
 * out of the business park and right on to Smeaton Close, right at the Brunel Road mini-roundabout into Rabans Lane, right
 * at the Bicester Road mini-roundabout on to the A41, the signal crossing on Bicester Road by Stonehaven Road, all the
 * way round the Haydon Road roundabout, pulling up and moving off on Griffin Lane, and the third exit at the Brunel Road
 * roundabout, back to Smeaton Close. Chosen from the map and the published evidence (content/packs/aylesbury/ROUTES.md).
 * Scene aylesbury-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the offices on the corner hide Smeaton Close to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-502.0,-8.1)},when:{actor:'smeaton-car',at:p(-474.8,-0.9)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the business park\'s service way, at the end of Smeaton Close.'}},
  // (At the line: the hedge on the corner hides Rabans Lane to the right until there.)
  'rabans-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-684.2,-39.2)},when:{actor:'rabans-cyclist',at:p(-677.4,-59.6)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the trees on the corner hide Bicester Road to the right until there.)
  'bicester-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-246.7,-405.7)},when:{actor:'bicester-van',at:p(-215.2,-406)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'bicester-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(364.2,-196.0)},lights:'red',when:{actor:'bicester-pedestrian',at:p(396.3,-184.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Bicester Road, the crossing ahead, at red.'}},
  // (At the line: the planting on the island hides the traffic coming round from Gatehouse Road until there.)
  'haydon-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(670.0,-95.3)},when:{actor:'haydon-car',at:p(670.4,-71.1)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Haydon Road roundabout, in the right-hand lane.'}},
  // (At the line: the planting on the island hides the traffic coming round from Arncott Way until there.)
  'brunel-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-398.2,225.5)},when:{actor:'arncott-car',at:p(-414.4,202)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Brunel Road roundabout, in the right-hand lane.'}}
};

export const AYLESBURY_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'aylesbury-1',
  title:'Aylesbury: Rabans Lane and Bicester Road',
  scene:'aylesbury-route-1',
  briefing:'Aylesbury, Rabans Lane and Bicester Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-513.1,z:1.9,headingDeg:40},
  // The business park's service way, Smeaton Close to its arm, the arm to Brunel Road, Brunel Road north-west to the
  // mini-roundabout, Rabans Lane north-east to Bicester Road, Bicester Road (the A41) east through the Meadowcroft and
  // Broadfields roundabouts, the crossings and the Griffin Lane mini-roundabout to the Haydon Road roundabout, all the
  // way round it and back to Griffin Lane, Griffin Lane south-west to Coldharbour Way, Coldharbour Way west through the
  // Trenchard Street roundabout to the Brunel Road roundabout, Brunel Road north-west, the arm into Smeaton Close, and
  // the service way.
  through:pts([[-470.8,4.1],[-475.7,60.3],[-609.7,48.2],[-542.2,-170.3],[-235.2,-412.2],[268.5,-229.4],[625,-104],[600,-118],[455,-140],[355,24],[-100,388],[-323.9,277.6],[-437.1,145.9],[-474,60.3],[-528,19]]),
  // Pulled in to the kerb on Griffin Lane (no side roads along this stretch, and room for the cyclist to pass).
  shifts:[{from:p(324.0,80.0),to:p(312.7,98.8),left:.5},{from:p(-486.8,-8.1),to:p(-493.6,-11.9),left:-.5}],
  actors:[
    {id:'smeaton-car',name:'white car',colour:'#e5e7eb',speed:7,path:pts(SMEATON_CAR)},
    {id:'rabans-cyclist',name:'cyclist',colour:'#f97316',speed:5.5,kind:'cyclist',path:pts(RABANS_CYCLIST)},
    {id:'bicester-van',name:'red car',colour:'#dc2626',speed:9,path:pts(BICESTER_VAN)},
    // On the crossing on Bicester Road by Stonehaven Road, from the pavement on the car's left across to the far one.
    {id:'bicester-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[397.8,-189.4],[397.1,-187.3],[396.5,-185.2],[396.3,-184.8],[395.8,-183.1],[395.1,-181.0],[394.5,-178.9],[393.8,-176.8]])},
    {id:'haydon-car',name:'green car',colour:'#16a34a',speed:8,path:pts(HAYDON_CAR)},
    // Along Griffin Lane from behind the car at the kerb, past it, and on south-west.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'arncott-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(ARNCOTT_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The way out of the test centre, right on to Smeaton Close',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      // (The start of the car's planned line.)
      instructAt:p(-513.1,1.9),
      // (Set going as the car moves off, so it comes up Smeaton Close as the car reaches the end.)
      starts:[{actor:'smeaton-car',at:p(-513.1,1.9),delay:0}],
      endAt:p(-477.4,-4.2),
      // The end of Smeaton Close, Smeaton Close to the right, where the white car comes from, and the service way behind
      // the car, where it goes.
      quiet:[{x:-494,z:-14,radius:12},{x:-462,z:11,radius:22},{x:-518,z:10,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-505.6,-4.7)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-502.0,-8.1)},when:{actor:'smeaton-car',at:p(-474.8,-0.9)},frame:{yaw:-70,pitch:26},state:'At the end of Smeaton Close.'},
        clear:{pause:{kind:'stop',at:p(-502.0,-8.1)},when:{actor:'smeaton-car',at:p(-515.7,8.2)},frame:{yaw:-20,pitch:26},state:'Still at the end of Smeaton Close.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Smeaton Close know where you are going.'}},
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
              message:'Look right first: the traffic coming up Smeaton Close, which you cross to turn right, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Smeaton Close from the right was close, turning into the service way across your way out. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Smeaton Close from the right was close, turning in past you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again, down Smeaton Close, just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: the business park\'s other way joins here, and its traffic can come out across you.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had turned in behind you and Smeaton Close was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had turned in and Smeaton Close was clear.'
        }
      ]
    },
    {
      id:'rabans-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Brunel Road at the Rabans Lane mini-roundabout, right into Rabans Lane',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(-624.3,17.7),
      // (Set going as the car comes along Brunel Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'rabans-cyclist',at:p(-624.3,17.7),delay:0}],
      endAt:p(-677.9,-63.2),
      // The mini-roundabout, Rabans Lane north-east, where the cyclist comes from and the car goes, and Rabans Lane west,
      // where the cyclist goes.
      quiet:[{x:-689,z:-47,radius:14},{x:-664,z:-70,radius:22},{x:-716,z:-31,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-670.2,-23.6)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-684.2,-39.2)},when:{actor:'rabans-cyclist',at:p(-677.4,-59.6)},frame:{yaw:-40,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-684.2,-39.2)},when:{actor:'rabans-cyclist',at:p(-722.7,-28)},frame:{yaw:-20,pitch:36},state:'Still at the give way line.'}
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
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for Rabans Lane.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the cyclist',
              message:'The cyclist coming down Rabans Lane, on your right, was going round the mini-roundabout into Rabans Lane west, across your way. Give way to them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the cyclist coming down Rabans Lane, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the cyclist went round. Look right again, up Rabans Lane, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The cyclist had gone on into Rabans Lane west and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the cyclist had gone on into Rabans Lane west.'
        }
      ]
    },
    {
      id:'bicester-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Rabans Lane at the Bicester Road mini-roundabout, right on to Bicester Road (the A41)',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(-299.9,-355.3),
      // (Set going as the car comes up Rabans Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'bicester-van',at:p(-299.9,-355.3),delay:0}],
      endAt:p(-217.2,-410.3),
      // The mini-roundabout, Bicester Road east, where the red car comes from and the car goes, and Bicester Road west,
      // where the red car goes.
      quiet:[{x:-241,z:-413,radius:14},{x:-204,z:-401,radius:24},{x:-278,z:-430,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-257.8,-388.8)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-246.7,-405.7)},when:{actor:'bicester-van',at:p(-215.2,-406)},frame:{yaw:-50,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-246.7,-405.7)},when:{actor:'bicester-van',at:p(-275.6,-429.5)},frame:{yaw:-10,pitch:36},state:'Still at the give way line.'}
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
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for Bicester Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right, here along Bicester Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Bicester Road from the right was close, going on through the mini-roundabout across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Bicester Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again, along Bicester Road, just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right on to Bicester Road you cross the lane of the traffic coming from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Bicester Road was clear both ways: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'bicester-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Bicester Road, the signal crossing by Stonehaven Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(296.3,-219.8),
      // (Set going as the car comes close, so they step out as it arrives, whatever held it up on the way.)
      starts:[{actor:'bicester-pedestrian',at:p(336.9,-205.6),delay:0}],
      lights:p(392.5,-184.1),
      endAt:p(415.2,-178.3),
      // The crossing, the approach to it, and Bicester Road past it.
      quiet:[{x:395,z:-183,radius:18},{x:368,z:-194,radius:18},{x:420,z:-175,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(364.2,-196.0)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(388.3,-187.5)},lights:'red',when:{actor:'bicester-pedestrian',at:p(396.3,-184.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(388.3,-187.5)},lights:'red',when:{actor:'bicester-pedestrian',at:p(393.8,-176.8)},frame:{yaw:0,pitch:30},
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
      title:'Roundabout, all the way round (fourth exit)',
      where:'Bicester Road at the Haydon Road roundabout, fourth exit, back along Bicester Road',
      instruction:'At the roundabout, take the fourth exit, that\'s to the right.',
      instructAt:p(606.1,-112.6),
      // (Set going as the car comes along Bicester Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'haydon-car',at:p(606.1,-112.6),delay:0}],
      endAt:p(655.2,-88.0),
      // The entry, the roundabout's south and west sides, where the green car comes round from Gatehouse Road,
      // Gatehouse Road's way in, and Haydon Road, where it goes.
      quiet:[{x:684,z:-78,radius:24},{x:662,z:-40,radius:20},{x:695,z:-112,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(647.2,-100.2)},frame:{yaw:0,pitch:22},state:'On Bicester Road, the roundabout ahead, in the right-hand lane.'},
        line:{pause:{kind:'stop',at:p(670.0,-95.3)},when:{actor:'haydon-car',at:p(670.4,-71.1)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(670.0,-95.3)},when:{actor:'haydon-car',at:p(694.4,-109.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the fourth exit',
              message:'Signal right on the way in: going all the way round, your exit is well past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Haydon Road: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: going all the way round, the fourth exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from Gatehouse Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Gatehouse Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off into Haydon Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off into Haydon Road. Keep the right signal on until you pass Gatehouse Road, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'griffin-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Griffin Lane, between Goldswain End and Gatehouse Way',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(368.8,1.9),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(314.1,97.4),
      selfCancel:false,
      // The pull-up, and the stretch of Griffin Lane behind it.
      quiet:[{x:314.1,z:97.4,radius:34},{x:336.5,z:58.3,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(336.5,58.3)},frame:{yaw:-15,pitch:28},state:'On Griffin Lane.'},
        stopped:{pause:{kind:'stop',at:p(314.1,97.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'griffin-move-off',
      turn:'right',
      title:'Moving off',
      where:'Griffin Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(314.1,97.4),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(314.1,97.4),delay:0}],
      endAt:p(297.7,124.8),
      quiet:[{x:314.1,z:97.4,radius:40},{x:336.5,z:58.3,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(314.1,97.4)},when:{actor:'cyclist',at:p(319.0,84.0)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(314.1,97.4)},when:{actor:'cyclist',at:p(298.2,120.4)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Griffin Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'brunel-roundabout',
      turn:'right',
      title:'Roundabout, right turn (third exit)',
      where:'Coldharbour Way at the Brunel Road roundabout, third exit, Brunel Road',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-348.4,257.7),
      // (Set going as the car comes along Coldharbour Way, so it comes round whatever held the car up on the way.)
      starts:[{actor:'arncott-car',at:p(-348.4,257.7),delay:0}],
      endAt:p(-421.8,190.9),
      // The entry, the roundabout's north and east sides, where the blue car comes round from Arncott Way, Arncott Way's
      // way in, and Pine Street, where it goes.
      quiet:[{x:-418,z:216,radius:22},{x:-460,z:210,radius:22},{x:-424,z:246,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-376.5,229.3)},frame:{yaw:0,pitch:22},state:'On Coldharbour Way, the roundabout ahead, in the right-hand lane.'},
        line:{pause:{kind:'stop',at:p(-398.2,225.5)},when:{actor:'arncott-car',at:p(-414.4,202)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-398.2,225.5)},when:{actor:'arncott-car',at:p(-421.2,241.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Brunel Road, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Pine Street: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit, Brunel Road, is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the roundabout from Arncott Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Arncott Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off into Pine Street and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off into Pine Street. Keep the right signal on until you pass Arncott Way, the exit before yours, then signal left.'
        }
      ]
    }
  ]
},BEFORE));
