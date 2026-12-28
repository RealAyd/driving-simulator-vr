import {degToRad,type Location,type Pose,type Vec2,type Vec3} from '../contracts';
import {groundKindAt} from '../world/ground';
import {insidePolygon} from '../world/roadGeometry';
import {itemId,lampId,lightId,signId,treeId} from '../world/leaveOut';
import type {SignPlan} from '../world/signage';
import {porches} from '../world/porches';
import type {StreetLayout} from '../world/streetscape';
import {kindOf,loneTrees,woodOf} from '../world/trees';

/**
 * The picture at a question, from outside the learner's car: the car, the road user the question is about and the
 * street round them, in the part of the screen the question's panel leaves free. Each place's own framing (`frame`:
 * which side of the car the camera is on) is where it starts from; the nearest one that shows everything is taken.
 * Pure: no scene. Everything here is in the car's own frame, metres: x to its right, z behind it, y up.
 */

/** A place's own framing: turned round the car (degrees; negative shows the right) and raised (degrees). */
export interface Frame{yaw:number;pitch:number;shift?:number;
  /** How high the camera is looked for (degrees), where not as low as the street is best seen from. */
  high?:number}
/** A camera: round the car and raised (degrees), how far back (metres), and the point it looks at. `halfAcross`: half the
 * picture across (radians), where it is drawn closer than the usual lens: what the question is about is far off. */
export interface Shot{yaw:number;pitch:number;back:number;look:Vec3;halfAcross?:number}
/** The part of the picture that nothing covers, from its middle: -1 to 1 across (right positive) and up. */
export interface Free{left:number;right:number;bottom:number;top:number}
/** Half the picture, across and up (radians). */
export interface Lens{halfAcross:number;halfUp:number}
/** Something tall that hides what is behind it: a building (its middle, size and heading), a tree's crown, or a post
 * (`thin`: it hides little, but spoils the picture across the car). `small`: a sign, a name plate, a person or a vehicle: kept
 * from in front of the car and whoever is asked about, and from filling the picture. */
export interface Tall{x:number;z:number;halfWidth:number;halfDepth:number;heading:number;height:number;from:number;thin?:boolean;small?:boolean;
  /** A garden wall, hedge or fence. */
  low?:boolean;
  /** A tree's crown: seen through more than a wall is, and no wall to a picture. */
  leaves?:boolean;
  /** What it may be left out of the picture as (world/leaveOut.ts): a tree, a lamp post, a pole, someone of the crowd. */
  out?:string;
  /** The same of a traffic light or a road sign, which goes only where every head on its pole, or the sign (`faces`: which way each shows, unit
   * vectors), has its back to the camera. */
  back?:string;faces?:readonly Vec2[];
  /** A road sign or a name plate, or its post. */
  sign?:boolean;
  /** A GIVE WAY or STOP sign: which way it faces. */
  says?:Vec2;
  /** A flat roof: its outline, from its middle and along its own heading (the sizes are those round it). */
  ring?:readonly Vec2[]}
export interface Subject{
  /** The road user, or where the next one would come from; or, with nobody in the question, the place it is about. */
  at:Vec2;
  /** Its foot and top (metres above the road; a road user's by default): the head of a traffic light, say. */
  up?:readonly [number,number];
  /** The road the car turns into, a little way along: seen too, for "is it clear?" to be answered from the picture. */
  into?:Vec2|null;
  /** The car's way on along that road, from its mouth. */
  street?:readonly Vec2[];
  /** Waiting at a roundabout: the way whoever comes from the right would, round it and on to it. Kept in sight, somebody there or not. */
  right?:readonly Vec2[];
  /** On foot: small, and mostly met far up the road, so drawn larger than the rest (FOOT). */
  foot?:true;
  /** They have gone by: `at` is where the next one would come from, and the road turned into matters as much. */
  gone?:boolean;
  /** What else belongs in the picture (`y` above the road): the lights at a crossing, a car waiting at the side road. */
  also?:ReadonlyArray<Vec2&{y:number;
    /** The question says what it shows (a light): out of the picture or behind something, it cannot be answered. */
    told?:boolean}>;
  /** Where its way meets the car's. */
  meets?:Vec2|null;
  /** The car's way from here, for the next few metres. */
  way?:readonly Vec2[];
}

/** A pitched roof with its chimney stacks, over the eaves (metres). */
const ROOF=3.4;
/** How deep a petrol station's roof is (metres; signage.ts CANOPY_FASCIA). */
const CANOPY=.9;
/** How thick a flat roof is taken to be (metres). */
const LID=.2;
/** What a place has that can stand between the camera and a road user: buildings, trees, lamp posts and poles, and
 * (given them) its signs and name plates with their posts, and bus shelters. */
export function tallThings(place:Location,layout:StreetLayout|null,signs?:Pick<SignPlan,'panels'|'shelters'>&Partial<Pick<SignPlan,'canopies'>>|null):Tall[]{
  // (In the order they are planted, main.ts: the map's own, then those of a wood too small to be one.)
  const lone=loneTrees(place.woods??[]),trees=[...(layout?.trees??[]),...lone.trees];
  return [
    ...[...place.blocks,...(layout?.colliders??[])].filter(b=>b.kind==='building').map(b=>({x:b.position.x,z:b.position.z,halfWidth:b.size.width/2,halfDepth:b.size.depth/2,heading:degToRad(b.headingDeg),height:b.size.height,from:0})),
    // (A building in the town is walls as high as its eaves: the roof on them, and the stacks on that, hide as much.)
    ...(layout?.town?.buildings??[]).filter(b=>b.roof==='pitched'&&b.ring.length===4).map(b=>{
      const [p,q,r,s]=b.ring as [Vec2,Vec2,Vec2,Vec2],long=(u:Vec2,v:Vec2)=>Math.hypot(v.x-u.x,v.z-u.z);
      return {x:(p.x+q.x+r.x+s.x)/4,z:(p.z+q.z+r.z+s.z)/4,halfWidth:(long(p,q)+long(r,s))/4,halfDepth:(long(q,r)+long(s,p))/4,heading:Math.atan2(q.z-p.z,q.x-p.x),height:b.y+b.height+ROOF,from:b.y+b.height-.3};
    }),
    // (Any other is its walls and a flat roof: from above, not open down to the ground. Blyth 1, Union Street.)
    ...(layout?.town?.buildings??[]).filter(b=>!(b.roof==='pitched'&&b.ring.length===4)&&b.ring.length>2).map(b=>{
      const xs=b.ring.map(p=>p.x),zs=b.ring.map(p=>p.z),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),x=(x0+x1)/2,z=(z0+z1)/2;
      return {x,z,halfWidth:(x1-x0)/2,halfDepth:(z1-z0)/2,heading:0,height:b.y+b.height,from:b.y+b.height-LID,ring:b.ring.map(p=>({x:p.x-x,z:p.z-z}))};
    }),
    // (The flat roof over a way in, and a petrol station's over its pumps: open below. Stranraer 1, Harbour Street: the lens just over one.)
    ...(layout?.town?porches(layout.town):[]),
    ...(signs?.canopies??[]).map(c=>({x:c.x,z:c.z,halfWidth:c.length/2,halfDepth:c.width/2,heading:Math.atan2(c.axis.z,c.axis.x),height:c.y+c.height+CANOPY,from:c.y+c.height})),
    // (A conifer is widest near the ground, its lowest branches a tenth of the way up.)
    ...trees.map((t,i)=>{const low=kindOf(t)==='conifer',half=t.radius*(low?1:.8);return {x:t.x,z:t.z,halfWidth:half,halfDepth:half,heading:0,height:t.height,from:t.height*(low?.1:.35),leaves:true,out:treeId(i)}}),
    // (A wood: leaves from the ground up, and too many together for any to be left out.)
    ...woodOf(lone.woods).map(t=>({x:t.x,z:t.z,halfWidth:t.radius*.8,halfDepth:t.radius*.8,heading:0,height:t.height,from:0,leaves:true})),
    ...(layout?.items??[]).filter(m=>m.kind==='container').map(m=>({x:m.x,z:m.z,halfWidth:1.22,halfDepth:3.03,heading:m.heading,height:2.59,from:0})),
    ...(layout?.strips??[]).map(b=>({x:(b.a.x+b.b.x)/2,z:(b.a.z+b.b.z)/2,halfWidth:Math.hypot(b.b.x-b.a.x,b.b.z-b.a.z)/2,halfDepth:b.thickness/2,heading:Math.atan2(b.b.z-b.a.z,b.b.x-b.a.x),height:b.height,from:0,low:true,...(b.rail?{thin:true}:{})})),
    // (Under the crown its trunk; and telegraph poles.)
    ...trees.map((t,i)=>({out:treeId(i),x:t.x,z:t.z,halfWidth:.25,halfDepth:.25,heading:0,height:t.height*(kindOf(t)==='conifer'?.1:.35),from:0,thin:true})),
    ...(layout?.items??[]).flatMap((m,i)=>m.kind==='pole'?[{out:itemId(i),x:m.x,z:m.z,halfWidth:.15,halfDepth:.15,heading:0,height:8.4,from:0,thin:true}]:[]),
    // (And the arm with the lamp, out over the road: Aberfeldy 1, Taybridge Drive, its end right at the lens.)
    ...(layout?.lamps??[]).flatMap((l,i)=>[{out:lampId(i),x:l.x,z:l.z,halfWidth:.2,halfDepth:.2,heading:0,height:6,from:0,thin:true},
      {out:lampId(i),x:l.x+Math.sin(l.heading)*.55,z:l.z-Math.cos(l.heading)*.55,halfWidth:.15,halfDepth:.6,heading:l.heading,height:6.05,from:5.75,small:true}]),
    ...(signs?.panels??[]).filter(p=>p.posts.length).flatMap(p=>{
      // (A name plate, or a bus stop's flag, reads from either side: it has no back.)
      const back={sign:true,...(p.twoSided?{}:{back:signId(p.id),faces:[p.normal]})};
      return [{...back,x:p.x,z:p.z,halfWidth:p.width/2,halfDepth:.08,heading:Math.atan2(p.normal.x,-p.normal.z),height:p.y+p.height/2,from:p.y-p.height/2,small:true,...(p.shape==='triangle-down'||p.shape==='octagon'?{says:p.normal}:{})},
        ...p.posts.map(q=>({...back,x:q.x,z:q.z,halfWidth:.08,halfDepth:.08,heading:0,height:q.height,from:0,thin:true}))];
    }),
    ...(signs?.shelters??[]).map(b=>({x:b.x,z:b.z,halfWidth:b.length/2,halfDepth:b.depth/2,heading:Math.atan2(b.axis.z,b.axis.x),height:b.height,from:0,small:true}))
  ];
}
/** The poles of traffic lights, each with its head. */
export const lightsInTheWay=(poles:ReadonlyArray<Vec2&{id?:string;faces?:readonly Vec2[]}>):Tall[]=>poles.flatMap(p=>{
  const all={x:p.x,z:p.z,heading:0,height:3.1,...(p.id&&p.faces?{back:lightId(p.id),faces:p.faces}:{})};
  return [{...all,halfWidth:.1,halfDepth:.1,from:0,thin:true},{...all,halfWidth:.2,halfDepth:.2,from:2,small:true}];
});
/** People and vehicles as things that can stand in the way: where each is, which way it faces, and its size. */
export const inTheWay=(who:ReadonlyArray<Vec2&{heading:number;halfWidth:number;halfLength:number;height:number;out?:string}>):Tall[]=>
  who.map(w=>({x:w.x,z:w.z,halfWidth:w.halfWidth,halfDepth:w.halfLength,heading:w.heading,height:w.height,from:0,small:true,...(w.out?{out:w.out}:{})}));
