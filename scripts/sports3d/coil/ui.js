/* Coil: the page. Swipe (or use the arrow keys) to turn. Two snakes in a 3D garden, built from spheres that follow each snake's path. */
G={P0:'kcoil1-',TABLE:'coil_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:CO.CFG[n].t,sub:['Open grass · a dozy rival','A few rocks · quicker','More rocks · a sharp rival','Tight, fast and ruthless'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won ':sv.res==='l'?'Lost ':'Drew ')+sv.a+'–'+sv.b:'',fmtScore:p=>p<9000?(p/10).toFixed(1)+' s':'Lost · '+Math.round((9990-p)/10)+' apples',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';SND.stopAll();},share:()=>shareTxt()};
const MAXS=150;
let S=null,C3=null,ph='idle',acc=0,stepT=.2,shake=0,cdT=0;
function openLevel(lv,prac){const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=CO.day(seed,lv);
  S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:CO.start(D),secs:0,sv};acc=0;stepT=1/D.C.sps;ph=S.st==='done'?'over':'wait';
  $('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();hud();scene();firstHow(G.P0);
  if(S.st==='done')setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);else say('You are the green snake, at the bottom. Tap or swipe to set off: first to '+D.target+' apples beats '+D.name+'.');}
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function hud(){const g=S.g,sv=S.sv,done=S.st==='done'&&sv;$('gTime').textContent=fmt(Math.floor(S.secs));$('gYou').textContent=done?sv.a:g.s[0].score;$('gNeed').textContent=done?sv.b:g.s[1].score;$('gRiv').textContent=S.D.name;$('gTar').textContent=S.D.target;$('bRes').hidden=S.st==='play';}
/* ---------- scene ---------- */
function sizeCanvas(){const w=Math.max(260,Math.min(document.documentElement.clientWidth-16,420)-4),cv=$('cv');let h=Math.round(w*1.2);try{const top=cv.getBoundingClientRect().top+window.scrollY,below=($('msg').offsetHeight||22)+$('ctl').offsetHeight+26;h=Math.max(230,Math.min(Math.round(w*1.36),Math.min(window.innerHeight,window.visualViewport?window.visualViewport.height:1e9)-top-below));}catch(e){}return [w,h];}
const P=(c,y)=>new THREE.Vector3(c%S.D.W+.5,y||0,-(Math.floor(c/S.D.W)+.5));
function mkSnake(sc,cols){const T=THREE,g=new T.Group(),geo=new T.SphereGeometry(.5,18,14),mat=S3D.std(0xffffff,{roughness:.38,envMapIntensity:.9}),im=new T.InstancedMesh(geo,mat,MAXS*2);im.castShadow=true;im.frustumCulled=false;im.count=0;im.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(im);
  const head=new T.Group(),hm=new T.Mesh(new T.SphereGeometry(.5,22,16),S3D.std(cols[0],{roughness:.35,envMapIntensity:.9}));hm.scale.set(.92,.72,1.18);hm.castShadow=true;head.add(hm);
  [-1,1].forEach(s=>{const e=new T.Mesh(new T.SphereGeometry(.13,12,10),S3D.std(0xffffff,{roughness:.2}));e.position.set(s*.26,.2,-.3);head.add(e);const p=new T.Mesh(new T.SphereGeometry(.07,10,8),S3D.std(0x101010,{roughness:.2}));p.position.set(s*.29,.23,-.4);head.add(p);});
  const tg=S3D.box(.05,.02,.34,S3D.std(0xd62828,{roughness:.5}),0,-.05,-.7);head.add(tg);g.add(head);sc.add(g);return {g,im,head,tg,cols:cols.map(c=>new T.Color(c)),blink:0};}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const [w,h]=sizeCanvas();
  if(!C3){C3={st:S3D.stage(cv,{bloom:.1,live:()=>!isHome()&&C3&&(ph==='wait'||ph==='play'||ph==='end')}),key:''};C3.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(C3.st.cam&&S){const [w,h]=sizeCanvas();C3.st.size(w,h);camSet();}});}
  if(C3.key!==S.lv+'|'+S.seed){C3.key=S.lv+'|'+S.seed;const T=THREE,sc=new T.Scene(),D=S.D,W=D.W,H=D.H,R=S3D.rng(S.seed+13),md=(S.seed+['easy','medium','hard','insane'].indexOf(S.lv))%3;R();
    S3D.atmos(sc,C3.st,{az:[-40,35,60][md],el:[52,40,26][md],at:[W/2,0,-H/2],box:Math.max(W,H)*.75,ground:0x4f8a3b,seed:S.seed,fogNear:60,fogFar:260});S3D.lens(cv.parentNode);
    const out=new T.Mesh(new T.PlaneGeometry(200,200),S3D.std(0xffffff,{map:S3D.grass('#4a8a3c','#447f37',0,[40,40],S.seed%9+1),roughness:1}));out.rotation.x=-Math.PI/2;out.position.set(W/2,-.02,-H/2);out.receiveShadow=true;sc.add(out);
    const lawn=S3D.tex(W*48,H*48,(x,Wp,Hp)=>{for(let j=0;j<H;j++)for(let i=0;i<W;i++){x.fillStyle=(i+j)%2?'#6fb24e':'#67a948';x.fillRect(i*48,j*48,48,48);}S3D.noise(x,Wp,Hp,W*H*60,['rgba(255,255,255,.06)','rgba(20,60,10,.1)'],1.5,4);}),bed=new T.Mesh(new T.PlaneGeometry(W,H),S3D.std(0xffffff,{map:lawn,roughness:1}));bed.rotation.x=-Math.PI/2;bed.position.set(W/2,0,-H/2);bed.receiveShadow=true;sc.add(bed);
    const wd=S3D.std(0xffffff,{map:S3D.wood([4,1],S.seed%5+2,26),roughness:.6});[[W+.5,.55,.25,W/2,.27,.125],[W+.5,.55,.25,W/2,.27,-H-.125],[.25,.55,H,-.125,.27,-H/2],[.25,.55,H,W+.125,.27,-H/2]].forEach(q=>{const m=S3D.box(q[0],q[1],q[2],wd,q[3],q[4],q[5]);m.castShadow=true;m.receiveShadow=true;sc.add(m);});
    for(let i=0;i<=W;i+=Math.max(2,Math.round(W/4))){[-H-.125,.125].forEach(z=>{const p=S3D.box(.3,.8,.3,wd,i,.4,z);p.castShadow=true;sc.add(p);});}
    const rockM=S3D.std(0x8b8f96,{roughness:.9,flatShading:true});D.rock.forEach(c=>{const m=new T.Mesh(new T.DodecahedronGeometry(.46,0),rockM),p=P(c,.3);m.position.copy(p);m.scale.set(1,.7+R()*.35,1);m.rotation.set(R()*3,R()*3,R()*3);m.castShadow=true;m.receiveShadow=true;sc.add(m);const m2=new T.Mesh(new T.DodecahedronGeometry(.2,0),rockM);m2.position.set(p.x+.3,.12,p.z+.28);m2.castShadow=true;sc.add(m2);});
    for(let i=0;i<26;i++){const side=i%4,t=S3D.tree(2.5+R()*3,[0x2f6b35,0x3b7a3a,0x2a5d34][i%3],i+5);t.position.set(side===0?-2-R()*6:side===1?W+2+R()*6:R()*W,0,side===2?2+R()*4:side===3?-H-2-R()*8:-R()*H);sc.add(t);}
    for(let i=0;i<40;i++){const f=new T.Mesh(new T.SphereGeometry(.09,8,6),S3D.std([0xffd83d,0xff7ab6,0xffffff,0xb18cff][i%4],{roughness:.6})),side=i%2;f.position.set(side?W+.6+R()*2.5:-.6-R()*2.5,.1,-R()*H);sc.add(f);}
    C3.me=mkSnake(sc,[0x3fae4a,0x2c8a3a,0xd9e86a]);C3.riv=mkSnake(sc,[0xe5622b,0xb7411c,0xffd36a]);
    C3.apples=[0,1].map(()=>{const g=new T.Group(),a=new T.Mesh(new T.SphereGeometry(.34,18,14),S3D.std(0xd62828,{roughness:.22,envMapIntensity:1.2}));a.scale.y=.9;a.castShadow=true;g.add(a);g.add(S3D.cyl(.02,.03,.16,S3D.std(0x5a3a1c),0,.34,0,6));const lf=new T.Mesh(new T.SphereGeometry(.1,8,6),S3D.std(0x3f9a3a,{roughness:.6}));lf.scale.set(1.5,.25,.8);lf.position.set(.1,.4,0);g.add(lf);sc.add(g);return g;});
    C3.pop=S3D.spray(80,{size:.14,life:.5,gravity:5,color:0xff5a4a,opacity:.95});sc.add(C3.pop);C3.dust=S3D.spray(80,{size:.2,life:.6,gravity:2,color:0xe9e2c8,opacity:.8});sc.add(C3.dust);
    const cam=new T.PerspectiveCamera(30,w/h,.2,600);C3.st.scene=sc;C3.st.cam=cam;}
  C3.st.size(w,h);camSet();draw(1,0);C3.st.dirty=true;}
