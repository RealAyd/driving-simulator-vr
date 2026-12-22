import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {COTSWOLD_CAR,CYCLIST,GLADSTONE_VAN,ONCOMING_CAR,RING_VAN} from './northamptonRoute3Paths';

/**
 * Northampton, Bants Lane and Harlestone Road: eight challenges from the test centre at the Gladstone Business Centre,
 * Heathfield Way: right out of Heathfield Way on to Gladstone Road, the first exit at the Mill Lane roundabout, Mill Lane
 * south, the second exit at the Harlestone Road roundabout on to Bants Lane, right at the Chiltern Avenue lights, left
 * at the end of Chiltern Avenue on to Cotswold Avenue, right into Longmynd Drive, Edgehill Road, Cotswold Avenue and
 * Harlestone Road south-east over its signal crossing, the first exit at the Harlestone Road roundabout, pulling up
 * and moving off on Mill Lane, the third exit at the Mill Lane roundabout and Gladstone Road back to Heathfield Way.
 * Chosen from the map and the published evidence (content/packs/northampton/ROUTES.md). Scene northampton-route-3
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
  // (At the line: the roundabout's island and its planting hide the traffic coming round until there.)
  'harlestone-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(119.4,224.6)},when:{actor:'ring-van',at:p(90.1,224.6)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the give way line of the Harlestone Road roundabout.'}},
  'chiltern-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-208.1,518.8)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Chiltern Avenue lights on Bants Lane. They are red.'}},
  // (At the line: the houses and hedges on the corner hide Cotswold Avenue to the right until there.)
  'cotswold-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-564.9,136)},when:{actor:'cotswold-car',at:p(-556.3,115.7)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Chiltern Avenue.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'longmynd-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-801.5,210.1)},when:{actor:'oncoming-car',at:p(-819,194.2)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Cotswold Avenue to turn right into Longmynd Drive.'}},
  'harlestone-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-183.9,43.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-157,70.1)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Harlestone Road. The lights are red.'}}
};

export const NORTHAMPTON_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'northampton-3',
  title:'Northampton: Bants Lane and Harlestone Road',
  scene:'northampton-route-3',
  briefing:'Northampton, Bants Lane and Harlestone Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:939.9,z:-201.7,headingDeg:246},
  // The test centre's way in, Heathfield Way, Gladstone Road north, the Mill Lane roundabout, Mill Lane south-west, the
  // Harlestone Road roundabout, Bants Lane, Chiltern Avenue, Cotswold Avenue, Longmynd Drive, Edgehill Road, Cotswold
  // Avenue, Harlestone Road, the Harlestone Road roundabout, Mill Lane north-east, the Mill Lane roundabout, Gladstone
  // Road south and Heathfield Way towards the test centre.
  through:pts([[889.4,-188.9],[829.4,-268.9],[639.4,-488.9],[589.4,-458.9],[405.4,-284.9],[119.4,206.1],[-86,448],[-304,486],[-448,315],[-518,188],[-632,186],
    [-791,216],[-738,104],[-651,-10],[-551,-111],[-493,-65],[-425,-56],[-337,-70],[-172,54],[42,202],[119.4,206.1],[405.4,-284.9],[592.8,-490.3],[709.8,-426.3],
    [798.8,-321.3],[849.8,-235.3],[900.8,-260.3]]),
  shifts:[
    // Out of the test centre's way in, kept off its left-hand corner on to Heathfield Way.
    {from:p(888,-212.4),to:p(873.8,-238.8),left:-.8},
    // Pulled in to the kerb on Mill Lane (nothing parked either side: room for the cyclist to pass).
    {from:p(120.4,39.2),to:p(117.8,7.7),left:.4}],
  actors:[
    {id:'gladstone-van',name:'white van',colour:'#e5e7eb',speed:9,path:pts(GLADSTONE_VAN)},
    {id:'ring-van',name:'blue van',colour:'#1e40af',speed:8,path:pts(RING_VAN)},
    {id:'cotswold-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(COTSWOLD_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#cbd5e1',speed:8,path:pts(ONCOMING_CAR)},
    // On the crossing on Harlestone Road, from the far (south-west) kerb across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-158.8,72.5],[-157,70.1],[-154.9,67.3],[-153.8,65.9],[-152.5,64.1],[-151.3,62.5],[-150.1,60.9]])},
    // Behind the car along Mill Lane, past it at the kerb, and on towards the Mill Lane roundabout.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out to Heathfield Way, right at its end on to Gladstone Road',
      instruction:'Drive out of the car park, and at the end of the road turn right, please.',
      instructAt:p(939.9,-201.7),
      // (Set going as the car moves off, so it comes up Gladstone Road as the car reaches the line.)
      starts:[{actor:'gladstone-van',at:p(939.9,-201.7),delay:0}],
      endAt:p(823.4,-279.8),
      // The end of Heathfield Way, Gladstone Road to the left (south), where the white van comes from, and to the right
      // (north), where it and the car go.
      quiet:[{x:850,z:-236,radius:16},{x:870,z:-190,radius:24},{x:826,z:-276,radius:24}],
      place:{
        line:{pause:{kind:'stop',at:p(853.9,-236.7)},when:{actor:'gladstone-van',at:p(860.7,-204.7)},frame:{yaw:30,pitch:32},
          state:'At the end of Heathfield Way, at the edge of Gladstone Road.'},
        clear:{pause:{kind:'stop',at:p(853.9,-236.7)},when:{actor:'gladstone-van',at:p(829.7,-267.4)},frame:{yaw:-20,pitch:32},
          state:'Still at the end of Heathfield Way.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left as well as right: turning right, you join the far lane, and the white van coming up Gladstone Road from the left was in it.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Gladstone Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van coming up Gladstone Road from the left was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way'],['look-left','look-right','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Look both ways, signal right and wait: the white van coming up Gladstone Road from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right too before you go: the traffic coming down Gladstone Road is in the near lane, the one you cross.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the white van went by. Look left again just before you go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white van had gone by and Gladstone Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white van had gone by and Gladstone Road was clear.'
        }
      ]
    },
    {
      id:'harlestone-roundabout',
      title:'Roundabout, ahead',
      where:'Mill Lane, ahead (second exit) at the Harlestone Road roundabout on to Bants Lane',
      instruction:'At the roundabout, follow the road ahead, the second exit, please.',
      instructAt:p(137.3,127.6),
      // (Set going as the car comes down Mill Lane: paced to come round as the car stops at the line, whatever held the
      // car up on the way.)
      starts:[{actor:'ring-van',at:p(137.3,127.6),delay:0}],
      endAt:p(76.8,274.7),
      // The entry, the roundabout's north and west sides, where the blue van comes round from Bants Lane, its exit on to
      // Harlestone Road south-east, where the van goes, and Bants Lane, where the car leaves.
      quiet:[{x:119,z:225,radius:14},{x:90,z:225,radius:18},{x:70,z:250,radius:18},{x:135,z:268,radius:18},{x:75,z:278,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(130.5,186.9)},frame:{yaw:0,pitch:22},state:'Approaching the Harlestone Road roundabout on Mill Lane.'},
        line:{pause:{kind:'stop',at:p(119.4,224.6)},when:{actor:'ring-van',at:p(90.1,224.6)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(119.4,224.6)},when:{actor:'ring-van',at:p(134.5,267.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A left signal on the approach says you are leaving by the first exit, on to Harlestone Road. Going ahead to Bants Lane, signal left only once you pass it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A right signal says you are going round past the second exit. Going ahead, give no signal on the approach.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue van',
              message:'The blue van coming round from Bants Lane, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue van\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue van\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue van coming round from Bants Lane, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue van went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue van had gone off on to Harlestone Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go ahead: the blue van had gone off on to Harlestone Road.'
        }
      ]
    },
    {
      id:'chiltern-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Bants Lane, right at the lights into Chiltern Avenue',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-155.6,489.8),
      starts:[],
      // (The lights and the crossing over the mouth of Chiltern Avenue are one set: held with it.)
      lights:p(-236.5,535.5),lightsAll:true,
      endAt:p(-273,529.9),
      // The junction, Bants Lane beyond it, whose traffic comes towards the car, and Chiltern Avenue.
      quiet:[{x:-245,z:538,radius:22},{x:-290,z:566,radius:26},{x:-272,z:528,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-208.1,518.8)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the lights on Bants Lane.'},
        line:{pause:{kind:'stop',at:p(-230.5,532)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-230.5,532)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind and coming towards you knows where you are going.'}},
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
              message:'The lights were red, with people crossing the mouth of Chiltern Avenue. The examiner had to stop the car.'}}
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
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look along Bants Lane for anyone coming towards you, and into Chiltern Avenue at its crossing, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green, nothing was coming towards you and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look along Bants Lane and into Chiltern Avenue, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'cotswold-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Chiltern Avenue, left at its end on to Cotswold Avenue',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-517,192.4),
      // (Set going a little before, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'cotswold-car',at:p(-517,192.4),delay:0}],
      endAt:p(-584.9,142.2),
      // The junction, Cotswold Avenue to the right, where the red car comes from, and to the left, where it goes.
      quiet:[{x:-566,z:132,radius:16},{x:-530,z:95,radius:24},{x:-596,z:156,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-542.6,161.6)},frame:{yaw:0,pitch:22},state:'Approaching the end of Chiltern Avenue.'},
        line:{pause:{kind:'stop',at:p(-564.9,136)},when:{actor:'cotswold-car',at:p(-556.3,115.7)},frame:{yaw:-70,pitch:26},state:'At the end of Chiltern Avenue.'},
        clear:{pause:{kind:'stop',at:p(-564.9,136)},when:{actor:'cotswold-car',at:p(-588.2,145.2)},frame:{yaw:-30,pitch:26},state:'Still at the end of Chiltern Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Cotswold Avenue knows where you are going.'}},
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
              message:'Look right first: turning left, you join the lane whose traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Cotswold Avenue from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car\'s nose into the red car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Cotswold Avenue from the right was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you, or crossing the end of Chiltern Avenue on foot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Cotswold Avenue was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Cotswold Avenue was clear.'
        }
      ]
    },
    {
      id:'longmynd-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Cotswold Avenue, right into Longmynd Drive',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-762.7,228.1),
      // (Set going as the car comes along Cotswold Avenue, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-762.7,228.1),delay:0}],
      endAt:p(-797.5,181.1),
      // (And the top of Longmynd Drive, Edgehill Road and Cotswold Avenue up to Harlestone Road, narrow with cars parked
      // along them, kept clear until the car is out on Harlestone Road: traffic coming the other way meets it head on.)
      quietUntil:p(-387.2,-110.6),
      // The junction, Cotswold Avenue to the west, where the silver car comes from, and Longmynd Drive.
      quiet:[{x:-808,z:203,radius:20},{x:-840,z:178,radius:24},{x:-795,z:180,radius:16},
        {x:-589,z:-73,radius:26},{x:-549,z:-110,radius:24},{x:-503,z:-73,radius:26},{x:-447,z:-47,radius:24},{x:-419,z:-79,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-781.1,220.4)},frame:{yaw:0,pitch:20},state:'On Cotswold Avenue at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(-801.5,210.1)},when:{actor:'oncoming-car',at:p(-819,194.2)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Longmynd Drive.'},
        clear:{pause:{kind:'stop',at:p(-801.5,210.1)},when:{actor:'oncoming-car',at:p(-777,221)},frame:{yaw:40,pitch:32},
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
              message:'The silver car coming along Cotswold Avenue towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Cotswold Avenue towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Longmynd Drive',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Longmynd Drive is clear to turn into, then go: the silver car had gone by.'
        }
      ]
    },
    {
      id:'harlestone-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Harlestone Road, the signal crossing by Corran Close',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-215.7,19),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-215.7,19),delay:0}],
      lights:p(-157.2,65.6),
      endAt:p(-136,79.3),
      // The crossing, the approach to it, and the mouth of Corran Close behind it.
      quiet:[{x:-156,z:66,radius:22},{x:-184,z:44,radius:18},{x:-136,z:80,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-183.9,43.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-165.6,57.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-153.8,65.9)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-165.6,57.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-151.3,62.5)},frame:{yaw:0,pitch:30},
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
      id:'mill-lane-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Mill Lane, between Poyntz Lane and Lakeside Close',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(123.8,58.9),
      starts:[{actor:'cyclist',at:p(123.8,58.9),delay:0}],
      endAt:p(117.8,7.7),
      selfCancel:false,
      // The pull-up, and Mill Lane behind it.
      quiet:[{x:118,z:8,radius:34},{x:126,z:70,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(120.4,39.2)},frame:{yaw:-15,pitch:28},state:'On Mill Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(117.8,7.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of Poyntz Lane behind you.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Poyntz Lane could not see past you.'}},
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
      id:'mill-lane-move-off',
      turn:'right',
      title:'Moving off',
      where:'Mill Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(117.8,7.7),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(123.8,58.9),delay:0}],
      endAt:p(123.6,-40.2),
      quiet:[{x:118,z:8,radius:40},{x:124,z:-40,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(117.8,7.7)},when:{actor:'cyclist',at:p(120.1,16.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(117.8,7.7)},when:{actor:'cyclist',at:p(121.7,-31.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Mill Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    }
  ]
},BEFORE));
