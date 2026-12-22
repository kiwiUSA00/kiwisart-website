/* Darts: the page. Drag to move the sight, press Throw. First-person at the oche; the camera cuts wide for the start and the winning dart. */
G={P0:'kdrt1-',TABLE:'darts_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:DT.CFG[n].t,sub:['Steady hand · the pull is shown','A bigger pull to find','Shakier, and it pulls further','No help · read your own darts'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.out?'Not finished · '+sv.rem+' left':sv.darts+' darts'):sv&&sv.st==='play'?'In progress · '+sv.rem+' left':'',fmtScore:p=>p>=200?'Not finished':p+' darts',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{save();ph='idle';SND.stopAll();},share:()=>shareTxt()};
const BY=1.73,OZ=2.37,EYE=[0,1.64,2.12];
let S=null,D3=null,ph='idle',aim=[0,.1],tt=0,fly=null,wideT=0,shown=[],clock=null,lastStill=false;
function save(){if(!S||S.prac)return;const hi=S.hist.reduce((a,v)=>Math.max(a,v.s),0);if(S.st==='done')ls.set(keyOf(S.lv),{st:'done',darts:S.darts,out:S.rem>0,rem:S.rem,secs:S.secs,hi});else if(S.darts>0)ls.set(keyOf(S.lv),{st:'play',rem:S.rem,vstart:S.vstart,vis:S.vis,darts:S.darts,hist:S.hist.slice(-12),secs:S.secs});}
function openLevel(lv,prac){const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=DT.day(seed,lv),mid=sv&&sv.st==='play';
  S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',rem:sv?sv.rem:D.C.start,vstart:mid?sv.vstart:(sv?sv.rem:D.C.start),vis:mid?sv.vis||[]:[],darts:sv?sv.darts:0,hist:mid?sv.hist||[]:[],secs:sv?sv.secs||0:0,need:DT.NEED[lv],hi:sv&&sv.hi||0,started:false};
  shown=S.vis.slice();aim=[0,.1];tt=0;fly=null;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();hud();scene();firstHow(G.P0);
  clearInterval(clock);clock=setInterval(()=>{if(S&&S.st==='play'&&S.started&&!document.hidden&&!isHome()&&!anyModal()){S.secs++;$('gTime').textContent=fmt(S.secs);}},1000);
  if(S.st==='done'){ph='over';view('wide');setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);}
  else if(mid||calm()){ph='aim';view('aim');say(mid?'Picking up where you left off: '+S.rem+' left.':startLine());}
  else{ph='wide';wideT=0;view('wide');say(startLine());}}
const startLine=()=>S.D.C.start+' to go. Finish on a double. Drag to aim, then Throw when the sight settles and glows green.';
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
const pullWord=b=>{const mm=Math.round(Math.hypot(b[0],b[1])*1000),v=Math.abs(b[1])>.004?(b[1]<0?'low':'high'):'',h=Math.abs(b[0])>.004?(b[0]<0?'left':'right'):'';return [mm,[v,h].filter(Boolean).join(' and ')||'true'];};
function hud(){const play=S.st==='play';$('gTime').textContent=fmt(S.secs);$('gRem').textContent=S.rem;$('gDarts').textContent=S.darts;$('gNeed').textContent=S.need;$('bRes').hidden=play;
  $('visit').innerHTML=[0,1,2].map(i=>'<i class="'+(shown[i]==null?(i===shown.length&&play?'now':''):shown[i]==='Miss'||shown[i]==='Bust'?'no':'ok')+'">'+(shown[i]==null?'·':esc(shown[i]))+'</i>').join('')+'<b>'+(S.vstart-S.rem>0&&shown.length?S.vstart-S.rem:'')+'</b>';
  const sg=DT.suggest(S.rem),pw=pullWord(S.D.bias);$('gTry').textContent=play&&S.D.C.show>=1?'Aim: '+sg.lab:'';$('gPull').textContent=play&&S.D.C.show===2?'Pull: '+pw[0]+' mm '+pw[1]:'';$('bThrow').disabled=!play||ph!=='aim';}
