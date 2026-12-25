/* Slugger: the page. A ballpark at dusk seen from behind the plate. Drag to move the bat's sweet spot (the ring), press Pitch,
   then press Swing just before the ball arrives. Good contact sends the view up to follow the ball out. */
G={P0:'kslug1-',TABLE:'slugger_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:SL.CFG[n].t,sub:['Slow and straight · target shown','Quicker · a curve or two','Fast · late target','Faster · no target shown'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won · ':sv.res==='t'?'Tied · ':'')+sv.score+' ft':sv&&sv.st==='play'?'In progress · '+(sv.score||0)+' ft':'',
  fmtScore:p=>(20000-p)+' ft',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';tok++;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',tok=0,drag=null,P=null,fl=null,sw=null,camK=0;
const bat={x:0,y:.8},BATL=.86,MOUND=-18.4,CAM=5.5,FIELD=[[19,-22],[9,-36],[-9,-36],[-19,-22],[-45,-78],[0,-98],[45,-78]];
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},keys=(K,k)=>{/* blend between keyed poses: K is [[time,...values]] */let i=0;while(i<K.length-2&&k>K[i+1][0])i++;const A=K[i],B=K[i+1],t=ss(A[0],B[0],k);return A.map((v,j)=>j?v+(B[j]-v)*t:k);};
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1200);}
const secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000),V=(x,y,z)=>new THREE.Vector3(x,y,z);
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',got:S.got,score:SL.total(S.got),t:secs()});}
function openLevel(lv,prac){tok++;const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=SL.day(seed,lv);
  S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',got:[],t:0,t0:Date.now(),sv};if(sv&&sv.got){S.got=sv.got.slice(0,D.n);S.t=sv.t||0;}
  ph='idle';P=null;fl=null;sw=null;camK=0;bat.x=0;bat.y=.8;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();hud();card();firstHow(G.P0);
  if(S.st==='done'){ph='over';setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}
  if(!S.got.length)say('Beat '+D.rival.name+'’s '+D.rival.score+' ft. Drag the ring onto the ball and swing as it arrives.');ready();}
function hud(){const D=S.D,done=S.st==='done',n=S.got.length;$('gN').textContent=Math.min(n+(ph==='ready'||done?0:1),D.n)+'/'+D.n;$('gScore').textContent=SL.total(S.got);$('gRiv').textContent=D.rival.score;$('gRivN').textContent=D.rival.name;$('gHr').textContent=S.got.filter(g=>g.k==='hr').length;$('bRes').hidden=!done;
  const b=$('bGo');b.disabled=!(ph==='ready'||ph==='pitch'&&!sw);b.textContent=ph==='ready'?'Pitch':'Swing!';b.classList.toggle('fire',ph==='pitch'||ph==='set');}
function card(){const D=S.D,box=$('slCard');let h='';for(let i=0;i<D.n;i++){const g=S.got[i];h+='<i class="'+(g?g.k:i===S.got.length&&S.st==='play'?'now':'')+'">'+(g?(g.k==='hr'?'HR':g.k==='hit'?g.feet:g.k==='foul'?'F':g.k==='take'?'–':'K'):'')+'</i>';}box.innerHTML=h;}
/* ---------- the scene ---------- */
function fieldTex(){/* top-down: 260 m wide, from 20 m behind the plate to 240 m out */return S3D.tex(2048,2048,(x,W,H)=>{const sc=W/260,px=v=>W/2+v*sc,pz=z=>(z+240)*sc;
    for(let i=0;i<52;i++){x.fillStyle=i%2?'#3c8a39':'#479a43';x.fillRect(0,i*H/52,W,H/52+1);}for(let i=0;i<52;i+=2){x.fillStyle='rgba(255,255,255,.035)';x.fillRect(i*W/52,0,W/52,H);}S3D.noise(x,W,H,30000,['rgba(0,0,0,.05)','rgba(255,255,255,.035)'],1.5,5);
    /* warning track and the dirt of the infield */
    x.strokeStyle='#b5824e';x.lineWidth=6*sc;x.beginPath();for(let a=-48;a<=48;a+=2){const r=SL.fence(a)-3,qx=px(Math.sin(a*Math.PI/180)*r),qz=pz(-Math.cos(a*Math.PI/180)*r);a===-48?x.moveTo(qx,qz):x.lineTo(qx,qz);}x.stroke();
    x.fillStyle='#b98753';x.beginPath();x.moveTo(px(0),pz(2));x.lineTo(px(-30),pz(-28));x.arc(px(0),pz(-18.4),30*sc,Math.PI*1.1,Math.PI*1.9);x.lineTo(px(30),pz(-28));x.closePath();x.fill();
    x.fillStyle='#479a43';x.beginPath();x.moveTo(px(0),pz(-3.5));x.lineTo(px(-16.5),pz(-19.4));x.lineTo(px(0),pz(-35.3));x.lineTo(px(16.5),pz(-19.4));x.closePath();x.fill();
    x.fillStyle='#b98753';x.beginPath();x.arc(px(0),pz(-18.4),2.9*sc,0,7);x.fill();x.beginPath();x.arc(px(0),pz(0),4*sc,0,7);x.fill();
    x.strokeStyle='#fff';x.lineWidth=.14*sc;x.beginPath();x.moveTo(px(0),pz(0));x.lineTo(px(-100),pz(-100));x.moveTo(px(0),pz(0));x.lineTo(px(100),pz(-100));x.stroke();
    x.fillStyle='#fff';[[-19.4,-19.4],[0,-38.8],[19.4,-19.4]].forEach(b=>x.fillRect(px(b[0])-.2*sc,pz(b[1])-.2*sc,.4*sc,.4*sc));});}
