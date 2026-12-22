/* ---------- Sticky: 3D ground. Drag the marker for length, swipe up from the bowler to bowl. The engine is unchanged. ---------- */
let K3=null,kdrag=null;
const lenOf=z=>z>=-3?'short':z>=-5.9?'good':z>=-8?'full':'yorker',lineOf=xo=>xo>.42?'wide of off':xo>.14?'outside off':xo>-.14?'at the stumps':'down leg';
const ZL={short:-1.2,good:-4.6,full:-6.9,yorker:-8.9},ZB=[['short',-3,1.2],['good',-5.9,-3],['full',-8,-5.9],['yorker',-9.6,-8]],ZORD=['short','good','full','yorker'];
function fw(x,y){const Y=y*.85,X=x/86*56;let z;if(Y<-26)z=-10-(-26-Y)/22*44;else if(Y>28)z=10+(Y-28)/20*44;else z=-10+(Y+26)/54*20;return [X,z];}
function kSize(){const w=Math.max(260,Math.min(document.documentElement.clientWidth-10,480)-4),cv=$('scv');let h=Math.round(w*.8);
  try{const vh=Math.min(window.innerHeight,window.visualViewport?window.visualViewport.height:1e9,document.documentElement.clientHeight||1e9),pr=$('sksafe'),safe=pr?pr.offsetHeight:0,top=cv.getBoundingClientRect().top+window.scrollY,
      below=($('msg').offsetHeight||22)+document.querySelector('.skctl').offsetHeight+($('overs')?$('overs').offsetHeight:0)+44+safe;h=Math.max(190,Math.min(Math.round(w*1.12),vh-top-below));}catch(e){}return [w,h];}     // the picture takes whatever height is left after the controls
const KPOSE={
  field:{hipL:[-.75,0,.12],hipR:[-.75,0,-.12],kneeL:[1.05,0,0],kneeR:[1.05,0,0],spine:[-.55,0,0],shL:[-.55,0,-.1],shR:[-.55,0,.1],elL:[-.5,0,0],elR:[-.5,0,0]},
  stand:{hipL:[0,0,.04],hipR:[0,0,-.04],kneeL:[0,0,0],kneeR:[0,0,0],spine:[0,0,0],shL:[0,0,-.12],shR:[0,0,.12],elL:[-.15,0,0],elR:[-.15,0,0]},
  keep:{hipL:[-1.5,0,.35],hipR:[-1.5,0,-.35],kneeL:[2.2,0,0],kneeR:[2.2,0,0],spine:[-.5,0,0],shL:[-1.1,0,.2],shR:[-1.1,0,-.2],elL:[-.6,0,0],elR:[-.6,0,0]},
  stance:{hipL:[-.4,0,.1],hipR:[-.4,0,-.1],kneeL:[.6,0,0],kneeR:[.6,0,0],spine:[-.38,0,0],shL:[-.75,0,.35],shR:[-.75,0,-.35],elL:[-.9,0,0],elR:[-.9,0,0]}};
const BP={
  stance:{hx:0,hy:-.06,L:[-.35,-.2,.6],R:[-.35,.2,.6],sx:-.36,sy:0,hd:1.15,b:[.06,.74,-.36],rz:.3,rx:0,ry:0},
  lift:{hx:.02,hy:-.09,L:[-.45,-.22,.75],R:[-.45,.22,.75],sx:-.42,sy:-.2,hd:1.2,b:[.16,1.0,-.3],rz:2.0,rx:0,ry:0},
  drive:{hx:-.34,hy:-.17,L:[-.8,-.52,1.0],R:[-.05,.48,.2],sx:-.55,sy:.45,hd:.85,b:[-.44,.82,-.33],rz:.2,rx:0,ry:0},
  follow:{hx:-.36,hy:-.14,L:[-.75,-.5,.9],R:[-.05,.5,.35],sx:-.2,sy:1.05,hd:.4,b:[-.5,1.48,-.12],rz:-2.5,rx:0,ry:0},
  block:{hx:-.34,hy:-.17,L:[-.8,-.52,1.0],R:[-.05,.48,.2],sx:-.6,sy:.3,hd:.95,b:[-.47,.74,-.34],rz:.4,rx:0,ry:0},
  back:{hx:.12,hy:-.02,L:[-.15,-.14,.2],R:[-.15,.2,.2],sx:-.25,sy:.15,hd:1.05,b:[-.08,1.14,-.3],rz:.2,rx:0,ry:0},
  pull0:{hx:.12,hy:-.03,L:[-.2,-.2,.25],R:[-.2,.22,.3],sx:-.25,sy:-.3,hd:1.3,b:[.1,1.25,-.3],rz:0,rx:1.45,ry:-.5},
  pull1:{hx:.1,hy:-.03,L:[-.2,-.25,.25],R:[-.2,.22,.3],sx:-.22,sy:.6,hd:.7,b:[-.2,1.22,-.36],rz:0,rx:1.45,ry:1.57},
  pull2:{hx:.08,hy:-.03,L:[-.2,-.25,.25],R:[-.2,.22,.3],sx:-.18,sy:1.5,hd:.1,b:[-.1,1.3,.1],rz:0,rx:1.45,ry:3.3},
  leave:{hx:-.18,hy:-.1,L:[-.6,-.4,.7],R:[-.2,.35,.35],sx:-.3,sy:0,hd:1.15,b:[.1,1.32,-.18],rz:2.7,rx:0,ry:0}};
const _bv=new THREE.Vector3();
/* a contact pose rebuilt around the ball: hl = where the ball will be, in the batter's own space; off = how far the bat misses by */
function meet(base,hl,horiz,off){const P=Object.assign({},base),c=(v,a,b)=>Math.max(a,Math.min(b,v));const zs=c(hl.z+.32,-.3,.22);P.hz=zs*.7;
  P.b=horiz?[c(hl.x+.44,-.35,.5),c(hl.y+(off||0),.75,1.6),c(hl.z,-.75,.05)]:[c(hl.x-.42*Math.sin(base.rz),-.8,.3),c(hl.y+.42*Math.cos(base.rz)+(off||0),.62,1.55),c(hl.z+(off?off*.9:0),-.75,.05)];return P;}
function batMix(A,B,g){const bt=K3.batter,u=bt.userData,m=(a,b)=>a+(b-a)*g,h=u.h;const hz=m(A.hz||0,B.hz||0);g=Math.max(0,Math.min(1,g));g=g*g*(3-2*g);
  u.hipL.rotation.set(m(A.L[0],B.L[0]),0,m(A.L[1],B.L[1]));u.kneeL.rotation.set(m(A.L[2],B.L[2]),0,0);u.hipR.rotation.set(m(A.R[0],B.R[0]),0,m(A.R[1],B.R[1]));u.kneeR.rotation.set(m(A.R[2],B.R[2]),0,0);ground(bt,m(A.hx,B.hx),hz*(g<1?Math.min(1,g*1.4):1));
  u.spine.rotation.set(m(A.sx,B.sx),m(A.sy,B.sy),0);if(K3.eye&&K3.ball.visible){bt.updateMatrixWorld();const e=bt.worldToLocal(K3.ball.position.clone()),yaw=Math.atan2(-(e.x-u.spine.position.x),-(e.z-.0001))-m(A.sy,B.sy);u.head.rotation.set(.15+Math.max(-.5,Math.min(.5,(1.6-e.y)*.25)),Math.max(-1.6,Math.min(1.6,yaw)),0);}else u.head.rotation.set(.25,m(A.hd,B.hd)-m(A.sy,B.sy),0);
  const bp=K3.bat;bp.position.set(m(A.b[0],B.b[0]),m(A.b[1],B.b[1]),m(A.b[2],B.b[2]));bp.rotation.set(m(A.rx,B.rx),m(A.ry,B.ry),m(A.rz,B.rz));bp.updateMatrix();
  S3D.reach(bt,'L',_bv.set(0,.12,0).applyMatrix4(bp.matrix),new THREE.Vector3(-.3,-1,-.2));S3D.reach(bt,'R',_bv.set(0,.03,0).applyMatrix4(bp.matrix),new THREE.Vector3(.4,-1,-.1));}
