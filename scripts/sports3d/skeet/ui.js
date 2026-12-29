/* Skeet: the page. You stand between a high house and a low house. Press Pull, a clay flies, drag to swing the sight and press Fire.
   The shot takes a moment to get there, so the sight has to be ahead of the clay. */
G={P0:'kskeet1-',TABLE:'skeet_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:SK.CFG[n].t,sub:['10 clays · slow, no lead needed','12 clays · lead a little','16 clays · four pairs','20 clays · fast, small pattern'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won · ':sv.res==='t'?'Tied · ':'')+sv.hits+'/'+sv.of+' clays':sv&&sv.st==='play'?'In progress · '+(sv.hits||0)+' hit':'',
  fmtScore:p=>(100-p)+' hits',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';tok++;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',tok=0,live=[],drag=null,kick=0;
const ax={x:.5,y:.42},VS=5.2,HF=64*Math.PI/180;
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||900);}
const secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000),flat=a=>[].concat.apply([],a),V3=a=>new THREE.Vector3(a[0],a[1],a[2]);
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',res:S.res,hits:flat(S.res).filter(Boolean).length,t:secs()});}
function openLevel(lv,prac){tok++;const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=SK.day(seed,lv);
  S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',res:[],t:0,t0:Date.now(),sv,lt:0,sh:0,shots:0};
  if(sv&&(Array.isArray(sv.res)||Array.isArray(sv.rows))){S.res=(Array.isArray(sv.res)?sv.res:sv.rows).slice(0,D.launches.length);S.t=sv.t||0;S.shots=sv.shots||0;}/* a finished level stores its win/tie/loss letter in res and the shot rows in rows */
  ph='idle';live=[];ax.x=.5;ax.y=.42;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();hud();card();firstHow(G.P0);
  if(S.st==='done'){ph='over';setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}
  if(!S.res.length)say('Beat '+D.rival.name+'’s '+D.rival.score+' of '+D.total+'. Press Pull, then drag to aim.');ready();}
const hitsNow=()=>flat(S.res).filter(Boolean).length;
function hud(){const D=S.D,done=S.st==='done',thrown=flat(S.res).length;$('gN').textContent=Math.min(thrown+(ph==='air'||ph==='wait'?live.length||D.launches[Math.min(S.res.length,D.launches.length-1)].clays.length:0),D.total)+'/'+D.total;$('gHit').textContent=hitsNow();$('gRiv').textContent=D.rival.score;$('gRivN').textContent=D.rival.name;$('bRes').hidden=!done;
  const b=$('bGo');b.disabled=!(ph==='ready'||(ph==='air'&&S.sh>0));b.innerHTML=ph==='air'||ph==='wait'?'Fire <span class="sksh">'+'●'.repeat(Math.max(0,S.sh))+'○'.repeat(Math.max(0,2-S.sh))+'</span>':'Pull!';b.classList.toggle('fire',ph==='air');}
function card(){const D=S.D,box=$('skCard');let h='';D.launches.forEach((L,i)=>{const r=S.res[i];h+='<span class="'+(L.clays.length>1?'pair':'')+'">'+L.clays.map((c,j)=>'<i class="'+(r?(r[j]?'hit':'miss'):i===S.res.length&&S.st==='play'?'now':'')+'"></i>').join('')+'</span>';});box.innerHTML=h;}
/* ---------- the scene ---------- */
function house(sc,x,ht,winY,side){const T=THREE,sid=S3D.tex(128,128,(c,W,H)=>{c.fillStyle='#eef0ea';c.fillRect(0,0,W,H);for(let i=0;i<8;i++){c.fillStyle='rgba(0,0,0,.14)';c.fillRect(0,i*16+14,W,2);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(0,i*16,W,2);}S3D.noise(c,W,H,700,['rgba(0,0,0,.05)'],2,4);},[1,ht/1.1]);
  const g=new T.Group(),b=S3D.box(2,ht,2,S3D.std(0xffffff,{map:sid,roughness:.85}),0,ht/2,0);g.add(b);g.add(S3D.box(2.4,.16,2.4,S3D.std(0x34524a,{roughness:.7}),0,ht+.08,0));g.add(S3D.box(2.1,.1,2.1,S3D.std(0x2b3f39,{roughness:.7}),0,ht+.2,0));
  const win=new T.Mesh(new T.PlaneGeometry(.7,.5),new T.MeshBasicMaterial({color:0x0a0c0e}));win.position.set(side*1.005,winY,.2);win.rotation.y=side*Math.PI/2;g.add(win);g.add(S3D.box(.08,.06,.86,S3D.std(0x34524a,{roughness:.7}),side*1.03,winY-.29,.2));
  const door=new T.Mesh(new T.PlaneGeometry(.7,1.5),S3D.std(0x34524a,{roughness:.8}));door.position.set(0,.75,1.005);g.add(door);g.position.set(x,0,-14.2);sc.add(g);}
