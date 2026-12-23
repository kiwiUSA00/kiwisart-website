/* Merge: the page. A glass jar on a kitchen counter. Drag to aim the fruit hanging over the jar, let go to drop it.
   Two of the same fruit that touch merge into the next one up. The run ends when the jar is full. */
G={P0:'kmerge1-',TABLE:'merge_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:MG.CFG[n].t,sub:['Small and quick','A bit more room','Room for a melon','The long game'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won · ':'')+num(sv.score)+' pts · '+MG.FRUIT[Math.min(MG.TOP,sv.big||0)].n:sv&&sv.st==='play'?'In progress · '+num(sv.w&&sv.w.score||0)+' pts':'',
  fmtScore:p=>num(30000-p)+' pts',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{if(S&&S.st==='play')save();ph='idle';SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',aim=0,acc=0,hitT=0,warn=0;
const num=n=>Math.round(n).toLocaleString('en-US');
const COL=['#3d4fa8','#b3122e','#e0263c','#6f9a3d','#f08a1c','#8fc13f','#c8242b','#f39a5e','#f3c23e','#d9c489','#2f8f3f'];
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function save(){if(S.prac||S.st!=='play')return;const w=S.w;ls.set(keyOf(S.lv),{st:'play',w:{b:w.b.map(o=>({id:o.id,k:o.k,r:+o.r.toFixed(4),g:o.g||0,x:+o.x.toFixed(4),y:+o.y.toFixed(4),vx:+o.vx.toFixed(3),vy:+o.vy.toFixed(3),a:+o.a.toFixed(3),w:+o.w.toFixed(3),age:+o.age.toFixed(2)})),t:+w.t.toFixed(2),score:w.score,idx:w.idx,last:+w.last.toFixed(2),big:w.big,merges:w.merges,id:w.id}});}
function openLevel(lv,prac){const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=MG.day(seed,lv);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',w:MG.start(D),sv};
  if(sv&&sv.st==='play'&&sv.w&&sv.w.b){const w=S.w,q=sv.w;w.b=q.b.map(o=>Object.assign({},o));w.t=q.t;w.score=q.score;w.idx=q.idx;w.last=Math.min(q.last,q.t-.6);w.big=q.big||0;w.merges=q.merges||0;w.id=q.id;}
  ph=S.st==='done'?'over':'play';aim=0;acc=0;warn=0;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();hud();ladder();firstHow(G.P0);
  if(S.st==='done')setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);else say('You v '+D.rival.name+'. Drag to aim, let go to drop. Same fruit merge.');
  /* the line of text and the fruit ladder are in place now, so size the picture again to fit what is left of the screen */
  requestAnimationFrame(()=>{if(S&&X&&X.st.cam&&!isHome()){window.dispatchEvent(new Event('resize'));}});}
function hud(){const w=S.w,done=S.st==='done'&&S.sv;$('gScore').textContent=num(done?S.sv.score:w.score);$('gNeed').textContent=num(S.D.rival.score);$('gRiv').textContent=S.D.rival.name;$('gDrops').textContent=done?S.sv.drops:w.idx;$('bRes').hidden=S.st==='play';
  const nx=S.st==='play'?S.D.seq[w.idx+1]:-1,box=$('mgNext');box.hidden=nx==null||nx<0;if(nx>=0){box.querySelector('i').style.background=COL[nx];box.querySelector('b').textContent=MG.FRUIT[nx].n;}}