const _hv=new THREE.Vector3();
/* put the feet on the ground for whatever the legs are doing: hip height from the longer leg, soles level */
function ground(p,dx,dz){const u=p.userData,h=u.h,e=(H,K)=>(.02+.25*Math.cos(H.rotation.x)+.262*Math.cos(H.rotation.x+K.rotation.x))*Math.cos(H.rotation.z),y=h*Math.max(e(u.hipL,u.kneeL),e(u.hipR,u.kneeR));
  u.hips.position.set(dx||0,y,dz||0);u.spine.position.set(dx||0,y+h*.025,dz||0);u.footL.rotation.x=u.hipL.rotation.x+u.kneeL.rotation.x;u.footR.rotation.x=u.hipR.rotation.x+u.kneeR.rotation.x;}
/* ready to catch: knees bent, weight forward on the toes, head up, hands together in front. Close catchers crouch lower. */
function ready(p){const u=p.userData,h=u.h,low=Math.hypot(p.position.x,p.position.z+9)<16?1:0,hx=low?-1.05:-.7,kx=low?1.8:1.2,hy=.02+.25*Math.cos(hx)+.262*Math.cos(hx+kx);
  u.hips.position.set(0,h*hy,h*.03);u.spine.position.set(0,h*(hy+.025),h*.03);
  u.hipL.rotation.set(hx,0,-.3);u.hipR.rotation.set(hx,0,.3);u.kneeL.rotation.set(kx,0,0);u.kneeR.rotation.set(kx,0,0);u.footL.rotation.set(hx+kx,.25,0);u.footR.rotation.set(hx+kx,-.25,0);
  u.spine.rotation.set(low?-.62:-.45,0,0);u.head.rotation.set(low?.55:.4,0,0);
  const hz=low?-.4:-.36,hh=h*(low?hy+.06:hy+.03);S3D.reach(p,'L',_hv.set(-.07,hh,hz),new THREE.Vector3(-.8,-.5,.2));S3D.reach(p,'R',_hv.set(.07,hh,hz),new THREE.Vector3(.8,-.5,.2));}
function upright(p){const u=p.userData,h=u.h;u.hips.position.set(0,h*.525,0);u.spine.position.set(0,h*.55,0);u.footL.rotation.set(0,0,0);u.footR.rotation.set(0,0,0);u.head.rotation.set(0,0,0);}
function keeperPose(p){const u=p.userData,h=u.h;p.rotation.z=0;p.position.y=0;u.hipL.rotation.set(-1.45,0,-.32);u.hipR.rotation.set(-1.45,0,.32);u.kneeL.rotation.set(2.15,0,0);u.kneeR.rotation.set(2.15,0,0);u.spine.rotation.set(-.42,0,0);u.head.rotation.set(.4,0,0);ground(p);
  const y=u.hips.position.y+h*.1;S3D.reach(p,'L',_hv.set(-.075,y,-.36),new THREE.Vector3(-.8,-.5,.2));S3D.reach(p,'R',_hv.set(.075,y,-.36),new THREE.Vector3(.8,-.5,.2));}
/* going for the ball: both hands to where it is, jumping for a high one, at full stretch for a wide one. g: 0..1 */
const _cv=new THREE.Vector3();
function grab(p,ball,g,side){const u=p.userData,h=u.h;p.rotation.z=-side*1.0*g;p.updateMatrixWorld(true);const v=p.worldToLocal(_cv.copy(ball)),hi=v.y>1.7?Math.min(1,(v.y-1.7)/.5):0,lo=v.y<.7?1:0;
  p.position.y=hi*.42*Math.sin(Math.min(1,g)*Math.PI*.5);const hx=lo?-.95:-.12-.1*hi,kx=lo?1.7:.2;u.hipL.rotation.set(hx,0,-.15);u.hipR.rotation.set(hx,0,.15);u.kneeL.rotation.set(kx,0,0);u.kneeR.rotation.set(kx,0,0);u.spine.rotation.set(lo?-.6:hi?.12:-.15,0,0);u.head.rotation.set(hi?.7:.3,0,0);ground(p);
  p.updateMatrixWorld(true);p.worldToLocal(v.copy(ball));const t=Math.min(1,g*1.3),rest=u.hips.position.y+h*.08;v.set(v.x*t,rest+(v.y-rest)*t,-.34+(Math.min(-.15,v.z)+.34)*t);
  S3D.reach(p,'L',_hv.set(v.x-.06,v.y,v.z),new THREE.Vector3(-.8,-.5,.2));S3D.reach(p,'R',_hv.set(v.x+.06,v.y,v.z),new THREE.Vector3(.8,-.5,.2));}
/* out for nought: a duck waddles off instead */
function duck3(){const T=THREE,g=new T.Group(),y=S3D.std(0xffd23a,{roughness:.6}),o=S3D.std(0xf08a1c,{roughness:.6}),b=S3D.ball(.3,y,0,.42,0);b.scale.set(.85,.8,1.15);g.add(b);const tl=S3D.ball(.14,y,0,.55,.33);tl.scale.set(.6,.6,1);g.add(tl);
  g.add(S3D.ball(.2,y,0,.86,-.2));const bk=new T.Mesh(new T.ConeGeometry(.09,.22,10),o);bk.rotation.x=-Math.PI/2;bk.scale.set(1.3,1,.6);bk.position.set(0,.83,-.44);g.add(S3D.sh(bk));[-1,1].forEach(s=>{g.add(S3D.ball(.035,S3D.std(0x141414,{roughness:.3}),s*.09,.93,-.34));const w=S3D.ball(.2,y,s*.26,.44,.02);w.scale.set(.25,.6,.9);g.add(w);});
  const foot=s=>{const f=new T.Group();f.position.set(s*.12,.14,0);f.add(S3D.cyl(.025,.025,.14,o,0,-.07,0,6));const p=S3D.box(.16,.03,.22,o,0,-.13,-.06);f.add(p);g.add(f);return f;};g.userData.fl=foot(-1);g.userData.fr=foot(1);g.add(S3D.blob(.4,.5));g.scale.setScalar(1.25);return g;}
/* got him: arms up and jumping */
function cheer(p,c,i){const u=p.userData;p.rotation.z=0;p.position.y=Math.abs(Math.sin(c/170+i))*.3;u.hipL.rotation.set(-.1,0,-.1);u.hipR.rotation.set(-.1,0,.1);u.kneeL.rotation.set(.15,0,0);u.kneeR.rotation.set(.15,0,0);u.spine.rotation.set(.1,0,0);u.head.rotation.set(.3,0,0);ground(p);
  u.shL.rotation.set(-2.8,0,-.35-.2*Math.sin(c/110+i));u.shR.rotation.set(-2.8,0,.35+.2*Math.sin(c/110+i));u.elL.rotation.set(-.25,0,0);u.elR.rotation.set(-.25,0,0);}