/** The subject of a question and the tall things near it, as seen from the car (its own frame). */
export function fromCar(car:Pose,s:Subject,tall:readonly Tall[]):{subject:Subject;tall:Tall[]}{
  const {position:c,heading}=car,cos=Math.cos(heading),sin=Math.sin(heading);
  const turned=(p:Vec2)=>({x:p.x*cos+p.z*sin,z:-p.x*sin+p.z*cos}),local=(p:Vec2)=>turned({x:p.x-c.x,z:p.z-c.z});
  return {subject:{at:local(s.at),meets:s.meets?local(s.meets):null,way:(s.way??[]).map(local),...(s.up?{up:s.up}:{}),into:s.into?local(s.into):null,...(s.street?{street:s.street.map(local)}:{}),...(s.right?{right:s.right.map(local)}:{}),...(s.gone?{gone:true}:{}),...(s.foot?{foot:true as const}:{}),
      ...(s.also?.length?{also:s.also.map(p=>({...p,...local(p)}))}:{})},
    tall:tall.filter(t=>Math.hypot(t.x-c.x,t.z-c.z)<(t.thin||t.small||t.low||t.leaves&&!t.out?45:90)).map(t=>({...t,...local(t),heading:t.heading-heading,...(t.faces?{faces:t.faces.map(turned)}:{}),...(t.says?{says:turned(t.says)}:{})}))};
}
/** A place's own framing as a camera: on its circle round the car, looking at the car, and on past it when behind it. */
export function ownShot(f:Frame):Shot{
  const ahead=Math.max(0,Math.cos(f.yaw*RAD));
  return {yaw:f.yaw,pitch:f.pitch,back:BACKS[0]!,look:{x:f.shift??0,y:.6*(1-ahead),z:-7*ahead*ahead}};
}
/** Whether a camera shows the road user clear of what is over the picture, with no building or tree before it. */
export function shows(shot:Shot,at:Vec2,free:Free,lens:Lens,tall:readonly Tall[]=[]):boolean{
  const p={x:at.x,y:1,z:at.z},e=shotEye(shot);
  return inside(onScreen(e,shot.look,p,lensOf(shot,lens)),free)&&!hidden(e,p,tall.filter(t=>!t.thin&&!t.low).map(boxOf));
}

/** Whether the ground there is bare (grass, earth, water), in the car's own frame. */
export type Bare=(x:number,z:number)=>boolean;
/** The ground round the car, asked of the place once every two metres. */
export function bareRound(place:Location,car:Pose):Bare{
  const {position:c,heading}=car,cos=Math.cos(heading),sin=Math.sin(heading),known=new Map<number,boolean>();
  return (x,z)=>{
    const i=2*Math.round(x/2),j=2*Math.round(z/2),k=i*4096+j;let is=known.get(k);
    if(is===undefined)known.set(k,is=groundKindAt(place,c.x+i*cos-j*sin,c.z+i*sin+j*cos)==='bare');
    return is;
  };
}

/** How far round from the place's own framing, how high, and how far back the camera may go. */
const TURNS=[0,10,-10,20,-20,30,-30,40,-40,50,-50,60,-60,70,-70,80,-80,90,-90,110,-110,130,-130,155,-155,180],PITCHES=[17,20,23,26,30,35,40],BACKS=[8.15,9.5,11,13,16,20,25,30,36];
/** How much of the usual lens's width the picture takes in: drawn closer, what is far off is large enough to make out. */
const CLOSER=[1,.7,.5,.38],CLOSER_COST=[0,.3,.6,.75];
/** How high whoever or whatever the question is about is to be in the picture (a share of half its width; a wide
 * picture is about twice as many pixels across), and how much a picture where it is half that costs; more from TINY on, where they are
 * about 12 pixels high on a phone. */
const SEEN=.1,SEEN_WIDE=.055,SEEN_COST=1.3,TINY=.75,TINY_COST=2.5;
/** Someone on foot is to be `big` times as high as that, and falling short of it costs `cost` times as much: on a phone on its side the middle
 * one of the 537 asked about on the move is 23 pixels high in place of 18 (the owner, 26 December 2026). The camera taken without this stays
 * wherever the larger picture is a worse one: with more against it than `spare` (its price but for the size and the moving there), of that
 * more than `fill` for what fills the picture; without the sky line (`sky`: how far down the free part) where there was one; with more of it
 * posts than there was, over `posts` (`across`: of its width); or with them not `least` times as high. */
const FOOT={big:1.4,cost:8,spare:.3,posts:.0399,across:.05,least:1.08,fill:.02,sky:.045};
/** TRIAL. Still under `under` (about 24 pixels high on a phone; of `SEEN`), they are looked for once more, with a longer lens and from lower down;
 * so many cameras are tried, and so many of them looked at closely (as `MOUTH.looks`). A light that could be read stays whole and readable. */
const SMALL={under:1.045,lens:[.3,.22],lensCost:[.9,1.1],pitch:[8,11,14],turns:[5,-5,15,-15],spare:.3,fill:.02,sky:.045,least:1.15,across:.05,posts:.0399,looks:12000,tries:100};
/** And there, anywhere in the picture, the part under the question too: no post, sign or trunk this near the camera (metres), nor before any part of
 * whoever is asked about. What anyone of the crowd costs who is behind a post, or this near and cut by the edge of the picture. (Grantham 4,
 * Harrowby Lane; Horsforth 1, Low Lane; Dundee 1, Harefield Road.) */
const TIDY={near:8,behind:.6,within:25,cut:.6,by:15};
/** The head of a traffic light, from its lowest lamp's rim to its top (metres; `lightsInTheWay`), and half its width. */
const LIGHT_HEAD={foot:2.1,top:3.05,half:.2};
/** The sky line this far down the free part of the picture at least (a share of its height), and what a picture without costs. */
const SKY=.08,SKY_COST=7;
/** The camera keeps this far from the sides and the roof of a vehicle (metres). */
const AGAINST=.5;
/** What stands this near the camera fills the picture (metres). */
const NEAR_LENS=5.5;
/** A post this near the camera (metres) is a bar across the picture; what it costs from 5 m, and the heights it is looked for at. */
const AT_LENS=2.5,NEAR_POST=11,NEAR_POST_COST=1.6,POST_AT=[.3,1.5,3,4.5,6];
/** The camera turned aside of the middle of what it shows (shares of the room there is, radians), and what that costs. */
const PANS=[0,.6,-.6],PAN_ROOM=.05,PAN_COST=.3;
/** The height looked for: the street and the sky line in the picture, the road markings still clear (degrees). */
const LOW=22;
/** Room kept round the car and the road user inside the free part (fractions of half the picture). */
const ROOM=.05;
/** The learner's car: half its width and length, its height with the box on its roof (metres). */
const CAR={halfWidth:.95,halfLength:2.25,height:1.8};
/** Where something is looked for before it: its sides from end to end, at the sills and at the windows. (To its very corners: Morden 2, a
 * street's name over the back bumper.) */
const BODY:readonly Vec3[]=[...[-1,1].flatMap(x=>[-2,-1,0,1,2].flatMap(z=>[.45,1.25].map(y=>({x:x*.75,y,z})))),...[-1,1].flatMap(x=>[-1,1].flatMap(z=>[.15,.4,.75].map(y=>({x:x*.85,y,z:z*2.2}))))];
/** The same all round the car, a quarter of a metre apart: a post is slim enough to stand over the boot between two of those (Knaresborough 2).
 * For what is left out, asked once; not for every camera tried. */
