/* ---------- Posts: real 3D pitch and drag controls (replaces the old SVG scene and sliders) ---------- */
let P3=null,drag3=null;
const HY=H=>(58-Math.max(8,30-(H-40)/6))/7;          // height in metres where a good kick crosses, for Height H
function sizeCv(){const w=Math.max(260,Math.min(document.documentElement.clientWidth-16,400)-4);return [w,Math.round(w*.75)];}
function spotOf(kk){const a=angOf(kk.a),th=Math.min(Math.acos(a.hw/2.8),Math.asin(Math.min(1,31/kk.d)))*Math.sign(a.x||0);return {x:Math.sin(th)*kk.d,z:Math.cos(th)*kk.d,sc:2.8/a.hw};}
function dashRing(r,col,op){const g=new THREE.Group(),n=12;for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.RingGeometry(r*.8,r,5,1,i/n*6.283,6.283/n*.6),S3D.bas(col,{side:THREE.DoubleSide,transparent:true,opacity:op==null?1:op,depthTest:false}));m.renderOrder=5;g.add(m);}return g;}
function scene3(){if(P3&&P3.bad)return false;try{return scene3b();}catch(e){P3={bad:true};const cv=$('pcv');if(cv)cv.style.display='none';const n=$('pnote3');if(n)n.textContent='The 3D picture could not start on this device. You can still play: set power, height and curve with the buttons, then Kick.';return false;}}
function scene3b(){const cv=$('pcv');if(!cv)return false;if(!window.S3D){$('pnote3').textContent='3D could not load. Check your connection and reload.';return false;}
  const k=cur(),kk=S.m.kicks[k],key=[S.lv.n,S.p.s,k,S.m.light,S.m.turf,S.prac?1:0].join('|'),[w,h]=sizeCv();
  if(!P3){P3={st:S3D.stage(cv,{dof:true,bloom:.2,live:()=>!document.body.classList.contains('welcoming')&&P3&&(anim||P3.rainN>0||P3.windy||P3.kickT||P3.hold||P3.back),tick:tick3})};bind3(cv);
    window.addEventListener('resize',()=>{if(P3&&P3.st.cam){const [w,h]=sizeCv();P3.st.size(w,h);}});}
  if(P3.key===key){if(P3.st.w!==w)P3.st.size(w,h);return true;}
  if(P3.key&&(P3.hold||P3.back)){P3.pend=true;return true;}
  const T=THREE,sc=new T.Scene(),L=S.m.light,night=L==='Floodlights'||L==='Rain under lights',sp=spotOf(kk),a=angOf(kk.a),wet=kk.rain>0;
  const mid=[sp.x*.5,0,sp.z*.5],face0=Math.atan2(sp.x,sp.z)*180/Math.PI;
  const A=night?{night:true}:wet?{overcast:true,az:-30,el:50}:L==='Low sun'?{az:face0+118,el:8,turbidity:6}:L==='Sun in eyes'?{az:face0+180,el:17,turbidity:4}:{az:face0-48,el:44};
  S3D.atmos(sc,P3.st,Object.assign({at:mid,box:Math.max(34,kk.d*.75),seed:DAY+3,fogNear:night?110:200,fogFar:night?460:1100},A));
  if(night){[[-70,39,-44],[70,39,-44]].forEach(p=>{const l2=new T.DirectionalLight(0xeaf1ff,1.5);l2.position.set(p[0],p[1],p[2]);sc.add(l2);});}
  // pitch with mown stripes; colour and shine follow the ground
  const TC=[['#5fa544','#54963c'],['#57993f','#4c8a37'],['#4d8544','#42763b'],['#6f6b3f','#625c37'],][S.m.turf]||['#5fa544','#54963c'];
  sc.add(S3D.flat(230,220,S3D.turf(TC[0],TC[1],{stripes:8,rep:[6,2.5],seed:S.m.turf+2,rough:wet?.5:.93}),0,0,62));
  sc.add(S3D.flat(190,30,S3D.turf(TC[1],TC[1],{stripes:1,rep:[5,1],seed:9}),0,.012,-9));
  const wl=S3D.std(0xf7f7f2,{roughness:.9});[[0,.3],[22,.22],[50,.22]].forEach(([z,wd])=>sc.add(S3D.flat(70,wd,wl,0,.02,z)));sc.add(S3D.flat(70,.22,wl,0,.02,-14));
  for(let x=-30;x<=30;x+=6){sc.add(S3D.flat(2.4,.16,wl,x,.02,5));sc.add(S3D.flat(2.4,.16,wl,x,.02,40));}
  [-35,35].forEach(x=>sc.add(S3D.flat(.24,150,wl,x,.02,60)));[-15,15].forEach(x=>{for(let z=3;z<100;z+=10)sc.add(S3D.flat(.16,2.2,wl,x,.02,z));});
  // posts, bar and pads
  const pm=S3D.std(0xfbfbfb,{roughness:.35,metalness:.05});
  const padT=S3D.tex(128,256,(x,W,H)=>{x.fillStyle='#c62d22';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='900 34px system-ui';x.textAlign='center';x.save();x.translate(W/2,H/2);x.rotate(-Math.PI/2);x.fillText('KIWI',0,12);x.restore();}),pad=S3D.std(0xffffff,{map:padT,roughness:.8});
  [-2.8,2.8].forEach(x=>{sc.add(S3D.cyl(.15,.19,12,pm,x,6,0,14));sc.add(S3D.box(.62,2,.62,pad,x,1,0));});
  const bar=S3D.cyl(.15,.15,5.6,pm,0,3,0,12);bar.rotation.z=Math.PI/2;sc.add(bar);
  // flags on top of the posts show the crosswind
  const th=kk.dir*Math.PI/4,crs=Math.sin(th)*kk.ws,fl=Math.min(1.9,.5+Math.abs(crs)*.06),sg=crs>=0?1:-1;P3.flags=[];
  [-2.8,2.8].forEach(x=>{const g=new T.Group();g.position.set(x,11.6,0);const f=new T.Mesh(new T.PlaneGeometry(1,.62),S3D.std(0xff4a3d,{side:T.DoubleSide,roughness:.9}));f.position.x=.5;g.add(f);g.scale.x=kk.ws<3?.25*sg:fl*sg;if(kk.ws<3)g.rotation.z=-1.2*sg;sc.add(g);P3.flags.push(g);});
  P3.windy=kk.ws>=3;P3.fl=fl*sg;
  // stadium: three tiered stands with fans, a roof, ad boards and floodlights
  const back=S3D.stand(220,{rows:8,seed:DAY*31+7,night,mood:.16,tint:night?0x6f7888:0x8f9399});back.position.set(0,0,-36);sc.add(back);
  [-1,1].forEach(s=>{const st=S3D.stand(170,{rows:9,seed:DAY*7+s+3,night,roof:false});st.position.set(s*66,0,50);st.rotation.y=-s*Math.PI/2;sc.add(st);});
  const ads=S3D.boards(160,1.3,DAY+1);ads.position.set(0,.75,-24);sc.add(ads);
  [-1,1].forEach(s=>{const b=S3D.boards(140,1.1,DAY+5+s);b.position.set(s*58,.65,50);b.rotation.y=-s*Math.PI/2;sc.add(b);});
  [-70,70].forEach(x=>{sc.add(S3D.cyl(.6,.9,38,S3D.std(0x3a4150,{metalness:.4,roughness:.5}),x,19,-44,8));const hd=S3D.box(9,5,.8,S3D.std(0x2a303b),x,39,-44);sc.add(hd);
    if(night){const lamp=new T.Mesh(new T.PlaneGeometry(8.4,4.4),S3D.bas(0xfffbe6,{fog:false,toneMapped:false}));lamp.position.set(x,39,-43.5);sc.add(lamp);const g=S3D.glow(0xffffff,44);g.position.set(x,39,-43);sc.add(g);}});
  P3.ar=[-1,1].map(s=>{const r=S3D.person({shirt:0xf2e63a,shorts:0x17191d,socks:0x17191d,h:1.8,seed:20+s});r.position.set(s*3.9,0,-1.6);r.rotation.y=Math.PI;const fg=new T.Group();fg.add(S3D.cyl(.012,.012,.55,S3D.std(0x222222),0,-.27,0,6));const fl2=new T.Mesh(new T.PlaneGeometry(.34,.26),S3D.std(0xff7a1a,{side:T.DoubleSide}));fl2.position.set(.17,-.42,0);fg.add(fl2);fg.position.y=-.3;r.userData.elR.add(fg);sc.add(r);return r;});
  // defenders charge from the posts (conversions)
  for(let i=0;i<kk.rush;i++){const t=.5+i*.07,p=S3D.person({shirt:0x17191d,hoops:0xd8a11a,shorts:0x17191d,socks:0x17191d,h:1.88,seed:i+3,num:i+6});p.position.set(sp.x*(1-t)+(i%2?1:-1)*(1.6+Math.floor(i/2)*1.5),0,sp.z*(1-t));p.rotation.y=Math.atan2(sp.x,sp.z)+Math.PI;
    const u=p.userData;u.hipL.rotation.x=-.9;u.kneeL.rotation.x=1.1;u.hipR.rotation.x=.55;u.kneeR.rotation.x=.5;u.shL.rotation.x=.9;u.elL.rotation.x=-1.2;u.shR.rotation.x=-.9;u.elR.rotation.x=-1.2;u.spine.rotation.x=-.28;p.position.y=.05;sc.add(p);}
  // kicker, tee, ball
  const face=Math.atan2(sp.x,sp.z),kx=Math.cos(face),kz=-Math.sin(face);       // face the posts; (kx,kz) is the kicker's right
  const kp=S3D.person({shirt:0x1f4fb8,hoops:0xffffff,shorts:0xffffff,socks:0x1f4fb8,h:1.86,seed:5,num:10});kp.position.set(sp.x-kx*1.05+Math.sin(face)*1.15,0,sp.z-kz*1.05+Math.cos(face)*1.15);kp.rotation.y=face-.35;sc.add(kp);P3.kp=kp;P3.kp0=kp.position.clone();
  {const u=kp.userData;u.shL.rotation.z=-.18;u.shR.rotation.z=.18;u.elL.rotation.x=-.25;u.elR.rotation.x=-.25;u.hipL.rotation.x=-.12;u.hipR.rotation.x=.1;}
  sc.add(S3D.cyl(.05,.13,.16,S3D.std(0xf2c94c,{roughness:.6}),sp.x,.08,sp.z,12));
  const prof=[];for(let i=0;i<=14;i++){const tt=i/14*Math.PI;prof.push(new T.Vector2(Math.sin(tt)*.098*(1+.12*Math.sin(tt)),-Math.cos(tt)*.148));}
  const bt=S3D.tex(256,128,(x,W,H)=>{x.fillStyle='#f4f1ea';x.fillRect(0,0,W,H);x.fillStyle='#b5562a';x.fillRect(0,0,W,H*.2);x.fillRect(0,H*.8,W,H*.2);x.fillStyle='#1f4fb8';x.fillRect(0,H*.46,W,H*.08);S3D.noise(x,W,H,1500,['rgba(0,0,0,.06)'],1.2,3);});
  const bl=S3D.sh(new T.Mesh(new T.LatheGeometry(prof,18),S3D.std(0xffffff,{map:bt,roughness:.6})));bl.scale.setScalar(1.25);sc.add(bl);P3.ball=bl;P3.shd={position:new T.Vector3(),material:{opacity:0},scale:{setScalar(){}}};
  // rain
  P3.rainN=kk.rain;P3.rain=null;if(kk.rain){const m=Math.max(sp.z,20);P3.rain=S3D.rain(kk.rain*420,[-34,0,-12],[34,26,m+30],{opacity:night?.5:.38,color:night?0xcfe0ff:0xf2f6fb});sc.add(P3.rain);}
  // coach's mark, markers and trail are redrawn by drawPitch
  P3.ring=new T.Group();P3.ring.add(dashRing(.74,0x141414,.55),dashRing(.66,0xffffff));sc.add(P3.ring);P3.ringL=S3D.label('coach',{px:50,w:2.5});sc.add(P3.ringL);
  P3.blur=new T.Mesh(new T.CircleGeometry(1,24),S3D.bas(0xffffff,{transparent:true,opacity:.28,depthTest:false,side:T.DoubleSide}));sc.add(P3.blur);
  if(a.hw<2.8){/* narrow angle: the real gap between the posts is the scoring zone already */}
  P3.mk=new T.Group();sc.add(P3.mk);
  // camera: well behind the ball with a long lens, so both the ball and the posts stay in view at any range
  const B=.45*kk.d+4,hc=.045*B+.5,dist=kk.d+B,half=Math.atan(10.5/dist),ux=sp.x/kk.d,uz=sp.z/kk.d,up=.55*half-Math.atan(hc/B);   // ball sits about three quarters down the picture
  const cam=new T.PerspectiveCamera(half*2*180/Math.PI,w/h,.5,900);P3.c0={p:[sp.x+ux*B,hc,sp.z+uz*B],l:[0,hc+Math.tan(up)*dist,0],f:half*2*180/Math.PI,u:[ux,uz],dist};P3.cs={p:P3.c0.p.slice(),l:P3.c0.l.slice(),f:P3.c0.f};P3.hold=0;P3.back=null;camP(cam);
  P3.st.scene=sc;P3.st.cam=cam;P3.st.size(w,h);P3.st.setFocus(dist*.85);S3D.lens(cv.parentNode);P3.key=key;P3.sp=sp;P3.kk=kk;P3.kickT=0;return true;}
