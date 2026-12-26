/** What somebody on foot has with them: a pram they push, a dog on a lead, the wheelchair they use, a white cane. */
export const THINGS=['pram','dog','wheelchair','cane'] as const;
export type Thing=typeof THINGS[number];

/**
 * How each goes. `speed`: a usual pace with it (m/s). `ahead`: how far in front of them it reaches (metres): they stop that much
 * further from the kerb, so that it never stands out in the road. `half`: half as wide as the two of them (metres).
 */
export const GOES:Readonly<Record<Thing,{speed:number;ahead:number;half:number}>>={
  pram:{speed:1.2,ahead:1.35,half:.32},
  dog:{speed:1.3,ahead:.8,half:.3},
  wheelchair:{speed:1.15,ahead:.6,half:.36},
  cane:{speed:1,ahead:.6,half:.3}
};

/** Their own frame: x to their left, y up, z ahead (metres), the ground under them at 0. */
export type V3=[number,number,number];

/** The pram: where its back wheels touch the ground is its middle; they walk this far behind that, their hands on the handle. */
export const PRAM={behind:.66,handle:{y:1.0,z:-.3,half:.24},grip:.16,back:{x:.27,r:.125},front:{x:.17,z:.6,r:.09}} as const;
/** The wheelchair: the middle is between its big wheels. */
export const CHAIR={hip:[0,.6,.0] as V3,wheel:{x:.29,r:.305},rim:{x:.325,r:.265},caster:{x:.21,z:.36,r:.07},foot:{x:.1,y:.12,z:.47},
  /** One push of the wheels every so many metres, the hands on the rims from `from` to `to` (radians from the top, forwards). */
  push:1,from:-.38,to:.66} as const;
/** The dog walks beside them, on their left or right by this much, and this far ahead (its middle). */
export const DOG={aside:.46,ahead:.22} as const;
/** The cane: how long, and how far to each side its tip goes. */
export const CANE={long:1.22,sweep:.3} as const;

/** Which side someone's dog walks on (1: their right). */
export const dogSide=(id:string):1|-1=>hash(id)%2?1:-1;
export const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