const OUTLINE:readonly Vec3[]=[.15,.45,.75,1.25].flatMap(y=>[...[-.85,.85].flatMap(x=>Array.from({length:19},(_,i)=>({x,y,z:(i-9)*.245}))),...[-2.2,2.2].flatMap(z=>[-.6,-.35,-.1,.1,.35,.6].map(x=>({x,y,z})))]);
/** The car is no wider in the picture than this (of its whole width, 2) without cost: the picture is of the road ahead of it. */
const CAR_WIDE=.46,CAR_WIDE_COST=9;
/** And no narrower than this (of the whole width), or it is hard to find: what half of it costs. */
const OWN_WIDE={tall:.1,wide:1/12},OWN_COST=6;
/** Room round the car that whoever is asked about is clear of (as `ROOM`). */
const BESIDE=.03;
/** What covers the learner's car (a share of it): a name plate, a person, a van; a post covers less than it spoils. The least price is
 * for any of it at all. */
const COVERED={any:4,each:14,most:10,wall:24},POST_OVER={any:1,each:7,most:3.5};
/** The same of whoever is asked about: by a house, a garden wall, a plate or someone, a post (besides what their middle hidden costs); and
 * for a plate or someone over more than `from` of them at all (Brentwood 1, Wilson's Corner: a street's name over the red car's bonnet). */
const USER_OVER={house:7,corner:10,wall:8,plate:7,post:5,from:.08,any:1,ends:3};
/** A light whose colour the question says, not to be seen in the picture. */
const TOLD_COST=6;
/** It is seen from the side the car comes from: this far round from square on at most (a cosine). */
const FACED=.3;
/** Something before either of them that can be left out of the picture (`leaveOut`): what each costs, and all of them. */
const LEFT_OUT={each:1.1,most:3};
const CAR_AT:Vec2={x:0,z:0};
/** A GIVE WAY or STOP sign this near the car (metres), its face to the camera: what all of it behind another sign or a post costs. */
const SIGN_BY=9,SIGN_COST=2.5;
/** What this near the camera (metres) is wall, roof, hedge or bare grass is not street: the share of the free part it may take, and
 * what more costs; and a bus, a van or a plate the same. A house counts for less the further off it is, to nothing at `FAR_FILL`, and
 * for more nearer than the car (`before`, all that will not be left out; `BEFORE_CAR`; and for `BEFORE_LEAST` of a near one, however far off). */
const NEAR_FILL=15,FAR_FILL=28,FILL={built:.12,builtCost:10,bare:.2,bareCost:4,thing:.05,thingCost:8,before:.05,beforeCost:12},FILL_RAYS=[12,8] as const,BEFORE_CAR=1.8,BEFORE_LEAST=.5;
/** Half the length of a car asked about, about (metres), and what each corner of it cut off by the edge of the free part costs. */
const WHOLE=1.7,CUT_COST=1.2;
/** Whoever is asked about is this far in from the edge of the free part (as `ROOM`), and what nearer costs. */
const EDGE=.1,EDGE_COST=12;
/** The road turned into left out of the picture; more in a wide one, where half of it is under the panel and it was so on one picture in
 * thirty. */
const INTO_COST=5,INTO_COST_WIDE=7;
/** Looking into the road turned into, where walls cover it in the usual picture: another camera near that one, no worse in anything else.
 * (Aberystwyth 4, Skinner Street.) */
const MOUTH={
  /** What is to be seen: so far to the right of the car's way along it (metres). */
  across:[-1.5,0,1.5,3,4.5],
  /** Looked for where the road begins no further off than this, and walls cover more than this much of it. */
  near:18,covered:.5,
  /** The other camera shows at least this much of it, and this much more than the usual one; each part not seen costs. */
  seen:.5,more:.25,cost:20,
  /** Turned no further than this from the usual one (degrees), and no more than so many times as far back. */
  swing:50,further:1.35,
  /** This much more may be against it, stand near it and fill it, and posts take this much of its width where they took less. */
  spare:0,filled:0,posts:.03,
  /** A post nearer the camera than this is cut open. */
  cut:1.9,
  /** Whoever was asked about has gone by: the car and they no smaller than this much of what they were, or the car large all the same (of half
   * the picture). Somebody still coming: the car, and they. */
  least:.8,large:.33,coming:.85,him:.9,
  /** The car's width, where it was no less (of half the picture); the sky line, no further over the top. */
  wide:.27,sky:-.05,
  /** So many cameras are tried, and so many of them looked at closely: a count, not a time, for the same picture on every machine. */
  looks:1500,tries:8
} as const;
/** The lenses for that, wider than usual, and what they cost. */
const WIDER=[1,1.2,1.4],WIDER_COST=[0,.4,.8];
/** What is to be seen of it. */
export const mouthOf=(street:readonly Vec2[]):Vec3[]=>street.flatMap((p,i)=>{
  const a=street[Math.max(0,i-1)]!,b=street[Math.min(street.length-1,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,dx=(b.x-a.x)/l,dz=(b.z-a.z)/l;
  return MOUTH.across.map(k=>({x:p.x-dz*k,y:.2,z:p.z+dx*k}));
});
/** Where the next one would come from left out of it (or else no picture holds the car and the road turned into). */
const GONE_COST=20;
/** How far round the car, the one asked about and the road turned into something can stand between them and a camera (metres). */
const AROUND=28;
const RAD=Math.PI/180;

interface Eye{x:number;y:number;z:number}
const eyeAt=(yaw:number,pitch:number,back:number):Eye=>{const flat=back*Math.cos(pitch*RAD);return {x:flat*Math.sin(yaw*RAD),y:back*Math.sin(pitch*RAD),z:flat*Math.cos(yaw*RAD)}};

/** The picture from there: where a point shows in it (-1 to 1 across and up from its middle); null: behind the camera. */
function viewFrom(eye:Vec3,look:Vec3,lens:Lens):(p:Vec3)=>{x:number;y:number}|null{
  const fx=look.x-eye.x,fy=look.y-eye.y,fz=look.z-eye.z,n=Math.hypot(fx,fy,fz),flat=Math.hypot(fx,fz)||1e-9,wide=Math.tan(lens.halfAcross),high=Math.tan(lens.halfUp);
  const rx=-fz/flat,rz=fx/flat,sin=fy/n,cos=flat/n,ux=-fx/flat*sin,uz=-fz/flat*sin;
  return p=>{
    const x=p.x-eye.x,y=p.y-eye.y,z=p.z-eye.z,depth=(x*fx+y*fy+z*fz)/n;
    return depth<=.1?null:{x:(x*rx+z*rz)/depth/wide,y:(x*ux+y*cos+z*uz)/depth/high};
  };
}
/** Where a point shows in the picture (-1 to 1 across and up from its middle); null: behind the camera. */
export const onScreen=(eye:Vec3,look:Vec3,p:Vec3,lens:Lens):{x:number;y:number}|null=>viewFrom(eye,look,lens)(p);
/** The same, for the tools (tools/looks/frames.mjs). */
export const standsBetween=(a:Vec3,b:Vec3,tall:readonly Tall[]):boolean=>hidden(a,b,tall.map(boxOf));
export const shotEye=(s:Shot):Vec3=>eyeAt(s.yaw,s.pitch,s.back);
const inside=(q:{x:number;y:number}|null,f:Free,room=0)=>!!q&&q.x>=f.left+room&&q.x<=f.right-room&&q.y>=f.bottom+room&&q.y<=f.top-room;

/** What fills the picture a shot takes (for the tests). */
export const filled=(shot:Shot,free:Free,usual:Lens,tall:readonly Tall[],bare:Bare)=>fills(shotEye(shot),shot.look,lensOf(shot,usual),free,tall.map(boxOf),bare);
/** Something tall with its heading worked out once, and how far it reaches from its middle: it is asked about thousands of times. */
export interface Box extends Tall{c:number;s:number;reach:number}
export const boxOf=(t:Tall):Box=>({...t,c:Math.cos(t.heading),s:Math.sin(t.heading),reach:Math.hypot(t.halfWidth,t.halfDepth)});
/** Whether something tall stands between two points. */
export function hidden(a:Vec3,b:Vec3,tall:readonly Box[]):boolean{
  const lx=b.x-a.x,lz=b.z-a.z,long=Math.hypot(lx,lz)||1e-9;
  return tall.some(t=>{
    if(Math.abs((t.x-a.x)*lz-(t.z-a.z)*lx)>t.reach*long)return false;
    // (In its own frame: the part of the line over it, and how high the line is there.)
    const {c,s}=t,to=(p:Vec3)=>{const dx=p.x-t.x,dz=p.z-t.z;return {u:dx*c+dz*s,v:-dx*s+dz*c}};
    const p=to(a),q=to(b);
    let lo=0,hi=1;
    for(const [m,d,h] of [[p.u,q.u-p.u,t.halfWidth],[p.v,q.v-p.v,t.halfDepth]] as const){
      if(Math.abs(d)<1e-9){if(Math.abs(m)>h)return false;continue}
      const x=(-h-m)/d,y=(h-m)/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));
    }
    if(lo>=hi)return false;
    const y0=a.y+(b.y-a.y)*lo,y1=a.y+(b.y-a.y)*hi;
    if(!(Math.min(y0,y1)<t.height&&Math.max(y0,y1)>t.from))return false;
    if(!t.ring)return true;
    // (Where the line goes through a flat roof, its outline is there.)
    const k=Math.abs(b.y-a.y)<1e-9?lo:Math.min(hi,Math.max(lo,(t.height-a.y)/(b.y-a.y)));
    return insidePolygon({x:p.u+(q.u-p.u)*k,z:p.v+(q.v-p.v)*k},t.ring);
  });
}

