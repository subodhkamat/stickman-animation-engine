"""Standalone CPU renderer for an original stick figure. No external assets."""
from PIL import Image,ImageDraw
import json,math,subprocess,sys
from pathlib import Path
W,H=480,854
S=2
SC=188
FLOOR=624
BG=(231,230,218)
INK=(32,52,58)
TEAL=(43,100,101)
TEAL_DARK=(29,79,82)
SKIN=(238,182,117)
SKIN_DARK=(187,126,73)
def project(v):
 x,y,z=v
 return ((x+.24)*SC+W/2+z*SC*.30,FLOOR-y*SC+z*SC*.10)
def scaled(xy):return tuple(round(v*S) for v in xy)
def poly(d,pts,fill,outline=None,width=2):
 p=[scaled(x) for x in pts]
 d.polygon(p,fill=fill)
 if outline:d.line(p+[p[0]],fill=outline,width=round(width*S),joint='curve')
def line(d,pts,c,w):
 coords=[scaled(x) for x in pts]
 d.line(coords,fill=c,width=round(w*S),joint='curve')
 r=w/2
 for x,y in (pts[0],pts[-1]):d.ellipse(tuple(round(v*S) for v in (x-r,y-r,x+r,y+r)),fill=c)
def ellipse(d,xy,rx,ry,c,outline=None,lw=2):
 x,y=xy
 d.ellipse(tuple(round(v*S) for v in (x-rx,y-ry,x+rx,y+ry)),fill=c,outline=outline,width=max(1,round(lw*S)))
def vecadd(a,b):return [a[i]+b[i] for i in range(3)]
def times(a,k):return [v*k for v in a]
def forward(a):return [math.sin(a),0,math.cos(a)]
def right(a):return [math.cos(a),0,-math.sin(a)]
def make_background():
 im=Image.new('RGB',(W*S,H*S),BG);d=ImageDraw.Draw(im)
 for py in range(H*S):
  t=py/(H*S-1);c=tuple(int(a+(b-a)*t) for a,b in zip((246,243,233),(210,217,210)))
  d.line([(0,py),(W*S,py)],fill=c)
 # Fixed neutral floor and soft horizon to reveal foot contact; no motion from camera.
 d.line([(0,round((FLOOR+6)*S)),(W*S,round((FLOOR+6)*S))],fill=(176,185,176),width=S)
 return im
