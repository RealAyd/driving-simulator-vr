import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,HOATH_RING_CAR,HOATH_RING_CAR_2,HVD_CAR,MINI_CAR} from './gillinghamRoute3Paths';

/**
 * Gillingham route 3, Hoath Way and Hempstead Valley: eight challenges from the test centre on Courteney Road, north to
 * the Bowaters roundabout, left at its lights on to Hoath Way, south to the Hoath Way roundabout (third exit), Hempstead
 * Road and its Hempstead Valley Drive mini-roundabout, round by Pine Grove, left out of it on to Hempstead Valley Drive
 * (pulling up and moving off), back along Hempstead Road, left at the Hoath Way roundabout, north on Hoath Way and right
 * at the Bowaters roundabout's lights on to Courteney Road. Chosen from the map and the published evidence
 * (content/packs/gillingham/ROUTES.md). Scene gillingham-route-3 (OpenStreetMap). A practice route, not a confirmed test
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
 * the hazard is in view only at the line. */
/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  'bowaters-out':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(187,-1062)},lights:'red',when:{actor:'bowaters-pedestrian',at:p(187.3,-1107)},panel:'right',frame:{yaw:0,pitch:40,shift:4},
    state:'On Courteney Road at 30 mph, the Bowaters roundabout\'s lights ahead. They are red.'}},
  // (At the line: the road users the decisions wait for are set going as the car comes to its stop, so traffic on the
  // way cannot make them early.)
  'hoath-roundabout-out':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(88.4,-134.5)},when:{actor:'ring-car',at:p(61.5,-125.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Hoath Way roundabout.'}},
  // (At the line: the houses on the corner hide Hempstead Road to the right until there.)
  'hempstead-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-285.1,561.2)},when:{actor:'mini-car',at:p(-307.8,551.2)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the houses on the corner hide Hempstead Valley Drive to the right until there.)
  'pine-grove-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-189.4,978)},when:{actor:'hvd-car',at:p(-182.3,1010.6)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Pine Grove.'}},
  'hoath-roundabout-back':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(40.2,-117.2)},when:{actor:'ring-car-2',at:p(46.6,-92.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'Past the first roundabout, at the give way line of the second.'}},
  'bowaters-back':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(113.6,-1061.4)},lights:'red',when:{actor:'crossing-pedestrian',at:p(115,-1101.5)},panel:'right',frame:{yaw:0,pitch:40,shift:4},
    state:'On Hoath Way, the Bowaters roundabout\'s lights ahead. They are red.'}}
};

