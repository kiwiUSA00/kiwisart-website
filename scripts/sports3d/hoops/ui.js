/* Hoops: the page. A gym, five spots round the arc, three balls at each. Pull down on the picture to load the shot (farther = harder),
   slide left or right to aim, and let go. The dotted arc shows the start of the flight. */
G={P0:'khoops1-',TABLE:'hoops_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:HP.CFG[n].t,sub:['Close in · long aiming arc','Mid-range','From the three-point line · short arc','Deep · barely any arc'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won · ':sv.res==='t'?'Tied · ':'')+sv.score+' pts':sv&&sv.st==='play'?'In progress · '+(sv.score||0)+' pts':'',
  fmtScore:p=>(100-p)+' pts',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';tok++;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',tok=0,drag=null,an=null,mv=null;
const aim={da:0,v:7,lo:6,hi:9};
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1000);}
const secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000),V3=a=>new THREE.Vector3(a[0],a[1],a[2]);
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',got:S.got,score:S.score,t:secs()});}
function openLevel(lv,prac){tok++;const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=HP.day(seed,lv);
  S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',got:[],score:0,t:0,t0:Date.now(),sv,sol:[]};
  if(sv&&sv.got){S.got=sv.got.slice(0,D.total);S.score=S.got.reduce((a,g,i)=>a+(g?HP.worth(D,i):0),0);S.t=sv.t||0;}
  ph='idle';an=null;mv=null;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();hud();firstHow(G.P0);
  if(S.st==='done'){ph='over';camAt(4,1);setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}
  camAt(spotNow(),1);if(!S.got.length)say('Beat '+D.rival.name+'’s '+D.rival.score+'. Pull down on the picture to load a shot, slide to aim, let go to shoot.');ready(true);}
const spotNow=()=>Math.min(4,Math.floor(S.got.length/S.D.per));
function hud(){const D=S.D,n=S.got.length,done=S.st==='done';$('gSpot').textContent=(Math.min(4,Math.floor(Math.min(n,D.total-1)/D.per))+1)+'/5';$('gScore').textContent=S.score;$('gRiv').textContent=D.rival.score;$('gRivN').textContent=D.rival.name;$('bRes').hidden=!done;
  const k=n%D.per;$('gBalls').innerHTML=done?'–':[0,1,2].map(i=>'<i class="'+(i<k?'used':i===D.per-1?'gold':'')+'"></i>').join('');const on=ph==='aim';['bAl','bAr','bPm','bPp','bGo'].forEach(id=>$(id).disabled=!on);}
/* ---------- the scene ---------- */
function courtTex(){/* 18 m square of floor centered 6 m out from the hoop */return S3D.tex(1024,1024,(x,W,H)=>{const sc=W/18,px=v=>W/2+v*sc,pz=z=>H/2+(z-6)*sc;
    for(let i=0;i<64;i++){const b=196+((i*37)%22);x.fillStyle='rgb('+b+','+(b-44)+','+(b-98)+')';x.fillRect(i*16,0,16,H);x.fillStyle='rgba(70,35,10,.25)';x.fillRect(i*16,0,1,H);}
    const R=S3D.rng(4);for(let i=0;i<500;i++){x.fillStyle='rgba(70,35,10,'+(.05+R()*.08)+')';x.fillRect(Math.floor(R()*64)*16,R()*H,16,1.5);}S3D.noise(x,W,H,5000,['rgba(255,255,255,.03)','rgba(0,0,0,.05)'],2,8);
    x.fillStyle='rgba(31,79,154,.85)';x.fillRect(px(-2.45),pz(-1.2),4.9*sc,5.8*sc);x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(px(-2.45),pz(-1.2),4.9*sc,5.8*sc);
    x.beginPath();x.arc(px(0),pz(4.6),1.8*sc,0,7);x.stroke();x.beginPath();x.arc(px(0),pz(0),1.25*sc,0,Math.PI);x.stroke();
    x.beginPath();x.arc(px(0),pz(0),6.75*sc,.2,Math.PI-.2);x.stroke();x.beginPath();x.moveTo(px(-6.62),pz(-1.2));x.lineTo(px(-6.62),pz(1.35));x.moveTo(px(6.62),pz(-1.2));x.lineTo(px(6.62),pz(1.35));x.stroke();
    x.beginPath();x.moveTo(0,pz(-1.2));x.lineTo(W,pz(-1.2));x.stroke();});}