/* ---------- scene ---------- */
function sizeCanvas(){const w=Math.max(260,Math.min(document.documentElement.clientWidth-16,420)-4),cv=$('cv');let h=Math.round(w*.92);try{const top=cv.getBoundingClientRect().top+window.scrollY,below=($('msg').offsetHeight||22)+$('ctl').offsetHeight+26;h=Math.max(210,Math.min(Math.round(w*1.02),Math.min(window.innerHeight,window.visualViewport?window.visualViewport.height:1e9)-top-below));}catch(e){}return [w,h];}
function boardTex(){return S3D.tex(1024,1024,(x,W,H)=>{const c=W/2,k=c/DT.R.edge,R=DT.R,seg=Math.PI/10;x.fillStyle='#101114';x.fillRect(0,0,W,H);
    const wedge=(r0,r1,i,col)=>{const a=-Math.PI/2+i*seg;x.beginPath();x.arc(c,c,r1*k,a-seg/2,a+seg/2);x.arc(c,c,r0*k,a+seg/2,a-seg/2,true);x.closePath();x.fillStyle=col;x.fill();};
    for(let i=0;i<20;i++){const dark=i%2===0,s=dark?'#17181b':'#dccb9c',d=dark?'#c9262b':'#1d8a4c';wedge(R.outer,R.t0,i,s);wedge(R.t0,R.t1,i,d);wedge(R.t1,R.d0,i,s);wedge(R.d0,R.d1,i,d);}
    x.beginPath();x.arc(c,c,R.outer*k,0,7);x.fillStyle='#1d8a4c';x.fill();x.beginPath();x.arc(c,c,R.bull*k,0,7);x.fillStyle='#c9262b';x.fill();
    S3D.noise(x,W,H,26000,['rgba(255,255,255,.05)','rgba(0,0,0,.09)'],2,7);                                   // sisal
    x.strokeStyle='#c9ccd2';x.lineWidth=2.2;[R.bull,R.outer,R.t0,R.t1,R.d0,R.d1].forEach(r=>{x.beginPath();x.arc(c,c,r*k,0,7);x.stroke();});
    for(let i=0;i<20;i++){const a=-Math.PI/2+i*seg+seg/2;x.beginPath();x.moveTo(c+Math.cos(a)*R.outer*k,c+Math.sin(a)*R.outer*k);x.lineTo(c+Math.cos(a)*(R.d1+.004)*k,c+Math.sin(a)*(R.d1+.004)*k);x.stroke();}
    x.fillStyle='#f1f1ee';x.font='700 '+Math.round(.03*k)+'px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';DT.ORDER.forEach((n,i)=>{const a=-Math.PI/2+i*seg;x.save();x.translate(c+Math.cos(a)*.197*k,c+Math.sin(a)*.197*k);x.rotate(a+Math.PI/2);x.fillText(n,0,0);x.restore();});});}
