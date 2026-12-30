import {writeFileSync} from 'node:fs';
import {frames} from '../actions/benchmark.mjs';
import {distance} from '../core/anatomy.mjs';
const data=frames();
const d={frames:data.length,fps:45,duration:5,unreachable:0,maxFootTargetError:0,maxPlantedDrift:0,maxBoneLengthError:0};
for(let i=0;i<data.length;i++){
 const p=data[i].pose;
 d.unreachable+=p.errors.length;
 for(const side of ['L','R']){
  const l=p.limbs[side];
  const targetError=distance(l.ankle,l.footTarget);
  d.maxFootTargetError=Math.max(d.maxFootTargetError,targetError);
  for (const [a,b,len] of [[l.hip,l.knee,.405],[l.knee,l.ankle,.405],[l.shoulder,l.elbow,.272],[l.elbow,l.wrist,.246]])d.maxBoneLengthError=Math.max(d.maxBoneLengthError,Math.abs(distance(a,b)-len));
  if(i&&l.planted&&data[i-1].pose.limbs[side].planted)d.maxPlantedDrift=Math.max(d.maxPlantedDrift,distance(l.ankle,data[i-1].pose.limbs[side].ankle));
 }
}
writeFileSync(process.argv[2]??'poses.json',JSON.stringify(data));
console.log(JSON.stringify(d,null,2));