function ballTex(){return S3D.tex(256,128,(x,W,H)=>{x.fillStyle='#d9661c';x.fillRect(0,0,W,H);S3D.noise(x,W,H,5000,['rgba(0,0,0,.14)','rgba(255,200,150,.08)'],1.2,2.4);x.strokeStyle='#1c1410';x.lineWidth=4;x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.moveTo(W/4,0);x.lineTo(W/4,H);x.moveTo(W*3/4,0);x.lineTo(W*3/4,H);x.stroke();
    x.beginPath();x.moveTo(0,H*.18);x.bezierCurveTo(W*.2,H*.4,W*.3,H*.4,W*.5,H*.18);x.bezierCurveTo(W*.7,H*-.04,W*.8,H*-.04,W,H*.18);x.moveTo(0,H*.82);x.bezierCurveTo(W*.2,H*.6,W*.3,H*.6,W*.5,H*.82);x.bezierCurveTo(W*.7,H*1.04,W*.8,H*1.04,W,H*.82);x.stroke();});}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(1.06,1.3),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.1,exposure:1,live:()=>!isHome()&&X&&ph!=='idle'&&ph!=='over'}),key:''};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);X.st.cam.aspect=w/h;X.st.cam.updateProjectionMatrix();}});
    const T=THREE,sc=new T.Scene();S3D.indoor(sc,X.st,{at:[0,0,3],pos:[-5,13,7],box:13,intensity:.75,key:1.5,amb:.45,hemi:.6,bg:0x1b1f27,fogNear:60,fogFar:160});S3D.lens(cv.parentNode);
    const fl=new T.Mesh(new T.PlaneGeometry(18,18),S3D.std(0xffffff,{map:courtTex(),roughness:.2,envMapIntensity:.9}));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,6);fl.receiveShadow=true;sc.add(fl);
    const fl2=new T.Mesh(new T.PlaneGeometry(80,80),S3D.std(0x8a5a36,{roughness:.5}));fl2.rotation.x=-Math.PI/2;fl2.position.y=-.01;sc.add(fl2);
    /* walls: painted block with a stripe, bleachers with a crowd, a banner */
    const wallT=S3D.tex(256,256,(x,W,H)=>{x.fillStyle='#e7e1d2';x.fillRect(0,0,W,H);for(let j=0;j<8;j++)for(let i=0;i<5;i++){x.strokeStyle='rgba(0,0,0,.1)';x.strokeRect((i+(j%2)*.5)*64-32,j*32,64,32);}x.fillStyle='#1f4f9a';x.fillRect(0,H*.6,W,H*.11);S3D.noise(x,W,H,2000,['rgba(0,0,0,.04)'],2,5);},[6,2]);
    const wm=S3D.std(0xffffff,{map:wallT,roughness:.9,side:T.DoubleSide});[[0,-5.2,0,26],[0,17,Math.PI,26],[-13,6,Math.PI/2,24],[13,6,-Math.PI/2,24]].forEach(([px,pz,ry,wd])=>{const wl=new T.Mesh(new T.PlaneGeometry(wd,9),wm);wl.position.set(px,4.5,pz);wl.rotation.y=ry;sc.add(wl);});
    const ceil=new T.Mesh(new T.PlaneGeometry(26,23),S3D.std(0x2a2f38,{roughness:.9}));ceil.rotation.x=Math.PI/2;ceil.position.set(0,9,6);sc.add(ceil);for(let i=0;i<3;i++)for(let j=0;j<3;j++){const lp=new T.Mesh(new T.PlaneGeometry(2.6,.7),new T.MeshBasicMaterial({color:0xfff6dc}));lp.rotation.x=Math.PI/2;lp.position.set(-7+i*7,8.97,-1+j*6.5);sc.add(lp);}
    const crowd=S3D.tex(512,128,(x,W,H)=>{x.fillStyle='#2a2f3a';x.fillRect(0,0,W,H);const R=S3D.rng(12),cs=['#e5484d','#f2c12e','#3f9bdc','#f4f1ea','#4fbf63','#f0871c','#b9bec6'];for(let j=0;j<5;j++)for(let i=0;i<46;i++){if(R()<.14)continue;const cx=i*11+6+(j%2)*5,cy=j*25+16;x.fillStyle=cs[Math.floor(R()*cs.length)];x.fillRect(cx-4,cy,8,10);x.fillStyle=['#e0b48f','#c98f63','#9a6a45','#6f4a30'][Math.floor(R()*4)];x.beginPath();x.arc(cx,cy-3,3.6,0,7);x.fill();}},[2,1]);
    for(let i=0;i<4;i++){const st=new T.Mesh(new T.BoxGeometry(26,.5,.8),S3D.std(0x3a3f4b,{roughness:.8}));st.position.set(0,.25+i*.5,-2.6-i*.6);sc.add(st);}
    const cr=new T.Mesh(new T.PlaneGeometry(26,2.5),new T.MeshBasicMaterial({map:crowd}));cr.position.set(0,1.75,-3.3);cr.rotation.x=-.5;const ban2=null;sc.add(cr);
    const ban=new T.Mesh(new T.PlaneGeometry(5,1.1),new T.MeshBasicMaterial({map:S3D.tex(512,112,(x,W,H)=>{x.fillStyle='#1f4f9a';x.fillRect(0,0,W,H);x.fillStyle='#ffd23f';x.fillRect(0,0,W,8);x.fillRect(0,H-8,W,8);x.font='900 62px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText('KIWI’S GYM',W/2,H/2+3);})}));ban.position.set(0,7.2,-5.15);sc.add(ban);
    /* the hoop: stanchion, glass board, ring, net */
    const steel=S3D.std(0x2b3038,{metalness:.7,roughness:.4}),pad=S3D.std(0x1f4f9a,{roughness:.7});sc.add(S3D.box(.2,3.3,.2,steel,0,1.65,-2.1));sc.add(S3D.box(.26,1.9,.26,pad,0,.95,-2.1));const arm=S3D.box(.14,.14,1.8,steel,0,3.3,-1.25);arm.rotation.x=.1;sc.add(arm);
    const bbT=S3D.tex(256,160,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle='rgba(235,245,255,.2)';x.fillRect(0,0,W,H);x.strokeStyle='#fff';x.lineWidth=9;x.strokeRect(4,4,W-8,H-8);x.lineWidth=7;x.strokeRect(W/2-42,H-76,84,62);});
    const bb=new T.Mesh(new T.BoxGeometry(HP.BB_W*2,HP.BB_Y1-HP.BB_Y0,.03),[0,0,0,0,1,1].map(k=>k?new T.MeshStandardMaterial({map:bbT,transparent:true,roughness:.1,metalness:0,envMapIntensity:1.4}):S3D.std(0xdfe6ee,{roughness:.3})));bb.position.set(0,HP.RIM_Y+(HP.BB_Y0+HP.BB_Y1)/2-3.05,HP.BB_Z-.015);sc.add(bb);
    const rimM=S3D.std(0xf0561c,{metalness:.5,roughness:.35,emissive:0x551400,emissiveIntensity:.3});X.rim=new T.Mesh(new T.TorusGeometry(HP.RIM_R,.016,10,48),rimM);X.rim.rotation.x=Math.PI/2;X.rim.position.set(0,HP.RIM_Y,0);X.rim.castShadow=true;sc.add(X.rim);sc.add(S3D.box(.14,.04,-HP.BB_Z-HP.RIM_R+.03,rimM,0,HP.RIM_Y-.02,(HP.BB_Z-HP.RIM_R)/2));
    const netT=S3D.tex(128,128,(x,W,H)=>{x.clearRect(0,0,W,H);x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=3;for(let i=-4;i<8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32+64,H);x.moveTo(i*32+64,0);x.lineTo(i*32,H);x.stroke();}},[5,1.6]);
    X.net=new T.Mesh(new T.CylinderGeometry(HP.RIM_R-.008,HP.RIM_R*.62,.46,24,4,true),new T.MeshBasicMaterial({map:netT,transparent:true,side:T.DoubleSide,depthWrite:false}));X.net.position.set(0,HP.RIM_Y-.24,0);sc.add(X.net);
    /* ball, its shadow, the aiming dots, the spot marker */
    X.ball=new T.Mesh(new T.SphereGeometry(HP.BALL,28,20),S3D.std(0xffffff,{map:ballTex(),roughness:.7}));X.ball.castShadow=true;sc.add(X.ball);X.gold=S3D.std(0xffd23f,{map:ballTex(),roughness:.45,emissive:0x7a5200,emissiveIntensity:.5});X.plain=X.ball.material;
    X.shadow=S3D.blob(.2,.45);sc.add(X.shadow);X.dots=[];for(let i=0;i<15;i++){const d=new T.Mesh(new T.SphereGeometry(.05,10,8),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.95}));d.visible=false;sc.add(d);X.dots.push(d);}
    X.mark=new T.Mesh(new T.RingGeometry(.3,.38,32),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.8,depthWrite:false}));X.mark.rotation.x=-Math.PI/2;X.mark.position.y=.012;sc.add(X.mark);
    X.sparks=S3D.spray(120,{size:.09,life:.6,gravity:5,color:0xffe9a0,opacity:1});sc.add(X.sparks);
    X.st.scene=sc;X.st.cam=new T.PerspectiveCamera(40,w/h,.1,300);}
  X.st.size(w,h);X.st.cam.aspect=w/h;X.st.cam.updateProjectionMatrix();X.st.dirty=true;}
