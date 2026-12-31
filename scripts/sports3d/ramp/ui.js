/* Ramp: the page. An arcade ball-roll machine. Drag left and right to pick a column, watch the power meter swing,
   and press Roll to stop it. The ball runs up the lane, hops, and lands on the ring board. */
G={P0:'kramp1-',TABLE:'ramp_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:RP.CFG[n].t,sub:['Slow meter · friendly lights','A quicker meter','Fast meter · corner lights','Very fast · go for the 100s'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won · ':sv.res==='t'?'Tied · ':'')+sv.score+' pts':sv&&sv.st==='play'?'In progress · '+(sv.score||0)+' pts':'',
  fmtScore:p=>(3000-p)+' pts',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';tok++;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',tok=0,drag=null,an=null;
const aim={u:0},PHI=62*Math.PI/180,SP=Math.sin(PHI),CP=Math.cos(PHI),BO=[0,.34,-.72],LANE=1.7,LW=.9,HOPZ=-.46,HOPY=.2,sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* board coordinates to the world: u across, v up the board, h out from its face */
const BWp=(u,v,h)=>new THREE.Vector3(BO[0]+u,BO[1]+v*SP+(h||0)*CP,BO[2]-v*CP+(h||0)*SP);
const ZC={short:'#9aa3ad','10':'#7d8794','20':'#3f9bdc','30':'#4fbf63','40':'#f2c12e','50':'#f0871c','100L':'#e5484d','100R':'#e5484d',over:'#59616d'};
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1200);}
const secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000);
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',got:S.got,score:S.score,t:secs()});}
function openLevel(lv,prac){tok++;const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=RP.day(seed,lv);
  S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',got:[],score:0,t:0,t0:Date.now(),m0:performance.now(),sv};
  if(sv&&sv.got){S.got=sv.got.slice(0,D.balls);S.score=S.got.reduce((a,g)=>a+g[1],0);S.t=sv.t||0;}
  ph='idle';an=null;aim.u=0;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();hud();firstHow(G.P0);
  if(S.st==='done'){ph='over';setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}
  if(!S.got.length)say('Beat '+D.rival.name+'’s '+D.rival.score+'. Drag to pick a column, then press Roll to stop the meter.');
  ready();}
const litName=k=>k==='100L'?'left 100':k==='100R'?'right 100':k;
function hud(){const D=S.D,n=S.got.length,done=S.st==='done';$('gBall').textContent=Math.min(n+1,D.balls)+'/'+D.balls;$('gScore').textContent=S.score;$('gRiv').textContent=D.rival.score;$('gRivN').textContent=D.rival.name;$('gLit').textContent=done||n>=D.balls?'–':litName(D.lit[n]);$('bRes').hidden=!done;
  const on=ph==='aim';['bAl','bAr','bGo'].forEach(id=>$(id).disabled=!on);$('rpMeter').classList.toggle('off',!on&&ph!=='roll');}
