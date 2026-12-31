/* Crowns: the page. An enamel board with brass dividers between the colored regions, and gold crowns you set down on it.
   Tap a square once to cross it out, again for a crown, again to clear it. Drag across squares to cross them out. */
G={P0:'kcrown1-',TABLE:'crowns_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:CW.CFG[n].t,sub:['5 crowns · a gentle start','6 crowns','8 crowns · needs some thought','10 crowns · the full court'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'&&sv.rev?'Revealed':sv&&sv.st==='done'?(sv.res==='w'?'Won · ':'Solved · ')+fmtT(sv.p/10):sv&&sv.st==='play'?'In progress':'',fmtScore:p=>fmtT(p/10),open:(lv,prac)=>{if(!prac&&window.KL&&KL.fresh(G.P0))lesson(lv);else openLevel(lv,prac);},again:()=>openLevel('medium',true),leave:()=>{ph='idle';SND.stopAll();lsnOff();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',fx=[],AUTO=ls.get('kcrown1-auto',true),grp=1,hintC=-1,hintT=0;
const TOP=.27,CS=1.24,fmtT=s=>{s=Math.max(0,s);const m=Math.floor(s/60);return m+':'+String(Math.floor(s%60)).padStart(2,'0');};
const PAL=['#d8351f','#ee7a0c','#f0bd12','#4fa226','#0c8f78','#1877de','#4347d3','#8f3cc7','#de4388','#7f8b9b'];
/* the picture is as wide as its frame on the page */
const fit=()=>{const a=sizeCv(.94,1.0),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
const total=()=>S.t+S.g.pen;
function save(){if(S.prac||S.st!=='play')return;const g=S.g;ls.set(keyOf(S.lv),{st:'play',m:Array.from(g.m),t:+S.t.toFixed(1),pen:g.pen,hints:g.hints,r:S.run?1:0,lk:g.lk||[]});}
function openLevel(lv,prac,fix){const seed=prac?(fix||newSeed()%100000+500):20261206+DAY,sv=prac?null:savedOf(lv),D=board(seed,lv,prac);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:CW.start(D),t:0,run:false,sv};
  if(sv&&sv.st==='play'&&sv.m&&sv.m.length===D.N*D.N){const g=S.g;g.m=Uint8Array.from(sv.m);g.pen=sv.pen||0;g.hints=sv.hints||0;S.t=sv.t||0;S.run=!!sv.r;g.lk=(sv.lk||[]).filter(c=>D.sol[c]&&g.m[c]===2);}
  if(S.st==='done')for(let c=0;c<D.N*D.N;c++)S.g.m[c]=D.sol[c]?2:0;
  ph=S.st==='done'?'over':'play';fx=[];hintC=-1;hintT=0;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();hud();scene();firstHow(G.P0);
  if(S.st==='done')setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);else say('You v '+D.rival.name+'. One crown in every row, column and color. Crowns can’t touch.');}
/* today's board is worked out once and kept, so reopening a level is instant (the biggest board can take a moment to make) */
function board(seed,lv,prac){if(prac)return CW.day(seed,lv);const k=G.P0+'bd-'+lv,c=ls.get(k,null);if(c&&c.d===DAY&&c.reg&&c.reg.length===CW.CFG[lv].N*CW.CFG[lv].N)return {lv,C:CW.CFG[lv],seed,N:CW.CFG[lv].N,reg:c.reg,sol:Uint8Array.from(c.sol),logic:true,steps:c.steps,rival:c.rival};
  const D=CW.day(seed,lv);ls.set(k,{d:DAY,reg:D.reg,sol:Array.from(D.sol),steps:D.steps,rival:D.rival});return D;}
function hud(){const g=S.g,done=S.st==='done'&&S.sv;$('gTime').textContent=fmtT(done?S.sv.p/10:total());$('gDone').textContent=CW.count(g)+'/'+S.D.N;$('gNeed').textContent=fmtT(S.D.rival.time);$('gRiv').textContent=S.D.rival.name;$('bRes').hidden=S.st==='play';
  $('bUndo').disabled=S.st!=='play'||!g.hist.length;$('bHint').disabled=S.st!=='play';{const rv=$('bReveal');if(rv){rv.disabled=S.st!=='play'||!!S.lesson;if(S.st!=='play'){delete rv.dataset.arm;rv.textContent='👁 Reveal';}}}$('bAuto').classList.toggle('on',AUTO);$('bAuto').setAttribute('aria-pressed',AUTO?'true':'false');}
const pos=c=>{const N=S.D.N;return new THREE.Vector3(c%N-(N-1)/2,TOP,Math.floor(c/N)-(N-1)/2);};
/* one gold crown: a flared band, five points with pearls, jewels round the band and a velvet cap */
function crownParts(){const T=THREE,gold=S3D.std(0xf3c552,{metalness:1,roughness:.2,envMapIntensity:1.5}),velvet=S3D.std(0x6f1422,{roughness:.95}),ruby=S3D.std(0xd6203a,{roughness:.15,metalness:.2,emissive:0x7a0d1c,emissiveIntensity:.5,envMapIntensity:1.6}),sapph=S3D.std(0x2456d8,{roughness:.15,metalness:.2,emissive:0x10286e,emissiveIntensity:.5,envMapIntensity:1.6}),pearl=S3D.std(0xfdf7ea,{roughness:.25,envMapIntensity:1.2});
  const band=new T.LatheGeometry([[.285,0],[.31,.015],[.31,.07],[.285,.085],[.265,.2],[.3,.3],[.33,.34]].map(p=>new T.Vector2(p[0],p[1])),40);gold.side=T.DoubleSide;
  return {gold,velvet,ruby,sapph,pearl,band,spike:new T.ConeGeometry(.085,.26,14),ball:new T.SphereGeometry(.042,14,10),gem:new T.SphereGeometry(.036,12,8),cap:new T.SphereGeometry(.262,24,12,0,Math.PI*2,0,Math.PI/2),rim:new T.TorusGeometry(.3,.022,10,40),arch:new T.TorusGeometry(.275,.026,8,28,Math.PI)};}
function makeCrown(){const T=THREE,P=X.cp,g=new T.Group(),b=new T.Mesh(P.band,P.gold);b.castShadow=true;g.add(b);
  [.03,.3].forEach((y,i)=>{const r=new T.Mesh(P.rim,P.gold);r.rotation.x=Math.PI/2;r.position.y=y;r.scale.setScalar(i?1.04:1.02);g.add(r);});
  const cap=new T.Mesh(P.cap,P.velvet);cap.position.y=.2;cap.scale.set(.96,.5,.96);g.add(cap);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2+Math.PI/2,sx=Math.cos(a),sz=Math.sin(a),s=new T.Mesh(P.spike,P.gold);s.position.set(sx*.3,.45,sz*.3);s.rotation.set(sz*.22,0,-sx*.22);s.castShadow=true;g.add(s);
    const p=new T.Mesh(P.ball,P.pearl);p.position.set(sx*.33,.6,sz*.33);g.add(p);const a2=a+Math.PI/5,j=new T.Mesh(P.gem,i%2?P.sapph:P.ruby);j.position.set(Math.cos(a2)*.292,.145,Math.sin(a2)*.292);j.scale.set(1,1.25,.7);j.lookAt(0,.145,0);g.add(j);
    const j2=new T.Mesh(P.gem,i%2?P.ruby:P.sapph);j2.position.set(sx*.29,.145,sz*.29);j2.scale.setScalar(.7);g.add(j2);}
  [0,Math.PI/2].forEach(r=>{const a=new T.Mesh(P.arch,P.gold);a.position.y=.3;a.rotation.y=r;a.scale.y=.62;a.castShadow=true;g.add(a);});const top=new T.Mesh(P.ball,P.gold);top.position.y=.5;top.scale.setScalar(1.7);g.add(top);g.scale.setScalar(CS);return g;}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.1,live:()=>!isHome()&&X&&(ph==='play'||fx.length>0||hintT>0)}),key:''};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);cam();}});}
  if(X.key!==S.lv+'|'+S.seed){X.key=S.lv+'|'+S.seed;const T=THREE,sc=new T.Scene(),D=S.D,N=D.N,W=N+.5;
    S3D.indoor(sc,X.st,{at:[0,0,0],pos:[-3.5,10,5],box:N*.75+1.5,intensity:.5,key:1.25,amb:.2,hemi:.28,bg:0x15171d,fogNear:40,fogFar:120});S3D.lens(cv.parentNode);
    /* table: dark leather, then a walnut frame with a brass bed for the tiles */
    const tb=new T.Mesh(new T.PlaneGeometry(80,80),S3D.std(0xffffff,{map:S3D.tex(256,256,(x,Wd,H)=>{x.fillStyle='#252a35';x.fillRect(0,0,Wd,H);S3D.noise(x,Wd,H,4200,['rgba(255,255,255,.035)','rgba(0,0,0,.14)'],1.4,4);},[16,16]),roughness:.8}));tb.rotation.x=-Math.PI/2;tb.position.y=-.24;tb.receiveShadow=true;sc.add(tb);
    const fr=new T.Mesh(new T.RoundedBoxGeometry(W+.9,.4,W+.9,4,.14),S3D.std(0xffffff,{map:S3D.wood([2,2],17,24),roughness:.38,envMapIntensity:.9}));fr.position.y=-.04;fr.castShadow=fr.receiveShadow=true;sc.add(fr);
    const brass=S3D.std(0xd8b25a,{metalness:1,roughness:.3,envMapIntensity:1.2}),bed=new T.Mesh(new T.BoxGeometry(W-.14,.1,W-.14),S3D.std(0x3a2d18,{metalness:.8,roughness:.5}));bed.position.y=.15;bed.receiveShadow=true;sc.add(bed);
    /* enamel tiles, colored by region */
    const tg=new T.RoundedBoxGeometry(.93,.14,.93,3,.05),tm=S3D.std(0xffffff,{roughness:.2,metalness:0,envMapIntensity:.7}),tiles=new T.InstancedMesh(tg,tm,N*N),M=new T.Matrix4(),col=new T.Color();
    for(let c=0;c<N*N;c++){const p=pos(c);M.makeTranslation(p.x,TOP-.07,p.z);tiles.setMatrixAt(c,M);col.set(PAL[D.reg[c]]);tiles.setColorAt(c,col);}tiles.instanceColor.needsUpdate=true;tiles.receiveShadow=true;sc.add(tiles);
    /* brass dividers: round the edge and between regions */
    const segs=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=y*N+x;if(x<N-1&&D.reg[c]!==D.reg[c+1])segs.push([x-(N-1)/2+.5,y-(N-1)/2,0]);if(y<N-1&&D.reg[c]!==D.reg[c+N])segs.push([x-(N-1)/2,y-(N-1)/2+.5,1]);}
    const sg=new T.BoxGeometry(.085,.2,1.085),strips=new T.InstancedMesh(sg,brass,segs.length+4),Q=new T.Quaternion(),E=new T.Euler(),S1=new T.Vector3(1,1,1),P=new T.Vector3();
    segs.forEach((s,i)=>{P.set(s[0],TOP-.08,s[1]);E.set(0,s[2]?Math.PI/2:0,0);Q.setFromEuler(E);M.compose(P,Q,S1);strips.setMatrixAt(i,M);});
    [[0,-N/2,1],[0,N/2,1],[-N/2,0,0],[N/2,0,0]].forEach((s,i)=>{P.set(s[0],TOP-.07,s[1]);E.set(0,s[2]?Math.PI/2:0,0);Q.setFromEuler(E);M.compose(P,Q,new T.Vector3(1.5,1.1,(N+.13)/1.085));strips.setMatrixAt(segs.length+i,M);});strips.castShadow=strips.receiveShadow=true;sc.add(strips);
    /* crosses, clash marks and crowns are made per square as they are needed */
    const xt=(a,wd)=>S3D.tex(96,96,(x,Wd,H)=>{x.clearRect(0,0,Wd,H);x.lineCap='round';x.strokeStyle='rgba(255,255,255,'+(a*.55)+')';x.lineWidth=wd+7;x.beginPath();x.moveTo(30,30);x.lineTo(66,66);x.moveTo(66,30);x.lineTo(30,66);x.stroke();x.strokeStyle='rgba(22,22,28,'+a+')';x.lineWidth=wd;x.beginPath();x.moveTo(30,30);x.lineTo(66,66);x.moveTo(66,30);x.lineTo(30,66);x.stroke();});
    X.mk=[new T.MeshBasicMaterial({map:xt(.92,10),transparent:true,depthWrite:false}),new T.MeshBasicMaterial({map:xt(.4,7),transparent:true,depthWrite:false})];X.pg=new T.PlaneGeometry(.8,.8);
    X.red=new T.MeshBasicMaterial({map:S3D.tex(64,64,(x)=>{const g=x.createRadialGradient(32,32,6,32,32,32);g.addColorStop(0,'rgba(255,40,40,.95)');g.addColorStop(.7,'rgba(255,40,40,.55)');g.addColorStop(1,'rgba(255,40,40,0)');x.fillStyle=g;x.fillRect(0,0,64,64);}),transparent:true,depthWrite:false});
    X.cp=crownParts();X.cell=[];X.grp=new T.Group();sc.add(X.grp);for(let c=0;c<N*N;c++)X.cell.push({});
    X.glow=S3D.glow(0xfff1b0,2.2);X.glow.visible=false;sc.add(X.glow);X.sparks=S3D.spray(160,{size:.13,life:.7,gravity:5,color:0xffe28a,opacity:1});sc.add(X.sparks);
    const cm=new T.PerspectiveCamera(32,w/h,.3,300);X.st.scene=sc;X.st.cam=cm;refresh();}
  X.st.size(w,h);cam();X.st.dirty=true;}