function mkGun(){const T=THREE,g=new T.Group(),steel=S3D.std(0x1b1e24,{metalness:.9,roughness:.32,envMapIntensity:1.1}),silver=S3D.std(0xb9bec6,{metalness:1,roughness:.28,envMapIntensity:1.2}),wal=S3D.std(0xffffff,{map:S3D.wood([1,2],8,10),roughness:.4,envMapIntensity:.7,color:0xb0683a});
  [-1,1].forEach(s=>{const b=new T.Mesh(new T.CylinderGeometry(.0125,.014,.8,14),steel);b.rotation.x=Math.PI/2;b.position.set(s*.0135,0,.4);g.add(b);});
  const rib=new T.Mesh(new T.BoxGeometry(.008,.006,.8),steel);rib.position.set(0,.017,.4);g.add(rib);const bead=new T.Mesh(new T.SphereGeometry(.0045,8,6),S3D.std(0xd9b24a,{metalness:1,roughness:.3}));bead.position.set(0,.024,.79);g.add(bead);
  const rec=new T.Mesh(new T.BoxGeometry(.05,.056,.17),silver);rec.position.set(0,-.012,-.06);g.add(rec);const fore=new T.Mesh(new T.BoxGeometry(.052,.036,.27),wal);fore.position.set(0,-.03,.2);g.add(fore);
  const stock=new T.Mesh(new T.BoxGeometry(.046,.1,.42),wal);stock.position.set(0,-.07,-.34);stock.rotation.x=-.16;g.add(stock);g.traverse(o=>{if(o.isMesh)o.castShadow=false;});return g;}