function ladder(){const big=S.st==='done'&&S.sv?S.sv.big:S.w.big,box=$('mgLad');box.innerHTML=MG.FRUIT.map((f,i)=>{const d=Math.round(9+f.r*13);return '<i class="'+(i<=Math.max(4,big)?'on':'')+'" style="width:'+d+'px;height:'+d+'px;background:'+COL[i]+'" title="'+f.n+'"></i>';}).join('');}
/* ---------- fruit: painted skins on spheres, with stems and leaves ---------- */
function skin(k){const R=S3D.rng(k*7+3);return S3D.tex(512,256,(x,W,H)=>{const dots=(n,cols,s0,s1)=>{for(let i=0;i<n;i++){x.fillStyle=cols[Math.floor(R()*cols.length)];const s=s0+R()*(s1-s0);x.beginPath();x.ellipse(R()*W,R()*H,s,s*(1+R()*.6),R()*3,0,7);x.fill();}},grad=(a,b,c)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,c||a);x.fillStyle=g;x.fillRect(0,0,W,H);};
    if(k===0){grad('#2b376f','#4358b8','#33448f');dots(900,['rgba(190,200,255,.10)','rgba(255,255,255,.06)'],2,7);x.fillStyle='#1d2550';x.fillRect(0,0,W,16);for(let i=0;i<10;i++){x.beginPath();x.moveTo(i*W/10,14);x.lineTo(i*W/10+W/20,34);x.lineTo(i*W/10+W/10,14);x.fill();}}
    else if(k===1){grad('#8c0d22','#c2152f','#7d0b1e');dots(120,['rgba(255,255,255,.05)','rgba(60,0,10,.10)'],6,22);x.fillStyle='#5a0714';x.fillRect(0,0,W,10);}
    else if(k===2){grad('#f0e8a8','#e3263c','#c4142c');x.fillStyle='#e3263c';x.fillRect(0,36,W,H);const g=x.createLinearGradient(0,24,0,70);g.addColorStop(0,'#eef0b8');g.addColorStop(1,'rgba(227,38,60,0)');x.fillStyle=g;x.fillRect(0,24,W,46);for(let j=0;j<9;j++)for(let i=0;i<16;i++){const px=(i+(j%2)*.5)*W/16,py=52+j*22;x.fillStyle='rgba(120,10,20,.45)';x.beginPath();x.ellipse(px,py+1,5,7,0,0,7);x.fill();x.fillStyle='#f6d955';x.beginPath();x.ellipse(px,py,3,5,0,0,7);x.fill();}}
    else if(k===3){grad('#5d8a2f','#7aa544','#557f2a');dots(1400,['rgba(40,70,15,.16)','rgba(200,225,140,.12)'],1,3.5);dots(60,['rgba(90,70,30,.18)'],3,9);}
    else if(k===4){grad('#e97a12','#f6951f','#e06f0e');dots(2600,['rgba(190,90,0,.20)','rgba(255,215,140,.16)'],.8,2.2);x.fillStyle='#d2680a';x.fillRect(0,0,W,8);}
    else if(k===5){/* a kiwifruit cut in half, its faces toward you: v runs from the middle of the cut face out to the fuzzy skin at the rim */
      const band=(v0,v1,c)=>{x.fillStyle=c;x.fillRect(0,v0*H,W,(v1-v0)*H+1);x.fillRect(0,(1-v1)*H,W,(v1-v0)*H+1);};band(0,.5,'#7a5c38');band(0,.41,'#8fc13f');band(0,.3,'#a4d04a');band(0,.1,'#f2f0cf');
      for(let i=0;i<90;i++){const u=i/90*W;x.strokeStyle='rgba(240,250,200,.35)';x.lineWidth=2;[[.1,.4],[.6,.9]].forEach(q=>{x.beginPath();x.moveTo(u,q[0]*H);x.lineTo(u+R()*4-2,q[1]*H);x.stroke();});}
      for(let i=0;i<44;i++){const u=(i+.5)/44*W;[.135+R()*.05,.865-R()*.05].forEach(v=>{x.fillStyle='#1c1a14';x.beginPath();x.ellipse(u,v*H,4.5,6.5,0,0,7);x.fill();});}
      for(let i=0;i<1600;i++){x.strokeStyle=R()<.5?'rgba(60,40,15,.3)':'rgba(225,200,150,.25)';x.lineWidth=.8;const px=R()*W,py=(.42+R()*.16)*H;x.beginPath();x.moveTo(px,py);x.lineTo(px+R()*4-2,py+3);x.stroke();}}
    else if(k===6){grad('#b8d46a','#c8242b','#a3151f');x.fillStyle='#c8242b';x.fillRect(0,46,W,H);const g=x.createLinearGradient(0,10,0,90);g.addColorStop(0,'#cfe07a');g.addColorStop(1,'rgba(200,36,43,0)');x.fillStyle=g;x.fillRect(0,10,W,80);for(let i=0;i<260;i++){x.strokeStyle='rgba(255,210,120,'+(.05+R()*.12)+')';x.lineWidth=1+R()*2;const px=R()*W;x.beginPath();x.moveTo(px,30+R()*40);x.lineTo(px+R()*6-3,120+R()*120);x.stroke();}dots(300,['rgba(255,235,190,.30)'],.8,1.8);}
    else if(k===7){grad('#f7c06a','#f59a58','#f4b062');for(let i=0;i<7;i++){const g=x.createRadialGradient(R()*W,60+R()*140,4,R()*W,60+R()*140,90+R()*60);g.addColorStop(0,'rgba(222,62,62,.55)');g.addColorStop(1,'rgba(222,62,62,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}dots(2600,['rgba(255,255,255,.07)'],.6,1.6);x.strokeStyle='rgba(150,50,30,.45)';x.lineWidth=5;x.beginPath();x.moveTo(W*.5,0);x.bezierCurveTo(W*.515,H*.3,W*.485,H*.7,W*.5,H);x.stroke();}
    else if(k===8){grad('#f1b632','#f8cf55','#eda92c');for(let i=0;i<3;i++){const g=x.createRadialGradient(R()*W,H*.5,10,R()*W,H*.5,170);g.addColorStop(0,'rgba(245,120,90,.35)');g.addColorStop(1,'rgba(245,120,90,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}dots(3200,['rgba(190,120,0,.18)','rgba(255,240,180,.18)'],.8,2.4);x.fillStyle='#c98f14';x.fillRect(0,0,W,7);}
    else if(k===9){grad('#cdb679','#dcc98e','#c9b071');x.strokeStyle='rgba(255,250,225,.75)';for(let i=0;i<900;i++){x.lineWidth=1+R()*1.6;const px=R()*W,py=R()*H,a=R()*6.28,l=8+R()*20;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a)*l*.5+R()*6-3,py+Math.sin(a)*l*.5+R()*6-3,px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke();}for(let i=0;i<10;i++){x.fillStyle='rgba(110,130,60,.22)';x.fillRect(i*W/10-3,0,6,H);}}
    else{grad('#2c8a3c','#3aa04a','#2c8a3c');for(let i=0;i<12;i++){const cx=(i+.5)*W/12;x.fillStyle='#12501f';x.beginPath();x.moveTo(cx-9,0);for(let y=0;y<=H;y+=8)x.lineTo(cx-9-R()*9+Math.sin(y*.11+i)*5,y);for(let y=H;y>=0;y-=8)x.lineTo(cx+9+R()*9+Math.sin(y*.13+i*2)*5,y);x.closePath();x.fill();}dots(500,['rgba(255,255,255,.04)','rgba(0,0,0,.06)'],2,8);}
  });}
const GLOSS=[[.45,.5],[.12,1.3],[.4,.6],[.6,.35],[.5,.45],[.45,.4],[.25,.9],[.8,.2],[.5,.45],[.85,.2],[.35,.7]];
function fruitKit(){const T=THREE;return {sph:new T.SphereGeometry(1,40,28),mats:{},stem:S3D.std(0x5b3d1e,{roughness:.8}),green:S3D.std(0x3f8f2e,{roughness:.6,side:T.DoubleSide}),dark:S3D.std(0x2f6a22,{roughness:.6,side:T.DoubleSide}),
  leaf:(()=>{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(.22,.16,.5,0);s.quadraticCurveTo(.22,-.16,0,0);return new T.ShapeGeometry(s,8);})(),cyl:new T.CylinderGeometry(.03,.04,1,8),cone:new T.ConeGeometry(.11,.3,5)};}
/* outer group sits at the fruit's place (and flattens the biggest fruit to fit the jar); inner group turns with the physics */
function makeFruit(k){const T=THREE,K=X.kit,r=MG.FRUIT[k].r,out=new T.Group(),inn=new T.Group(),m=new T.Mesh(K.sph,K.mats[k]||(K.mats[k]=S3D.std(0xffffff,{map:skin(k),roughness:GLOSS[k][0],envMapIntensity:GLOSS[k][1]})));m.castShadow=true;m.rotation.x=0;inn.add(m);
  const stem=(len,ang,th)=>{const s=new T.Mesh(K.cyl,K.stem);s.scale.set(th||1,len,th||1);s.position.set(Math.sin(ang||0)*len/2,1+len/2*Math.cos(ang||0)-.04,0);s.rotation.z=-(ang||0);inn.add(s);return s;};
  const leaf=(sc,ang,x0,mat)=>{const l=new T.Mesh(K.leaf,mat||K.green);l.scale.setScalar(sc);l.position.set(x0||0,1.02,0);l.rotation.set(-.5,0,ang);inn.add(l);};
  if(k===1){stem(1.5,.25,.9);}else if(k===2){for(let i=0;i<6;i++){const l=new T.Mesh(K.leaf,i%2?K.green:K.dark);l.scale.setScalar(.95);l.position.set(0,.97,0);l.rotation.set(0,i/6*6.283,-.5);inn.add(l);}stem(.3,0,1.3);}
  else if(k===3){const c=new T.Mesh(K.cone,K.stem);c.scale.set(.7,.5,.7);c.position.y=1.02;inn.add(c);}else if(k===4){for(let i=0;i<5;i++){const l=new T.Mesh(K.leaf,K.dark);l.scale.setScalar(.38);l.position.set(0,1.0,0);l.rotation.set(0,i/5*6.283,-.25);inn.add(l);}}
  else if(k===6){stem(.34,.15,1.1);leaf(.8,.5,.04);}else if(k===7){stem(.16,0,1.2);leaf(.75,.35,.02);}else if(k===10){stem(.2,.5,1.6);}else if(k===0||k===8||k===9){const c=new T.Mesh(K.cone,K.stem);c.scale.set(.5,.22,.5);c.position.y=1.0;inn.add(c);}
  /* shapes stay inside the fruit's round outline, so what you see touching is what merges */
  if(k===3)m.scale.set(.84,1,.84);else if(k===2)m.scale.set(.9,1,.9);else if(k===5){m.rotation.x=Math.PI/2;m.scale.set(1,.55,1);}else if(k===7||k===6)m.scale.set(1,.95,1);
  out.add(inn);out.userData={inn,k,sq:0};return out;}
function setR(o,r){const z=Math.min(1,1.02/r);o.scale.set(r,r,r*z);}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(1.18,1.42),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.08,live:()=>!isHome()&&X&&(ph==='play'||X.sparks.busy||X.labels.length>0)}),key:'',f:{},labels:[]};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);cam();}});X.kit=null;}
  if(X.key!==S.lv+'|'+S.seed){X.key=S.lv+'|'+S.seed;const T=THREE,sc=new T.Scene(),D=S.D,HW=D.HW,TOPY=D.LINE+1.9,DZ=1.12;X.f={};X.labels=[];
    S3D.indoor(sc,X.st,{at:[0,D.LINE/2,0],pos:[-4,9,8],box:Math.max(HW,D.LINE/2)+3,intensity:.6,key:1.7,amb:.28,hemi:.4,bg:0x18222b,fogNear:120,fogFar:400});S3D.lens(cv.parentNode);if(!X.kit)X.kit=fruitKit();
    /* kitchen: a tiled wall and an oak counter */
    const wall=new T.Mesh(new T.PlaneGeometry(60,40),S3D.std(0xffffff,{map:S3D.tex(512,512,(x,W,H)=>{x.fillStyle='#16242c';x.fillRect(0,0,W,H);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const ox=(j%2)*64;x.fillStyle=['#2c5563','#2a505e','#30596a'][(i+j*3+9)%3];x.fillRect(i*128+ox+3,j*64+3,122,58);const g=x.createLinearGradient(0,j*64,0,j*64+60);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(.4,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(i*128+ox+3,j*64+3,122,58);}},[7,5]),roughness:.3,envMapIntensity:.6}));wall.position.set(0,12,-7);sc.add(wall);
    const top=new T.Mesh(new T.BoxGeometry(60,.6,22),S3D.std(0xffffff,{map:S3D.wood([6,3],21,30),roughness:.45,envMapIntensity:.7}));top.position.set(0,-.62,0);top.receiveShadow=true;sc.add(top);
    /* the jar: glass panes, a thick base and a bright rim */
    const glass=new T.MeshStandardMaterial({color:0xdff2ff,transparent:true,opacity:.07,roughness:.04,metalness:0,envMapIntensity:.9,depthWrite:false}),edge=new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.5,roughness:.05,envMapIntensity:1.6,emissive:0x9fc4d8,emissiveIntensity:.35,depthWrite:false}),th=.1;
    const pane=(wd,ht,dp,x,y,z,m)=>{const p=new T.Mesh(new T.BoxGeometry(wd,ht,dp),m||glass);p.position.set(x,y,z);p.renderOrder=20;sc.add(p);return p;};
    pane(HW*2+th*2,TOPY,th,0,TOPY/2,-DZ-th/2);pane(th,TOPY,DZ*2+th*2,-HW-th/2,TOPY/2,0);pane(th,TOPY,DZ*2+th*2,HW+th/2,TOPY/2,0);X.front=pane(HW*2+th*2,TOPY,th,0,TOPY/2,DZ+th/2,new T.MeshBasicMaterial({map:S3D.tex(256,512,(x,W,H)=>{x.clearRect(0,0,W,H);const g=x.createLinearGradient(0,0,W,H*.5);g.addColorStop(.18,'rgba(255,255,255,0)');g.addColorStop(.26,'rgba(255,255,255,.16)');g.addColorStop(.3,'rgba(255,255,255,.03)');g.addColorStop(.36,'rgba(255,255,255,.10)');g.addColorStop(.42,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}),transparent:true,depthWrite:false}));X.front.renderOrder=30;
    const base=new T.Mesh(new T.BoxGeometry(HW*2+th*2,.3,DZ*2+th*2),new T.MeshStandardMaterial({color:0xcfe6f5,transparent:true,opacity:.55,roughness:.05,envMapIntensity:1.2}));base.position.set(0,-.15,0);base.receiveShadow=true;sc.add(base);
    [[0,TOPY,DZ+th/2,HW*2+th*2,0],[0,TOPY,-DZ-th/2,HW*2+th*2,0],[-HW-th/2,TOPY,0,DZ*2+th*2,1],[HW+th/2,TOPY,0,DZ*2+th*2,1]].forEach(q=>{const r=new T.Mesh(new T.BoxGeometry(q[4]?th*1.6:q[3],.09,q[4]?q[3]:th*1.6),edge);r.position.set(q[0],q[1],q[2]);r.renderOrder=31;sc.add(r);});
    [[-HW-th/2,DZ+th/2],[HW+th/2,DZ+th/2]].forEach(q=>{const r=new T.Mesh(new T.BoxGeometry(th*1.2,TOPY,th*1.2),edge);r.position.set(q[0],TOPY/2,q[1]);r.renderOrder=31;sc.add(r);});
    /* the fill line: dashes on the back glass that turn red when fruit sits above them */
    X.lineM=new T.MeshBasicMaterial({map:S3D.tex(256,8,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle='#fff';for(let i=0;i<8;i++)x.fillRect(i*32+4,0,20,H);},[Math.round(HW*2),1]),transparent:true,opacity:.75,color:0xff6b5e,depthWrite:false});const ln=new T.Mesh(new T.PlaneGeometry(HW*2,.07),X.lineM);ln.position.set(0,D.LINE,-DZ+.02);ln.renderOrder=5;sc.add(ln);
    /* aim guide and the fruit in hand */
    X.guide=new T.Mesh(new T.PlaneGeometry(.05,1),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}));X.guide.renderOrder=6;sc.add(X.guide);X.grp=new T.Group();sc.add(X.grp);X.hand=null;X.handK=-1;
    X.sparks=S3D.spray(260,{size:.2,life:.6,gravity:9,color:0xffffff,opacity:.95});X.sparks.renderOrder=25;sc.add(X.sparks);X.ring=S3D.ring(.9,1,0xffffff,{opacity:0});X.ring.visible=false;sc.add(X.ring);X.ringT=0;
    const cm=new T.PerspectiveCamera(30,w/h,.3,300);X.st.scene=sc;X.st.cam=cm;}
  X.st.size(w,h);cam();sync(true);X.st.dirty=true;}