/** How far along a ray a box is met (metres; `d` one metre long); Infinity: not at all. */
function along(e:Vec3,dx:number,dy:number,dz:number,t:Box):number{
  const x=e.x-t.x,z=e.z-t.z;let a=0,b=Infinity;
  const slab=(o:number,v:number,lo:number,hi:number)=>{
    if(Math.abs(v)<1e-9){if(o<lo||o>hi)b=-1;return}
    const p=(lo-o)/v,q=(hi-o)/v;a=Math.max(a,Math.min(p,q));b=Math.min(b,Math.max(p,q));
  };
  slab(x*t.c+z*t.s,dx*t.c+dz*t.s,-t.halfWidth,t.halfWidth);
  if(a<b)slab(-x*t.s+z*t.c,-dx*t.s+dz*t.c,-t.halfDepth,t.halfDepth);
  if(a<b)slab(e.y,dy,t.from,t.height);
  if(a<b&&t.ring){const u=x+dx*a,v=z+dz*a;if(!insidePolygon({x:u*t.c+v*t.s,z:-u*t.s+v*t.c},t.ring))return Infinity}
  return a<b?a:Infinity;
}
/** What fills the free part of the picture near the camera: the shares that are walls, roofs, hedges and crowns, bare ground, and
 * signs, people and vehicles (`tall` without the learner's car). `spare`: no need to go on once it costs more than this. */
function fills(e:Vec3,look:Vec3,lens:Lens,free:Free,tall:readonly Box[],bare:Bare,spare=Infinity):Fill{
  // (From further back than that, all the way to the car.)
  const car=Math.hypot(e.x,e.z),deep=Math.max(FAR_FILL,car),near=tall.filter(t=>!t.thin&&Math.hypot(t.x-e.x,t.z-e.z)-t.reach<(t.small?NEAR_FILL:deep)),[across,up]=FILL_RAYS;
  const f={x:look.x-e.x,y:look.y-e.y,z:look.z-e.z},n=Math.hypot(f.x,f.y,f.z),flat=Math.hypot(f.x,f.z)||1e-9,sin=f.y/n,cos=flat/n,tx=Math.tan(lens.halfAcross),ty=Math.tan(lens.halfUp);
  let built=0,ground=0,thing=0,before=0;
  const all=across*up,shares=()=>({built:built/all,bare:ground/all,thing:thing/all,before:before/all});
  for(let i=0;i<across;i++){
    if(i&&fillCost(shares())>spare)break;
    for(let j=0;j<up;j++){
      const X=(free.left+(free.right-free.left)*(i+.5)/across)*tx,Y=(free.bottom+(free.top-free.bottom)*(j+.5)/up)*ty,m=Math.sqrt(1+X*X+Y*Y);
      const dx=(f.x/n-f.z/flat*X-f.x/flat*sin*Y)/m,dy=(f.y/n+cos*Y)/m,dz=(f.z/n+f.x/flat*X-f.z/flat*sin*Y)/m;
      let far=Math.min(deep,dy<0?-e.y/dy:Infinity),what:Box|null=null;
      for(const t of near){const d=along(e,dx,dy,dz,t);if(d<far){far=d;what=t}}
      if(what){if(what.small){if(far<NEAR_FILL)thing++}else{built+=(what.leaves?.35:far<car?BEFORE_CAR:1)*Math.min(1,Math.max(far<car?BEFORE_LEAST:0,(FAR_FILL-far)/(FAR_FILL-NEAR_FILL)));if(far<car&&!what.out)before++}}
      else if(far<NEAR_FILL&&bare(e.x+dx*far,e.z+dz*far))ground++;
    }
  }
  return shares();
}
interface Fill{built:number;bare:number;thing:number;before:number}
const fillCost=(f:Fill)=>Math.max(0,f.before-FILL.before)*FILL.beforeCost+Math.max(0,f.built-FILL.built)*FILL.builtCost+Math.max(0,f.bare-FILL.bare)*FILL.bareCost+Math.max(0,f.thing-FILL.thing)*FILL.thingCost;

/** How much of the free part of a picture posts take, whatever stands before them. */
function fillsPosts(e:Vec3,look:Vec3,lens:Lens,free:Free,tall:readonly Box[]):number{
  const f={x:look.x-e.x,y:look.y-e.y,z:look.z-e.z},n=Math.hypot(f.x,f.y,f.z),flat=Math.hypot(f.x,f.z)||1e-9,sin=f.y/n,cos=flat/n,tx=Math.tan(lens.halfAcross),ty=Math.tan(lens.halfUp);
  const [across,up]=POST_RAYS,posts=tall.filter(t=>t.thin&&!t.low&&(t.x-e.x)*f.x+(t.z-e.z)*f.z>0);let on=0;
  if(posts.length)for(let i=0;i<across;i++)for(let j=0;j<up;j++){
    const X=(free.left+(free.right-free.left)*(i+.5)/across)*tx,Y=(free.bottom+(free.top-free.bottom)*(j+.5)/up)*ty,m=Math.sqrt(1+X*X+Y*Y);
    const dx=(f.x/n-f.z/flat*X-f.x/flat*sin*Y)/m,dy=(f.y/n+cos*Y)/m,dz=(f.z/n+f.x/flat*X-f.z/flat*sin*Y)/m;
    if(posts.some(t=>along(e,dx,dy,dz,t)<Infinity))on++;
  }
  return on/(across*up);
}
const POST_RAYS=[40,30] as const;

/** Where the next one would come from, as far back along its way as is seen from the car: not from behind the corner house. */
function whereSeen({at,meets,gone}:Subject,tall:readonly Box[]):Vec2{
  if(!gone||!meets)return at;
  const solid=tall.filter(t=>!t.thin&&!t.small&&!t.low),to=(k:number)=>({x:at.x+(meets.x-at.x)*k,z:at.z+(meets.z-at.z)*k});
  for(const k of [0,.15,.3,.45,.6])if(!hidden({x:0,y:1.2,z:-1},{...to(k),y:1.2},solid))return to(k);
  return at;
}
const closer=(l:Lens,k:number):Lens=>k===1?l:{halfAcross:Math.atan(Math.tan(l.halfAcross)*k),halfUp:Math.atan(Math.tan(l.halfUp)*k)};
/** The lens a shot is taken with. */
export const lensOf=(shot:Shot,usual:Lens):Lens=>shot.halfAcross===undefined?usual:closer(usual,Math.tan(shot.halfAcross)/Math.tan(usual.halfAcross));

/**
 * The camera for a question about `subject`: the nearest to the place's own framing with the car and the road user clear
 * of what is over the picture, and the street and the sky line round them. Null: no camera within reach shows both.
 */