function dartM(col){const T=THREE,g=new T.Group(),c=(r0,r1,len,mat,z0)=>{const m=S3D.cyl(r0,r1,len,mat,0,0,z0+len/2,10);m.rotation.x=Math.PI/2;g.add(m);return m;};
  c(.0011,.0004,.032,S3D.std(0xd8dce2,{roughness:.25,metalness:.9}),0);c(.0036,.0031,.05,S3D.std(0x8d9299,{roughness:.32,metalness:.95}),.032);c(.0019,.0023,.045,S3D.std(0x1b1d22,{roughness:.5}),.082);
  const fm=S3D.std(col,{roughness:.55,side:T.DoubleSide}),f1=new T.Mesh(new T.PlaneGeometry(.036,.034),fm),f2=f1.clone();f1.rotation.y=Math.PI/2;f1.position.z=.142;f2.rotation.set(Math.PI/2,0,Math.PI/2);f2.position.z=.142;g.add(f1,f2);
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;}});return g;}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const [w,h]=sizeCanvas();
  if(!D3){D3={st:S3D.stage(cv,{dof:.00008,bloom:.14,live:()=>!isHome()&&D3&&(ph==='aim'||ph==='fly'||ph==='wide'||ph==='hold')}),key:''};D3.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(D3.st.cam&&S){const [w,h]=sizeCanvas();D3.st.size(w,h);}});}
  if(D3.key!==S.lv+'|'+S.seed){D3.key=S.lv+'|'+S.seed;const T=THREE,sc=new T.Scene(),R=S3D.rng(S.seed+3);R();
    S3D.indoor(sc,D3.st,{at:[0,1.4,.6],pos:[1.6,3.2,3.4],box:4.5,intensity:.5,key:.9,amb:.22,hemi:.35,bg:0x0d0a08,fogNear:9,fogFar:26});S3D.lens(cv.parentNode);
    const wallT=S3D.tex(512,512,(x,W,H)=>{x.fillStyle=['#243b34','#3a2a2f','#2a3145'][S.seed%3];x.fillRect(0,0,W,H);S3D.noise(x,W,H,5000,['rgba(255,255,255,.03)','rgba(0,0,0,.06)'],3,5);},[5,2]);
    const wall=new T.Mesh(new T.PlaneGeometry(11,3.6),S3D.std(0xffffff,{map:wallT,roughness:.95}));wall.position.set(0,1.8,-.03);wall.receiveShadow=true;sc.add(wall);
    const wd=S3D.wood([6,1],S.seed%5+2,30);sc.add(S3D.box(11,.95,.05,S3D.std(0xffffff,{map:wd,roughness:.6}),0,.475,0));sc.add(S3D.box(11,.06,.08,S3D.std(0x3b2414,{roughness:.5}),0,.98,.02));
    const fl=new T.Mesh(new T.PlaneGeometry(11,9),S3D.std(0xffffff,{map:S3D.wood([5,5],S.seed%7+4,34),roughness:.5,envMapIntensity:.5}));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,4.4);fl.receiveShadow=true;sc.add(fl);
    sc.add(S3D.box(.92,.012,3.1,S3D.std(0x16171a,{roughness:.9}),0,.006,1.45));sc.add(S3D.box(.92,.038,.045,S3D.std(0xe9e6dc,{roughness:.6}),0,.019,OZ+.02));
    const sur=new T.Mesh(new T.CircleGeometry(.36,48),S3D.std(0x14161a,{roughness:1}));sur.position.set(0,BY,.004);sur.receiveShadow=true;sc.add(sur);sc.add((()=>{const m=new T.Mesh(new T.TorusGeometry(.362,.012,8,48),S3D.std(0x2b1a10,{roughness:.5}));m.position.set(0,BY,.01);return m;})());
    const rim=S3D.cyl(.2255,.2255,.038,S3D.std(0x0d0e10,{roughness:.8}),0,BY,.023,48);rim.rotation.x=Math.PI/2;sc.add(rim);
    const face=new T.Mesh(new T.CircleGeometry(.2255,64),S3D.std(0xffffff,{map:boardTex(),roughness:.92,envMapIntensity:.25}));face.position.set(0,BY,.0425);face.receiveShadow=true;sc.add(face);
    {const m=new T.Mesh(new T.TorusGeometry(.172,.0016,6,64),S3D.std(0xd0d4da,{metalness:.9,roughness:.3}));m.position.set(0,BY,.0432);sc.add(m);}
    const sp=new T.SpotLight(0xfff2dc,9,7,.34,.6,1.4);sp.position.set(0,2.75,1.15);sp.target.position.set(0,BY,0);sp.castShadow=true;sp.shadow.mapSize.set(1024,1024);sp.shadow.camera.near=.4;sp.shadow.camera.far=4;sp.shadow.bias=-.0006;sc.add(sp,sp.target);
    sc.add(S3D.box(.5,.06,.16,S3D.std(0x1c1d21,{roughness:.6}),0,2.8,1.15));
    /* chalk scoreboard beside the board */
    {const c=document.createElement('canvas');c.width=256;c.height=384;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(.46,.69),S3D.std(0xffffff,{map:t,roughness:.95}));m.position.set(.72,BY-.02,.012);sc.add(m);sc.add(S3D.box(.5,.73,.02,S3D.std(0x3b2414,{roughness:.5}),.72,BY-.02,0));D3.sb={c,t};}
    [[-1.9,1.9,.5,.4],[-1.25,1.55,.34,.44],[1.75,1.95,.6,.42],[-2.9,1.7,.5,.7]].forEach((q,i)=>{sc.add(S3D.box(q[2]+.05,q[3]+.05,.025,S3D.std(0x2b1a10,{roughness:.5}),q[0],q[1],0));const pm=new T.Mesh(new T.PlaneGeometry(q[2],q[3]),S3D.std([0xcbb489,0x7d8fa3,0x9aa884,0xb98d74][i],{roughness:.9}));pm.position.set(q[0],q[1],.014);sc.add(pm);});
    [-2.45,2.45].forEach(x=>{sc.add(S3D.cyl(.05,.09,.16,S3D.std(0xf3d9a4,{roughness:.4,emissive:0xffc978,emissiveIntensity:1.6}),x,2.25,.16,12));const g=S3D.glow(0xffd9a0,1.3);g.position.set(x,2.25,.3);sc.add(g);const pl=new T.PointLight(0xffc98a,3,5,1.6);pl.position.set(x,2.2,.5);sc.add(pl);});
    [[-2.3,3.6],[2.5,4.4]].forEach((q,i)=>{sc.add(S3D.cyl(.42,.42,.04,S3D.std(0x4a2f1c,{roughness:.45}),q[0],.74,q[1],24));sc.add(S3D.cyl(.04,.06,.74,S3D.std(0x1b1d22,{roughness:.5}),q[0],.37,q[1],10));sc.add(S3D.cyl(.035,.03,.14,S3D.std(0xf2b705,{roughness:.2,transparent:true,opacity:.8}),q[0]+.1,.83,q[1],12));});
    /* the thrower, seen only in the wide shots */
    const p=S3D.person({h:1.8,shirt:[0x1f3a5f,0x7a1f2b,0x1f5f3a][S.seed%3],hoops:null,collar:0xffffff,shorts:0x18191d,long:true,sleeves:'short',boots:0x18191d,seed:S.seed%9+2});p.position.set(-.16,0,OZ+.16);p.rotation.y=-.75;p.traverse(o=>{if(o.isMesh&&o!==p.children[0])o.castShadow=true;});sc.add(p);D3.p=p;
    D3.darts=[0,1,2].map(()=>{const d=dartM([0xd62828,0x1f5fbf,0xf2b705][S.seed%3]);d.visible=false;sc.add(d);return d;});D3.marks=[0,1,2].map(()=>{const m=S3D.ring(.0042,.0058,0xffffff,{opacity:.9});m.visible=false;sc.add(m);return m;});
    const cam=new T.PerspectiveCamera(16,w/h,.03,60);sc.add(cam);D3.hand=dartM([0xd62828,0x1f5fbf,0xf2b705][S.seed%3]);D3.hand.scale.setScalar(.55);cam.add(D3.hand);D3.st.scene=sc;D3.st.cam=cam;D3.cs={p:EYE.slice(),l:[0,BY,0],f:16};}
  D3.st.size(w,h);D3.darts.forEach(d=>d.visible=false);D3.marks.forEach(m=>m.visible=false);chalk();D3.st.dirty=true;}
