import {solveTwoBone} from '../core/anatomy.mjs';
export const dimensions={upperLeg:.405,lowerLeg:.405,upperArm:.272,lowerArm:.246,hipWidth:.235,shoulderWidth:.31};
export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const mul=(a,k)=>a.map(v=>v*k);
export const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const forward=yaw=>[Math.sin(yaw),0,Math.cos(yaw)];
export const right=yaw=>[Math.cos(yaw),0,-Math.sin(yaw)];
export const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const V=(x,y,z)=>[x,y,z];
// Pose targets are in world metres. This returns explicit constrained limb endpoints, not a texture warp.
export function poseCharacter({root,yaw,footTargets,armSwing=0,reach=0,lean=0,breath=0,eyeLook=0}) {
 const d=dimensions,f=forward(yaw),r=right(yaw);
 const pelvis=root;
 const chest=add(add(pelvis,V(0,.315+breath*.005,0)),mul(f,lean*.09));
 const neck=add(chest,V(0,.105,0));
 const head=add(neck,V(0,.16,0));
 const result={pelvis,chest,neck,head,yaw,eyeLook,reach,limbs:{},errors:[]};
 for (const [side,s] of [['L',-1],['R',1]]) {
   const hip=add(pelvis,mul(r,s*d.hipWidth/2));
   const shoulder=add(chest,mul(r,s*d.shoulderWidth/2));
   const foot=footTargets[side];
   const knee=solveTwoBone(hip,foot.position,add(add(hip,mul(f,.60)),mul(r,s*.04)),d.upperLeg,d.lowerLeg);
   const swing=s*armSwing;
   const wristBase=add(add(add(shoulder,mul(r,s*.11)),mul(f,.055+swing*.25)),V(0,-.438+Math.abs(swing)*.035,0));
   const reaching=add(add(add(shoulder,mul(r,s*.29)),mul(f,.34)),V(0,-.085,0));
   const wristTarget=lerp(wristBase,reaching,side==='R'?reach:reach*.02);
   const elbowPole=add(add(shoulder,mul(r,s*.30)),add(mul(f,-.23),V(0,-.20,0)));
   const arm=solveTwoBone(shoulder,wristTarget,elbowPole,d.upperArm,d.lowerArm);
   if(!knee.reachable)result.errors.push(side+' foot target outside reach');
   if(!arm.reachable)result.errors.push(side+' wrist target outside reach');
   result.limbs[side]={hip,knee:knee.joint,ankle:knee.end,footTarget:foot.position,planted:foot.planted,footYaw:foot.yaw,shoulder,elbow:arm.joint,wrist:arm.end};
 }
 return result;
}