function cam(){const c=X.st.cam,D=S.D,v=new THREE.Vector3(),cy=(D.DROPY+.9)/2-.25,pts=[[-D.HW-.35,-.35,1.3],[D.HW+.35,-.35,1.3],[-D.HW-.35,D.DROPY+.95,1.3],[D.HW+.35,D.DROPY+.95,1.3]];let lo=6,hi=90;
  for(let i=0;i<22;i++){const d=(lo+hi)/2;c.position.set(0,cy+d*.1,d);c.lookAt(0,cy,0);c.updateMatrixWorld();c.updateProjectionMatrix();let ok=true;for(const q of pts){v.set(q[0],q[1],q[2]).project(c);if(Math.abs(v.x)>.985||Math.abs(v.y)>.985)ok=false;}if(ok)hi=d;else lo=d;}
  c.position.set(0,cy+hi*.1,hi);c.lookAt(0,cy,0);X.st.dirty=true;}
function handFruit(){const w=S.w,D=S.D,k=S.st==='play'&&!w.over?MG.next(D,w):-1,can=k>=0&&MG.canDrop(D,w);
  if(X.handK!==k){if(X.hand){X.grp.remove(X.hand);X.hand=null;}X.handK=k;if(k>=0){X.hand=makeFruit(k);setR(X.hand,MG.FRUIT[k].r);X.grp.add(X.hand);}}
  if(X.hand){const r=MG.FRUIT[k].r,x=MG.clampX(D,aim,r);X.hand.visible=can;X.hand.position.set(x,D.DROPY,0);X.guide.visible=can;X.guide.position.set(x,(D.DROPY-r)/2,0);X.guide.scale.y=Math.max(.1,D.DROPY-r);}else X.guide.visible=false;}
