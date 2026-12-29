// Who of the everyday traffic is in the way as the answer is "go": a learner who waits for them is right, and was marked wrong. The app holds the question
// back for one coming near (src/decision/comingNear.ts), but not for ever, and not for one at the car's nose that hardly moves.

/** On the first metres of the car's way (from its front, this far on), its body this near the middle of that way (metres). */
const FROM=3,FIRST=10,WIDE=1.9;
/** Or there, or this far on, within so long at its speed (seconds); slower than STANDS (m/s) it waits for the learner. */
const REACH=16,SOON=5,STANDS=.3;
/** Held for the learner ("learner") and slower than this (m/s), it lets them go: "go" is right, for it and for whoever has come up behind it (comingNear.ts has the same). */
const LETS=1;
/** Coming along the lane the car turns into, this near its middle (metres; and so much more a metre off, as the road bends), it counts wherever it goes from there: nobody
 * at the line can know that it turns off just short of them. Its own way does come up to there, though, this near (metres): one on another street that the lane's line,
 * drawn straight back, happens to cross is none of theirs (Edinburgh Currie 6: a car on Kirkgate, 20 m behind Riccarton Mains Road), nor one that
 * is this far to its side there (metres), on a road alongside (West Wickham 4: Glebe Way, 12 m from the road by its shops). The car is in that lane once it has turned so far, and turns no more (radians). */
const UP_TO=12,BESIDE=5,IN_LANE=2.5,BENDS=.08,INTO=26,TURNED=.7,STRAIGHT=.12;
/** One that is in that very lane as it is asked, heading as it does (radians), counts though it turns off as far short of the car as this (metres): Omagh 3, 12 to 20 m. */
const LANE_NOW=22,HEADS=.2;
/** The other way to the lane joined; and one has turned from where it heads (radians between them). */
const OTHER_WAY=Math.PI*2/3,TURNS=Math.PI/4;
/** Leaving the same way as the car is to go (radians between them), at this or faster (m/s): no hindrance. */
const SAME=Math.PI/3,LEAVES=1.5;
/** A give way or stop line is on a way that comes this near it (metres), heading as it does (radians); and the learner's own, this far on (metres). */
const ON_LINE=2.2,AS_LINE=.6,OWN_LINE=9;
/** How long a vehicle's known way is (metres). */
const far_=way=>way.reduce((s,p,i)=>i?s+Math.hypot(p.x-way[i-1].x,p.z-way[i-1].z):0,0);
const turn=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
/** Nowhere on its known way has it turned. */
const stays=q=>[q,...q.way??[]].every((p,i,w)=>!i||Math.hypot(p.x-w[i-1].x,p.z-w[i-1].z)<.1||turn(Math.atan2(p.x-w[i-1].x,w[i-1].z-p.z),q.heading)<TURNS);

/**
 * `car`: where it stands ({x,z,heading}); `at`: its way, so many metres on; `traffic`: the everyday vehicles, bicycles too ({id,kind,x,z,heading,speed,halfLength,why,way});
 * `comingNear`: the app's own. For each in the way, the nearest in time first: {id,kind,secs,seen,text}. `seen`: the app sees it too, and its waiting ran out (one after another
 * came: "laneClear" on the scenario, or its data); not `seen`: the app does not take it for coming, and only a change there would hold the question back.
 * `lines`: the give way and stop lines there ({x,z,heading}). One with a line still to come waits at it for a learner who has none: turning off the main road, as a
 * car comes out of the road opposite (Dorchester 6).
 */