/* ---------- the scene ---------- */
function boardTex(){return S3D.tex(512,696,(x,W,H)=>{const px=u=>W/2+u*W/RP.BW,py=v=>H*(1-v/RP.BH),sc=W/RP.BW;
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#15324d');g.addColorStop(1,'#0e2236');x.fillStyle=g;x.fillRect(0,0,W,H);S3D.noise(x,W,H,9000,['rgba(255,255,255,.035)','rgba(0,0,0,.12)'],1.4,6);
    /* a starburst behind the rings */
    x.save();x.translate(px(0),py(.75));for(let i=0;i<24;i++){x.rotate(Math.PI/12);x.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(255,200,80,.05)';x.beginPath();x.moveTo(0,0);x.lineTo(-22,-H);x.lineTo(22,-H);x.closePath();x.fill();}x.restore();
    x.fillStyle='rgba(255,255,255,.06)';x.beginPath();x.arc(px(RP.BIG.u),py(RP.BIG.v),RP.BIG.r*sc,0,7);x.fill();
    x.textAlign='center';x.textBaseline='middle';const num=(t,u,v,sz,c)=>{x.font='900 '+sz+'px Georgia,"Times New Roman",serif';x.lineWidth=5;x.strokeStyle='rgba(0,0,0,.55)';x.strokeText(t,px(u),py(v));x.fillStyle=c||'#ffe9b0';x.fillText(t,px(u),py(v));};
    num('50',.2,1.07,44);num('40',.22,.855,44);num('30',.24,.62,44);num('20',-.26,.5,50,'#bfe3ff');num('10',-.34,.1,46,'#d5dbe3');num('10',.34,.1,46,'#d5dbe3');num('100',-.33,1.13,34,'#ffb3a8');num('100',.33,1.13,34,'#ffb3a8');});}
function ballTex(){return S3D.tex(128,64,(x,W,H)=>{x.fillStyle='#b9793a';x.fillRect(0,0,W,H);const R=S3D.rng(5);for(let i=0;i<60;i++){x.strokeStyle='rgba(70,35,8,'+(.08+R()*.14)+')';x.lineWidth=.8+R()*1.6;const y=R()*H;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(W*.3,y+R()*8-4,W*.7,y+R()*8-4,W,y);x.stroke();}});}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(1.14,1.34),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.22,exposure:1,live:()=>!isHome()&&X&&ph!=='idle'&&ph!=='over'}),key:''};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);camFit();bands();}});}
  if(X.key!=='arcade'){X.key='arcade';const T=THREE,sc=new T.Scene();
    S3D.indoor(sc,X.st,{at:[0,0,0],pos:[-2.5,6,4],box:5,intensity:.6,key:1.15,amb:.34,hemi:.45,bg:0x120a1c,fogNear:30,fogFar:90});S3D.lens(cv.parentNode);
    /* arcade carpet, a dark wall with neon bars */
    const carpet=S3D.tex(256,256,(x,W,H)=>{x.fillStyle='#1b1430';x.fillRect(0,0,W,H);const R=S3D.rng(9),cs=['#ff4fa3','#34d3ff','#ffd23f','#7b61ff','#38e38a'];for(let i=0;i<70;i++){x.save();x.translate(R()*W,R()*H);x.rotate(R()*6);x.strokeStyle=cs[i%5];x.globalAlpha=.75;x.lineWidth=3;x.beginPath();if(i%3===0){x.arc(0,0,6+R()*6,0,4);}else if(i%3===1){x.moveTo(-8,0);x.lineTo(0,-8);x.lineTo(8,0);x.lineTo(0,8);}else{x.moveTo(-9,0);x.quadraticCurveTo(-3,-9,3,0);x.quadraticCurveTo(6,6,10,0);}x.stroke();x.restore();}S3D.noise(x,W,H,4000,['rgba(0,0,0,.2)','rgba(255,255,255,.03)'],1.5,4);},[22,22]);
    const fl=new T.Mesh(new T.PlaneGeometry(40,40),S3D.std(0x9a94a8,{map:carpet,roughness:.95}));fl.rotation.x=-Math.PI/2;fl.position.y=-.9;fl.receiveShadow=true;sc.add(fl);
    const wall=new T.Mesh(new T.PlaneGeometry(40,14),S3D.std(0x1a1030,{roughness:.9}));wall.position.set(0,5,-4.2);sc.add(wall);
    [[0xff4fa3,-3.4,3.2,2.2],[0x34d3ff,3.4,3.2,2.2],[0xffd23f,-5.3,1.6,1.4],[0x7b61ff,5.3,1.6,1.4]].forEach(([c,px,py,len])=>{const nb=new T.Mesh(new T.BoxGeometry(.07,len,.07),new T.MeshBasicMaterial({color:c}));nb.position.set(px,py,-4.1);sc.add(nb);const pl=new T.PointLight(c,.55,9,1.6);pl.position.set(px*.8,py,-3.2);sc.add(pl);});
    /* the machine */
    const body=S3D.std(0xa4231f,{roughness:.38,envMapIntensity:.8}),chrome=S3D.std(0xdfe3e8,{metalness:1,roughness:.2,envMapIntensity:1.3}),black=S3D.std(0x16161a,{roughness:.6}),maple=S3D.std(0xffffff,{map:S3D.wood([1,5],4,34),roughness:.24,envMapIntensity:.9,color:0xf0cf96});
    const bx=(wd,ht,dp,px,py,pz,m)=>{const b=new T.Mesh(new T.BoxGeometry(wd,ht,dp),m);b.position.set(px,py,pz);b.castShadow=b.receiveShadow=true;sc.add(b);return b;};
    bx(LW+.24,.86,LANE+.3,0,-.47,LANE/2-.05,body);bx(LW,.05,LANE+.1,0,-.022,LANE/2,maple);
    [-1,1].forEach(s=>{bx(.1,.2,LANE+.1,s*(LW/2+.05),.07,LANE/2,body);bx(.03,.03,LANE+.1,s*(LW/2+.05),.185,LANE/2,chrome);});bx(LW+.24,.22,.08,0,.06,LANE+.09,body);
    /* the hop: a curved lip at the end of the lane */
    const N=9;for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N,z0=t0*HOPZ,z1=t1*HOPZ,y0=HOPY*t0*t0,y1=HOPY*t1*t1,len=Math.hypot(z1-z0,y1-y0),seg=new T.Mesh(new T.BoxGeometry(LW,.05,len+.004),maple);seg.position.set(0,(y0+y1)/2-.025,(z0+z1)/2);seg.rotation.x=Math.atan2(y1-y0,-(z1-z0));seg.castShadow=seg.receiveShadow=true;sc.add(seg);}
    bx(LW+.02,.03,.03,0,HOPY+.004,HOPZ-.012,black);
    /* target box: the ring board, tilted to face the roller, with side walls and a marquee */
    const B=new T.Group();B.position.set(BO[0],BO[1],BO[2]);B.rotation.x=PHI-Math.PI/2;sc.add(B);X.board=B;
    const face=new T.Mesh(new T.PlaneGeometry(RP.BW,RP.BH),S3D.std(0xffffff,{map:boardTex(),roughness:.9,envMapIntensity:.15}));face.position.set(0,RP.BH/2,0);face.receiveShadow=true;B.add(face);
    const lip=S3D.std(0xf4f1ea,{roughness:.3,envMapIntensity:.9}),cup=new T.MeshBasicMaterial({map:S3D.tex(64,64,(x,W,H)=>{const g=x.createRadialGradient(32,36,2,32,32,32);g.addColorStop(0,'#000');g.addColorStop(.75,'#07090d');g.addColorStop(1,'#1b222c');x.fillStyle=g;x.fillRect(0,0,W,H);})});
    X.lips={};const ringAt=(k,u,v,r,th)=>{const m=new T.Mesh(new T.TorusGeometry(r,th,12,56),lip.clone());m.position.set(u,v,th*.8);m.castShadow=true;B.add(m);X.lips[k]=m;const gl=new T.Mesh(new T.RingGeometry(r+th,r+th+.035,56),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:0,depthWrite:false}));gl.position.set(u,v,.004);B.add(gl);m.userData.glow=gl;return m;};
    const hole=(u,v,r)=>{const m=new T.Mesh(new T.CircleGeometry(r,40),cup);m.position.set(u,v,.003);B.add(m);};
    RP.RINGS.forEach(R=>{ringAt(R.k,R.u,R.v,R.r,.017);hole(R.u,R.v,R.r-.012);});ringAt('20',RP.BIG.u,RP.BIG.v,RP.BIG.r,.02);hole(RP.BIG.hu,RP.BIG.hv,RP.BIG.hr);hole(RP.TEN.u,RP.TEN.v,RP.TEN.r);
    const gd=new T.Mesh(new T.TorusGeometry(RP.TEN.r+.012,.012,10,40),lip);gd.position.set(RP.TEN.u,RP.TEN.v,.01);B.add(gd);
    const lb=(wd,ht,dp,px,py,pz,m)=>{const b=new T.Mesh(new T.BoxGeometry(wd,ht,dp),m);b.position.set(px,py,pz);b.castShadow=b.receiveShadow=true;B.add(b);return b;};
    lb(.07,RP.BH+.1,.5,-RP.BW/2-.035,RP.BH/2,.2,body);lb(.07,RP.BH+.1,.5,RP.BW/2+.035,RP.BH/2,.2,body);lb(RP.BW+.14,.07,.5,0,RP.BH+.035,.2,body);lb(RP.BW+.14,RP.BH+.14,.06,0,RP.BH/2,-.035,black);lb(RP.BW+.14,.05,.2,0,-.025,.07,black);
    [-1,1].forEach(s=>lb(.02,RP.BH+.1,.02,s*(RP.BW/2+.035),RP.BH/2,.455,chrome));
    /* a net over the top half, so a wild ball stays in */
    const net=S3D.tex(64,64,(x,W,H)=>{x.clearRect(0,0,W,H);x.strokeStyle='rgba(235,235,235,.55)';x.lineWidth=2;x.beginPath();x.moveTo(0,0);x.lineTo(W,H);x.moveTo(W,0);x.lineTo(0,H);x.stroke();},[12,5]);
    const nm=new T.Mesh(new T.PlaneGeometry(RP.BW,.5),new T.MeshBasicMaterial({map:net,transparent:true,side:T.DoubleSide,depthWrite:false}));nm.position.set(0,RP.BH+.02,.21);nm.rotation.x=Math.PI/2;B.add(nm);
    /* cabinet under and behind the board, down to the floor */
    bx(RP.BW+.14,1.7,.9,0,-.05,-1.52,body);bx(RP.BW+.14,.6,.4,0,-.1,-.6,body);
    /* marquee with the running score */
    const top=BWp(0,RP.BH,0);X.led=document.createElement('canvas');X.led.width=384;X.led.height=128;X.ledT=new T.CanvasTexture(X.led);if(T.SRGBColorSpace)X.ledT.colorSpace=T.SRGBColorSpace;
    bx(RP.BW+.3,.5,.3,0,top.y+.42,top.z-.12,black);const scr=new T.Mesh(new T.PlaneGeometry(RP.BW+.1,.36),new T.MeshBasicMaterial({map:X.ledT}));scr.position.set(0,top.y+.42,top.z+.035);sc.add(scr);
    for(let i=0;i<9;i++){const bl=new T.Mesh(new T.SphereGeometry(.028,10,8),new T.MeshBasicMaterial({color:i%2?0xffd23f:0xff4fa3}));bl.position.set(-.56+i*.14,top.y+.7,top.z+.03);sc.add(bl);(X.bulbs=X.bulbs||[]).push(bl);}
    /* balls: the one in play and the queue waiting in the side channel */
    const bm=S3D.std(0xffffff,{map:ballTex(),roughness:.3,envMapIntensity:.9});X.ball=new T.Mesh(new T.SphereGeometry(RP.BR,28,20),bm);X.ball.castShadow=true;sc.add(X.ball);
    bx(.12,.04,1.1,LW/2+.2,.0,LANE-.5,black);X.queue=[];for(let i=0;i<RP.BALLS;i++){const q=new T.Mesh(X.ball.geometry,bm);q.castShadow=true;q.position.set(LW/2+.2,.06,LANE-.05-i*.11);sc.add(q);X.queue.push(q);}
    /* aiming aids */
    X.dash=S3D.tex(8,64,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle='#fff';x.fillRect(0,0,W,H*.55);});X.dash.wrapT=T.RepeatWrapping;X.line=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:X.dash,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide}));X.line.rotation.order='YXZ';sc.add(X.line);
    X.col=new T.Mesh(new T.PlaneGeometry(.016,RP.BH),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false}));X.col.position.set(0,RP.BH/2,.006);B.add(X.col);
    X.dot=new T.Mesh(new T.RingGeometry(RP.BR*.7,RP.BR*1.05,28),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthWrite:false}));X.dot.position.z=.008;B.add(X.dot);
    X.sparks=S3D.spray(140,{size:.05,life:.6,gravity:3,color:0xffe9a0,opacity:1});sc.add(X.sparks);
    X.st.scene=sc;X.st.cam=new T.PerspectiveCamera(32,w/h,.1,200);}
  X.st.size(w,h);camFit();led();lights();queue();bands();X.st.dirty=true;}