function chalk(){if(!D3||!D3.sb)return;const c=D3.sb.c,x=c.getContext('2d');x.fillStyle='#1b2a23';x.fillRect(0,0,256,384);x.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<60;i++)x.fillRect((i*53)%256,(i*97)%384,40,2);
  x.fillStyle='#e8ebe4';x.textAlign='center';x.font='700 22px system-ui,sans-serif';x.fillText('KIWI ARMS',128,30);x.font='600 15px system-ui,sans-serif';x.fillText('scored',70,58);x.fillText('left',186,58);x.fillRect(20,66,216,2);x.fillRect(127,44,2,250);
  x.font='700 21px system-ui,sans-serif';S.hist.slice(-8).forEach((v,i)=>{x.fillText(v.bust?'bust':v.s,70,92+i*25);x.fillText(v.l,186,92+i*25);});x.font='900 58px system-ui,sans-serif';x.fillText(S.rem,128,356);D3.sb.t.needsUpdate=true;}
const fovFit=(d,half)=>{const a=D3.st.cam.aspect||1;return 2*Math.atan(half/Math.min(1,a)/d)*180/Math.PI;};
function camSet(){const c=D3.st.cam,s=D3.cs;c.position.set(s.p[0],s.p[1],s.p[2]);c.lookAt(s.l[0],s.l[1],s.l[2]);if(Math.abs(c.fov-s.f)>.01){c.fov=s.f;c.updateProjectionMatrix();}}
function pose(k){const u=D3.p.userData;u.hipL.rotation.set(-.12,0,-.1);u.hipR.rotation.set(.08,0,.1);u.kneeL.rotation.x=.12;u.kneeR.rotation.x=.05;u.spine.rotation.set(-.1,.55,0);u.head.rotation.set(0,.25,0);u.shL.rotation.set(.15,0,-.12);u.elL.rotation.x=-.5;
  if(k==='ready'){u.shR.rotation.set(-1.5,0,.1);u.elR.rotation.x=-2.05;}else if(k==='thrown'){u.shR.rotation.set(-1.75,0,.05);u.elR.rotation.x=-.08;u.spine.rotation.x=-.2;}
  else{const b=Math.sin(performance.now()/110)*.12;u.shR.rotation.set(-2.9+b,0,.3);u.elR.rotation.x=-.2;u.shL.rotation.set(-2.9-b,0,-.3);u.elL.rotation.x=-.2;u.spine.rotation.set(.06,.55,0);}S3D.plant(D3.p);}
