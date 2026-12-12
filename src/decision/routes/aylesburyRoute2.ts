import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BRUNEL_CAR,CHURCHILL_CAR,GRIFFIN_CAR,OXFORD_CAR,VAN} from './aylesburyRoute2Paths';

/**
 * Aylesbury, Coldharbour Way and Oxford Road: eight challenges from the test centre at Bell Business Park, Smeaton Close:
 * left out of Smeaton Close's arm on to Brunel Road, the third exit at the Griffin Lane roundabout, pulling up and moving
 * off on Coldharbour Way, left into Fowler Road at the Oxford Road lights with someone crossing, right on to Oxford Road at
 * the same lights from Fowler Road across oncoming traffic, the second exit at the Oxford Road roundabout back on to
 * Coldharbour Way, and right from Brunel Road into Smeaton Close's arm. Chosen from the map and the published evidence
 * (content/packs/aylesbury/ROUTES.md). Scene aylesbury-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the fence and the trees on the corner hide Brunel Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-637.0,-694.0)},when:{actor:'brunel-car',at:p(-659.1,-701.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line at the end of Smeaton Close, Brunel Road ahead.'}},
  // (At the line: the planting on the island hides the traffic coming round from Coldharbour Way south until there.)
  'griffin-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-170.4,-396.7)},when:{actor:'griffin-car',at:p(-160.9,-377.2)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Griffin Lane roundabout, in the right-hand lane.'}},
  'fowler-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(418.8,375.2)},lights:'red',when:{actor:'oxford-pedestrian',at:p(447.2,351.1)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Oxford Road, the lights ahead at red, in the left-hand lane.'}},
  // (Where the car waits: in the middle of the crossroads, with the oncoming car in view.)
  'fowler-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(474.3,332.4)},when:{actor:'churchill-car',at:p(498.4,363.2)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting in the middle of the crossroads to turn right on to Oxford Road.'}},
  // (At the line: the planting on the island hides the traffic coming round from Coldharbour Way until there.)
  'oxford-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(38.0,778.3)},when:{actor:'oxford-car',at:p(22,771.2)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Oxford Road roundabout, in the right-hand lane.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'smeaton-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-631.1,-677.0)},when:{actor:'brunel-oncoming',at:p(-659.1,-701.1)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Brunel Road to turn right into Smeaton Close.'}}
};

export const AYLESBURY_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'aylesbury-2',
  title:'Aylesbury: Coldharbour Way and Oxford Road',
  scene:'aylesbury-route-2',
  briefing:'Aylesbury, Coldharbour Way and Oxford Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-657.9,z:-787.9,headingDeg:40},
  // The business park's service way, Smeaton Close to its arm, the arm to Brunel Road, Brunel Road south-east to the
  // Coldharbour Way roundabout, Coldharbour Way east and south through the Trenchard Street, Griffin Lane, Keen Close,
  // Great Meadow Way and Prestwold Way roundabouts to the Oxford Road roundabout, Oxford Road (the A418) north-east to
  // the Fowler Road lights, Fowler Road west, Rowland Way round and back to Fowler Road, across the lights and right on
  // to Oxford Road, back to the Oxford Road roundabout, Coldharbour Way north to Brunel Road, Brunel Road north-west,
  // the arm into Smeaton Close, and the service way.
  through:pts([[-607.0,-748.6],[-618.8,-729.5],[-626.2,-670.7],[-468.7,-512.2],[-259.6,-419.8],[-144.7,-289.8],[-219.6,-19.8],[-119.7,570.2],[120.0,700.2],[359.8,288.2],[229.9,210.2],[-119.7,570.2],[-219.6,-19.8],[-259.6,-419.8],[-468.7,-512.2],[-581.9,-643.9],[-618.8,-729.5],[-666.8,-774.2]]),
  actors:[
    {id:'brunel-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(BRUNEL_CAR)},
    // (Shown waiting at Coldharbour Way south's give way line, then pulling out round the roundabout.)
    {id:'griffin-car',name:'yellow car',colour:'#eab308',speed:8,waits:true,path:pts(GRIFFIN_CAR)},
    // Along Coldharbour Way from behind the car at the kerb, out round it, and on south.
    {id:'van',name:'white van',colour:'#f3f4f6',speed:9,path:pts(VAN)},
    // On the crossing over Oxford Road at the Fowler Road lights, from the pavement on the car's left to the island.
    {id:'oxford-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[445.3,348.7],[446.5,350.3],[447.2,351.1],[448.4,352.6],[449.7,354.2],[450.6,355.3],[451.5,356.5]])},
    {id:'churchill-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(CHURCHILL_CAR)},
    {id:'oxford-car',name:'black car',colour:'#1f2328',speed:9,path:pts(OXFORD_CAR)},
    {id:'brunel-oncoming',name:'red car',colour:'#dc2626',speed:9,path:pts(BRUNEL_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The end of Smeaton Close\'s arm, left on to Brunel Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-606.9,-745.9),
      // (Set going as the car comes down the arm, so it comes down Brunel Road as the car reaches the end.)
      starts:[{actor:'brunel-car',at:p(-606.9,-745.9),delay:0}],
      endAt:p(-617.8,-671.0),
      // The end of the arm, Brunel Road to the right, where the white car comes from, and to the left, where it and the
      // car go.
      quiet:[{x:-640,z:-690,radius:14},{x:-668,z:-708,radius:24},{x:-615,z:-668,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-627.6,-711.6)},frame:{yaw:0,pitch:22},state:'Driving down Smeaton Close\'s arm to Brunel Road.'},
        line:{pause:{kind:'stop',at:p(-637.0,-694.0)},when:{actor:'brunel-car',at:p(-659.1,-701.1)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-637.0,-694.0)},when:{actor:'brunel-car',at:p(-621.3,-673.7)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Brunel Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming down Brunel Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Brunel Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down Brunel Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: down Brunel Road, for traffic coming up from the roundabout, and anyone crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Brunel Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'griffin-roundabout',
      turn:'right',
      title:'Roundabout, right turn (third exit)',
      where:'Coldharbour Way at the Griffin Lane roundabout, third exit, Coldharbour Way south',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-229.5,-401.8),
      // (Set going at the direction, waiting at its give way line and paced to pull out as the car reaches its own: set
      // going on the move from further back, it was past its point when the car, held up by traffic, reached the line.)
      starts:[{actor:'griffin-car',at:p(-229.5,-401.8),delay:0}],
      endAt:p(-143.2,-358.6),
      // The entry, the roundabout, Coldharbour Way south, where the yellow car comes from (and its way in), and Griffin
      // Lane, where it goes.
      // (Kept to until the pull-up's direction: with traffic, a car standing by the Keen Close roundabout touched the
      // car going by.)
      quietUntil:p(-176.2,-97.1),
      // And Coldharbour Way on south through the Keen Close roundabout.
      quiet:[{x:-150,z:-388,radius:27},{x:-138,z:-330,radius:26},{x:-136,z:-298,radius:20},{x:-110,z:-396,radius:16},{x:-139,z:-196,radius:26},{x:-150,z:-155,radius:22},{x:-165,z:-120,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-193.5,-393.1)},frame:{yaw:0,pitch:22},state:'On Coldharbour Way, the roundabout ahead, in the right-hand lane.'},
        line:{pause:{kind:'stop',at:p(-170.4,-396.7)},when:{actor:'griffin-car',at:p(-160.9,-377.2)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-170.4,-396.7)},when:{actor:'griffin-car',at:p(-112.3,-395.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Coldharbour Way south, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, the road into the estate: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: your exit, Coldharbour Way south, is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming round the roundabout from Coldharbour Way south, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the yellow car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the yellow car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car coming round from Coldharbour Way south, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone off into Griffin Lane and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone off into Griffin Lane. Keep the right signal on until you pass Griffin Lane, the exit before yours.'
        }
      ]
    },
    {
      id:'coldharbour-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Coldharbour Way, between Queensgate and the Great Meadow Way roundabout',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-176.2,-97.1),
      // (The van is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-246.6,29.6),
      selfCancel:false,
      // The pull-up, and the stretch of Coldharbour Way behind it.
      quiet:[{x:-246.6,z:29.6,radius:34},{x:-213.9,z:-26.6,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-213.9,-26.6)},frame:{yaw:-15,pitch:28},state:'On Coldharbour Way.'},
        stopped:{pause:{kind:'stop',at:p(-246.6,29.6)},frame:{yaw:20,pitch:30},state:'Stopped at the side of the road.'}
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
      id:'coldharbour-move-off',
      turn:'right',
      title:'Moving off',
      where:'Coldharbour Way, from the side of the road',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-246.6,29.6),
      // (Set going as the car stops, 110 m behind it.)
      starts:[{actor:'van',at:p(-246.6,29.6),delay:0}],
      endAt:p(-262.7,54.9),
      quiet:[{x:-246.6,z:29.6,radius:40},{x:-213.9,z:-26.6,radius:40}],
      place:{
        check:{pause:{kind:'stop',at:p(-246.6,29.6)},when:{actor:'van',at:p(-237.9,9.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the side of the road, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-246.6,29.6)},when:{actor:'van',at:p(-266.6,58.3)},frame:{yaw:-170,pitch:26},
          state:'Still at the side of the road.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-van',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the van',
              message:'The white van was just behind you, pulling out to pass. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the side of the road: a left signal misleads the van behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the white van was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The van had gone by, on down Coldharbour Way, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the van had gone by.'
        }
      ]
    },
    {
      id:'fowler-lights',
      turn:'left',
      title:'Traffic lights, left turn, pedestrian crossing',
      where:'Oxford Road at the Fowler Road and Churchill Avenue lights, left into Fowler Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(358.6,419.5),
      // (Set going as the car comes close, so they step out as it arrives, whatever held it up on the way.)
      starts:[{actor:'oxford-pedestrian',at:p(418.8,375.2),delay:0}],
      // (The whole set held green but for the crossing's red: the crossing is mapped as part of the junction's set.)
      lights:p(444.4,356.3),lightsAll:true,
      endAt:p(449.5,325.1),
      // (Kept to until the car is back on Fowler Road: with traffic, cars met it face to face on Rowland Way, a narrow
      // residential loop, and touched it.)
      quietUntil:p(397.1,308.4),
      // The crossing, the approach to it, and Fowler Road past the lights; and Rowland Way all the way round.
      quiet:[{x:448,z:353,radius:18},{x:425,z:370,radius:18},{x:452,z:328,radius:18},{x:279.0,z:255.5,radius:45},{x:217.9,z:204.1,radius:45},{x:158.2,z:178.3,radius:45},{x:104.1,z:237.1,radius:45},{x:53.7,z:299.1,radius:45},{x:9.7,z:364.8,radius:45},{x:18.1,z:443.1,radius:45},{x:63.5,z:506.7,radius:45},{x:141.2,z:514.8,radius:45},{x:197.0,z:459.8,radius:45},{x:256.8,z:407.5,radius:45},{x:328.9,z:374.1,radius:45},{x:374.9,z:310.1,radius:45}],
      place:{
        approach:{pause:{kind:'moving',at:p(418.8,375.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights at 30 mph, in the left-hand lane.'},
        line:{pause:{kind:'stop',at:p(439.3,358.4)},lights:'red',when:{actor:'oxford-pedestrian',at:p(447.2,351.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(439.3,358.4)},lights:'red',when:{actor:'oxford-pedestrian',at:p(451.5,356.5)},frame:{yaw:-10,pitch:30},
          state:'Still at the lights.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind and the people waiting to cross know where you are going.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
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
              message:'The lights were red and the pedestrian was crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look into Fowler Road',
              message:'Green means go only if the way is clear. Look left, into Fowler Road and its crossing, for anyone still crossing before you turn.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror before you turn: a cyclist can come up on your left at the lights.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossings were clear: this was the time to go.'}}
          ],
          accepted:[['mirror-left','look-left','go'],['look-left','mirror-left','go'],['look-right','mirror-left','look-left','go']],
          next:{go:'done'},
          explain:'Left mirror and a look into Fowler Road, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'fowler-right',
      turn:'right',
      title:'Traffic lights, right turn across oncoming traffic',
      where:'Fowler Road at the Oxford Road lights, right on to Oxford Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(397.1,308.4),
      // (Set going as the car comes along Fowler Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'churchill-car',at:p(397.1,308.4),delay:0}],
      lights:p(459.7,322.1),
      endAt:p(460.5,356.2),
      // (Kept to until the car is near the Oxford Road roundabout: with traffic, a car backing up for the car on Oxford
      // Road held it up for 36 s before the Thame Road South roundabout.)
      quietUntil:p(72.3,738.2),
      // The crossroads, Churchill Avenue, where the silver car comes from, and Fowler Road, where it goes; and Oxford
      // Road back to the Coldharbour Way roundabout.
      quiet:[{x:470,z:338,radius:22},{x:512,z:370,radius:26},{x:440,z:318,radius:16},{x:435.6,z:372.8,radius:35},{x:360.7,z:422.4,radius:35},{x:285.8,z:472.4,radius:35},{x:212.9,z:524.8,radius:35},{x:179.6,z:604.5,radius:35},{x:223.3,z:669.0,radius:35},{x:138.6,z:693.5,radius:35},{x:64.3,z:744.1,radius:35},{x:206,z:654,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(426.6,313.6)},frame:{yaw:0,pitch:20},state:'On Fowler Road, the lights ahead at green.'},
        centre:{pause:{kind:'stop',at:p(474.3,332.4)},when:{actor:'churchill-car',at:p(498.4,363.2)},frame:{yaw:0,pitch:32},
          state:'Waiting in the middle of the crossroads to turn right.'},
        clear:{pause:{kind:'stop',at:p(474.3,332.4)},when:{actor:'churchill-car',at:p(437,317)},frame:{yaw:-40,pitch:32},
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
              message:'The silver car coming across from Churchill Avenue towards you had the same green light, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming across from Churchill Avenue has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Oxford Road',
              message:'Before you turn, look right along Oxford Road, the way you are turning into: someone may be crossing it at the lights.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by into Fowler Road and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right along Oxford Road, then go: the silver car had gone by.'
        }
      ]
    },
    {
      id:'oxford-roundabout',
      turn:'right',
      title:'Roundabout, right turn (second exit)',
      where:'Oxford Road at the Coldharbour Way roundabout, second exit, Coldharbour Way',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(72.3,738.2),
      // (Set going as the car comes down Oxford Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'oxford-car',at:p(72.3,738.2),delay:0}],
      endAt:p(-12.5,783.1),
      // The entry, the roundabout's north and east sides, where the black car comes round from Coldharbour Way, that way
      // in, and Oxford Road south-west, where it goes.
      // (Kept to until the last direction: with traffic, a bus and the car each waited for the other for 46 s on
      // Coldharbour Way west of the Griffin Lane roundabout.)
      quietUntil:p(-583.7,-643.5),
      // And Coldharbour Way from the Griffin Lane roundabout west to the Trenchard Street roundabout.
      quiet:[{x:11,z:792,radius:32},{x:-20,z:735,radius:26},{x:-35,z:842,radius:18},{x:-150,z:-388,radius:28},{x:-200,z:-395,radius:24},{x:-260,z:-412,radius:24},{x:-320,z:-428,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(51.2,759.1)},frame:{yaw:0,pitch:22},state:'On Oxford Road, the roundabout ahead, in the right-hand lane.'},
        line:{pause:{kind:'stop',at:p(38.0,778.3)},when:{actor:'oxford-car',at:p(22,771.2)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(38.0,778.3)},when:{actor:'oxford-car',at:p(-34.6,842.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the second exit',
              message:'Signal right on the way in: your exit, Coldharbour Way, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Oxford Road towards Stone: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: your exit, Coldharbour Way, is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Coldharbour Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Coldharbour Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on Oxford Road towards Stone and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on Oxford Road towards Stone. Keep the right signal on until you pass Oxford Road, the exit before yours.'
        }
      ]
    },
    {
      id:'smeaton-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Brunel Road, right into Smeaton Close\'s arm',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-583.7,-643.5),
      // (Set going as the car comes up Brunel Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'brunel-oncoming',at:p(-583.7,-643.5),delay:0}],
      endAt:p(-633.5,-706.5),
      // The mouth of the arm, Brunel Road ahead, where the red car comes from, and behind the car, where it goes.
      // (Kept to until the end: with traffic, a car went into the dead end of Smeaton Close and stood in the car's way.)
      quietUntil:p(-673.2,-769.6),
      // The mouth of the arm, Brunel Road ahead, where the red car comes from, and behind the car, where it goes; and the
      // arm and Smeaton Close to its end.
      quiet:[{x:-640,z:-690,radius:16},{x:-668,z:-708,radius:24},{x:-612,z:-662,radius:22},{x:-621.3,z:-728.3,radius:20},{x:-605.5,z:-753.8,radius:20},{x:-604.7,z:-777.7,radius:20},{x:-627.8,z:-796.8,radius:20},{x:-651.5,z:-790.2,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-612.5,-663.4)},frame:{yaw:0,pitch:20},state:'On Brunel Road, Smeaton Close ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-631.1,-677.0)},when:{actor:'brunel-oncoming',at:p(-659.1,-701.1)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Smeaton Close.'},
        clear:{pause:{kind:'stop',at:p(-631.1,-677.0)},when:{actor:'brunel-oncoming',at:p(-608.9,-664.4)},frame:{yaw:-40,pitch:32},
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
              message:'The red car coming down Brunel Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming down Brunel Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Smeaton Close',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Smeaton Close, then go: the red car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