function camFit(){const c=X.st.cam,v=new THREE.Vector3(),top=BWp(0,RP.BH,0),look=new THREE.Vector3(0,.75,.1),dir=new THREE.Vector3(0,.34,.94).normalize(),pts=[[-LW/2-.16,0,LANE+.12],[LW/2+.3,0,LANE+.12],[-.66,top.y+.78,top.z],[.66,top.y+.78,top.z]];let lo=2,hi=40;
  for(let i=0;i<22;i++){const d=(lo+hi)/2;c.position.copy(look).addScaledVector(dir,d);c.lookAt(look);c.updateMatrixWorld();c.updateProjectionMatrix();let ok=true;for(const q of pts){v.set(q[0],q[1],q[2]).project(c);if(Math.abs(v.x)>.97||Math.abs(v.y)>.96)ok=false;}if(ok)hi=d;else lo=d;}
  c.position.copy(look).addScaledVector(dir,hi);c.lookAt(look);c.updateMatrixWorld();const t=v.set(0,top.y+.78,top.z).project(c).y,b=v.set(0,0,LANE+.12).project(c).y,off=(t+b)/2;if(c.setViewOffset){const H=X.st.h||1,W=X.st.w||1;c.setViewOffset(W,H,0,Math.round(-off*H/2),W,H);}X.st.dirty=true;}