function mkBat(){const T=THREE,pts=[[.012,0],[.015,.02],[.0125,.05],[.013,.3],[.02,.5],[.031,.66],[.033,.8],[.03,.85],[0,.862]].map(p=>new T.Vector2(p[0],p[1])),g=new T.LatheGeometry(pts,18),m=new T.Mesh(g,S3D.std(0xffffff,{map:S3D.wood([1,3],5,26),roughness:.35,envMapIntensity:.8,color:0xe9c58c}));const grp=new T.Group();grp.add(m);return grp;}
/* real people in the lower rows of a stand: one body and one head each, drawn in two batches; they hop when the crowd cheers */
function board(){if(!X||!X.led||!S)return;const x=X.led.getContext('2d'),W=X.led.width,H=X.led.height,D=S.D,n=S.got.length,last=S.got[n-1];x.fillStyle='#06090e';x.fillRect(0,0,W,H);x.strokeStyle='#ffd23f';x.lineWidth=8;x.strokeRect(5,5,W-10,H-10);x.textAlign='center';x.textBaseline='middle';
  x.fillStyle='#ffd23f';x.font='900 50px Arial,sans-serif';x.fillText('KIWI PARK',W/2,44);x.font='800 26px Arial,sans-serif';x.fillStyle='#9fb3cc';x.fillText('YOU',W*.3,92);x.fillText(D.rival.name.toUpperCase(),W*.7,92);x.fillText('PITCH '+Math.min(n+1,D.n)+' OF '+D.n,W/2,270);
  x.font='900 76px "Courier New",monospace';x.fillStyle='#ffb347';x.shadowColor='#ff7a1a';x.shadowBlur=16;x.fillText(String(SL.total(S.got)),W*.3,150);x.fillText(String(D.rival.score),W*.7,150);x.fillStyle='#fff';x.font='900 50px "Courier New",monospace';x.fillText(last?(last.k==='hr'?'HOME RUN':last.feet?last.feet+' FT':last.k==='foul'?'FOUL':'STRIKE'):'PLAY BALL',W/2,222);x.shadowBlur=0;X.ledT.needsUpdate=true;}