BACKGROUND=make_background()
def draw_frame(p):
 im=BACKGROUND.copy(); d=ImageDraw.Draw(im)
 pelvis=p['pelvis']; chest=p['chest']; yaw=p['yaw']; f=forward(yaw); r=right(yaw)
 limbs=p['limbs']
 # Local individual foot shadows remain attached to the set rather than the camera.
 for l in limbs.values():
  a=l['ankle']; floor=project([a[0],0,a[2]])
  height=max(0,a[1]-.085)
  w=20-min(8,height*60)
  ellipse(d,floor,w,4,(183,191,181) if l['planted'] else (197,204,193))
 # Draw far/near legs using their depth. Heel/toe coordinates retain each foot's own yaw during support.
 for side,l in sorted(limbs.items(),key=lambda x:x[1]['hip'][2]):
  near=l['hip'][2]>=pelvis[2]; pen=INK if near else (65,80,81)
  h,k,a=map(project,[l['hip'],l['knee'],l['ankle']])
  line(d,[h,k,a],pen,7.8)
  ellipse(d,k,4,4,pen)
  ff=forward(l['footYaw']); rr=right(l['footYaw'])
  sole=vecadd(l['ankle'],[0,-.055,0])
  heel=vecadd(sole,times(ff,-.048));toe=vecadd(sole,times(ff,.145))
  heel_pts=[project(vecadd(heel,times(rr,v))) for v in [-.052,.052]]
  toe_pts=[project(vecadd(toe,times(rr,v))) for v in [-.052,.052]]
  pts=[heel_pts[0],heel_pts[1],toe_pts[1],toe_pts[0]]
  poly(d,pts,pen,pen,1.5)
  line(d,[project(heel),project(toe)],pen,9)
  line(d,[project(vecadd(heel,[0,-.025,0])),project(vecadd(toe,[0,-.025,0]))],(89,109,106),2.5)
 # Far arm then torso then near arm.
 sides=sorted(limbs,key=lambda s:limbs[s]['shoulder'][2])
 def arm(side):
  l=limbs[side]; near=side==sides[-1]; pen=INK if near else (65,80,81)
  sh,el,wr=map(project,[l['shoulder'],l['elbow'],l['wrist']])
  line(d,[sh,el,wr],pen,6.8)
  ellipse(d,el,3.5,3.5,pen)
  ellipse(d,wr,5.8,7.2,SKIN,INK,1.7)
 arm(sides[0])
 # A slim stylized vest, with silhouette defined by stable shoulder and hip joints.
 pp=project(pelvis); cp=project(chest)
 shoulders=[project(limbs[s]['shoulder']) for s in ('L','R')]
 hips=[project(limbs[s]['hip']) for s in ('L','R')]
 sh0,sh1=sorted(shoulders);h0,h1=sorted(hips)
 # At side view preserve a convincing torso volume via a minimum screen thickness.
 shw=max(12,abs(sh1[0]-sh0[0])*.52)
 hw=max(9,abs(h1[0]-h0[0])*.52)
 torso=[(cp[0]-shw,cp[1]-5),(cp[0]+shw,cp[1]-5),(pp[0]+hw,pp[1]+2),(pp[0]-hw,pp[1]+2)]
 poly(d,torso,TEAL,INK,2.7)
 line(d,[(cp[0]+shw*.45,cp[1]+4),(pp[0]+hw*.45,pp[1]-3)],TEAL_DARK,3)
 arm(sides[-1])
 # Neck and distinct original amber head. Keep face gaze directed with the body.
 neck=project(p['neck']);head=project(p['head'])
 line(d,[cp,neck,head],INK,7)
 hx,hy=head; rx,ry=28,34
 ellipse(d,head,rx,ry,SKIN,INK,2.8)
 # Dark short hair patch, asymmetric silhouette, simple facial marks.
 hair=[(hx-rx+5,hy-15),(hx-rx+7,hy-26),(hx-13,hy-33),(hx+3,hy-36),(hx+18,hy-30),(hx+25,hy-20),(hx+8,hy-23),(hx-7,hy-17)]
 poly(d,hair,INK)
 face_shift=math.sin(yaw)*12
 gaze=face_shift+2*p['eyeLook']
 eye_y=hy-3
 if abs(math.sin(yaw))>.78:
  xs=[hx+face_shift+4]
 else:xs=[hx+face_shift-8,hx+face_shift+8]
 for ex in xs:
  ellipse(d,(ex,eye_y),2.8,4,INK)
  line(d,[(ex-4,eye_y-8),(ex+3,eye_y-9+(2 if p['reach']>.25 else 0))],INK,1.9)
 nx=hx+gaze+4
 line(d,[(nx,hy+1),(nx+3,hy+6),(nx-1,hy+7)],SKIN_DARK,1.8)
 m=hx+gaze
 line(d,[(m-5,hy+15),(m,hy+14+(1 if p['reach']>.4 else 0)),(m+4,hy+15)],INK,1.8)
 return im.resize((W,H),Image.Resampling.LANCZOS)
def main():
 poses=json.loads(Path(sys.argv[1]).read_text())
 out=sys.argv[2]
 if len(poses)!=225:raise ValueError('Expected exact five-second fixture')
 cmd=['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','45','-i','-','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',out]
 proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 try:
  for fr in poses:proc.stdin.write(draw_frame(fr['pose']).tobytes())
 finally:
  proc.stdin.close()
 if proc.wait():raise RuntimeError('ffmpeg failed')
if __name__=='__main__':main()
