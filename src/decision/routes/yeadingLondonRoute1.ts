import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CENTRE_PEDESTRIAN,CYCLIST,ONCOMING_CAR,PARKWAY_RING_CAR,PARKWAY_RING_CAR_2,WILLOW_TREE_PEDESTRIAN,YEADING_LANE_CAR} from './yeadingLondonRoute1Paths';

/**
 * Yeading (London), Willow Tree Lane and Yeading Lane: eight challenges on a loop from the test centre on Cygnet Way: the roundabout where Willow Tree Lane meets The Parkway (second exit, west along Willow Tree Lane), pulling up and moving off on Willow Tree Lane, right out of Yeading Fork on to Yeading Lane, right at the Yeading Lane lights back on to Willow Tree Lane, someone stepping out on Willow Tree Lane, the roundabout again from the west, and left at the Cygnet Way mini-roundabout into the test centre past someone crossing its way in. Chosen from the map and the published evidence (content/packs/yeading-london/ROUTES.md). Scene yeading-london-route-1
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
  'parkway-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(261.9,138.9)},when:{actor:'ring-car',at:p(263.8,109.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'yeading-fork-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-316.9,160.2)},when:{actor:'yeading-lane-car',at:p(-320.8,132.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Yeading Fork, at the edge of Yeading Lane.'}},
  'yeading-lights':{first:'approach',second:'centre',place:{pause:{kind:'moving',at:p(-336.9,-82.3)},when:{actor:'oncoming-car',at:p(-328.2,-164.7)},frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Willow Tree Lane lights on green.'}},
  'parkway-roundabout-back':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(196.0,81.9)},when:{actor:'ring-car-2',at:p(193.2,110.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'cygnet-mini':{first:'approach',second:'turn',place:{pause:{kind:'moving',at:p(248.3,216.7)},when:{actor:'centre-pedestrian',at:p(220.9,249.0)},frame:{yaw:20,pitch:44,shift:4},
    state:'Coming up to the mini-roundabout, to turn left into the test centre.'}}
};

export const YEADING_LONDON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'yeading-london-1',
  title:'Yeading (London): Willow Tree Lane and Yeading Lane',
  scene:'yeading-london-route-1',
  briefing:'Yeading (London), Willow Tree Lane and Yeading Lane: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:220.91,z:290.33,headingDeg:341.98},
  through:pts([[260,200],[185,100],[-90,-79],[-230,-50],[-305,150],[-330,-28],[-300,-108],[-90,-79],[160,70],[290,137],[350,175],[340,201],[305,171],[260,200],[262,288]]),
  // (Pulled in to the kerb to stop; and kept on the one-lane carriageway where Willow Tree Lane runs into the roundabout's three-lane entry, and round the bend at the end of Yeading Fork.)
  // (Those the car's lane made needless are out: tools/centres/needless_shifts.mjs.)
  shifts:[{from:p(15.5,-19.9),to:p(-4.7,-32.9),left:.5},{from:p(-308.0,152.3),to:p(-314.2,157.3),left:1.5}],
  actors:[
    {id:'ring-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(PARKWAY_RING_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'yeading-lane-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(YEADING_LANE_CAR)},
    {id:'oncoming-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(ONCOMING_CAR)},
    {id:'willow-tree-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(WILLOW_TREE_PEDESTRIAN)},
    {id:'ring-car-2',name:'black car',colour:'#1f2328',speed:8,path:pts(PARKWAY_RING_CAR_2)},
    {id:'centre-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts(CENTRE_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'parkway-roundabout',
      title:'Roundabout, ahead (second exit)',
      where:'Willow Tree Lane at The Parkway roundabout, the second exit, west along Willow Tree Lane',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(244.8,217.4),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(245.8,218.3),delay:0}],
      endAt:p(178.6,91.6),
      quiet:[{x:254,z:137,radius:14},{x:262,z:112,radius:10},{x:215,z:140,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(285.1,143.1)},frame:{yaw:0,pitch:22},state:'On Willow Tree Lane, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(261.9,138.9)},when:{actor:'ring-car',at:p(263.8,109.8)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(261.9,138.9)},when:{actor:'ring-car',at:p(242.5,145.0)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:NOT_TURNING},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signalled left too soon',
              message:'A left signal on the approach says you are taking the first exit, on to The Parkway: signal left only once you are past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Slow down for the roundabout: you may have to give way to traffic coming round from the right.'}}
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car in the white car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from The Parkway, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone off down The Parkway and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone off down The Parkway.'
        }
      ]
    },
    {
      id:'willow-tree-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Willow Tree Lane, between Homefield Close and Douglas Crescent',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(68.7,15.7),
      starts:[{actor:'cyclist',at:p(68.7,15.7),delay:0}],
      endAt:p(-4.7,-32.9),
      selfCancel:false,
      quiet:[{x:-5,z:-33,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(15.5,-19.9)},frame:{yaw:-15,pitch:28},state:'On Willow Tree Lane.'},
        stopped:{pause:{kind:'stop',at:p(-4.7,-32.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'willow-tree-move-off',
      turn:'right',
      title:'Moving off',
      where:'Willow Tree Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-4.7,-32.9),
      starts:[{actor:'cyclist',at:p(68.7,15.7),delay:0}],
      endAt:p(-34.6,-51.0),
      quiet:[{x:-5,z:-33,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(-4.7,-32.9)},when:{actor:'cyclist',at:p(11.4,-24.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-4.7,-32.9)},when:{actor:'cyclist',at:p(-30.1,-49.0)},frame:{yaw:-170,pitch:26},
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
      id:'yeading-fork-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Yeading Fork, right on to Yeading Lane',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-225.0,-21.1),
      starts:[{actor:'yeading-lane-car',at:p(-225.0,-21.1),delay:0}],
      endAt:p(-322.8,126.8),
      quiet:[{x:-227,z:-90,radius:16},{x:-322,z:160,radius:20},{x:-321,z:130,radius:14},{x:-330,z:190,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-291.9,132.0)},frame:{yaw:0,pitch:22},state:'On Yeading Fork, Yeading Lane ahead.'},
        line:{pause:{kind:'stop',at:p(-316.9,160.2)},when:{actor:'yeading-lane-car',at:p(-320.8,132.9)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-316.9,160.2)},when:{actor:'yeading-lane-car',at:p(-329.3,190.1)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Yeading Lane know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Yeading Lane from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Yeading Lane from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Yeading Lane from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Yeading Lane was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'yeading-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Yeading Lane at the Willow Tree Lane lights, right into Willow Tree Lane',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-321.2,76.8),
      // (Set going as the car comes up to the lights. Asked about 50 m short of where the two would meet, it is still 10 m short of there as the car
      // stops in the junction to wait.)
      starts:[{actor:'oncoming-car',at:p(-330.4,-29.8),delay:0}],
      lights:p(-337.6,-93.1),lightsAll:true,
      endAt:p(-303.3,-110.2),
      // The junction, Yeading Lane to the north, where the oncoming car comes from, and Willow Tree Lane.
      quiet:[{x:-335,z:-112,radius:22},{x:-331,z:-150,radius:20},{x:-303,z:-110,radius:14},{x:-327,z:-171,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-332.9,-47.4)},frame:{yaw:0,pitch:20},state:'Approaching the Willow Tree Lane lights on green.'},
        centre:{pause:{kind:'stop',at:p(-337.3,-105.1)},when:{actor:'oncoming-car',at:p(-330.9,-150.0)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(-337.3,-105.1)},when:{actor:'oncoming-car',at:p(-334.4,-96.1)},frame:{yaw:40,pitch:32},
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
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming red car',
              message:'Green does not give you priority over oncoming traffic going ahead. The red car coming down Yeading Lane the other way was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait in the junction: the red car coming down Yeading Lane the other way was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Willow Tree Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Willow Tree Lane is clear to turn into, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'willow-tree-pedestrian',
      title:'Pedestrian stepping out',
      where:'Willow Tree Lane, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-226.9,-94.6),
      starts:[{actor:'willow-tree-pedestrian',at:p(-226.9,-94.6),delay:0}],
      endAt:p(-130.8,-82.2),
      quiet:[{x:-160,z:-84,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-202.2,-90.8)},when:{actor:'willow-tree-pedestrian',at:p(-159.5,-86.6)},frame:{yaw:0,pitch:28},
          state:'On Willow Tree Lane.'},
        held:{pause:{kind:'stop',at:p(-180.4,-87.7)},when:{actor:'willow-tree-pedestrian',at:p(-160.7,-77.9)},frame:{yaw:0,pitch:26},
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
      id:'parkway-roundabout-back',
      title:'Roundabout, ahead (second exit)',
      where:'Willow Tree Lane at The Parkway roundabout from the west, the second exit, on along Willow Tree Lane',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(60.3,6.1),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car-2',at:p(60.3,6.1),delay:0}],
      endAt:p(278.7,126.2),
      quiet:[{x:138,z:56,radius:22},{x:200,z:84,radius:14},{x:193,z:108,radius:10},{x:240,z:76,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(174.4,77.9)},frame:{yaw:0,pitch:22},state:'On Willow Tree Lane, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(196.0,81.9)},when:{actor:'ring-car-2',at:p(193.2,110.8)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(196.0,81.9)},when:{actor:'ring-car-2',at:p(216.2,74.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:NOT_TURNING},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signalled left too soon',
              message:'A left signal on the approach says you are taking the first exit, on to The Parkway: signal left only once you are past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Slow down for the roundabout: you may have to give way to traffic coming round from the right.'}}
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'Edging out put the car in the black car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from The Parkway, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off up The Parkway and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off up The Parkway.'
        }
      ]
    },
    {
      id:'cygnet-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Cygnet Way at the mini-roundabout, left into the test centre',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(289.9,176.0),
      // (Set going as the car comes up to the mini-roundabout, so they are crossing as it turns in, whatever traffic held it up.)
      starts:[{actor:'centre-pedestrian',at:p(265.1,196.9),delay:0}],
      endAt:p(236.1,270.4),
      // Cygnet Way's mouth, the mini-roundabout and the test centre's way in.
      quiet:[{x:290,z:171,radius:18},{x:219,z:239,radius:18},{x:224,z:252,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(265.1,196.9)},frame:{yaw:0,pitch:22},state:'On Cygnet Way, the mini-roundabout ahead.'},
        turn:{pause:{kind:'stop',at:p(228.7,232.0)},when:{actor:'centre-pedestrian',at:p(220.9,249.0)},frame:{yaw:20,pitch:32},
          state:'At the mini-roundabout, turning left into the test centre.'},
        clear:{pause:{kind:'stop',at:p(228.7,232.0)},when:{actor:'centre-pedestrian',at:p(225.8,247.1)},frame:{yaw:20,pitch:32},
          state:'Waiting at the mini-roundabout.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the mini-roundabout knows you are turning left.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: you need a speed you can stop from for anyone crossing the road you turn into.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'turn'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'turn',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into the test centre\'s way in, the way you are turning, first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove at someone crossing',
              message:'Someone was crossing the test centre\'s way in, where you were turning. Give way to people crossing the road you turn into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['look-right','look-left','give-way'],['mirror-interior','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: someone was crossing the test centre\'s way in, where you were turning.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Before you go, look again into the way in: is anyone else stepping out?'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across the way in: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and into the way in again, then go: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