function cam(){const c=X.st.cam,N=S.D.N,el=1.12,e=N/2+.72,v=new THREE.Vector3();let lo=4,hi=90;
  /* the nearest distance at which the whole frame is in the picture */
  for(let i=0;i<22;i++){const d=(lo+hi)/2;c.position.set(0,Math.sin(el)*d,Math.cos(el)*d+.12);c.lookAt(0,.1,.12);c.updateMatrixWorld();c.updateProjectionMatrix();let ok=true;for(const q of [[-e,-e],[e,-e],[-e,e],[e,e]]){v.set(q[0],.2,q[1]).project(c);if(Math.abs(v.x)>.985||Math.abs(v.y)>.97)ok=false;}if(ok)hi=d;else lo=d;}
  c.position.set(0,Math.sin(el)*hi,Math.cos(el)*hi+.12);c.lookAt(0,.1,.12);
  /* center the board top to bottom */
  c.updateMatrixWorld();const t=v.set(0,.2,-e).project(c).y,b=v.set(0,.2,e).project(c).y,off=(t+b)/2;if(c.setViewOffset){const H=X.st.h||1,W=X.st.w||1;c.setViewOffset(W,H,0,Math.round(-off*H/2),W,H);}X.st.dirty=true;}
function part(c,k){const q=X.cell[c];if(q[k])return q[k];const T=THREE,p=pos(c);let m;if(k==='cr'){m=makeCrown();m.position.copy(p);}
  else if(k==='lk'){m=new T.Group();if(!X.lkM){X.lkM=S3D.std(0x18c27a,{metalness:.6,roughness:.25,emissive:0x0a7a48,emissiveIntensity:.9});X.lkG=new T.TorusGeometry(.445,.075,10,40);
      X.lkT=new T.MeshBasicMaterial({map:S3D.tex(64,64,x=>{x.clearRect(0,0,64,64);x.fillStyle='#0e8a55';x.beginPath();x.arc(32,32,26,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(32,26,9,Math.PI,0);x.stroke();x.fillStyle='#fff';x.fillRect(19,26,26,20);}),transparent:true,depthTest:false});}
    const r=new T.Mesh(X.lkG,X.lkM);r.rotation.x=Math.PI/2;r.position.set(p.x,TOP+.03,p.z);m.add(r);const b=new T.Mesh(new T.PlaneGeometry(.42,.42),X.lkT);b.rotation.x=-Math.PI/2;b.position.set(p.x+.27,TOP+.06,p.z+.29);b.renderOrder=7;m.add(b);}
  else{m=new T.Mesh(X.pg,k==='rd'?X.red:X.mk[0]);m.rotation.x=-Math.PI/2;m.position.set(p.x,TOP+(k==='rd'?.006:.01),p.z);if(k==='rd')m.scale.setScalar(1.25);m.renderOrder=k==='rd'?2:3;}X.grp.add(m);return q[k]=m;}
function refresh(){const g=S.g,D=S.D,N=D.N,ru=AUTO?CW.ruled(D,g):null,cl=CW.clashes(D,g);
  for(let c=0;c<N*N;c++){const q=X.cell[c],v=g.m[c],anim=fx.some(a=>a.c===c&&(a.k==='pop'));
    if(v===2||q.cr){const m=v===2?part(c,'cr'):q.cr;if(!anim){m.visible=v===2;if(v===2&&!fx.some(a=>a.c===c)){const p=pos(c);m.position.copy(p);m.rotation.set(0,0,0);m.scale.setScalar(CS);}}}
    const showX=v===1||(v===0&&ru&&ru[c]);if(showX||q.x){const m=part(c,'x');m.visible=!!showX;if(showX)m.material=X.mk[v===1?0:1];}
    if(cl[c]||q.rd){const m=part(c,'rd');m.visible=!!cl[c]&&v===2;}
    /* a crown placed by a hint is locked: an emerald ring round its base and a padlock on the square */
    const lk=!!(g.lk&&g.lk.includes(c))&&v===2;if(lk||q.lk){const m=part(c,'lk');m.visible=lk;}}
  /* red bars join every pair of crowns that clash, so it is plain which two are the problem */
  if(!X.bars){X.bars=new THREE.Group();X.grp.add(X.bars);X.barM=new THREE.MeshBasicMaterial({color:0xff2d2d,transparent:true,opacity:.9,depthTest:false});}
  while(X.bars.children.length)X.bars.remove(X.bars.children[0]);X.nClash=0;
  {const cs=[];for(let c=0;c<N*N;c++)if(g.m[c]===2&&cl[c])cs.push(c);X.nClash=cs.length;for(let a=0;a<cs.length;a++)for(let b=a+1;b<cs.length;b++)if(clashWhy(D,cs[a],cs[b])){const p=pos(cs[a]),q=pos(cs[b]),len=p.distanceTo(q),m=new THREE.Mesh(new THREE.BoxGeometry(.13,.02,len),X.barM);m.position.set((p.x+q.x)/2,TOP+.05,(p.z+q.z)/2);m.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);m.renderOrder=8;X.bars.add(m);}}
  X.st.dirty=true;}