function view(v){if(!D3||!D3.st.cam)return;const wide=v==='wide';D3.p.visible=wide;D3.hand.visible=!wide&&S.st==='play';$('sight').hidden=wide||S.st!=='play';D3.st.setDof(true);
  if(wide){pose(S.st==='done'&&S.rem===0?'cheer':'ready');D3.cs={p:[2.5,1.62,5.5],l:[.1,1.3,1.3],f:30};D3.st.setFocus(4.2);}else{D3.cs={p:EYE.slice(),l:[aim[0]*.3,BY+aim[1]*.3,0],f:fovFit(EYE[2],.265)};D3.st.setFocus(EYE[2]);}camSet();D3.st.dirty=true;}
const tipZ=h=>Math.hypot(h.x,h.y)<DT.R.edge?.036:Math.hypot(h.x,h.y)<.36?-.004:-.024;
function stick(d,h){d.visible=true;d.position.set(h.x,BY+h.y,tipZ(h));d.rotation.set(-(.1+((h.x*977+h.y*313)%1+1)%1*.12),((h.y*631)%1)*.16,0);}
function tick(dt,now){if(!S||!D3.st.cam)return;const e=1-Math.exp(-dt*7);
  if(ph==='wide'){wideT+=dt;const g=Math.min(1,wideT/1.5);D3.cs.p[0]=2.5-.5*g;D3.cs.p[2]=5.5-.7*g;camSet();if(S.st==='done')pose('cheer');else if(wideT>1.5){ph='aim';view('aim');hud();}return;}
  if(ph==='aim'||ph==='hold'){tt+=dt;const press=S.rem<=170&&DT.fin(S.rem),w=DT.wob(S.D,tt,press),sg=$('sight'),tl=[aim[0]*.3,BY+aim[1]*.3,0];if(S.st!=='done'){for(let i=0;i<3;i++)D3.cs.l[i]+=(tl[i]-D3.cs.l[i])*e;D3.cs.f+=(fovFit(EYE[2],.265)-D3.cs.f)*e;for(let i=0;i<3;i++)D3.cs.p[i]+=(EYE[i]-D3.cs.p[i])*e;D3.st.setFocus(EYE[2]);}camSet();
    if(ph==='aim'){const p=S3D.toScreen(new THREE.Vector3(aim[0]+w.x,BY+aim[1]+w.y,.045),D3.st.cam,$('cv'));sg.style.left=p.x+'px';sg.style.top=p.y+'px';sg.classList.toggle('still',w.still);if(w.still&&!lastStill)SND.tone({f:520,d:.05,g:.03});lastStill=w.still;
      D3.hand.visible=true;D3.hand.position.set(.024+w.x*.5+aim[0]*.04,-.03+w.y*.5+aim[1]*.04,-.3);D3.hand.rotation.set(.45,.55,0);}
    else D3.darts.forEach(d=>{const q=d.userData.q;if(q&&now-q.t0<420){const g=(now-q.t0)/1000;d.rotation.x=q.rx+.09*Math.sin(g*70)*Math.exp(-g*9);}});return;}
  if(ph==='fly'&&fly){const F=fly,k=F.slow&&F.u>.55?.3:1;F.u=Math.min(1,F.u+dt*k/F.T);const u=F.u,a=F.a,b=F.b,d=F.d,y=a[1]+(b[1]-a[1])*u+F.arc*Math.sin(Math.PI*u),vy=(b[1]-a[1])+F.arc*Math.PI*Math.cos(Math.PI*u),vz=b[2]-a[2];
    d.visible=true;d.position.set(a[0]+(b[0]-a[0])*u,y,a[2]+(b[2]-a[2])*u);d.rotation.set(Math.atan2(vy,-vz),0,u*5);
    if(F.slow){const tp=[.42,BY+.1,.62],tl=[F.h.x*.6,BY+F.h.y*.6,.03];for(let i=0;i<3;i++){D3.cs.p[i]+=(tp[i]-D3.cs.p[i])*Math.min(1,e*2.4);D3.cs.l[i]+=(tl[i]-D3.cs.l[i])*Math.min(1,e*2.4);}D3.cs.f+=(34-D3.cs.f)*Math.min(1,e*2.4);D3.st.setFocus(.75);}
    else{const tl=[F.h.x*.45,BY+F.h.y*.45,0];for(let i=0;i<3;i++)D3.cs.l[i]+=(tl[i]-D3.cs.l[i])*e;D3.cs.f+=(fovFit(EYE[2],.215)-D3.cs.f)*e;}camSet();if(u>=1){fly=null;land(F);}return;}}
