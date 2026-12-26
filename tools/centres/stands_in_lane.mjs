// Where the learner's car really stands, in its lane, at every light, give way and stop line on roads with two lanes or more its way:
// read off the line it drives (out of a turn it lags behind its way), not the way planned. Changes nothing.
//
//   DRIVEN=<ids|all> OUT=<folder> npx vitest run tests/unit/drivenLine.test.ts --testTimeout=3600000
//   node tools/centres/stands_in_lane.mjs <the same ids> --driven <the folder> [--all] [--json file]
//
// A line a place that is wrong: over OFF from its lane's middle, or its body within ROOM of a line between two lanes or over it, or a
// corner off the road. --all: every place. Exit code 1 if any.
import fs from 'node:fs';
import {engine} from './draft/lib.mjs';
const arg=n=>{const i=process.argv.indexOf(n);return i<0?undefined:process.argv[i+1]},dir=arg('--driven'),out=arg('--json'),ALL=process.argv.includes('--all');
const ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&a!==dir&&a!==out);
if(!ids.length||!dir){console.log('node tools/centres/stands_in_lane.mjs <route ids|all> --driven <folder> [--all] [--json file]');process.exit(1)}
/** Off its lane's middle by more than this, or nearer a lane line, is wrong (metres). */
const OFF=.45,ROOM=.2;
const E=await engine(),{asAuthored}=await E.L('/src/decision/routes/index.ts'),{linesOn,Way}=await E.L('/src/decision/stopLines.ts'),G=await E.L('/src/world/roadGeometry.ts'),L=await E.L('/src/world/roadLanes.ts'),{standsAtLine,HALF,LONG}=await E.L('/src/decision/atLine.ts');
const rows=[];
for(const r of asAuthored().filter(r=>ids.includes('all')||ids.includes(r.id))){
  const file=`${dir}/${r.id}.json`;if(!fs.existsSync(file))continue;
  const place=E.loadRoads(r),way=new Way(JSON.parse(fs.readFileSync(file,'utf8')).map(([x,z])=>({x,z})));
  for(const l of linesOn(place,way)){
    if(!['lights','give-way','stop'].includes(l.line.kind))continue;
    const st=standsAtLine(place,way,l);if(!st)continue;
    const {road,dir:to,at:p,lanes:n,left,askew}=st,f=way.dir(st.s),w=road.lanes.width,middle=k=>L.laneMiddle(road,to,k);
    const lane=Array.from({length:n},(_,i)=>i+1).reduce((a,b)=>Math.abs(left-middle(b))<Math.abs(left-middle(a))?b:a),mid=middle(lane),off=left-mid;
    // (How far its body reaches to each side, corners and all.)
    const wide=HALF*Math.cos(askew)+LONG*Math.abs(Math.sin(askew)),room=Math.min(lane>1?mid+w/2-(left+wide):Infinity,lane<n||!road.oneway?left-wide-(mid-w/2):Infinity);
    const corner=[[1,1],[1,-1],[-1,1],[-1,-1]].filter(([u,v])=>G.surfaceAt(place,p.x+f.x*LONG*u+f.z*HALF*v,p.z+f.z*LONG*u-f.x*HALF*v)?.kind!=='carriageway').length;
    rows.push({route:r.id,line:l.line.id,kind:l.line.kind,x:+p.x.toFixed(1),z:+p.z.toFixed(1),lane,lanes:n,off:+off.toFixed(2),askew:+(askew*57.3).toFixed(1),room:+room.toFixed(2),corners:corner,bad:Math.abs(off)>OFF||room<ROOM||corner>0});
  }
}
for(const q of rows)if(ALL||q.bad)console.log(`${q.route} ${q.line} [${q.kind}] p(${q.x},${q.z}): lane ${q.lane} of ${q.lanes}, ${Math.abs(q.off)} m ${q.off<0?'right':'left'} of its middle, ${q.askew} degrees askew, ${q.room} m to a lane line${q.corners?`, ${q.corners} corners off the road`:''}`);
if(out)fs.writeFileSync(out,rows.map(q=>JSON.stringify(q)).join('\n')+'\n');
const bad=rows.filter(q=>q.bad).length;console.log(`${rows.length} places, ${bad} wrong: ${rows.filter(q=>Math.abs(q.off)>OFF).length} off the middle, ${rows.filter(q=>q.room<ROOM).length} by or over a lane line, ${rows.filter(q=>q.corners).length} with a corner off the road`);
await E.vite.close();process.exit(bad?1:0);