function camSet(){const c=C3.st.cam,D=S.D,a=c.aspect||1,hh=D.H/2+.7,hw=D.W/2+.55,dist=26,f=2*Math.atan(Math.max(hh*1.0,hw/a)/dist)*180/Math.PI,sx=(Math.random()-.5)*shake,sz=(Math.random()-.5)*shake;c.position.set(D.W/2+sx,dist*.955,-D.H/2+dist*.3+sz);c.lookAt(D.W/2+sx,0,-D.H/2+.25+sz);if(Math.abs(c.fov-f)>.01){c.fov=f;c.updateProjectionMatrix();}}
const _m=new THREE.Matrix4(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_q=new THREE.Quaternion(),_a=new THREE.Vector3(),_b=new THREE.Vector3();
/* draw one snake f of the way through its current step: two spheres a cell, tapering to the tail, with a bulge where a meal is passing */
function drawSnake(V,s,f,now,t){const n=s.cells.length,im=V.im;V.g.visible=n>0;if(!n){im.count=0;return;}const pos=i=>{const c=s.cells[i],pv=s.prev[i]!=null?s.prev[i]:(s.prev[i-1]!=null?s.prev[i-1]:c);_a.copy(P(pv));_b.copy(P(c));return _a.lerp(_b,f).clone();};
  const pts=[];for(let i=0;i<n;i++)pts.push(pos(i));let k=0;const bul=(t-s.ate+f)*1.6;
  for(let i=0;i<n&&k<MAXS*2-2;i++){for(let h=0;h<2;h++){if(i===n-1&&h===1)break;const p=h?pts[i].clone().lerp(pts[i+1],.5):pts[i],u=(i+h*.5)/Math.max(1,n-1),r=(.44-.2*u*u)*(1+.34*Math.max(0,1-Math.abs(i+h*.5-bul)*.9))*(i===0&&h===0?.9:1);
      _p.set(p.x,r*.86,p.z);_s.set(r*2,r*1.72,r*2);_m.compose(_p,_q,_s);im.setMatrixAt(k,_m);im.setColorAt(k,V.cols[(i*2+h)%4===3?2:(i+h)%2]);k++;}}
  im.count=k;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;
  const hp=pts[0],d=n>1?pts[0].clone().sub(pts[1]):new THREE.Vector3(CO.DX[s.dir],0,-CO.DY[s.dir]);if(d.lengthSq()<1e-6)d.set(CO.DX[s.dir],0,-CO.DY[s.dir]);V.head.position.set(hp.x,.4,hp.z);V.head.rotation.y=Math.atan2(-d.x,-d.z);V.tg.visible=Math.sin(now/90+V.cols[0].r*9)>.55;}
function draw(f,now){const g=S.g;drawSnake(C3.me,g.s[0],f,now,g.t);drawSnake(C3.riv,g.s[1],f,now,g.t);C3.apples.forEach((a,i)=>{const c=g.apples[i];a.visible=c!=null&&S.st==='play';if(a.visible){const p=P(c);a.position.set(p.x,.38+.07*Math.sin(now/260+i*2),p.z);a.rotation.y=now/900+i;}});}
function tick(dt,now){if(!S||!C3.st.cam)return;dt=Math.min(dt,.08);if(C3.pop.step(dt)|C3.dust.step(dt))C3.st.dirty=true;if(shake>0){shake=Math.max(0,shake-dt*1.6);camSet();}
  if(ph==='wait'){draw(1,now);return;}
  if(ph==='play'){S.secs+=dt;acc+=dt;const g=S.g;while(acc>=stepT&&ph==='play'){acc-=stepT;const ev=CO.step(S.D,g);ev.forEach(e=>{const who=e.w===0;
        if(e.k==='eat'){const p=P(e.c,.4);C3.pop.emit(p,new THREE.Vector3(0,2.2,0),2.2,16);SND.tone({f:who?660:420,f2:who?990:520,d:.09,g:who?.22:.1,type:'triangle'});if(who)SND.tone({f:1320,d:.06,g:.1,at:.07});hud();}
        else if(e.k==='crash'){const p=P(e.c,.4);C3.dust.emit(p,new THREE.Vector3(0,1.5,0),2.6,22);SND.thud(who?.6:.3);SND.noise({f:500,type:'lowpass',d:.2,g:who?.35:.15});if(who){shake=.5;const big=$('big');big.textContent=e.lost?'Crash! −'+e.lost:'Crash!';big.className='g3big on no';setTimeout(()=>{big.className='g3big';},900);say('You crashed'+(e.lost?' and dropped '+e.lost+' apple'+(e.lost>1?'s':''):'')+'. Back to your corner as a hatchling.','warn');}else say(S.D.name+' crashed'+(e.lost?' and dropped '+e.lost:'')+'. Make it count.','good');hud();}
        else if(e.k==='spawn'){SND.tone({f:300,f2:600,d:.12,g:.1});}
        else if(e.k==='win'){end(e.w);}});
      stepT=1/(S.D.C.sps*(1+.012*Math.max(g.s[0].score,g.s[1].score)));}
    draw(ph==='play'?Math.min(1,acc/stepT):1,now);$('gTime').textContent=fmt(Math.floor(S.secs));return;}
  if(ph==='end'){draw(1,now);cdT+=dt;if(cdT>1.4){ph='over';finish(false);}}}
function end(w){const g=S.g,a=g.s[0].score,b=g.s[1].score,res=w===0?'w':w===1?'l':'t';S.st='done';S.sv={st:'done',a,b,res,secs:+S.secs.toFixed(1),cr:g.s[0].crashes,rc:g.s[1].crashes};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='end';cdT=0;const big=$('big');big.textContent=res==='w'?'You win!':res==='l'?S.D.name+' wins':'A draw';big.className='g3big on'+(res==='w'?'':' no');if(res==='w'){SND.chime();SND.crowd(.25,2);if(!calm())confetti(70);}else SND.thud(.4);hud();}
function finish(quiet){const sv=S.sv,D=S.D;$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,a:sv.a,b:sv.b});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?'You beat '+D.name+'!':sv.res==='l'?D.name+' got there first':'Dead level',big:sv.a+'–'+sv.b,badge:'apples · first to '+D.target,stats:[[sv.secs.toFixed(1)+' s','Time'],[String(sv.cr||0),'Crashes'],[String(sv.rc||0),D.name+' crashed']],
    note:sv.cr?'Each crash cost you up to '+CO.LOSS+' apples and all your length.':'Not one crash. Clean as a whistle.',level:S.lv,putts:sv.res==='w'?Math.round(sv.secs*10):9990-sv.a*10,secs:Math.max(5,Math.round(sv.secs)),canPost:!S.prac,again:'Practice garden'});}
