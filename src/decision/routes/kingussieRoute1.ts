import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,DUNBARRY_RIGHT_CAR,EAST_TERRACE_PEDESTRIAN,GYNACK_RIGHT_CAR,RUTHVEN_LEFT_CAR,TAITS_RIGHT_CAR} from './kingussieRoute1Paths';

/**
 * Kingussie, Middle Terrace and East Terrace: eight challenges on a loop from the test centre by Market Lane: left on to Ruthven Road, right into Tait's Brae across oncoming traffic, right on to Gynack Road, left at the High Street lights, a pedestrian stepping out on East Terrace, right on to High Street, and pulling up and moving off on Spey Street. Chosen from the map and the published evidence (content/packs/kingussie/ROUTES.md). Scene kingussie-route-1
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
  'ruthven-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-34.8,232.2)},when:{actor:'ruthven-left-car',at:p(-16.8,255.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Market Lane, at the edge of Ruthven Road.'}},
  'taits-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-298.4,69.0)},when:{actor:'taits-right-car',at:p(-335.5,79.3)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Tait\'s Brae.'}},
  'gynack-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-255.6,-349.4)},when:{actor:'gynack-right-car',at:p(-219.5,-340.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Middle Terrace, at the edge of Gynack Road.'}},
  'high-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-33.6,-68.0)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on High Street. They are red.'}},
  'dunbarry-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(333.8,-228.0)},when:{actor:'dunbarry-right-car',at:p(306.6,-209.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Dunbarry Road, at the edge of High Street.'}}
};

export const KINGUSSIE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'kingussie-1',
  title:'Kingussie: Middle Terrace and East Terrace',
  scene:'kingussie-route-1',
  briefing:'Kingussie: Middle Terrace and East Terrace: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-232.1,z:271.8,headingDeg:86},
  through:pts([[-121.2,254.6],[-105.8,62.8],[-222.9,25.2],[-290.5,-29.4],[-368.7,-200.3],[-309.9,-289.9],[-123.2,-200.2],[-49.6,-59],[-22.2,-143.6],[80.7,-218.7],[269.8,-315.4],[322.9,-249],[269.4,-191.6],[225.9,-90.4],[147.8,-0.1],[-50.3,180.1]]),
  shifts:[{from:p(157.5,-2.8),to:p(134.9,7.7),left:0.5}],
  actors:[
    {id:'ruthven-left-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(RUTHVEN_LEFT_CAR)},
    {id:'taits-right-car',name:'grey car',colour:'#9ca3af',speed:9,path:pts(TAITS_RIGHT_CAR)},
    {id:'gynack-right-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(GYNACK_RIGHT_CAR),signals:[{from:p(-211.9,-338),to:p(-251.7,-356.9),side:'off'}]},
    {id:'east-terrace-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(EAST_TERRACE_PEDESTRIAN)},
    {id:'dunbarry-right-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(DUNBARRY_RIGHT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)}
  ],
  challenges:[
    {
      id:'ruthven-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Market Lane, left on to Ruthven Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-138.3,259.1),
      starts:[{actor:'ruthven-left-car',at:p(-138.3,259.1),delay:0}],
      endAt:p(-50.1,184.6),
      quiet:[{x:-35,z:232,radius:18},{x:-17,z:255,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-52.2,236.7)},frame:{yaw:0,pitch:22},state:'On Market Lane, Ruthven Road ahead.'},
        line:{pause:{kind:'stop',at:p(-34.8,232.2)},when:{actor:'ruthven-left-car',at:p(-16.8,255.3)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-34.8,232.2)},when:{actor:'ruthven-left-car',at:p(-40.8,203.5)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Ruthven Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Ruthven Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Ruthven Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Ruthven Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Ruthven Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'taits-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Newtonmore Road, right into Tait\'s Brae',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-212.2,20.9),
      starts:[{actor:'taits-right-car',at:p(-212.2,20.9),delay:0}],
      endAt:p(-306.1,42.9),
      quiet:[{x:-298,z:69,radius:14},{x:-335,z:79,radius:22},{x:-212,z:21,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-276.9,58.2)},frame:{yaw:0,pitch:20},state:'On Newtonmore Road.'},
        centre:{pause:{kind:'stop',at:p(-298.4,69.0)},when:{actor:'taits-right-car',at:p(-335.5,79.3)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Tait\'s Brae.'},
        clear:{pause:{kind:'stop',at:p(-298.4,69.0)},when:{actor:'taits-right-car',at:p(-281.0,56.4)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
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
              message:'The grey car was coming along Newtonmore Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Newtonmore Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Tait\'s Brae',
              message:'Look into Tait\'s Brae before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Tait\'s Brae is clear, then turn: the grey car had gone by.'
        }
      ]
    },
    {
      id:'gynack-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Middle Terrace, right on to Gynack Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-325.4,-275.5),
      starts:[{actor:'gynack-right-car',at:p(-325.4,-275.5),delay:0}],
      endAt:p(-200.5,-335.8),
      quietUntil:p(-205.3,-337.3),
      quiet:[{x:-255,z:-348,radius:18},{x:-219,z:-340,radius:14},{x:-248,z:-353,radius:42},{x:-369,z:-207,radius:42}],
      place:{
        approach:{pause:{kind:'moving',at:p(-266.7,-335.2)},frame:{yaw:0,pitch:22},state:'On Middle Terrace, Gynack Road ahead.'},
        line:{pause:{kind:'stop',at:p(-255.6,-349.4)},when:{actor:'gynack-right-car',at:p(-219.5,-340.2)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-255.6,-349.4)},when:{actor:'gynack-right-car',at:p(-258.4,-373.0)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Gynack Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Gynack Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Gynack Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Gynack Road from the right was close.'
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
              message:'The blue car had gone by and Gynack Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'high-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'High Street, left at the lights on to Ardbroilach Road',
      instruction:'At the lights, turn left, please.',
      instructAt:p(-70.2,-51.8),
      starts:[],
      lights:p(-8.3,-78.9),
      endAt:p(-3.3,-109.7),
      quiet:[{x:9,z:-84,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-33.6,-68.0)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on High Street.'},
        line:{pause:{kind:'stop',at:p(-14.3,-76.4)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-14.3,-76.4)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time: you are turning left at the lights.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the junction for anyone late through before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'east-terrace-pedestrian',
      title:'Pedestrian stepping out',
      where:'East Terrace, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(90.4,-225.3),
      starts:[{actor:'east-terrace-pedestrian',at:p(90.4,-225.3),delay:0}],
      endAt:p(178.5,-270.3),
      quiet:[{x:146,z:-253,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(101.2,-230.5)},when:{actor:'east-terrace-pedestrian',at:p(144.8,-255.0)},frame:{yaw:0,pitch:28},
          state:'On East Terrace.'},
        held:{pause:{kind:'stop',at:p(131.5,-246.0)},when:{actor:'east-terrace-pedestrian',at:p(148.1,-248.8)},frame:{yaw:0,pitch:26},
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
      id:'dunbarry-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Dunbarry Road, right on to High Street',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(316.5,-298.1),
      starts:[{actor:'dunbarry-right-car',at:p(316.5,-298.1),delay:0}],
      endAt:p(290.6,-198.5),
      quiet:[{x:334,z:-228,radius:18},{x:307,z:-209,radius:14},{x:420,z:-248,radius:26},{x:321,z:-339,radius:34}],
      place:{
        approach:{pause:{kind:'moving',at:p(326.5,-244.4)},frame:{yaw:0,pitch:22},state:'On Dunbarry Road, High Street ahead.'},
        line:{pause:{kind:'stop',at:p(333.8,-228.0)},when:{actor:'dunbarry-right-car',at:p(306.6,-209.1)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(333.8,-228.0)},when:{actor:'dunbarry-right-car',at:p(357.2,-229.7)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on High Street know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along High Street from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along High Street from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along High Street from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and High Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'spey-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Spey Street, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(192.5,-17.8),
      starts:[{actor:'cyclist',at:p(192.5,-17.8),delay:0}],
      endAt:p(134.9,7.7),
      selfCancel:false,
      quiet:[{x:135,z:8,radius:36},{x:190,z:-17,radius:48}],
      place:{
        approach:{pause:{kind:'moving',at:p(157.5,-2.8)},frame:{yaw:-15,pitch:28},state:'On Spey Street.'},
        stopped:{pause:{kind:'stop',at:p(134.9,7.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'spey-move-off',
      turn:'right',
      title:'Moving off',
      where:'Spey Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(134.9,7.7),
      starts:[{actor:'cyclist',at:p(192.5,-17.8),delay:0}],
      endAt:p(102.3,20.4),
      quietUntil:p(65.2,35.5),
      quiet:[{x:135,z:8,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(134.9,7.7)},when:{actor:'cyclist',at:p(153.4,-2.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(134.9,7.7)},when:{actor:'cyclist',at:p(102.3,20.4)},frame:{yaw:-170,pitch:26},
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
    }
  ]
},BEFORE));