function throwDart(){if(!S||S.st!=='play'||ph!=='aim')return;S.started=true;const press=S.rem<=170&&DT.fin(S.rem),h=DT.throwAt(S.D,aim[0],aim[1],tt,S.darts,press),r=DT.apply(S.rem,h),n=S.vis.length,v0=S.vstart;
  // the dart counts from here: the state is saved before it is shown
  S.darts++;S.vis.push(r.bust?'Bust':h.lab);if(r.bust)S.rem=S.vstart;else S.rem=r.rem;const endV=r.bust||r.win||S.vis.length>=3,out=!r.win&&S.darts>=S.D.C.max,tot=v0-S.rem;
  if(endV||out){S.hist.push({s:tot,l:S.rem,bust:r.bust});S.hi=Math.max(S.hi,tot);S.vstart=S.rem;S.vis=[];}if(r.win||out)S.st='done';save();if(S.st==='done'&&!S.prac)dayDone();
  ph='fly';$('sight').hidden=true;D3.hand.visible=false;$('bThrow').disabled=true;SND.noise({f:1500,f2:500,q:.7,d:.16,g:.07});
  fly={h,r,n,endV,out,tot,u:0,T:r.win&&!calm()?.5:.36,slow:r.win&&!calm(),a:[.1+aim[0]*.3,EYE[1]-.12+aim[1]*.3,EYE[2]-.32],b:[h.x,BY+h.y,tipZ(h)],arc:.07,d:D3.darts[n]};}