function scene(){const cv=$('cv');$('msg').style.minHeight='2.75em';if(!window.S3D||!window.FIG){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(.82,1.16),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.2,exposure:.92,live:()=>!isHome()&&X&&ph!=='idle'&&ph!=='over'}),key:''};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);X.st.cam.aspect=w/h;X.st.cam.updateProjectionMatrix();}});
    const T=THREE,sc=new T.Scene();S3D.atmos(sc,X.st,{az:205,el:7,at:[0,0,-40],box:60,ground:0x3f8f3c,seed:5,fogNear:400,fogFar:2600,turbidity:1.4,rayleigh:3.2,sunPower:2.6,clouds:3});S3D.lens(cv.parentNode);
    /* a dusk sky: deep blue overhead, warm at the horizon */
    const skyT=S3D.tex(8,256,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);[[0,'#0f1d3d'],[.3,'#1f3566'],[.44,'#5a5f8f'],[.5,'#e9a36a'],[.54,'#f6c98a'],[1,'#f6c98a']].forEach(q=>g.addColorStop(q[0],q[1]));x.fillStyle=g;x.fillRect(0,0,W,H);}),skyD=new T.Mesh(new T.SphereGeometry(2300,24,16),new T.MeshBasicMaterial({map:skyT,side:T.BackSide,fog:false,toneMapped:false}));sc.add(skyD);
    const gr=new T.Mesh(new T.PlaneGeometry(260,260),S3D.std(0xffffff,{map:fieldTex(),roughness:1}));gr.rotation.x=-Math.PI/2;gr.position.set(0,0,-110);gr.receiveShadow=true;sc.add(gr);
    const far=new T.Mesh(new T.PlaneGeometry(1600,1600),S3D.std(0x2c3a2e,{roughness:1}));far.rotation.x=-Math.PI/2;far.position.y=-.05;sc.add(far);
    /* the outfield wall, then stands full of people, light towers and a scoreboard */
    const wallT=S3D.tex(1024,64,(x,W,H)=>{x.fillStyle='#1f5a3c';x.fillRect(0,0,W,H);const ws=['KIWISART','TALLY','LINEUP','PLAY DAILY','KIWI PARK','GAMES'],cs=[['#10367a','#fff'],['#f2b705','#141414'],['#fffdf6','#141414'],['#b3261e','#fff']];for(let i=0;i<6;i++){if(i%2===0)continue;const c=cs[i%4];x.fillStyle=c[0];x.fillRect(i*W/6+8,8,W/6-16,H-16);x.fillStyle=c[1];x.font='900 30px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ws[i],i*W/6+W/12,H/2+2);}x.fillStyle='#ffd23f';x.fillRect(0,0,W,4);},[1,1]);
    const wallM=S3D.std(0xffffff,{map:wallT,roughness:.8});
    X.crowd=[];const deckT=S3D.tex(1024,256,(x,W,H)=>{const R=S3D.rng(31);x.fillStyle='#10141c';x.fillRect(0,0,W,H);x.fillStyle='#2a303b';x.fillRect(0,H-34,W,34);for(let i=0;i<W;i+=40){x.fillStyle='#a98f5a';x.fillRect(i+4,H-28,32,20);}
      for(let r=0;r<20;r++){const y=H-44-r*10,dim=.75-r*.018;x.fillStyle='rgba(6,8,12,.9)';x.fillRect(0,y,W,2);for(let i=2;i<W;i+=5){if(R()<.07)continue;const c=R()<.35?[60,90,150]:[[214,214,208],[176,64,54],[70,140,96],[226,180,76],[76,76,88],[196,124,160]][Math.floor(R()*6)];x.fillStyle='rgb('+c.map(v=>Math.round(v*dim)).join(',')+')';x.fillRect(i,y-5,4,5);const sk=[[232,190,160],[190,140,105],[120,82,58]][Math.floor(R()*3)];x.fillStyle='rgb('+sk.map(v=>Math.round(v*dim)).join(',')+')';x.fillRect(i+1,y-8,2,3);}}
      x.fillStyle='#d5dae0';x.fillRect(0,H-38,W,2);},[1,1]),deckM=new T.MeshBasicMaterial({map:deckT,color:0xffffff}),roofM=S3D.std(0x242933,{roughness:.8,metalness:.3}),conc=S3D.std(0x4d535c,{roughness:.9});
    for(let a=-50;a<=50;a+=10){const r=SL.fence(a)+.5,th=a*Math.PI/180,wd=r*.177,seg=new T.Mesh(new T.BoxGeometry(wd,3.4,.5),wallM);seg.position.set(Math.sin(th)*r,1.7,-Math.cos(th)*r);seg.rotation.y=-th;sc.add(seg);
      /* a lower deck of real people (they stand and jump for a home run), then an upper deck and a roof */
      const K=1.75,sw2=(r+7)*.176,st=FIG.stand(sw2/K,10,{seat:0x1f3a5f,base:3.7/K,back:1.2,sp:.62}),cw=FIG.crowd(st.seats,{seed:a+70,lite:true,dim:1.5,fan:0xf4f4f0,fanShare:.3});st.group.add(cw.group);st.group.scale.setScalar(K);st.group.position.set(Math.sin(th)*(r+2.2),0,-Math.cos(th)*(r+2.2));st.group.rotation.y=-th;sc.add(st.group);X.crowd.push(cw);st.group.updateMatrixWorld(true);(X.seatW=X.seatW||[]).push(...st.seats.filter((q,i)=>i%9===0).map(q=>st.group.localToWorld(V(q[0],q[1]+.7,q[2]))));
      const g2=new T.Group(),bw=(r+26)*.178,dk=new T.Mesh(new T.PlaneGeometry(bw,13),deckM);dk.position.set(0,19.5,-17.5);dk.rotation.x=-.42;if(a!==0)g2.add(dk);const bk=new T.Mesh(new T.PlaneGeometry(bw,14),conc);bk.position.set(0,7,-15);g2.add(bk);
      if(Math.abs(a)>=20){const rf=new T.Mesh(new T.BoxGeometry(bw,.5,13),roofM);rf.position.set(0,28.5,-18);rf.rotation.x=.08;g2.add(rf);}g2.position.set(Math.sin(th)*(r+2.2),0,-Math.cos(th)*(r+2.2));g2.rotation.y=-th;sc.add(g2);}
    [-45,45].forEach(a=>{const th=a*Math.PI/180,r=SL.fence(a)+.2;sc.add(S3D.cyl(.12,.14,15,S3D.std(0xffd23f,{roughness:.5,emissive:0x6a5200,emissiveIntensity:.4}),Math.sin(th)*r,7.5,-Math.cos(th)*r,8));});
    const pole=S3D.std(0x4a4f57,{metalness:.6,roughness:.5});X.lamps=[];[-38,-14,14,38].forEach(a=>{const th=a*Math.PI/180,r=SL.fence(a)+34;sc.add(S3D.cyl(.6,.8,44,pole,Math.sin(th)*r,22,-Math.cos(th)*r,8));const pn=new T.Mesh(new T.PlaneGeometry(13,7),new T.MeshBasicMaterial({color:0xfff6da}));pn.position.set(Math.sin(th)*r,46,-Math.cos(th)*r+.5);pn.rotation.y=-th;sc.add(pn);const gl=S3D.glow(0xfff2c8,46);gl.position.copy(pn.position);sc.add(gl);});
    X.led=document.createElement('canvas');X.led.width=768;X.led.height=300;X.ledT=new T.CanvasTexture(X.led);if(T.SRGBColorSpace)X.ledT.colorSpace=T.SRGBColorSpace;{const z=-(SL.fence(0)+20),fr=S3D.box(36,15,1.2,S3D.std(0x161a22,{roughness:.7}),0,19,z-.8);sc.add(fr);const sb=new T.Mesh(new T.PlaneGeometry(34,13.3),new T.MeshBasicMaterial({map:X.ledT,toneMapped:false}));sb.position.set(0,19,z);sc.add(sb);[-14,14].forEach(px=>sc.add(S3D.box(1.2,13,1.2,S3D.std(0x2a2f38,{roughness:.8}),px,6,z-1)));}
    /* a sharper patch of ground round the plate: dirt, chalk lines for the batter's boxes */
    const hpT=S3D.tex(512,512,(x,W,H)=>{x.fillStyle='#b98753';x.fillRect(0,0,W,H);S3D.noise(x,W,H,9000,['rgba(80,45,15,.12)','rgba(255,230,190,.08)'],1.2,3.5);const R=S3D.rng(3);for(let i=0;i<60;i++){x.strokeStyle='rgba(90,55,25,.12)';x.lineWidth=2+R()*4;x.beginPath();const px=R()*W,py=R()*H;x.moveTo(px,py);x.lineTo(px+R()*60-30,py+R()*30-15);x.stroke();}
      const sc2=W/8,px=v=>W/2+v*sc2,pz=z=>H/2+z*sc2;x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=5;[-1,1].forEach(sd=>x.strokeRect(px(sd*.9)-.6*sc2,pz(-.9),1.2*sc2,1.8*sc2));const g=x.createRadialGradient(W/2,H/2,W*.3,W/2,H/2,W*.5);g.addColorStop(0,'rgba(71,154,67,0)');g.addColorStop(1,'rgba(71,154,67,1)');x.fillStyle=g;x.fillRect(0,0,W,H);});
    const hpP=new T.Mesh(new T.CircleGeometry(4,40),S3D.std(0xffffff,{map:hpT,roughness:1}));hpP.rotation.x=-Math.PI/2;hpP.position.set(0,.006,0);hpP.receiveShadow=true;sc.add(hpP);
    /* mound, plate, strike zone frame */
    const md=new T.Mesh(new T.CylinderGeometry(1.2,2.8,.26,28),S3D.std(0xb98753,{roughness:1}));md.position.set(0,.13,MOUND);md.receiveShadow=true;sc.add(md);sc.add(S3D.box(.6,.03,.15,S3D.std(0xf4f4f0,{roughness:.6}),0,.27,MOUND));
    const hp=new T.Shape();hp.moveTo(-.216,0);hp.lineTo(.216,0);hp.lineTo(.216,.216);hp.lineTo(0,.432);hp.lineTo(-.216,.216);hp.closePath();const plate=new T.Mesh(new T.ShapeGeometry(hp),S3D.std(0xf6f6f2,{roughness:.6}));plate.rotation.x=-Math.PI/2;plate.position.set(0,.012,-.22);sc.add(plate);
    const Z=SL.ZONE;sc.add(S3D.line([V(-Z.x,Z.y0,0),V(Z.x,Z.y0,0),V(Z.x,Z.y1,0),V(-Z.x,Z.y1,0),V(-Z.x,Z.y0,0)],0xffffff,{opacity:.55}));
    /* the players: one skinned body each, posed every frame with their feet kept on the ground */
    const KIT={top:0xf4f4f0,sleeve:'short',bottom:0xf4f4f0,legs:'pants',pantsTo:.3,socks:0x1f3a5f,shoe:0x16181c,sole:0x16181c,cap:0x1f3a5f,belt:0x1f3a5f,gloveL:0x7a4a22,numCol:'#1f3a5f',word:'Kiwis'},lea=S3D.std(0x7a4a22,{roughness:.8}),mitt=(f,r)=>{const gv=new T.Mesh(new T.SphereGeometry(r,14,12),lea);gv.scale.set(1,1.3,.6);gv.position.set(0,-.07*f.h,0);gv.castShadow=true;f.b.handL.add(gv);};
    X.pit=FIG.make(Object.assign({},KIT,{h:1.88,num:21,skin:FIG.SKIN[2],hairCol:FIG.HAIR[0]}));X.pit.root.position.set(0,.26,MOUND);X.pit.root.rotation.y=Math.PI;sc.add(X.pit.root);mitt(X.pit,.085);
    X.field=FIELD.map((q,i)=>{const f=FIG.make(Object.assign({},KIT,{h:1.8+((i*7)%5)*.02,num:[4,6,2,5,24,9,17][i],skin:FIG.SKIN[(i*2+1)%FIG.SKIN.length],hairCol:FIG.HAIR[i%FIG.HAIR.length]}));mitt(f,.08);sc.add(f.root);return {fig:f,home:q,x:q[0],z:q[1],run:0};});
    X.batter=FIG.make({h:1.86,top:0x9aa3ad,sleeve:'short',bottom:0x9aa3ad,legs:'pants',socks:0xb3261e,shoe:0x16181c,sole:0x16181c,helmet:0xb3261e,earflap:1,belt:0x15171b,num:8,numCol:'#b3261e',word:'Aces',gloves:0x15171b,skin:FIG.SKIN[0],hairCol:FIG.HAIR[1]});X.batter.root.position.set(.86,0,.42);X.batter.root.rotation.y=Math.PI/2;sc.add(X.batter.root);
    X.cat=FIG.make({h:1.8,top:0x1f3a5f,sleeve:'short',bottom:0xf4f4f0,legs:'pants',socks:0x1f3a5f,shoe:0x16181c,sole:0x16181c,helmet:0x15171b,mask:true,belt:0x1f3a5f,skin:FIG.SKIN[1]});X.cat.root.position.set(0,0,2.15);sc.add(X.cat.root);mitt(X.cat,.115);
    {const c=X.cat,h=c.h,gear=S3D.std(0x16233a,{roughness:.6}),cp=new T.Mesh(new T.SphereGeometry(.105*h,16,12),gear);cp.scale.set(1,1.15,.55);cp.position.set(0,.02*h,-.045*h);c.b.chest.add(cp);['L','R'].forEach(s=>{const sg=new T.Mesh(new T.CapsuleGeometry(.03*h,.19*h,4,10),gear);sg.scale.set(1.1,1,.7);sg.position.set(0,-.12*h,-.022*h);c.b['shin'+s].add(sg);const kn=new T.Mesh(new T.SphereGeometry(.036*h,10,8),gear);kn.position.set(0,0,-.02*h);c.b['shin'+s].add(kn);});}
    X.ump=FIG.make({h:1.86,top:0x1b1d22,sleeve:'short',bottom:0x5b616b,legs:'pants',shoe:0x16181c,sole:0x16181c,cap:0x1b1d22,mask:true,belt:0x15171b,skin:FIG.SKIN[5],build:1.12});X.ump.root.position.set(-.82,0,3.0);X.ump.root.rotation.y=-.12;sc.add(X.ump.root);
    /* ball, shadow, trail of dust on contact, bat, the sweet-spot ring and the crossing target */
    X.ball=new T.Mesh(new T.SphereGeometry(.052,16,12),S3D.std(0xffffff,{roughness:.6,emissive:0xffffff,emissiveIntensity:.55,map:S3D.tex(64,32,(x,W,H)=>{x.fillStyle='#f7f4ec';x.fillRect(0,0,W,H);x.strokeStyle='#c8372d';x.lineWidth=2.5;x.beginPath();x.moveTo(0,8);x.bezierCurveTo(16,20,48,-4,64,8);x.moveTo(0,24);x.bezierCurveTo(16,12,48,36,64,24);x.stroke();})}));X.ball.castShadow=true;X.ball.visible=false;sc.add(X.ball);
    X.shadow=S3D.blob(.1,.5);X.shadow.visible=false;sc.add(X.shadow);X.bat=mkBat();sc.add(X.bat);
    const fm=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,depthTest:false});
    X.ring=new T.Mesh(new T.RingGeometry(.88,1,44),fm(0xffd23f,.95));X.ringO=new T.Mesh(new T.RingGeometry(.84,1.04,44),fm(0x141414,.5));X.tgt=new T.Mesh(new T.RingGeometry(.03,.05,24),fm(0xffffff,.95));X.tgt2=new T.Mesh(new T.CircleGeometry(.014,12),fm(0xffffff,.95));[X.ringO,X.ring,X.tgt,X.tgt2].forEach((m,i)=>{m.renderOrder=5+i;sc.add(m);});
    X.sparks=S3D.spray(180,{size:.5,life:1.1,gravity:3,color:0xffd35a,opacity:1});sc.add(X.sparks);X.dust=S3D.spray(140,{size:.5,life:.55,gravity:.2,color:0xffffff,opacity:.55});sc.add(X.dust);
    /* camera flashes in the seats when one leaves the park */
    {const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(18*3),3));X.flash=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:2.4,sizeAttenuation:true,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending,fog:false}));X.flash.frustumCulled=false;X.flash.visible=false;sc.add(X.flash);}
    X.st.scene=sc;X.st.cam=new T.PerspectiveCamera(30,w/h,.08,3000);X.home={p:V(-.05,2.5,CAM+.3),l:V(.12,-.5,-17)};X.lookS=X.home.l.clone();}
  X.st.size(w,h);X.st.cam.aspect=w/h;X.st.cam.updateProjectionMatrix();X.st.cam.position.copy(X.home.p);X.st.cam.lookAt(X.home.l);X.ball.visible=false;X.lookS.copy(X.home.l);fieldReset();pitcher(0);batPose(0);board();X.st.dirty=true;}