export function frameQuestion(frame:Frame,subject:Subject,free:Free,usual:Lens,things:readonly Tall[]=[],bare:Bare=()=>false):Shot|null{
  const tall=things.map(boxOf);
  const {into}=subject,at=whereSeen(subject,tall),far=Math.hypot(at.x,at.z)||1,[foot,top]=subject.up??[.1,1.6],mean=(foot+top)/2;
  // The car's corners; the road user's middle and its two ends, side on (or the place asked about).
  const car:Vec3[]=[];
  for(const x of [-CAR.halfWidth,CAR.halfWidth])for(const z of [-CAR.halfLength,CAR.halfLength])for(const y of [0,CAR.height])car.push({x,y,z});
  const wide=subject.up?.4:1.4;
  const user:Vec3[]=[{x:at.x,y:foot,z:at.z},{x:at.x,y:top,z:at.z},{x:at.x-at.z/far*wide,y:mean,z:at.z+at.x/far*wide},{x:at.x+at.z/far*wide,y:mean,z:at.z-at.x/far*wide}];
  // (Whoever is coming, all round: a car near the camera is cut by the edge though its middle is well inside. Leeds 1, the Skyliner.)
  const whole:Vec3[]=subject.up||subject.gone?[]:[-1,1].flatMap(i=>[-1,1].map(j=>({x:at.x+i*WHOLE,y:.1,z:at.z+j*WHOLE})));
  // (Only what can come between: near the car, the one asked about and the road turned into, or a camera behind them.)
  const ends=[{x:0,z:0},at,...(into?[into]:[])],x0=Math.min(...ends.map(p=>p.x))-AROUND,x1=Math.max(...ends.map(p=>p.x))+AROUND,z0=Math.min(...ends.map(p=>p.z))-AROUND,z1=Math.max(...ends.map(p=>p.z))+AROUND;
  const close=tall.filter(t=>{const r=Math.max(t.halfWidth,t.halfDepth);return t.x+r>x0&&t.x-r<x1&&t.z+r>z0&&t.z-r<z1});
  // (What can be left out of the picture hides nothing for good, and costs a little: a view with nothing in it is still the better one.)
  const soft=close.filter(t=>t.out);
  const thin=close.filter(t=>t.thin&&!t.out&&!(subject.up&&Math.hypot(t.x-at.x,t.z-at.z)<.6)),solid=close.filter(t=>!t.thin&&!t.small&&!t.low&&!t.out),walls=close.filter(t=>t.low&&!t.thin),middle:Vec3={x:at.x,y:subject.up?mean:1.2,z:at.z};
  // (Nor the car itself, nor whoever is asked about, among what stands in the way.)
  const small=close.filter(t=>t.small&&!t.out&&Math.hypot(t.x,t.z)>1&&Math.hypot(t.x-at.x,t.z-at.z)>(subject.up?.6:1));
  // (Its sides and its foot: a name plate over half a car leaves little of it.)
  const covered:Vec3[]=[-1,0,1].flatMap(k=>[.12,.5,.88].map(h=>({x:at.x-at.z/far*wide*.5*k,y:foot+(top-foot)*h,z:at.z+at.x/far*wide*.5*k})));
  // (All of a car asked about, from end to end, where what stands there is known.)
  const him=subject.up?undefined:tall.find(t=>t.small&&!t.sign&&!t.out&&t.halfDepth>1&&Math.hypot(t.x-at.x,t.z-at.z)<=1&&Math.hypot(t.x,t.z)>1),hisReach=him?Math.max(wide,him.reach):wide;
  const sides:readonly Vec3[]=him?[-1,1].flatMap(i=>[-1,-.5,0,.5,1].flatMap(j=>[.3,.8,1.3].map(y=>{const u=i*him.halfWidth*.9,v=j*him.halfDepth*.95;return {x:him.x+u*him.c-v*him.s,y,z:him.z+u*him.s+v*him.c}}))):[];
  const body=BODY;
  // (The sign the car waits at.)
  const signs=close.filter(t=>t.says&&Math.hypot(t.x,t.z)<SIGN_BY).map(t=>({t,by:close.filter(o=>o!==t&&(o.small||o.thin)&&!o.out&&Math.hypot(o.x-t.x,o.z-t.z)>.6)}));
  /** Those that stay in a picture taken from there: a light's or a sign's back is left out where it is in the way. */
  const staying=(e:Vec3,list:Box[])=>list.some(t=>t.back)?list.filter(t=>!t.back||!turnedAway(e,t)):list;
  const share=(e:Vec3,points:readonly Vec3[],by:readonly Box[])=>by.length?points.filter(p=>hidden(e,p,by)).length/points.length:0;
  /** Those of `list` that stand between the camera and what is within `r` of a point, or over it. */
  const before=(e:Vec3,p:Vec2,r:number,list:readonly Box[])=>{
    const dx=p.x-e.x,dz=p.z-e.z,n=Math.hypot(dx,dz)||1;
    return list.filter(t=>{const u=(t.x-e.x)*dx+(t.z-e.z)*dz;return u>-t.reach*n&&u<(n+r+t.reach)*n&&Math.abs((t.x-e.x)*dz-(t.z-e.z)*dx)<(r+t.reach)*n});
  };
  // (Whatever fills the picture near the camera, wherever it stands; of the learner's car and whoever is asked about, nothing.)
  const round=tall.filter(t=>!t.small||Math.hypot(t.x,t.z)>1&&Math.hypot(t.x-at.x,t.z-at.z)>1);
  // (Gone by, with a road to turn into: either may be left out where no picture holds both, at a price.)
  const loose=!!subject.gone&&!!into,must=loose?car:[...car,...user],extra:Vec3[]=[...(subject.meets?[subject.meets]:[]),...(subject.way??[])].map(p=>({x:p.x,y:0,z:p.z}));
  const others=(subject.also??[]).map(p=>({x:p.x,y:p.y,z:p.z,told:!!p.told})),turned:Vec3|null=into?{x:into.x,y:.3,z:into.z}:null;
  const large=usual.halfUp<usual.halfAcross?SEEN_WIDE:SEEN;
  const known=new Map<Vec2,Box[]>(),aside=(p:Vec2)=>known.get(p)??known.set(p,tall.filter(t=>!t.low&&!t.out&&Math.hypot(t.x-p.x,t.z-p.z)>.6&&Math.hypot(t.x,t.z)<Math.hypot(p.x,p.z)+25)).get(p)!;
  const intoCost=usual.halfUp<usual.halfAcross?INTO_COST_WIDE:INTO_COST;
  const ownWide=usual.halfUp<usual.halfAcross?OWN_WIDE.wide:OWN_WIDE.tall;
  const lenses=[...CLOSER,...WIDER.slice(1),...SMALL.lens].map(k=>closer(usual,k));
  /** What stands before the car, whoever is asked about and the road turned into, seen from there: its price (Infinity: no place for a
   * camera). The same however the camera there is turned, and whatever its lens. */
  const hides=(e:Eye):number=>{
    if(solid.some(t=>{const {c:u,s}=t,dx=e.x-t.x,dz=e.z-t.z;return Math.abs(dx*u+dz*s)<t.halfWidth+.6&&Math.abs(-dx*s+dz*u)<t.halfDepth+.6&&e.y<t.height&&e.y>t.from-.5}))return Infinity;
    // (Nor inside a bus standing behind, or up against it.)
    if(small.some(t=>{const {c:u,s}=t,dx=e.x-t.x,dz=e.z-t.z;return Math.abs(dx*u+dz*s)<t.halfWidth+AGAINST&&Math.abs(-dx*s+dz*u)<t.halfDepth+AGAINST&&e.y<t.height+AGAINST&&e.y>t.from-AGAINST}))return Infinity;
    if(car.filter((p,i)=>i%2===0&&hidden(e,{...p,y:.5},solid)).length>1||hidden(e,{x:0,y:1.2,z:0},solid))return Infinity;
    let c=0;
    // (Half behind the corner house is no better seen than behind it.)
    const house=before(e,at,hisReach,solid),posts=staying(e,before(e,CAR_AT,3,thin)),plates=staying(e,before(e,CAR_AT,3,small));
    let over=0;
    if(hidden(e,middle,house))over+=4;
    if(house.length)over+=share(e,covered,house)*USER_OVER.house+(sides.length?share(e,sides,house)*USER_OVER.corner:0);
    if(walls.length)over+=share(e,covered,before(e,at,wide,walls))*USER_OVER.wall;
    // (The corner of a house or its roof over the back of the car, or a garden wall.)
    c+=share(e,body,before(e,CAR_AT,3,[...solid,...walls]))*COVERED.wall;
    if(turned&&hidden(e,{...turned,y:1},solid))c+=1.5;
    for(const {t,by} of signs)if((e.x-t.x)*t.says!.x+(e.z-t.z)*t.says!.z>0)c+=share(e,[-.6,0,.6].map(k=>({x:t.x+Math.cos(t.heading)*t.halfWidth*k,y:(t.from+t.height)/2,z:t.z+Math.sin(t.heading)*t.halfWidth*k})),by)*SIGN_COST;
    // Signs, people and vehicles: not before the car or the one asked about, nor right in front of the camera. And posts.
    const plate=share(e,body,plates),post=posts.length?share(e,body,posts):0,whoBy=staying(e,before(e,at,hisReach,small)),whoPost=staying(e,before(e,at,wide,thin));
    if(plate)c+=Math.min(COVERED.most,COVERED.any+plate*COVERED.each);
    if(post)c+=Math.min(POST_OVER.most,POST_OVER.any+post*POST_OVER.each);
    if(whoBy.length){
      over+=(hidden(e,middle,whoBy)?2.5:0)+share(e,covered,whoBy)*USER_OVER.plate;
      const ends=sides.length?share(e,sides,whoBy):0;
      if(ends>USER_OVER.from)over+=USER_OVER.any+ends*USER_OVER.ends;
    }
    if(whoPost.length)over+=(hidden(e,middle,whoPost)?1.5:0)+share(e,covered,whoPost)*USER_OVER.post;
    // (The lamp itself, its own pole and head aside, and what is left out of the picture: `leaveOut`.)
    for(const p of others)if(p.told&&(e.z-p.z<FACED*Math.hypot(e.x-p.x,e.z-p.z)||hidden(e,p,aside(p))))c+=TOLD_COST;
    if(soft.length)c+=Math.min(LEFT_OUT.most,new Set([...before(e,CAR_AT,3,soft).filter(t=>body.some(p=>hidden(e,p,[t]))),...before(e,at,wide,soft).filter(t=>covered.some(p=>hidden(e,p,[t])))].map(t=>t.out)).size*LEFT_OUT.each);
    // (Where the next one would come from is a stretch of road: something before a part of it hides less.)
    return c+over*(subject.gone?.6:1);
  };
  // (Someone on foot, looked for again once the usual camera is known: `larger`, and what another may have against it at the most.)
  // (The mouth of the road turned into, once the usual camera has it behind a wall: `open`.)
  const mouth=mouthOf(subject.street??[]),houses=solid.filter(t=>!t.leaves),bulky=tall.filter(t=>!t.small||t.out),clear=new Map<Vec3,(boolean|undefined)[]>();
  /** Whether a part of it is behind no wall from there (worked out once for each place, and only where it is asked). */
  const inSight=(e:Vec3,i:number)=>{const known=clear.get(e)??clear.set(e,[]).get(e)!;return known[i]??=!hidden(e,mouth[i]!,between(e))},midway=mouth[mouth.length>>1],reach=Math.max(0,...mouth.map(p=>Math.hypot(p.x-midway!.x,p.z-midway!.z))),sorted=new Map<Vec3,Box[]>(),between=(e:Vec3)=>sorted.get(e)??sorted.set(e,before(e,midway!,reach,houses)).get(e)!;
  const mouthSeen=(e:Vec3,look:Vec3,lens:Lens,least=0)=>{
    const on=viewFrom(e,look,lens),there=mouth.flatMap((p,i)=>inside(on(p),free)?[i]:[]);
    return there.length<least*mouth.length?0:there.filter(i=>inSight(e,i)).length/mouth.length;
  };
  /** Looked for once more (`SMALL`): the lights that stay as they are, and what is left to try. */
  let tiny:{lights:Tall[];looks:number;tries:number}|null=null;
  const upright=tall.filter(t=>!t.low&&(t.thin||t.sign)),people=tall.filter(t=>t.small&&t.out&&t.halfDepth<.4&&t.from===0);
  const across=(e:Vec3,p:Vec2,ks:readonly number[],hs:readonly number[]):Vec3[]=>{const d=Math.hypot(p.x-e.x,p.z-e.z)||1;return ks.flatMap(k=>hs.map(y=>({x:p.x-(p.z-e.z)/d*k,y,z:p.z+(p.x-e.x)/d*k})))};
  /** Whether `leaveOut` takes it out of the picture for what it hides or how near it is (worked out once for each place). */
  const goneBy=new Map<Vec3,Map<Box,boolean>>(),gone=(e:Vec3,t:Box):boolean=>{
    if(!t.out&&!(t.back&&turnedAway(e,t)))return false;
    const by=goneBy.get(e)??goneBy.set(e,new Map()).get(e)!,known=by.get(t);if(known!==undefined)return known;
    const now=distanceTo(e,t)<(t.out?CUT_BY:LIGHT_BACK.near)||[...OUTLINE,...across(e,at,[-.7,0,.7],[.28,.85,1.42])].some(p=>hidden(e,p,[t]));
    by.set(t,now);return now;
  };
  /** What stands before whoever is asked about, and before each of the crowd (the same however the camera there is turned). */
  const veils=new Map<Vec3,{him:boolean;them:Map<Box,boolean>}>(),veiled=(e:Vec3)=>veils.get(e)??veils.set(e,{him:upright.some(t=>hidden(e,{x:at.x,y:1,z:at.z},[{...t,halfWidth:t.halfWidth+.4,halfDepth:t.halfDepth+.4,reach:t.reach+.6}])&&!gone(e,t)&&across(e,at,[-.25,-.12,0,.12,.25],[.2,.6,1,1.4,1.7]).some(p=>hidden(e,p,[t]))),them:new Map()}).get(e)!;
  const screen:Free={left:-1,right:1,bottom:-1,top:1};
  /** What the picture has against it by `TIDY` (Infinity: not to be taken). */
  const untidy=(e:Vec3,look:Vec3,lens:Lens):number=>{
    const on=viewFrom(e,look,lens),wide=Math.tan(lens.halfAcross)*(free.right-free.left);
    // (Left out for its width, `TAKES`: only in the part nothing is over.)
    for(const t of upright){const d=Math.hypot(t.x-e.x,t.z-e.z);if(d>TIDY.near)continue;const seen=POST_AT.filter(y=>y<=t.height).map(y=>on({x:t.x,y,z:t.z}));
      if(seen.some(q=>inside(q,screen))&&!gone(e,t)&&!(t.out&&t.halfWidth*2/(d*wide)>(t.halfWidth>.2?TAKES.trunk:TAKES.post)&&seen.some(q=>inside(q,free))))return Infinity}
    const by=veiled(e);if(by.him)return Infinity;
    let c=0;
    for(const t of people){
      const d=Math.hypot(t.x-e.x,t.z-e.z);if(d>TIDY.within||d<CUT_BY||Math.hypot(t.x-at.x,t.z-at.z)<1)continue;
      const shows=across(e,t,[-.2,.2],[.05,.9,1.7]).map(p=>inside(on(p),screen)),some=shows.some(Boolean);if(!some||gone(e,t))continue;
      if(d<TIDY.by&&shows.includes(false))c+=TIDY.cut;
      let veil=by.them.get(t);if(veil===undefined)by.them.set(t,veil=across(e,t,[-.2,0,.2],[.4,1,1.6]).some(p=>hidden(e,p,upright.filter(o=>Math.hypot(o.x-e.x,o.z-e.z)<d&&!gone(e,o)))));
      if(veil)c+=TIDY.behind;
    }
    return c;
  };
  const lights=tall.filter(t=>t.small&&!t.sign&&t.faces?.length);
  /** Whether a light's head is whole in the picture from there, its lamps to be read and nothing that stays before it. */
  const reads=({from:{e},shot,lens}:Sight,t:Tall):boolean=>{
    if(!showsLamps(e,t))return false;
    const on=viewFrom(e,shot.look,lens),d=Math.hypot(t.x-e.x,t.z-e.z)||1,x=-(t.z-e.z)/d*LIGHT_HEAD.half,z=(t.x-e.x)/d*LIGHT_HEAD.half;
    return [LIGHT_HEAD.foot,LIGHT_HEAD.top].every(y=>[-1,1].every(k=>inside(on({x:t.x+x*k,y,z:t.z+z*k}),free)))
      &&!hidden(e,{x:t.x,y:(LIGHT_HEAD.foot+LIGHT_HEAD.top)/2,z:t.z},aside(t));
  };
  let open:{shot:Shot;least:number;fits:(f:Sight)=>boolean;sees:(f:Sight)=>boolean;tries:number;looks:number}|null=null,larger=false,within=Infinity,filled=Infinity,posts=Infinity,skyFrom=-Infinity,size=0,fill=0,sky=0;
  const cost=(base:number,from:{e:Eye;hides?:number},look:Vec3,lens:Lens,most:number):number=>{
    const e=from.e;
    if(base+(from.hides??0)>=most)return Infinity;
    const on=viewFrom(e,look,lens),seen:Array<{x:number;y:number}|null>=[];
    for(const p of must){const q=on(p);if(!inside(q,free,ROOM))return Infinity;seen.push(q)}
    const own=seen.slice(0,car.length) as Array<{x:number;y:number}>,left=Math.min(...own.map(q=>q.x)),right=Math.max(...own.map(q=>q.x)),bottom=Math.min(...own.map(q=>q.y)),roof=Math.max(...own.map(q=>q.y));
    let c=base+Math.max(0,Math.min(right-left,1.6*(roof-bottom)*Math.tan(lens.halfUp)/Math.tan(lens.halfAcross))-CAR_WIDE)*CAR_WIDE_COST;
    c+=OWN_COST*Math.max(0,ownWide*2/(right-left)-1);
    // (The sky line in the picture, under the buttons along the top.)
    const line=(look.y-e.y)/(Math.hypot(look.x-e.x,look.z-e.z)||1);
    sky=(free.top+line/Math.tan(lens.halfUp))/(free.top-free.bottom);
    if(sky<skyFrom)return Infinity;
    if(sky<SKY)c+=(SKY-sky)*SKY_COST;
    if(loose&&!inside(on(middle),free))c+=GONE_COST;
    // How large it is: too small to make out costs.
    const f=Math.hypot(look.x-e.x,look.z-e.z)||1,depth=((at.x-e.x)*(look.x-e.x)+(at.z-e.z)*(look.z-e.z))/f;
    const less=Math.max(0,large*(larger?FOOT.big:1)/((top-foot)/Math.max(1,depth)/Math.tan(lens.halfAcross))-1);
    size=SEEN_COST*(larger?FOOT.cost:1)*Math.min(3.5,less)+(subject.up||subject.gone?0:TINY_COST*Math.min(1.5,Math.max(0,less-TINY)));
    c+=size;
    if(turned){const q=on(turned);if(!inside(q,free))c+=intoCost}
    for(const p of whole)if(!inside(on(p),free))c+=CUT_COST;
    for(const p of others)if(!inside(on(p),free))c+=p.told?TOLD_COST:.8;
    if(extra.length)c+=extra.filter(p=>!inside(on(p),free)).length/extra.length*1.5;
    if(c>=most)return Infinity;
    if(open&&!open.sees({from,shot:{look},lens})||tiny&&!tiny.lights.every(t=>reads({from,shot:{look},lens},t)))return Infinity;
    if(from.hides===undefined)from.hides=hides(e);
    c+=from.hides;
    if(tiny&&c<most)c+=untidy(e,look,lens);
    if(c>=most)return Infinity;
    // Behind the learner's own car: not seen.
    const mid=on(middle),low=on({x:at.x,y:foot,z:at.z});
    if([mid,low].some(q=>q&&q.x>left-BESIDE&&q.x<right+BESIDE&&q.y>bottom&&q.y<roof+BESIDE))c+=6;
    if(mid&&inside(mid,free))c+=Math.max(0,EDGE-Math.min(mid.x-free.left,free.right-mid.x))*EDGE_COST;
    if(c>=most)return Infinity;
    if(thin.length)c+=thin.reduce((s,t)=>{if(t.low)return s;const d=Math.hypot(t.x-e.x,t.z-e.z);if(d<AT_LENS&&e.y<t.height+1)return s+4;return d<NEAR_POST&&POST_AT.some(y=>y<=t.height&&inside(on({x:t.x,y,z:t.z}),free))?s+NEAR_POST_COST*Math.min(1,(NEAR_POST-d)/6):s},0);
    if(small.length)c+=small.filter(t=>{const d=Math.hypot(t.x-e.x,t.z-e.z);if(d>NEAR_LENS+Math.max(t.halfWidth,t.halfDepth))return false;const q=on({x:t.x,y:(t.from+t.height)/2,z:t.z});return !!q&&Math.abs(q.x)<1.25&&q.y<free.top&&q.y>free.bottom-.6}).length*1.5;
    if(c>=most)return Infinity;
    // (Told apart by what fills them, the dearest thing to work out: so many of them, the likeliest first.)
    if(c-base-size>within||(open??tiny)&&--(open??tiny)!.tries<0)return Infinity;
    fill=fillCost(fills(e,look,lens,free,round,bare,Math.min(most-c,filled,within+base+size-c)));c+=fill;
    return c-base-size>within||fill>filled||(larger||open)&&postsAcross(e,look,lens)>posts?Infinity:c;
  };
  /** How much of the free part's width the posts in it take: quick, for every camera tried. */
  const postsAcross=(e:Vec3,look:Vec3,lens:Lens):number=>{
    const on=viewFrom(e,look,lens),f=Math.hypot(look.x-e.x,look.z-e.z)||1;
    return tall.reduce((sum,t)=>{
      const depth=((t.x-e.x)*(look.x-e.x)+(t.z-e.z)*(look.z-e.z))/f,q=t.thin&&!t.low&&depth>.5?on({x:t.x,y:Math.min(t.height,e.y),z:t.z}):null;
      return q&&q.x>free.left&&q.x<free.right?sum+2*t.halfWidth/(depth*Math.tan(lens.halfAcross)*(free.right-free.left)):sum;
    },0);
  };
  /** How much of the free part the posts in it take, and how high who is asked about is in it (of half the picture's height). */
  const postsIn=({shot,lens,from}:Found):number=>fillsPosts(from.e,shot.look,lens,free,tall);
  const highIn=({shot,lens,from}:Sight):number=>{const on=viewFrom(from.e,shot.look,lens);return (on({x:at.x,y:top,z:at.z})?.y??0)-(on({x:at.x,y:foot,z:at.z})?.y??0)};
  // The free part of the picture as angles from its middle, for each lens.
  const parts=lenses.map(lens=>{
    const tanX=Math.tan(lens.halfAcross),tanY=Math.tan(lens.halfUp);
    return {lens,left:Math.atan((free.left+ROOM)*tanX),right:Math.atan((free.right-ROOM)*tanX),bottom:Math.atan((free.bottom+ROOM)*tanY),top:Math.atan((free.top-ROOM)*tanY),want:Math.atan((free.top-(free.top-free.bottom)*.2)*tanY)};
  });
  /** A place for a camera: what is the same for every lens and way of turning it there. */
  interface From{e:Eye;hides?:number;to:number;l:number;r:number;wl:number;wr:number;t:number|null}
  const places=new Map<number,From>();
  const placeOf=(id:number,yaw:number,pitch:number,back:number):From=>{
    const known=places.get(id);if(known)return known;
    // (Angles from straight at the car; the road turned into, where it fits with them.)
    const e=eyeAt(yaw,pitch,back),to=Math.atan2(-e.x,e.z),angle=(p:Vec3)=>{const a=Math.atan2(p.x-e.x,-(p.z-e.z))-to;return Math.atan2(Math.sin(a),Math.cos(a))};
    const sides=must.map(angle),l=Math.min(...sides),r=Math.max(...sides),spread=loose?user.map(angle):[],from={e,to,l,r,wl:Math.min(l,...spread),wr:Math.max(r,...spread),t:turned?angle(turned):null};
    places.set(id,from);return from;
  };
  // (The nearest to the place's own framing first: most of the rest then cost more before anything is worked out.)
  interface Sight{shot:{look:Vec3};from:{e:Eye};lens:Lens}
  interface Found{cost:number;against:number;shot:Shot;base:number;from:From;lens:Lens}
  let best:Found|null=null;
  const search=(first:Found|null)=>{
    best=first;
    for(const {base,turn,pitch,back,k,id} of cameras(!!subject.up,frame.high??LOW,!!open,!!tiny)){
    const left=open??tiny;
    if(best&&base>=best.cost||left&&(left.tries<=0||left.looks<=0))break;
    const yaw=((frame.yaw+turn+540)%360)-180;
    // (Near the usual one.)
    if(open&&(Math.abs((yaw-open.shot.yaw+540)%360-180)>MOUTH.swing||back>open.shot.back*MOUTH.further))continue;
    const from=placeOf(id,yaw,pitch,back),{e,to,l,r,wl,wr,t}=from,part=parts[k]!;
    if(best&&base+(from.hides??0)>=best.cost)continue;
    // Turned so that both fit across, the pair in the middle of the free part.
    const fit=(l:number,r:number)=>{const least=r-part.right,most=l-part.left;return least>most||r-l>Math.PI*.9?null:{at:(least+most)/2,room:(most-least)/2}};
    // (Not all of them: whoever is asked about, or where they would come from, before the road turned into.)
    const heading=(t===null?null:fit(Math.min(wl,t),Math.max(wr,t)))??(loose?fit(wl,wr)??(t===null?null:fit(Math.min(l,t),Math.max(r,t))):null)??fit(l,r);
    if(heading===null)continue;
    // (Turned a little to either side of that too, where all still fit: a post or a wall is then out of the picture.)
    for(const pan of PANS){
      if(pan&&(heading.room<PAN_ROOM||best&&base+PAN_COST+(from.hides??0)>=best.cost))continue;
      const facing=to+heading.at+pan*heading.room,sin=Math.sin(facing),cos=Math.cos(facing);
      // Tilted so that both fit up and down, with the sky line in the picture a little under the top where it can be.
      let lowest=Infinity,highest=-Infinity;
      for(const p of must){const f=(p.x-e.x)*sin-(p.z-e.z)*cos,rise=f>.1?Math.atan2(p.y-e.y,f):-1.4;lowest=Math.min(lowest,rise);highest=Math.max(highest,rise)}
      const flattest=part.bottom-lowest,steepest=part.top-highest;
      if(flattest>steepest)continue;
      const down=Math.max(flattest,Math.min(steepest,part.want));
      const reach=Math.hypot(e.x,e.z),look={x:e.x+sin*reach,y:e.y-Math.tan(down)*reach,z:e.z-cos*reach};
      if(open&&!open.fits({from,shot:{look},lens:part.lens}))continue;
      if(left)left.looks--;
      const sees=open?mouthSeen(e,look,part.lens,open.least):1;
      if(open&&sees<open.least)continue;
      const asked=base+(pan?PAN_COST:0)+MOUTH.cost*(1-sees),c=cost(asked,from,look,part.lens,best?.cost??Infinity);
      if(Number.isFinite(c)&&(!best||c<best.cost))best={cost:c,against:c-asked-size,shot:{yaw,pitch,back,look,...(k?{halfAcross:part.lens.halfAcross}:{})},base:base+(pan?PAN_COST:0),from,lens:part.lens};
    }
    }
    return best as Found|null;
  };
  const usually=search(null);
  /** The usual camera, or where a wall there covers the road turned into, one that sees in. */
  const seesIn=(was:Found):Shot=>{
    if(!mouth.length||Math.hypot(subject.street![0]!.x,subject.street![0]!.z)>MOUTH.near||mouth.filter((_,i)=>inSight(was.from.e,i)).length>=mouth.length*(1-MOUTH.covered))return was.shot;
    /** How large the learner's car is, how wide, how high whoever is asked about is, and how much of them is out of it. */
    const has=(f:Sight)=>{
      const on=viewFrom(f.from.e,f.shot.look,f.lens),x=car.map(p=>on(p)?.x??0),y=car.map(p=>on(p)?.y??0),wide=Math.max(...x)-Math.min(...x);
      return {own:Math.sqrt(wide*(Math.max(...y)-Math.min(...y))),wide,high:highIn(f),out:heads.filter(p=>!inside(on(p),free)).length};
    };
    /** How much of the road the next one comes along, and of the way from the right at a roundabout, is not to be seen; how much of
     * that, of the car and of whoever is asked about is behind something, and how many posts are cut open. */
    const hides=(f:Sight)=>{
      const {e}=f.from,on=viewFrom(e,f.shot.look,f.lens),out=(p:Vec3)=>!inside(on(p),free);
      return [...[along,right].map(ps=>ps.filter(p=>out(p)||hidden(e,p,solid)).length),along.filter(p=>!out(p)&&hidden(e,p,bulky)).length,...stands(e)];
    };
    // (The same however the camera there is turned: the car, whoever is asked about, and the posts so near that they are cut open.)
    const behindIt=new Map<Vec3,number[]>(),stands=(e:Vec3)=>{
      const known=behindIt.get(e);if(known)return known;
      const by=before(e,CAR_AT,3,tall),him=subject.gone||subject.up?[]:before(e,at,hisReach,round.filter(t=>t.small||t.thin)),shows=[...body.map(p=>hidden(e,p,by)),...[...covered,...sides].map(p=>hidden(e,p,him))];
      const now=[shows.slice(0,body.length).filter(Boolean).length,shows.slice(body.length).filter(Boolean).length,
        tall.filter(t=>(t.thin||t.out)&&!t.low&&Math.hypot(Math.max(0,Math.hypot(t.x-e.x,t.z-e.z)-Math.max(t.halfWidth,t.halfDepth)),Math.max(0,(t.from??0)-e.y,e.y-t.height))<MOUTH.cut).length];
      behindIt.set(e,now);return now;
    };
    const m=subject.meets,heads=[middle,...user,...(m?[{...m,y:0}]:[])],along=m?[0,.17,.33,.5,.67,.83].map(k=>({x:at.x+(m.x-at.x)*k,y:.6,z:at.z+(m.z-at.z)*k})):[],right=(subject.right??[]).map(p=>({x:p.x,y:.6,z:p.z}));
    const a=has(was),hid=hides(was),[own,high]=subject.gone?[Math.min(a.own*MOUTH.least,MOUTH.large),MOUTH.least]:[a.own*MOUTH.coming,MOUTH.him];
    const fits=(f:Sight)=>{const b=has(f);return b.out<=a.out&&b.own>=own&&b.high>=a.high*high&&b.wide>=Math.min(a.wide,MOUTH.wide)},sees=(f:Sight)=>hides(f).every((n,i)=>n<=hid[i]!);
    larger=false;within=filled=posts=Infinity;skyFrom=-Infinity;open=null;fill=0;
    // (What there is against the usual one.)
    const price=cost(was.base,was.from,was.shot.look,was.lens,Infinity)-was.base-size;
    within=price+MOUTH.spare;filled=fill+MOUTH.filled;skyFrom=Math.min(MOUTH.sky,sky);posts=Math.max(MOUTH.posts,postsAcross(was.from.e,was.shot.look,was.lens));
    open={shot:was.shot,least:Math.max(MOUTH.seen,mouthSeen(was.from.e,was.shot.look,was.lens)+MOUTH.more),fits,sees,tries:MOUTH.tries,looks:MOUTH.looks};
    return search(null)?.shot??was.shot;
  };
  if(!usually)return null;
  if(!subject.foot||subject.gone)return seesIn(usually);
  larger=true;
  // (The usual one is where it starts from, at its price for someone on foot.)
  fill=0;
  const first={...usually,cost:cost(usually.base,usually.from,usually.shot.look,usually.lens,Infinity)};
  within=usually.against+FOOT.spare;filled=fill+FOOT.fill;skyFrom=Math.min(FOOT.sky,sky);posts=Math.max(FOOT.across,postsAcross(usually.from.e,usually.shot.look,usually.lens));
  const found=search(first)??usually;
  const now=found.shot!==usually.shot&&(highIn(found)<highIn(usually)*FOOT.least||postsIn(found)>Math.max(FOOT.posts,postsIn(usually)))?usually:found;
  if(highIn(now)*Math.tan(now.lens.halfUp)/Math.tan(now.lens.halfAcross)<large*SMALL.under){
    within=filled=posts=Infinity;skyFrom=-Infinity;fill=0;
    // (Without what `TIDY` has against it: one person cut or hidden there is no leave for another here.)
    const from={...now,cost:cost(now.base,now.from,now.shot.look,now.lens,Infinity)};
    within=from.cost-now.base-size+SMALL.spare;filled=fill+SMALL.fill;skyFrom=Math.min(SMALL.sky,sky);posts=Math.max(SMALL.across,postsAcross(now.from.e,now.shot.look,now.lens));
    tiny={lights:lights.filter(t=>reads(now,t)),looks:SMALL.looks,tries:SMALL.tries};
    const near=search(from)??now;tiny=null;
    if(near.shot!==now.shot&&highIn(near)>=highIn(now)*SMALL.least&&postsIn(near)<=Math.max(SMALL.posts,postsIn(now)))return near.shot;
  }
  return seesIn(now);
}

