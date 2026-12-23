/* Pinball: the page. A full table seen from the player's end. Touch the left or right half of the picture for that flipper;
   with a ball in the shooter lane, hold anywhere to pull the plunger and let go to launch. Keys: Z or ←, M or →, Space. */
G={P0:'kpinb1-',TABLE:'pinball_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:PB.CFG[n].t,sub:[PB.CFG[n].balls+' balls · gentle slope · long ball saver',PB.CFG[n].balls+' balls','3 balls · steeper table','3 balls · fast table · short ball saver'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won · ':'')+num(sv.score):sv&&sv.st==='play'?'In progress · '+num(sv.score||0):'',fmtScore:p=>num((30000-p)*20),open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';keep();SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',acc=0,charge=null,held={},fl=[0,0],flash=[],lastSave=0;
const num=n=>Math.round(n).toLocaleString('en-US'),GE=PB.GEO,wx=x=>x-5,wz=y=>9-y;
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function keep(){if(!S||S.prac||S.st!=='play')return;const w=S.w;ls.set(keyOf(S.lv),{st:'play',score:w.score,left:w.left,ballNo:w.b&&w.b.st!=='lane'?w.ballNo-1:w.ballNo-1,lanes:w.lanes,drops:w.drops,stand:w.stand,jack:w.jack,stats:w.stats,t:Math.round(w.t)});}
function openLevel(lv,prac){const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=PB.day(seed,lv);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',w:PB.start(D),sv};
  if(sv&&sv.st==='play'&&sv.left>0){const w=S.w;w.score=sv.score||0;w.left=sv.left;w.ballNo=(sv.ballNo||0)+1;w.lanes=sv.lanes||w.lanes;w.drops=sv.drops||w.drops;w.stand=sv.stand||w.stand;w.jack=sv.jack||0;w.stats=sv.stats||w.stats;w.t=sv.t||0;}
  ph=S.st==='done'?'over':'play';acc=0;charge=null;held={};fl=[0,0];flash=[];$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));$('pbFeat').textContent='Today: '+D.feat.t.toLowerCase();showGame();scene();hud();firstHow(G.P0);
  if(S.st==='done')setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);else say('You v '+D.rival.name+'. Hold to pull the plunger, let go to launch.');}
function hud(){const w=S.w,done=S.st==='done'&&S.sv;$('gScore').textContent=num(done?S.sv.score:w.score);$('gBall').textContent=done?'–':Math.min(S.D.balls,S.D.balls-w.left+1)+'/'+S.D.balls;$('gNeed').textContent=num(S.D.rival.score);$('gRiv').textContent=S.D.rival.name;$('bRes').hidden=S.st==='play';
  $('pbMult').textContent=w.mult>1?'×'+w.mult:'';$('pbHint').hidden=!(S.st==='play'&&w.b&&w.b.st==='lane'&&Math.abs(w.b.vy)<.2);}