/* helpers for posing a figure in its own space: x to its right, y up, f forward */
const QW=new THREE.Quaternion();
function LW(f,x,y,fw){return f.root.localToWorld(V(x,y,-fw));}
function LD(f,x,y,fw){return V(x,y,-fw).applyQuaternion(f.root.getWorldQuaternion(QW));}
function body(f,drop,fwd,lean,turn,side){FIG.reset(f);f.b.hips.position.set(f.hip0.x+(side||0),f.hip0.y-drop,f.hip0.z-fwd);f.b.hips.rotation.set(lean,turn||0,0,'YXZ');f.root.updateMatrixWorld(true);}
function foot(f,s,x,fw,lift,pole,yaw,pitch){FIG.leg(f,s,LW(f,x,f.ankle+(lift||0),fw),pole||LD(f,0,0,1),yaw||0,pitch||0);}
/* the pitcher: set, leg lift, stride, throw, follow through. k runs 0 to 1 at release and on to 1.5.
   Columns: time | hips turn, chest twist, lean, forward, drop | front foot x, forward, lift, yaw | back foot x, forward, lift, heel, yaw | throwing hand x y forward | glove x y forward */
const PK=[
 [0,   -.35,0,0,0,0,          -.14,.06,0,-.2,     .14,0,0,0,-.5,       .05,1.22,.24,  -.05,1.2,.26],
 [.3,  -1.5,-.1,.04,-.02,.02,  .16,.12,.6,-1.3,    .02,0,0,0,-1.45,     .2,1.3,.1,     .22,1.27,.16],
 [.58, -1.45,-.2,.02,.35,.16,  -.02,.8,.26,-.9,    .02,0,0,0,-1.45,     .12,.95,-.42,  -.06,1.3,.95],
 [.8,  -.95,-.45,-.08,.62,.34, -.1,1.25,0,-.25,    .02,0,0,.25,-1.3,    .46,1.6,.3,    -.3,1.2,1.0],
 [1,   .1,.3,-.5,.9,.34,       -.1,1.25,0,-.2,     .12,.4,.12,1.0,-.3,  .25,1.62,1.4,  -.22,1.05,1.05],
 [1.25,.55,.5,-.85,1.0,.36,    -.1,1.25,0,-.2,     .42,.78,.5,.9,.2,    -.28,.72,1.58, -.3,1.0,.98],
 [1.5, .4,.3,-.55,1.04,.26,    -.1,1.25,0,-.2,     .46,1.28,0,.1,.2,    -.2,.85,1.5,   -.26,1.02,1.1]];