export function inTheWay(car,at,traffic,comingNear,lines=[]){
  const all=[];for(let d=FROM;d<=INTO+5;d+=.5){const p=at(d),q=at(d+1);all.push({d,x:p.x,z:p.z,h:Math.atan2(q.x-p.x,p.z-q.z)})}
  const mine=all.filter(m=>m.d<=REACH),i=all.findIndex((m,i)=>i+10<all.length&&turn(m.h,car.heading)>=TURNED&&turn(m.h,all[i+10].h)<=STRAIGHT),into=i<0?null:{x:all[i].x,z:all[i].z,h:all[i+10].h};
  const lets=q=>/^learner/.test(q.why??'')&&q.speed<LETS,speeds=new Map(traffic.map(q=>[q.id,lets(q)?0:q.speed])),out=[],say=(q,secs,what)=>out.push({id:q.id,kind:q.kind,secs,seen:near.has(q.id),text:`${q.kind} ${q.id} ${what}, ${Math.hypot(q.x-car.x,q.z-car.z).toFixed(1)} m off at ${(q.speed*2.237).toFixed(0)} mph p(${q.x.toFixed(1)},${q.z.toFixed(1)}), ${near.has(q.id)?'the waiting for it ran out':'not seen by the app'}`});
  // (All the app would wait for, not only the first: each found is put far off, and it is asked again.)
  const near=new Set();for(let l=traffic,q;q=comingNear(car,at,l);l=l.map(o=>o.id===q.id?{...o,x:o.x+1e5,way:[]}:o))near.add(q.id);
  const crosses=(p,h)=>lines.some(l=>Math.hypot(l.x-p.x,l.z-p.z)<ON_LINE&&turn(l.heading,h)<AS_LINE),main=!Array.from({length:OWN_LINE*2+1},(_,i)=>at(i/2)).some((p,i,l)=>i&&crosses(p,Math.atan2(p.x-l[i-1].x,l[i-1].z-p.z)));
  for(const q of traffic){
    const half=q.halfLength??2.2,fx=Math.sin(q.heading),fz=-Math.cos(q.heading);
    // (Behind the car in its own lane: it waits its turn. One coming past a car at the kerb is a lane's width to the side.)
    const dx=q.x-car.x,dz=q.z-car.z,cx=Math.sin(car.heading),cz=-Math.cos(car.heading);if(dx*cx+dz*cz<0&&Math.abs(dx*cz-dz*cx)<1.2&&turn(q.heading,car.heading)<SAME)continue;
    let on=null;for(const m of mine){if(m.d>FIRST)break;for(let k=-half;k<=half;k+=.5)if(Math.hypot(q.x+fx*k-m.x,q.z+fz*k-m.z)<WIDE){on=m;break}if(on)break}
    if(on){if(turn(on.h,q.heading)>=SAME||q.speed<LEAVES)say(q,0,'on the first metres of its way');continue}
    if(q.speed<STANDS||lets(q))continue;
    // (Queued behind one that stands: it comes no nearer.)
    const lead=/^behind (\S+)/.exec(q.why??'')?.[1];if(lead&&(speeds.get(lead)??1)<STANDS)continue;
    let far=-half,was=q,secs=null,behind=false,yields=false;
    for(const p of q.way??[]){
      const step=Math.hypot(p.x-was.x,p.z-was.z),h=step>.1?Math.atan2(p.x-was.x,was.z-p.z):q.heading;far+=step;was=p;if(far>q.speed*SOON)break;
      // (Round a bend behind the car, and up to it in its own lane: it waits its turn too. Dorchester 5, Middle Farm Way.)
      const ux=p.x-car.x,uz=p.z-car.z;if(Math.abs(ux*cx+uz*cz)<2&&Math.abs(ux*cz-uz*cx)<1.2&&turn(h,car.heading)<SAME){behind=true;break}
      if(main&&crosses(p,h)){yields=true;break}
      const m=mine.find(m=>Math.hypot(m.x-p.x,m.z-p.z)<WIDE);
      if(m){if(turn(m.h,q.heading)>=SAME||turn(m.h,h)>=SAME||m.d<REACH-1&&Math.hypot(q.x-m.x,q.z-m.z)>half)secs=Math.max(0,far)/q.speed;break}
    }
    if(behind||yields)continue;
    // (Ahead of the car on its way and going: gone before it.)
    const ahead=mine.find(m=>Math.hypot(m.x-q.x,m.z-q.z)<WIDE&&turn(m.h,q.heading)<SAME);if(ahead&&q.speed>=LEAVES)continue;
    if(secs===null&&into&&turn(q.heading,into.h)<SAME){
      const lx=Math.sin(into.h),lz=-Math.cos(into.h),ex=into.x-q.x,ez=into.z-q.z,back=ex*lx+ez*lz,side=Math.abs(ex*lz-ez*lx);
      // (Its way is known so far only: a fast one goes on straight from its end, as far as it still comes in that time.)
      const way=[q,...q.way??[]],[u,v]=way.slice(-2),l=v?Math.hypot(v.x-u.x,v.z-u.z):0,more=l>.1?Math.max(0,q.speed*SOON+half-far_(way)):0;
      for(let m=2;m<=more;m+=2)way.push({x:v.x+(v.x-u.x)/l*m,z:v.z+(v.z-u.z)/l*m});
      const up=way.some(p=>{const x=into.x-p.x,z=into.z-p.z;return Math.hypot(x,z)<=(side<IN_LANE&&turn(q.heading,into.h)<HEADS?LANE_NOW:UP_TO)&&Math.abs(x*lz-z*lx)<BESIDE});
      if(up&&back>0&&side<IN_LANE+BENDS*back&&(back-half)/q.speed<=SOON)secs=Math.max(0,back-half)/q.speed;
    }
    if(secs!==null)say(q,secs,`on its way in ${secs.toFixed(1)} s`);
    // (In the other lane of the road joined and staying in it: the app has not counted that one since 27 December; the lists' older app still does.)
    else if(near.has(q.id)&&!(into&&turn(q.heading,into.h)>OTHER_WAY&&stays(q)))say(q,SOON,'coming near');
  }
  return out.sort((a,b)=>a.secs-b.secs);
}