function shareTxt(){const sv=S.sv,D=S.D;return `Coil 🐍 ${S.prac?'practice':'#'+(DAY+1)} ${D.C.t}\n${'🍎'.repeat(Math.min(sv.a,12))}${sv.a>12?'+':''} ${sv.a}–${sv.b} v ${D.name}${sv.res==='w'?' ✅ '+sv.secs.toFixed(1)+' s':''}\nSnake, remade as a race. https://kiwisart.com/coil/`;}
function turn(d){if(!S||S.st!=='play')return;const s=S.g.s[0];if(ph==='wait'){if(d===3)return;ph='play';acc=0;if(d!==(s.dir+2)%4)s.q=[d];say('First to '+S.D.target+' apples. Rocks, fences and snakes all bite.');SND.tone({f:520,f2:780,d:.1,g:.12});return;}
  if(ph!=='play')return;const last=s.q.length?s.q[s.q.length-1]:s.dir;if(d===last||d===(last+2)%4)return;if(s.q.length<2)s.q.push(d);}
function bind(cv){let d0=null;
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}d0={x:e.clientX,y:e.clientY,sw:false};});
  cv.addEventListener('pointermove',e=>{if(!d0)return;e.preventDefault();const dx=e.clientX-d0.x,dy=e.clientY-d0.y;if(Math.hypot(dx,dy)<22)return;turn(Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy<0?1:3));d0={x:e.clientX,y:e.clientY,sw:true};});
  /* a tap (no swipe) turns the snake toward where you tapped, as seen from its head */
  cv.addEventListener('pointerup',e=>{if(d0&&!d0.sw&&S&&S.st==='play')tapTurn(e);d0=null;});cv.addEventListener('pointercancel',()=>{d0=null;});
  function tapTurn(e){const s=S.g.s[0],r=cv.getBoundingClientRect();let hx=r.width/2,hy=r.height*.8;if(s.cells.length){const q=S3D.toScreen(P(s.cells[0],.4),C3.st.cam,cv);hx=q.x;hy=q.y;}const dx=e.clientX-r.left-hx,dy=e.clientY-r.top-hy,H=dx>0?0:2,V=dy<0?1:3,cur=s.q.length?s.q[s.q.length-1]:s.dir,ok=d=>d!==cur&&d!==(cur+2)%4;
    let first=Math.abs(dx)>Math.abs(dy)?H:V,second=first===H?V:H;if(ph==='wait'){turn(first===3?(Math.abs(dx)>12?H:1):first);return;}
    if(ok(first))turn(first);else if(ok(second)&&Math.abs(second===H?dx:dy)>10)turn(second);}
  document.querySelectorAll('#ctl [data-d]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();turn(+b.dataset.d);}));
  document.addEventListener('keydown',e=>{if(!S||S.st!=='play'||isHome()||anyModal()||e.metaKey||e.ctrlKey)return;const d={ArrowRight:0,ArrowUp:1,ArrowLeft:2,ArrowDown:3,d:0,w:1,a:2,s:3}[e.key];if(d!=null){e.preventDefault();turn(d);}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get C3(){return C3;},get ph(){return ph;},CO,turn,open:openLevel};