function led(flash){const x=X.led.getContext('2d'),W=X.led.width,H=X.led.height;x.fillStyle='#120608';x.fillRect(0,0,W,H);x.textBaseline='middle';x.font='900 84px "Courier New",monospace';x.textAlign='right';x.shadowColor='#ff3b2f';x.shadowBlur=18;x.fillStyle=flash?'#fff3c0':'#ff5a3c';x.fillText(String(S?S.score:0),W-22,H/2+4);
  x.shadowBlur=8;x.font='900 30px Arial,sans-serif';x.textAlign='left';x.fillStyle='#ffd23f';x.fillText('RAMP',18,36);x.font='800 22px Arial,sans-serif';x.fillStyle='#34d3ff';x.fillText(S?'BEAT '+S.D.rival.score:'',18,92);X.ledT.needsUpdate=true;}
function lights(){const k=S&&S.st==='play'&&S.got.length<S.D.balls?S.D.lit[S.got.length]:null;for(const id in X.lips){const m=X.lips[id],on=id===k;m.material.color.setHex(on?0xffd23f:0xf4f1ea);m.material.emissive.setHex(on?0xffa800:0);m.material.emissiveIntensity=on?1.1:0;m.userData.glow.material.opacity=on?.5:0;m.userData.on=on;}}
function queue(){const left=S.st==='done'?0:S.D.balls-S.got.length-(ph==='roll'?1:0)-1;X.queue.forEach((q,i)=>q.visible=i<left);}
/* the meter's colored bands show what each stopping point lands on, for the column you have picked */
function bands(){const cv=$('rpBands');if(!cv||!S)return;const x=cv.getContext('2d'),W=cv.width,H=cv.height,k=S.st==='play'&&S.got.length<S.D.balls?S.D.lit[S.got.length]:null;x.clearRect(0,0,W,H);let last=null,y0=0;const lab=[];
  for(let y=0;y<=H;y++){const c=y<H?RP.classify(aim.u,RP.vOf(1-(y+.5)/H)).k:null;if(c!==last){if(last!==null)lab.push([last,y0,y]);last=c;y0=y;}if(c){x.fillStyle=ZC[c];x.fillRect(0,y,W,1);if(c===k){x.fillStyle='rgba(255,255,255,'+(.25+.2*((y>>2)%2))+')';x.fillRect(0,y,W,1);}}}
  x.textAlign='center';x.textBaseline='middle';x.font='900 13px Arial,sans-serif';lab.forEach(([c,a,b])=>{if(b-a<13)return;x.fillStyle=c==='40'?'#141414':'#fff';x.fillText(c==='short'?'×':c==='over'?'↷':c.replace(/[LR]$/,''),W/2,(a+b)/2+1);if(c===k){x.strokeStyle='#fff';x.lineWidth=3;x.strokeRect(1.5,a+1.5,W-3,b-a-3);}});}
