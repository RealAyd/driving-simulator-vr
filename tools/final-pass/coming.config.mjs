// For coming.test.ts: at every question a drive comes to, the question's own road users as they are then, told to globalThis.__asked. Done to
// decisionDrive.ts as it is loaded, so that any version can be asked.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const root=process.cwd(),{default:base}=await import(pathToFileURL(join(root,'vitest.config.ts')).href);
export default {...base,root,plugins:[...base.plugins??[],{name:'asked',enforce:'pre',transform(code,id){
  if(!/\/tests\/unit\/decisionDrive\.ts(\?|$)/.test(id))return null;
  const own='pauses.push({signal:';
  if(code.split(own).length!==2)throw new Error('decisionDrive.ts has no pauses to look at');
  return {code:code.replace(own,`globalThis.__asked?.({p,car,s:runner.carS(),path,actors:[...actors.values()].filter(a=>a.started&&a.present),samples,metresToMeet});${own}`),map:null};
}}]};
