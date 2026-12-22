/* Spare: the page. One ball at each leave; the lane's oil is the same all day, so every ball teaches you something. */
G={P0:'kspr1-',TABLE:'spare_scores',LV:[{n:'easy',t:'League night',sub:'5 leaves · you can see the oil'},{n:'medium',t:'House shot',sub:'6 leaves · faint oil'},{n:'hard',t:'Sport shot',sub:'6 leaves · oil hidden'},{n:'insane',t:'Tour finals',sub:'7 splits · oil hidden'}],
  sub:(L,sv)=>sv&&sv.st==='done'?sv.made+' of '+sv.n+' spares · '+fmt(sv.secs):sv&&sv.res&&sv.res.length?'In progress · ball '+(sv.res.length+1):'',
  fmtScore:(p,lv)=>{const n=SP.CFG[lv].n;return (n-p)+' of '+n;},open:openLevel,again:()=>openLevel('hard',true),leave:()=>{save();clearInterval(clock);},share:()=>shareTxt()};
let S=null,B3=null,anim=false,clock=null,drag=null;
const HOOKS=[[-2,'↶↶','Big hook left'],[-1,'↶','Hook left'],[0,'│','Straight'],[1,'↷','Hook right'],[2,'↷↷','Big hook right']];
function save(){if(S&&!S.prac)ls.set(keyOf(S.lv),{st:S.st,res:S.res,secs:S.secs,made:S.res.filter(r=>r.made).length,n:S.D.leaves.length,x0:S.x0,aim:S.aim,hook:S.hook,hint:S.hint||0});}
function openLevel(lv,prac){const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv);
  S={lv,prac:!!prac,seed,D:SP.day(seed,lv),res:sv&&sv.res||[],secs:sv&&sv.secs||0,st:sv&&sv.st||'play',x0:sv&&sv.x0!=null?sv.x0:.2,aim:sv&&sv.aim!=null?sv.aim:.1,hook:sv&&sv.hook||0,hint:sv&&sv.hint||0};
  $('dayChip').textContent=prac?'Practice':G.LV.find(L=>L.n===lv).t+' · #'+(DAY+1);showGame();anim=false;scene();hud();firstHow(G.P0);clearInterval(clock);clock=setInterval(()=>{if(S&&S.st==='play'&&S.started&&!document.hidden&&!isHome()&&!anyModal()){S.secs++;$('gTime').textContent=fmt(S.secs);}},1000);
  if(S.st==='done')setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);}
const cur=()=>S.D.leaves[Math.min(S.res.length,S.D.leaves.length-1)];
function hud(){const n=S.D.leaves.length,i=S.res.length,L=cur(),play=S.st==='play';$('gTime').textContent=fmt(S.secs);$('gMade').textContent=S.res.filter(r=>r.made).length+' / '+n;
  $('frames').innerHTML=S.D.leaves.map((l,k)=>'<i class="'+(S.res[k]?(S.res[k].made?'ok':'no'):k===i&&play?'now':'')+'" title="'+esc(l.name)+'">'+(S.res[k]?(S.res[k].made?'/':'–'):k+1)+'</i>').join('');
  if(play&&!S.prac){const hb=document.createElement('button');hb.type='button';hb.className='g3hintb';hb.textContent=S.hint?'💡 used':'💡 Hint';hb.disabled=!!S.hint||anim;hb.title='Show the real line for this aim, once';hb.onclick=()=>{if(S.hint||anim)return;S.hint=1;save();const r=SP.roll(S.D.lane,{x0:S.x0,aim:S.aim,v:S.v||7.4,hook:S.hook},cur().standing),m=ribbon(r.path.filter(q=>q[1]<=SP.LEN+.4&&Math.abs(q[0])<=SP.HALF+.1),.02,0xff9f43,.95,.3,.013);if(m){m.userData.hint=1;B3.trails.add(m);}B3.st.dirty=true;setMsg('Orange is where this ball really goes on today\'s lane. Scores with a hint are not posted.');hud();};$('frames').appendChild(hb);}
  $('rack').innerHTML=SP.PINS.map((p,k)=>'<i style="left:'+(50+p[0]/.3048*17)+'%;top:'+(80-(p[1]-SP.LEN)/.264*24)+'%" class="'+(play&&L.standing[k]?'up':'')+'">'+(k+1)+'</i>').join('');
  $('leaveName').textContent=play?L.name+' · need '+S.D.cfg.need+' of '+n:'';
  document.querySelectorAll('#hooks button').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.h===S.hook?'true':'false');b.disabled=!play||anim;});
  document.querySelectorAll('#ctl [data-mv]').forEach(b=>b.disabled=!play||anim);$('bRoll').disabled=!play||anim;$('swipe').hidden=!play||anim;$('bRes').hidden=S.st!=='done';
  if(play&&!anim&&!S.said)setMsg(i===0?'Drag the ball to stand and the ring to aim, then pull back. The dashed arc is a standard lane.':(S.note?S.note+' Next: '+L.name+'.':'Leave '+(i+1)+': '+L.name+'. Same lane, same oil.'));}