function camP(c){c=c||P3.st.cam;const s=P3.cs;c.position.set(s.p[0],s.p[1],s.p[2]);c.fov=s.f;c.lookAt(s.l[0],s.l[1],s.l[2]);c.updateProjectionMatrix();}
function camHome(now){if(!P3||!P3.c0)return;P3.hold=0;P3.back=null;if(P3.pend){P3.pend=false;drawPitch();return;}P3.cs={p:P3.c0.p.slice(),l:P3.c0.l.slice(),f:P3.c0.f};camP();P3.st.setFocus(P3.c0.dist*.85);teeBall();P3.st.dirty=true;}
function tick3(dt,now){if(!P3||!P3.st.scene)return;
  if(P3.hold&&now>P3.hold&&!anim){P3.hold=0;P3.back={t0:now,a:{p:P3.cs.p.slice(),l:P3.cs.l.slice(),f:P3.cs.f}};}
  if(P3.back){const f=Math.min(1,(now-P3.back.t0)/650),e=f*f*(3-2*f),a=P3.back.a,b=P3.c0;for(let i=0;i<3;i++){P3.cs.p[i]=a.p[i]+(b.p[i]-a.p[i])*e;P3.cs.l[i]=a.l[i]+(b.l[i]-a.l[i])*e;}P3.cs.f=a.f+(b.f-a.f)*e;camP();if(f>=1)camHome(now);}const kk=P3.kk,th=kk.dir*Math.PI/4,crs=Math.sin(th)*kk.ws;
  if(P3.rain)P3.rain.step(dt,crs*.25,19);
  if(P3.windy)P3.flags.forEach((g,i)=>{g.scale.x=P3.fl*(1+.07*Math.sin(now/130+i));g.rotation.z=.08*Math.sin(now/170+i*2);});
  if(P3.flagUp!=null&&P3.ar){const g=Math.min(1,(now-P3.flagT)/350)*P3.flagUp;P3.ar.forEach(r=>{r.userData.shR.rotation.x=-3.0*g;});}
  if(P3.kickT){const f=(now-P3.kickT)/520,u=P3.kp.userData,kp=P3.kp;
    if(f>=1.6){P3.kickT=0;}
    else{const g=Math.min(1,f),sw=Math.sin(Math.min(1,Math.max(0,(f-.18)/.5))*Math.PI);       // step in, plant the left foot, swing the right leg through
      kp.position.lerpVectors(P3.kp0,P3.kpHit,Math.min(1,f/.3));
      u.hipR.rotation.x=f<.3?.9*f/.3:.9-2.5*Math.min(1,(f-.3)/.22)+(f>.52?1.0*Math.min(1,(f-.52)/.6):0);u.kneeR.rotation.x=f<.3?1.3*f/.3:Math.max(0,1.3-3*(f-.3)/.22);
      u.hipL.rotation.x=-.25*g;u.kneeL.rotation.x=.3*g;u.spine.rotation.x=.18*sw;u.shL.rotation.x=-1.1*sw;u.shL.rotation.z=-.5-.5*sw;u.shR.rotation.x=.7*sw;
      if(f>.52){const h2=Math.min(1,(f-.52)/.5),hop=Math.sin(Math.PI*h2);kp.position.y=(P3.kpHit.y||0)+.1*hop;u.spine.rotation.x=.18*sw-.22*hop;u.head.rotation.x=.25*hop;u.kneeL.rotation.x=.3*g+.35*hop;}}}}                // he hops through after the strike, eyes following the ball