/* make the picture match the physics: one mesh per fruit, added and removed as fruit drop and merge */
function sync(all){const w=S.w,seen={};for(const o of w.b){let f=X.f[o.id];if(!f){f=X.f[o.id]=makeFruit(o.k);X.grp.add(f);}seen[o.id]=1;f.position.set(o.x,o.y,0);f.userData.inn.rotation.z=o.a;const sq=f.userData.sq;setR(f,o.r);if(sq>0){f.scale.y*=1-sq*.22;f.scale.x*=1+sq*.14;}}
  for(const id in X.f)if(!seen[id]){X.grp.remove(X.f[id]);delete X.f[id];}handFruit();}
function float(x,y,txt){const s=S3D.label(txt,{px:60,color:'#ffffff',w:2.1});s.position.set(x,y+.4,1.3);s.renderOrder=40;X.st.scene.add(s);X.labels.push({s,t:0});}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);X.sparks.busy=X.sparks.step(dt);
  if(X.labels.length){X.labels=X.labels.filter(l=>{l.t+=dt;l.s.position.y+=dt*1.5;l.s.material.opacity=Math.max(0,1-l.t/.9);if(l.t>.9){X.st.scene.remove(l.s);return false;}return true;});}
  if(X.ringT>0){X.ringT-=dt;const u=1-X.ringT/.35;X.ring.visible=true;X.ring.scale.setScalar(X.ringR*(.6+u*1.1));X.ring.material.opacity=Math.max(0,.8*(1-u));if(X.ringT<=0)X.ring.visible=false;}
  if(ph!=='play'){X.st.dirty=true;return;}const w=S.w,D=S.D;acc+=dt;let n=0;hitT-=dt;
  while(acc>=MG.H&&n++<7){acc-=MG.H;MG.step(D,w);if(w.ev.length){for(const e of w.ev)event(e);w.ev.length=0;}if(w.over)break;}if(acc>MG.H*3)acc=0;
  for(const id in X.f){const u=X.f[id].userData;if(u.sq>0)u.sq=Math.max(0,u.sq-dt*5);}
  /* over the line: warn, and count down to a full jar */
  const hot=w.hot>0;if(hot!==(warn>0)){warn=hot?1:0;X.lineM.color.set(hot?0xff2a1a:0xff6b5e);if(hot)say('Over the line! Merge something or the jar is full.','warn');else if(S.st==='play')say('Back under the line.','good');}X.lineM.opacity=hot?.6+.4*Math.sin(now/70):.75;
  sync();X.st.dirty=true;if(w.over&&S.st==='play')end();}
