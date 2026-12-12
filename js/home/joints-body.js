(function () {
  // A creature's body and its walk (joints-movements-spec §11).
  //
  // COPIED from the approved bank sandbox, unchanged (artifact
  // Czup2nFNPn2EBFG9WGD4n5, version 1796893155-bc28): feet, soles,
  // structure (core and loose parts), settling after a change, how the body
  // finds how to walk (11.7), and the walk itself (simStep, loosePhysics).
  //
  // The sandbox engine runs each creature on the page every frame (spec,
  // Unresolved, 10 Dec: the muscle adapter in joints-fall.js was rejected;
  // it dropped what was tuned here). live() is simStep with only the
  // changes the page needs, listed above it. Units are the sandbox's (stick
  // 83, floor 360); x is page x, y is shifted by joints-fall.js.
  //
  // Character (§4, §11.6): drawn at random within Hadar's ranges, seeded,
  // so the same body behaves the same on every visit.
  //
  // 12 Dec (Hadar, creatures sandbox GoMB6dkmAo4Niea9dJv8ZA, approved):
  // - w.tone 0..1: posture and muscles scale with it (limp when held off the
  //   floor or flying). w.ms: muscle strength while dangling; w.kick: each
  //   leg's hold kicks in and out while dangling (KICK), the flutter.
  // - w.grab: the held joint's own muscle, posture and bar let go of it.
  // - w.slip (px/step): feet may slide that far while a stick grows into
  //   the floor, so the body rises on it.
  // - chooseGait: if no stance walks, it also turns loose parts, at most
  //   JTRIES tries or JTIME ms; the joint the visitor set (body.lock) stays.

  // Stick length (Hadar, 10 Dec: 83 → 65). The bank below is drawn at 83 and
  // scaled to L about its feet; thickness, joints, balls, gravity and
  // speeds are unchanged.
  const L0=83,L=65,T=27,FLOOR=360,CEIL=360-27/2-4*L,CAP=3;
  const d2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const adj=c=>{const a=c.nodes.map(()=>[]);c.edges.forEach((e,i)=>{a[e.a].push([e.b,i]);a[e.b].push([e.a,i])});return a};
  function comp(c,start,skip){const A=adj(c),seen=new Set([start]),st=[start];while(st.length){const n=st.pop();for(const[m,ei]of A[n]){if(ei===skip||seen.has(m))continue;seen.add(m);st.push(m)}}return seen}
  function feet(c){if(!c.nodes.length)return[];const my=Math.max(...c.nodes.map(n=>n.y));return c.nodes.map((n,i)=>i).filter(i=>my-c.nodes[i].y<=3&&Math.abs(c.nodes[i].y+T/2-FLOOR)<=3)}
  function nComp(c){const seen=new Set();let k=0;c.nodes.forEach((_,i)=>{if(!seen.has(i)){k++;comp(c,i,-1).forEach(x=>seen.add(x))}});return k}
  const CH0={tempo:1.2,step:.35,squeeze:.5,hold:.1,lean:0,sway:0,nod:0,nods:1,grip:1,look:0,flop:0,twitch:0};
  let CH=CH0,walk=null;const ch=()=>CH;

  // ---------- Copied from the bank sandbox ----------
  const ease=x=>x*x*(3-2*x);
  function contraction(p,k){const h=k.hold,a=k.squeeze*(1-h),b=h/2,c=(1-k.squeeze)*(1-h);if(p<a)return ease(p/a);if(p<a+b)return 1;if(p<a+b+c)return 1-ease((p-a-b)/c);return 0}
  function sat(a,b,d,k){const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1e-6,f=(l-d)/l*.5*k;a.x+=dx*f;a.y+=dy*f;b.x-=dx*f;b.y-=dy*f}
  const avgx=P=>P.reduce((a,p)=>a+p.x,0)/P.length;
  function soles(c,f){const fset=new Set(f),A=adj(c),grp=new Map();
    for(const i of f){if(grp.has(i))continue;const g=[i],st=[i];grp.set(i,g);while(st.length){const n=st.pop();for(const[m]of A[n])if(fset.has(m)&&!grp.has(m)){grp.set(m,g);g.push(m);st.push(m)}}}
    const cx=avgx(c.nodes),G=[...new Set(grp.values())].map(g=>{const up=i=>A[i].filter(([m])=>!fset.has(m)).length;return g.slice().sort((a,b)=>up(b)-up(a)||Math.abs(c.nodes[a].x-cx)-Math.abs(c.nodes[b].x-cx))[0]});
    return G.sort((a,b)=>c.nodes[a].x-c.nodes[b].x)}
  function chainOrder(c){const A=adj(c);if(nComp(c)!==1||c.edges.length!==c.nodes.length-1||A.some(x=>x.length>2))return null;
    const ends=A.map((x,i)=>i).filter(i=>A[i].length===1).sort((a,b)=>c.nodes[a].x-c.nodes[b].x);const o=[ends[0]];while(o.length<c.nodes.length){const n=A[o[o.length-1]].map(x=>x[0]).find(m=>!o.includes(m));o.push(n)}return o}
  function structure(c){const f=feet(c),fs=new Set(f),A=adj(c),rem=new Map();if(f.length<2||nComp(c)!==1)return null;let k=0,ch=true;
    while(ch){ch=false;for(let i=0;i<c.nodes.length;i++){if(rem.has(i)||fs.has(i))continue;if(A[i].filter(([m])=>!rem.has(m)).length<=1){rem.set(i,k++);ch=true}}}
    const rk=i=>rem.has(i)?rem.get(i):Infinity,loose=[];
    c.edges.forEach((e,ei)=>{if(!rem.has(e.a)&&!rem.has(e.b))return;const[q,u]=rk(e.a)>rk(e.b)?[e.a,e.b]:[e.b,e.a],sub=comp(c,u,ei),Q=c.nodes[q];let tq=0,hi=false;
      c.edges.forEach((g,gi)=>{if(gi===ei||(sub.has(g.a)&&sub.has(g.b)))tq+=Math.abs((c.nodes[g.a].x+c.nodes[g.b].x)/2-Q.x)/L});
      sub.forEach(i=>{if(c.nodes[i].y<CEIL-1)hi=true});loose.push({ei,q,u,tq,hi,sub,r:rk(q)})});
    loose.sort((x,y)=>y.r-x.r);return{feet:f,core:new Set(c.nodes.map((_,i)=>i).filter(i=>!rem.has(i))),loose}}
  const onFloor=n=>Math.abs(n.y+T/2-FLOOR)<=3;
  function relax(c,rigSet,holds,nudge,groups=[]){const P=c.nodes.map(n=>({x:n.x,y:n.y,px:n.x,py:n.y})),rig=[],fy=FLOOR-T/2;
    for(const G of [rigSet,...groups]){const O=[...G];for(let i=0;i<O.length;i++)for(let j=i+1;j<O.length;j++)rig.push([O[i],O[j],d2(c.nodes[O[i]],c.nodes[O[j]])])}
    if(nudge)P.forEach((p,i)=>{if(!rigSet.has(i))p.px-=.8});
    for(let st=0;st<240;st++){for(const p of P){let vx=(p.x-p.px)*.98,vy=(p.y-p.py)*.98;const sp=Math.hypot(vx,vy);if(sp>4){vx*=4/sp;vy*=4/sp}p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+1800/14400}
      for(let it=0;it<14;it++){for(const[a,b,d]of rig)sat(P[a],P[b],d,1);
        for(const g of holds){const Q=P[g.q],U=P[g.u],dx=Q.x+L*Math.cos(g.ang)-U.x,dy=Q.y+L*Math.sin(g.ang)-U.y;U.x+=dx*.3;U.y+=dy*.3}
        for(const e of c.edges)sat(P[e.a],P[e.b],L,1);for(const p of P)if(p.y>fy){p.y=fy;p.x=p.px+(p.x-p.px)*.5}}}
    c.nodes=P.map(p=>({x:p.x,y:Math.min(p.y,fy)}))}
  function settle(c,force){if(!c.edges.length)return;const nw=c.edges.some(e=>e.nw),old=new Set();c.edges.forEach(e=>{if(!e.nw){old.add(e.a);old.add(e.b)}});
    const done=()=>{c.edges.forEach(e=>delete e.nw)};
    if(!old.size){done();return}
    if(!c.nodes.some(onFloor)&&!force)return;
    const O=[...old];
    if(O.every(i=>onFloor(c.nodes[i]))){if(nw)relax(c,old,[],true);done();return}
    for(let pass=0;pass<3;pass++){const S=structure(c);
      if(!S){relax(c,new Set(c.nodes.map((_,i)=>i)),[],false);continue}
      const anch=new Set(S.core),inGroup=new Set(),groups=[];
      for(const p of S.loose){if(inGroup.has(p.u)||!anch.has(p.q))continue;
        if(p.hi){groups.push(new Set([p.q,...p.sub]));p.sub.forEach(i=>inGroup.add(i))}
        else if(p.tq>CAP||[...p.sub].some(i=>c.nodes[i].y>FLOOR-T/2-L/2&&!onFloor(c.nodes[i])))p.sub.forEach(i=>inGroup.add(i));
        else anch.add(p.u)}
      if(!inGroup.size)break;relax(c,anch,[],false,groups)}
    done()}
  function looseNow(c){const S=structure(c);return S?S.loose:[]}
  function buildWalk(c,phase){const f=feet(c),lying=c.edges.length&&f.length===c.nodes.length,ch0=lying?chainOrder(c):null,mus=[],post=[],lift=[];
    if(!c.edges.length||f.length<2||(lying&&(!ch0||c.edges.length<2)))return lying?'גוף שוכב שאינו שרשרת: עוד לא בתצוגה.':'צריך לפחות שתי רגליים על הרצפה.';
    let bars=[];
    if(ch0){const k=ch0.length-1;for(let j=1;j<k;j++){mus.push({a:ch0[j-1],b:ch0[j+1],d0:d2(c.nodes[ch0[j-1]],c.nodes[ch0[j+1]]),i:j-1,m:k-1});lift.push(ch0[j])}}
    else{const fs=[...f].sort((a,b)=>c.nodes[a].x-c.nodes[b].x),fset=new Set(f);
    const sole=soles(c,f),ns=sole.length;
    for(let k=0;k<ns-1;k++)mus.push({a:sole[k],b:sole[k+1],d0:d2(c.nodes[sole[k]],c.nodes[sole[k+1]]),off:phase==='sync'?0:k/(ns-1)});
    const S=structure(c)||{core:new Set(c.nodes.map((_,i)=>i)),loose:[]},looseU=new Set(S.loose.map(p=>p.u));
    c.nodes.forEach((n,i)=>{if(fset.has(i)||looseU.has(i))return;let b=fs[0];fs.forEach(j=>{if(d2(n,c.nodes[j])<d2(n,c.nodes[b]))b=j});post.push({a:i,b,d0:d2(n,c.nodes[b])})});
    S.loose.forEach((p,id)=>{const n=c.nodes[p.u],Q=c.nodes[p.q],a0=Math.atan2(n.x-Q.x,Q.y-n.y),str=1-.5*Math.min(p.tq,CAP)/CAP;post.push({u:p.u,q:p.q,d0:d2(n,Q),a0,th:a0,om:0,vx:0,vy:0,seg:-1,id,str,k:.2*str})})
    bars=c.edges.filter(e=>!fset.has(e.a)&&!fset.has(e.b)&&S.core.has(e.a)&&S.core.has(e.b)).map(e=>{const A=c.nodes[e.a],B=c.nodes[e.b];return{a:e.a,b:e.b,ang:Math.atan2(B.y-A.y,B.x-A.x)}})}
    return{lying,feetSet:new Set(f),P:c.nodes.map(n=>({x:n.x,y:n.y,px:n.x,py:n.y})),mus,post,lift,bars,sticks:c.edges.map(e=>({a:e.a,b:e.b,d0:d2(c.nodes[e.a],c.nodes[e.b])})),t:0,acc:0,dir:1,shift:0,x0:0,last:performance.now(),fr:0};}
  function trial(c,phase,secs=8){const w=buildWalk(c,phase);if(typeof w==='string')return -1;const keep=walk;walk=w;const x0=avgx(w.P),fy=FLOOR-T/2;let fell=false;
    for(let i=0;i<secs*120;i++){simStep(1/120);if(!w.lying&&i>60&&w.P.some((p,k)=>!w.feetSet.has(k)&&p.y>fy-3))fell=true}
    const v=(avgx(w.P)-x0)/secs;walk=keep;return fell?-1:v}
  const WALKS=25*L/L0; // walks at least this fast, px/s (sandbox 25 at stick 83, scaled)
  function stance(c,s){const S=structure(c);if(!S)return null;const f=S.feet,fset=new Set(f),cx=f.reduce((a,i)=>a+c.nodes[i].x,0)/f.length,P=c.nodes.map(n=>({x:n.x,y:n.y})),fy=FLOOR-T/2;
    const holds=[...c.edges.filter(e=>!fset.has(e.a)&&!fset.has(e.b)&&S.core.has(e.a)&&S.core.has(e.b)).map(e=>({q:e.a,u:e.b})),...S.loose.map(p=>({q:p.q,u:p.u}))].map(h=>({...h,ang:Math.atan2(c.nodes[h.u].y-c.nodes[h.q].y,c.nodes[h.u].x-c.nodes[h.q].x)}));
    for(let it=0;it<200;it++){f.forEach(i=>{P[i].x=cx+(c.nodes[i].x-cx)*s;P[i].y=fy});
      for(const h of holds){const Q=P[h.q],U=P[h.u],dx=Q.x+L*Math.cos(h.ang)-U.x,dy=Q.y+L*Math.sin(h.ang)-U.y;U.x+=dx*.25;U.y+=dy*.25;Q.x-=dx*.25;Q.y-=dy*.25}
      for(const e of c.edges)sat(P[e.a],P[e.b],L,1);for(const p of P)if(p.y>fy)p.y=fy}
    if(c.edges.some(e=>Math.abs(d2(P[e.a],P[e.b])-L)>2))return null;return P}
  function layStraight(c){const o=chainOrder(c);if(!o)return;const x0=c.nodes[o[0]].x,fy=FLOOR-T/2;o.forEach((i,k)=>c.nodes[i]={x:x0+k*L,y:fy})}
  function getUp(c,s){const xs=c.nodes.map(n=>n.x),a=xs.indexOf(Math.min(...xs)),b=xs.indexOf(Math.max(...xs)),fy=FLOOR-T/2,cx=(xs[a]+xs[b])/2,h=(xs[b]-xs[a])*s/2,P=c.nodes.map(n=>({x:n.x,y:n.y}));
    for(let it=0;it<300;it++){P[a]={x:cx-h,y:fy};P[b]={x:cx+h,y:fy};P.forEach((p,i)=>{if(i!==a&&i!==b)p.y-=.6});for(const e of c.edges)sat(P[e.a],P[e.b],L,1);for(const p of P)if(p.y>fy)p.y=fy}
    if(c.edges.some(e=>Math.abs(d2(P[e.a],P[e.b])-L)>2))return false;c.nodes=P;settle(c,true);return true}
  function chooseGait(c){const f=feet(c);if(f.length<2)return'seq';
    const lying=f.length===c.nodes.length;
    if(lying&&chainOrder(c)){if(trial(c,'seq')<WALKS)layStraight(c);return'seq'}
    if(!lying&&trial(c,'seq')>=WALKS)return'seq';
    const base=JSON.parse(JSON.stringify(c.nodes));let best={v:-1,nodes:base,phase:'seq'};
    const tries=lying?[.5,.6,.7,.8].map(s=>['up',s]):[1,1.25,1.5,1.75,2,2.5,3,.8].map(s=>['stance',s]);
    for(const[kind,sc]of tries)for(const phase of['seq','sync']){c.nodes=JSON.parse(JSON.stringify(base));
      if(kind==='up'){if(!getUp(c,sc))continue}else if(sc!==1){const P=stance(c,sc);if(!P)continue;c.nodes=P;settle(c,true)}
      if(!lying&&feet(c).length===c.nodes.length)continue;
      const v=trial(c,phase);if(v>best.v+3*L/L0)best={v,nodes:JSON.parse(JSON.stringify(c.nodes)),phase}}
    // Moving other joints (Hadar, 12 Dec): still no walk → it turns its loose
    // parts, one at a time, and tries again. The joint the visitor set (lock)
    // is never moved. At most JTRIES tries or JTIME ms, whichever first.
    if(!lying&&best.v<WALKS){const t0=Date.now();let n=0;c.nodes=JSON.parse(JSON.stringify(best.nodes));const S=structure(c);
      const parts=S?S.loose.filter(p=>!p.sub.has(LOCK)&&p.u!==LOCK):[],fy=FLOOR-T/2;
      out:for(const p of parts)for(const deg of[-45,-25,25,45])for(const phase of['seq','sync']){if(n>=JTRIES||Date.now()-t0>JTIME)break out;
        c.nodes=JSON.parse(JSON.stringify(best.nodes));const Q=c.nodes[p.q],a=deg*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
        p.sub.forEach(i=>{const q=c.nodes[i],x=q.x-Q.x,y=q.y-Q.y;c.nodes[i]={x:Q.x+x*cs-y*sn,y:Q.y+x*sn+y*cs}});
        if(c.nodes.some(q=>q.y>fy+1))continue;settle(c,true);if(feet(c).length===c.nodes.length)continue;
        n++;const v=trial(c,phase);if(v>best.v+3*L/L0)best={v,nodes:JSON.parse(JSON.stringify(c.nodes)),phase}}}
    c.nodes=best.nodes;return best.phase}
  const JTRIES=40,JTIME=1500;let LOCK=-1;
  // Dangling (Hadar, 12 Dec): each leg's own hold kicks in and out, each at
  // its own offset, by up to KICK of its length: the flutter is its legs.
  const KICK=.22;
  function simStep(dt){const k=ch(),w=walk,fy=FLOOR-T/2;w.t+=dt;
    const cc=m=>{if(m.m){const l=(((w.t*k.tempo-m.i/m.m)%1+1)%1)*m.m;return l<1?contraction(l,k):-1}return contraction(((w.t*k.tempo+m.off)%1+1)%1,k)};
    for(const p of w.P){let vx=(p.x-p.px)*.99,vy=(p.y-p.py)*.99;const sp=Math.hypot(vx,vy);if(sp>4){vx*=4/sp;vy*=4/sp}p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+1800*dt*dt}
    loosePhysics(w,k,dt);
    w.mus.forEach((m,i)=>{const j=w.lift[i];if(j!==undefined&&cc(m)>.02&&w.P[j].y>fy-2)w.P[j].y-=.6});
    for(let it=0;it<14;it++){
      for(const m of w.mus){const c=cc(m);if(c>=0)sat(w.P[m.a],w.P[m.b],m.d0*(1-k.step*c),.35)}
      const ph=((w.t*k.tempo)%1+1)%1,r=Math.PI/180;
      for(const q of w.post){if(q.u===undefined){sat(w.P[q.a],w.P[q.b],q.d0,.15);continue}
        const U=w.P[q.u],Q=w.P[q.q],dx=Q.x+q.d0*Math.sin(q.th)-U.x,dy=Q.y-q.d0*Math.cos(q.th)-U.y;
        U.x+=dx*q.k;U.y+=dy*q.k;Q.x-=dx*q.k*.15;Q.y-=dy*q.k*.15}
      for(const g of w.bars){const A=w.P[g.a],B=w.P[g.b],mx=(A.x+B.x)/2,my=(A.y+B.y)/2,h=Math.hypot(B.x-A.x,B.y-A.y)/2,cx=Math.cos(g.ang)*h,cy=Math.sin(g.ang)*h;
        A.x+=(mx-cx-A.x)*.2;A.y+=(my-cy-A.y)*.2;B.x+=(mx+cx-B.x)*.2;B.y+=(my+cy-B.y)*.2}
      for(const s of w.sticks)sat(w.P[s.a],w.P[s.b],s.d0,1);
      for(const p of w.P){if(p.y>fy)p.y=fy;if(p.y>=fy-1.5&&(p.x-p.px)*w.dir<0)p.x=p.px}}
    for(const p of w.P)if(p.y>=fy-1.5){p.px=p.x-(p.x-p.px)*.3;p.py=p.y}
    for(const q of w.post)if(q.u!==undefined){const U=w.P[q.u],Q=w.P[q.q];let d=Math.atan2(U.x-Q.x,Q.y-U.y)-q.th;d-=2*Math.PI*Math.round(d/(2*Math.PI));q.th+=d;if(Math.abs(d)>.05)q.om*=.5}}
  // Loose parts (spec 11.6): each part is a pendulum on its joint. A spring (hold) pulls it to its target angle
  // (pose + lean, sway, nod, look) against gravity and the body's jolts; floppiness lowers the damping, so it lags and swings.
  // Twitch is a seeded kick now and then. Same body, same motion.
  const hash=(n,id)=>{const x=Math.sin(n*12.9898+id*78.233)*43758.5453;return(x-Math.floor(x))*2-1};
  function glance(t,id){const u=t/2.4+id*.5,s=Math.floor(u),f=u-s,a=hash(s-1,id),b=hash(s,id);return a+(b-a)*ease(Math.min(1,f/.25))}
  function loosePhysics(w,k,dt,tn){if(tn===undefined)tn=1;const r=Math.PI/180,ph=w.ph!==undefined?((w.ph%1)+1)%1:((w.t*k.tempo)%1+1)%1,am=w.amp===undefined?1:w.amp,cl=v=>Math.max(-6000,Math.min(6000,v));
    for(const q of w.post){if(q.u===undefined)continue;const Q=w.P[q.q],vx=(Q.x-Q.px)/dt,vy=(Q.y-Q.py)/dt,ax=w.t>dt*2?cl((vx-q.vx)/dt):0,ay=w.t>dt*2?cl((vy-q.vy)/dt):0;q.vx=vx;q.vy=vy;
      const tgt=q.a0+w.dir*k.lean*r+am*k.sway*r*Math.sin(Math.PI*(w.ph!==undefined?w.ph:w.t*k.tempo))+am*w.dir*k.nod*r*Math.sin(Math.PI*ph*k.nods)**2+k.look*r*glance(w.t,q.id),
        K=(40+360*k.grip)*q.str*(1-.75*k.flop)*tn,c=2*Math.sqrt(K)*(1-.9*k.flop),seg=Math.floor(w.t/2.7+q.id*.37);
      if(seg!==q.seg){if(q.seg>=0&&hash(seg,q.id+9)>.1)q.om+=Math.sign(hash(seg,q.id+3))*k.twitch*r*Math.sqrt(K)*2;q.seg=seg}
      q.om+=(-K*(q.th-tgt)-c*q.om+((1800-ay)*Math.sin(q.th)-ax*Math.cos(q.th))/q.d0)*dt;q.th+=q.om*dt}}
  
  // ---------- For joints-fall.js ----------

  // The bank (§11.2): three shapes, in sandbox units.
  const BANK=[{name:'צבת',nodes:[{x:408.5,y:346.5},{x:450,y:274.6},{x:491.5,y:346.5}],edges:[{a:0,b:1},{a:1,b:2}]},
   {name:'זחל',nodes:[{x:325.5,y:346.5},{x:408.5,y:346.5},{x:491.5,y:346.5},{x:574.5,y:346.5}],edges:[{a:0,b:1},{a:1,b:2},{a:2,b:3}]},
   {name:'טרוטר',nodes:[{x:346,y:346.5},{x:387.5,y:274.6},{x:470.5,y:274.6},{x:512,y:346.5}],edges:[{a:0,b:1},{a:1,b:2},{a:2,b:3}]},
   // Hadar's sandbox shapes, 10 Dec (from her screenshots; ch = her slider values,
   // used as they are instead of drawn at random).
   {name:'גוף 4',nodes:[{x:400.0,y:346.5},{x:436.8,y:272.1},{x:474.8,y:346.5},{x:353.8,y:271.4},{x:372.4,y:190.5},{x:517.5,y:291.5},{x:536.1,y:210.6}],edges:[{a:0,b:1},{a:1,b:2},{a:1,b:3},{a:3,b:4},{a:1,b:5},{a:5,b:6}],ch:{tempo:1.3,step:.42,squeeze:.34,hold:.1,lean:0,sway:18,nod:0,grip:1,look:0,flop:0}},
   {name:'גוף 5',nodes:[{x:400.0,y:346.5},{x:442.1,y:274.9},{x:525.1,y:274.9},{x:566.5,y:346.5},{x:525.1,y:191.9},{x:607.8,y:197.9},{x:648.8,y:270.1}],edges:[{a:0,b:1},{a:1,b:2},{a:2,b:3},{a:2,b:4},{a:4,b:5},{a:5,b:6}],ch:{tempo:1.9,step:.21,squeeze:.5,hold:.1,lean:0,sway:12,nod:0,grip:1,look:15,flop:0}},
   {name:'גוף 6',nodes:[{x:400.0,y:346.5},{x:453.3,y:282.9},{x:506.6,y:346.5},{x:413.2,y:210.2},{x:505.3,y:218.2}],edges:[{a:0,b:1},{a:1,b:2},{a:1,b:3},{a:1,b:4}],ch:{tempo:1,step:.6,squeeze:.46,hold:.1,lean:3,sway:14,nod:0,grip:.72,look:0,flop:.1}},
   // 10 Dec night (Hadar): the upside-down Y and the Y with a bent head.
   {name:'גוף 7',nodes:[{x:400.0,y:346.5},{x:459.7,y:288.8},{x:519.4,y:346.5},{x:459.7,y:205.8}],edges:[{a:0,b:1},{a:1,b:2},{a:1,b:3}],ch:{tempo:1.8,step:.27,squeeze:.46,hold:.1,lean:3,sway:25,nod:24,grip:.72,look:0,flop:.1}},
   {name:'גוף 8',nodes:[{x:400.0,y:346.5},{x:474.6,y:310.1},{x:549.2,y:346.5},{x:474.6,y:227.1},{x:391.6,y:227.1}],edges:[{a:0,b:1},{a:1,b:2},{a:1,b:3},{a:3,b:4}],ch:{tempo:2.5,step:.17,squeeze:.5,hold:.1,lean:0,sway:4,nod:10,grip:0,look:1,flop:0}}];

  // Drawn at stick 83: scaled to L about the feet's centre and the floor.
  BANK.forEach(b=>{const fy=FLOOR-T/2,f=b.nodes.filter(n=>Math.abs(n.y-fy)<1),cx=f.reduce((a,n)=>a+n.x,0)/f.length,s=L/L0;
    b.nodes=b.nodes.map(n=>({x:cx+(n.x-cx)*s,y:fy-(fy-n.y)*s}))});

  // Character within Hadar's ranges (spec §11.6, 10 Dec). Twitch and nods
  // per step are not used on the site. Step size follows tempo the opposite way.
  function character(seed){let s=seed*9301+49297;const r=()=>(s=(s*16807)%2147483647)/2147483647;
    const tempo=.8+r()*1.4,step=Math.max(.15,Math.min(.5,.45-(tempo-.8)/1.4*.26+(r()-.5)*.04));
    return Object.assign({},CH0,{tempo,step,squeeze:.35+r()*.3,hold:r()*.25,sway:16+r()*9,nod:14+r()*21,grip:.5+r()*.5,flop:.2+r()*.5})}

  // Build a body's walk: settle it and let it find a stance first (11.4,
  // 11.7). Returns the sandbox walk state the page runs with live().
  function engine(body,k){CH=k;LOCK=body.lock===undefined?-1:body.lock;const c={nodes:body.nodes.map(n=>({x:n.x,y:n.y})),edges:body.edges.map(e=>({a:e.a,b:e.b}))};
    settle(c,true);const phase=chooseGait(c),w=buildWalk(c,phase);
    if(typeof w==='string')return{nodes:c.nodes,edges:c.edges,still:w};w.phase=phase;
    // How fast its best walk goes on its own (px/s): under WALKS it can't really walk.
    const v=trial(c,phase);return{nodes:c.nodes,edges:c.edges,w,v}}

  // Muscle contraction 0..1 for one walk muscle at walk phase ph (cycles),
  // as the sandbox computes it; -1 when a lying chain's muscle rests. At
  // dir 1 this is the sandbox's own cc(); at dir -1 the order runs the
  // other way (a wave from the other end).
  function contract(m,ph,k,dir){if(m.m){const i=dir>0?m.i:m.m-1-m.i,l=(((ph-i/m.m)%1+1)%1)*m.m;return l<1?contraction(l,k):-1}
    return contraction(((ph+(dir>0?m.off:1-m.off))%1+1)%1,k)}

  // What a point stands on: the floor, or the top of a mock it is above.
  // R: mocks in this file's units {x, y, w, h}.
  function surf(p,R,fy){let s=fy;for(const r of R){const top=r.y-T/2;if(p.x>r.x-T/2&&p.x<r.x+r.w+T/2&&p.y<=top+1&&top<s)s=top}return s}
  // A mock's sides and underside are walls: a point inside goes out the nearest way.
  function walls(p,R){for(const r of R){const h=T/2;if(p.x<=r.x-h||p.x>=r.x+r.w+h||p.y<=r.y-h+1||p.y>=r.y+r.h+h)continue;
    const dl=p.x-(r.x-h),dr=r.x+r.w+h-p.x,db=r.y+r.h+h-p.y,m=Math.min(dl,dr,db);if(m===dl)p.x=r.x-h;else if(m===dr)p.x=r.x+r.w+h;else p.y=r.y+r.h+h}}

  // ---------- Live: the sandbox walk on the page ----------
  // simStep, copied. Changes, and nothing else:
  // - the walk phase comes from ph (think() in joints-fall.js speeds it up,
  //   slows it and stops it), not from time × tempo;
  // - amp (0 standing, 1 walking) scales the walking muscles' squeeze, the
  //   wave's lift, and the loose parts' sway and nod;
  // - each point stands on a surface (floor or a mock top, surf()); a mock's
  //   sides are walls.
  // - the order the walking muscles fire in follows w.wdir, grip follows
  //   w.dir: on a turn the grip turns at once and the muscles' order only once
  //   they have let go (joints-fall.js), so a body never lurches backwards.
  // - w.free (held, thrown, kicking itself up): the 4 px/step speed cap and
  //   the grip are off. The cap is there for the muscles; on a thrown body
  //   it would kill the throw (spec 11.8, step 3).
  // - w.pin {i, x, y}: a hand holds point i. Inside the solver the point is
  //   pulled to the hand each pass, so it stays on the cursor and the rest
  //   hangs from it.
  function live(w,k,ph,amp,dt,R){const fy=FLOOR-T/2,tn=w.tone===undefined?1:w.tone,ms=w.ms===undefined?tn:w.ms;w.t+=dt;w.ph=ph;w.amp=amp;
    const cc=m=>contract(m,ph,k,w.wdir===undefined?w.dir:w.wdir);
    for(const p of w.P){p.s=surf(p,R,fy);let vx=(p.x-p.px)*.99,vy=(p.y-p.py)*.99;const sp=Math.hypot(vx,vy);if(sp>4&&!w.free){vx*=4/sp;vy*=4/sp}p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+1800*dt*dt}
    loosePhysics(w,k,dt,ms);
    w.mus.forEach((m,i)=>{const j=w.lift[i];if(j!==undefined&&cc(m)>.02&&w.P[j].y>w.P[j].s-2)w.P[j].y-=.6*amp});
    for(let it=0;it<14;it++){
      const gb=w.grab===undefined?-1:w.grab;
      // ms: muscle strength. It is the body's tone, except while it dangles
      // from the hand: then its muscles keep a little strength of their own.
      if(ms>.001)for(const m of w.mus){if(m.a===gb||m.b===gb)continue;const c=cc(m);if(c>=0)sat(w.P[m.a],w.P[m.b],m.d0*(1-k.step*amp*c),.35*ms)}
      if(tn>.001||ms>.001){
      for(const q of w.post){if(q.u===gb||q.a===gb)continue;if(q.u===undefined){if(w.kick){sat(w.P[q.a],w.P[q.b],q.d0*(1-KICK*w.kick*Math.sin(6.2832*(ph+q.b*.37+q.a*.19))),.15*ms);continue}sat(w.P[q.a],w.P[q.b],q.d0,.15*tn);continue}
        const U=w.P[q.u],Q=w.P[q.q],dx=Q.x+q.d0*Math.sin(q.th)-U.x,dy=Q.y-q.d0*Math.cos(q.th)-U.y,kk=q.k*ms;
        U.x+=dx*kk;U.y+=dy*kk;Q.x-=dx*kk*.15;Q.y-=dy*kk*.15}
      for(const g of w.bars){if(g.a===gb||g.b===gb)continue;const A=w.P[g.a],B=w.P[g.b],mx=(A.x+B.x)/2,my=(A.y+B.y)/2,h=Math.hypot(B.x-A.x,B.y-A.y)/2,cx=Math.cos(g.ang)*h,cy=Math.sin(g.ang)*h,f=.2*tn;
        A.x+=(mx-cx-A.x)*f;A.y+=(my-cy-A.y)*f;B.x+=(mx+cx-B.x)*f;B.y+=(my+cy-B.y)*f}}
      for(const s of w.sticks)sat(w.P[s.a],w.P[s.b],s.d0,1);
      if(w.pin){const q=w.P[w.pin.i];q.x+=(w.pin.x-q.x)*.6;q.y+=(w.pin.y-q.y)*.6}
      for(const p of w.P){if(p.y>p.s)p.y=p.s;if(R.length)walls(p,R);if(!w.free&&p.y>=p.s-1.5){if(w.slip){const m=w.slip;if(p.x-p.px>m)p.x=p.px+m;else if(p.x-p.px<-m)p.x=p.px-m}else if((p.x-p.px)*w.dir<0)p.x=p.px}}}
    for(const p of w.P)if(p.y>=p.s-1.5){p.px=p.x-(p.x-p.px)*.3;p.py=p.y}
    for(const q of w.post)if(q.u!==undefined){const U=w.P[q.u],Q=w.P[q.q];let d=Math.atan2(U.x-Q.x,Q.y-U.y)-q.th;d-=2*Math.PI*Math.round(d/(2*Math.PI));q.th+=d;if(Math.abs(d)>.05)q.om*=.5}}

  window.homeJointsBody={L,FLOOR,T,BANK,WALKS,character,engine,live,structure};
})();