/* the view from behind a spot */
function camPose(si){const s=S.D.spots[si],ux=s.x/s.d,uz=s.z/s.d;return {p:new THREE.Vector3(s.x+ux*1.9,2.6,s.z+uz*1.9),l:new THREE.Vector3(0,3.75,0)};}
function camAt(si,snap){const c=X.st.cam,q=camPose(si);if(snap){c.position.copy(q.p);c.lookAt(q.l);X.look=q.l.clone();mv=null;}else mv={a:c.position.clone(),al:(X.look||q.l).clone(),b:q.p,bl:q.l,t:0};const s=S.D.spots[si];X.mark.position.set(s.x,.012,s.z);X.st.dirty=true;}
function setRange(si){const sol=S.sol[si]||(S.sol[si]=HP.solve(S.D,si)),r=HP.rng(S.seed*31+si*7),lo=Math.max(HP.VMIN,(sol?sol.v:8)-1-r()*1.1);aim.lo=lo;aim.hi=lo+3;aim.v=lo+1.1;aim.da=0;}
function ready(first){if(!S||S.st!=='play')return;const n=S.got.length,D=S.D;if(n>=D.total){end();return;}const si=spotNow(),fresh=first||n%D.per===0;
  if(fresh){setRange(si);if(!first){camAt(si,0);ph='move';hud();say('On to spot '+(si+1)+'.');return;}}
  ph='aim';const gold=HP.worth(D,n)===2;X.ball.material=gold?X.gold:X.plain;const p=HP.hand(D.spots[si]);X.ball.position.set(p[0],p[1],p[2]);X.ball.visible=true;aimDraw();hud();if(!first&&gold)say('Gold ball: worth 2.');}