/* why two crowns clash, in words */
function clashWhy(D,c,d){const N=D.N,y=Math.floor(c/N),q=c%N,y2=Math.floor(d/N),q2=d%N;return y===y2?'in the same row':q===q2?'in the same column':D.reg[c]===D.reg[d]?'in the same color':(Math.abs(y-y2)<=1&&Math.abs(q-q2)<=1)?'touching':'';}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);if(X.sparks.step(dt))X.st.dirty=true;
  if(fx.length){X.st.dirty=true;fx=fx.filter(a=>{a.t+=dt;if(a.t<0)return true;const q=X.cell[a.c],m=q.cr,p=pos(a.c);if(!m)return false;
      if(a.k==='drop'){const u=Math.min(1,a.t/.42);/* fall, then a small bounce */const y=u<.62?1.5*(1-(u/.62)*(u/.62)):.16*Math.sin((u-.62)/.38*Math.PI)*(1-(u-.62)/.38);m.position.set(p.x,p.y+y,p.z);m.rotation.y=(1-u)*1.6;m.scale.setScalar(CS*(u<.62?1:1+.06*Math.sin((u-.62)/.38*Math.PI)));if(!a.hit&&u>=.62){a.hit=1;SND.tone({f:1900,f2:1500,d:.09,g:.1,type:'triangle'});SND.noise({f:3200,q:3,d:.05,g:.1});}if(u>=1){m.position.copy(p);m.rotation.y=0;m.scale.setScalar(CS);return false;}return true;}
      if(a.k==='shake'){const u=Math.min(1,a.t/.4);m.position.x=p.x+Math.sin(u*Math.PI*6)*.07*(1-u);m.rotation.z=Math.sin(u*Math.PI*6)*.12*(1-u);if(u>=1){m.position.copy(p);m.rotation.z=0;return false;}return true;}
      if(a.k==='pop'){const u=Math.min(1,a.t/.22);m.visible=true;m.position.set(p.x,p.y+u*.5,p.z);m.scale.setScalar(CS*(1-u));if(u>=1){m.visible=false;m.scale.setScalar(CS);m.position.copy(p);return false;}return true;}
      if(a.k==='win'){const u=Math.min(1,a.t/.8);m.position.y=p.y+Math.sin(u*Math.PI)*.75;m.rotation.y=u*Math.PI*2;if(!a.hit&&u>.5){a.hit=1;X.sparks.emit(new THREE.Vector3(p.x,p.y+.7,p.z),new THREE.Vector3(0,2.4,0),2.6,14);}if(u>=1){m.position.copy(p);m.rotation.y=0;return false;}return true;}
      return false;});if(!fx.length)refresh();}
  if(X.lring)X.lring.visible=false;if(S.lesson===1&&hintC>=0){if(!X.lring||X.lring.parent!==X.st.scene){X.lring=new THREE.Mesh(new THREE.RingGeometry(.6,.74,4),new THREE.MeshBasicMaterial({color:0xffb000,transparent:true,depthTest:false,side:THREE.DoubleSide}));X.lring.rotation.x=-Math.PI/2;X.lring.rotation.z=Math.PI/4;X.lring.renderOrder=9;X.st.scene.add(X.lring);}const q=pos(hintC);X.lring.visible=true;X.lring.position.set(q.x,TOP+.03,q.z);X.lring.material.opacity=.65+.35*Math.sin(now/150);X.st.dirty=true;}
  if(hintT>0){hintT-=dt;X.st.dirty=true;const p=pos(hintC);X.glow.visible=true;X.glow.position.set(p.x,p.y+.35,p.z);X.glow.material.opacity=.45+.4*Math.sin(now/110);if(hintT<=0&&!(S.lesson===1)){X.glow.visible=false;hintC=-1;}}
  if(X.nClash&&ph==='play'){const s=1.45+.22*Math.sin(now/130);for(const q of X.cell)if(q.rd&&q.rd.visible)q.rd.scale.setScalar(s);if(X.barM)X.barM.opacity=.6+.35*Math.sin(now/130);X.st.dirty=true;}
  if(ph==='play'&&S.run){S.t+=dt;$('gTime').textContent=fmtT(total());}}