/* ---------- building the table ---------- */
function art(){return S3D.tex(800,1440,(x,W,H)=>{const X0=v=>v/10*W,Y0=v=>H-(v+.3)/18.6*H,g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a1140');g.addColorStop(.45,'#241a5e');g.addColorStop(1,'#0e1a3c');x.fillStyle=g;x.fillRect(0,0,W,H);
    const R=S3D.rng(11);for(let i=0;i<420;i++){x.fillStyle='rgba(255,255,255,'+(.15+R()*.6)+')';const s=.6+R()*1.8;x.fillRect(R()*W,R()*H,s,s);}
    /* a soft galaxy band and the Southern Cross */
    for(let i=0;i<40;i++){const gx=x.createRadialGradient(W*(.1+R()*.8),H*(.25+R()*.5),2,W*(.1+R()*.8),H*(.25+R()*.5),60+R()*120);gx.addColorStop(0,'rgba(140,110,255,.10)');gx.addColorStop(1,'rgba(140,110,255,0)');x.fillStyle=gx;x.fillRect(0,0,W,H);}
    [[3.9,7.4,7],[5.4,7.0,6],[4.75,8.4,8],[4.5,6.2,9],[5.05,7.55,4]].forEach(q=>{x.fillStyle='#fff';x.beginPath();x.arc(X0(q[0]),Y0(q[1]),q[2],0,7);x.fill();x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.arc(X0(q[0]),Y0(q[1]),q[2]*2.6,0,7);x.fill();});
    x.textAlign='center';x.textBaseline='middle';x.font='900 150px "Libre Franklin",system-ui,Arial,sans-serif';x.fillStyle='rgba(255,210,63,.13)';x.fillText('KIWI',X0(4.6),Y0(4.7));
    /* rings under the bumpers, arrows up the middle, labels */
    GE.BUMP.forEach(b=>{for(let k=0;k<12;k++){const a=k/12*6.283;x.strokeStyle='rgba(255,210,63,.5)';x.lineWidth=5;x.beginPath();x.moveTo(X0(b.x)+Math.cos(a)*56,Y0(b.y)+Math.sin(a)*56);x.lineTo(X0(b.x)+Math.cos(a)*76,Y0(b.y)+Math.sin(a)*76);x.stroke();}});
    const arrow=(ax,ay,rot,c)=>{x.save();x.translate(X0(ax),Y0(ay));x.rotate(rot);x.fillStyle=c;x.beginPath();x.moveTo(0,-26);x.lineTo(20,10);x.lineTo(7,10);x.lineTo(7,28);x.lineTo(-7,28);x.lineTo(-7,10);x.lineTo(-20,10);x.closePath();x.fill();x.restore();};
    [13.6,14.2].forEach(y=>GE.LANEX.forEach(lx=>arrow(lx,y,0,'rgba(120,220,255,.55)')));arrow(1.5,10.6,-.5,'rgba(255,120,120,.6)');arrow(7.2,13.0,.5,'rgba(255,210,63,.7)');arrow(1.25,6.4,Math.PI,'rgba(120,255,160,.45)');arrow(7.95,6.4,Math.PI,'rgba(120,255,160,.45)');
    x.font='900 30px "Libre Franklin",system-ui,Arial,sans-serif';x.fillStyle='rgba(255,255,255,.75)';x.fillText('SPIN',X0(1.6),Y0(12.75));x.fillText('JACKPOT',X0(7.3),Y0(15.0));x.save();x.translate(X0(1.5),Y0(9.15));x.rotate(-Math.PI/2);x.fillText('DROP TARGETS',0,0);x.restore();x.save();x.translate(X0(7.75),Y0(9.15));x.rotate(Math.PI/2);x.fillText('LIGHT JACKPOT',0,0);x.restore();
    x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=3;x.strokeRect(X0(9.02),Y0(13.2),X0(.66),Y0(.6)-Y0(13.2));});}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(1.5,1.68),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.22,exposure:.95,live:()=>!isHome()&&X&&ph!=='idle'})};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);cam();}});
    const T=THREE,sc=new T.Scene();S3D.indoor(sc,X.st,{at:[0,0,0],pos:[-4,16,9],box:12,intensity:.55,key:1.1,amb:.22,hemi:.3,bg:0x07060c,fogNear:80,fogFar:260});S3D.lens(cv.parentNode);
    const pf=new T.Mesh(new T.PlaneGeometry(10,18.6),S3D.std(0xffffff,{map:art(),roughness:.22,envMapIntensity:.55}));pf.rotation.x=-Math.PI/2;pf.position.set(0,0,-.3+.3);pf.position.z=wz(9);pf.receiveShadow=true;sc.add(pf);
    const wood=S3D.std(0xffffff,{map:S3D.wood([3,1],13,22),roughness:.4,envMapIntensity:.8}),chrome=S3D.std(0xdfe5ee,{metalness:1,roughness:.18,envMapIntensity:1.4}),rubber=S3D.std(0xf4f1ea,{roughness:.6}),red=S3D.std(0xd92323,{roughness:.5}),black=S3D.std(0x14141a,{roughness:.5});
    /* walls: one box per segment */
    GE.SEG.forEach(s=>{if(s.sl)return;const dx=s.x2-s.x1,dy=s.y2-s.y1,l=Math.hypot(dx,dy),hgt=s.guide?.34:s.gate?.3:.62,th=s.guide||s.gate?.07:.14,m=new T.Mesh(new T.BoxGeometry(l+th,hgt,th),s.guide||s.gate?chrome:s.stop?red:wood);m.position.set(wx((s.x1+s.x2)/2),hgt/2,wz((s.y1+s.y2)/2));m.rotation.y=Math.atan2(dy,dx);m.castShadow=m.receiveShadow=true;sc.add(m);if(s.gate)X.gate=m;});
    /* cabinet: rails outside the walls, the arch block and the apron over the drain */
    [[-5.02,0],[5.02,0]].forEach(q=>{const r=new T.Mesh(new T.BoxGeometry(.5,1.0,19.4),wood);r.position.set(q[0],.36,wz(8.9));r.castShadow=true;sc.add(r);});
    const back=new T.Mesh(new T.BoxGeometry(10.5,1.0,.5),wood);back.position.set(0,.36,wz(18.35));sc.add(back);
    const apron=new T.Mesh(new T.BoxGeometry(8.66,.5,1.7),S3D.std(0xffffff,{map:S3D.tex(512,128,(x,W,H)=>{x.fillStyle='#14141a';x.fillRect(0,0,W,H);x.font='900 54px "Libre Franklin",system-ui,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffd23f';x.fillText('KIWI ARCADE',W/2,H/2+2);x.strokeStyle='#ffd23f';x.lineWidth=4;x.strokeRect(10,10,W-20,H-20);}),roughness:.4}));apron.position.set(wx(4.63),.25,wz(-.2));apron.castShadow=true;sc.add(apron);
    GE.POST.forEach(p=>{const c=new T.Mesh(new T.CylinderGeometry(p.r,p.r,.5,14),rubber);c.position.set(wx(p.x),.25,wz(p.y));c.castShadow=true;sc.add(c);const rg=new T.Mesh(new T.CylinderGeometry(p.r+.035,p.r+.035,.12,14),red);rg.position.set(wx(p.x),.27,wz(p.y));sc.add(rg);});
    /* slingshots */
    X.sl=GE.SLING.map(s=>{const sh=new T.Shape();sh.moveTo(s.A[0],s.A[1]);sh.lineTo(s.B[0],s.B[1]);sh.lineTo(s.C[0],s.C[1]);sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false});g.rotateX(-Math.PI/2);const mat=S3D.std(0xffd23f,{roughness:.35,emissive:0xffa000,emissiveIntensity:0}),m=new T.Mesh(g,mat);m.position.set(-5,.02,9);m.castShadow=true;sc.add(m);return {mat,t:0};});
    /* bumpers */
    const capT=c=>S3D.tex(128,128,(x,W,H)=>{x.fillStyle=c;x.fillRect(0,0,W,H);x.fillStyle='#fff';x.beginPath();for(let i=0;i<10;i++){const a=i/10*6.283-1.57,q=i%2?18:44;x[i?'lineTo':'moveTo'](64+Math.cos(a)*q,64+Math.sin(a)*q);}x.closePath();x.fill();x.strokeStyle='#fff';x.lineWidth=6;x.beginPath();x.arc(64,64,56,0,7);x.stroke();});
    X.bm=GE.BUMP.map((b,i)=>{const g=new T.Group(),col=['#e0263c','#2f7de1','#f2a40c'][i];g.add(S3D.cyl(.46,.5,.4,rubber,0,.2,0,24));const sk=new T.Mesh(new T.CylinderGeometry(.56,.56,.07,28),chrome);sk.position.y=.12;g.add(sk);const mat=new T.MeshStandardMaterial({map:capT(col),roughness:.3,emissive:new T.Color(col),emissiveIntensity:.25,emissiveMap:null}),cap=new T.Mesh(new T.CylinderGeometry(.6,.56,.16,28),[S3D.std(new T.Color(col).getHex(),{roughness:.3}),mat,mat]);cap.position.y=.5;cap.castShadow=true;g.add(cap);g.position.set(wx(b.x),0,wz(b.y));sc.add(g);return {g,cap,mat,t:0};});
    /* targets */
    const tg=new T.BoxGeometry(.12,.5,.56);X.dr=GE.DROP.map(t=>{const m=new T.Mesh(tg,S3D.std(0xff5f7e,{roughness:.4,emissive:0xff2a55,emissiveIntensity:.25}));m.position.set(wx(t.x),.25,wz(t.y));m.castShadow=true;sc.add(m);return m;});
    X.sd=GE.STAND.map(t=>{const mat=S3D.std(0xf2c311,{roughness:.4,emissive:0xffc400,emissiveIntensity:.1}),m=new T.Mesh(tg,mat);m.position.set(wx(t.x),.25,wz(t.y));m.castShadow=true;sc.add(m);return {m,mat};});
    /* spinner: a plate turning between two posts */
    {const s=GE.SPIN,mx=(s.x1+s.x2)/2,my=(s.y1+s.y2)/2,l=Math.hypot(s.x2-s.x1,s.y2-s.y1),g=new T.Group();X.spin=new T.Mesh(new T.BoxGeometry(l*.8,.34,.04),S3D.std(0xff7a2f,{roughness:.3,metalness:.4,emissive:0xff5a00,emissiveIntensity:.2}));g.add(X.spin);g.position.set(wx(mx),.34,wz(my));g.rotation.y=Math.atan2(s.y2-s.y1,s.x2-s.x1);sc.add(g);[[s.x1,s.y1],[s.x2,s.y2]].forEach(q=>sc.add(S3D.cyl(.035,.035,.6,chrome,wx(q[0]),.3,wz(q[1]),8)));}
    {const s=GE.SAUCER,r=new T.Mesh(new T.TorusGeometry(s.r,.06,10,28),chrome);r.rotation.x=Math.PI/2;r.position.set(wx(s.x),.04,wz(s.y));sc.add(r);const d=new T.Mesh(new T.CircleGeometry(s.r,24),new T.MeshBasicMaterial({color:0x05050a}));d.rotation.x=-Math.PI/2;d.position.set(wx(s.x),.006,wz(s.y));sc.add(d);}
    /* insert lights */
    const lamp=(x,y,c,r)=>{const m=new T.Mesh(new T.CircleGeometry(r||.2,20),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.18}));m.rotation.x=-Math.PI/2;m.position.set(wx(x),.008,wz(y));sc.add(m);return m;};
    X.lLane=GE.LANEX.map(x=>lamp(x,14.45,0x6fd8ff,.24));X.lDrop=GE.DROP.map(t=>lamp(1.15,t.y,0xff5f7e,.16));X.lStand=GE.STAND.map(t=>lamp(8.1,t.y,0xffd23f,.16));X.lMult=[2,3,4,5,6].map((m,i)=>lamp(3.4+i*.6,5.9,0x9dff8a,.2));X.lSave=lamp(GE.CX,1.25,0xff8a3d,.3);X.lJack=lamp(GE.SAUCER.x,13.3,0xffd23f,.26);
    /* flippers: a tapered bat, white with a red rubber */
    const bat=(r0,r1,L)=>{const sh=new T.Shape(),a=Math.asin((r0-r1)/L);sh.absarc(0,0,r0,Math.PI/2+a,Math.PI*1.5-a,false);sh.absarc(L,0,r1,-Math.PI/2-a,Math.PI/2+a,false);sh.closePath();return sh;};
    X.fl=[0,1].map(i=>{const g=new T.Group(),b=new T.Mesh(new T.ExtrudeGeometry(bat(.2,.1,GE.FL),{depth:.3,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),S3D.std(0xfaf7f0,{roughness:.35}));b.rotation.x=-Math.PI/2;b.castShadow=true;g.add(b);const rb=new T.Mesh(new T.ExtrudeGeometry(bat(.235,.135,GE.FL),{depth:.12,bevelEnabled:false}),red);rb.rotation.x=-Math.PI/2;rb.position.y=.1;g.add(rb);g.add(S3D.cyl(.09,.09,.36,chrome,0,.2,0,12));g.position.set(wx(GE.PIV[i].x),.02,wz(GE.PIV[i].y));sc.add(g);return g;});
    X.ball=new T.Mesh(new T.SphereGeometry(GE.R,32,22),S3D.std(0xf2f4f8,{metalness:1,roughness:.06,envMapIntensity:1.8}));X.ball.castShadow=true;sc.add(X.ball);
    X.plug=S3D.cyl(.2,.2,1.2,chrome,wx(GE.START.x),.25,wz(.1),14);X.plug.rotation.x=Math.PI/2;sc.add(X.plug);
    X.sparks=S3D.spray(200,{size:.22,life:.5,gravity:2,color:0xffe28a,opacity:1});sc.add(X.sparks);X.labels=[];
    const cm=new T.PerspectiveCamera(34,w/h,.3,400);X.st.scene=sc;X.st.cam=cm;}
  X.st.size(w,h);cam();draw(0);X.st.dirty=true;}