function aimDraw(){const zx=aim.u*.8,len=Math.hypot(zx,LANE-.35);X.line.scale.set(.03,len,1);X.line.position.set(zx/2,.012,(LANE-.35)/2);X.line.rotation.set(-Math.PI/2,0,0);X.line.rotation.y=-Math.atan2(zx,LANE-.35)+Math.PI;X.dash.repeat.set(1,len/.22);X.col.position.x=aim.u;X.ball.position.set(0,RP.BR,LANE-.35);X.ball.visible=true;bands();X.st.dirty=true;}
function ready(){if(!S||S.st!=='play')return;if(S.got.length>=S.D.balls){end();return;}ph='aim';lights();queue();aimDraw();hud();const k=S.D.lit[S.got.length];if(S.got.length)say('Ball '+(S.got.length+1)+': the '+litName(k)+' is lit and pays double.');}
const meterNow=()=>RP.meter(S.D,(performance.now()-S.m0)/1000);
/* ---------- a roll ---------- */
function prevRing(){const g=S.got[S.got.length-1],R=g&&RP.ringOf(g[0]);return R?R.pts:0;}
function roll(force){if(!S||ph!=='aim')return;const p=force==null?meterNow():force,n=S.got.length,r=RP.roll(S.D,n,aim.u,p,prevRing());S.cur=r;ph='roll';queue();hud();
  const s0=new THREE.Vector3(0,RP.BR,LANE-.35),s1=new THREE.Vector3(r.u*.8,RP.BR,0),s2=new THREE.Vector3(r.u*.86,HOPY+RP.BR,HOPZ),sp=.55+.5*r.p;let e,H;
  if(r.k==='short'){e=new THREE.Vector3(r.u*.9,BO[1]-.12,HOPZ-.12-.14*r.p/.17);H=.05+r.p*.5;}else if(r.k==='over'){e=BWp(r.u,RP.BH+.02,.28);H=.5;}else{e=BWp(r.u,r.v,RP.BR);H=.16+.5*(r.v/RP.BH);}
  an={r,t:0,s0,s1,s2,e,H,T1:(LANE-.35)/(2.2*sp+1.2),T2:.07,T3:r.k==='short'?.3:.38+.12*r.p,i:0,pt:0,stage:0,p};
  SND.noise({f:300,f2:520,q:.6,d:an.T1,g:.12});say(r.k==='short'?'Not enough…':'Up it goes…');}
