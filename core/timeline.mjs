// Half-open output frame schedule; unlike inclusive inspection tracks.
export function scheduleFrames(duration, fps=45) {
  if(!Number.isFinite(duration)||duration<=0||!Number.isInteger(fps)||fps<=0) throw Error('Invalid timing');
  const count=Math.round(duration*fps);
  if(Math.abs(duration*fps-count)>1e-7) throw Error('Duration must align to output frame grid');
  return Array.from({length:count},(_,index)=>({index,time:index/fps}));
}
