/**
 * A real street photo of where the learner is driving, from Mapillary (crowd-sourced, CC BY-SA 4.0). The nearest
 * photo within 60 m that faces the way the car is facing; panoramas are left out (they show as a stretched strip).
 * The token stays on the server and only the car's position and heading are sent, nothing about the learner.
 * Photo links from Mapillary expire, so answers are kept for ten minutes only.
 */
export interface StreetPhoto{id:string;url:string;capturedAt:string|null;creator:string|null;link:string}
type Fetch=(url:string,init:RequestInit)=>Promise<Response>;
interface Image{id?:string;thumb_1024_url?:string;captured_at?:number;compass_angle?:number;is_pano?:boolean;
  computed_geometry?:{coordinates?:[number,number]};geometry?:{coordinates?:[number,number]};creator?:{username?:string}}

const TTL_MS=10*60_000,MAX_PLACES=5000,REACH_M=60;

/** Degrees between two headings (0 to 180). */
const turn=(a:number,b:number)=>{const d=Math.abs(((a-b)%360+360)%360);return d>180?360-d:d};

/** The best photo for a place and heading: near, and facing the same way (30 degrees off counts as 10 m further). */
export function pickPhoto(data:unknown,lat:number,lon:number,heading:number|null):StreetPhoto|null{
  const images=(data as {data?:unknown})?.data;
  if(!Array.isArray(images))return null;
  const kx=111320*Math.cos(lat*Math.PI/180);
  let best:{score:number;img:Image}|null=null;
  for(const img of images as Image[]){
    if(!img?.id||!img.thumb_1024_url||img.is_pano)continue;
    const c=img.computed_geometry?.coordinates??img.geometry?.coordinates;
    if(!c)continue;
    const d=Math.hypot((c[0]-lon)*kx,(c[1]-lat)*111320);
    if(d>REACH_M)continue;
    const off=heading===null||typeof img.compass_angle!=='number'?0:turn(img.compass_angle,heading);
    if(off>75)continue;
    const score=d+off/3;
    if(!best||score<best.score)best={score,img};
  }
  if(!best)return null;
  const {img}=best;
  return {id:img.id!,url:img.thumb_1024_url!,capturedAt:typeof img.captured_at==='number'?new Date(img.captured_at).toISOString().slice(0,10):null,
    creator:img.creator?.username??null,link:`https://www.mapillary.com/app/?pKey=${encodeURIComponent(img.id!)}`};
}

export class StreetPhotoLookup{
  private readonly cache=new Map<string,{at:number;value:StreetPhoto|null}>();
  constructor(private readonly token:string,private readonly fetchFn:Fetch=(url,init)=>fetch(url,init)){}

  /** Null when there is no photo near (or Mapillary cannot be reached). */
  async at(lat:number,lon:number,heading:number|null,now=Date.now()):Promise<StreetPhoto|null>{
    const h=heading===null?null:((Math.round(heading/30)*30)%360+360)%360;
    const key=`${lat.toFixed(4)},${lon.toFixed(4)},${h}`;
    const hit=this.cache.get(key);
    if(hit&&now-hit.at<TTL_MS)return hit.value;
    const dLat=REACH_M/111320,dLon=REACH_M/(111320*Math.cos(lat*Math.PI/180));
    const bbox=[lon-dLon,lat-dLat,lon+dLon,lat+dLat].map(v=>v.toFixed(6)).join(',');
    try{
      const res=await this.fetchFn(`https://graph.mapillary.com/images?fields=id,thumb_1024_url,captured_at,compass_angle,is_pano,computed_geometry,geometry,creator&limit=100&bbox=${bbox}`,
        {headers:{Authorization:`OAuth ${this.token}`,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(5000)});
      if(!res.ok)return hit?.value??null;
      const value=pickPhoto(await res.json(),lat,lon,h);
      if(this.cache.size>=MAX_PLACES)this.cache.delete(this.cache.keys().next().value!);
      this.cache.set(key,{at:now,value});
      return value;
    }catch{return hit?.value??null}
  }
}