function pitcher(k){const f=X.pit,q=keys(PK,Math.max(0,Math.min(1.5,k)));body(f,q[5],q[4],q[3],q[1]);const pf=LD(f,-Math.sin(q[1]),0,Math.cos(q[1]));
  foot(f,'L',q[6],q[7],q[8]-(q[7]>1?.05:0),pf.clone().add(V(0,q[8]*.8,0)),q[9],q[8]>.3?-.4:0);foot(f,'R',q[10],q[11],q[12],pf,q[14],q[13]);
  f.b.chest.rotation.y=q[2];f.b.spine.rotation.x=q[3]*.3;const h=LW(f,q[15],q[16],q[17]);FIG.arm(f,'R',h,LD(f,.8,-.5,-.6));FIG.arm(f,'L',LW(f,q[18],q[19],q[20]),LD(f,-.7,-.7,-.2));FIG.look(f,V(0,1.2,0),.9);return h;}
/* the batter and the bat: s runs 0 (in the stance) to 1 (followed through); the barrel passes through the ring half way.
   He strides with the front foot, then the hips open and the back foot comes up on its toe. */
function batPose(s){const f=X.batter,e=s<.5?2*s*s:1-Math.pow(-2*s+2,2)/2,ld=ss(0,.3,s),br=s===0?Math.sin(performance.now()/420)*.012:0;
  body(f,.15+.03*e+br,.02,-.2+.06*e,.18-1.32*e,-.05*ld*(1-e)+.07*e);const pf=LD(f,0,0,1);
  foot(f,'L',-.3,0,.02*e,LD(f,Math.sin(1.0*e),0,Math.cos(1.0*e)),-1.0*e,.75*e);foot(f,'R',.3+.1*ld,.02,.07*Math.sin(Math.min(1,s/.3)*Math.PI),pf,-.35-.15*e,0);
  f.b.chest.rotation.y=.2-.75*e;f.b.spine.rotation.x=-.06;
  const H0=V(.66,1.2,.7),H1=V(.44,.9+(bat.y-.8)*.55,.2),H2=V(.5,1.46,-.1),H=s<.5?H0.clone().lerp(H1,ss(0,.5,s)):H1.clone().lerp(H2,ss(.5,1,s));if(s===0)H.y+=br*-1.5;
  const a=(-70+e*265)*Math.PI/180,tilt=1.5*(1-Math.min(1,s*2.8))+.85*Math.max(0,(s-.66)/.34);let dir=V(-Math.sin(a)*.9+.2*(1-e),tilt,-Math.cos(a)).normalize();
  if(s>.3&&s<.7){const tip=V(bat.x-.05,bat.y,0),d2=tip.clone().sub(H).normalize(),w=1-Math.abs(s-.5)/.2;dir.lerp(d2,Math.max(0,w)).normalize();}
  X.bat.position.copy(H);X.bat.quaternion.setFromUnitVectors(V(0,1,0),dir);
  FIG.arm(f,'R',H.clone().addScaledVector(dir,.05),V(0,-1,-.3));FIG.arm(f,'L',H.clone().addScaledVector(dir,.15),V(0,-1,.5));FIG.look(f,X.ball.visible?X.ball.position:V(0,1.7,MOUND),1);}
/* fielders: crouched and ready, then the nearest two run for the ball */
function fieldPose(f,dt,now){const g=f.fig,r=g.root;if(f.run>0&&f.to){const dx=f.to[0]-f.x,dz=f.to[1]-f.z,d=Math.hypot(dx,dz),st=Math.min(d,7.6*dt);if(d>.4){f.x+=dx/d*st;f.z+=dz/d*st;f.ph=(f.ph||0)+dt*11;const sw=Math.sin(f.ph),cw=Math.cos(f.ph);r.rotation.y=Math.atan2(-dx,-dz);r.position.set(f.x,Math.abs(cw)*.05,f.z);
      body(g,.07,.05,-.32,0);foot(g,'L',-.1,.45*sw,.06+.3*Math.max(0,cw),null,0,.5*Math.max(0,-sw));foot(g,'R',.1,-.45*sw,.06+.3*Math.max(0,-cw),null,0,.5*Math.max(0,sw));g.b.chest.rotation.y=-.25*sw;
      FIG.arm(g,'L',LW(g,-.24,1.12-.12*sw,.22-.3*sw),LD(g,-.3,-.6,-1));FIG.arm(g,'R',LW(g,.24,1.12+.12*sw,.22+.3*sw),LD(g,.3,-.6,-1));return;}
    /* there: stand tall with the glove up and watch it in */r.position.set(f.x,0,f.z);body(g,.04,0,.08,0);foot(g,'L',-.16,.05,0);foot(g,'R',.16,-.08,0);FIG.arm(g,'L',LW(g,-.12,2.02,.3),LD(g,-.6,-.6,.2));FIG.arm(g,'R',LW(g,.26,1.05,.2),LD(g,.6,-.8,-.2));if(X.ball.visible)FIG.look(g,X.ball.position,1);return;}
  const br=Math.sin(now/700+f.home[0])*.012,sway=Math.sin(now/1100+f.home[1])*.03;r.position.set(f.x,0,f.z);r.rotation.y=Math.atan2(f.x,f.z);body(g,.2+br,.02,-.5,0,sway);foot(g,'L',-.32,.02,0,LD(g,-.35,0,1),.2);foot(g,'R',.32,.02,0,LD(g,.35,0,1),-.2);
  FIG.arm(g,'L',LW(g,-.25+sway,.66,.34),LD(g,-.8,-.4,.1));FIG.arm(g,'R',LW(g,.25+sway,.66,.34),LD(g,.8,-.4,.1));FIG.look(g,V(0,1,0),.8);}
