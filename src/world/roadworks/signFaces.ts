/**
 * The faces of the signs at roadworks, drawn after the Traffic Signs Regulations (diagrams 7001, 610, 645, 7011.1), whose drawings are under
 * the Open Government Licence; and the plastics' own look. One picture for all of them.
 */

export interface Region{u0:number;v0:number;u1:number;v1:number}
export const WIDTH=1024,HEIGHT=512;
type Draw=(c:CanvasRenderingContext2D,w:number,h:number)=>void;
interface Face{x:number;y:number;w:number;h:number;draw:Draw}

const RED='#c8102e',BLUE='#0b4ea2',WHITE='#f7f7f4',BLACK='#121212';

/** Road works ahead (7001): a man digging, in a red-bordered triangle. The triangle fills the face's width, its foot along the bottom. */
const roadWorks:Draw=(c,w,h)=>{
  const tri=(k:number)=>{
    // (Shrunk about the triangle's own middle, two thirds down; corners rounded.)
    const top=h*.03,foot=h*.97,cy=top+(foot-top)*2/3,p=[[w/2,top],[w*.985,foot],[w*.015,foot]].map(([x,y])=>[w/2+(x!-w/2)*k,cy+(y!-cy)*k] as const),r=w*.05*k;
    c.beginPath();c.moveTo((p[0]![0]+p[2]![0])/2,(p[0]![1]+p[2]![1])/2);
    for(let i=0;i<3;i++)c.arcTo(p[i]![0],p[i]![1],p[(i+1)%3]![0],p[(i+1)%3]![1],r);
    c.closePath();c.fill();
  };
  c.fillStyle='#8f9496';c.fillRect(0,0,w,h);
  c.fillStyle=RED;tri(1);c.fillStyle=WHITE;tri(.68);
  c.save();c.translate(w*.5,h*.65);c.scale(w/256,w/256);
  c.fillStyle=c.strokeStyle=BLACK;c.lineCap='round';c.lineJoin='round';
  const line=(width:number,...p:Array<readonly [number,number]>)=>{c.lineWidth=width;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
  // His head, back bent over the shovel, legs apart; the shovel into the heap on the right.
  c.beginPath();c.arc(-3,-47,9,0,Math.PI*2);c.fill();
  line(17,[-13,-28],[-22,-4]);
  line(11,[-20,0],[-8,20],[-16,43]);line(11,[-24,0],[-33,20],[-46,43]);
  line(8,[-9,-28],[6,-10],[17,-4]);line(8,[-14,-24],[-6,-3],[2,-1]);
  line(5,[-10,-10],[37,23]);
  c.beginPath();c.moveTo(29,24);c.lineTo(40,14);c.lineTo(48,30);c.lineTo(38,33);c.closePath();c.fill();
  c.beginPath();c.moveTo(13,47);c.quadraticCurveTo(26,24,41,25);c.quadraticCurveTo(57,28,66,47);c.closePath();c.fill();
  c.restore();
};
/** Keep right (610, its arrow to the right): a white arrow down to the right on a blue disc. Keep left is the same turned over. */
const keepRight:Draw=(c,w,h)=>{
  const R=w/2;
  c.fillStyle='#8f9496';c.fillRect(0,0,w,h);
  c.fillStyle=WHITE;c.beginPath();c.arc(R,R,R-1,0,Math.PI*2);c.fill();
  c.fillStyle=BLUE;c.beginPath();c.arc(R,R,R*.95,0,Math.PI*2);c.fill();
  c.save();c.translate(R,R);c.rotate(-Math.PI/4);c.fillStyle=WHITE;
  const L=R*.66,t=R*.125,head=R*.36;
  c.fillRect(-t,-L,2*t,2*L-head*.8);
  c.beginPath();c.moveTo(-head,L-head*1.15);c.lineTo(head,L-head*1.15);c.lineTo(0,L+head*.1);c.closePath();c.fill();
  c.restore();
};
const words=(c:CanvasRenderingContext2D,text:string,x:number,y:number,size:number,most:number)=>{
  c.font=`700 ${size}px "Transport","Helvetica Neue",Arial,sans-serif`;c.fillText(text,x,y,most);
};
/** The end of the works (645). */
const end:Draw=(c,w,h)=>{
  c.fillStyle=WHITE;c.fillRect(0,0,w,h);
  c.strokeStyle=BLACK;c.lineWidth=h*.05;c.strokeRect(h*.06,h*.06,w-h*.12,h-h*.12);
  c.fillStyle=BLACK;c.textAlign='center';c.textBaseline='middle';words(c,'End',w/2,h*.53,h*.58,w*.8);
};
/** At temporary lights (7011.1): where to wait. */
const waitHere:Draw=(c,w,h)=>{
  c.fillStyle=WHITE;c.fillRect(0,0,w,h);c.fillStyle=RED;c.fillRect(w*.025,w*.025,w*.95,h-w*.05);
  c.fillStyle=WHITE;c.textAlign='center';c.textBaseline='middle';
  ['WHEN RED','LIGHT SHOWS','WAIT HERE'].forEach((t,i)=>words(c,t,w/2,h*(.2+.3*i),h*.21,w*.88));
};
/** The reflective board along the top of a barrier: red and white. */
const board:Draw=(c,w,h)=>{
  const n=8;
  for(let i=0;i<n;i++){c.fillStyle=i%2?'#f1f0ec':'#d3202c';c.fillRect(w*i/n,0,w/n+1,h)}
  scuffs(c,w,h,46);
};
let seed=7;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
/** Used plastic: scratches, rubbed corners, road dirt towards the foot. */
function scuffs(c:CanvasRenderingContext2D,w:number,h:number,n:number){
  for(let i=0;i<n;i++){
    const x=rand()*w,y=rand()*h,l=4+rand()*22,a=(rand()-.5)*.9;
    c.strokeStyle=rand()<.55?`rgba(50,42,36,${.1+rand()*.22})`:`rgba(255,250,240,${.1+rand()*.2})`;c.lineWidth=.6+rand()*1.7;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke();
  }
}
/** Coloured plastic takes its colour from the shape: this is only its wear, over white. */
const plastic:Draw=(c,w,h)=>{
  c.fillStyle='#fff';c.fillRect(0,0,w,h);
  const g=c.createLinearGradient(0,h*.45,0,h);g.addColorStop(0,'rgba(90,76,62,0)');g.addColorStop(1,'rgba(90,76,62,.5)');
  c.fillStyle=g;c.fillRect(0,0,w,h);scuffs(c,w,h,70);
};
/** Dug ground: soil, stones and broken road. */
const earth:Draw=(c,w,h)=>{
  c.fillStyle='#8a7560';c.fillRect(0,0,w,h);
  for(let i=0;i<900;i++){
    const r=.6+rand()*rand()*5,k=rand();
    c.fillStyle=k<.4?`rgba(58,45,34,${.25+rand()*.4})`:k<.75?`rgba(176,154,126,${.25+rand()*.45})`:`rgba(120,118,114,${.4+rand()*.4})`;
    c.beginPath();c.ellipse(rand()*w,rand()*h,r,r*(.5+rand()*.5),rand()*3,0,Math.PI*2);c.fill();
  }
};

const FACES={
  'road-works':{x:0,y:0,w:256,h:226,draw:roadWorks},
  'keep-right':{x:260,y:0,w:224,h:224,draw:keepRight},
  end:{x:488,y:0,w:256,h:120,draw:end},
  'wait-here':{x:748,y:0,w:272,h:190,draw:waitHere},
  board:{x:488,y:124,w:256,h:60,draw:board},
  plastic:{x:0,y:232,w:256,h:276,draw:plastic},
  earth:{x:260,y:232,w:380,h:276,draw:earth}
} satisfies Record<string,Face>;
export type FaceName=keyof typeof FACES;
/** Where each is in the picture (a hair inside its edges); and a plain white spot, for what has only a colour. */
export const REGION=Object.fromEntries(Object.entries(FACES).map(([k,f])=>[k,{u0:(f.x+1.5)/WIDTH,u1:(f.x+f.w-1.5)/WIDTH,v0:1-(f.y+f.h-1.5)/HEIGHT,v1:1-(f.y+1.5)/HEIGHT}])) as Record<FaceName,Region>;
export const PLAIN:[number,number]=[900/WIDTH,1-400/HEIGHT];
export function drawFaces(c:CanvasRenderingContext2D):void{
  seed=7;c.fillStyle='#fff';c.fillRect(0,0,WIDTH,HEIGHT);
  for(const f of Object.values(FACES) as Face[]){c.save();c.translate(f.x,f.y);c.beginPath();c.rect(0,0,f.w,f.h);c.clip();f.draw(c,f.w,f.h);c.restore()}
}