function cam(){const c=X.st.cam,el=.98,v=new THREE.Vector3(),pts=[[-5.3,0,wz(-.9)],[5.3,0,wz(-.9)],[-5.3,.9,wz(18.5)],[5.3,.9,wz(18.5)],[-5.3,0,wz(18.5)],[5.3,0,wz(18.5)]];let lo=6,hi=140;
  for(let i=0;i<24;i++){const d=(lo+hi)/2;c.position.set(0,Math.sin(el)*d,Math.cos(el)*d+1.2);c.lookAt(0,0,1.2);c.updateMatrixWorld();c.updateProjectionMatrix();let ok=true;for(const q of pts){v.set(q[0],q[1],q[2]).project(c);if(Math.abs(v.x)>.99||Math.abs(v.y)>.99)ok=false;}if(ok)hi=d;else lo=d;}
  c.position.set(0,Math.sin(el)*hi,Math.cos(el)*hi+1.2);c.lookAt(0,0,1.2);c.updateMatrixWorld();const t=v.set(0,.9,wz(18.5)).project(c).y,b=v.set(0,0,wz(-.9)).project(c).y,off=(t+b)/2;if(c.setViewOffset){const H=X.st.h||1,W=X.st.w||1;c.setViewOffset(W,H,0,Math.round(-off*H/2),W,H);}X.st.dirty=true;}