function cellAt(e){const p=S3D.pick(e,$('cv'),X.st.cam,new THREE.Vector3(0,TOP,0),new THREE.Vector3(0,1,0));if(!p)return -1;const N=S.D.N,x=Math.floor(p.x+N/2),y=Math.floor(p.z+N/2);return x<0||y<0||x>=N||y>=N?-1:y*N+x;}
function after(c,was,now){const g=S.g,D=S.D;if(!S.run)S.run=true;
  if(now===2){fx=fx.filter(a=>a.c!==c);part(c,'cr').visible=true;fx.push({k:'drop',c,t:0});const cl=CW.clashes(D,g);if(cl[c]){setTimeout(()=>{if(S&&S.g===g&&g.m[c]===2){SND.tone({f:170,d:.12,g:.14,type:'square'});for(let d=0;d<D.N*D.N;d++)if(cl[d]&&g.m[d]===2&&!fx.some(a=>a.c===d))fx.push({k:'shake',c:d,t:0});}},430);let why='';for(let d=0;d<D.N*D.N&&!why;d++)if(d!==c&&g.m[d]===2)why=clashWhy(D,c,d);say('⚠ Clash: two crowns '+(why||'too close')+'. Move one of the crowns joined by the red bar.','warn');}else say(CW.count(g)+' of '+D.N+' crowns down.',CW.count(g)===D.N?'good':'');}
  else if(was===2){fx=fx.filter(a=>a.c!==c);fx.push({k:'pop',c,t:0});SND.tone({f:500,f2:300,d:.08,g:.08});}
  else SND.tone({f:now===1?520:380,d:.035,g:.07,type:'triangle'});
  refresh();save();hud();if(CW.won(D,g)){end();return;}
  if(now!==2&&!S.lesson){const cl=CW.clashes(D,g);let a=-1,b=-1;for(let x=0;x<D.N*D.N&&b<0;x++)if(cl[x]&&g.m[x]===2)for(let y=x+1;y<D.N*D.N;y++)if(cl[y]&&g.m[y]===2&&clashWhy(D,x,y)){a=x;b=y;break;}if(b>=0)say('⚠ Still a clash: two crowns '+clashWhy(D,a,b)+'.','warn');}
  if(S.lesson)lsnStep();}
