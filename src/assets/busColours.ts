/**
 * The colours buses run in, by town: red in London, another town's own elsewhere, the same every time. Nobody's livery:
 * plain colours, some in two tones.
 */
export interface BusColours{body:string;/** The lower half, where it is another colour. */lower?:string}
export const LONDON_RED:BusColours={body:'#c8150f'};
export const TOWN_BUSES:readonly BusColours[]=[
  {body:'#1f6b3f'},{body:'#1d4f9c'},{body:'#e4d9b4'},{body:'#6a3390'},
  {body:'#e4d9b4',lower:'#1f6b3f'},{body:'#e4d9b4',lower:'#1d4f9c'},{body:'#1a7f86'},{body:'#e4d9b4',lower:'#6a3390'},{body:'#7cb342',lower:'#1f6b3f'}
];
/** The test centres' towns in Greater London. (Some that the DVSA files under London are not: Slough, Loughton, Chertsey, Ashford.) */
const LONDON=new Set(['barnet','belvedere','bromley','chingford','enfield','erith','goodmayes','greenford','hendon','hornchurch','isleworth','mill hill','mitcham',
  'morden','pinner','sidcup','southall','tolworth','tottenham','uxbridge','wanstead','west wickham','wood green','yeading']);
/** The town in a place's name: "Birmingham (Kings Heath) test centre" is Birmingham, "Brook Street, Brentwood" Brentwood. */
export const townOf=(place:string)=>place.replace(/\s*test centre$/i,'').replace(/\s*\(.*$/,'').split(',').at(-1)!.trim().toLowerCase();
export function busColours(place:string):BusColours{
  const town=townOf(place);
  if(LONDON.has(town))return LONDON_RED;
  let h=2166136261;for(let i=0;i<town.length;i++)h=Math.imul(h^town.charCodeAt(i),16777619);
  h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;
  return TOWN_BUSES[(h>>>0)%TOWN_BUSES.length]!;
}