function draw(dt){const w=S.w,b=w.b,on=(m,v,hi)=>{m.material.opacity=v?(hi||.95):.16;};
  X.fl[0].rotation.y=w.fl[0].a;X.fl[1].rotation.y=Math.PI-w.fl[1].a;
  if(b&&b.st!=='gone'){X.ball.visible=true;X.ball.position.set(wx(b.x),GE.R+(b.st==='held'?-.12:0),wz(b.y));const sp=Math.hypot(b.vx,b.vy);if(sp>.05&&dt){X.ball.rotateOnWorldAxis(new THREE.Vector3(-b.vy,0,-b.vx).normalize().negate(),sp*dt/GE.R*-1);}}else X.ball.visible=false;
  const pull=charge?Math.min(1,(performance.now()-charge.t0)/900):0;X.plug.position.z=wz(.1)+pull*.7;if(charge&&b&&b.st==='lane')X.ball.position.z=wz(b.y)+pull*.7;
  X.gate.visible=!w.inLane;w.lanes.forEach((v,i)=>on(X.lLane[i],v));w.drops.forEach((v,i)=>{on(X.lDrop[i],!v);X.dr[i].position.y+=((v?.25:-.26)-X.dr[i].position.y)*Math.min(1,(dt||1)*14);});w.stand.forEach((v,i)=>{on(X.lStand[i],v);X.sd[i].mat.emissiveIntensity=v?.9:.1;});
  X.lMult.forEach((m,i)=>on(m,w.mult>=i+2));on(X.lSave,w.saveT>0&&(w.saveT>3||Math.floor(performance.now()/160)%2));on(X.lJack,w.jack&&Math.floor(performance.now()/200)%2);X.spin.rotation.x=w.spinA;
  X.bm.forEach(q=>{if(q.t>0){q.t=Math.max(0,q.t-(dt||0)*4);}q.mat.emissiveIntensity=.25+q.t*1.6;q.cap.scale.setScalar(1+q.t*.12);q.cap.position.y=.5-q.t*.08;});X.sl.forEach(q=>{if(q.t>0)q.t=Math.max(0,q.t-(dt||0)*5);q.mat.emissiveIntensity=q.t*1.4;});}