function teeBall(){if(!P3||P3.bad||P3.hold||P3.back)return;P3.flagUp=null;if(P3.ar)P3.ar.forEach(r=>{r.userData.shR.rotation.x=0;});if(!P3.kickT&&P3.kp){const u=P3.kp.userData;P3.kp.position.copy(P3.kp0);u.hipR.rotation.x=.1;u.kneeR.rotation.x=0;u.hipL.rotation.x=-.12;u.kneeL.rotation.x=0;u.spine.rotation.x=0;u.shL.rotation.set(0,0,-.18);u.shR.rotation.set(0,0,.18);}P3.ball.position.set(P3.sp.x,.36,P3.sp.z);P3.ball.rotation.set(-.35,0,0);P3.shd.position.set(P3.sp.x,.03,P3.sp.z);P3.shd.material.opacity=.3;P3.shd.scale.setScalar(1);}
function drawPitch(){if(!scene3())return;const T=THREE,kk=P3.pend?P3.kk:S.m.kicks[cur()],sp=P3.sp,L=S.m.light;
  const show=S.st==='play'&&!anim&&viewK==null&&!P3.pend;P3.ring.visible=P3.ringL.visible=show;P3.blur.visible=false;
  if(show){const o=fly(kk,S.m.turf,S.P,S.H,S.C,COACH,cur()),y=o.margin<0||o.low?1.1:HY(S.H),bl=BLUR[L]||0,cx=clamp(o.x+coachJit(S.m,cur()),-13,13)*sp.sc;
    P3.ring.position.set(cx,y,.05);P3.ringL.position.set(cx,y+1.25,.05);
    if(bl){P3.blur.visible=true;P3.blur.position.set(cx,y,.03);P3.blur.scale.set(bl*sp.sc,.75,1);}}
  S3D.clear(P3.mk);
  const mark=(v,ok,r)=>{const m=S3D.ring(r*.55,r,ok?0x3ddc6a:0xff5a4f);if(v.y<.2){m.rotation.x=-Math.PI/2;m.position.set(v.x,.06,v.z);}else m.position.set(v.x,v.y,v.z+.06);P3.mk.add(m);return m;};
  if(flash&&flash.trail&&flash.trail.length>1)P3.mk.add(S3D.line(flash.trail,0xffffff,{dash:.6,gap:.5,opacity:.85}));
  if(flash&&!rpl&&flash.v){mark(flash.v,flash.pts,.5);
    if(flash.ex!=null){const r=dashRing(.45,0xffffff,.6);r.position.set(clamp(flash.ex,-13,13)*sp.sc,flash.ey,.05);P3.mk.add(r);}}
  if(rpl)rpl.forEach(m=>{mark(m.v,m.pts,.55);const l=S3D.label(String(m.k+1),{px:60,w:1.5});l.position.set(m.v.x,Math.max(m.v.y,.4)+.95,m.v.z);P3.mk.add(l);});
  const big=$('pbig');if(big){const b=flash&&!rpl&&flash.big&&!anim?flash.big:'';big.textContent=b;big.className='psbig3'+(b?' on':'')+(flash&&flash.pts?'':' no');}
  const wv=$('pwind');if(wv)wv.innerHTML=kk.ws>=3?`<svg viewBox="-12 -12 24 24" width="30" height="30"><circle r="11" fill="rgba(255,255,255,.85)" stroke="#141414" stroke-width="1.4"/><g transform="rotate(${kk.dir*45})"><path d="M0 7 V-6 M-4 -2 L0 -7 L4 -2" fill="none" stroke="#141414" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g></svg><b>${kk.ws} km/h</b>`:'<b>Calm</b>';
  if(!anim)teeBall();P3.st.dirty=true;}