function kPose(p,name,f){if(name==='field'){p.rotation.z=0;p.position.y=0;ready(p);return;}if(name==='keep'){keeperPose(p);return;}const P=KPOSE[name],u=p.userData;for(const j in P){const r=u[j].rotation,t=P[j],g=f==null?1:f;r.x+=(t[0]-r.x)*g;r.y+=(t[1]-r.y)*g;r.z+=(t[2]-r.z)*g;}ground(p);}
function kRun(p,ph,amp){upright(p);const u=p.userData,s=Math.sin(ph)*amp;u.hipL.rotation.x=-s;u.hipR.rotation.x=s;u.kneeL.rotation.x=Math.max(0,s)*1.3+.2;u.kneeR.rotation.x=Math.max(0,-s)*1.3+.2;u.shL.rotation.x=s*.8;u.shR.rotation.x=-s*.8;u.elL.rotation.x=-1;u.elR.rotation.x=-1;u.spine.rotation.x=-.25;ground(p);}
function scene3k(){if(K3&&K3.bad)return false;try{return scene3kb();}catch(e){K3={bad:true,ok:false};const cv=$('scv');if(cv){cv.style.display='none';const w=cv.parentNode;w.classList.remove('sk3');const m=$('ov');if(m)m.classList.remove('skmini');['slen','sswipe','sbig'].forEach(i=>{const x=$(i);if(x)x.style.display='none';});}return false;}}
function scene3kb(){const cv=$('scv');if(!cv)return false;if(!window.S3D){return false;}
  const key=[S.lv.n,S.p.s,S.prac?1:0].join('|'),[w,h]=kSize();
  if(!K3){K3={st:S3D.stage(cv,{bloom:.18,live:()=>!document.body.classList.contains('welcoming')&&K3&&(anim||K3.moving||K3.camT||K3.ovUntil),tick:tickK})};bindK(cv);
    const rs=()=>{if(K3&&K3.st&&K3.st.cam){const [w,h]=kSize();K3.st.size(w,h);K3.st.dirty=true;}};window.addEventListener('resize',rs);if(window.visualViewport)window.visualViewport.addEventListener('resize',rs);setTimeout(rs,400);setTimeout(rs,1500);const mm=$('ov');if(mm)mm.addEventListener('click',()=>{if(!anim)overview(2600);});}
  if(K3.key===key){if(K3.st.w!==w)K3.st.size(w,h);return true;}
  const T=THREE,sc=new T.Scene(),lv=S.lv.n,white=lv==='easy'||lv==='insane'||S.prac,kit=white?0xf3efe4:lv==='medium'?0xc8283c:0x1c62b0,kit2=white?0xf3efe4:lv==='medium'?0x7a1522:0xf2c230,batKit=white?0xf3efe4:lv==='medium'?0x1a8a5a:0x2c2f36;
  S3D.atmos(sc,K3.st,{az:52,el:46,at:[0,0,-2],box:48,seed:DAY+11,fogNear:220,fogFar:1100});S3D.lens(cv.parentNode);
  sc.add(S3D.flat(520,520,S3D.std(0x4f8a3e,{roughness:1}),0,-.03,0));
  const of=new T.Mesh(new T.CircleGeometry(66,64),S3D.turf('#5fa544','#54963c',{stripes:12,check:true,rep:[1,1],seed:4,bump:.5}));of.rotation.x=-Math.PI/2;of.receiveShadow=true;sc.add(of);
  const rope=new T.Mesh(new T.TorusGeometry(62,.16,6,80),S3D.std(0xf6f6f0,{roughness:.8}));rope.rotation.x=Math.PI/2;rope.position.y=.1;sc.add(rope);
  const sq=S3D.flat(24,30,S3D.turf('#6fb04f','#67a849',{stripes:6,rep:[1,1],seed:8,bump:.3}),0,.006,0);sc.add(sq);
  sc.add(S3D.flat(3.05,22.4,S3D.std(0xffffff,{map:S3D.tex(128,512,(x,W,H)=>{x.fillStyle='#d9c896';x.fillRect(0,0,W,H);S3D.noise(x,W,H,5000,['rgba(120,95,50,.12)','rgba(255,250,225,.14)','rgba(90,120,60,.08)'],2,6);x.fillStyle='rgba(120,90,45,.16)';x.fillRect(W*.3,H*.08,W*.4,H*.2);x.fillRect(W*.3,H*.72,W*.4,H*.2);}),roughness:.9}),0,.012,0));
  const wl=S3D.std(0xfbfbf6,{roughness:.9});[-1,1].forEach(s=>{sc.add(S3D.flat(3.66,.06,wl,0,.02,s*8.84));sc.add(S3D.flat(2.64,.06,wl,0,.02,s*10.06));[-1.32,1.32].forEach(x=>sc.add(S3D.flat(.06,2.44,wl,x,.02,s*9.6)));});
  // stumps at both ends
  const wood=S3D.std(0xe9d7a8,{roughness:.5});const mkSt=z=>{const g=new T.Group();g.position.z=z;[-.115,0,.115].forEach(x=>{const s=S3D.cyl(.02,.02,.71,wood,x,.355,0,8);g.add(s);});[-.058,.058].forEach(x=>{const b=S3D.cyl(.012,.012,.11,wood,x,.725,0,6);b.rotation.z=Math.PI/2;g.add(b);});sc.add(g);return g;};
  K3.stumps=mkSt(-10.06);mkSt(10.06);
  // length zones and the landing marker
  K3.zones=new T.Group();ZB.forEach(([n,z0,z1],i)=>{const m=S3D.flat(3.0,z1-z0-.08,S3D.bas([0xff8a5c,0x57c785,0xf2c94c,0x5aa9ee][i],{transparent:true,opacity:.2,depthWrite:false}),0,.03,(z0+z1)/2);m.userData.n=n;m.receiveShadow=false;K3.zones.add(m);
    const l=S3D.label(LN[n],{px:58,w:1.9});l.position.set(2.5,.3,(z0+z1)/2);l.userData.lab=1;K3.zones.add(l);});sc.add(K3.zones);
  K3.mark=new T.Group();const mr=S3D.ring(.34,.5,0xe5352b,{opacity:.95});mr.rotation.x=-Math.PI/2;const md=new T.Mesh(new T.CircleGeometry(.14,16),S3D.bas(0xe5352b,{depthTest:false}));md.rotation.x=-Math.PI/2;md.renderOrder=5;K3.mark.add(mr,md);K3.mark.position.y=.05;sc.add(K3.mark);
  // stands all round, sight screens
  const ft=S3D.fans(DAY*13+5,false,.14);for(let i=0;i<12;i++){const a=i/12*6.283+.26,st=S3D.stand(40,{rows:7,ft,roof:i%2===0});st.position.set(Math.sin(a)*80,0,Math.cos(a)*80);st.rotation.y=Math.atan2(-Math.sin(a),-Math.cos(a));sc.add(st);
    const b=S3D.boards(38,1.1,DAY+i);b.position.set(Math.sin(a)*66.5,.6,Math.cos(a)*66.5);b.rotation.y=st.rotation.y;sc.add(b);}
  sc.add(S3D.box(9,5.5,.4,S3D.std(0xfafafa,{roughness:.9}),0,2.75,-65.4));
  // players
  const mk=(o,pose)=>{const p=S3D.person(Object.assign({h:1.82,shirt:kit,shorts:white?0xf3efe4:kit2,long:true,boots:0xf4f4f0},o));kPose(p,pose||'field');sc.add(p);return p;};
  K3.fd=[];for(let i=0;i<9;i++){const p=mk({seed:i+11,cap:white?0x1f3f8f:kit2,num:white?null:i+2},'field');K3.fd.push(p);}
  K3.keeper=mk({seed:31,gloves:0xd9a441,helmet:0x1f3f8f},'keep');
  K3.bowler=mk({seed:41,num:white?null:9},'stand');K3.bowler.rotation.y=0;
  K3.ump=S3D.person({h:1.8,shirt:0xf6f6f2,shorts:0x1b1d22,long:true,cap:0xf6f6f2,seed:51});kPose(K3.ump,'stand');K3.ump.position.set(-1.15,0,12.4);sc.add(K3.ump);
  const bt=S3D.person({h:1.84,shirt:batKit,shorts:batKit,long:true,helmet:white?0x1f3f8f:batKit,goggles:0x20242c,gloves:0xf4f4f0,boots:0xf4f4f0,seed:61});
  [bt.userData.kneeL,bt.userData.kneeR].forEach(kn=>{const pad=S3D.sh(new T.Mesh(new T.RoundedBoxGeometry?new T.RoundedBoxGeometry(.17,.56,.13,3,.045):new T.BoxGeometry(.17,.56,.13),S3D.std(0xf6f6f0,{roughness:.75})));pad.position.set(0,-.2,-.055);kn.add(pad);const kr=S3D.sh(new T.Mesh(new T.SphereGeometry(.085,12,8),S3D.std(0xf6f6f0,{roughness:.75})));kr.position.set(0,.04,-.06);kr.scale.set(1,1.1,.75);kn.add(kr);});
  const bp=new T.Group();bp.rotation.order='YXZ';const willow=S3D.std(0xe8d3a0,{roughness:.5});
  const blade=S3D.sh(new T.Mesh(T.RoundedBoxGeometry?new T.RoundedBoxGeometry(.05,.56,.108,2,.02):new T.BoxGeometry(.05,.56,.108),willow));blade.position.set(0,-.42,0);const spl=S3D.box(.035,.16,.06,willow,0,-.1,0),hd=S3D.cyl(.017,.017,.26,S3D.std(0x1d2026,{roughness:.9}),0,.06,0,10);bp.add(blade,spl,hd);bt.add(bp);K3.bat=bp;K3.batter=bt;sc.add(bt);
  K3.nb=mk({seed:71,shirt:batKit,shorts:batKit,helmet:white?0x1f3f8f:batKit},'stand');K3.nb.position.set(.9,0,10.4);K3.nb.rotation.y=Math.PI;       // non-striker
  K3.inb=mk({seed:53,shirt:batKit,shorts:batKit,helmet:white?0x1f3f8f:batKit,gloves:0xf4f4f0},'stand');{const b2=K3.bat.clone();b2.position.set(.3,.86,-.04);b2.rotation.set(.12,0,0);K3.inb.add(b2);}K3.inb.visible=false;
  K3.ball=S3D.ball(.085,S3D.std(white?0xb3261e:0xf6f6f0,{roughness:.45}));K3.ball.visible=false;sc.add(K3.ball);
  {const NT=18,tg=new T.BufferGeometry(),ta=new Float32Array(NT*3).fill(-999);tg.setAttribute('position',new T.BufferAttribute(ta,3));const dot=S3D.tex(32,32,x=>{const rg=x.createRadialGradient(16,16,1,16,16,15);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=rg;x.fillRect(0,0,32,32);});const tp=new T.Points(tg,new T.PointsMaterial({color:white?0xe0584e:0xffffff,map:dot,size:.2,transparent:true,opacity:.55,depthWrite:false}));tp.frustumCulled=false;sc.add(tp);K3.trail={a:ta,g:tg,n:NT,i:0};
    K3.dust=S3D.spray(90,{color:0xcdb990,size:.3,life:.5,gravity:3.5,opacity:.8});sc.add(K3.dust);K3.flash=S3D.ring(.12,.2,0xffffff,{opacity:0});K3.flash.visible=false;sc.add(K3.flash);}
  K3.aim={p:[0,8.4,18],l:[0,1.1,-9],f:38};K3.rings=new T.Group();K3.rings.visible=false;for(let i=0;i<9;i++){const r=S3D.ring(1.5,2.3,0xffd23a,{opacity:.95});r.rotation.x=-Math.PI/2;K3.rings.add(r);}sc.add(K3.rings);K3.near={p:[1.9,2.5,4.2],l:[0,.9,-9.6],f:24};
  const cam=new T.PerspectiveCamera(30,w/h,.3,900);K3.st.scene=sc;K3.st.cam=cam;K3.cs={p:K3.aim.p.slice(),l:K3.aim.l.slice(),f:30};camK();K3.st.size(w,h);K3.key=key;K3.ok=true;K3.fkey='';return true;}