function float(x,y,txt,c){const s=S3D.label(txt,{px:54,color:c||'#ffe28a',w:2.8});s.position.set(wx(x),1.1,wz(y));X.st.scene.add(s);X.labels.push({s,t:0});}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1100);}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.034);X.sparks.step(dt);if(X.labels.length)X.labels=X.labels.filter(l=>{l.t+=dt;l.s.position.y+=dt*1.6;l.s.material.opacity=Math.max(0,1-l.t/.9);if(l.t>.9){X.st.scene.remove(l.s);return false;}return true;});
  if(ph==='play'){const w=S.w,D=S.D;acc+=dt;let n=0;while(acc>=PB.DT&&n++<18){acc-=PB.DT;PB.step(D,w);if(w.ev.length){for(const e of w.ev)event(e);w.ev.length=0;}if(w.over)break;}if(acc>PB.DT*4)acc=0;
    $('gScore').textContent=num(w.score);if(now-lastSave>4000){lastSave=now;keep();hud();}if(w.over&&S.st==='play')end();}
  draw(dt);X.st.dirty=true;}
function event(e){const w=S.w;
  if(e.k==='bumper'){X.bm[e.i].t=1;const b=GE.BUMP[e.i];X.sparks.emit(new THREE.Vector3(wx(b.x),.6,wz(b.y)),new THREE.Vector3(0,1.5,0),3,8);SND.tone({f:[330,392,262][e.i],f2:180,d:.09,g:.2,type:'square'});SND.noise({f:1800,q:1.2,d:.05,g:.16});}
  else if(e.k==='sling'){X.sl[e.side].t=1;SND.noise({f:900,f2:2200,q:1,d:.06,g:.2});SND.tone({f:200,d:.05,g:.12,type:'square'});}
  else if(e.k==='flip'){SND.noise({f:700,q:.8,d:.04,g:.16});SND.tone({f:95,f2:60,d:.06,g:.2});}
  else if(e.k==='wall'){SND.tone({f:140+Math.random()*40,f2:80,d:.05,g:Math.min(.16,.02+e.v*.012)});}
  else if(e.k==='drop'){SND.tone({f:180,f2:90,d:.1,g:.22});SND.noise({f:500,d:.05,g:.14});}
  else if(e.k==='drops'){big('Targets down! +5,000','',1300);SND.chime();say('All three down: ball saver relit.','good');}
  else if(e.k==='stand'){SND.tone({f:e.again?520:780,d:.08,g:.14,type:'triangle'});}
  else if(e.k==='jacklit'){big('Jackpot is lit!','blue',1200);SND.chime();say('Jackpot lit: find the saucer, top right.','good');}
  else if(e.k==='lane'){SND.tone({f:e.again?600:[880,988,1175][e.i],d:.1,g:.13,type:'triangle'});}
  else if(e.k==='lanes'){big('Multiplier ×'+e.mult,'',1300);SND.chime();if(!calm())confetti(20);hud();}
  else if(e.k==='spin'){for(let i=0;i<Math.min(8,e.n);i++)SND.tone({f:1200-i*40,at:i*.05,d:.03,g:.07,type:'square'});}
  else if(e.k==='saucer'){if(e.jack){big('JACKPOT! +'+num(e.pts),'',1600);SND.chime();SND.crowd(.2,1.6);if(!calm())confetti(60);}else SND.tone({f:440,f2:880,d:.3,g:.14,type:'triangle'});}
  else if(e.k==='eject'){SND.noise({f:600,f2:1600,q:1,d:.08,g:.2});}
  else if(e.k==='launch'){SND.noise({f:300,f2:1400,q:.8,d:.22,g:.22});SND.tone({f:80,f2:160,d:.2,g:.16});say('Left half of the picture is the left flipper, right half the right.');hud();}
  else if(e.k==='shot'){SND.tone({f:260,f2:140,d:.05,g:Math.min(.2,.05+e.v*.01)});}
  else if(e.k==='score'){if(e.pts>=500)float(e.x,e.y,'+'+num(e.pts));}
  else if(e.k==='drain'){SND.tone({f:300,f2:70,d:.5,g:.2,type:'sawtooth'});if(e.saved){big('Ball saved','blue',1200);say('Ball saved. Launch again.','good');}else if(e.left>0){big('Ball '+(S.D.balls-e.left+1),'blue',1200);say(e.left+' ball'+(e.left===1?'':'s')+' left. Hold to pull the plunger.');}keep();hud();}
  else if(e.k==='nudge'){SND.tone({f:90,d:.08,g:.15});}}