/* the catcher holds a target, follows the pitch with his mitt and takes it; the umpire punches out a strike */
function backstop(dt,now){const c=X.cat,um=X.ump;body(c,.6,-.06,-.42,0);foot(c,'L',-.3,.16,.03,LD(c,-.75,.2,1),.55,.5);foot(c,'R',.3,.16,.03,LD(c,.75,.2,1),-.55,.5);
  let tg=V(0,.74,1.45);if(P&&(ph==='pitch'||X.heldT>0)){const p=P.p,k=ph==='pitch'?ss(.35,.95,P.t/p.T):1;tg.lerp(V(p.x,Math.max(.4,p.y),1.45),k);}X.mitt=X.mitt||tg.clone();X.mitt.lerp(tg,Math.min(1,dt*14||1));
  FIG.arm(c,'L',X.mitt.clone().add(V(0,.06,.06)),LD(c,-.6,-.8,-.2));FIG.arm(c,'R',LW(c,.2,.42,-.12),LD(c,.6,-.4,-.7));c.b.head.rotation.x=.3;
  X.callK=Math.max(0,(X.callK||0)-dt*1.6);const ck=Math.sin(Math.min(1,X.callK*1.6)*Math.PI/2);body(um,.24-.12*ck,0,-.52+.36*ck,0);foot(um,'L',-.27,.02,0,LD(um,-.3,0,1),.15);foot(um,'R',.27,.02,0,LD(um,.3,0,1),-.15);
  FIG.arm(um,'L',LW(um,-.25,.64,.32),LD(um,-.8,-.4,.1));FIG.arm(um,'R',LW(um,.25+.22*ck,.64+1.0*ck,.32-.05*ck),LD(um,.8,-.4,.1-.5*ck));um.b.head.rotation.x=.25*(1-ck);
  if(X.heldT>0){X.heldT-=dt;X.ball.position.copy(X.mitt).add(V(0,0,-.06));if(X.heldT<=0)X.ball.visible=false;}}
function fieldReset(){if(!X.field)return;X.field.forEach(f=>{f.x=f.home[0];f.z=f.home[1];f.run=0;f.to=null;fieldPose(f,0,0);});}
function fieldChase(x,z,hr){const o=X.field.map(f=>({f,d:Math.hypot(f.x-x,f.z-z)})).sort((a,b)=>a.d-b.d);o.slice(0,2).forEach((q,i)=>{const f=q.f;let tx=x,tz=z;if(hr){const r=Math.hypot(x,z),k=(SL.fence(Math.atan2(x,-z)*180/Math.PI)-2.5)/r;tx=x*k;tz=z*k;}f.to=[tx+(i?2.5:0),tz+(i?2:0)];f.run=1;});}
/* the hit ball's whole journey, worked out once: flight with air drag, then bounces and a roll */
function flightPath(r){const P=[],dt=1/60,la=Math.max(2,r.la)*Math.PI/180,g=9.81;const fly=c=>{let s=0,y=1,vx=r.ev*Math.cos(la),vy=r.ev*Math.sin(la),n=0;const o=[];while(n++<900){const v=Math.hypot(vx,vy);vx-=c*v*vx*dt;vy-=(g+c*v*vy)*dt;s+=vx*dt;y+=vy*dt;o.push([s,Math.max(.04,y),vx,vy]);if(y<=.04)break;}return o;};
  let lo=0,hi=.05,o=fly(0);if(r.la>=7){for(let i=0;i<26;i++){const c=(lo+hi)/2;o=fly(c);if(o[o.length-1][0]>r.d)lo=c;else hi=c;}}else{o=fly(.004);const k=Math.min(1,r.d*.35/Math.max(1,o[o.length-1][0]));o.forEach(q=>q[0]*=k);}
  o.forEach(q=>P.push([q[0],q[1]]));let s=o[o.length-1][0],vx=Math.max(4,o[o.length-1][2]*(r.la>=7?.45:.8)),vy=Math.min(9,-o[o.length-1][3]*.38),y=.04,n=0;const stop=r.la>=7?Math.min(r.d+14,(r.k==='hr'?1e9:r.fence-.6)):r.d,land=P.length;
  if(r.k!=='hr')while(n++<420&&vx>.4&&s<stop){vy-=g*dt;y+=vy*dt;if(y<.04){y=.04;vy=vy<-1.2?-vy*.42:0;vx*=vy?.8:1;}vx-=(vy?1.2:(r.la>=7?5.5:Math.max(1.5,vx*vx/(2*Math.max(.5,stop-s)))))*dt;s+=vx*dt;if(s>=stop){s=stop;vx=0;}P.push([s,y]);}
  return {P,land,dt};}
function ringDraw(){const r=S.D.bar;[X.ring,X.ringO].forEach(m=>{m.position.set(bat.x,bat.y,0);m.scale.set(r,r,1);});X.st.dirty=true;}
function ready(){if(!S||S.st!=='play')return;if(S.got.length>=S.D.n){end();return;}ph='ready';P=null;fl=null;sw=null;X.ball.visible=false;X.heldT=0;X.ball.scale.setScalar(1);X.tgt.visible=X.tgt2.visible=false;X.pk=0;X.pkGoal=0;fieldReset();pitcher(0);batPose(0);ringDraw();hud();card();}
function pitch(){if(!S||ph!=='ready')return;P={p:S.D.P[S.got.length],t:0,set:1.05};ph='set';X.ball.visible=true;hud();say('Here it comes…');}
function swing(dtForce){if(!S||ph!=='pitch'||sw)return;const p=P.p,dt=dtForce==null?(P.t+SL.LEAD)-p.T:dtForce;sw={t:0,dt,res:SL.swing(S.D,p,dt,bat.x,bat.y),done:false,at:dtForce==null?P.t+SL.LEAD:p.T+dtForce};SND.noise({f:500,f2:1400,q:.5,d:.16,g:.12});hud();}
function contact(){const r=sw.res,p=P.p;sw.done=true;if(r.k==='miss'){SND.noise({f:900,q:.5,d:.1,g:.06});return;}
  SND.tone({f:r.k==='foul'?700:1150,f2:r.k==='foul'?400:600,d:.07,g:.35,type:'square'});SND.noise({f:2600,q:1,d:.05,g:.3});X.dust.emit(V(p.x,p.y,0),V(0,.5,-1),1.5,8);
  if(r.k==='foul'){fl={foul:true,t:0,T:.8,a:V(p.x,p.y,0),v:V((r.why==='late'?1:r.why==='early'?-1:.3)*14,9,r.why==='tip'?6:-8)};ph='foul';return;}
  const th=r.spray*Math.PI/180,fp=flightPath(r);fl={r,t:0,fp,sp:Math.max(1,fp.land/60/3.1),dir:V(Math.sin(th),0,-Math.cos(th)),from:V(p.x,p.y,0),hold:0};ph='fly';fieldChase(Math.sin(th)*r.d,-Math.cos(th)*r.d,r.k==='hr');if(r.q>.55)SND.crowd(.12,1.5);}