function tap(c){if(!S||S.st!=='play'||ph!=='play'||c<0)return;if(S.lesson===1&&c!==S.lc){KL.nudge();return;}const g=S.g,was=g.m[c],now=(was+1)%3;if(g.lk&&g.lk.includes(c)){SND.tone({f:240,d:.07,g:.08,type:'square'});say('🔒 That crown came from a hint. It is locked in.');return;}CW.set(S.D,g,c,now);after(c,was,now);}
function end(){if(S.lesson){lsnEnd();return;}const g=S.g,D=S.D,t=total(),res=t<D.rival.time?'w':'l';S.st='done';S.sv={st:'done',p:Math.round(t*10),hints:g.hints,res};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';hintT=0;X.glow.visible=false;
  const N=D.N;let k=0;for(let c=0;c<N*N;c++)if(g.m[c]===2){fx=fx.filter(a=>a.c!==c);fx.push({k:'win',c,t:-.45-.11*(k++)});}SND.chime();setTimeout(()=>SND.chime(),420);if(res==='w'){SND.crowd(.2,2);if(!calm())confetti(70);}hud();say('Every crown in place.','good');const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},2300);}
function reveal(){const g=S.g,D=S.D,N=D.N;track('reveal',{level:S.lv});let k=0;for(let c=0;c<N*N;c++){const want=D.sol[c]?2:0;if(g.m[c]===2&&!D.sol[c]){fx=fx.filter(a=>a.c!==c);fx.push({k:'pop',c,t:0});}g.m[c]=want;if(want===2&&!fx.some(a=>a.c===c)){part(c,'cr').visible=true;if(!(g.lk||[]).includes(c))fx.push({k:'drop',c,t:-.1*(k++)});}}
  S.st='done';S.sv={st:'done',p:Math.round(total()*10),hints:g.hints,res:'l',rev:1};if(!S.prac)ls.set(keyOf(S.lv),S.sv);ph='over';hintT=0;X.glow.visible=false;refresh();hud();say('Here is the answer. Revealed boards are not posted.');const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},1800);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival;if(sv.rev){$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:'rev'});endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:'Revealed',big:'👁',badge:R.name+' '+fmtT(R.time),stats:[[String(D.N),'Crowns'],[String(sv.hints||0),'Hints'],[D.C.t,'Board']],note:'You looked at the answer, so nothing is posted. Try a practice board.',level:S.lv,putts:sv.p,secs:Math.max(5,Math.round(sv.p/10)),canPost:false,again:'Practice board'});return;}$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,secs:Math.round(sv.p/10)});const pen=(sv.hints||0)*CW.HINT;
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?'You beat '+R.name+'!':'Solved. '+R.name+' was quicker',big:fmtT(sv.p/10),badge:R.name+' '+fmtT(R.time),stats:[[String(D.N),'Crowns'],[String(sv.hints||0),'Hints'],[D.C.t,'Board']],
    note:pen?'Hints added '+pen+' seconds.':'No hints. Regal.',level:S.lv,putts:sv.p,secs:Math.max(5,Math.round(sv.p/10)),canPost:!S.prac,again:'Practice board'});}