function camK(){const c=K3.st.cam,s=K3.lock||K3.cs;c.position.set(s.p[0],s.p[1],s.p[2]);c.fov=s.f;c.lookAt(s.l[0],s.l[1],s.l[2]);c.updateProjectionMatrix();}
/* a high look at the whole field, framed to hold every fielder, with a ring under each one */
function overview(ms){if(!K3||!K3.ok||!K3.st.cam)return;const T=THREE,pts=K3.fd.map(p=>[p.userData.tx,p.userData.tz]).concat([[0,-13.5],[0,15]]),xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2*.5,cz=(Math.min(...zs)+Math.max(...zs))/2;
  const c=new T.PerspectiveCamera(46,K3.st.cam.aspect,.3,900),v=new T.Vector3();let D=38;for(;D<190;D+=6){c.position.set(cx,D*.8,cz+D*.6);c.lookAt(cx,0,cz);c.updateMatrixWorld();c.updateProjectionMatrix();if(pts.every(p=>{v.set(p[0],.9,p[1]).project(c);return Math.abs(v.x)<.88&&Math.abs(v.y)<.84;}))break;}
  K3.over={p:[cx,D*.8,cz+D*.6],l:[cx,0,cz],f:46};K3.ovUntil=performance.now()+(ms||2200);K3.rings.visible=true;K3.rings.children.forEach(r=>r.scale.setScalar(Math.max(1,D/42)));camTo(K3.over,520);K3.st.dirty=true;}
function camTo(to,ms){K3.camT={a:{p:K3.cs.p.slice(),l:K3.cs.l.slice(),f:K3.cs.f},b:to,t0:performance.now(),ms:ms||450};}
const BSZ=[1,.94,1.05,.97,1.02],BHC=[0x1f3f8f,0x8a1c2b,0x1f6b45,0x20242c,0xc9a227,0xf4f4f0];const helm=(p,j)=>{const h=p.userData.head.userData.helm;if(h)h.material.color.set(BHC[(j||0)%BHC.length]);};
function batRest(){const bt=K3.batter,mir=S.b.hand==='L'?-1:1;bt.position.set(.3*mir,0,-8.9);bt.rotation.set(0,Math.PI/2*mir,0);const sz=BSZ[(S.j||0)%BSZ.length];bt.scale.set(mir*sz,sz,sz);helm(bt,S.j);batMix(BP.stance,BP.stance,0);K3.mir=mir;}
/* called from render(): put everyone where the current state says */
function sync3(){if(!scene3k())return;const mir=S.b.hand==='L'?-1:1,play=S.st==='play';
  const tg=FP[S.f].map(([x,y])=>fw(x*mir,y));K3.fd.forEach((p,i)=>{const t=tg[i];if(K3.fkey===''){p.position.set(t[0],0,t[1]);}p.userData.tx=t[0];p.userData.tz=t[1];});
  const fk=S.f+mir;if(K3.fkey!==fk){const first=K3.fkey==='';if(!first)K3.moving=true;K3.fkey=fk;if(!first&&!anim&&play)overview(2300);}
  if(!K3.moving)K3.fd.forEach(p=>{p.rotation.y=Math.atan2(p.position.x,p.position.z+9);});
  const kz=S.s==='spin'?-11.2:-13.2;K3.keeper.position.set(0,0,kz);K3.keeper.rotation.y=Math.PI;
  if(!anim){batRest();K3.bowler.position.set(.55,0,14.2);kPose(K3.bowler,'stand');K3.bowler.userData.shR.rotation.x=0;K3.ball.visible=false;K3.ump.userData.shR.rotation.set(0,0,.12);K3.ump.userData.shL.rotation.set(0,0,-.12);
    const out=S.st==='done'||(flash&&flash.out==='W');if(!out){K3.stumps.children.forEach((c,i)=>{c.rotation.set(0,0,i>2?Math.PI/2:0);c.position.y=i>2?.725:.355;c.position.z=0;});}
    if(K3.cs.p[2]!==K3.aim.p[2]&&!K3.camT&&!K3.ovUntil)camTo(K3.aim,600);}
  if(K3.mz==null||lenOf(K3.mz)!==S.l){K3.mz=ZL[S.l];if(K3.mx==null)K3.mx=-.12*mir;}
  K3.mark.visible=play&&!anim;K3.zones.visible=play&&!anim;K3.mark.position.set(K3.mx,.05,K3.mz);K3.zones.children.forEach(m=>{if(m.userData.n)m.material.opacity=m.userData.n===S.l?.5:.16;});
  const big=$('sbig');if(big){const b=flash&&flash.big&&!anim?flash.big:'';big.textContent=b;big.className='skbig3'+(b?' on':'')+(flash&&flash.out==='W'?' w':flash&&(flash.out==='4'||flash.out==='6')?' f':'');}
  const ln=$('slen');if(ln)ln.textContent=play?LN[S.l]+' length · '+lineOf(-K3.mx*mir):'';const sw=$('sswipe');if(sw)sw.hidden=!(play&&!anim);
  K3.st.dirty=true;}