function end(){const w=S.w,D=S.D,res=w.score>=D.rival.score?'w':'l';S.st='done';S.sv={st:'done',res,score:w.score,p:Math.max(0,30000-Math.floor(w.score/20)),secs:Math.round(w.t),stats:w.stats};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';charge=null;hud();big('Game over','no',1500);SND.thud(.4);if(res==='w'){SND.chime();SND.crowd(.2,2);if(!calm())confetti(70);}say('Game over.',res==='w'?'good':'');const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},1700);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival,st=sv.stats||{};$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,score:sv.score});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?'You beat '+R.name+'!':R.name+' scored more',big:num(sv.score),badge:R.name+' '+num(R.score),stats:[[String(st.bump||0),'Bumper hits'],[String(st.drops||0),'Targets dropped'],[String(st.jack||0),'Jackpots']],
    note:'Today: '+D.feat.t.toLowerCase()+'.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice game'});}
function shareTxt(){const sv=S.sv,R=S.D.rival;return `Pinball 🪩 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${num(sv.score)}${sv.stats&&sv.stats.jack?' · '+'💰'.repeat(Math.min(5,sv.stats.jack)):''}${sv.res==='w'?' ✅ beat '+R.name:''}\nSame table for everyone today. https://kiwisart.com/pinball/`;}
/* ---------- controls ---------- */
function ready(){const b=S&&S.w.b;return S&&S.st==='play'&&b&&b.st==='lane'&&Math.abs(b.vy)<.3&&b.y<1.3;}
function flipOn(side,id){fl[side]++;held[id]=side;PB.flip(S.w,side,true);}
function press(side,id){if(!S||S.st!=='play'||ph!=='play')return;if(ready()&&!charge){charge={t0:performance.now(),id};}if(side>=0)flipOn(side,id);}
function release(id){if(!S)return;if(held[id]!=null){const s=held[id];delete held[id];fl[s]=Math.max(0,fl[s]-1);if(!fl[s])PB.flip(S.w,s,false);}if(charge&&charge.id===id){const p=Math.min(1,(performance.now()-charge.t0)/900);charge=null;if(S.st==='play')PB.launch(S.D,S.w,p);}}
function bind(cv){
  cv.addEventListener('pointerdown',e=>{if(!S)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}const r=cv.getBoundingClientRect();press(e.clientX-r.left<r.width/2?0:1,'p'+e.pointerId);});
  const up=e=>release('p'+e.pointerId);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up);
  [['bL',0],['bR',1],['bGo',-1]].forEach(q=>{const b=$(q[0]);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(_){}if(q[1]<0){if(S&&S.st==='play'&&ready()&&!charge)charge={t0:performance.now(),id:'b'+q[0]};}else press(q[1],'b'+q[0]);});const u=()=>release('b'+q[0]);b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('lostpointercapture',u);b.addEventListener('contextmenu',e=>e.preventDefault());});
  const KEY={z:0,arrowleft:0,a:0,shift:0,m:1,arrowright:1,l:1,'/':1};
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||e.repeat)return;const k=e.key.toLowerCase();if(k===' '||k==='arrowdown'||k==='enter'){e.preventDefault();if(S.st==='play'&&ready()&&!charge)charge={t0:performance.now(),id:'kgo'};}else if(KEY[k]!=null){e.preventDefault();if(!held['k'+k])press(KEY[k],'k'+k);}});
  document.addEventListener('keyup',e=>{if(!S)return;const k=e.key.toLowerCase();if(k===' '||k==='arrowdown'||k==='enter')release('kgo');else if(KEY[k]!=null)release('k'+k);});
  window.addEventListener('blur',()=>{Object.keys(held).forEach(release);charge=null;});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get X3(){return X;},get ph(){return ph;},get busy(){return false;},PB,open:openLevel,press,release};
