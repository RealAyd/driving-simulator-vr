import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,MEADWAY_RING_CAR,ONCOMING_CAR,RING_CAR,ST_GILES_CAR} from './garrettsGreenRoute3Paths';

/**
 * Birmingham (Garretts Green) route 3, Kitts Green Road and the Cooks Lane lights: eight challenges from the test centre
 * on Granby Avenue, out to the Meadway roundabout and Mirfield Road, right (third exit) at the Lea Village roundabout,
 * Kitts Green Road, left at the East Meadway lights, the East Meadway signal crossing, right at the Cooks Lane
 * lights into Tile Cross Road, Shirestone Road, right out of it on to St Giles Road, pulling up and moving off on
 * Mackadown Lane, and left (first exit) at the Meadway roundabout for home. Chosen from the map and the published
 * evidence (content/packs/birmingham-garretts-green/ROUTES.md). Scene birmingham-garretts-green-route-3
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
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the road users the decisions wait for are set going as the car comes to its stop, so traffic on the
  // way cannot make them early.)
  'lea-village-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-798.1,-258.4)},when:{actor:'ring-car',at:p(-801.5,-283.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Lea Village roundabout.'}},
  'kitts-green-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-207.4,-300.2)},lights:'red',when:{actor:'lights-pedestrian',at:p(-164.7,-277.2)},panel:'right',frame:{yaw:0,pitch:40,shift:4},
    state:'On Kitts Green Road at 30 mph, the East Meadway lights ahead. They are red.'}},
  'east-meadway-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(31.5,-331.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(79.4,-343.4)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On East Meadway at 30 mph. The crossing\'s lights are red.'}},
  // (In the junction: the queue at these lights, not the map, sets when the car gets there.)
  'cooks-lights':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(706.9,-497.6)},when:{actor:'oncoming-car',at:p(737.9,-519.4)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting in the junction to turn right into Tile Cross Road. The lights are green.'}},
  // (At the line: the houses on the corner hide St Giles Road to the right until there.)
  'shirestone-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(264.7,-14.9)},when:{actor:'st-giles-car',at:p(232.7,-25.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Shirestone Road.'}},
  'meadway-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-700,-75.2)},when:{actor:'ring-car-2',at:p(-727,-73.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Meadway roundabout.'}}
};

export const GARRETTS_GREEN_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'birmingham-garretts-green-3',
  title:'Garretts Green: Kitts Green Road and Cooks Lane',
  scene:'birmingham-garretts-green-route-3',
  briefing:'Garretts Green, Kitts Green Road and Cooks Lane: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-25,z:570.1,headingDeg:219.34},
  // The test centre's way out, Granby Avenue, Garretts Green Lane, the Meadway roundabout, Meadway, Mirfield Road, the
  // Lea Village roundabout, Lea Village, Kitts Green Road, the Kitts Green Road lights, East Meadway, the Cooks Lane
  // lights, Tile Cross Road, Shirestone Road, St Giles Road, Mackadown Lane, the Kitts Green Road lights again, Meadway,
  // the Meadway roundabout, Garretts Green Lane, Granby Avenue and back into the test centre. (The last point is just
  // off the way in, on the side away from the unnamed road beside it, so the plan takes the way in.)
  through:pts([[-331,400],[-613,102],[-700,-200],[-740,-331],[-420,-428],[195,-351],[718,-400],[720,-280],[565,-208],[339,-125],[194,-47],[-401,-203],[-613,102],[-331,400],[-2,558]]),
  // Kept left into the Meadway roundabout from Garretts Green Lane, clear of the bollard on the splitter island's nose
  // (as routes 1 and 2), and the same into the Lea Village roundabout from Mirfield Road, out of it on to Lea Village
  // and into the Kitts Green Road roundabout from Lea Village. Pulled in to the kerb on Mackadown Lane (no cars parked
  // along it here: room for the cyclist to pass). And kept off the inside corner turning from Granby Avenue into the
  // test centre (as route 2).
  shifts:[{from:p(-692.5,-25.9),to:p(-705.3,-38.4),left:.8},{from:p(-777.2,-248.9),to:p(-799.9,-259.3),left:.8},
    {from:p(-819.5,-287.9),to:p(-812.6,-287),left:-.6},{from:p(-797.4,-289.8),to:p(-789.4,-295.8),left:.5},{from:p(-568.1,-474.2),to:p(-551.8,-493.1),left:.8},
    {from:p(33.4,-146.4),to:p(4,-165.4),left:.5},{from:p(-70.2,612.5),to:p(-63.9,611.9),left:-.8}],
  actors:[
    // (Each paced to reach its point as the car reaches the line, as a driver easing up to it would.)
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)},
    // Across Kitts Green Road at the East Meadway lights, from the kerb on the car's left, on the red.
    {id:'lights-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-163.7,-278.9],[-168.6,-270.7]])},
    // On the crossing on East Meadway, from the kerb on the car's left, across in front of it.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[79,-345.4],[81,-334.6]])},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)},
    {id:'st-giles-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(ST_GILES_CAR)},
    // Behind the car along Mackadown Lane, and out round it at the kerb.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car-2',name:'red car',colour:'#b91c1c',speed:9,path:pts(MEADWAY_RING_CAR)}
  ],
  challenges:[
    {
      id:'lea-village-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Mirfield Road at the Lea Village roundabout, right (third exit) into Lea Village',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-716.1,-211),
      starts:[{actor:'ring-car',at:p(-716.1,-211),delay:0}],
      endAt:p(-785.4,-298.8),
      // The entry, the roundabout to the right, where the black car comes round from Lea Village, and the way out.
      quiet:[{x:-800,z:-259,radius:12},{x:-806,z:-280,radius:12},{x:-760,z:-318,radius:30},{x:-830,z:-260,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(-766.8,-243)},frame:{yaw:0,pitch:22},state:'Approaching the Lea Village roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-798.1,-258.4)},when:{actor:'ring-car',at:p(-801.5,-283.5)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-798.1,-258.4)},when:{actor:'ring-car',at:p(-819.7,-252.5)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving at Lea Village south or Folliott Road.'}},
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
              message:'The black car coming round the roundabout from Lea Village, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Lea Village, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on round towards Lea Village south and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on round towards Lea Village south.'
        }
      ]
    },
    {
      id:'kitts-green-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Kitts Green Road at the East Meadway lights, left into East Meadway',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-276.2,-341),
      // (Set going as the car comes up to the lights, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'lights-pedestrian',at:p(-207.4,-300.2),delay:0}],
      // (The whole set held green once the pedestrian is across: its line on East Meadway, mapped both ways, is on the
      // car's way out of the junction.)
      lights:p(-169.5,-276.4),lightsAll:true,
      endAt:p(-106.3,-286.2),
      // Kitts Green Road at the stop line, the junction and the mouth of East Meadway the car turns into.
      quiet:[{x:-168,z:-276,radius:16},{x:-148,z:-264,radius:14},{x:-125,z:-280,radius:16},{x:-190,z:-288,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-207.4,-300.2)},lights:'red',frame:{yaw:0,pitch:24},state:'On Kitts Green Road at 30 mph, the East Meadway lights ahead.'},
        line:{pause:{kind:'stop',at:p(-172,-279.6)},lights:'red',when:{actor:'lights-pedestrian',at:p(-164.7,-277.2)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-172,-279.6)},when:{actor:'lights-pedestrian',at:p(-167.8,-272)},frame:{yaw:-10,pitch:30},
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
              message:'Signal left on the approach, so the drivers behind know you are turning into East Meadway.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out across Kitts Green Road. Speeding up to get through would put them at risk.'}}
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
              message:'The lights were red and the pedestrian was crossing Kitts Green Road in front of you. The examiner had to stop the car.'}},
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
              message:'Green means go only if the way is clear. Look left along the crossing and into East Meadway before you turn: someone may be late across.'}},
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
      id:'east-meadway-crossing',
      title:'Pedestrian crossing',
      where:'East Meadway, the signal crossing by Kyngsford Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-2.3,-322.1),
      // (Set going as the car comes up to the crossing, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(31.5,-331.2),delay:0}],
      lights:p(77.3,-339.5),
      endAt:p(105.1,-345.4),
      // The crossing, East Meadway before it and beyond.
      quiet:[{x:80,z:-340,radius:24},{x:55,z:-336,radius:14},{x:105,z:-345,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(31.5,-331.2)},lights:'red',frame:{yaw:0,pitch:24},state:'On East Meadway at 30 mph, the signal crossing ahead.'},
        line:{pause:{kind:'stop',at:p(72.5,-340.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(79.4,-343.4)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(72.5,-340.2)},when:{actor:'crossing-pedestrian',at:p(80.7,-336.2)},frame:{yaw:0,pitch:30},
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
              message:'The lights were red with someone stepping out to cross. Speeding up to get through would put them at risk.'}},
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
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'cooks-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'East Meadway at the Cooks Lane lights, right into Tile Cross Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(591.9,-468.6),
      // (Set going as the car comes to wait, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(649.4,-485.4),delay:0}],
      lights:p(695.7,-491.7),lightsAll:true,
      endAt:p(719.2,-455.9),
      // The junction, Cooks Lane opposite, where the oncoming car comes from, and the mouth of Tile Cross Road.
      quiet:[{x:712,z:-497,radius:24},{x:750,z:-530,radius:24},{x:718,z:-465,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(649.4,-485.4)},frame:{yaw:0,pitch:20},state:'Approaching the Cooks Lane lights on green.'},
        centre:{pause:{kind:'stop',at:p(706.9,-497.6)},when:{actor:'oncoming-car',at:p(737.9,-519.4)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(706.9,-497.6)},when:{actor:'oncoming-car',at:p(694,-489.8)},frame:{yaw:30,pitch:32},
          state:'Still waiting in the junction.'}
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
              message:'Green does not give you priority over oncoming traffic going ahead. The grey car coming down Cooks Lane opposite, going ahead on to East Meadway, was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait in the junction: the grey car coming down Cooks Lane opposite was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Tile Cross Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Tile Cross Road is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'shirestone-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Shirestone Road, right on to St Giles Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(309.7,-83.3),
      // (Set going as the direction is given, so it is there whatever held the car up on the way.)
      starts:[{actor:'st-giles-car',at:p(309.7,-83.3),delay:0}],
      endAt:p(215.6,-32.3),
      // The junction, St Giles Road to the right (north-west), where the blue car comes from, and to the left.
      quiet:[{x:262,z:-8,radius:18},{x:222,z:-32,radius:26},{x:300,z:20,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(286.2,-45)},frame:{yaw:0,pitch:22},state:'Approaching the end of Shirestone Road at 20 mph.'},
        line:{pause:{kind:'stop',at:p(264.7,-14.9)},when:{actor:'st-giles-car',at:p(232.7,-25.4)},frame:{yaw:-80,pitch:26},state:'At the end of Shirestone Road.'},
        clear:{pause:{kind:'stop',at:p(264.7,-14.9)},when:{actor:'st-giles-car',at:p(280.8,5.3)},frame:{yaw:-40,pitch:26},state:'Still at the end of Shirestone Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on St Giles Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right'],['mirror-interior','mirror-right','signal-right','position-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane of St Giles Road comes from the right, from Mackadown Lane.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along St Giles Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s lane.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along St Giles Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Turning right, you join the far lane: look left for traffic coming up St Giles Road before you go.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car passed. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'St Giles Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: St Giles Road was clear both ways.'
        }
      ]
    },
    {
      id:'mackadown-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Mackadown Lane, west of St Giles Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(67.3,-125.1),
      starts:[{actor:'cyclist',at:p(67.3,-125.1),delay:0}],
      endAt:p(4,-165.4),
      selfCancel:false,
      // The pull-up, and Mackadown Lane behind it.
      quiet:[{x:4,z:-165,radius:34},{x:50,z:-137,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(33.4,-146.4)},frame:{yaw:-15,pitch:28},state:'On Mackadown Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(4,-165.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of St Giles Road and the lights ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of St Giles Road could not see past you.'}},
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
      id:'mackadown-move-off',
      turn:'right',
      title:'Moving off',
      where:'Mackadown Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(4,-165.4),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(67.3,-125.1),delay:0}],
      endAt:p(-76.4,-215.8),
      quiet:[{x:4,z:-165,radius:50},{x:-60,z:-205,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(4,-165.4)},when:{actor:'cyclist',at:p(20.9,-158.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(4,-165.4)},when:{actor:'cyclist',at:p(-25.3,-186.1)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by along Mackadown Lane and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'meadway-roundabout',
      turn:'left',
      title:'Roundabout, turn left',
      where:'Meadway at the Meadway roundabout, left (first exit) on to Garretts Green Lane',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-618.9,-145.8),
      // (Set going as the direction is given, from Lea Hall Road: paced to come round as the car stops at the line.)
      starts:[{actor:'ring-car-2',at:p(-618.9,-145.8),delay:0}],
      endAt:p(-682.1,-21.2),
      // (And the last 250 m of Granby Avenue, cars parked along the car's side, kept quiet until the car is in the test
      // centre's way in, as route 2.)
      quietUntil:p(-50.7,595.9),
      // The entry, the roundabout to the right, where the red car comes round from Lea Hall Road, and the way out on to
      // Garretts Green Lane; then the end of Granby Avenue.
      quiet:[{x:-700,z:-75,radius:12},{x:-725,z:-76,radius:12},{x:-706,z:-50,radius:10},{x:-690,z:-30,radius:16},
        {x:-200,z:507,radius:40},{x:-147,z:551,radius:40},{x:-101,z:589,radius:40},{x:-70,z:613,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-671.2,-99.9)},frame:{yaw:0,pitch:22},state:'Approaching the Meadway roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-700,-75.2)},when:{actor:'ring-car-2',at:p(-727,-73.5)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-700,-75.2)},when:{actor:'ring-car-2',at:p(-702.2,-39.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the roundabout knows you are taking the first exit, Garretts Green Lane.'}},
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
              message:'The red car coming round the roundabout from Lea Hall Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Lea Hall Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on to Garretts Green Lane and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on to Garretts Green Lane.'
        }
      ]
    }
  ]
},BEFORE));