function tickK(dt,now){if(!K3||!K3.ok)return;
  if(K3.ovUntil){K3.rings.children.forEach((r,i)=>{const p=K3.fd[i];if(p)r.position.set(p.position.x,.06,p.position.z);});if(K3.moving&&!anim)K3.ovUntil=Math.max(K3.ovUntil,performance.now()+1300);if(anim||performance.now()>K3.ovUntil){K3.ovUntil=0;K3.rings.visible=false;if(!anim)camTo(K3.aim,600);}K3.st.dirty=true;}
  if(K3.camT){const c=K3.camT,f=Math.min(1,(now-c.t0)/c.ms),e=f*f*(3-2*f);['p','l'].forEach(k=>{for(let i=0;i<3;i++)K3.cs[k][i]=c.a[k][i]+(c.b[k][i]-c.a[k][i])*e;});K3.cs.f=c.a.f+(c.b.f-c.a.f)*e;camK();if(f>=1)K3.camT=null;}
  if(K3.moving){let any=false;K3.fd.forEach((p,i)=>{const dx=p.userData.tx-p.position.x,dz=p.userData.tz-p.position.z,d=Math.hypot(dx,dz);if(d>.15){any=true;const s=Math.min(d,(K3.ovUntil?26:16)*dt);p.position.x+=dx/d*s;p.position.z+=dz/d*s;p.rotation.y=Math.atan2(-dx,-dz);kRun(p,now/70+i,.9);}else{kPose(p,'field',.3);p.rotation.y=Math.atan2(p.position.x,p.position.z+9);}});if(!any){K3.moving=false;K3.fd.forEach(p=>kPose(p,'field'));}}
  if(K3.play)K3.play(now);}