function flightOf(k,P,H,C){const kk=S.m.kicks[k],r=kickOut(S.m,k,P,H,C),sp=spotOf(kk);
  const short=r.margin<0,tE=short?clamp(.62+r.margin/60,.3,.93):1,hE=short?0:r.miss==='low'?1.1:HY(H);
  const apex=(1+H*.05)*(1-hE/12)*(short?1.15:1),cp=clamp(r.cp,-13,13),xe=clamp(r.x,-13,13);
  const at=t=>{const u=t/tE,h=hE*u+apex*4*u*(1-u),xw=(xe-cp)*Math.pow(t,1.2)+cp*(-.6*t+1.6*t*t);return {v:new THREE.Vector3(sp.x*(1-t)+xw*sp.sc,Math.max(.2,h+.2*(1-u)),sp.z*(1-t)),h};};
  return {r,tE,at};}
function flyBall(F,T,done){if(!P3||!P3.ball||P3.bad){done({v:new THREE.Vector3()},[]);return;}P3.hold=0;P3.back=null;T=Math.round(T*1.35);const t0=performance.now()+270,trail=[];P3.kickT=performance.now();{const sp=P3.sp,f=Math.atan2(sp.x,sp.z);P3.kpHit=new THREE.Vector3(sp.x-Math.cos(f)*.32+Math.sin(f)*.28,0,sp.z+Math.sin(f)*.32+Math.cos(f)*.28);}
  const step=now=>{const f=clamp((now-t0)/T,0,1),t=F.tE*(1-Math.pow(1-f,1.35)),p=F.at(t);
    if(now>=t0){trail.push(p.v.clone());P3.ball.position.copy(p.v);P3.ball.rotation.x=-.35-f*26;
      const c0=P3.c0,g=Math.min(1,f*2.2),e=g*g*(3-2*g),back=7+5*(1-f),tp=[p.v.x+c0.u[0]*back,Math.max(1.9,p.v.y*.75+1.6),p.v.z+c0.u[1]*back],tl=[p.v.x*.55,Math.max(3.2,p.v.y*.8+1.2),p.v.z*.35];    // chase camera: behind and a little above the ball, looking on to the posts
      for(let i=0;i<3;i++){P3.cs.p[i]=c0.p[i]+(tp[i]-c0.p[i])*e;P3.cs.l[i]=c0.l[i]+(tl[i]-c0.l[i])*e;}P3.cs.f=c0.f+(44-c0.f)*e;camP();P3.st.setFocus(Math.max(6,back));}
    if(f<1){requestAnimationFrame(step);return;}if(F.tE<1){p.v.y=0;}P3.hold=performance.now()+1900;P3.flagUp=F.r.pts>0?1:0;P3.flagT=performance.now();done(p,trail);};
  requestAnimationFrame(step);}