function event(e){if(e.k==='hit'){const f=X.f[e.id];if(f)f.userData.sq=Math.min(1,e.v/9);if(hitT<=0){hitT=.07;SND.tone({f:150+Math.random()*50,f2:70,d:.09,g:Math.min(.22,.03+e.v*.014)});}}
  else if(e.k==='merge'){const k=Math.min(e.t,MG.TOP),c=new THREE.Color(COL[Math.min(MG.TOP,e.t-1)]);X.sparks.material.color.copy(c).lerp(new THREE.Color(0xffffff),.35);X.sparks.emit(new THREE.Vector3(e.x,e.y,.9),new THREE.Vector3(0,2.6,0),4.2,10+k*3);
    X.ring.position.set(e.x,e.y,1.2);X.ringR=MG.FRUIT[k].r*1.15;X.ringT=.35;float(e.x,e.y,'+'+e.pts);SND.tone({f:300+k*70,f2:520+k*90,d:.12,g:.17,type:'triangle'});SND.noise({f:900,f2:2400,q:.8,d:.1,g:.12});if(e.t>=7){SND.chime();if(!calm()&&e.t>=9)confetti(40);}
    if(e.t>MG.TOP){big('Two watermelons! +66','',1500);}else if(e.t>S.shown){S.shown=e.t;if(e.t>=5)big(MG.FRUIT[e.t].n+'!',e.t>=8?'':'blue',1000);ladder();}hud();save();if(S.w.score>=S.D.rival.score&&!S.beat){S.beat=1;say('You’re past '+S.D.rival.name+'. Keep going!','good');SND.chime();}}}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1000);}
