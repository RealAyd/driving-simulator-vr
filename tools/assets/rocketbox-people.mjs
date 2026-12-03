// Brings the Microsoft Rocketbox adults (MIT licence) from the Theory app into the simulator's animated people.
//   node tools/assets/rocketbox-people.mjs /path/to/driving-practice-theory/apps/web/public/hw/people
// Each avatar there is a GLB without motion; the walk and idle cycles are separate GLBs that turn bones by name.
// The simulator's animated people (src/world/animatedPeople.ts) expect one GLB per look with clips named Walk and
// Idle, so the two cycles for the avatar's build are copied into its file. Output: public/assets/models/people/rb-*.glb
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {join} from 'node:path';

const SRC=process.argv[2];
if(!SRC)throw new Error('Give the folder that holds the Rocketbox GLBs (the Theory app\'s public/hw/people).');
const OUT=new URL('../../public/assets/models/people/',import.meta.url).pathname;
/** The looks brought in, and the cycles each uses (m or f). */
const LOOKS={man_1:'m',man_2:'m',man_3:'m',man_suit:'m',man_work:'m',man_hivis:'m',woman_1:'f',woman_2:'f',woman_3:'f'};

const read=file=>{
  const b=readFileSync(file),jsonLen=b.readUInt32LE(12);
  const json=JSON.parse(b.subarray(20,20+jsonLen).toString());
  const binAt=20+jsonLen;
  const bin=binAt<b.length?b.subarray(binAt+8,binAt+8+b.readUInt32LE(binAt)):Buffer.alloc(0);
  return {json,bin};
};
const pad=(buf,fill)=>{const n=(4-buf.length%4)%4;return n?Buffer.concat([buf,Buffer.alloc(n,fill)]):buf};
const write=(file,json,bin)=>{
  const j=pad(Buffer.from(JSON.stringify(json)),0x20),b=pad(bin,0);
  const head=Buffer.alloc(12);head.writeUInt32LE(0x46546C67,0);head.writeUInt32LE(2,4);head.writeUInt32LE(12+8+j.length+8+b.length,8);
  const jh=Buffer.alloc(8);jh.writeUInt32LE(j.length,0);jh.writeUInt32LE(0x4E4F534A,4);
  const bh=Buffer.alloc(8);bh.writeUInt32LE(b.length,0);bh.writeUInt32LE(0x004E4942,4);
  writeFileSync(file,Buffer.concat([head,jh,j,bh,b]));
};

/** Copies a cycle into the model under a new name: its samplers' data appended, its channels pointed at the model's
 * bones of the same name (a bone the model lacks is left out). */
function addClip(model,clip,name){
  const {json:m}=model,{json:c}=clip;
  const offset=pad(model.bin,0).length;
  model.bin=Buffer.concat([pad(model.bin,0),clip.bin]);
  const viewAt=m.bufferViews.length,accAt=m.accessors.length;
  m.bufferViews.push(...c.bufferViews.map(v=>({...v,buffer:0,byteOffset:(v.byteOffset??0)+offset})));
  m.accessors.push(...c.accessors.map(a=>({...a,bufferView:a.bufferView+viewAt})));
  const node=new Map(m.nodes.map((n,i)=>[n.name,i]));
  const a=c.animations[0];
  const channels=a.channels.map(ch=>({sampler:ch.sampler,target:{node:node.get(c.nodes[ch.target.node].name),path:ch.target.path}})).filter(ch=>ch.target.node!==undefined);
  (m.animations??=[]).push({name,channels,samplers:a.samplers.map(s=>({...s,input:s.input+accAt,output:s.output+accAt}))});
  m.buffers[0].byteLength=model.bin.length;
  return channels.length;
}

for(const [look,build] of Object.entries(LOOKS)){
  const model=read(join(SRC,`${look}.glb`));
  const walk=addClip(model,read(join(SRC,`anim_walk_${build}.glb`)),'Walk');
  const idle=addClip(model,read(join(SRC,`anim_idle_${build}.glb`)),'Idle');
  const out=join(OUT,`rb-${look.replace('_','-')}.glb`);
  write(out,model.json,model.bin);
  console.log(`${out}: Walk ${walk} bones, Idle ${idle} bones, ${(model.bin.length/1024).toFixed(0)} KB`);
}
copyFileSync(join(SRC,'LICENSE.txt'),new URL('../../content/assets/licences/ROCKETBOX-LICENSE.txt',import.meta.url).pathname);