/* aim: drag the coach's ring. Sideways changes Curve, up and down changes Height (steps of 5, as before). */
function aimAt(e){const hit=S3D.pick(e,$('pcv'),P3.st.cam,new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,1));if(!hit)return;const k=cur(),kk=S.m.kicks[k],sp=P3.sp;
  const H=clamp(Math.round((40+(30-(58-7*hit.y))*6)/5)*5,5,95),o0=fly(kk,S.m.turf,S.P,H,0,COACH,k),ce=Math.max(.1,1-COACH.rain*kk.rain);
  const C=clamp(Math.round((hit.x/sp.sc-o0.x-coachJit(S.m,k))/(.11*ce)/5)*5,-50,50);
  if(H!==S.H||C!==S.C){S.H=H;S.C=C;labels();drawPitch();coachLine();}}
function pullUI(d){const o=$('pov');if(!o)return;if(!d){o.innerHTML='';return;}const r=$('pcv').getBoundingClientRect(),b=S3D.toScreen(P3.ball.position,P3.st.cam,$('pcv'));
  const dx=d.x-d.x0,dy=d.y-d.y0,len=Math.hypot(dx,dy)||1,m=Math.min(len,d.max),ex=b.x+dx/len*m,ey=b.y+dy/len*m,pc=d.p?Math.min(1,(d.p-30)/70):0,col=d.p>100?'#8a1cc9':d.p?`hsl(${Math.round(120-pc*120)} 80% 45%)`:'#888';
  o.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);
  o.innerHTML=`<line x1="${b.x}" y1="${b.y}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="6" stroke-linecap="round" opacity=".9"/><circle cx="${ex}" cy="${ey}" r="15" fill="${col}" stroke="#141414" stroke-width="2"/><text x="${ex}" y="${ey+4}" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">${d.p||''}</text>`;}
