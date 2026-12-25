/** The colours a road user is named by, each with the hues it is painted in. */
const NAMES=['white','silver','grey','black','red','orange','brown','yellow','green','blue','purple'] as const;
export type ColourName=typeof NAMES[number];

/** The colour a car is called by: from its name ("grey car") or its paint ("#5f6670"). Null: none of them. */
export function colourOf(nameOrPaint:string):ColourName|null{
  if(!nameOrPaint.startsWith('#'))return NAMES.find(n=>new RegExp(`\\b${n}\\b`,'i').test(nameOrPaint))??null;
  const [r,g,b]=[1,3,5].map(i=>parseInt(nameOrPaint.slice(i,i+2),16)/255) as [number,number,number],top=Math.max(r,g,b),low=Math.min(r,g,b),d=top-low;
  if(top<.2)return 'black';
  if(d<.12&&d/top<.3)return top>.85?'white':top>.6?'silver':top>.33?'grey':'black';
  const hue=(top===r?(g-b)/d+(g<b?6:0):top===g?(b-r)/d+2:(r-g)/d+4)*60;
  if(hue<16||hue>=335)return 'red';
  if(hue<45)return top<.6?'brown':'orange';
  return hue<68?'yellow':hue<185?'green':hue<262?'blue':'purple';
}