function setMsg(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
const W=(x,y,h)=>new THREE.Vector3(x,h||0,-y);
function pinMesh(){const T=THREE,pts=[[0,0],[.028,0],[.03,.02],[.045,.07],[.0605,.115],[.058,.16],[.04,.215],[.026,.26],[.023,.29],[.031,.325],[.032,.35],[.022,.375],[0,.381]].map(p=>new T.Vector2(p[0],p[1]));
  const map=S3D.tex(64,256,(x,w,h)=>{x.fillStyle='#fbfaf5';x.fillRect(0,0,w,h);x.fillStyle='#c62d22';x.fillRect(0,h*.2,w,h*.028);x.fillRect(0,h*.255,w,h*.028);});
  const m=S3D.sh(new T.Mesh(new T.LatheGeometry(pts,24),S3D.std(0xffffff,{map,roughness:.22,envMapIntensity:.9})));const g=new T.Group();g.add(m);return g;}
function laneSet(x){const T=THREE,g=new T.Group(),H=SP.HALF,wood=S3D.wood([1,9],5,66),ap=S3D.wood([1,2],8,62);
  g.add(S3D.flat(H*2,SP.LEN+1.3,S3D.std(0xffffff,{map:wood,roughness:.08,transparent:true,opacity:.8,envMapIntensity:1.15}),0,0,-(SP.LEN+1.3)/2));          // polished: the pins show in it
  g.add(S3D.flat(H*2+.5,4.6,S3D.std(0xffffff,{map:ap,roughness:.28,envMapIntensity:.8}),0,-.002,2.3));g.add(S3D.flat(H*2,.03,S3D.std(0x18181b),0,.002,0));
  [-1,1].forEach(s=>{const gut=S3D.box(.235,.06,SP.LEN+1.3,S3D.std(0x1b1d22,{roughness:.35}),s*(H+.118),-.05,-(SP.LEN+1.3)/2);g.add(gut);g.add(S3D.box(.06,.1,SP.LEN+5.9,S3D.std(0x2a2d35,{roughness:.6}),s*(H+.265),.0,-(SP.LEN+1.3)/2+2.3));
    const n=new T.Mesh(new T.BoxGeometry(.022,.012,SP.LEN+.6),S3D.bas(s>0?0xff4fa3:0x45c8ff,{toneMapped:false}));n.position.set(s*(H+.265),.057,-(SP.LEN+.6)/2);g.add(n);
    g.add(S3D.box(.05,.62,1.7,S3D.std(0x14161b,{roughness:.45}),s*(H+.26),.31,-(SP.LEN+.45)));});
  for(let i=-3;i<=3;i++){const a=new T.Mesh(new T.CircleGeometry(.035,3),S3D.bas(0x2a2118));a.rotation.x=-Math.PI/2;a.rotation.z=Math.PI/2;a.scale.set(2.4,1,1);a.position.set(i*.137,.003,-(4.57-Math.abs(i)*.16));g.add(a);}
  for(let i=-3;i<=3;i++){const d=new T.Mesh(new T.CircleGeometry(.012,10),S3D.bas(0x2a2118));d.rotation.x=-Math.PI/2;d.position.set(i*.137,.003,-2.1);g.add(d);}
  g.position.x=x;return g;}
const BW0=3.05,BW1=.72,AP=1300;
function scene(){const cv=$('cv');if(!window.S3D){setMsg('3D could not load. Check your connection and reload.','warn');return;}const [w,h]=cvSize(.86);
  if(!B3){B3={st:S3D.stage(cv,{dof:.00016,speed:true,bloom:.2,exposure:1.05,live:()=>!isHome()&&B3&&(anim||B3.camT||B3.rack)}),key:''};B3.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(B3.st.cam){const [w,h]=cvSize(.86);B3.st.size(w,h);}});}
  const key=S.lv+'|'+S.seed;if(B3.key!==key){const T=THREE,sc=new T.Scene(),H=SP.HALF;B3.key=key;
    S3D.indoor(sc,B3.st,{at:[0,0,-9],pos:[2,9,7],box:12,intensity:.65,key:1.5,amb:.28,hemi:.42,fogNear:28,fogFar:75});S3D.lens(cv.parentNode);
    sc.add(S3D.flat(60,60,S3D.bas(0x07080b),0,-4,-8));sc.add(S3D.flat(14,10,S3D.std(0x2b2f3a,{roughness:.55,envMapIntensity:.5}),0,-.004,5));
    const mir=new T.Group();mir.scale.y=-1;sc.add(mir);B3.mir=mir;B3.pairs=[];const twin=m=>{const c=m.clone();c.traverse(o=>{o.castShadow=false;o.receiveShadow=false;});mir.add(c);return c;};
    for(let k=-2;k<=2;k++){sc.add(laneSet(k*1.72));if(k){for(let i=0;i<10;i++){const p=pinMesh();p.position.set(k*1.72+SP.PINS[i][0],0,-SP.PINS[i][1]);sc.add(p);twin(p);}}}
    // the far end: masking unit with a lit sign, pit, side walls, ceiling and lamps
    const mask=S3D.box(10.4,1.25,.3,S3D.std(0x14161c,{roughness:.6}),0,1.35,-(SP.LEN-.2));sc.add(mask);const neon=new T.Mesh(new T.PlaneGeometry(10.4,.09),S3D.bas(0x5ad1ff,{toneMapped:false}));neon.position.set(0,.76,-(SP.LEN-.36));sc.add(neon);twin(neon);
    const sign=new T.Mesh(new T.PlaneGeometry(10.2,.9),S3D.bas(0xffffff,{map:S3D.tex(1024,96,(x,W,Hh)=>{x.fillStyle='#10131a';x.fillRect(0,0,W,Hh);x.textAlign='center';x.textBaseline='middle';x.font='900 46px system-ui';['KIWI LANES','★','KIWI LANES','★','KIWI LANES'].forEach((t,i)=>{x.fillStyle=i%2?'#ff5aa8':'#ffd45a';x.fillText(t,W*(i+.5)/5,Hh/2+3);});}),toneMapped:false}));sign.position.set(0,1.42,-(SP.LEN-.36));sc.add(sign);twin(sign);
    sc.add(S3D.box(10.4,.8,1.6,S3D.std(0x0c0d11),0,.4,-(SP.LEN+2.1)));[-1,1].forEach(s=>sc.add(S3D.box(.3,3.6,34,S3D.std(0x23262f,{roughness:.9}),s*5.3,1.7,-6)));
    for(let z=1;z>-18;z-=3.4){const lp=new T.Mesh(new T.PlaneGeometry(7,.3),S3D.bas(0xfff3d6,{toneMapped:false}));lp.rotation.x=Math.PI/2;lp.position.set(0,3.34,z);sc.add(lp);const l2=twin(lp);l2.material=S3D.bas(0xfff3d6,{toneMapped:false,side:T.DoubleSide,transparent:true,opacity:.5});}
    sc.add(S3D.box(11,.2,36,S3D.std(0x15171d),0,3.45,-6));const deck=new T.PointLight(0xfff6e8,6,9,1.6);deck.position.set(0,1.9,-(SP.LEN-.9));sc.add(deck);
    // score screens over the approach, and ball returns between the lanes
    const scr=S3D.tex(256,128,(x,W,Hh)=>{x.fillStyle='#0b1830';x.fillRect(0,0,W,Hh);x.fillStyle='#ffd45a';x.font='900 22px system-ui';x.fillText('KIWI LANES',14,28);x.strokeStyle='#5ad1ff';x.lineWidth=2;for(let r=0;r<2;r++)for(let c=0;c<10;c++)x.strokeRect(12+c*23.4,44+r*36,23.4,30);x.fillStyle='#fff';x.font='700 15px system-ui';const R=S3D.rng(S.seed%97+3);for(let c=0;c<10;c++){x.fillText(['X','9/','8/','7 2','X','9 -','X','8/','7/','X'][Math.floor(R()*10)],15+c*23.4,64);}});
    [-1.72,0,1.72].forEach(x=>{sc.add(S3D.box(1.25,.72,.1,S3D.std(0x0c0d11),x,2.86,-2.2));const m=new T.Mesh(new T.PlaneGeometry(1.15,.62),S3D.bas(0xffffff,{map:scr,toneMapped:false}));m.position.set(x,2.86,-2.14);sc.add(m);sc.add(S3D.cyl(.02,.02,.4,S3D.std(0x3a3f4a),x,3.3,-2.2,6));});
    [-.86,.86].forEach((x,n)=>{sc.add(S3D.box(.34,.42,1.0,S3D.std(0x7a1e28,{roughness:.35,envMapIntensity:1}),x,.21,1.4));sc.add(S3D.box(.3,.08,1.5,S3D.std(0x1b1d22,{roughness:.4}),x,.3,2.6));
      [0x16a36a,0xd9412b,0xf2b705,0x7a3ff2].forEach((c,i)=>{if((i+n)%4===3)return;sc.add(S3D.ball(SP.RB,S3D.std(c,{roughness:.1,envMapIntensity:1.2}),x,.34+SP.RB,2.05+i*.24));});});
    B3.sweep=S3D.box(H*2+.04,.14,.05,S3D.std(0x9aa3b2,{roughness:.3,metalness:.6}),0,.95,-(SP.LEN-.5));sc.add(B3.sweep);
    // oil sheen (shown or hidden by level)
    B3.oil=null;if(S.D.cfg.show>0){const L=S.D.lane,sh=new T.Shape(),far=x=>L.oil-(x*L.side>0?L.burn*3.2*Math.min(1,Math.abs(x)/.3):0);sh.moveTo(-H,0);sh.lineTo(H,0);for(let i=20;i>=0;i--){const x=-H+i/20*2*H;sh.lineTo(x,far(x));}
      const m=new T.Mesh(new T.ShapeGeometry(sh),S3D.bas(0x7fd0ff,{transparent:true,opacity:.16*S.D.cfg.show+.04,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.004;sc.add(m);B3.oil=m;}
    B3.pins=[];for(let i=0;i<10;i++){const p=pinMesh();sc.add(p);B3.pins.push(p);B3.pairs.push([p,twin(p)]);}
    const btex=S3D.tex(256,128,(x,W,Hh)=>{x.fillStyle='#2438b8';x.fillRect(0,0,W,Hh);const R=S3D.rng(4);for(let i=0;i<70;i++){x.fillStyle=`rgba(${120+R()*120|0},${140+R()*90|0},255,${.15+R()*.25})`;x.beginPath();x.ellipse(R()*W,R()*Hh,6+R()*26,3+R()*9,R()*3,0,7);x.fill();}x.fillStyle='#070912';[[120,40,6],[136,40,6],[128,58,7]].forEach(h=>{x.beginPath();x.arc(h[0],h[1],h[2],0,7);x.fill();});});
    B3.ball=S3D.ball(SP.RB,S3D.std(0xffffff,{map:btex,roughness:.07,envMapIntensity:1.3}));sc.add(B3.ball);B3.pairs.push([B3.ball,twin(B3.ball)]);
    B3.ghost=new T.Mesh(new T.SphereGeometry(SP.RB,20,14),S3D.bas(0x9fb4ff,{transparent:true,opacity:.38,depthWrite:false}));sc.add(B3.ghost);B3.spot=new T.Vector3(0,SP.RB,.25);
    B3.mark=new T.Group();const r1=S3D.ring(.07,.1,0xffd23a,{opacity:.95});r1.rotation.x=-Math.PI/2;B3.mark.add(r1);B3.mark.position.y=.006;sc.add(B3.mark);
    B3.aimL=new T.Group();sc.add(B3.aimL);B3.trails=new T.Group();sc.add(B3.trails);
    B3.bw=S3D.person({h:1.78,shirt:0x1f6fb8,hoops:0xf2c230,shorts:0x23262d,long:true,boots:0xf4f4f0,seed:7});sc.add(B3.bw);
    const cam=new T.PerspectiveCamera(40,w/h,.05,200);B3.st.scene=sc;B3.st.cam=cam;B3.cs={p:[.5,2.5,6.3],l:[0,.2,-10],f:40};}
  B3.st.size(w,h);place();}
function twins(){if(B3.pairs)B3.pairs.forEach(([a,b])=>{b.position.copy(a.position);b.quaternion.copy(a.quaternion);b.visible=a.visible;});}
function camSet(){const c=B3.st.cam,s=B3.cs;c.position.set(s.p[0],s.p[1],s.p[2]);c.fov=s.f;c.lookAt(s.l[0],s.l[1],s.l[2]);c.updateProjectionMatrix();twins();{const b=B3.ball,onB=anim&&b.visible&&b.position.z<.2;B3.st.setFocus(Math.max(1.2,onB?c.position.distanceTo(b.position):Math.hypot(s.l[0]-s.p[0],s.l[1]-s.p[1],s.l[2]-s.p[2])));}B3.st.dirty=true;}
function camTo(to,ms){B3.camT={a:{p:B3.cs.p.slice(),l:B3.cs.l.slice(),f:B3.cs.f},b:to,t0:performance.now(),ms:ms||500};}
const aimCam=()=>({p:[S.x0+.62,2.45,6.3],l:[S.x0*.5+S.aim*.4+.1,.2,-10],f:40});
/* the dashed arc: where this ball would go on a standard lane. Today's oil bends it earlier or later. */
function ribbon(p,hw,color,op,dash,y){const pos=[],idx=[];let d=0,n=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1e-6;d+=l;if(dash&&Math.floor(d/dash)%2)continue;const nx=dy/l*hw,ny=-dx/l*hw;pos.push(a[0]-nx,y,-(a[1]-ny),a[0]+nx,y,-(a[1]+ny),b[0]-nx,y,-(b[1]-ny),b[0]+nx,y,-(b[1]+ny));idx.push(n,n+1,n+2,n+1,n+3,n+2);n+=4;}
  if(!n)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);const m=new THREE.Mesh(g,S3D.bas(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=4;return m;}
function arcDraw(v){S3D.clear(B3.aimL);if(!S||S.st!=='play')return;const m=ribbon(SP.arc({x0:S.x0,aim:S.aim,v:v||S.v||7.4,hook:S.hook}),.022,0xffffff,.9,.42,.012);if(m)B3.aimL.add(m);B3.st.dirty=true;}
const kf=(K,f)=>{for(let i=1;i<K.length;i++)if(f<=K[i][0]){const a=K[i-1],b=K[i],t=(f-a[0])/(b[0]-a[0]),e=t*t*(3-2*t);return a[1]+(b[1]-a[1])*e;}return K[K.length-1][1];};
const _hp=new THREE.Vector3();
function handPos(){B3.bw.updateMatrixWorld(true);return B3.bw.userData.elR.localToWorld(_hp.set(0,-.172*1.78-SP.RB*.8,0));}
/* the bowler waiting: ball held in both hands at the waist */
function hold(){const p=B3.bw,u=p.userData,h=u.h;p.position.set(S.x0-.24,0,BW0);p.rotation.y=0;u.hipL.rotation.set(-.14,0,-.05);u.kneeL.rotation.x=.24;u.hipR.rotation.set(-.04,0,.05);u.kneeR.rotation.x=.1;u.spine.rotation.set(-.14,0,0);u.head.rotation.set(.12,0,0);S3D.plant(p);
  S3D.reach(p,'R',new THREE.Vector3(.2,h*.6-.02,-.3),new THREE.Vector3(.8,-.6,.3));S3D.reach(p,'L',new THREE.Vector3(.08,h*.6+.02,-.38),new THREE.Vector3(-.8,-.6,.3));B3.ball.position.set(p.position.x+.2,h*.6+.02,BW0-.33);B3.ball.rotation.set(-1,0,0);}
/* four steps and a slide: push the ball away, let it swing down and back, then through to the release (f=.92) and up */
function approach(f){const p=B3.bw,u=p.userData,g=Math.min(1,f/.92),ft=Math.max(0,Math.min(1,(f-1.3)/.5)),fe=ft*ft*(3-2*ft),sl=Math.max(0,Math.min(1,(f-.66)/.24)),w=1-sl,s=Math.sin(f/.66*Math.PI*3.5)*.6*w;
  p.position.set(S.x0-.24,0,BW0+(BW1-BW0)*(g*g*(3-2*g)*.5+g*.5));
  u.hipL.rotation.set(-s-1.15*sl,0,-.05);u.kneeL.rotation.x=(Math.max(0,s)*.9+.22)*w+1.3*sl;u.hipR.rotation.set(s+.8*sl,0,.05-.42*sl);u.kneeR.rotation.x=(Math.max(0,-s)*.9+.22)*w+.5*sl;
  u.spine.rotation.set(-.16-.62*sl+.34*fe,0,.1*sl+.1*fe);u.head.rotation.set(.12+.5*sl-.3*fe,0,0);u.hipR.rotation.z-=.3*fe;u.hipR.rotation.x+=.25*fe;u.kneeL.rotation.x-=.35*fe;u.hipL.rotation.x+=.3*fe;u.shL.rotation.set(-.2-.5*fe,0,-.5-.6*fe);S3D.plant(p);
  u.shR.rotation.set(kf([[0,-.8],[.18,-1.05],[.56,1.35],[.92,-.3],[1.3,-2.5],[1.8,-2.95]],f),0,.05);u.elR.rotation.set(f<.18?-1.25*(1-f/.18):f>.95?-.7*Math.min(1,(f-.95)/.3):0,0,0);
  u.shL.rotation.set(-.25*sl,0,-.2-1.0*Math.min(1,f/.5));u.elL.rotation.set(-.25,0,0);}
/* put the pins, ball, marker and bowler where the current leave and aim say */
function place(){if(!B3||!B3.st.scene)return;const L=cur(),play=S.st==='play';
  B3.pins.forEach((p,i)=>{p.visible=play?L.standing[i]:false;p.position.set(SP.PINS[i][0],0,-SP.PINS[i][1]);p.rotation.set(0,0,0);});
  {const key=S.seed+'|'+S.lv+'|'+S.res.length;if(play&&!anim&&B3.rackKey!==key){B3.rackKey=key;const t0=performance.now();B3.pins.forEach(p=>{p.position.y=.42;});B3.rack=now=>{const f=Math.min(1,(now-t0)/520),y=.42*(1-f*f*(3-2*f));B3.pins.forEach(p=>{p.position.y=y;});twins();B3.st.dirty=true;if(f>=1)B3.rack=null;};}}
  B3.spot.set(S.x0,SP.RB,.25);B3.ghost.visible=play&&!anim;B3.ghost.position.copy(B3.spot);B3.ball.visible=play;B3.mark.visible=play;B3.mark.position.set(S.aim,.006,-4.57);B3.sweep.position.y=.95;
  B3.bw.visible=play;if(play&&!anim){hold();arcDraw(drag&&drag.v);}else if(!play)S3D.clear(B3.aimL);
  if(!anim&&!B3.camT){B3.cs=aimCam();}camSet();}
function tick(dt,now){if(B3.camT){const c=B3.camT,f=Math.min(1,(now-c.t0)/c.ms),e=f*f*(3-2*f);['p','l'].forEach(k=>{for(let i=0;i<3;i++)B3.cs[k][i]=c.a[k][i]+(c.b[k][i]-c.a[k][i])*e;});B3.cs.f=c.a.f+(c.b.f-c.a.f)*e;camSet();if(f>=1)B3.camT=null;}
  if(B3.rack)B3.rack(now);if(B3.play)B3.play(now,dt);}
const _ax=new THREE.Vector3(),_up=new THREE.Vector3(0,1,0),_d=new THREE.Vector3();
/* What the fallen pins do in the air, worked out once per ball so the replay shows the same thing: they tip the way they were
   hit, fly, bounce on the deck and off the side walls, knock each other and glance off pins still standing, then lie flat.
   Which pins fall is still decided by the rules; this is only how the fall looks. */
function pinSim(fr,L,fall){const N=fr.length,dt=1/60,T=THREE,up=new T.Vector3(),tmp=new T.Vector3(),dq=new T.Quaternion(),ax=new T.Vector3(),I=new T.Quaternion(),hits=[];
  const st=fall.map(f=>f.fk<0?null:{on:false,c:new T.Vector3(),v:new T.Vector3(),q:new T.Quaternion(),w:new T.Vector3(),out:[]});
  for(let k=0;k<N+80;k++){const F=fr[Math.min(k,N-1)];
    st.forEach((s,j)=>{if(!s)return;const f=fall[j];if(k<f.fk)return;
      if(!s.on){s.on=true;const p=fr[f.fk].p[j];s.c.set(p[0],.19,-p[1]);s.v.set(p[4]||0,.5+f.sp*2.6,-(p[5]||0));const hv=Math.hypot(s.v.x,s.v.z)||1;s.w.set(s.v.z/hv,0,-s.v.x/hv).multiplyScalar(5+9*f.sp);s.w.y=f.spin;}
      const pit=s.c.z<-(SP.LEN+1.2);s.v.y-=9.8*dt;s.c.addScaledVector(s.v,dt);const a=s.w.length();if(a>1e-4){dq.setFromAxisAngle(ax.copy(s.w).divideScalar(a),a*dt);s.q.premultiply(dq);}
      up.set(0,1,0).applyQuaternion(s.q);const h=.06+.13*Math.abs(up.y);
      if(!pit&&s.c.y<h){s.c.y=h;if(s.v.y<0)s.v.y*=-.32;s.v.x*=.9;s.v.z*=.9;s.w.multiplyScalar(.86);if(Math.abs(s.v.y)<.7){tmp.set(up.x,0,up.z);if(tmp.lengthSq()<1e-4)tmp.set(1,0,0);tmp.normalize();dq.setFromUnitVectors(up,tmp);I.identity().slerp(dq,.25);s.q.premultiply(I);}}
      if(!pit&&Math.abs(s.c.x)>SP.HALF+.16){s.c.x=Math.sign(s.c.x)*(SP.HALF+.16);s.v.x*=-.5;s.w.y+=s.v.z*2;}
      F.p.forEach((p,i)=>{if(i===j||!L.standing[i]||!p[3]||!(fall[i].fk<0||k<fall[i].fk))return;const dx=s.c.x-p[0],dz=s.c.z+p[1],d=Math.hypot(dx,dz);if(d<.13&&d>1e-4&&s.c.y<.4){const nx=dx/d,nz=dz/d,vn=s.v.x*nx+s.v.z*nz;s.c.x=p[0]+nx*.13;s.c.z=-p[1]+nz*.13;if(vn<0){s.v.x-=1.5*vn*nx;s.v.z-=1.5*vn*nz;}}});});
    for(let a=0;a<10;a++){const A=st[a];if(!A||!A.on)continue;for(let b=a+1;b<10;b++){const B=st[b];if(!B||!B.on)continue;tmp.subVectors(B.c,A.c);const d=tmp.length();if(d<.17&&d>1e-4){tmp.divideScalar(d);const rv=(B.v.x-A.v.x)*tmp.x+(B.v.y-A.v.y)*tmp.y+(B.v.z-A.v.z)*tmp.z,o=(.17-d)/2;A.c.addScaledVector(tmp,-o);B.c.addScaledVector(tmp,o);
          if(rv<0){const jv=-.8*rv;A.v.addScaledVector(tmp,-jv);B.v.addScaledVector(tmp,jv);A.w.x+=tmp.z*jv*6;A.w.z-=tmp.x*jv*6;B.w.x-=tmp.z*jv*6;B.w.z+=tmp.x*jv*6;if(-rv>.8)hits.push(k);}}}}
    st.forEach(s=>{if(s&&s.on){up.set(0,1,0).applyQuaternion(s.q);s.out.push([s.c.x-up.x*.19,s.c.y-up.y*.19,s.c.z-up.z*.19,s.q.x,s.q.y,s.q.z,s.q.w]);}});}
  return {st,hits};}
function roll(v){if(!S||S.st!=='play'||anim)return;S.started=true;S.said=true;S.v=v;const L=cur(),T0={x0:S.x0,aim:S.aim,v,hook:S.hook},r=SP.roll(S.D.lane,T0,L.standing,true),i=S.res.length,s0=S;
  S.res.push({made:r.made,n:r.n,left:r.left.map((b,k)=>b?k+1:0).filter(Boolean),T:T0,brk:r.brk,gut:r.gutter});if(S.res.length>=S.D.leaves.length)S.st='done';save();if(S.st==='done'&&!S.prac)dayDone();   // the ball counts from here
  anim=true;hud();setMsg('…');B3.mark.visible=false;B3.ghost.visible=false;B3.camT=null;S3D.clear(B3.aimL);const t0=performance.now(),fr=r.frames,c0=aimCam(),N=fr.length,FT=1000/60;let rel=null,gutS=0,clk=0,stage=0,sT=0,kHit=-1,shown=-1;const lp=new THREE.Vector3();
  // when each pin first goes over, and how it spins: worked out once so the replay shows the same thing
  const fall=B3.pins.map((m,j)=>{let fk=-1,sp=0,a=0;for(let k=0;k<N;k++){const p=fr[k].p[j];if(L.standing[j]&&!p[2]){fk=k;sp=Math.min(1,Math.hypot(p[4]||0,p[5]||0)/4);a=Math.atan2(p[4]||.01,-(p[5]||.01));break;}}if(fk>=0&&(kHit<0||fk<kHit))kHit=fk;return {fk,sp,a,spin:(Math.random()-.5)*9*(.3+sp),tw:(Math.random()-.5)*1.2};}),sim=pinSim(fr,L,fall);
  /* put the ball and pins where frame k says. live: also roll the ball, make the sounds, add to the trail */
  const show=(k,live,g)=>{const F=fr[k],bx=F.b[0],bz=-F.b[1],by=SP.RB-(Math.abs(F.b[0])>SP.HALF?.07:0);g=g||0;B3.ball.position.set(bx+(rel.x-bx)*g,by+(rel.y-by)*g*g,bz+(rel.z-bz)*g);B3.ball.visible=F.b[1]<SP.LEN+1.2;
    _d.copy(B3.ball.position).sub(lp);_d.y=0;const ds=_d.length();if(ds>1e-4&&ds<1){_d.normalize();_ax.crossVectors(_up,_d);B3.ball.rotateOnWorldAxis(_ax,ds/SP.RB);if(S.hook)B3.ball.rotateOnWorldAxis(_d,-S.hook*.06);}lp.copy(B3.ball.position);
    if(live){const gut=Math.abs(F.b[0])>SP.HALF,rolling=B3.ball.visible&&!F.b[2];if(gut&&!gutS){gutS=1;SND.thud(.4);}SND.loop('roll',rolling?{f:gut?130:210,q:.5,g:Math.min(.32,ds*2.2),type:'lowpass'}:null);}
    F.p.forEach((p,j)=>{const m=B3.pins[j],f=fall[j];if(!L.standing[j])return;m.visible=!!p[3];m.position.set(p[0],0,-p[1]);m.rotation.set(0,0,0);
      if(f.fk<0||k<f.fk){const mv=Math.hypot(p[4]||0,p[5]||0);if(mv>.02)m.rotation.z=Math.sin(k*.9)*.1*Math.min(1,mv);return;}       // standing: a nudged pin rocks
      if(live&&k===f.fk&&clk++<8){SND.tone({f:700+Math.random()*900,d:.07,g:.12+.14*f.sp,type:'square'});SND.noise({f:2600,q:.9,d:.09,g:.2+.25*f.sp});SND.tone({f:180,f2:90,d:.12,g:.2*f.sp});}
      if(live&&sim.hits.indexOf(k)>=0&&clk++<14)SND.tone({f:900+Math.random()*700,d:.06,g:.16,type:'square'});
      const o=sim.st[j].out,q=o[Math.min(o.length-1,k-f.fk)];m.position.set(q[0],q[1],q[2]);m.quaternion.set(q[3],q[4],q[5],q[6]);m.visible=q[1]>-.3;});};
  const result=()=>{const res=S.res[i];B3.trails.children.forEach(c=>{c.material.opacity=.16;});const rp=r.path.filter(q=>q[1]<=SP.LEN+.4&&Math.abs(q[0])<=SP.HALF+.1),rm=ribbon(rp,.02,res.made?0x38d66b:0xff6b5a,.95,0,.01);if(rm)B3.trails.add(rm);while(B3.trails.children.length>3){const o=B3.trails.children[0];B3.trails.remove(o);if(o.geometry)o.geometry.dispose();}
    let off='';{const ar=SP.arc(T0),ye=Math.min(SP.LEN-.2,rp.length?rp[rp.length-1][1]:0),at=(P,y)=>{let b=P[0];for(const q of P){if(q[1]>y)break;b=q;}return b[0];};if(!res.gut&&ye>10&&ar.length){const dx=at(rp,ye)-at(ar,ye),cm=Math.round(Math.abs(dx)*100);off=cm<3?' It ran true to the dashed line.':' It finished '+cm+' cm '+(dx<0?'left':'right')+' of the dashed line.';}}
    if(res.made){SND.chime();SND.crowd(.12,1.1);}const big=$('big');big.textContent=res.made?'SPARE!':res.gut?'Gutter':res.n?'Left '+res.left.join('-'):'Missed';big.className='g3big on'+(res.made?'':' no');if(res.made&&!calm())confetti(30);
    const where=res.brk?'The ball began to hook '+res.brk[1].toFixed(1)+' m down the lane.':S.hook?'The ball never found dry boards to hook on.':'';setMsg((res.made?'Spare! ':'')+where+off,res.made?'good':'');S.note=((res.made?'Spare! ':'')+where+off).trim();
    setTimeout(()=>{if(S!==s0)return;big.className='g3big';anim=false;S.said=false;B3.skip=null;if(S.st==='done'){place();hud();finish(false);}else{camTo(aimCam(),700);place();hud();}},1300);};
  B3.skip=()=>{if(stage===1){stage=2;sT=0;}};
  B3.play=(now,dt)=>{if(S!==s0){B3.play=null;B3.skip=null;anim=false;SND.loop('roll',null);return;}const t=now-t0,e=1-Math.exp(-Math.min(.1,dt||.016)*7);
    if(stage===0){approach(Math.min(1.8,t/AP*.92));
      if(t<AP){B3.ball.position.copy(handPos());B3.ball.visible=true;const tp=[c0.p[0],c0.p[1]-.25*(t/AP),c0.p[2]-1.3*(t/AP)];for(let k=0;k<3;k++)B3.cs.p[k]+=(tp[k]-B3.cs.p[k])*e;camSet();return;}
      if(!rel){rel=B3.ball.position.clone();lp.copy(rel);SND.thud(.3);}
      const tr2=t-AP,k=Math.min(N-1,Math.floor(tr2/FT)),F=fr[k];if(k!==shown){shown=k;show(k,true,Math.max(0,1-tr2/150));}B3.st.setSpeed(F.b[2]?0:.35*Math.min(1,v/8));
      const by=F.b[1],cy=Math.min(by,SP.LEN-3.6),bwx=B3.bw.position.x,tp=[Math.max(F.b[0]*.35+S.x0*.1+.2*(1-Math.min(1,by/6)),B3.cs.p[2]>-.4?bwx+.85:-9),1.15-.25*Math.min(1,by/10),2.4-cy*1.02],tl=[F.b[0]*.5,.15,-(Math.min(by,SP.LEN-.6)+6.5)];
      for(let q=0;q<3;q++){B3.cs.p[q]+=(tp[q]-B3.cs.p[q])*e;B3.cs.l[q]+=(tl[q]-B3.cs.l[q])*e;}B3.cs.f+=(40-10*Math.min(1,by/14)-B3.cs.f)*e;camSet();
      if(k>=N-1&&tr2>N*FT+250){SND.loop('roll',null);B3.st.setSpeed(0);if(kHit>=0&&!calm()){stage=1;sT=now;setMsg('Replay · tap to skip');const sd=fr[kHit].b[0]>0?-1:1;B3.cs={p:[sd*1.75,.5,-(SP.LEN-1.5)],l:[0,.22,-(SP.LEN+.35)],f:30};camSet();}else{stage=2;sT=0;}}return;}
    if(stage===1){const k=Math.min(N-1,Math.max(0,kHit-14)+Math.floor((now-sT)/FT*.3));show(k,false);B3.cs.p[1]=.5+.12*Math.min(1,(now-sT)/2200);camSet();if(k>=Math.min(N-1,kHit+38)){stage=2;sT=0;}return;}
    if(stage===2){if(!sT){sT=now;show(N-1,false);B3.pins.forEach(m=>{m.userData.z0=m.position.z;});B3.cs={p:[0,.95,-(SP.LEN-5.2)],l:[0,.2,-(SP.LEN+.3)],f:32};camSet();}const a=now-sT;                       // the sweep comes down, clears the fallen pins, and lifts
      B3.sweep.position.y=a<240?.95-.86*(a/240):a<820?.09:.09+.86*Math.min(1,(a-820)/240);const push=a<240?0:Math.min(1,(a-240)/520);B3.sweep.position.z=-(SP.LEN-.5)-push*1.6;
      B3.pins.forEach((m,j)=>{if(!L.standing[j]||fall[j].fk<0||!m.visible)return;const z0=m.userData.z0;m.position.z=Math.min(z0,B3.sweep.position.z-.12);if(m.position.z<-(SP.LEN+1.3))m.visible=false;});
      B3.ball.visible=false;camSet();if(a>1080){B3.sweep.position.set(0,.95,-(SP.LEN-.5));B3.play=null;result();}}};}
function finish(quiet){const n=S.D.leaves.length,made=S.res.filter(r=>r.made).length,need=S.D.cfg.need,ok=made>=need,st=made===n?3:made>=need+1||(made>=need&&need===n-1)?2:ok?1:0;hud();place();
  const best=ls.get(G.P0+'best-'+S.lv,null);if(!S.prac&&(!best||made>best))ls.set(G.P0+'best-'+S.lv,made);if(!quiet)track('level_done',{level:S.lv,made});
  endCard({eyebrow:(S.prac?'Practice':G.LV.find(L=>L.n===S.lv).t)+' · #'+(DAY+1),title:made===n?'Clean sheet!':ok?'Lane read':'Tough lane',big:made+' / '+n,badge:ok?'⭐'.repeat(st)+' Spares':'Needed '+need,
    stats:[[fmt(S.secs),'Time'],[S.D.lane.oil.toFixed(1)+' m','Oil length'],[S.D.lane.burn>.05?(S.D.lane.side>0?'Right':'Left')+' side':'Even','Dry side']],note:'The oil ran '+S.D.lane.oil.toFixed(1)+' m'+(S.D.lane.burn>.05?', shorter on the '+(S.D.lane.side>0?'right':'left')+'.':'.')+' Past it the ball grips and hooks.',
    level:S.lv,putts:n-made,secs:S.secs,canPost:!S.prac&&!S.hint,again:'Practice lane'});if(ok&&!quiet&&!calm())confetti(60);}
function shareTxt(){const n=S.D.leaves.length,made=S.res.filter(r=>r.made).length;return `Spare 🎳 ${S.prac?'practice':'#'+(DAY+1)+' '+G.LV.find(L=>L.n===S.lv).t}\n${S.res.map(r=>r.made?'✅':'❌').join('')} ${made}/${n}\nRead the oil, pick up the spare. https://kiwisart.com/spare/`;}
function pullUI(d){const o=$('pov');if(!d){o.innerHTML='';return;}const r=$('cv').getBoundingClientRect(),b=S3D.toScreen(B3.spot,B3.st.cam,$('cv')),len=Math.min(d.len,d.max),pc=d.v?(d.v-6)/3:0,col=d.v?`hsl(${Math.round(120-pc*120)} 80% 45%)`:'#888';
  o.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);o.innerHTML=`<line x1="${b.x}" y1="${b.y}" x2="${b.x}" y2="${b.y+len}" stroke="${col}" stroke-width="6" stroke-linecap="round"/><circle cx="${b.x}" cy="${b.y+len}" r="17" fill="${col}" stroke="#141414" stroke-width="2"/><text x="${b.x}" y="${b.y+len+4}" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">${d.v?d.v.toFixed(1):''}</text>`;}
const clampX=x=>Math.max(-SP.HALF+SP.RB+.02,Math.min(SP.HALF-SP.RB-.02,Math.round(x/(SP.BOARD/2))*(SP.BOARD/2)));
function setX(x){S.x0=clampX(x);S.started=true;place();}function setAim(x){S.aim=Math.max(-SP.HALF+.04,Math.min(SP.HALF-.04,Math.round(x/(SP.BOARD/2))*(SP.BOARD/2)));S.started=true;place();}
function bind(cv){cv.addEventListener('pointerdown',()=>{if(B3&&B3.skip&&anim)B3.skip();});const pl=e=>S3D.pick(e,cv,B3.st.cam,new THREE.Vector3(0,0,0),new THREE.Vector3(0,1,0));
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play'||anim)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}const r=cv.getBoundingClientRect(),b=S3D.toScreen(B3.spot,B3.st.cam,cv),px=e.clientX-r.left,py=e.clientY-r.top;
    if(Math.hypot(px-b.x,py-b.y)<Math.max(48,r.width*.15))drag={m:'ball',x0:e.clientX,y0:e.clientY,bx:S.x0,max:Math.min(140,r.height*.4)};else{drag={m:'aim'};const h=pl(e);if(h)setAim(h.x*(4.57/Math.max(1,-h.z))*1+ (h.z<-2?0:0));}});
  cv.addEventListener('pointermove',e=>{if(!drag||!S||S.st!=='play')return;e.preventDefault();
    if(drag.m==='aim'){const h=pl(e);if(h&&h.z<-.5){const k=4.57/(-h.z);setAim(S.x0+(h.x-S.x0)*k);}return;}
    const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;if(drag.m==='ball'){if(Math.hypot(dx,dy)<10)return;drag.m=Math.abs(dx)>Math.abs(dy)?'move':'pull';}
    if(drag.m==='move'){const r=cv.getBoundingClientRect(),a=S3D.toScreen(W(-SP.HALF,0,0).setZ(.25),B3.st.cam,cv),c=S3D.toScreen(W(SP.HALF,0,0).setZ(.25),B3.st.cam,cv);setX(drag.bx+dx/(c.x-a.x)*SP.HALF*2);}
    else{drag.len=Math.max(0,dy);drag.v=drag.len<18?0:Math.round((6+Math.min(1,(drag.len-18)/(drag.max-18))*3)*10)/10;pullUI(drag);if(drag.v!==drag.av){drag.av=drag.v;arcDraw(drag.v);}}});
  const end=(e,c)=>{const d=drag;drag=null;pullUI(null);if(!d||c||!S||S.st!=='play')return;if(d.m==='pull'){if(d.v)roll(d.v);else setMsg('Pull back further, then let go to roll.');}else save();};
  cv.addEventListener('pointerup',e=>end(e,false));cv.addEventListener('pointercancel',e=>end(e,true));
  document.addEventListener('keydown',e=>{if(!S||S.st!=='play'||anim||isHome()||anyModal()||e.metaKey||e.ctrlKey)return;const k=e.key;if(k==='ArrowLeft'){setAim(S.aim-SP.BOARD);e.preventDefault();}else if(k==='ArrowRight'){setAim(S.aim+SP.BOARD);e.preventDefault();}else if(k==='a'||k==='A')setX(S.x0-SP.BOARD);else if(k==='d'||k==='D')setX(S.x0+SP.BOARD);else if(k==='Enter'){e.preventDefault();roll(7.4);}});}
$('hooks').innerHTML=HOOKS.map(h=>'<button type="button" data-h="'+h[0]+'" aria-label="'+h[2]+'" title="'+h[2]+'">'+h[1]+'</button>').join('');
document.querySelectorAll('#hooks button').forEach(b=>b.onclick=()=>{if(!S||S.st!=='play'||anim)return;S.hook=+b.dataset.h;S.started=true;hud();place();save();});
document.querySelectorAll('#ctl [data-mv]').forEach(b=>b.onclick=()=>{if(!S||S.st!=='play'||anim)return;const [k,d]=b.dataset.mv.split(',');if(k==='x')setX(S.x0+d*SP.BOARD);else setAim(S.aim+d*SP.BOARD);save();});
$('bRoll').onclick=()=>roll(7.4);
bindShell();homeTiles();
window.__g={get S(){return S;},get B3(){return B3;},SP,roll,setX,setAim,open:openLevel};
