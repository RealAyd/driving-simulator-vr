import {IMPROVE,INFO,worldToLocal,type Pose,type SimEvent,type SimModule} from '../contracts';

/**
 * Beside the learner, outside door-mirror coverage (vehicle-local metres,
 * other vehicle's centre). The door mirrors cover 3–21° (driver) and
 * -1–25° (passenger) outward from straight back, so an overtaking car leaves
 * the mirror when its centre is about level with the learner's, and is seen
 * directly once it is about 2 m ahead. Checked against rendered mirror pixels
 * in tests/browser/g3-mirrors.spec.ts.
 */
export function blindSpotSide(learner:Pose,other:Pose):'left'|'right'|null{
  const p=worldToLocal(learner,other.position);
  if(p.z<-2.2||p.z>.4)return null;
  if(p.x>=1.2&&p.x<=4.5)return 'right';
  if(p.x<=-1.2&&p.x>=-4.5)return 'left';
  return null;
}

const VIEW_NAMES:Record<string,string>={
  'interior':'interior mirror','right-door':'right door mirror','left-door':'left door mirror',
  'right-shoulder':'right shoulder','left-shoulder':'left shoulder'
};

/**
 * Practice notes for the mirrors: which views were used and how they were selected. Not scored. Passing traffic in a
 * blind spot is not noted: over the shoulder is only for moving off from parked and manoeuvres (the owner's rule).
 */
export class ViewPracticeSummary implements SimModule{
  readonly id='view-practice';

  constructor(private readonly events:()=>readonly SimEvent[]){}

  fixedUpdate():void{}

  /** Plain-language notes for the results screen. */
  notes():string[]{
    const used=new Map<string,Set<string>>();
    for(const e of this.events())if(e.type==='observation.dwell'){
      const key=VIEW_NAMES[String(e.payload['target'])]??String(e.payload['target']);
      const set=used.get(key)??new Set<string>();
      set.add(String(e.payload['source']));
      used.set(key,set);
    }
    return [
      used.size
        ?'Views used: '+[...used].map(([v,s])=>`${v} (${[...s].join(', ')})`).join('; ')+'.'
        :IMPROVE+'No mirror or shoulder views were used.',
      INFO+'Looking at a mirror shows where you pointed the view, not what you noticed.'
    ];
  }

  reset():void{}

  dispose():void{}
}