/** Every camera tried, the nearest to a place's own framing first: how far round from it, how high, how far back and with which lens, and
 * what moving there costs. (The same for every question of a kind: worked out once.) */
interface Camera{base:number;turn:number;pitch:number;back:number;k:number;id:number}
const lists=new Map<string,Camera[]>();
function cameras(up:boolean,high:number,wide=false,small=false):Camera[]{
  const key=`${up} ${high} ${wide} ${small}`,known=lists.get(key);if(known)return known;
  const all:Camera[]=[];let id=small?1e5:0;
  // (Drawn closer, further back is no smaller: it costs less.)
  for(const turn of small?[...TURNS,...SMALL.turns]:TURNS)for(const pitch of small?[...SMALL.pitch,...PITCHES]:PITCHES)for(const back of BACKS){
    if(small)SMALL.lens.forEach((_,n)=>all.push({base:Math.abs(turn)/(up?22:45)+Math.abs(pitch-high)/14+(back-BACKS[0]!)/7+SMALL.lensCost[n]!,turn,pitch,back,k:CLOSER.length+WIDER.length-1+n,id}));
    (wide?WIDER:CLOSER).forEach((_,n)=>{const k=wide&&n?CLOSER.length+n-1:n;all.push({base:Math.abs(turn)/(up?22:45)+Math.abs(pitch-high)/14+(back-BACKS[0]!)/(k&&!wide?7:3.5)+(wide?WIDER_COST:CLOSER_COST)[n]!,turn,pitch,back,k,id})});
    id++;
  }
  lists.set(key,all.sort((a,b)=>a.base-b.base));
  return all;
}