function land(F){const h=F.h,r=F.r,d=F.d,on=Math.hypot(h.x,h.y)<DT.R.edge;stick(d,h);d.userData.q={t0:performance.now(),rx:d.rotation.x};const m=D3.marks[F.n];m.position.set(h.sx,BY+h.sy,.0445);m.visible=true;
  SND.tone({f:on?150:90,f2:on?70:50,d:.09,g:.4});SND.noise({f:on?700:300,type:'lowpass',d:.06,g:.3});shown.push(r.bust?'Bust':h.lab);chalk();ph='hold';const big=$('big'),s1=S;
  const off=[h.x-h.sx,h.y-h.sy],mm=Math.round(Math.hypot(off[0],off[1])*1000),dir=pullWord(off)[1];
  if(r.win){big.textContent='Game shot!';big.className='g3big on';SND.crowd(.3,2.4);SND.chime();if(!calm())confetti(70);say('Out on '+h.lab+' with dart '+S.darts+'.','good');}
  else if(r.bust){big.textContent='Bust';big.className='g3big on no';SND.thud(.3);say(h.lab+' is too many: bust. Back to '+S.rem+'.','warn');}
  else say(h.lab+(h.v?' for '+h.v:'')+'. '+S.rem+' left.'+(mm>=6&&S.D.C.show<2?' It landed '+mm+' mm '+dir+' of the sight (white ring).':''),h.m===3||h.v>=50?'good':'');
  hud();const next=()=>{if(S!==s1||isHome())return;big.className='g3big';if(S.st==='done'){ph='over';view('wide');setTimeout(()=>{if(S===s1&&!isHome())finish(false);},r.win?1700:900);return;}
    if(F.endV){D3.darts.forEach(x=>x.visible=false);D3.marks.forEach(x=>x.visible=false);shown=[];SND.noise({f:900,q:.8,d:.08,g:.08});}tt+=.35;ph='aim';view('aim');hud();};
  if(F.endV&&!r.win&&!r.bust){setTimeout(()=>{if(S!==s1)return;big.textContent=F.tot>=180?'One hundred and eighty!':String(F.tot);big.className='g3big on'+(F.tot>=100?'':' blue');if(F.tot>=100)SND.crowd(.2,1.2);},380);setTimeout(next,1500);}
  else setTimeout(next,r.win?1500:r.bust?1500:F.out?900:650);}
function finish(quiet){const out=S.rem>0,ok=!out&&S.darts<=S.need,avg=S.darts?((S.D.C.start-S.rem)/S.darts*3).toFixed(1):'0',pw=pullWord(S.D.bias);hud();if(!quiet)track('level_done',{level:S.lv,darts:S.darts});
  endCard({eyebrow:(S.prac?'Practice · ':'')+S.D.C.t+' · #'+(DAY+1),title:out?'Out of darts':ok?'Game shot!':'Finished',big:out?S.rem+' left':String(S.darts),badge:(out?'':'darts · ')+'target '+S.need,
    stats:[[avg,'3-dart average'],[String(S.hi||S.hist.reduce((a,v)=>Math.max(a,v.s),0)),'Best visit'],[fmt(S.secs),'Time']],note:'Today the darts landed '+pw[0]+' mm '+pw[1]+' of the sight. Aim the other way by the same amount.',level:S.lv,putts:out?200+S.rem:S.darts,secs:Math.max(10,S.secs),canPost:!S.prac,again:'Practice leg'});}
function shareTxt(){const out=S.rem>0;return `Darts 🎯 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${out?'Not out: '+S.rem+' left':S.darts+' darts'+(S.darts<=S.need?' ✅':'')}\nFind the pull. Finish on a double. https://kiwisart.com/darts/`;}
function bind(cv){let d0=null;const lim=v=>Math.max(-.24,Math.min(.24,v));
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play'||ph!=='aim')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}d0={x:e.clientX,y:e.clientY,a:aim.slice()};});
  cv.addEventListener('pointermove',e=>{if(!d0||ph!=='aim')return;const r=cv.getBoundingClientRect(),c=D3.st.cam,k=2*EYE[2]*Math.tan(c.fov*Math.PI/360)/r.height;aim=[lim(d0.a[0]+(e.clientX-d0.x)*k),lim(d0.a[1]-(e.clientY-d0.y)*k)];S.started=true;});
  ['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>{d0=null;}));$('bThrow').onclick=throwDart;
  document.addEventListener('keydown',e=>{if(!S||S.st!=='play'||isHome()||anyModal()||e.metaKey||e.ctrlKey)return;if(e.key===' '||e.key==='Enter'){e.preventDefault();throwDart();}else{const k={ArrowLeft:[-.004,0],ArrowRight:[.004,0],ArrowUp:[0,.004],ArrowDown:[0,-.004]}[e.key];if(k&&ph==='aim'){e.preventDefault();aim=[lim(aim[0]+k[0]),lim(aim[1]+k[1])];}}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get D3(){return D3;},get ph(){return ph;},get tt(){return tt;},DT,set(x,y){aim=[x,y];},setT(v){tt=v;},throwDart,open:openLevel};