function scene(){const cv=$('cv');$('msg').style.minHeight='2.75em';if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(.8,1.2),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.1,exposure:.62,live:()=>!isHome()&&X&&ph!=='idle'&&ph!=='over'}),key:''};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);camFit();}});}
  if(X.key!==String(S.seed%4)){X.key=String(S.seed%4);const T=THREE,sc=new T.Scene(),md=S.seed%4;
    S3D.atmos(sc,X.st,{az:[-35,40,-60,25][md],el:[42,30,36,26][md],at:[0,0,-14],box:26,ground:0x4c8a3b,seed:S.seed%7+2,fogNear:220,fogFar:1800,turbidity:.9,rayleigh:1.3,clouds:4,sunPower:4.4});S3D.lens(cv.parentNode);
    /* a clear sky, so the clays stand out */
    const skyT=S3D.tex(8,256,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);[[0,'#2f6fc4'],[.3,'#4f8fdc'],[.45,'#9cc4ee'],[.5,'#d9e8f6'],[1,'#d9e8f6']].forEach(q=>g.addColorStop(q[0],q[1]));x.fillStyle=g;x.fillRect(0,0,W,H);}),skyD=new T.Mesh(new T.SphereGeometry(2300,24,16),new T.MeshBasicMaterial({map:skyT,side:T.BackSide,fog:false,toneMapped:false}));sc.add(skyD);
    const gr=new T.Mesh(new T.PlaneGeometry(600,600),S3D.std(0xffffff,{map:S3D.grass('#5aa24b','#519843',10,[60,60],4),roughness:1}));gr.rotation.x=-Math.PI/2;gr.position.z=-100;gr.receiveShadow=true;sc.add(gr);
    house(sc,SK.HOUSE.H[0]-1,4.2,SK.HOUSE.H[1],1);house(sc,SK.HOUSE.L[0]+1,1.9,SK.HOUSE.L[1],-1);
    /* a rail along the back of the range, stakes, trees and hills */
    const post=S3D.std(0xf1f1ec,{roughness:.8});for(let i=-12;i<=12;i++){const p=S3D.cyl(.05,.05,1,post,i*4,.5,-44,6);sc.add(p);}sc.add(S3D.box(98,.07,.05,post,0,.9,-44));sc.add(S3D.box(98,.07,.05,post,0,.5,-44));
    const R=S3D.rng(S.seed%13+3);for(let i=0;i<64;i++){const t=S3D.tree(8+R()*9,[0x2a5d34,0x356b3a,0x24512e,0x3f7a3c][i%4],i+2);t.position.set(-110+i*3.5+R()*2,0,-52-R()*30);sc.add(t);}
    sc.add(S3D.mountains({seed:S.seed%11+3,r:900,h:170,snow:.7}));
    /* a windsock on a pole between the houses */
    sc.add(S3D.cyl(.035,.05,5.2,post,0,2.6,-19,8));X.sock=new T.Mesh(new T.ConeGeometry(.2,1.15,14,1,true),S3D.std(0xf4f4f0,{roughness:.8,side:T.DoubleSide}));X.sock.geometry.translate(0,-.575,0);X.sock.geometry.rotateZ(Math.PI/2);X.sockP=new T.Group();X.sockP.position.set(0,5.1,-19);X.sockP.add(X.sock);sc.add(X.sockP);
    /* clays, pieces and dust */
    const cm=S3D.std(0xff6a14,{roughness:.55,emissive:0xff4a00,emissiveIntensity:.45}),r=SK.R*VS;X.cg=new T.CylinderGeometry(r*.62,r,r*.34,22);X.cg2=new T.CylinderGeometry(r*.3,r*.6,r*.16,18);X.cm=cm;X.cb=S3D.std(0x1a1a1a,{roughness:.6});
    X.clays=[0,1].map(()=>{const g=new T.Group(),a=new T.Mesh(X.cg,cm);g.add(a);const b=new T.Mesh(X.cg2,cm);b.position.y=r*.25;g.add(b);const rim=new T.Mesh(new T.TorusGeometry(r*.98,r*.05,6,22),X.cb);rim.rotation.x=Math.PI/2;rim.position.y=-r*.15;g.add(rim);g.visible=false;sc.add(g);return g;});
    X.bits=[];for(let i=0;i<24;i++){const m=new T.Mesh(new T.TetrahedronGeometry(r*.34),cm);m.visible=false;sc.add(m);X.bits.push({m,v:new T.Vector3(),life:0});}
    X.dust=S3D.spray(160,{size:.5,life:.6,gravity:1.2,color:0xff8a3a,opacity:.85});sc.add(X.dust);X.smoke=S3D.spray(60,{size:.6,life:.7,gravity:-.3,color:0xd9d9d9,opacity:.35});sc.add(X.smoke);
    X.gun=mkGun();sc.add(X.gun);X.flash=S3D.glow(0xffe2a0,.5);X.flash.visible=false;sc.add(X.flash);
    X.st.scene=sc;X.st.cam=new T.PerspectiveCamera(60,w/h,.04,2600);}
  const D=S.D,wm=Math.hypot(D.wx,D.wz);X.sockP.rotation.y=Math.atan2(-D.wz,D.wx);X.sockK=Math.min(1,wm/1.1);X.clays.forEach(c=>c.visible=false);X.bits.forEach(b=>{b.m.visible=false;b.life=0;});
  X.st.size(w,h);camFit();sight();X.st.dirty=true;}
