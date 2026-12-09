# Joints creatures — v4 candidates (9 Dec 2026)

Built in chat 9 Dec on top of the approved reference (`joints-creatures-reference.md`, 8 Dec). Hadar, 9 Dec: "much better, all the animals walk nicely"; picking which ones stay is still open. Port this code; do not re-derive. Where prose and code disagree, the code wins.

Changes from the 8 Dec reference, all on Hadar's rule that every motion is physical (muscle, grip, gravity, kick) and nothing is animated:
- Creatures 1–4 unchanged. New: 5 trotter, 6 flat worm, 7 heron, 8 gibbon (hangs from the mock's bottom edge and swings along it by pumping its body), 9 penguin. 3 became a spider: three-phase stepping, the stepping foot lets go of the floor (it can't lift without knees).
- Getting up only by kicks (as in the one-before-last 8 Dec demo), never pulled into a pose; a creature on its back counts as fallen; self-kick after 10 s, retried every 3 s.
- Each creature has its own top pace (`tem`); walking creatures don't push each other (only a thrown one does).
- Balls no longer roll with the scroll.

Chat-sketch stand-ins (canvas size, fake text bars, mock rectangle, slider, thin-stick look, palette) are not part of what's approved.

```html
<h2 class="sr-only">Nine stick creatures on yesterday's approved physics, each with its own way of moving, labelled by number and name</h2>
<div style="padding:0.5rem 0">
<canvas id="c" style="display:block;width:100%;height:380px;border-radius:12px;touch-action:none"></canvas>
<div style="display:flex;gap:12px;align-items:center;margin-top:10px">
<button id="rs">Start over</button>
<input id="sl" type="range" min="0" max="1000" value="0" step="1" style="flex:1" aria-label="Scroll">
</div></div>
<script>
const cv=document.getElementById('c'),ctx=cv.getContext('2d'),sl=document.getElementById('sl');
let W=cv.parentElement.clientWidth,H=380;const d=devicePixelRatio||1;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);
const F=H-8,WW=2*W;let cam=0,camT=0,last=0,sv=0,started=false,clock=0;
let s=11;function rnd(){s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const MR={x:W+.315*W,y:.405*H,w:.21*W,h:.263*H},LG=MR.y+MR.h;
const P=[],C=[],crs=[],SW=14;
const G=['#A9D6B5','#D9CBB5','#C8C3B5','#9DBB98','#9DAF86','#B9C9D9'];
const J={r:'#D93B2B',b:'#4A6CCB',y:'#EAC84A',w:'#FFFFFF',k:'#151515'};
function pt(x,y,r,col){const p={x,y,px:x,py:y,sx:x,r,col,x0:x,y0:y};P.push(p);return p}
function con(a,b,len,k,col){const c={a,b,len,k,col};C.push(c);return c}
function mk(o){Object.assign(o,{dir:rnd()<.5?1:-1,state:'walk',t:1+rnd()*3,ph:rnd(),amp:0,look:0,lookT:0,lt:0,boost:1,hurry:.75+rnd()*.5,hur:0,sep:0,bk:0,cx:0,downT:0,lowT:0,rock:0,help:null,helper:null,thrown:0});
 o.feet.forEach(f=>f.owner=o);o.pts.forEach(p=>p.cr=o);o.pts0=o.pts.slice();o.feet0=o.feet.slice();
 const mx=o.pts.reduce((a,p)=>a+p.x,0)/o.pts.length;o.pts.forEach(p=>{p.ox=p.x-mx;p.oy=p.y-F});crs.push(o)}
function grip(c,f,free){if(f===drag)return;f.owner=free?null:(c.feet.includes(f)?c:null)}
(function(x){const a=pt(x-40,F,4,J.k),m=pt(x,F-28,7,J.r),b=pt(x+40,F,4,J.b);
con(a,m,48,1,G[0]);con(m,b,48,1,G[3]);const mu=con(a,b,80,.35,null);
mk({name:'1 inchworm',tem:2.2,pts:[a,m,b],feet:[a,b],curious:1,f:.8,drive(c,ph,amp){mu.len=80-amp*48*(.5-.5*Math.cos(ph*6.283))+c.look*1.5}})})(.3*W);
(function(x){const a=pt(x-30,F,4,J.k),k=pt(x+5,F-45,7,J.y),b=pt(x+30,F,4,J.r);
con(a,k,62,1,G[1]);con(k,b,36,1,G[2]);const mu=con(a,b,60,.5,null);
mk({name:'2 squeezer',tem:1.8,pts:[a,k,b],feet:[a,b],shy:1,f:.7,drive(c,ph,amp){const u=ph%1,v=u<.78?u/.78:1-(u-.78)/.22;mu.len=64-amp*34*v+c.look*1.2}})})(.45*W);
(function(x){const h=pt(x,F-38,7,J.b),f1=pt(x-36,F,4,J.k),f2=pt(x,F,4,J.k),f3=pt(x+36,F,4,J.k);
con(h,f1,46,1,G[4]);con(h,f2,40,1,G[0]);con(h,f3,46,1,G[1]);
const m1=con(f1,f2,36,.5,null),m2=con(f2,f3,36,.5,null);
mk({name:'3 spider',tem:2.4,pts:[h,f1,f2,f3],feet:[f1,f2,f3],curious:1,f:1.15,drive(c,ph,amp){
 const fr=c.dir>0?[f3,f2,f1]:[f1,f2,f3],mF=c.dir>0?m2:m1,mR=c.dir>0?m1:m2,u=ph%1,k=Math.floor(u*3),q=(u*3)%1,e=q*q*(3-2*q),D=18*amp;
 let a=0,b=0;if(k===0)a=D*e;else if(k===1){a=D*(1-e);b=D*e}else b=D*(1-e);
 mF.len=36+a+c.look;mR.len=36+b-c.look;fr.forEach((f,i)=>grip(c,f,amp>.3&&i===k))}})})(.6*W);
(function(x){const p0=pt(x-28,F,4,J.k),p1=pt(x,F-36,7,J.w),p2=pt(x+28,F,4,J.k),p3=pt(x+22,F-75,7,J.r);
con(p0,p1,46,1,G[3]);con(p1,p2,46,1,G[2]);con(p1,p3,44,1,G[1]);
const mu=con(p0,p2,56,.4,null),n0=con(p3,p0,90,.25,null),n2=con(p3,p2,75,.25,null);
mk({name:'4 neck',tem:2.4,pts:[p0,p1,p2,p3],feet:[p0,p2],curious:1,f:1,face:1,drive(c,ph,amp){const a=ph*6.283;mu.len=56+amp*20*Math.sin(a);c.face+=(c.dir-c.face)*.04;const t=(c.face+1)/2,bob=amp*3*Math.sin(2*a)+c.look;n2.len=90-15*t+bob;n0.len=75+15*t-bob}})})(.75*W);
(function(x){const rf=pt(x-30,F,4,J.k),A=pt(x-22,F-32,6,J.y),H=pt(x+20,F-32,7,J.w),ff=pt(x+28,F,4,J.k),hd=pt(x+40,F-56,6,J.r);
con(A,H,42,1,G[1]);con(A,rf,33,1,G[3]);con(H,ff,33,1,G[0]);con(H,hd,31,1,G[2]);
con(A,ff,Math.hypot(ff.x-A.x,ff.y-A.y),.3,null);con(H,rf,Math.hypot(H.x-rf.x,H.y-rf.y),.3,null);const nk=con(hd,A,Math.hypot(hd.x-A.x,hd.y-A.y),.5,null),nk0=nk.len;const nk2=con(hd,rf,Math.hypot(hd.x-rf.x,hd.y-rf.y),.25,null);const mu=con(rf,ff,58,.4,null);
mk({name:'5 trotter',tem:2.6,pts:[rf,A,H,ff,hd],feet:[rf,ff],curious:1,f:1.25,drive(c,ph,amp){const a=ph*6.283;mu.len=58+amp*16*Math.sin(a)+c.look;nk.len=nk0+amp*3*Math.sin(2*a)}})})(.9*W);
(function(x){const a=pt(x-40,F,4,J.y),m=pt(x,F-3,6,J.w),b=pt(x+40,F,4,J.b);
con(a,m,40,1,'#E45D5A');con(m,b,40,1,'#DCCEBC');const mu=con(a,b,79,.3,null);
mk({name:'6 flat worm',tem:1.4,flat:1,pts:[a,m,b],feet:[a,b],curious:1,f:.6,drive(c,ph,amp){mu.len=79*(1-.22*amp*(.5-.5*Math.cos(ph*6.283)))+c.look}})})(1.15*W);
(function(x){const f1=pt(x-22,F,4,J.k),f2=pt(x+22,F,4,J.k),h=pt(x,F-48,7,J.w),hd=pt(x+22,F-72,6,J.r);
con(f1,h,52,1,G[0]);con(f2,h,52,1,G[2]);con(h,hd,33,1,G[1]);con(hd,f2,Math.hypot(hd.x-f2.x,hd.y-f2.y),.12,null);const mu=con(f1,f2,44,.4,null);
mk({name:'7 heron',tem:1.5,pts:[f1,f2,h,hd],feet:[f1,f2],shy:1,f:.32,drive(c,ph,amp){const u=ph%1;let v;
 if(u<.3)v=u/.3;else if(u<.5)v=1;else if(u<.8)v=1-(u-.5)/.3;else v=0;v=v*v*(3-2*v);
 mu.len=44*(1+amp*.5*(2*v-1))+c.look}})})(1.4*W);
(function(x){const h1=pt(x-26,F,4,J.k),h2=pt(x+26,F,4,J.k),S=pt(x,F-22,7,J.y),hp=pt(x-8,F-50,6,J.b);
con(h1,S,34,1,G[4]);con(h2,S,34,1,G[3]);con(S,hp,30,1,G[1]);const rump=con(hp,h1,Math.hypot(hp.x-h1.x,hp.y-h1.y),.15,null),rump0=rump.len,pump=con(hp,h2,Math.hypot(hp.x-h2.x,hp.y-h2.y),0,null);const mu=con(h1,h2,52,.35,null),reach=con(h1,h2,52,0,null);
mk({name:'8 gibbon',tem:2,gib:1,pts:[h1,h2,S,hp],feet:[h1,h2],curious:1,f:.8,rump,rump0,pump,reach,hands:[h1,h2],drive(c,ph,amp){mu.len=52-amp*26*(.5-.5*Math.cos(ph*6.283))+c.look}});
 const g=crs[crs.length-1];const dy=LG+4-F,dx=MR.x+.3*MR.w-x;for(const p of g.pts){p.x+=dx;p.y+=dy;p.px=p.x;p.py=p.y;p.x0=p.x;p.y0=p.y}
 hang(g,h1,h2);g.hang0=1})(1.05*W);
(function(x){const f1=pt(x-17,F,4,J.k),f2=pt(x+17,F,4,J.k),h=pt(x,F-16,6,J.w),hd=pt(x,F-52,8,J.k);
con(f1,h,23.3,1,G[1]);con(f2,h,23.3,1,G[1]);con(h,hd,36,1,G[2]);const n1=con(hd,f1,54.7,.5,null),n2=con(hd,f2,54.7,.5,null);const mu=con(f1,f2,34,.5,null);
mk({name:'9 penguin',tem:1.6,pts:[f1,f2,h,hd],feet:[f1,f2],curious:1,f:1.5,drive(c,ph,amp){const a=ph*6.283,w=amp*4*Math.sin(a);n1.len=54.7+w+c.look*.3;n2.len=54.7-w-c.look*.3;mu.len=34+amp*6*Math.sin(a+1.57)}})})(1.7*W);
function hang(g,h1,h2){g.hang=1;h1.hold={x:h1.x,y:LG};h1.y=LG;h1.py=LG;h2.hold=null;g.held=h1;g.free=h2;g.rump.k=.05;g.pump.k=.05;g.reach.k=.08;g.grabT=0}
function unhang(g){g.hang=0;for(const p of g.hands)p.hold=null;g.rump.k=.15;g.rump.len=g.rump0;g.pump.k=0;g.reach.k=0}
const SLOT=[-.4,-.3,-.2,-.1,0,.1,.2,.3,.4];crs.forEach((c,i)=>c.slot=SLOT[i]*W);
const Corig=C.slice();const k0=C.map(c=>c.k);
const BC=[J.r,J.b,J.y,J.w,J.k,J.r,J.y,J.b,J.w,J.r];
const BP=[[.52,.18],[.6,.3],[.7,.14],[.76,.36],[.84,.22],[.9,.42],[.66,.5],[.95,.12],[.56,.44],[.8,.55]];
const balls=BP.map((q,i)=>{const b=pt(q[0]*W,q[1]*H,i%3?7:9,BC[i]);b.ball=1;b.pin=1;b.rel=0;return b});
P.forEach(p=>{p.ball0=p.ball||0;p.cr0=p.cr||null;p.owner0=p.owner||null});
function reset(){for(const p of P){p.x=p.px=p.sx=p.x0;p.y=p.py=p.y0;p.ball=p.ball0;p.cr=p.cr0;p.owner=p.owner0;p.home=null;p.saved=null;p.pin=p.ball0?1:0;p.wasG=0;p.hold=null;p.lift=0}
 C.length=0;C.push(...Corig);C.forEach((c,i)=>c.k=k0[i]);crs.forEach(c=>{c.pts=c.pts0.slice();c.feet=c.feet0.slice();c.state='walk';c.amp=0;c.hur=0;c.downT=0;c.lowT=0;c.help=null;c.helper=null;c.thrown=0;if(c.gib){c.hang=0;if(c.hang0)hang(c,c.hands[0],c.hands[1])}});
 cam=camT=last=0;sl.value=0;started=false;drag=null}
document.getElementById('rs').addEventListener('click',reset);
let mouse=null,drag=null,flash=[];
function pos(e){const r=cv.getBoundingClientRect();return{x:e.clientX-r.left+cam,y:e.clientY-r.top}}
cv.addEventListener('pointermove',e=>{mouse=pos(e);cv.style.cursor=drag?'grabbing':(near(mouse)?'grab':'default')});
cv.addEventListener('pointerleave',()=>{mouse=null;drop()});
cv.addEventListener('pointerdown',e=>{mouse=pos(e);drag=near(mouse);if(drag){drag.pin=0;if(drag.cr&&drag.cr.hang)unhang(drag.cr);cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointerup',drop);
cv.addEventListener('wheel',e=>{e.preventDefault();camT=Math.max(0,Math.min(W,camT+e.deltaY+e.deltaX));sl.value=camT/W*1000},{passive:false});
sl.addEventListener('input',()=>{camT=sl.value/1000*W});
function near(m){let best=null,bd=26;for(const p of P){const dd=Math.hypot(p.x-m.x,p.y-m.y);if(dd<bd){bd=dd;best=p}}return best}
function target(b){let best=null,bd=30;for(const p of P){if(p===b||!p.cr)continue;const dd=Math.hypot(p.x-b.x,p.y-b.y);if(dd<bd){bd=dd;best=p}}return best}
function drop(){const b=drag;drag=null;if(!b)return;if(b.cr){b.cr.thrown=clock+1.5;return}if(!b.ball)return;const p=target(b);if(!p)return;const c=p.cr;
 if(b.home===c&&b.saved){const back=b.saved.filter(k=>{const o=k.a===b?k.b:k.a;return c.pts.includes(o)});C.push(...back);if(b.wasFoot){b.owner=c;c.feet.push(b)}b.home=null;b.saved=null}
 else{const L=Math.max(32,Math.min(50,Math.hypot(b.x-p.x,b.y-p.y)));con(p,b,L,1,G[(C.length)%G.length])}
 b.ball=0;b.cr=c;c.pts.push(b);flash.push({p:b,t:1})}
function breakOff(p){const c=p.cr;if(!c||c.pts.length<3||c.bk>0||c.hang)return;c.bk=1.2;
 p.saved=C.filter(k=>k.a===p||k.b===p);for(const k of p.saved)C.splice(C.indexOf(k),1);
 p.home=c;p.wasFoot=c.feet.includes(p);if(p.wasFoot){c.feet.splice(c.feet.indexOf(p),1);p.owner=null}
 c.pts.splice(c.pts.indexOf(p),1);p.cr=null;p.ball=1;p.lift=0;p.py=p.y+5;p.px=p.x-(rnd()-.5)*8;flash.push({p,t:1})}
function rock(c,v,side){for(const p of c.pts){if(p===drag)continue;if(c.feet.includes(p)){p.py-=1}else{p.py+=v;p.px-=side*1.5}}}
function kick(c,v,side){for(const p of c.pts){if(p===drag||p.hold)continue;if(c.feet.includes(p)){p.py-=1}else{p.py+=v;p.px-=side*2.2}}}
function getUp(c,side){kick(c,7.5,side||(rnd()<.5?1:-1));c.lowT=0;if(c.helper){c.helper.help=null;c.helper=null}}
function swing(c,dt){
 const h=c.held,f=c.free;c.grabT-=dt;
 if(h.x+c.dir*40>MR.x+MR.w-6||h.x+c.dir*40<MR.x+6)c.dir*=-1;
 c.ph+=dt*1.1;const pw=14*Math.sin(c.ph*6.283)*c.dir;c.rump.len=44+pw;c.pump.len=44-pw;
 c.reach.len=54;
 if(c.grabT<=0&&Math.abs(f.y-LG)<16&&(f.x-h.x)*c.dir>24&&f.x>MR.x+4&&f.x<MR.x+MR.w-4){f.hold={x:f.x,y:LG};h.hold=null;c.held=f;c.free=h;c.grabT=.5;flash.push({p:f,t:.6})}
 if(!c.held.hold){unhang(c)}}
function think(c,dt){
 const cx=c.pts.reduce((a,p)=>a+p.x,0)/c.pts.length;c.cx=cx;c.t-=dt;c.boost=1;c.sep-=dt;c.bk-=dt;
 if(c.hang){swing(c,dt);return}
 c.air=c.pts.includes(drag)||!c.pts.some(p=>p.gnd);
 if(c.gib&&c.air&&!c.pts.includes(drag)){for(const hnd of c.hands){if(Math.abs(hnd.y-LG)<14&&hnd.x>MR.x+4&&hnd.x<MR.x+MR.w-4&&hnd.py>hnd.y){hang(c,hnd,hnd===c.hands[0]?c.hands[1]:c.hands[0]);return}}}
 let top=1e9,base=-1e9;for(const p of c.pts){if(!c.feet.includes(p))top=Math.min(top,p.y);base=Math.max(base,p.y)}
 c.gy=base;let fy=-1e9;for(const f of c.feet)fy=Math.max(fy,f.y);const flip=c.feet.length>0&&base>fy+6;const low=!c.flat&&!c.air&&c.feet.length>0&&((base-top)<14||flip);c.lowT=low?c.lowT+dt:0;c.down=c.lowT>.5;
 if(c.down){c.downT+=dt;c.state='pause';c.lookT=0;c.amp+=(0-c.amp)*.08;
  c.rock-=dt;if(c.rock<=0){c.rock=.35+rnd()*.25;rock(c,2.2,rnd()<.5?1:-1)}
  if(c.downT>1&&!c.helper){let best=null,bd=1e9;for(const o of crs){if(o===c||o.down||o.air||o.help||o.hang)continue;const dd=Math.abs(o.cx-cx);if(dd<bd){bd=dd;best=o}}if(best){best.help=c;c.helper=best}}
  if(c.downT>10){getUp(c);c.downT=7}
  c.look+=(c.lookT-c.look)*.25;c.drive(c,c.ph,c.amp);return}
 c.downT=0;if(c.helper){c.helper.help=null;c.helper=null}
 if(c.help){const f=c.help;if(!f.down){c.help=null}else{const dx=f.cx-cx;
  if(Math.abs(dx)>60){c.dir=dx>0?1:-1;c.state='walk';c.t=.3;c.boost=Math.min(c.tem,1.8*c.hurry)}
  else{getUp(f,dx>0?-1:1);f.downT=0;c.help=null;c.state='look';c.t=1.2;c.lt=0}
  c.amp+=((c.state==='walk'?1:0)-c.amp)*.08;c.look+=(c.lookT-c.look)*.25;c.ph+=dt*c.f*c.boost;c.drive(c,c.ph,c.amp);return}}
 const off=cam+W/2+c.slot-cx,far=Math.abs(off)-.22*W;
 if(far>0){c.dir=off>0?1:-1;c.state='walk';c.t=Math.max(c.t,.3);c.hur=1;c.boost=Math.min(c.tem,1+Math.min(2.6,far/W*7)*c.hurry)}
 else{
  if(c.hur){c.hur=0;c.state='pause';c.t=.6+rnd()*.7}
  if(c.sep<=0)for(const o of crs){if(o===c)continue;const dd=cx-o.cx;if(Math.abs(dd)<55&&rnd()<.03){c.dir=dd>0?1:-1;c.state='walk';c.t=.9;c.sep=2.5;break}}
  if(c.sep>1.5){}
  else if(c.state!=='pause'&&Math.abs(sv)>.3){c.dir=sv>0?1:-1;c.state='walk';c.t=Math.max(c.t,.4);c.boost=Math.min(c.tem,1+Math.min(1.6,Math.abs(sv)*.08))}
  else if(mouse&&!c.hur){const dx=mouse.x+c.slot*.35-cx;
   if(c.shy&&Math.abs(mouse.x-cx)<140){c.dir=mouse.x>cx?-1:1;c.state='walk';c.t=Math.max(c.t,.6);c.boost=Math.min(c.tem,1.9)}
   else if(c.curious&&Math.abs(dx)>70){c.dir=dx>0?1:-1;if(c.state!=='walk'&&c.t<=0){c.state='walk';c.t=1+rnd()*2}}
   else if(c.curious&&c.state==='walk'){c.state='look';c.t=.8+rnd()*1.5}}}
 if(c.t<=0){if(c.state==='walk'){c.state=rnd()<.5?'pause':'look';c.t=.6+rnd()*1.8}
  else{c.state='walk';c.t=1.5+rnd()*4;if(!mouse&&rnd()<.3)c.dir*=-1}}
 if(cx<40)c.dir=1;if(cx>WW-40)c.dir=-1;
 c.amp+=((c.state==='walk'?1:0)-c.amp)*.08;
 c.lt-=dt;if(c.state==='look'){if(c.lt<=0){c.lookT=(rnd()*2-1)*12;c.lt=.25+rnd()*.7}}else c.lookT=0;
 c.look+=(c.lookT-c.look)*.25;c.ph+=dt*c.f*c.boost;c.drive(c,c.ph,c.amp)}
function solid(p){p.gnd=p.y>=F-.5;const r=p.r;
 if(p.x>MR.x-r&&p.x<MR.x+MR.w+r&&p.y>MR.y-r&&p.y<MR.y+MR.h+r){
  const dt=p.y-(MR.y-r),db=MR.y+MR.h+r-p.y,dl=p.x-(MR.x-r),dr=MR.x+MR.w+r-p.x,m=Math.min(dt,db,dl,dr);
  if(m===dt){p.y=MR.y-r;p.gnd=true}else if(m===db)p.y=MR.y+MR.h+r;else if(m===dl)p.x=MR.x-r;else p.x=MR.x+MR.w+r}}
function step(){
 clock+=1/60;cam+=(camT-cam)*.12;sv=cam-last;last=cam;
 if(cam>6&&!started){started=true;balls.forEach((b,i)=>b.rel=clock+i*.09+rnd()*.15)}
 crs.forEach(c=>think(c,1/60));
 for(const p of P){
  if(p.pin){if(started&&clock>p.rel)p.pin=0;else{p.px=p.x;p.py=p.y;continue}}
  if(p===drag){p.px=p.x;p.py=p.y;p.x=mouse.x;p.y=mouse.y;p.sx=p.x;continue}
  if(p.hold){p.x=p.px=p.hold.x;p.y=p.py=p.hold.y;continue}
  const vx=(p.x-p.px)*.995,vy=(p.y-p.py)*.995;p.px=p.x;p.py=p.y;p.sx=p.x;p.x+=vx;p.y+=vy+.35;p.vy=vy+.35;}
 for(let i=0;i<8;i++){
  for(const c of C){if(!c.k)continue;const dx=c.b.x-c.a.x,dy=c.b.y-c.a.y,dd=Math.hypot(dx,dy)||.001,df=(dd-c.len)/dd*c.k;
   let wa=.5,wb=.5;if(c.a===drag||c.a.hold){wa=0;wb=1}else if(c.b===drag||c.b.hold){wa=1;wb=0}
   c.a.x+=dx*df*wa;c.a.y+=dy*df*wa;c.b.x-=dx*df*wb;c.b.y-=dy*df*wb}
  for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++){const A=P[a],B=P[b];if(A.pin||B.pin||(A.cr&&A.cr===B.cr))continue;
   if(A.cr&&B.cr&&!(A.cr.thrown>clock||B.cr.thrown>clock))continue;
   const dx=B.x-A.x,dy=B.y-A.y,dd=Math.hypot(dx,dy),R=A.r+B.r+2;if(dd>0&&dd<R){const k=(R-dd)/dd*.5;
    const wa=A===drag||A.hold?0:B===drag||B.hold?1:.5,wb=1-wa;A.x-=dx*k*wa*2;A.y-=dy*k*wa*2;B.x+=dx*k*wb*2;B.y+=dy*k*wb*2}}
  for(const p of P){if(p===drag||p.pin||p.hold)continue;if(p.y>F)p.y=F;if(p.y<6)p.y=6;p.x=Math.max(6,Math.min(WW-6,p.x));solid(p);
   if(p.owner&&p.gnd&&(p.x-p.sx)*p.owner.dir<0)p.x=p.sx}}
 const hits=[];for(const p of P){if(p.cr&&p.gnd&&!p.wasG&&p.vy>12.5&&p!==drag)hits.push(p);p.wasG=p.gnd}
 hits.forEach(breakOff);
 for(const p of P){if(p!==drag&&!p.pin&&!p.hold&&p.gnd)p.px=p.x-(p.x-p.px)*(p.owner?.6:p.ball?.985:.45)}}
const c0=[242,242,242],c1=[207,232,209];
function bg(){const f=cam/W,a=.15;let t=Math.max(0,Math.min(1,(f-a)/.7));t=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;return'rgb('+c0.map((v,k)=>Math.round(v+(c1[k]-v)*t)).join(',')+')'}
function bar(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function draw(){ctx.fillStyle=bg();ctx.fillRect(0,0,W,H);
 ctx.save();ctx.translate(-cam,0);
 const go=Math.max(0,1-cam/W*1.6);if(go>0){ctx.strokeStyle='rgba(0,0,0,'+(.05*go)+')';ctx.lineWidth=1;ctx.beginPath();
  for(let x=.5;x<W*2;x+=10){ctx.moveTo(x,0);ctx.lineTo(x,H)}for(let y=.5;y<H;y+=10){ctx.moveTo(0,y);ctx.lineTo(W*2,y)}ctx.stroke()}
 const tc='rgba(57,58,61,.55)';bar(.109*W,.66*H,.24*W,6,tc);bar(.109*W,.66*H+11,.27*W,6,tc);bar(.109*W,.66*H+22,.12*W,6,tc);bar(.109*W,.66*H+36,.17*W,4,'rgba(57,58,61,.35)');
 ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(MR.x,MR.y,MR.w,MR.h,6);ctx.fill();
 ctx.fillStyle='#393A3D';ctx.beginPath();ctx.roundRect(MR.x,MR.y+MR.h-12,MR.w,12,[0,0,6,6]);ctx.fill();
 for(let i=0;i<6;i++)bar(MR.x+10,MR.y+22+i*11,MR.w-20,5,'rgba(0,0,0,.06)');
 const tx=W+.584*W;bar(tx,.378*H,.13*W,4,'#2E7D32');bar(tx,.378*H+12,.2*W,7,tc);bar(tx,.378*H+24,.18*W,7,tc);bar(tx,.378*H+36,.08*W,7,tc);
 for(let i=0;i<4;i++)bar(tx,.378*H+56+i*9,.24*W-(i==3?.1*W:0),4,'rgba(57,58,61,.3)');bar(tx,.378*H+100,.12*W,4,'rgba(57,58,61,.5)');
 ctx.lineCap='round';ctx.lineWidth=SW;for(const c of C){if(!c.col)continue;ctx.strokeStyle=c.col;ctx.beginPath();ctx.moveTo(c.a.x,c.a.y);ctx.lineTo(c.b.x,c.b.y);ctx.stroke()}
 if(drag&&drag.ball){const p=target(drag);if(p){ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y,p.r+7,0,6.283);ctx.stroke()}}
 for(const p of P){ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()}
 flash=flash.filter(f=>(f.t-=.03)>0);for(const f of flash){ctx.strokeStyle='rgba(0,0,0,'+f.t*.4+')';ctx.lineWidth=1;ctx.beginPath();ctx.arc(f.p.x,f.p.y,f.p.r+4+(1-f.t)*14,0,6.283);ctx.stroke()}
 ctx.font='11px sans-serif';ctx.fillStyle='rgba(57,58,61,.75)';ctx.textAlign='center';
 for(const c of crs){let mx=0,mt=1e9;for(const p of c.pts){mx+=p.x;mt=Math.min(mt,p.y)}ctx.fillText(c.name,mx/c.pts.length,mt-14)}
 ctx.textAlign='left';ctx.restore();
 ctx.fillStyle='rgba(57,58,61,.7)';ctx.font='10px Georgia';ctx.fillText('HERZLIYA / 1:19 PM / DEC 08 2026',.109*W,.12*H);ctx.fillText('18°C',.109*W,.12*H+14);
 ctx.font='italic 11px Georgia';ctx.fillText('Dossiers',.109*W,.86*H);ctx.fillText('Previously',.109*W+58,.86*H)}
(function loop(){step();draw();requestAnimationFrame(loop)})();
</script>

```