/** What is left out of the picture: something nearer the camera than the car and over the car, whoever is asked about or the road the next one comes along (a post: this many
 * points of it); or that takes this much of the free part (a crown or a person: of all of it; a post or a
 * trunk: of its width). */
const ON_ROAD=2,TAKES={crown:.06,person:.03,post:.018,trunk:.03},OUT_RAYS=[30,16] as const;
/** Nearer the camera than this (metres) it is cut open by the near plane (app/nearPlane.ts) or as good as on the lens, whatever it hides. */
const CUT_BY=2.4;
/** The back of a traffic light or a sign: left out this near the camera (metres), or where it takes this much of the picture; and wherever it is over the
 * car or the one asked about (Knaresborough 2, York Road). */
const LIGHT_BACK={near:6,takes:.02};
/** Whether any lamps on a traffic light's pole can be read from the camera: not from behind, nor from nearly beside or above, under their hoods
 * (Brentwood 1, the High Street: two heads back to back right under the camera). */
export const showsLamps=(e:Vec3,t:Pick<Tall,'x'|'z'|'faces'>):boolean=>(t.faces??[]).some(f=>(f.x*(e.x-t.x)+f.z*(e.z-t.z))/(Math.hypot(e.x-t.x,e.y-LAMPS_AT,e.z-t.z)||1)>LAMPS_SEEN);
const LAMPS_AT=2.55,LAMPS_SEEN=.42;
/** Whether a light or a sign has only its back to the camera (a sign: or its edge), and so nothing to say in the picture. */
export const turnedAway=(e:Vec3,t:Pick<Tall,'x'|'z'|'faces'|'sign'>):boolean=>!!t.faces?.length&&(t.sign?t.faces.every(f=>f.x*(e.x-t.x)+f.z*(e.z-t.z)<=SIGN_SEEN*Math.hypot(e.x-t.x,e.z-t.z)):!showsLamps(e,t));
const SIGN_SEEN=.1;
/** From the camera to the nearest of something (metres). */
const distanceTo=(e:Vec3,t:Tall)=>Math.hypot(Math.max(0,Math.hypot(t.x-e.x,t.z-e.z)-Math.max(t.halfWidth,t.halfDepth)),Math.max(0,t.from-e.y,e.y-t.height));
/**
 * What the picture is better without, once no camera is without it: the trees, lamp posts, poles and people of the crowd standing between the
 * camera and what the question shows, by the names they are drawn as (`Tall.out`). For a picture that stands still.
 */