function record(g){S.got.push(g);save();hud();card();board();const my=tok;setTimeout(()=>{if(tok===my&&S)ready();},g.k==='hr'?1700:g.k==='hit'?1200:950);}
function landed(){const r=fl.r,g={k:r.k,feet:r.feet,pts:r.pts,sp:Math.round(r.spray),la:Math.round(r.la)};fl.called=true;
  X.cheer=r.k==='hr'?2.2:r.feet>=250?1:.35;if(r.k==='hr'){big('Home run! '+r.feet+' ft','',1900);SND.chime();SND.crowd(.3,2.4);if(!calm())confetti(60);const e=X.ball.position.clone();[0,1,2].forEach(i=>setTimeout(()=>{if(X)X.sparks.emit(e.clone().add(V((i-1)*14,16+i*5,0)),V(0,2,0),14,50);},i*260));say('Gone! '+r.feet+' feet, plus 100 for the home run.','good');}
  else{big(r.feet+' ft',r.feet>=250?'':'blue');SND.thud(.3);say(r.la<7?'A ground ball, '+r.feet+' feet. Get under it a little.':r.la>46?'Popped up, '+r.feet+' feet. You were too far under it.':r.d>r.fence-12?'Off the wall! '+r.feet+' feet.':r.feet+' feet.'+(Math.abs(r.dt)>S.D.W*.5?(r.dt<0?' A touch early.':' A touch late.'):''),r.feet>=250?'good':'');}
  const my=tok;S.got.push(g);save();hud();card();const wait=()=>{if(tok!==my||!S)return;if(fl||ph==='fly'){setTimeout(wait,120);return;}setTimeout(()=>{if(tok===my&&S)ready();},r.k==='hr'?700:350);};setTimeout(wait,300);}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05)*(window.__ts||1);X.sparks.step(dt);X.dust.step(dt);const c=X.st.cam;
  if(ph==='set'){P.set-=dt;X.pk=1-Math.max(0,P.set)/1.05;const hw=pitcher(X.pk);X.ball.position.copy(hw);if(P.set<=0){ph='pitch';P.t=0;P.rel=hw.clone();hud();}}else if(X.pk>=1&&X.pk<1.5&&ph!=='ready'){X.pk=Math.min(1.5,X.pk+dt/.95);pitcher(X.pk);}else if(X.pk>0&&ph==='ready'){X.pk=Math.max(0,X.pk-dt*2.4);pitcher(Math.min(.3,X.pk*.2));}
  X.field.forEach(f=>fieldPose(f,dt,now));backstop(dt,now);if(X.cheer>0||X.crowdUp){X.cheer=Math.max(0,(X.cheer||0)-dt*.4);X.crowdUp=X.cheer>0;const ck=Math.min(1,X.cheer*1.5);X.crowd.forEach(c=>c.update(ck,now));X.flash.visible=X.cheer>.5;if(X.flash.visible){const p=X.flash.geometry.attributes.position;for(let i=0;i<18;i++){const q=X.seatW[Math.floor(Math.random()*X.seatW.length)];p.setXYZ(i,q.x,q.y,q.z);}p.needsUpdate=true;}}else if(X.flash.visible){X.flash.visible=false;}
  if(ph==='pitch'){P.t+=dt;const p=P.p,u=P.t/p.T,q=SL.pos(p,Math.min(u,1.074));{const bl=Math.max(0,1-u*8);X.ball.position.set(q[0]+(P.rel.x-SL.REL[0])*bl,q[1]+(P.rel.y-SL.REL[1])*bl,q[2]+(P.rel.z-SL.REL[2])*bl);}X.ball.rotation.x-=dt*40;
    const show=u>=S.D.show&&u<1;X.tgt.visible=X.tgt2.visible=show;if(show){X.tgt.position.set(p.x,p.y,0);X.tgt2.position.set(p.x,p.y,0);const k=1+(1-u)*2.2;X.tgt.scale.set(k,k,1);}
    if(sw&&!sw.done&&P.t>=sw.at)contact();
    if(ph==='pitch'&&u>=1.074){X.heldT=.45;X.tgt.visible=X.tgt2.visible=false;SND.thud(.3);SND.tone({f:220,f2:120,d:.07,g:.2,type:'square'});if(sw||(Math.abs(p.x)<=SL.ZONE.x+.04&&p.y>=SL.ZONE.y0-.04&&p.y<=SL.ZONE.y1+.04))X.callK=1;const inZ=Math.abs(p.x)<=SL.ZONE.x+.04&&p.y>=SL.ZONE.y0-.04&&p.y<=SL.ZONE.y1+.04;
      if(sw){const r=sw.res,why={early:'Too early.',late:'Too late.',over:'Over the top of it.',under:'Under it.',inside:'It was farther inside.',outside:'It was farther outside.'}[r.why]||'Missed.';big('Swing and a miss','no',1000);say(why+(p.type!=='fast'?' That was a '+p.type+'.':''),'warn');ph='rest';record({k:'miss',pts:0});}
      else{say(inZ?'You let a strike go by.':'Ball. Good eye, but no points for taking.','warn');ph='rest';record({k:'take',pts:0});}}}
  if(sw){sw.t+=dt;batPose(Math.min(1,sw.t/.2));}else batPose(0);
  if(ph==='foul'&&fl){fl.t+=dt;fl.v.y-=9.8*dt;X.ball.position.addScaledVector(fl.v,dt);if(fl.t>=fl.T){X.ball.visible=false;big('Foul','blue',800);say(sw.res.why==='early'?'Foul: you were early and pulled it.':sw.res.why==='late'?'Foul: you were late.':'Just a piece of it. Foul.');fl=null;ph='rest';record({k:'foul',pts:0});}}
  if(ph==='fly'&&fl){fl.t+=dt*fl.sp;const r=fl.r,Pp=fl.fp.P,f=fl.t*60,i=Math.min(Pp.length-1,Math.floor(f)),j=Math.min(Pp.length-1,i+1),k=f-Math.floor(f),s=Pp[i][0]+(Pp[j][0]-Pp[i][0])*k,y=Pp[i][1]+(Pp[j][1]-Pp[i][1])*k;
    X.ball.position.set(fl.from.x*Math.max(0,1-s/3)+fl.dir.x*s,y,fl.dir.z*s);X.ball.rotation.x+=dt*26;X.ball.scale.setScalar(1+Math.min(5,s*.045));if(!fl.called&&Math.random()<.6)X.dust.emit(X.ball.position,V(0,0,0),.15,1);
    if(!fl.called){$('big').textContent=Math.round(Math.min(s,r.d)*SL.FT)+' ft';$('big').className='g3big on blue';if(f>=fl.fp.land-1)landed();}
    if(f>=Pp.length-1){fl.hold+=dt;if(fl.hold>.55){X.ball.visible=r.k!=='hr';fl=null;ph='rest';}}}
  /* the view rises behind the plate and turns smoothly to follow a hit, then eases home */
  {const goal=ph==='fly'?1:0;camK+=(goal-camK)*Math.min(1,dt*(goal?3.2:1.9));const k=camK*camK*(3-2*camK),bp=X.ball.position,far=Math.hypot(bp.x,bp.z);
    if(ph==='fly')X.lookS.lerp(bp,Math.min(1,dt*7));else X.lookS.lerp(X.home.l,Math.min(1,dt*2.4));
    if(k>.002||X.lookS.distanceToSquared(X.home.l)>.01){const hp=V(X.lookS.x*.1,4.5+Math.min(16,far*.1),CAM+3.5);c.position.lerpVectors(X.home.p,hp,k);c.lookAt(X.lookS);c.fov=32+k*3;}else{c.position.copy(X.home.p);c.lookAt(X.home.l);c.fov=32;}c.updateProjectionMatrix();}if(window.__pk!=null)pitcher(window.__pk);if(window.__bs!=null)batPose(window.__bs);if(window.__cam){const q=window.__cam;c.position.set(q[0],q[1],q[2]);c.lookAt(q[3],q[4],q[5]);c.fov=q[6]||30;c.updateProjectionMatrix();}
  X.shadow.visible=X.ball.visible;X.shadow.position.set(X.ball.position.x,.02,X.ball.position.z);const on=ph==='ready'||ph==='set'||ph==='pitch';X.ring.visible=X.ringO.visible=on;if(on)X.ring.material.opacity=.75+.2*Math.sin(now/200);
  X.st.dirty=true;}