/* one delivery. o: {out,tone,style,len,ang}. mid() commits the ball and returns the dismissal text; done() ends the turn. */
function play3(o,mid,done){const j0=S.j,T=THREE,t0=performance.now(),mir=K3.mir,bw=K3.bowler,bt=K3.batter,ball=K3.ball,s0=S;
  const RUN=620,REL=RUN+170,fl={pace:560,swing:660,spin:880}[o.style],bz=K3.mz==null?ZL[o.len]:K3.mz,ht={short:1.45,good:.85,full:.5,yorker:.14}[o.len];
  const rel=new T.Vector3(.2,2.25,9.7),mx0=K3.mx==null?0:K3.mx,bnc=new T.Vector3(mx0,.08,K3.mz==null?bz:K3.mz),hit=new T.Vector3(mx0*.75+(o.style==='spin'?.24:o.style==='swing'?.1:.02)*mir*(o.tone==='bad'?-1:1),ht,-8.75);
  const fb=(bz-rel.z)/(hit.z-rel.z),TB=REL+fl*fb,TH=REL+fl;let capT=0,pk=0,pk0=null,pk1=null,pk2=0,chaser=null,dis=o.dis||'',stage=0,end=null,T2=0,catcher=null,ext=0,cside=0,cfoot=null,ext0=0,walk=null;
  K3.mark.visible=false;K3.zones.visible=false;
  const setup=()=>{dis=mid();const R=o.out==='6'?[Math.cos(o.ang)*104,Math.sin(o.ang)*64/.85]:o.out==='4'?[Math.cos(o.ang)*88,Math.sin(o.ang)*50/.85]:[Math.cos(o.ang)*30,-19+Math.sin(o.ang)*18];
    if(o.out==='W'){if(/Bowled|bowled|gate|gap|Yorked/.test(dis)){end=new T.Vector3(0,.4,-10.06);T2=110;ext=900;}
      else if(/LBW/.test(dis)){end=new T.Vector3(.12*mir,.35,-9.05);T2=60;ext=1000;}
      else if(/Stumped/.test(dis)){end=new T.Vector3(0,.8,K3.keeper.position.z+.3);T2=220;ext=800;catcher=K3.keeper;}
      else{const want=/behind/.test(dis)?null:/slip/.test(dis)?[-7*mir,-15]:/short leg|Bat-pad/.test(dis)?[4*mir,-8]:/fine leg/.test(dis)?[30*mir,-45]:/boundary/.test(dis)?[40*mir,25]:[-10*mir,-14];
        if(!want)catcher=K3.keeper;else{let bd=1e9;K3.fd.forEach(p=>{const d=Math.hypot(p.position.x-want[0],p.position.z-want[1]);if(d<bd){bd=d;catcher=p;}});}
        {const kk=(S.balls?S.balls.length:0)+Math.round(Math.abs(catcher.position.x)*3),ry=Math.atan2(catcher.position.x,catcher.position.z+9);cside=kk%2?1:-1;const lat=catcher===K3.keeper?.75:[.95,0,.85][kk%3],hy=catcher===K3.keeper?[.45,1.0,1.5][kk%3]:[.4,1.2,2.45][(kk>>1)%3];cfoot=[catcher.position.x,catcher.position.z];if(!lat)cside=0;
          end=new T.Vector3(catcher.position.x+Math.cos(ry)*lat*cside,hy,catcher.position.z-Math.sin(ry)*lat*cside);}T2=Math.min(1300,260+hit.distanceTo(end)*22);ext=2000;}}
    else if(o.out==='0'){if(o.tone==='bad'||KD==='leave'){end=new T.Vector3((KD==='leave'?mx0*.9:.15*mir),.9,K3.keeper.position.z+.35);T2=KD==='leave'?330:230;catcher=K3.keeper;ext=650;}
      else{let bf=null,bd=1e9;K3.fd.forEach(p=>{const d=Math.hypot(p.position.x,p.position.z+9);if(d>4&&d<bd&&p.position.z>-13){bd=d;bf=p;}});const dx=bf?bf.position.x:-.4*mir,dz=bf?bf.position.z+9:2.6,dl=Math.hypot(dx,dz)||1,run=Math.min(Math.max(3,dl-2),short?5:8);end=new T.Vector3(hit.x+dx/dl*run,.085,-9+dz/dl*run);T2=420+run*45;chaser=bf;ext=750;}}
    else{const p=fw(R[0],R[1]);end=new T.Vector3(p[0],.08,p[1]);T2=o.out==='6'?1500:o.out==='4'?1300:650;ext=o.out==='1'?250:350;}
    if(o.out==='W'){ext=Math.max(ext,1100);ext0=ext;ext+=S.st==='play'?3900:2300;}};
  const short=o.len==='short',atk=o.out==='4'||o.out==='6',kind=()=>atk||(o.out==='W'&&/Caught on the boundary|Hooked/.test(dis))?(short?'pull':'drive'):o.out==='0'&&o.tone==='good'&&!short&&o.len!=='yorker'&&Math.abs(mx0)>.22?'leave':o.out==='0'&&o.tone==='bad'||(o.out==='W'&&/Edged|slips|behind|Stumped|gate|gap/.test(dis))?'miss':short?'back':'block';
  bt.updateMatrixWorld();const hl=bt.worldToLocal(hit.clone()),KD=kind(),miss=KD==='miss'?(o.out==='W'&&/gate|gap|Yorked|Bowled/.test(dis)?-.2:.17):0;
  const C={drive:meet(BP.drive,hl,false,0),block:meet(BP.block,hl,false,o.out==='W'&&/Bowled|Yorked|LBW/.test(dis)?.16:0),back:meet(BP.back,hl,false,o.out==='W'&&/Bowled|LBW/.test(dis)?.16:0),pull1:meet(BP.pull1,hl,true,0),missd:meet(BP.drive,hl,false,miss)};
  const F=Object.assign({},BP.follow,{hz:C.drive.hz}),P2=Object.assign({},BP.pull2,{hz:C.pull1.hz}),LV=Object.assign({},BP.leave,{hz:-C.drive.hz*.6});K3.eye=true;
  const shot=f=>{const K=KD;                                                   // f: 0 at release, 1 at the bat, up to 2 afterwards
    if(f<.55){batMix(BP.stance,BP.lift,f/.55);return;}
    if(K==='leave'){batMix(BP.lift,LV,(f-.55)/.4);return;}
    if(K==='pull'){if(f<1)batMix(BP.pull0,C.pull1,(f-.55)/.45);else batMix(C.pull1,P2,(f-1)/.6);return;}
    if(K==='drive'){if(f<1)batMix(BP.lift,C.drive,(f-.55)/.45);else batMix(C.drive,F,(f-1)/.7);return;}
    if(K==='miss'){if(f<1)batMix(BP.lift,C.missd,(f-.55)/.45);else batMix(C.missd,F,(f-1)/.9);return;}
    batMix(BP.lift,K==='back'?C.back:C.block,(f-.55)/.42);};
  const c0={p:K3.cs.p.slice(),l:K3.cs.l.slice(),f:K3.cs.f};K3.camT=null;let lastT=performance.now(),dtk=.016;const camF=(tp,tl,f,rate)=>{const e=1-Math.exp(-dtk*rate);for(let i=0;i<3;i++){K3.cs.p[i]+=(tp[i]-K3.cs.p[i])*e;K3.cs.l[i]+=(tl[i]-K3.cs.l[i])*e;}K3.cs.f+=(f-K3.cs.f)*e;camK();};
  let pitched=false,struck=false,taken=false,fT=0;const W0=TH-70,WL=(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)?0:620;K3.trail.a.fill(-999);
  K3.play=now=>{const raw=now-t0,t=raw<W0?raw:raw<W0+WL?W0+(raw-W0)*.38:raw-WL*.62;if(S!==s0){K3.play=null;anim=0;SND.stopAll();return;}
    if(K3.dust)K3.dust.step(dtk);if(ball.visible&&t>=REL){const tr=K3.trail;tr.a.set([ball.position.x,ball.position.y,ball.position.z],(tr.i++%tr.n)*3);tr.g.attributes.position.needsUpdate=true;}
    if(fT){const g=Math.min(1,(now-fT)/260);K3.flash.scale.setScalar(1+g*5);K3.flash.material.opacity=.9*(1-g);K3.flash.lookAt(K3.st.cam.position);if(g>=1){fT=0;K3.flash.visible=false;}}
    if(!pitched&&t>=TB&&t<TH){pitched=true;K3.dust.emit(bnc,new T.Vector3(0,1.4,-1.2),1.6,o.len==='yorker'?5:12);SND.tone({f:210,f2:120,d:.07,g:.22});SND.noise({f:700,q:.7,d:.08,g:.18});}
    dtk=Math.min(.12,(now-lastT)/1000);lastT=now;
    // follow the ball: over the bowler's shoulder in the run-up, behind the ball down the pitch, then after it off the bat
    if(t<REL){const g=Math.min(1,t/RUN);for(let i=0;i<3;i++){K3.cs.p[i]=c0.p[i]+([-.9,2.6,bw.position.z+4.2][i]-c0.p[i])*g*g;K3.cs.l[i]=c0.l[i]+([0,1,-8][i]-c0.l[i])*g*g;}K3.cs.f=c0.f+(30-c0.f)*g*g;camK();}
    else if(t<TH){const b=ball.position;camF([b.x*.4-.75,Math.max(1.45,b.y+.7),Math.max(-3.6,b.z+4.6)],[0,.8,-9.6],30,11);}
    else if(walk){const wk2=t-TH-T2-ext0,q=walk.nb&&wk2>2100?walk.nb.position:null,g=Math.min(1,wk2/2100),tx=q?q.x:(bt.position.x*(1-.45*g)+.3*mir*.45*g),tz=q?q.z:(bt.position.z*(1-.45*g)-8.9*.45*g);camF([3.2*mir,3.0,-1.6],[tx,.9,tz],46,q?3:5);}
    else if(stage===1&&end){const b=ball.position,far=o.out==='4'||o.out==='6'||(o.out==='W'&&catcher&&catcher!==K3.keeper&&hit.distanceTo(end)>9);
      if(o.out==='W'&&catcher&&catcher===K3.keeper){const c=catcher.position;camF([1.9*mir,2.0,-6.4],[c.x*.6+b.x*.4,.95,c.z+.6],32,6);}
      else if(o.out==='W'&&catcher){const c=catcher.position,dx=c.x-hit.x,dz=c.z-hit.z,dl=Math.hypot(dx,dz)||1,ux=dx/dl,uz=dz/dl,back=Math.min(9,Math.max(5.5,dl*.6));camF([c.x-ux*back-uz*2.6,3.0,c.z-uz*back+ux*2.6],[c.x*.8+b.x*.2,Math.min(2.3,(1.2+Math.min(3,b.y))/2),c.z*.8+b.z*.2],36,6);}
      else if(far){const dx=end.x-hit.x,dz=end.z-hit.z,dl=Math.hypot(dx,dz)||1;camF([b.x-dx/dl*11,Math.max(3.2,b.y*.6+3.4),b.z-dz/dl*11],[b.x+dx/dl*4,Math.max(.6,b.y*.7),b.z+dz/dl*4],36,5);}
      else if(chaser&&(o.out==='0'||o.out==='1')&&Math.hypot(chaser.position.x-b.x,chaser.position.z-b.z)<16){const c=chaser.position,mxx=(b.x+c.x)/2,mz=(b.z+c.z)/2,dx=mxx-hit.x,dz=mz-hit.z,dl=Math.hypot(dx,dz)||1;camF([hit.x-dx/dl*5.5-dz/dl*1.6,3.4,hit.z-dz/dl*5.5+dx/dl*1.6],[pk1?(b.x+K3.keeper.position.x)/2:mxx,.8,pk1?(b.z+K3.keeper.position.z)/2:mz],pk1?44:38,pk1?3:4);}
      else{const wide=Math.min(1,Math.hypot(b.x,b.z+9)/9);camF([-.9*mir-Math.sign(b.x||1)*1.2*wide,1.7+1.3*wide,-4.4+2.6*wide],[Math.max(-2.6,Math.min(2.6,b.x*.45)),Math.max(.5,b.y*.6),Math.min(-8.2,b.z)],27+13*wide,4);}}
    if(t<REL+120){const f=Math.min(1,t/RUN);bw.position.z=14.2-4.2*f;bw.position.y=Math.abs(Math.sin(t/95))*.07;if(t<RUN-60)kRun(bw,t/78,1);else{const g=Math.min(1,(t-(RUN-60))/230);bw.userData.shR.rotation.x=6.283*g;bw.userData.elR.rotation.x=0;bw.userData.shL.rotation.x=-2.3*(1-g);bw.userData.hipL.rotation.x=-.9+.6*g;bw.userData.kneeL.rotation.x=.2;bw.userData.hipR.rotation.x=.5;bw.userData.spine.rotation.x=-.2-.45*g;}}
    else if(t<REL+900){const g=Math.min(1,(t-REL-120)/780),e=1-(1-g)*(1-g);bw.position.z=10-2.4*e;bw.position.x=.55-.35*e;kRun(bw,t/110,.6*(1-g*.7));const u=bw.userData;u.spine.rotation.set(-.75*(1-g),.35*(1-g),0);u.shR.rotation.set(-.9*(1-g)+.3*g,0,-.5*(1-g));u.elR.rotation.x=-.3;u.shL.rotation.x=.9*(1-g);u.head.rotation.x=.4*(1-g);}       // the follow-through carries him down and across the pitch
    if(t<TH){const g=Math.min(1,t/REL);K3.fd.forEach((p,i)=>{const dx=-p.userData.tx,dz=-9-p.userData.tz,dl=Math.hypot(dx,dz)||1,st2=Math.min(2.2,dl*.12)*g;p.position.set(p.userData.tx+dx/dl*st2,0,p.userData.tz+dz/dl*st2);p.rotation.y=Math.atan2(-dx,-dz);if(g<.8)kRun(p,t/120+i,.35);else ready(p);});K3.keeper.position.x+=(hit.x*.7-K3.keeper.position.x)*.08;}
    if(t>=REL&&t<TH){ball.visible=true;const a=t<TB?(t-REL)/(TB-REL):(t-TB)/(TH-TB);
      if(t<TB){const sw=o.style==='swing'?Math.sin(a*Math.PI)*.5*mir:0;ball.position.set(rel.x+(bnc.x-rel.x)*a+sw,rel.y+(bnc.y-rel.y)*a*a+(o.style==='spin'?Math.sin(a*Math.PI)*.9:0),rel.z+(bnc.z-rel.z)*a);}
      else ball.position.set(bnc.x+(hit.x-bnc.x)*a,bnc.y+(hit.y-bnc.y)*(o.len==='yorker'?a:Math.sin(a*Math.PI/2)),bnc.z+(hit.z-bnc.z)*a);
      shot((t-REL)/(TH-REL));}
    if(t>=TH&&stage===0){stage=1;setup();{const hitIt=KD!=='leave'&&KD!=='miss'&&!(o.out==='W'&&/Bowled|bowled|Yorked|LBW|gate|gap|Stumped/.test(dis));struck=hitIt;if(hitIt){const big=o.out==='4'||o.out==='6';SND.tone({f:big?1400:1100,f2:500,d:.06,g:big?.5:.32,type:'triangle'});SND.noise({f:2200,q:.6,d:.07,g:big?.5:.3});K3.flash.position.copy(hit);K3.flash.visible=true;fT=now;if(big)SND.crowd(o.out==='6'?.3:.22,o.out==='6'?2.6:1.8);}else if(KD!=='leave')SND.noise({f:1200,f2:500,q:.6,d:.16,g:.16});
      if(o.out==='W'&&/Bowled|bowled|Yorked|gate|gap/.test(dis)){[0,.05,.11].forEach((d,i)=>SND.tone({f:520+i*130,f2:260,d:.09,g:.3,type:'square',at:.1+d}));SND.crowd(.3,2.4);}else if(o.out==='W')SND.crowd(.28,2.4,);}
      if(o.out==='W'&&/Bowled|bowled|gate|gap|Yorked|Stumped/.test(dis)){K3.st.dirty=true;}}
    if(stage===1){const u=(t-TH)/T2,a=Math.min(1,u);if(!walk&&(o.out!=='1'||t-TH<160))shot(1+Math.min(1,(t-TH)/420));
      const lift=o.out==='6'?26:o.out==='4'?1.2:o.out==='W'&&catcher&&catcher!==K3.keeper?Math.min(9,hit.distanceTo(end)*.16):o.out==='1'?.5:0;
      ball.position.set(hit.x+(end.x-hit.x)*a,hit.y+(end.y-hit.y)*a+Math.sin(a*Math.PI)*lift,hit.z+(end.z-hit.z)*a);
      if(o.out==='W'&&a>=1&&/Bowled|bowled|gate|gap|Yorked|Stumped/.test(dis)){const g=Math.min(1,(t-TH-T2)/380);K3.stumps.children.forEach((c,i)=>{if(i<3){c.rotation.x=-g*(.7+i*.25);c.rotation.z=(i-1)*g*.5;c.position.z=-g*.25;}else{c.position.y=.725+Math.sin(g*Math.PI)*.7;c.position.z=-g*.8;c.rotation.x=g*5;}});}
      if(!chaser&&(o.out==='4'||o.out==='1'||o.out==='6')){let bd=1e9;K3.fd.forEach(p=>{const d=Math.hypot(p.position.x-end.x,p.position.z-end.z);if(d<bd){bd=d;chaser=p;}});}
      if(chaser){const dx=ball.position.x-chaser.position.x,dz=ball.position.z-chaser.position.z,dl=Math.hypot(dx,dz);if(dl>1.2&&!pk){const sp=Math.min(dl,8.5*dtk);chaser.position.x+=dx/dl*sp;chaser.position.z+=dz/dl*sp;chaser.rotation.y=Math.atan2(-dx,-dz);kRun(chaser,t/75,1);}else if((o.out==='0'||o.out==='1')&&a>=1&&ball.position.y<.6||pk){if(!pk){pk=t;ext=Math.max(ext,t-TH-T2+1250);pk0=ball.position.clone();}const c=t-pk,u2=chaser.userData,kp=K3.keeper.position,fx=kp.x-chaser.position.x,fz=kp.z-chaser.position.z;
          if(c<300){const g=Math.sin(Math.min(1,c/300)*Math.PI);ready(chaser);u2.spine.rotation.x=-.5-.7*g;u2.shR.rotation.set(-1.2*g,0,.1);u2.elR.rotation.x=-.2;ball.position.set(pk0.x,.09+.5*Math.max(0,c/300-.5)*2,pk0.z);}
          else{const g=Math.min(1,(c-300)/360),w=Math.min(1,g/.55),th=Math.max(0,(g-.55)/.45);chaser.rotation.y=Math.atan2(-fx,-fz);upright(chaser);u2.hipL.rotation.x=-.5*w+.2*th;u2.kneeL.rotation.x=.3;u2.hipR.rotation.x=.3*w-.5*th;u2.kneeR.rotation.x=.35+.5*th;u2.spine.rotation.set(.18*w-.6*th,.5*w-.9*th,0);u2.shR.rotation.set(-3.5*w+2.4*th,0,.35*(1-th));u2.elR.rotation.x=-1.4*w+1.2*th;u2.shL.rotation.set(-1.5*w+1.7*th,0,-.2);S3D.plant(chaser);
            if(g<.72){chaser.updateMatrixWorld(true);u2.elR.localToWorld(ball.position.set(0,-.172*u2.h-.06,0));}else{if(!pk1){pk1=ball.position.clone();SND.noise({f:1800,f2:700,q:.8,d:.14,g:.1});}const f=Math.min(1,(c-300-360*.72)/480);ball.position.set(pk1.x+(kp.x-pk1.x)*f,pk1.y+(1.0-pk1.y)*f+1.1*Math.sin(f*Math.PI)*Math.min(1,Math.hypot(fx,fz)/12),pk1.z+(kp.z-pk1.z)*f);if(f>.6){K3.keeper.rotation.y=Math.atan2(fx,fz);grab(K3.keeper,ball.position,(f-.6)/.4,0);}if(f>=1&&!pk2){pk2=1;SND.tone({f:260,f2:140,d:.07,g:.22});}}}}
        else kPose(chaser,'field',.3);}
      if(catcher&&catcher!==K3.keeper&&a<.9&&!cfoot){const dx=end.x-catcher.position.x,dz=end.z-catcher.position.z,dl=Math.hypot(dx,dz);if(dl>.5){const sp=Math.min(dl,6*dtk);catcher.position.x+=dx/dl*sp;catcher.position.z+=dz/dl*sp;}}
      if(catcher&&a>.45&&a<1)grab(catcher,ball.position,Math.min(1,(a-.45)/.5),cfoot?cside:0);if(catcher&&a>=1&&!taken){taken=true;SND.tone({f:260,f2:140,d:.07,g:.3});SND.noise({f:900,q:.7,d:.06,g:.22});if(o.out!=='W'&&catcher===K3.keeper)grab(catcher,ball.position,1,0);}
      if(o.out==='0'&&chaser&&a>=1&&!pk){const dl=Math.hypot(chaser.position.x-end.x,chaser.position.z-end.z);if(dl<1.4){ball.position.set(chaser.position.x,.5,chaser.position.z);}}
      if(a>=1&&o.out==='W'&&t-TH-T2>=ext0){const wk=t-TH-T2-ext0,dx=-.94*mir,dz=-.34,sp=3.0;       // the long walk back, and the next one in
        if(!walk){walk=[bt.position.x,bt.position.z];walk.duck=!!(S.bs&&S.bs[j0]&&S.bs[j0].r===0);if(walk.duck){if(!K3.duck){K3.duck=duck3();K3.st.scene.add(K3.duck);}K3.duck.visible=true;bt.visible=false;}K3.eye=false;ball.visible=false;bw.position.y=0;kPose(bw,'stand');K3.fd.forEach(p=>kPose(p,'field'));kPose(K3.keeper,'keep');const u=bt.userData;bt.scale.x=1;u.spine.rotation.set(-.08,0,0);u.head.rotation.set(.35,0,0);K3.bat.position.set(.27,.95,-.12);K3.bat.rotation.set(.5,0,0);}
        {const d=wk/1000*sp*(walk.duck?.75:1),u=bt.userData;bt.position.set(walk[0]+dx*d,0,walk[1]+dz*d);bt.rotation.set(0,Math.atan2(-dx,-dz),0);kRun(bt,t/120,.5);u.spine.rotation.x=-.2;u.head.rotation.set(-.55,0,0);     // all the way off: head down, bat under the arm
          u.shL.rotation.set(.1,0,-.05);u.elL.rotation.set(-1.5,0,0);K3.bat.position.set(-.2,1.2,-.05);K3.bat.rotation.set(1.5,0,0);
          if(walk.duck){const q=K3.duck;q.position.set(bt.position.x,Math.abs(Math.sin(t/95))*.06,bt.position.z);q.rotation.set(0,Math.atan2(-dx,-dz),Math.sin(t/95)*.22);q.userData.fl.rotation.x=Math.sin(t/95)*.6;q.userData.fr.rotation.x=-Math.sin(t/95)*.6;}}
        if(S.st==='play'&&wk>600){const nb=K3.inb,f=Math.min(1,(wk-600)/3200),m2=S.b.hand==='L'?-1:1,sz=BSZ[(S.j||0)%BSZ.length],d=(1-f)*12;                    // the next one in, passing him on the way
          if(!nb.visible){nb.visible=true;nb.scale.setScalar(sz);helm(nb,S.j);K3.stumps.children.forEach((c,i)=>{c.rotation.set(0,0,i>2?Math.PI/2:0);c.position.y=i>2?.725:.355;c.position.z=0;});}
          nb.position.set(.3*m2+dx*d-dz*1.5*(1-f),0,-8.9+dz*d+dx*1.5*(1-f));nb.rotation.set(0,Math.atan2(dx,dz),0);if(f<1){kRun(nb,t/115,.5);nb.userData.shR.rotation.set(.05,0,.06);nb.userData.elR.rotation.set(-.15,0,0);}else kPose(nb,'stand');nb.userData.head.rotation.set(-.05,0,0);walk.nb=nb;}}
      else if(a>=1&&o.out==='W'){const c=t-TH-T2;if(catcher&&(cfoot||catcher===K3.keeper)){const up=Math.min(1,c/260);if(c<260){grab(catcher,ball.position,1,cfoot?cside*(1-up):0);}else{cheer(catcher,c,0);ball.position.set(catcher.position.x,2.2+2.6*Math.sin(Math.PI*Math.min(1,(c-260)/900)),catcher.position.z);}
          K3.fd.forEach((p,i)=>{if(p===catcher)return;const dx=catcher.position.x-p.position.x,dz=catcher.position.z-p.position.z,dl=Math.hypot(dx,dz);if(dl>34)return;if(dl>2.2){const sp=Math.min(dl-2.2,7*dtk);p.position.x+=dx/dl*sp;p.position.z+=dz/dl*sp;p.rotation.y=Math.atan2(-dx,-dz);kRun(p,t/75+i,1);p.userData.shL.rotation.set(-2.7,0,-.3);p.userData.shR.rotation.set(-2.7,0,.3);}else cheer(p,c,i+1);});}
        if(c>200){cheer(bw,c,5);if(catcher!==K3.keeper&&c>300)cheer(K3.keeper,c,7);}}
      if(o.out==='1'&&t-TH>=160){const g=Math.min(1,(t-TH-160)/700);bt.position.z=-8.9+2.8*g;bt.rotation.y=Math.PI;bt.scale.x=1;bt.userData.hips.position.x=0;bt.userData.spine.position.x=0;bt.userData.spine.rotation.y=0;K3.bat.position.set(.25,.95,-.2);K3.bat.rotation.set(.9,0,0);kRun(bt,t/80,.9);K3.nb.position.z=10.4-2.6*g;kRun(K3.nb,t/80,.9);}
      const uu=K3.ump.userData;if(a>=1&&o.out==='W'){uu.shR.rotation.x=-3.0*Math.min(1,(t-TH-T2)/300);uu.shR.rotation.z=.1;}
      else if(o.out==='6'&&u>.5){uu.shL.rotation.x=uu.shR.rotation.x=-3.0*Math.min(1,(u-.5)*3);}
      else if(o.out==='4'&&u>.5){uu.shR.rotation.x=-1.5;uu.shR.rotation.z=Math.sin(t/90)*.5+.5;}
      if(t>=TH+T2+ext&&!pk&&chaser&&(o.out==='0'||o.out==='1')&&t<(capT=capT||TH+T2+ext+1900)&&Math.hypot(chaser.position.x-ball.position.x,chaser.position.z-ball.position.z)<9)ext=t-TH-T2+200;
      if(t>=TH+T2+ext){K3.play=null;K3.eye=false;K3.moving=true;K3.trail.a.fill(-999);K3.trail.g.attributes.position.needsUpdate=true;K3.flash.visible=false;K3.nb.position.set(.9,0,10.4);K3.nb.rotation.y=Math.PI;kPose(K3.nb,'stand');if(catcher)kPose(catcher,catcher===K3.keeper?'keep':'field');kPose(K3.keeper,'keep');bw.position.y=0;K3.fd.forEach(p=>{p.position.y=0;p.rotation.z=0;});bt.visible=true;K3.inb.visible=false;if(K3.duck)K3.duck.visible=false;done();}}};}