function landed(){const r=an.r;if(r.k==='short'){SND.thud(.25);an.stage=9;an.t=0;return;}
  if(r.k==='over'){SND.noise({f:1800,q:1,d:.12,g:.1});}else SND.tone({f:620,f2:300,d:.07,g:.16,type:'triangle'});
  if(r.direct){an.stage=4;an.t=0;an.hole=[RP.ringOf(r.k).u,RP.ringOf(r.k).v];an.from=[r.u,r.v];}else{an.stage=3;an.t=0;}}
function scored(){const r=an.r,n=S.got.length;S.got.push([r.k,r.pts,+r.u.toFixed(3),+an.p.toFixed(3)]);S.score+=r.pts;an=null;ph='rest';X.ball.visible=false;led(true);setTimeout(()=>{if(S)led();},350);hud();
  if(r.k==='short'){big('Short! 0','no');say('It did not clear the hop. Stop the meter higher.','warn');}
  else{const lit=r.lit;if(lit){big('Lit! '+r.base+' ×2','',1400);SND.chime();SND.crowd(.12,1.2);if(!calm()&&r.pts>=100)confetti(40);}else big(r.rep?'Same ring: 10':'+'+r.pts,r.pts>=40&&!r.rep?'':'blue');
    [0,1,2].forEach(i=>SND.tone({f:[440,560,700][i]+r.base*3,at:i*.07,d:.12,g:.12,type:'triangle'}));const hp=r.direct?RP.ringOf(r.k):r.k==='20'?{u:RP.BIG.hu,v:RP.BIG.hv}:RP.TEN;X.sparks.emit(BWp(hp.u,hp.v,.05),new THREE.Vector3(0,1.2,.8),1.6,lit?40:10+r.base/4);
    say(r.k==='over'?'Too hard: it hit the net and dropped to the 10.':(lit?'The lit ring! ':r.rep?'Same ring as your last ball, so only ':'')+r.pts+' points'+(r.base===10&&r.k!=='over'?'. It landed outside the big ring.':'.'),lit||r.pts>=40?'good':'');}
  save();const my=tok;setTimeout(()=>{if(tok!==my||!S)return;S.m0=performance.now()-((n*733)%900);ready();},r.k==='short'?1000:1150);}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);X.sparks.step(dt);const b=X.ball;
  if(ph==='aim'||ph==='roll'){const p=ph==='aim'?meterNow():(an?an.p:0),nd=$('rpNeedle');if(nd)nd.style.top=((1-p)*100)+'%';if(ph==='aim'){const v=RP.vOf(p),ok=v>=.02&&v<=RP.BH;X.dot.visible=ok;if(ok)X.dot.position.set(aim.u,v,.008);}}
  X.line.visible=X.col.visible=ph==='aim';if(ph!=='aim')X.dot.visible=false;
  if(an){an.t+=dt;const A=an,r=A.r;
    if(A.stage===0){const u=Math.min(1,A.t/A.T1);b.position.lerpVectors(A.s0,A.s1,u);b.rotation.x-=dt*(3.2*(.55+.5*r.p)+2)/RP.BR*.5;if(u>=1){A.stage=1;A.t=0;}}
    else if(A.stage===1){const u=Math.min(1,A.t/A.T2);b.position.lerpVectors(A.s1,A.s2,u);b.position.y=A.s1.y+(A.s2.y-A.s1.y)*u*u;b.rotation.x-=dt*40;if(u>=1){A.stage=2;A.t=0;SND.tone({f:240,d:.04,g:.08});}}
    else if(A.stage===2){const u=Math.min(1,A.t/A.T3);b.position.lerpVectors(A.s2,A.e,u);b.position.y+=4*A.H*u*(1-u);b.rotation.x-=dt*26;if(u>=1)landed();}
    else if(A.stage===3){/* rolling on the board along the path the rules worked out */A.pt+=dt*60;const P=r.path,i=Math.min(P.length-1,Math.floor(A.pt)),j=Math.min(P.length-1,i+1),f=A.pt-Math.floor(A.pt),u=P[i][0]+(P[j][0]-P[i][0])*f,v=P[i][1]+(P[j][1]-P[i][1])*f;b.position.copy(BWp(u,v,RP.BR));b.rotation.x+=dt*14;b.rotation.z+=dt*6;if(A.pt>=P.length-1){A.stage=4;A.t=0;A.hole=r.hole;A.from=r.hole;}}
    else if(A.stage===4){const u=Math.min(1,A.t/.26),hu=A.from[0]+(A.hole[0]-A.from[0])*Math.min(1,u*2),hv=A.from[1]+(A.hole[1]-A.from[1])*Math.min(1,u*2);b.position.copy(BWp(hu,hv,RP.BR-u*u*.14));if(u>=1){SND.tone({f:140,f2:70,d:.16,g:.2,type:'sine'});scored();}}
    else if(A.stage===9){const u=Math.min(1,A.t/.5);b.position.y-=dt*.8;b.position.z+=dt*.05;if(u>=1)scored();}}
  if(X.bulbs){const k=Math.floor(now/260);X.bulbs.forEach((bl,i)=>bl.material.color.setHex((i+k)%3===0?0xffffff:i%2?0xffd23f:0xff4fa3));}
  for(const id in X.lips){const m=X.lips[id];if(m.userData.on){m.material.emissiveIntensity=.8+.5*Math.sin(now/170);m.userData.glow.material.opacity=.35+.25*Math.sin(now/170);}}
  X.st.dirty=true;}
