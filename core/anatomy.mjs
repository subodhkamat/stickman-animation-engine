// Units: metres, seconds. Coordinates: x right, y up, z forward.
export const distance = (a,b) => Math.hypot(...a.map((v,i)=>v-b[i]));
export const BONES = [ ['pelvis','chest',.30],['chest','neck',.18],['neck','head',.13], ...['L','R'].flatMap(s=>[[`shoulder${s}`,`elbow${s}`,.30],[`elbow${s}`,`wrist${s}`,.26],[`wrist${s}`,`hand${s}`,.10],[`hip${s}`,`knee${s}`,.43],[`knee${s}`,`ankle${s}`,.43],[`ankle${s}`,`toe${s}`,.18],['chest',`shoulder${s}`,.20],['pelvis',`hip${s}`,.10]]) ];
export function validatePose(pose,{scale=1,tolerance=.15}={}) {
 const issues=[]; for(const [a,b,length] of BONES){
 if(![pose[a],pose[b]].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))){issues.push({type:'missing_or_invalid_joint',bone:[a,b]});continue;}
 const expected=length*scale, actual=distance(pose[a],pose[b]);
 if(Math.abs(actual-expected)>expected*tolerance)issues.push({type:'bone_length',bone:[a,b],expected,actual});
 } return {valid:!issues.length,issues};
}
export function jointAngle(a,b,c){const u=a.map((v,i)=>v-b[i]),v=c.map((x,i)=>x-b[i]);const n=Math.hypot(...u)*Math.hypot(...v);if(!n)throw Error('Degenerate joint');return Math.acos(Math.max(-1,Math.min(1,u.reduce((s,x,i)=>s+x*v[i],0)/n)))*180/Math.PI;}
export function solveTwoBone(root,target,pole,l1,l2){
 if(!(l1>0&&l2>0))throw Error('Invalid lengths');const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>Math.hypot(...a);
 const delta=sub(target,root),raw=norm(delta),axis=raw>1e-9?mul(delta,1/raw):[1,0,0];const d=Math.max(Math.abs(l1-l2)+1e-9,Math.min(l1+l2-1e-9,raw));
 let bend=sub(pole,root);bend=sub(bend,mul(axis,dot(bend,axis)));if(norm(bend)<1e-9){const fallback=Math.abs(axis[1])<.9?[0,1,0]:[0,0,1];bend=sub(fallback,mul(axis,dot(fallback,axis)));}bend=mul(bend,1/norm(bend));
 const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));return {joint:add(root,add(mul(axis,x),mul(bend,h))),end:add(root,mul(axis,d)),reachable:raw>=Math.abs(l1-l2)&&raw<=l1+l2};
}