function markAt(e){const hit=S3D.pick(e,$('scv'),K3.st.cam,new THREE.Vector3(0,0,0),new THREE.Vector3(0,1,0));if(!hit)return;K3.mx=Math.max(-1.15,Math.min(1.15,hit.x));K3.mz=Math.max(-9.5,Math.min(1.1,hit.z));const l=lenOf(K3.mz);if(l!==S.l)setLen(l);else{K3.mark.position.set(K3.mx,.05,K3.mz);const ln=$('slen');if(ln)ln.textContent=LN[S.l]+' length · '+lineOf(-K3.mx*K3.mir);K3.st.dirty=true;}}
function setLen(l){if(!S||S.st!=='play'||anim||l===S.l)return;S.l=l;startPlay();save();segs();render();}
function bindK(cv){
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play'||anim||busy||!K3||!K3.ok)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}const r=cv.getBoundingClientRect(),py=(e.clientY-r.top)/r.height;
    if(py>.84){kdrag={m:'bowl',y0:e.clientY,x0:e.clientX};return;}
    kdrag={m:'mark'};markAt(e);});
  cv.addEventListener('pointermove',e=>{if(!kdrag||kdrag.m!=='mark')return;e.preventDefault();markAt(e);});
  const end=(e,c)=>{const d=kdrag;kdrag=null;if(!d||c)return;if(d.m==='bowl'&&d.y0-e.clientY>34)bowlNow();else if(d.m==='bowl')say('Swipe up from the bottom of the picture to bowl.',1600);};
  cv.addEventListener('pointerup',e=>end(e,false));cv.addEventListener('pointercancel',e=>end(e,true));}