function shareTxt(){const sv=S.sv,R=S.D.rival;return `Crowns 👑 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${fmtT(sv.p/10)}${sv.hints?' · '+sv.hints+' hint'+(sv.hints===1?'':'s'):' · no hints'}${sv.res==='w'?' ✅ beat '+R.name:''}\nOne crown per row, column and color. https://kiwisart.com/crowns/`;}
function bind(cv){let d0=null;
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}const c=cellAt(e);d0={c,paint:false,g:0};});
  cv.addEventListener('pointermove',e=>{if(!d0||d0.c<0||!S||S.st!=='play')return;const c=cellAt(e);if(c<0||c===d0.last)return;if(S.lesson===1)return;if(!d0.paint){if(c===d0.c)return;if(S.g.m[d0.c]===2)return;/* a drag that starts on an empty or crossed square crosses out what it passes */d0.paint=true;d0.g=++grp;if(S.g.m[d0.c]===0&&CW.set(S.D,S.g,d0.c,1,d0.g))after(d0.c,0,1);}
    d0.last=c;if(S.g.m[c]===0&&CW.set(S.D,S.g,c,1,d0.g))after(c,0,1);});
  cv.addEventListener('pointerup',e=>{if(d0&&!d0.paint)tap(d0.c);d0=null;});cv.addEventListener('pointercancel',()=>{d0=null;});
  $('bUndo').addEventListener('click',()=>{if(!S||S.st!=='play')return;const before=Array.from(S.g.m);if(CW.undo(S.D,S.g)){(S.g.lk||[]).forEach(c=>{S.g.m[c]=2;});for(let c=0;c<before.length;c++)if(before[c]===2&&S.g.m[c]!==2){fx=fx.filter(a=>a.c!==c);fx.push({k:'pop',c,t:0});}else if(before[c]!==2&&S.g.m[c]===2){part(c,'cr').visible=true;fx.push({k:'drop',c,t:0});}refresh();save();hud();say('Took that back.');}});
  $('bHint').addEventListener('click',()=>{if(!S||S.st!=='play')return;if(S.g.hints>=3){say('No hints left: three per puzzle.','warn');return;}const g=S.g,D=S.D,h=CW.hint(D,g);if(!h)return;if(!S.run)S.run=true;g.hints++;g.pen+=CW.HINT;
    if(h.wrong!=null){const c=h.wrong;CW.set(D,g,c,0);fx=fx.filter(a=>a.c!==c);fx.push({k:'pop',c,t:0});hintC=c;hintT=1.6;refresh();save();hud();say('That crown was in the wrong square, so it is gone. '+CW.HINT+' seconds added.','warn');return;}
    const c=h.crown,was=g.m[c];CW.set(D,g,c,2);g.hist.pop();(g.lk=g.lk||[]).push(c);hintC=c;hintT=2.4;after(c,was,2);if(S.st==='play')say('🔒 Hint: a crown is locked in here, the only square its '+({row:'row',col:'column',reg:'color'}[h.why]||'color')+' can use. '+(3-g.hints)+' hint'+(3-g.hints===1?'':'s')+' left. '+CW.HINT+' seconds added.','warn');});
  /* Reveal: show the answer. Two taps, nothing is posted, and the board counts as revealed, not solved */
  $('bReveal').addEventListener('click',function(){if(!S||S.st!=='play'||S.lesson)return;if(!this.dataset.arm){this.dataset.arm=1;this.textContent='Tap again to reveal';const b=this;setTimeout(()=>{if(b.dataset.arm){delete b.dataset.arm;b.textContent='👁 Reveal';}},3000);return;}delete this.dataset.arm;this.textContent='👁 Reveal';reveal();});
  $('bAuto').addEventListener('click',()=>{AUTO=!AUTO;ls.set('kcrown1-auto',AUTO);if(S){refresh();hud();say(AUTO?'Auto ✕ on: squares a crown rules out are crossed for you.':'Auto ✕ off: cross squares out yourself.');}});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(k==='u'||k==='z')$('bUndo').click();else if(k==='h')$('bHint').click();else if(k==='a')$('bAuto').click();});}
