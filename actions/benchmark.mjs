import {poseCharacter,smooth,lerp,right} from '../rig/character.mjs';
import {scheduleFrames} from '../core/timeline.mjs';
const startYaw=Math.PI/2, finishYaw=.12;
const init={L:{position:[-1.10,.085,.14],yaw:startYaw},R:{position:[-.94,.085,-.14],yaw:startYaw}};
// Planned foot placements; each support foot stays fixed in world space until its next lift.
export const steps=[
 {side:'L',start:.46,end:.96,to:[-.55,.085,.14],yaw:startYaw},
 {side:'R',start:1.00,end:1.46,to:[-.19,.085,-.14],yaw:startYaw},
 {side:'L',start:1.50,end:2.00,to:[.15,.085,.14],yaw:startYaw},
 {side:'R',start:2.04,end:2.54,to:[.47,.085,-.14],yaw:startYaw},
 {side:'L',start:2.60,end:2.94,to:[.37,.085,.14],yaw:startYaw},
 {side:'L',start:3.12,end:3.42,to:[.24,.085,.025],yaw:finishYaw,pivot:true},
 {side:'R',start:3.47,end:3.80,to:[.54,.085,-.015],yaw:finishYaw,pivot:true}
];
export function footAt(side,t){
 let current=init[side];
 for(const k of steps.filter(s=>s.side===side)){
  if(t<k.start)break;
  if(t>=k.end){current={position:k.to,yaw:k.yaw};continue}
  const u=(t-k.start)/(k.end-k.start),e=smooth(u);
  const position=lerp(current.position,k.to,e);
  position[1]+=(k.pivot?.045:.13)*Math.pow(Math.sin(Math.PI*u),2);
  return {position,yaw:current.yaw+(k.yaw-current.yaw)*e,planted:false};
 }
 return {position:[...current.position],yaw:current.yaw,planted:true};
}
// Continuous root travel with acceleration/deceleration; not tied to swing-foot easing.
function rootTravel(t){
 const start=.34,end=2.94,ramp=.36,D=end-start,u=Math.max(0,Math.min(D,t-start));
 const integral=u<ramp?u*u/(2*ramp):u>D-ramp?D-ramp-(D-u)**2/(2*ramp):u-ramp/2;
 return Math.max(0,Math.min(1,integral/(D-ramp)));
}
export function benchmarkPose(t){
 const L=footAt('L',t),R=footAt('R',t);
 const walkEnv=smooth((t-.22)/.42)*(1-smooth((t-2.60)/.41));
 const turn=smooth((t-3.12)/.68);
 const yaw=startYaw+(finishYaw-startYaw)*turn;
 const reach=smooth((t-3.88)/.34)*(1-smooth((t-4.48)/.38));
 const x=-1.02+1.44*rootTravel(t)-.03*turn;
 const z=(L.position[2]+R.position[2])/2-.032*Math.sin((t-.46)*Math.PI/.51)*walkEnv;
 // Pelvis lowers during double support and rises gently at mid-step; height is kept inside IK reach.
 const rr=right(yaw);
 const limit=(side,foot)=>{const hx=x+rr[0]*side*.235/2,hz=z+rr[2]*side*.235/2;const h=(foot.position[0]-hx)**2+(foot.position[2]-hz)**2;return foot.position[1]+Math.sqrt(Math.max(0,.805**2-h));};
 const preferred=.873+.012*Math.sin((t-.46)*2*Math.PI/.52)*walkEnv-.014*smooth((t-2.56)/.17)*(1-smooth((t-2.82)/.23));
 const y=Math.min(preferred,limit(-1,L),limit(1,R));
 const armSwing=.82*Math.sin((t-.46)*Math.PI/.52+Math.PI/2)*walkEnv;
 return poseCharacter({root:[x,y,z],yaw,footTargets:{L,R},armSwing,reach,lean:.3*walkEnv,breath:Math.sin(t*2.7),eyeLook:reach*.9});
}
export const frames=(duration=5,fps=45)=>scheduleFrames(duration,fps).map(f=>({...f,pose:benchmarkPose(f.time)}));
