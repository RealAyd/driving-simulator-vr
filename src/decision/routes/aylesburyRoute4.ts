import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BICESTER_CAR,BRUNEL_CAR,CYCLIST,MEADOW_CAR,MINI_CAR,ONCOMING_CAR} from './aylesburyRoute4Paths';

/**
 * Aylesbury, Bicester Road and Belgrave Road: eight challenges from the test centre at Bell Business Park: out by
 * Smeaton Close's arm and right on to Brunel Road, right at the Rabans Lane mini-roundabout, Rabans Lane north-east,
 * left at the Bicester Road mini-roundabout on to the A41, right at the Jackson Road lights, Jackson Road and Belgrave
 * Road east, right into Grafton Road, right on to Meadowcroft, the Bicester Road roundabout (third exit), Bicester Road
 * west, left at the mini-roundabout into Rabans Lane, Rabans Lane south-west (pulling up and moving off), left at the
 * Brunel Road mini-roundabout, and Brunel Road and Smeaton Close's arm back to the business park. Chosen from the map
 * and the published evidence (content/packs/aylesbury/ROUTES.md). Scene aylesbury-route-4 (OpenStreetMap). A practice
 * route, not a confirmed test route.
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the hedge on the corner hides Brunel Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-99.3,438.8)},when:{actor:'brunel-car',at:p(-128.3,422.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Smeaton Close\'s arm.'}},
  // (At the line: the corner hides the road to the right until there.)
  'bicester-mini-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(148.4,-66.3)},when:{actor:'bicester-car',at:p(158.1,-70.1)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'jackson-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-153.9,-259.1)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Jackson Road lights on Bicester Road. They are red.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'grafton-road-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(367.0,-312.0)},when:{actor:'oncoming-car',at:p(405.5,-312.8)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'Waiting on Belgrave Road to turn right into Grafton Road.'}},
  // (At the line: the hedge on the corner hides Meadowcroft to the right until there.)
  'meadowcroft-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(402.5,-58.7)},when:{actor:'meadow-car',at:p(393.3,-28.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Grafton Road.'}},
  // (At the line: the corner hides the road to the right until there.)
  'brunel-mini-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-288.3,287.7)},when:{actor:'mini-car',at:p(-311.6,300.2)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}}
};

export const AYLESBURY_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'aylesbury-4',
  title:'Aylesbury: Bicester Road and Belgrave Road',
  scene:'aylesbury-route-4',
  briefing:'Aylesbury, Bicester Road and Belgrave Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-118.47,z:342.23,headingDeg:46.55},
  // The business park's service way, Smeaton Close's arm, Brunel Road, Rabans Lane, Bicester Road, Jackson Road,
  // Belgrave Road, Grafton Road, Meadowcroft, the Bicester Road roundabout, Bicester Road, Rabans Lane, Brunel Road and
  // the arm back.
  through:pts([[-99,326],[-80,401],[-104,442],[-221,362],[-295,294],[-98,132],[150,-75],[1,-135],[-139,-242],[-187,-302],[-108,-386],[-23,-345],[236,-294],[370,-300],[367,-260],[294,-114],[405,-53],[243,-32],[150,-75],[-98,132],[-295,294],[-221,362],[-104,442],[-80,401],[-99,326],[-125,350]]),
  // Pulled in to the kerb on Rabans Lane (room for the cyclist to pass).
  shifts:[{from:p(26.2,39.5),to:p(6.5,54.8),left:.5}],
  actors:[
    {id:'brunel-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(BRUNEL_CAR)},
    {id:'bicester-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(BICESTER_CAR)},
    {id:'oncoming-car',name:'blue car',colour:'#1d4ed8',speed:9,path:pts(ONCOMING_CAR)},
    {id:'meadow-car',name:'silver car',colour:'#cbd5e1',speed:9,path:pts(MEADOW_CAR)},
    // Behind the car along Rabans Lane, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'mini-car',name:'yellow car',colour:'#eab308',speed:7,path:pts(MINI_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre, emerging right',
      where:'The end of Smeaton Close\'s arm, right on to Brunel Road',
      // (Given at the start: the way out meets the end of Smeaton Close 25 m on, and its arm is the next road on the right.)
      instruction:'When you\'re ready, drive out of the test centre and turn right, take the next road on the right, and at the end of the road, turn right, please.',
      instructAt:p(-117.0,340.9),
      starts:[{actor:'brunel-car',at:p(-117.0,340.9),delay:0}],
      endAt:p(-125.9,428.2),
      // The arm's mouth, and Brunel Road both ways.
      quiet:[{x:-104,z:442,radius:14},{x:-128.3,z:422.9,radius:18},{x:-125.9,z:428.2,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-89.4,420.9)},frame:{yaw:0,pitch:22},state:'Driving along Smeaton Close\'s arm to Brunel Road.'},
        line:{pause:{kind:'stop',at:p(-99.3,438.8)},when:{actor:'brunel-car',at:p(-128.3,422.9)},frame:{yaw:-70,pitch:30},state:'At the end of Smeaton Close\'s arm.'},
        clear:{pause:{kind:'stop',at:p(-99.3,438.8)},when:{actor:'brunel-car',at:p(-79.7,458.1)},frame:{yaw:-10,pitch:30},state:'Still at the end of the arm.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of the road, so the traffic on Brunel Road knows where you are going.'}},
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car was coming down Brunel Road from the right, close, close. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car\'s nose into the white car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car was coming down Brunel Road from the right was close, close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Brunel Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the white car had gone by and Brunel Road was clear both ways.'
        }
      ]
    },
    {
      id:'bicester-mini-left',
      turn:'left',
      title:'Mini-roundabout, turn left',
      where:'Rabans Lane at the Bicester Road mini-roundabout, left on to the A41',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(110.9,-26.8),
      // (Set going as the direction is given: paced to come to the mini-roundabout as the car stops at the line.)
      starts:[{actor:'bicester-car',at:p(110.9,-26.8),delay:0}],
      endAt:p(122.7,-87.6),
      // The mini-roundabout, Bicester Road east, where the red car comes from, and Bicester Road, where the car goes.
      quiet:[{x:150,z:-75,radius:14},{x:168.9,z:-68.5,radius:14},{x:124.5,z:-86.8,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(135.2,-46.4)},frame:{yaw:0,pitch:22},state:'On Rabans Lane at 30 mph, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(148.4,-66.3)},when:{actor:'bicester-car',at:p(158.1,-70.1)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(148.4,-66.3)},when:{actor:'bicester-car',at:p(129.7,-84.4)},frame:{yaw:20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the mini-roundabout: you are turning left, on to Bicester Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: you may have to give way to traffic from the right.'}}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming from Bicester Road east, on your right, was there first. Give way to traffic from the right at a mini-roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming from Bicester Road east, on your right, was there first.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on along Bicester Road and nothing else was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on along Bicester Road.'
        }
      ]
    },
    {
      id:'jackson-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Bicester Road, right at the Jackson Road lights',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-131.5,-234.7),
      starts:[],
      lights:p(-187.4,-302.5),lightsAll:true,
      endAt:p(-155.4,-331.9),
      // The junction: Bicester Road ahead, Dickens Way and Jackson Road.
      quiet:[{x:-187,z:-302,radius:22},{x:-155.4,z:-331.9,radius:16},{x:-215,z:-330,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-153.9,-259.1)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Jackson Road lights on Bicester Road.'},
        line:{pause:{kind:'stop',at:p(-169.7,-277.9)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-169.7,-277.9)},lights:'red',frame:{yaw:20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the lights, so everyone knows you are turning into Jackson Road.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red: slow down and stop at the line.'}}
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
              message:'The lights were red. Wait at the stop line until they turn green. The examiner had to stop the car.'}}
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
              message:'Look into Jackson Road before you turn on the green: someone may still be crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and Jackson Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways into Jackson Road, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'grafton-road-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Belgrave Road, right into Grafton Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(294.2,-301.4),
      // (Set going as the direction is given: paced to come along as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(294.2,-301.4),delay:0}],
      endAt:p(377.3,-285.3),
      // The junction, Belgrave Road ahead, where the blue car comes from, and Grafton Road.
      quiet:[{x:375,z:-310,radius:14},{x:405.5,z:-312.8,radius:18},{x:377.4,z:-290.3,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(336.7,-306.0)},frame:{yaw:0,pitch:20},state:'On Belgrave Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(367.0,-312.0)},when:{actor:'oncoming-car',at:p(405.5,-312.8)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Grafton Road.'},
        clear:{pause:{kind:'stop',at:p(367.0,-312.0)},when:{actor:'oncoming-car',at:p(345.9,-306.0)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind and coming towards you knows you are turning into Grafton Road.'}},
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
              message:'The blue car coming along Belgrave Road towards you was close: turning across it forced it to brake hard. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only says you are there; others may take it as an invitation. Do not use it to give way or to ask for the way.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming along Belgrave Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Grafton Road',
              message:'Look into Grafton Road before you turn: someone may be crossing its mouth or coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Grafton Road is clear, then turn: the blue car had gone by.'
        }
      ]
    },
    {
      id:'meadowcroft-right',
      turn:'right',
      title:'Emerging right',
      where:'Grafton Road, right on to Meadowcroft',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(331.2,-95.5),
      starts:[{actor:'meadow-car',at:p(331.2,-95.5),delay:0}],
      endAt:p(394.5,-29.9),
      // The junction, Meadowcroft both ways, and Grafton Road's corner before it.
      quiet:[{x:405,z:-55,radius:14},{x:393.3,z:-28.7,radius:16},{x:394.5,z:-29.9,radius:14},{x:294,z:-114,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(383.4,-68.7)},frame:{yaw:0,pitch:22},state:'On Grafton Road, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(402.5,-58.7)},when:{actor:'meadow-car',at:p(393.3,-28.7)},frame:{yaw:-70,pitch:30},state:'At the end of Grafton Road.'},
        clear:{pause:{kind:'stop',at:p(402.5,-58.7)},when:{actor:'meadow-car',at:p(422.2,-80.9)},frame:{yaw:-10,pitch:30},state:'Still at the end of Grafton Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of the road, so the traffic on Meadowcroft knows where you are going.'}},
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car was coming up Meadowcroft from the right, close, close. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'Edging out put the car\'s nose into the silver car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car was coming up Meadowcroft from the right was close, close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and Meadowcroft was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the silver car had gone by and Meadowcroft was clear both ways.'
        }
      ]
    },
    {
      id:'rabans-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Rabans Lane, between Intalbury Avenue and Faraday Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(53.9,17.9),
      starts:[{actor:'cyclist',at:p(53.9,17.9),delay:0}],
      selfCancel:false,
      endAt:p(6.5,54.8),
      // The pull-up, and Rabans Lane behind it.
      quiet:[{x:6.5,z:54.8,radius:34},{x:65.7,z:8.7,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(26.2,39.5)},frame:{yaw:-15,pitch:28},state:'On Rabans Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(6.5,54.8)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop: on the straight, clear of the side roads.'}},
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
      id:'rabans-move-off',
      turn:'right',
      title:'Moving off',
      where:'Rabans Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(6.5,54.8),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(53.9,17.9),delay:0}],
      endAt:p(-15.8,71.8),
      quiet:[{x:6.5,z:54.8,radius:40},{x:65.7,z:8.7,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(6.5,54.8)},when:{actor:'cyclist',at:p(21.7,41.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(6.5,54.8)},when:{actor:'cyclist',at:p(-20.5,75.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist was coming up Rabans Lane beside you, in your blind spot. The examiner had to stop the car.'}},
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
              message:'The cyclist had gone by and Rabans Lane was clear behind: this was the time to go.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'brunel-mini-left',
      turn:'left',
      title:'Mini-roundabout, turn left',
      where:'Rabans Lane at the Brunel Road mini-roundabout, left on to Brunel Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-244.3,248.6),
      // (Set going as the direction is given: paced to come to the mini-roundabout as the car stops at the line.)
      starts:[{actor:'mini-car',at:p(-244.3,248.6),delay:0}],
      endAt:p(-272.1,316.0),
      // The mini-roundabout, Rabans Lane west, where the yellow car comes from, and Brunel Road, where the car goes.
      quiet:[{x:-295,z:294,radius:14},{x:-321.3,z:305.3,radius:14},{x:-273.4,z:314.5,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-272.1,271.5)},frame:{yaw:0,pitch:22},state:'On Rabans Lane at 30 mph, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-288.3,287.7)},when:{actor:'mini-car',at:p(-311.6,300.2)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-288.3,287.7)},when:{actor:'mini-car',at:p(-287.9,298.6)},frame:{yaw:20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the mini-roundabout: you are turning left, on to Brunel Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: you may have to give way to traffic from the right.'}}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming from Rabans Lane west, on your right, was there first. Give way to traffic from the right at a mini-roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the yellow car\'s way',
              message:'Edging out put the car in the yellow car\'s way. Wait at the line until it has gone.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car coming from Rabans Lane west, on your right, was there first.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone off down Brunel Road and nothing else was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone off down Brunel Road.'
        }
      ]
    }
  ]
},BEFORE));