function aimDraw(){const si=spotNow(),D=S.D,az=HP.aimAt(D.spots[si])+aim.da,a=HP.arc(D,si,az,aim.v,D.show);X.dots.forEach((d,i)=>{d.visible=ph==='aim'&&i>0;if(a[i])d.position.set(a[i][0],a[i][1],a[i][2]);d.material.opacity=.95-i*.035;d.scale.setScalar(.45+.55*i/14);});X.st.dirty=true;}
function shoot(){if(!S||ph!=='aim')return;const si=spotNow(),D=S.D,az=HP.aimAt(D.spots[si])+aim.da,r=HP.shoot(D,si,az,aim.v);an={r,t:0,hi:0,si,az};ph='fly';X.dots.forEach(d=>d.visible=false);hud();SND.noise({f:500,f2:900,q:.6,d:.18,g:.08});}
function miss(r,si,az){/* where did it come down relative to the ring */let q=null;for(let i=1;i<r.path.length;i++)if(r.path[i-1][1]>=HP.RIM_Y&&r.path[i][1]<HP.RIM_Y){q=r.path[i];break;}if(!q)return 'Well short.';const fx=Math.sin(az),fz=-Math.cos(az),al=q[0]*fx+q[2]*fz,la=q[0]*fz-q[2]*fx;
  return r.board&&!r.rim?'Off the glass and out.':r.rim?'Rattled out.':Math.abs(la)>Math.abs(al)?(la<0?'Wide right.':'Wide left.'):(al<0?'Short.':'Long.');}