export const GILLINGHAM_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'gillingham-3',
  title:'Gillingham: Hoath Way and Hempstead Valley',
  scene:'gillingham-route-3',
  briefing:'Gillingham, Hoath Way and Hempstead Valley: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:146.3,z:-767.4,headingDeg:275},
  // The test centre's way out, Courteney Road, the roundabout by Tesco, the Bowaters roundabout, Hoath Way, the Hoath
  // Way roundabout, Hempstead Road, the Hempstead Valley Drive mini-roundabouts, Pine Grove, Hempstead Valley Drive,
  // Hempstead Road, the Hoath Way roundabout, Hoath Way, the Bowaters roundabout and Courteney Road, ending short of the
  // roundabout by Tesco as routes 1 and 2 do.
  through:pts([[126,-853],[164,-967],[128,-1062],[86,-600],[6,250],[-150,421],[-480,680],[-283,826],[-215,974],[-191,747],[-150,421],[6,250],[86,-600],[128,-1062],[150,-1010]]),
  // Pulled in to the kerb on Hempstead Valley Drive (no cars parked along it here: room for the cyclist to pass).
  // And in at the Hempstead Road mini-roundabout: left past the bollard on its splitter, then wide, off the kerb of the bend.
  shifts:[{from:p(-464.7,736.4),to:p(-460.5,739.6),left:-1.8},{from:p(-195.2,725.6),to:p(-202.9,696.6),left:.5},
    {from:p(-467.1,731.4),to:p(-467.1,731.4),left:1.5},{from:p(-463.1,738.6),to:p(-459.6,740.2),left:-.65}],
  actors:[
    // On the crossing over Courteney Road at the Bowaters roundabout's lights, from the kerb on the car's left, on the red.
    {id:'bowaters-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[186.3,-1105.8],[191.7,-1111.8]])},
    // (Each paced to reach its point as the car reaches the line, as a driver easing up to it would.)
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(HOATH_RING_CAR)},
    {id:'mini-car',name:'green car',colour:'#15803d',speed:8,path:pts(MINI_CAR)},
    {id:'hvd-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(HVD_CAR)},
    // Behind the car up Hempstead Valley Drive, and out round it at the kerb.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car-2',name:'red car',colour:'#b91c1c',speed:9,path:pts(HOATH_RING_CAR_2)},
    // On the crossing over Hoath Way at the Bowaters roundabout's lights, from the kerb on the car's left, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[113.6,-1101.3],[125,-1102.9]])}
  ],
  challenges:[
    {
      id:'bowaters-out',
      turn:'left',
      title:'Roundabout at the traffic lights, left turn',
      where:'Courteney Road at the Bowaters roundabout, left (first exit) on to Hoath Way',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(161.4,-986.6),
      // (Set going as the car comes up to the lights, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'bowaters-pedestrian',at:p(187,-1062),delay:0}],
      // (The whole set held green once the pedestrian is across: the ring's own lights are on the car's way round.)
      lights:p(193.8,-1104.5),lightsAll:true,
      endAt:p(165.2,-1107.9),
      // Courteney Road at the stop line, the crossing, and the ring to the car's left exit.
      quiet:[{x:192,z:-1104,radius:14},{x:170,z:-1108,radius:14},{x:145,z:-1090,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(187,-1062)},lights:'red',frame:{yaw:0,pitch:24},state:'On Courteney Road at 30 mph, the Bowaters roundabout\'s lights ahead.'},
        line:{pause:{kind:'stop',at:p(194.5,-1101.4)},lights:'red',when:{actor:'bowaters-pedestrian',at:p(187.3,-1107)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(194.5,-1101.4)},when:{actor:'bowaters-pedestrian',at:p(191,-1111)},frame:{yaw:-10,pitch:30},
          state:'Still at the lights. They have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are taking the first exit, Hoath Way.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out across Courteney Road. Speeding up to get through would put them at risk.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down'],['mirror-interior','mirror-left','slow-down','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, and slow down: the lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing Courteney Road in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look left along the crossing before you go on to the roundabout: someone may be late across.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror',
              message:'Check the left mirror before you turn left: a cyclist can come up on your left while you wait at the lights.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the pedestrian was across: this was the time to go.'}}
          ],
          accepted:[['mirror-left','look-left','go'],['look-left','mirror-left','go'],['look-right','mirror-left','look-left','go']],
          next:{go:'done'},
          explain:'Left mirror and a look left along the crossing, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'hoath-roundabout-out',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Hoath Way at the Hoath Way roundabout, right (third exit) towards Hempstead Road',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(84.3,-199.7),
      starts:[{actor:'ring-car',at:p(84.3,-199.7),delay:0}],
      endAt:p(38.8,-97.2),
      // The entry, the roundabout to the right, where the black car comes round from Hempstead Road, and the way out.
      quiet:[{x:88,z:-134,radius:12},{x:62,z:-126,radius:14},{x:40,z:-112,radius:14},{x:5,z:-136,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(83.2,-159.7)},frame:{yaw:0,pitch:22},state:'Approaching the Hoath Way roundabout.'},
        line:{pause:{kind:'stop',at:p(88.4,-134.5)},when:{actor:'ring-car',at:p(61.5,-125.5)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(88.4,-134.5)},when:{actor:'ring-car',at:p(101.9,-118)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving at Hoath Lane or Hoath Way south.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for the third exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Hempstead Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Hempstead Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off into Hoath Lane and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off into Hoath Lane.'
        }
      ]
    },
    {
      id:'hempstead-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Hempstead Road at the Hempstead Valley Drive mini-roundabout, second exit, right towards Hempstead Road',
      instruction:'At the mini-roundabout, take the second exit, please.',
      instructAt:p(-237.3,500.9),
      // (Set going as the direction is given, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(-237.3,500.9),delay:0}],
      endAt:p(-298.1,565.7),
      // On to Pine Grove too: the bend at the end of Hempstead Road is pinched by splitter islands each side, with no
      // room to pass traffic (pattern 4: the car touched both islands' bollards going by).
      quietUntil:p(-426,744.2),
      quiet:[{x:-293,z:569,radius:14},{x:-315,z:545,radius:18},{x:-275,z:590,radius:18},{x:-477,z:648,radius:18},{x:-483,z:682,radius:18},{x:-475,z:716,radius:18},{x:-460,z:740,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-262.7,531.8)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-285.1,561.2)},when:{actor:'mini-car',at:p(-307.8,551.2)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-285.1,561.2)},when:{actor:'mini-car',at:p(-279.7,578.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: the second exit here, of two, is to the right.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking Hempstead Valley Drive, the first exit: the green car coming along Hempstead Valley Drive would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car coming along Hempstead Valley Drive was going round it, across your way.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the second exit is to the right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming along Hempstead Valley Drive, on your right, going straight on, was at the mini-roundabout, going round across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming along Hempstead Valley Drive, on your right, going straight on, was there first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone.'
        }
      ]
    },
    {
      id:'pine-grove-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Pine Grove, left on to Hempstead Valley Drive',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-229.7,928.3),
      starts:[{actor:'hvd-car',at:p(-229.7,928.3),delay:0}],
      endAt:p(-189.9,935),
      // The junction, Hempstead Valley Drive to the right (south), where the orange car comes from, and the way north.
      quiet:[{x:-184,z:978,radius:18},{x:-182,z:1015,radius:24},{x:-188,z:940,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-216.5,971.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Pine Grove at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-189.4,978)},when:{actor:'hvd-car',at:p(-182.3,1010.6)},frame:{yaw:-80,pitch:26},state:'At the end of Pine Grove.'},
        clear:{pause:{kind:'stop',at:p(-189.4,978)},when:{actor:'hvd-car',at:p(-188.2,950.9)},frame:{yaw:-30,pitch:26},state:'Still at the end of Pine Grove.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Hempstead Valley Drive knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming up Hempstead Valley Drive from the right was close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the orange car\'s lane.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming up Hempstead Valley Drive from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car passed. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be crossing the end of Pine Grove, or a car overtaking towards you.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Hempstead Valley Drive was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone.'
        }
      ]
    },
    {
      id:'hvd-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Hempstead Valley Drive',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-192.3,755.4),
      starts:[{actor:'cyclist',at:p(-192.3,755.4),delay:0}],
      endAt:p(-202.9,696.6),
      selfCancel:false,
      // The pull-up, and Hempstead Valley Drive behind it.
      quiet:[{x:-203,z:697,radius:34},{x:-192,z:760,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-195.2,725.6)},frame:{yaw:-15,pitch:28},state:'On Hempstead Valley Drive at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-202.9,696.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction: drivers coming out of the side road could not see past you.'}},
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
      id:'hvd-move-off',
      turn:'right',
      title:'Moving off',
      where:'Hempstead Valley Drive, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-202.9,696.6),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-192.3,755.4),delay:0}],
      endAt:p(-243.1,627.8),
      quiet:[{x:-203,z:697,radius:50},{x:-235,z:640,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(-202.9,696.6)},when:{actor:'cyclist',at:p(-194.9,713.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-202.9,696.6)},when:{actor:'cyclist',at:p(-214.6,665.4)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by along Hempstead Valley Drive and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'hoath-roundabout-back',
      turn:'left',
      title:'Roundabout, turn left',
      where:'Hempstead Road at the Hoath Way roundabout, left (first exit) on to Hoath Way',
      instruction:'At the roundabout, take the second exit, that\'s to the right. Then at the roundabout, take the first exit, that\'s to the left.',
      instructAt:p(-20.4,-44.3),
      // (Set going as the direction is given, from Hoath Way south: paced to come round as the car stops at the line.)
      starts:[{actor:'ring-car-2',at:p(-13.4,-139.9),delay:0}],
      endAt:p(69.3,-153.1),
      // The entry, the roundabout to the right, where the red car comes round from Hoath Way south, and the way out.
      // And Hempstead Road up to it, too narrow here to pass traffic coming the other way (pattern 14: the car met a car
      // coming down and stood while it backed off).
      quiet:[{x:40,z:-117,radius:12},{x:47,z:-92,radius:14},{x:62,z:-131,radius:14},{x:-21,z:-41,radius:12},{x:-17,z:-65,radius:12},{x:-12,z:-90,radius:12},{x:-11,z:-115,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(19.3,-129.8)},frame:{yaw:0,pitch:22},state:'Approaching the Hoath Way roundabout.'},
        line:{pause:{kind:'stop',at:p(40.2,-117.2)},when:{actor:'ring-car-2',at:p(46.6,-92.5)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(40.2,-117.2)},when:{actor:'ring-car-2',at:p(61.2,-131.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the roundabout knows you are taking the first exit, Hoath Way north.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round the roundabout from Hoath Way south, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Hoath Way south, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on to Hoath Way north and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on to Hoath Way north.'
        }
      ]
    },
    {
      id:'bowaters-back',
      turn:'right',
      title:'Roundabout at the traffic lights, pedestrian crossing',
      where:'Hoath Way at the Bowaters roundabout, right (fourth exit) on to Courteney Road',
      instruction:'At the roundabout, take the fourth exit, that\'s to the right.',
      instructAt:p(105.3,-988.0),
      // (Set going as the car comes up to the lights, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(113.6,-1061.4),delay:0}],
      // (The whole set held green once the pedestrian is across: the ring's own lights are on the car's way round.)
      lights:p(119.7,-1096.2),lightsAll:true,
      endAt:p(102.6,-1148.3),
      // Hoath Way at the stop line, the crossing and the ring beyond it.
      quiet:[{x:118,z:-1096,radius:14},{x:118,z:-1110,radius:12},{x:105,z:-1140,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(113.6,-1061.4)},lights:'red',frame:{yaw:0,pitch:24},state:'On Hoath Way, the Bowaters roundabout\'s lights ahead.'},
        line:{pause:{kind:'stop',at:p(116.4,-1092.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(115,-1101.5)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(116.4,-1092.3)},when:{actor:'crossing-pedestrian',at:p(124.5,-1102.9)},frame:{yaw:0,pitch:30},
          state:'Still at the lights. They have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','slow-down','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the drivers behind and round it know you are going on past the first three exits.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out across Hoath Way. Speeding up to get through would put them at risk.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','slow-down'],['mirror-right','mirror-interior','signal-right','slow-down'],['mirror-interior','mirror-right','slow-down','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, signal right, and slow down: the lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing Hoath Way in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways, and right round the roundabout, before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