function dropNow(){if(!S||S.st!=='play'||ph!=='play')return;const w=S.w,D=S.D;if(!MG.canDrop(D,w))return;if(S.shown==null)S.shown=Math.max(4,w.big);MG.drop(D,w,aim);SND.noise({f:500,f2:260,q:.7,d:.08,g:.08});hud();save();}
function end(){const w=S.w,D=S.D,res=w.score>=D.rival.score?'w':'l';S.st='done';S.sv={st:'done',res,score:w.score,big:w.big,drops:w.idx,p:Math.max(0,30000-w.score),secs:Math.round(w.t)};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';X.guide.visible=false;if(X.hand)X.hand.visible=false;hud();ladder();
  big('Jar’s full!','no',1500);SND.thud(.4);if(res==='w'){SND.chime();SND.crowd(.2,2);if(!calm())confetti(70);}say('The jar is full.',res==='w'?'good':'');const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},1700);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival;$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,score:sv.score,big:sv.big});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?'You beat '+R.name+'!':R.name+' got more',big:num(sv.score),badge:R.name+' '+num(R.score),stats:[[MG.FRUIT[Math.min(MG.TOP,sv.big)].n,'Biggest fruit'],[String(sv.drops),'Fruit dropped'],[D.C.t,'Jar']],
    note:sv.big>=MG.TOP?'A watermelon. The top of the ladder.':'Next up the ladder: '+MG.FRUIT[Math.min(MG.TOP,sv.big+1)].n+'.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice jar'});}