function scored(){const r=an.r,n=S.got.length,D=S.D,w=HP.worth(D,n),si=an.si,az=an.az;S.got.push(r.made?(r.swish?2:1):0);an=null;ph='rest';
  if(r.made){S.score+=w;big(r.swish?(w===2?'Swish! +2':'Swish!'):w===2?'Gold! +2':'Good!','',900);say((r.swish?'Nothing but net. ':r.board?'Off the glass and in. ':'It dropped. ')+'+'+w+'.','good');if(w===2&&!calm())confetti(18);}
  else say(miss(r,si,az),'warn');
  save();hud();const my=tok;setTimeout(()=>{if(tok===my&&S)ready();},r.made?750:650);}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);X.sparks.step(dt);const c=X.st.cam;
  if(mv){mv.t+=dt;const u=Math.min(1,mv.t/.8),e=u*u*(3-2*u);c.position.lerpVectors(mv.a,mv.b,e);X.look=mv.al.clone().lerp(mv.bl,e);c.lookAt(X.look);if(u>=1){mv=null;if(ph==='move')ready(true);}}
  if(an){an.t+=dt;const A=an,r=A.r,P=r.path,f=A.t/r.step,i=Math.min(P.length-1,Math.floor(f)),j=Math.min(P.length-1,i+1),k=f-Math.floor(f),b=X.ball;b.position.set(P[i][0]+(P[j][0]-P[i][0])*k,P[i][1]+(P[j][1]-P[i][1])*k,P[i][2]+(P[j][2]-P[i][2])*k);b.rotation.x-=dt*9;
    while(A.hi<r.hits.length&&r.hits[A.hi].t<=A.t){const h=r.hits[A.hi++];if(h.k==='rim'){SND.tone({f:520,f2:380,d:.09,g:Math.min(.3,.1+h.v*.05),type:'triangle'});X.rimK=1;}else{SND.thud(.3);SND.tone({f:180,d:.06,g:.12,type:'square'});}}
    if(r.made&&!A.netted&&A.t>=r.madeT){A.netted=true;X.netK=1;SND.noise({f:2400,f2:900,q:.8,d:.22,g:.2});if(r.swish)SND.chime();X.sparks.emit(new THREE.Vector3(0,HP.RIM_Y-.2,0),new THREE.Vector3(0,1,0),1.4,r.swish?26:12);}
    if(f>=P.length-1){if(!r.made)SND.thud(.2);scored();}}
  if(X.netK>0){X.netK=Math.max(0,X.netK-dt*2.4);const k=Math.sin(X.netK*9)*X.netK;X.net.scale.set(1-k*.12,1+k*.3,1-k*.12);X.net.position.y=HP.RIM_Y-.24-k*.06;}
  if(X.rimK>0){X.rimK=Math.max(0,X.rimK-dt*4);X.rim.position.y=HP.RIM_Y+Math.sin(X.rimK*20)*.008*X.rimK;}
  X.shadow.position.set(X.ball.position.x,.014,X.ball.position.z);X.shadow.visible=X.ball.visible;X.mark.material.opacity=.5+.3*Math.sin(now/300);
  X.st.dirty=true;}