function camFit(){const c=X.st.cam,asp=(X.st.w||1)/(X.st.h||1);c.fov=2*Math.atan(Math.tan(HF/2)/Math.max(.6,asp))*180/Math.PI;c.aspect=asp;c.position.set(SK.EYE[0],SK.EYE[1],SK.EYE[2]);c.lookAt(0,5.2,-14);c.updateProjectionMatrix();c.updateMatrixWorld();X.st.dirty=true;}
const aimDir=()=>new THREE.Vector3(ax.x*2-1,1-ax.y*2,.5).unproject(X.st.cam).sub(X.st.cam.position).normalize();
function sight(){const el=$('skX'),cv=$('cv');if(!el||!X||!X.st.cam)return;const w=cv.clientWidth,h=cv.clientHeight,r=Math.tan(S.D.pat)/Math.tan(X.st.cam.fov*Math.PI/360)*h/2;el.style.left=(ax.x*w)+'px';el.style.top=(ax.y*h)+'px';el.style.setProperty('--r',Math.max(6,r)+'px');el.classList.toggle('live',ph==='air');X.st.dirty=true;}
function ready(){if(!S||S.st!=='play')return;if(S.res.length>=S.D.launches.length){end();return;}ph='ready';live=[];hud();card();const L=S.D.launches[S.res.length];if(S.res.length)say(L.clays.length>1?'A pair next: one from each house.':'Next: '+(L.clays[0].from==='H'?'high house, on the left.':'low house, on the right.'));}
function pull(){if(!S||ph!=='ready')return;const L=S.D.launches[S.res.length];ph='wait';S.wt=L.delay;S.sh=2;hud();say('Wait for it…');SND.tone({f:330,d:.06,g:.08});}
function launch(){const L=S.D.launches[S.res.length];S.lt=0;live=L.clays.map((c,i)=>({c,m:X.clays[i],hit:false,gone:false,breakAt:null,te:SK.tEnd(c)}));live.forEach(l=>{l.m.visible=true;l.m.scale.setScalar(1);});ph='air';S.over=null;hud();sight();say(L.clays.length>1?'Pair!':'');SND.noise({f:900,f2:300,q:.8,d:.12,g:.2});SND.tone({f:180,d:.06,g:.15,type:'square'});}
function fire(dirIn){if(!S||ph!=='air'||S.sh<=0)return;S.sh--;S.shots++;const d=dirIn||aimDir(),da=[d.x,d.y,d.z];kick=1;SND.noise({f:1400,f2:200,q:.4,d:.28,g:.42});SND.tone({f:90,f2:40,d:.22,g:.4,type:'sine'});
  const mz=X.gun.localToWorld(new THREE.Vector3(0,0,.84));X.flash.position.copy(mz);X.flash.visible=true;X.flashT=.07;X.smoke.emit(mz,d.clone().multiplyScalar(2),.8,8);
  let best=null;for(const l of live){if(l.hit||l.gone)continue;const r=SK.shot(S.D,l.c,S.lt,da);if(!best||(r.hit&&!best.r.hit)||(r.hit===best.r.hit&&(r.ang||9)<(best.r.ang||9)))best={l,r};}
  if(best&&best.r.hit){best.l.hit=true;best.l.breakAt=best.r.t;}
  else{const r=best?best.r:null;let t='Nothing left to shoot at.';if(r)t=r.late?'Too late: it was already down.':Math.abs(r.along)>=Math.abs(r.up)?(r.along<0?'Behind it. Aim farther ahead.':'Too far in front.'):(r.up>0?'Over the top.':'Underneath.');S.miss=t;if(r&&r.p){S.puff={t:r.t,p:new THREE.Vector3(SK.EYE[0]+da[0]*r.d,SK.EYE[1]+da[1]*r.d,SK.EYE[2]+da[2]*r.d)};}say(t,'warn');}
  hud();}
