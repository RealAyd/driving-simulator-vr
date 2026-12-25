import type {Color3} from '../engine/babylon';

/** How a sky looks (colours as they are shown on screen). */
export interface SkyLook{
  horizon:Color3;zenith:Color3;
  /** The clouds' thin, lit edges and their thick, shaded middles. */
  cloud:Color3;shade:Color3;
  /** How much of the sky they cover (0 none, 1 all of it) and how far up they reach (0 horizon, 1 overhead). */
  cover:number;top:number;
  /** Colour carried a little way up from the horizon (a sunset, a town's lights): how strongly and how far. */
  band?:{colour:Color3;strength:number;height:number};
}

const unit=(v:number)=>v<0?0:v>1?1:v;

/** Gradient noise on the plane, −1 to 1 (Perlin's: no grid of flat squares to see, as value noise has). */
function gradientNoise(seed:number):(x:number,y:number)=>number{
  const p=new Uint8Array(512),gx=new Float32Array(256),gy=new Float32Array(256);
  let s=seed;const rand=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let i=0;i<256;i++){p[i]=i;const a=rand()*Math.PI*2;gx[i]=Math.cos(a);gy[i]=Math.sin(a)}
  for(let i=255;i>0;i--){const j=Math.floor(rand()*(i+1)),t=p[i]!;p[i]=p[j]!;p[j]=t}
  p.copyWithin(256,0,256);
  return (x,y)=>{
    const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,X=i&255,Y=j&255;
    const u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
    const a=p[p[X]!+Y]!,b=p[p[X+1]!+Y]!,c=p[p[X]!+Y+1]!,d=p[p[X+1]!+Y+1]!;
    const n00=gx[a]!*fx+gy[a]!*fy,n10=gx[b]!*(fx-1)+gy[b]!*fy,n01=gx[c]!*fx+gy[c]!*(fy-1),n11=gx[d]!*(fx-1)+gy[d]!*(fy-1);
    return 1.41*((n00*(1-u)+n10*u)*(1-v)+(n01*(1-u)+n11*u)*v);
  };
}

/** The height of the cloud layer against how far it is seen (larger: the clouds crowd less towards the horizon). */
const LAYER=.13;
/** The clouds' rim, in thickness: how far out it begins to be seen, and how much it takes to be full cloud. (Over .26, all of it further in,
 * they had the sharp edge of something cut out.) */
const RIM={out:.1,wide:.52};
/** Clouds to a unit of the layer. */
const SIZE=1.25;

/**
 * A sky's picture (RGBA), top row overhead to bottom row at the horizon (u once round, v the sine of the height up): the
 * gradient from the haze up, and a layer of cloud seen from below. The clouds are laid out on a flat layer overhead and
 * looked up at, so they are broad above and smaller, flatter and closer together towards the horizon, as real ones are;
 * and the picture joins up all the way round by itself.
 */
export function skyPixels(look:SkyLook,W:number,H:number):Uint8ClampedArray{
  const out=new Uint8ClampedArray(W*H*4),noise=gradientNoise(4721),{horizon,zenith,cloud,shade,band}=look,full=look.cover>=1;
  const from=.36-.7*look.cover;
  const ca=new Float32Array(W),sa=new Float32Array(W);
  for(let x=0;x<W;x++){const a=(x+.5)/W*Math.PI*2;ca[x]=Math.cos(a);sa[x]=Math.sin(a)}
  for(let y=0;y<H;y++){
    const h=1-y/(H-1),t=Math.pow(h,.55),glow=band?band.strength*Math.exp(-h/band.height):0;
    let r=horizon.r+(zenith.r-horizon.r)*t,g=horizon.g+(zenith.g-horizon.g)*t,b=horizon.b+(zenith.b-horizon.b)*t;
    if(band){r+=(band.colour.r-r)*glow;g+=(band.colour.g-g)*glow;b+=(band.colour.b-b)*glow}
    const away=Math.sqrt(1-Math.min(1,h*h))/(h+LAYER)*SIZE;
    // (Into the haze at the horizon. Fair-weather cloud thins out overhead; full cloud has no edge.)
    const reach=unit(h/.07)*(full?1:unit((look.top-h)/.3));
    // The finest detail is left out where it would be smaller than the picture's own dots.
    const fine=unit(2.2-away/2.2),finer=unit(1.5-away/2.2);
    for(let x=0,o=y*W*4;x<W;x++,o+=4){
      let R=r,G=g,B=b;
      if(reach>0){
        const px=ca[x]!*away+20,py=sa[x]!*away+20;
        const broad=noise(px*.55,py*.55),n1=noise(px*1.15+7,py*1.15+3);
        // (Rounded heaps: the folds of the noise turned outwards.)
        const n2=Math.abs(noise(px*2.4,py*2.4))-.25,n3=fine>0?(Math.abs(noise(px*5.1+11,py*5.1))-.25)*fine:0,n4=finer>0?noise(px*11,py*11+5)*finer:0;
        const n=broad*.5+n1*.42+n2*.5+n3*.27+n4*.08;
        const thick=n-from,c=(full?1:unit((thick+RIM.out)/RIM.wide))*reach,soft=c*c*(3-2*c);
        // Thin and bright at the edges, thick and grey in the middle.
        const k=full?unit(.5+(broad*.5+n1*.35+n2*.2+n3*.1)*1.1):unit((thick-.12)*1.5);
        const lit=glow*.45;
        const cr=cloud.r+(shade.r-cloud.r)*k,cg=cloud.g+(shade.g-cloud.g)*k,cb=cloud.b+(shade.b-cloud.b)*k;
        R+=(cr+(r-cr)*lit-r)*soft;G+=(cg+(g-cg)*lit-g)*soft;B+=(cb+(b-cb)*lit-b)*soft;
      }
      out[o]=R*255;out[o+1]=G*255;out[o+2]=B*255;out[o+3]=255;
    }
  }
  return out;
}