function bowlNow(){if(!S||S.st!=='play'||anim||busy)return;startPlay();const k=S.balls.length,r=playBall(S.b,S.b.seed,k,S.f,S.s,S.pr,S.l,false,S.fm.B,S.fm.tough);
  const x={f:S.f,s:S.s,l:S.l,out:r.out,clue:r.clue,appeal:r.appeal},s0=S,bi=S.j,ang=(r.clue.s*1.7+k)%6.28;S.appeal=false;flash=null;render();anim=1;$('bGo').disabled=true;
  const mid=()=>{S.balls.push(x);replay(S);save();return r.out==='W'?S.bs[bi].out:'';};                 // the ball counts from here; the rest is the replay of it
  const done=()=>{if(S!==s0){anim=0;return;}anim=0;flash={out:r.out,big:r.out==='W'?S.bs[bi].out:r.out==='6'?'SIX!':r.out==='4'?'FOUR!':''};if(r.out==='W'&&S.j<S.fm.n)fpos=null;save();render();after(x);};
  if(K3&&K3.ok)play3({out:r.out,tone:r.clue.tone,style:x.s,len:x.l,ang,dis:r.out==='W'?dismissal(x.s,x.f,r.clue.s/3+((k*37)%10)/30,x.l):''},mid,done);else{mid();done();}}
$('bGo').onclick=bowlNow;
window.__k3=()=>K3;
window.__bm=n=>batMix(BP[n],BP[n],0);window.__ck=()=>camK();

window.__play3=(o)=>{anim=1;play3(o,()=>{},()=>{anim=0;});};window.__over=overview;