function bind3(cv){
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play'||anim||busy||viewK!=null||!P3||!P3.st.cam)return;if(P3.hold||P3.back)camHome();e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}startPlay();
    const r=cv.getBoundingClientRect(),b=S3D.toScreen(P3.ball.position,P3.st.cam,cv),px=e.clientX-r.left,py=e.clientY-r.top;
    if(Math.hypot(px-b.x,py-b.y)<Math.max(46,r.width*.14)){drag3={m:'pull',x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,p:0,max:Math.min(150,r.height*.55)};pullUI(drag3);}
    else{drag3={m:'aim'};aimAt(e);}});
  cv.addEventListener('pointermove',e=>{if(!drag3||!S||S.st!=='play')return;e.preventDefault();
    if(drag3.m==='aim'){aimAt(e);return;}
    drag3.x=e.clientX;drag3.y=e.clientY;const len=Math.hypot(drag3.x-drag3.x0,drag3.y-drag3.y0),fr=(len-16)/(drag3.max-16),p=len<16?0:clamp(Math.round((fr<=.8?30+fr/.8*70:100+(fr-.8)/.2*20)/5)*5,30,120);
    if(p!==drag3.p){drag3.p=p;if(p){S.P=p;labels();drawPitch();coachLine();}}pullUI(drag3);});
  const end=(e,cancel)=>{if(!drag3)return;const d=drag3;drag3=null;pullUI(null);if(!S||S.st!=='play')return;
    if(d.m==='pull'){if(!cancel&&d.p>=30)kickNow(false);else if(!cancel)say('Pull back from the ball, then let go to kick.',1800);}else save();};
  cv.addEventListener('pointerup',e=>end(e,false));cv.addEventListener('pointercancel',e=>end(e,true));
  document.addEventListener('keydown',e=>{if(!S||S.st!=='play'||anim||busy||document.body.classList.contains('welcoming')||document.querySelector('.modal.on')||e.metaKey||e.ctrlKey||e.altKey)return;const t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;
    const K={ArrowLeft:['C',-5],ArrowRight:['C',5],ArrowUp:['H',5],ArrowDown:['H',-5],'-':['P',-5],'=':['P',5],'+':['P',5],'[':['P',-5],']':['P',5]}[e.key];
    if(K){e.preventDefault();nudge(K[0],K[1]);}else if(e.key==='Enter'){e.preventDefault();kickNow(false);}});}