function smash(l){const p=l.m.position.clone(),v=V3(SK.vel(l.c,S.lt));l.m.visible=false;l.gone=true;l.broke=true;SND.noise({f:2600,f2:900,q:1.2,d:.16,g:.3});SND.tone({f:900,f2:300,d:.1,g:.14,type:'triangle'});X.dust.emit(p,v.clone().multiplyScalar(.35),3.2,34);
  let n=0;for(const b of X.bits){if(b.life>0)continue;if(n++>=8)break;b.m.position.copy(p);b.m.visible=true;b.v.copy(v).multiplyScalar(.55).add(new THREE.Vector3((Math.random()-.5)*7,(Math.random()-.2)*6,(Math.random()-.5)*7));b.life=1.1;}
  big(['Dust!','Smashed!','Got it!','Clean!'][Math.floor(Math.random()*4)],'',700);}
function resolve(){const got=live.map(l=>l.broke?1:0);S.res.push(got);ph='rest';live.forEach(l=>{if(!l.broke)l.m.visible=false;});const n=got.filter(Boolean).length;if(n===got.length){say(got.length>1?'Both of them!':'Hit.','good');if(got.length>1){SND.chime();if(!calm())confetti(24);}}else if(n)say('One of the pair.');else if(!S.miss)say('It got away.');S.miss=null;live=[];save();hud();card();const my=tok;setTimeout(()=>{if(tok===my&&S)ready();},850);}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);X.dust.step(dt);X.smoke.step(dt);
  if(ph==='wait'){S.wt-=dt;if(S.wt<=0)launch();}
  if(ph==='air'){S.lt+=dt;let open=0;for(const l of live){if(l.gone)continue;if(l.breakAt!=null&&S.lt>=l.breakAt){smash(l);continue;}if(S.lt>=l.te){l.gone=true;l.m.visible=false;continue;}const p=SK.pos(l.c,S.lt),v=SK.vel(l.c,S.lt);l.m.position.set(p[0],p[1],p[2]);l.m.rotation.set(Math.atan2(v[1],Math.hypot(v[0],v[2]))*.4,now/40,(l.c.from==='H'?-1:1)*.25);open++;}
    if(S.puff&&S.lt>=S.puff.t){X.smoke.emit(S.puff.p,new THREE.Vector3(0,.3,0),1.2,5);S.puff=null;}
    if(!open){resolve();}else if(S.sh<=0&&!live.some(l=>l.breakAt!=null&&!l.gone)){S.over=(S.over||0)+dt;if(S.over>.7)resolve();}}
  for(const b of X.bits){if(b.life<=0)continue;b.life-=dt;b.v.y-=7*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=dt*9;b.m.rotation.y+=dt*7;if(b.life<=0||b.m.position.y<.05)b.m.visible=false,b.life=0;}
  /* the gun follows the sight */
  const d=aimDir(),up=new THREE.Vector3(0,1,0),rt=new THREE.Vector3().crossVectors(d,up).normalize(),u2=new THREE.Vector3().crossVectors(rt,d);kick=Math.max(0,kick-dt*7);
  X.gun.position.copy(X.st.cam.position).addScaledVector(rt,.115).addScaledVector(u2,-.2+kick*.012).addScaledVector(d,.2-kick*.05);X.gun.lookAt(X.st.cam.position.clone().addScaledVector(d,26).addScaledVector(u2,kick*1.6));
  if(X.flashT>0){X.flashT-=dt;if(X.flashT<=0)X.flash.visible=false;}
  if(X.sock){const k=X.sockK;X.sock.rotation.z=-(1-k)*1.2+Math.sin(now/300)*.06;X.sock.rotation.y=Math.sin(now/(420-k*200))*(.08+.12*k);}
  X.st.dirty=true;}