function end(){const D=S.D,sc=SL.total(S.got),res=sc>D.rival.score?'w':sc===D.rival.score?'t':'l';S.st='done';S.sv={st:'done',res,score:sc,got:S.got,p:Math.max(0,20000-sc),secs:secs()};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';hud();card();
  if(res==='w'){SND.crowd(.25,2.4);if(!calm())confetti(70);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},900);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival,got=sv.got||[];$('big').className='g3big';hud();card();if(!quiet)track('level_done',{level:S.lv,res:sv.res,score:sv.score});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?'You out-slugged '+R.name+'!':sv.res==='t'?'Tied with '+R.name:R.name+' hit it farther',big:sv.score+' ft',badge:R.name+' '+R.score+' ft',
    stats:[[String(got.filter(g=>g.k==='hr').length),'Home runs'],[Math.max(0,...got.map(g=>g.feet||0))+' ft','Longest'],[got.filter(g=>g.k==='hit'||g.k==='hr').length+'/'+D.n,'Fair hits']],note:'Meet the ball a little below its middle to lift it. Swing just before it reaches the plate.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const sv=S.sv,R=S.D.rival;return `Slugger ⚾ ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${(sv.got||[]).map(g=>g.k==='hr'?'💥':g.k==='hit'?(g.feet>=250?'🟩':'🟨'):g.k==='foul'?'🟦':'⬛').join('')}\n${sv.score} ft · ${(sv.got||[]).filter(g=>g.k==='hr').length} HR ${sv.res==='w'?'✅ beat '+R.name:sv.res==='t'?'tied with '+R.name:'· '+R.name+' had '+R.score}\nTen pitches. Swing away. https://kiwisart.com/slugger/`;}
function go(){if(ph==='ready')pitch();else if(ph==='pitch')swing();}
function bind(cv){const cl=()=>{bat.x=Math.max(-.42,Math.min(.42,bat.x));bat.y=Math.max(.3,Math.min(1.3,bat.y));ringDraw();},mpp=()=>{const c=X.st.cam;return 2*Math.tan(30*Math.PI/360)*CAM/cv.clientHeight;};
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play')return;e.preventDefault();if(e.pointerType==='mouse'){go();return;}try{cv.setPointerCapture(e.pointerId);}catch(_){}drag={x:e.clientX,y:e.clientY,bx:bat.x,by:bat.y};});
  cv.addEventListener('pointermove',e=>{if(!S||S.st!=='play'||camK>.3)return;const k=mpp();if(e.pointerType==='mouse'){const r=cv.getBoundingClientRect(),p=S3D.pick(e,cv,X.st.cam,V(0,0,0),V(0,0,1));if(p){bat.x=p.x;bat.y=p.y;cl();}}else if(drag){bat.x=drag.bx+(e.clientX-drag.x)*k*1.25;bat.y=drag.by-(e.clientY-drag.y)*k*1.25;cl();}});
  const up=()=>{drag=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);$('bGo').addEventListener('pointerdown',e=>{e.preventDefault();go();});$('bGo').addEventListener('click',e=>{if(e.detail===0)go();});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key.toLowerCase(),st=.025;if(k===' '||k==='enter'){e.preventDefault();if(!e.repeat)go();}else if(k==='arrowleft'){e.preventDefault();bat.x-=st;cl();}else if(k==='arrowright'){e.preventDefault();bat.x+=st;cl();}else if(k==='arrowup'){e.preventDefault();bat.y+=st;cl();}else if(k==='arrowdown'){e.preventDefault();bat.y-=st;cl();}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},get P(){return P;},get camK(){return camK;},bat,SL,pitch,swing,go,auto:(dt,ex,ey)=>{if(ph!=='pitch'||sw)return false;const p=P.p;bat.x=p.x+(ex||0);bat.y=p.y-S.D.bar*.12+(ey||0);ringDraw();swing(dt||0);return true;},open:openLevel};