/* ---------- first-run lesson: a fixed 5-crown board. The first three crowns are walked through (each is the game's own next hint), the last two are the player's. ---------- */
let AUTO0=null;
function lesson(back){ls.set(G.P0+'seenhow',true);AUTO0=AUTO;AUTO=true;openLevel('easy',true,502);S.lesson=1;S.back=back||'easy';S.ln=0;$('dayChip').textContent='Lesson · 5 crowns';KL.begin(G.P0);
  if(!lesson.b){lesson.b=true;$('ctl').addEventListener('click',e=>{if(S&&S.lesson===1){e.stopImmediatePropagation();e.preventDefault();KL.nudge();}},true);}lsnStep();}
function lsnStep(){if(!S||!S.lesson)return;const g=S.g,D=S.D,n=CW.count(g),t=KL.tap(),skip=()=>lsnQuit('lesson_skip');
  if(n>=3||S.lesson===2){if(S.lesson===1){S.lesson=2;hintT=0;hintC=-1;X.glow.visible=false;}KL.bar($('msg'),4,4,'Your turn: place the last '+(D.N-n===1?'crown':'two crowns')+'. Stuck? Press Hint.',skip);return;}
  const h=lsnFind(D,g);if(!h){S.lesson=2;lsnStep();return;}const c=h.crown,w=({row:'row',col:'column',reg:'color'})[h.why]||'color';S.lc=c;hintC=c;hintT=1e9;X.st.dirty=true;
  if(g.m[c]===1){KL.bar($('msg'),n+1,4,'One tap marks ✕ (no crown). <b>'+t+' again</b> for a crown.',skip);return;}
  KL.bar($('msg'),n+1,4,[ 'Each row, column and color gets one crown. This color has just one square. <b>'+t+' it twice.</b>',
    'The crown put ✕ on its row, column, color and neighbors. One square is left in this '+w+'. <b>'+t+' it twice.</b>',
    'Same idea: the only square left in its '+w+'. <b>'+t+' it twice.</b>'][n],skip);}