function end(){const D=S.D,hits=hitsNow(),res=hits>D.rival.score?'w':hits===D.rival.score?'t':'l';S.st='done';S.sv={st:'done',res,hits,of:D.total,resl:S.res,res2:1,shots:S.shots,p:Math.max(0,100-hits),secs:secs()};S.sv.res=res;S.sv.rows=S.res;if(!S.prac){ls.set(keyOf(S.lv),Object.assign({},S.sv,{res}));dayDone();}ph='over';hud();card();
  if(res==='w'){SND.crowd(.2,2);if(!calm())confetti(70);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},900);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival,rows=sv.rows||[];$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,hits:sv.hits});
  let run=0,bestRun=0;flat(rows).forEach(v=>{run=v?run+1:0;bestRun=Math.max(bestRun,run);});const pairs=rows.filter(r=>r.length>1),both=pairs.filter(r=>r[0]&&r[1]).length;
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.hits===sv.of?'A straight! Every clay.':sv.res==='w'?'You beat '+R.name+'!':sv.res==='t'?'Tied with '+R.name:R.name+' hit more',big:sv.hits+' / '+sv.of,badge:R.name+' '+R.score,
    stats:[[String(bestRun),'Best run'],[pairs.length?both+'/'+pairs.length:'–','Pairs, both'],[sv.shots?Math.round(sv.hits/sv.shots*100)+'%':'–','Shots on target']],note:D.C.vs>=250?'On this level the shot arrives almost at once, so you can aim right at the clay.':'The shot takes time to arrive. The faster the clay crosses, the farther ahead the sight has to be.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const sv=S.sv,R=S.D.rival;return `Skeet 🎯 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${(sv.rows||[]).map(r=>r.map(v=>v?'🟠':'⚪').join('')).join(' ')}\n${sv.hits}/${sv.of} ${sv.res==='w'?'✅ beat '+R.name:sv.res==='t'?'tied with '+R.name:'· '+R.name+' hit '+R.score}\nLead the clay. https://kiwisart.com/skeet/`;}
function go(){if(ph==='ready')pull();else if(ph==='air')fire();}
function bind(cv){const cl=()=>{ax.x=Math.max(.03,Math.min(.97,ax.x));ax.y=Math.max(.04,Math.min(.9,ax.y));sight();};
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play')return;e.preventDefault();if(e.pointerType==='mouse'){const r=cv.getBoundingClientRect();ax.x=(e.clientX-r.left)/r.width;ax.y=(e.clientY-r.top)/r.height;cl();go();return;}try{cv.setPointerCapture(e.pointerId);}catch(_){}drag={x:e.clientX,y:e.clientY,ax:ax.x,ay:ax.y};});
  cv.addEventListener('pointermove',e=>{if(!S||S.st!=='play')return;const r=cv.getBoundingClientRect();if(e.pointerType==='mouse'){ax.x=(e.clientX-r.left)/r.width;ax.y=(e.clientY-r.top)/r.height;cl();}else if(drag){ax.x=drag.ax+(e.clientX-drag.x)/r.width*1.3;ax.y=drag.ay+(e.clientY-drag.y)/r.height*1.3;cl();}});
  const up=()=>{drag=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);$('bGo').addEventListener('pointerdown',e=>{e.preventDefault();go();});$('bGo').addEventListener('click',e=>{if(e.detail===0)go();});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key.toLowerCase(),st=e.shiftKey?.01:.03;if(k===' '||k==='enter'){e.preventDefault();if(!e.repeat)go();}else if(k==='arrowleft'){e.preventDefault();ax.x-=st;cl();}else if(k==='arrowright'){e.preventDefault();ax.x+=st;cl();}else if(k==='arrowup'){e.preventDefault();ax.y-=st;cl();}else if(k==='arrowdown'){e.preventDefault();ax.y+=st;cl();}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},get live(){return live;},ax,SK,pull,fire,go,auto:()=>{const l=live.find(l=>!l.hit&&!l.gone);if(!l)return false;const a=SK.aimFor(S.D,l.c,S.lt),v=new THREE.Vector3(a[0],a[1],a[2]),p=X.st.cam.position.clone().add(v).project(X.st.cam);ax.x=(p.x+1)/2;ax.y=(1-p.y)/2;sight();fire();return true;},open:openLevel};