function end(){const D=S.D,res=S.score>D.rival.score?'w':S.score===D.rival.score?'t':'l';S.st='done';S.sv={st:'done',res,score:S.score,got:S.got,p:Math.max(0,3000-S.score),secs:secs()};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';lights();hud();
  if(res==='w'){SND.crowd(.2,2);if(!calm())confetti(70);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},900);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival,got=sv.got||[];$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,score:sv.score});
  const lit=got.filter((g,i)=>g[0]===D.lit[i]).length,best=Math.max(0,...got.map(g=>g[1]));
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?'You beat '+R.name+'!':sv.res==='t'?'Tied with '+R.name:R.name+' rolled more',big:String(sv.score),badge:R.name+' '+R.score,
    stats:[[lit+'/'+D.balls,'Lit rings'],[String(best),'Best ball'],[String(got.filter(g=>g[1]>=40).length),'40 or more']],note:got.some(g=>g[0]==='short')?'A ball that stops in the gray band does not clear the hop.':'A lit ring pays double: the lit 40 is worth more than a plain 50.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice game'});}
function shareTxt(){const sv=S.sv,R=S.D.rival,em={short:'⬛','10':'⬜','20':'🟦','30':'🟩','40':'🟨','50':'🟧','100L':'🟥','100R':'🟥',over:'⬜'};return `Ramp 🎳 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${(sv.got||[]).map(g=>em[g[0]]||'⬜').join('')}\n${sv.score} pts ${sv.res==='w'?'✅ beat '+R.name:sv.res==='t'?'tied with '+R.name:'· '+R.name+' had '+R.score}\nStop the meter. https://kiwisart.com/ramp/`;}
function setU(u){aim.u=Math.max(-.44,Math.min(.44,u));aimDraw();}
function bind(cv){cv.addEventListener('pointerdown',e=>{if(!S||ph!=='aim')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}drag={x:e.clientX,u:aim.u};});
  cv.addEventListener('pointermove',e=>{if(drag&&S&&ph==='aim')setU(drag.u+(e.clientX-drag.x)/cv.clientWidth*1.5);});const up=()=>{drag=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const nud=d=>{if(!S||ph!=='aim')return;setU(aim.u+d);SND.tone({f:500,d:.03,g:.05});};$('bAl').addEventListener('click',()=>nud(-.03));$('bAr').addEventListener('click',()=>nud(.03));$('bGo').addEventListener('click',()=>roll());
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key.toLowerCase();if(k==='arrowleft'){e.preventDefault();nud(-.03);}else if(k==='arrowright'){e.preventDefault();nud(.03);}else if(k===' '||k==='enter'){e.preventDefault();roll();}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},aim,RP,roll,setU,open:openLevel};