export function leaveOut(shot:Shot,subject:Subject,free:Free,usual:Lens,tall:readonly Tall[]):Set<string>{
  const e=shotEye(shot),lens=lensOf(shot,usual),on=viewFrom(e,shot.look,lens),{at,meets}=subject,[foot,top]=subject.up??[.1,1.6],far=Math.hypot(at.x,at.z)||1,wide=subject.up?.3:.7,car=Math.hypot(e.x,e.z);
  const boxes=tall.map(boxOf),may=boxes.filter(t=>t.out),out=new Set<string>();
  const user:Vec3[]=[-1,0,1].flatMap(k=>[.12,.5,.88].map(h=>({x:at.x-at.z/far*wide*k,y:foot+(top-foot)*h,z:at.z+at.x/far*wide*k})));
  // (And a light whose colour the question says.)
  const lamps:Vec3[]=(subject.also??[]).filter(p=>p.told).map(p=>({x:p.x,y:p.y,z:p.z})).filter(p=>inside(on(p),free));
  const road:Vec3[]=meets?[0,.17,.33,.5,.67,.83].map(k=>({x:at.x+(meets.x-at.x)*k,y:.6,z:at.z+(meets.z-at.z)*k})).filter(p=>inside(on(p),free)):[];
  const covers=(t:Box)=>[...OUTLINE,...user,...lamps].some(p=>hidden(e,p,[t]));
  // (Nobody at the very place asked about: it may be them.)
  for(const t of may){
    if(out.has(t.out!)||t.small&&Math.hypot(t.x-at.x,t.z-at.z)<1)continue;
    if(distanceTo(e,t)<CUT_BY||covers(t)||road.filter(p=>hidden(e,p,[t])).length>=(t.thin?ON_ROAD:1))out.add(t.out!);
  }
  // (Never one asked about, nor one that shows its lamps or its face.)
  const backs=boxes.filter(t=>t.back&&Math.hypot(t.x-at.x,t.z-at.z)>1&&turnedAway(e,t));
  for(const t of backs)if(distanceTo(e,t)<LIGHT_BACK.near||covers(t))out.add(t.back!);
  const near=may.filter(t=>!out.has(t.out!)&&Math.hypot(t.x-e.x,t.z-e.z)<car);
  if(!near.length&&!backs.some(t=>!out.has(t.back!)&&Math.hypot(t.x-e.x,t.z-e.z)<car))return out;
  const tanX=Math.tan(lens.halfAcross),tanY=Math.tan(lens.halfUp);
  for(const t of near)if(t.thin&&t.halfWidth*2/(Math.hypot(t.x-e.x,t.z-e.z)*tanX*(free.right-free.left))>(t.halfWidth>.2?TAKES.trunk:TAKES.post)&&POST_AT.some(y=>y<=t.height&&inside(on({x:t.x,y,z:t.z}),free)))out.add(t.out!);
  // How much of the free part each takes, in front of everything else.
  const f={x:shot.look.x-e.x,y:shot.look.y-e.y,z:shot.look.z-e.z},n=Math.hypot(f.x,f.y,f.z),flat=Math.hypot(f.x,f.z)||1e-9,sin=f.y/n,cos=flat/n,[across,up]=OUT_RAYS,takes=new Map<Box,number>(),before=boxes.filter(t=>Math.hypot(t.x-e.x,t.z-e.z)-t.reach<car);
  for(let i=0;i<across;i++)for(let j=0;j<up;j++){
    const X=(free.left+(free.right-free.left)*(i+.5)/across)*tanX,Y=(free.bottom+(free.top-free.bottom)*(j+.5)/up)*tanY,m=Math.sqrt(1+X*X+Y*Y);
    const dx=(f.x/n-f.z/flat*X-f.x/flat*sin*Y)/m,dy=(f.y/n+cos*Y)/m,dz=(f.z/n+f.x/flat*X-f.z/flat*sin*Y)/m;
    let d=dy<0?-e.y/dy:Infinity,what:Box|null=null;
    for(const t of before){const k=along(e,dx,dy,dz,t);if(k<d){d=k;what=t}}
    if(what)takes.set(what,(takes.get(what)??0)+1/across/up);
  }
  for(const t of near)if((takes.get(t)??0)>=(t.leaves?TAKES.crown:t.small?TAKES.person:t.thin?TAKES.post:Infinity))out.add(t.out!);
  for(const t of backs)if((takes.get(t)??0)>=LIGHT_BACK.takes)out.add(t.back!);
  return out;
}