/* the next teachable move: a color, row or column with no crown yet and exactly one square not crossed out */
function lsnFind(D,g){const N=D.N,ru=CW.ruled(D,g),open=c=>g.m[c]!==2&&!ru[c],all=[...Array(N*N).keys()],us=[];for(let i=0;i<N;i++)us.push(['reg',all.filter(c=>D.reg[c]===i)]);for(let i=0;i<N;i++){us.push(['row',all.filter(c=>Math.floor(c/N)===i)]);us.push(['col',all.filter(c=>c%N===i)]);}
  for(const [w,cs] of us){if(cs.some(c=>g.m[c]===2))continue;const o=cs.filter(open);if(o.length===1&&D.sol[o[0]])return {crown:o[0],why:w};}return null;}
function lsnOff(){if(S&&S.lesson){S.lesson=0;hintT=0;hintC=-1;if(X&&X.glow)X.glow.visible=false;}if(AUTO0!=null){AUTO=AUTO0;AUTO0=null;}if(window.KL)KL.off();}
function lsnQuit(how,prac){const back=(S&&S.back)||'easy';lsnOff();KL.done(G.P0,how);if(prac)openLevel('easy',true);else openLevel(back);}
function lsnEnd(){ph='over';hintT=0;X.glow.visible=false;SND.chime();if(!calm())confetti(50);setTimeout(()=>{if(!S||!S.lesson||isHome())return;KL.end({title:'That’s Crowns',big:'👑 × 5',text:'One crown in every row, column and color, and no two crowns touching, not even at a corner. Find the square that has to be a crown, place it, and let the ✕ marks show you the next one.',buttons:[['Play today’s board',()=>lsnQuit('lesson_done'),1],['Practice first',()=>lsnQuit('lesson_done',1)]]});},1100);}
bindShell();homeTiles();if(window.KL)KL.howButton('Play the lesson',()=>lesson(S&&!S.prac?S.lv:'easy'));
window.__g={get S(){return S;},get X(){return X;},get X3(){return X;},get ph(){return ph;},get busy(){return fx.length>0;},CW,tap,open:openLevel};