function end(){const D=S.D,res=S.score>D.rival.score?'w':S.score===D.rival.score?'t':'l';S.st='done';S.sv={st:'done',res,score:S.score,got:S.got,p:Math.max(0,100-S.score),secs:secs()};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';X.ball.visible=false;hud();
  if(res==='w'){SND.crowd(.2,2);if(!calm())confetti(70);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},900);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival,got=sv.got||[];$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,score:sv.score});let run=0,best=0;got.forEach(g=>{run=g?run+1:0;best=Math.max(best,run);});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.score>=D.max?'Perfect! Every ball.':sv.res==='w'?'You beat '+R.name+'!':sv.res==='t'?'Tied with '+R.name:R.name+' shot better',big:String(sv.score),badge:R.name+' '+R.score+' · out of '+D.max,
    stats:[[got.filter(Boolean).length+'/'+D.total,'Made'],[String(got.filter(g=>g===2).length),'Swishes'],[String(best),'Best run']],note:'The gold ball at the end of each rack is worth 2.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const sv=S.sv,R=S.D.rival,g=sv.got||[];let rows=[];for(let i=0;i<5;i++)rows.push(g.slice(i*3,i*3+3).map((v,k)=>v?(k===2?'🟡':'🟠'):'⚪').join(''));return `Hoops 🏀 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${rows.join(' ')}\n${sv.score}/${S.D.max} ${sv.res==='w'?'✅ beat '+R.name:sv.res==='t'?'tied with '+R.name:'· '+R.name+' had '+R.score}\nFive spots, three balls each. https://kiwisart.com/hoops/`;}
const clampAim=()=>{aim.v=Math.max(aim.lo,Math.min(aim.hi,aim.v));aim.da=Math.max(-.28,Math.min(.28,aim.da));};
function bind(cv){cv.addEventListener('pointerdown',e=>{if(!S||ph!=='aim')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}drag={x:e.clientX,y:e.clientY,da:aim.da,pull:0};});
  cv.addEventListener('pointermove',e=>{if(!drag||!S||ph!=='aim')return;const r=cv.getBoundingClientRect(),dy=Math.max(0,e.clientY-drag.y);drag.pull=dy;aim.v=aim.lo+Math.min(1,dy/(r.height*.6))*(aim.hi-aim.lo);aim.da=drag.da+(e.clientX-drag.x)/r.width*.5;clampAim();aimDraw();});
  const up=()=>{if(!drag)return;const pull=drag.pull;drag=null;if(S&&ph==='aim'&&pull>24)shoot();};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{drag=null;});
  const nud=(a,v)=>{if(!S||ph!=='aim')return;aim.da+=a;aim.v+=v;clampAim();aimDraw();SND.tone({f:500,d:.03,g:.05});};$('bAl').addEventListener('click',()=>nud(-.008,0));$('bAr').addEventListener('click',()=>nud(.008,0));$('bPm').addEventListener('click',()=>nud(0,-.04));$('bPp').addEventListener('click',()=>nud(0,.04));$('bGo').addEventListener('click',shoot);
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key.toLowerCase();if(k==='arrowleft'){e.preventDefault();nud(-.008,0);}else if(k==='arrowright'){e.preventDefault();nud(.008,0);}else if(k==='arrowup'){e.preventDefault();nud(0,.04);}else if(k==='arrowdown'){e.preventDefault();nud(0,-.04);}else if(k===' '||k==='enter'){e.preventDefault();shoot();}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},aim,HP,shoot,spotNow,perfect:()=>{const s=S.sol[spotNow()]||(S.sol[spotNow()]=HP.solve(S.D,spotNow()));aim.da=0;aim.lo=Math.min(aim.lo,s.v);aim.hi=Math.max(aim.hi,s.v);aim.v=s.v;aimDraw();},open:openLevel};