const LIM={P:[30,120],H:[5,95],C:[-50,50]};
function nudge(k,d){if(!S||S.st!=='play'||anim)return;S[k]=clamp(S[k]+d,LIM[k][0],LIM[k][1]);startPlay();labels();drawPitch();coachLine();save();}
function bindSliders(){document.querySelectorAll('#ctl [data-k]').forEach(b=>{b.disabled=S.st!=='play';b.onclick=()=>nudge(b.dataset.k,+b.dataset.d);});labels();}
function labels(){$('vP').textContent=S.P>100?S.P+' ⚡':S.P;$('vH').textContent=S.H;$('vC').textContent=S.C===0?'0':Math.abs(S.C)+(S.C<0?' L':' R');}
function replayKicks(){if(anim||!S.ks.length)return;rpl=[];let k=0;const box=$('pcv');box.scrollIntoView({behavior:'smooth',block:'center'});
  const next=()=>{if(k>=S.ks.length){viewK=null;anim=0;setTimeout(()=>{rpl=null;render();},1400);return;}
    viewK=k;anim=1;flash=null;stats();cond();drawPitch();teeBall();const x=S.ks[k],F=flightOf(k,x.P,x.H,x.C);
    flyBall(F,850,p=>{rpl.push({v:p.v.clone(),pts:F.r.pts,k});k++;setTimeout(next,350);});};
  next();}
window.__p3=()=>P3&&P3.ball&&!P3.bad?S3D.toScreen(P3.ball.position,P3.st.cam,$('pcv')):null;
window.__pc=()=>P3&&P3.cs;