function shareTxt(){const sv=S.sv,R=S.D.rival;return `Merge 🍉 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${num(sv.score)} pts · biggest: ${MG.FRUIT[Math.min(MG.TOP,sv.big)].n}${sv.res==='w'?' ✅ beat '+R.name:''}\nDrop fruit. Same fruit merge. https://kiwisart.com/merge/`;}
function bind(cv){let down=false;const at=e=>{const p=S3D.pick(e,cv,X.st.cam,new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,1));if(p)aim=p.x;};
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}down=true;at(e);});
  cv.addEventListener('pointermove',e=>{if(!S||S.st!=='play')return;if(down||e.pointerType==='mouse')at(e);});
  cv.addEventListener('pointerup',e=>{if(!down)return;down=false;at(e);dropNow();});cv.addEventListener('pointercancel',()=>{down=false;});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a'){e.preventDefault();aim=Math.max(-S.D.HW,aim-.2);}else if(k==='arrowright'||k==='d'){e.preventDefault();aim=Math.min(S.D.HW,aim+.2);}else if(k===' '||k==='arrowdown'||k==='enter'){e.preventDefault();dropNow();}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get X3(){return X;},get ph(){return ph;},get busy(){return false;},MG,drop:x=>{aim=x;dropNow();},open:openLevel};
