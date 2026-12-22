/* Pin Round: the page. Nine greens played like golf: a long first putt, then putt from where the ball stops until it drops.
   The scene, golfer and ball handling below are the same code as Pin's (copied from the built page by the session that made this). */
G={P0:'kpnr1-',TABLE:'pinround_scores',LV:['easy','medium','hard','insane'].map(n=>({n,t:PR.CFG[n].t,sub:['Gentle greens · conditions shown','Grain, some days damp or windy','Bigger slopes · wind most days','Small cup · read everything'][['easy','medium','hard','insane'].indexOf(n)]})),
  sub:(L,sv)=>sv&&sv.st==='done'?sv.total+' putts ('+(sv.total-18>0?'+':'')+(sv.total-18)+')':sv&&sv.st==='play'?'In progress · hole '+((sv.hole||0)+1)+' of 9':'',
  fmtScore:p=>p+' putts',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{save();clearInterval(clock);SND.stopAll();},share:()=>shareTxt()};
const DEG=Math.PI/180,VIS=6,_gv=new THREE.Vector3();
let S=null,T3=null,anim=false,view='tv',contours=false,aim=0,pace=10,clock=null,busy=false;
function save(){if(S&&!S.prac)ls.set(keyOf(S.lv),{st:S.st,hole:S.hole,ball:S.ball,n:S.n,card:S.card,secs:S.secs,total:S.card.reduce((a,b)=>a+b,0)});}
function openLevel(lv,prac){const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=PR.day(seed,lv);
  S={lv,prac:!!prac,seed,D,hole:sv?Math.min(8,sv.hole||0):0,n:sv&&sv.n||0,card:sv&&sv.card||[],st:sv&&sv.st||'play',secs:sv&&sv.secs||0,last:null};S.p=D.holes[S.hole];S.ball=sv&&sv.ball&&S.st==='play'?sv.ball:S.p.start.slice();
  $('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();anim=false;busy=false;resetAim();hud();build();firstHow(G.P0);clearInterval(clock);clock=setInterval(()=>{if(S&&S.st==='play'&&S.started&&!document.hidden&&!isHome()&&!anyModal()){S.secs++;$('gTime').textContent=fmt(S.secs);}},1000);
  if(S.st==='done')setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);else say(holeLine());}
const dist=b=>Math.hypot(S.p.px-b[0],S.p.py-b[1]);
function resetAim(){aim=0;pace=Math.max(1,Math.round(dist(S.ball)*4)/4);}
function holeLine(){return 'Hole '+(S.hole+1)+': '+S.p.kind+' green. '+Math.round(dist(S.ball))+' ft to the pin.';}
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function hud(){const tot=S.card.reduce((a,b)=>a+b,0),play=S.st==='play';$('gTime').textContent=fmt(S.secs);$('gHole').textContent=Math.min(9,S.hole+1)+' / 9';$('gTot').textContent=tot+(play?S.n:0);$('gNeed').textContent=S.D.C.need;$('bRes').hidden=play;
  $('frames').innerHTML=S.D.holes.map((h,k)=>'<i class="'+(S.card[k]!=null?(S.card[k]<=2?'ok':'no'):k===S.hole&&play?'now':'')+'" title="'+esc(h.kind)+'">'+(S.card[k]!=null?S.card[k]:k+1)+'</i>').join('');
  const hm=S.D.hm,inf=S.D.C.info,dirW=a=>['→','↗','↑','↖','←','↙','↓','↘'][Math.round(((a%6.283+6.283)%6.283)/.785)%8];
  $('cond').textContent=inf===0?'Conditions: read the flag and your first putts':(hm.windy?'Wind '+(inf===2?(hm.GS>.26?'strong':'steady'):''):'Calm')+' · greens '+(inf===2?(hm.wet?'damp and slow':hm.SPD>1.12?'quick':'medium'):hm.wet?'damp':'dry');
  $('gChip').textContent=play?S.p.kind+' · putt '+(S.n+1)+' · '+Math.round(dist(S.ball))+' ft':'';$('aimTxt').textContent=(aim===0?'straight':Math.abs(aim).toFixed(2).replace(/\.?0+$/,'')+'° '+(aim>0?'left':'right'))+' · '+pace.toFixed(2).replace(/\.?0+$/,'')+' ft';
  document.querySelectorAll('#ctl button').forEach(b=>b.disabled=!play||anim||busy);}
/* ---------- scene (Pin's own code) ---------- */
function hgt(x,y){return PN.h(S.p,x,y)*VIS;}
function V(x,y,lift){return new THREE.Vector3(x,hgt(x,y)+(lift||0),-y);}
function setBall(x,y,drop){if(T3.bl){const dx=x-T3.bl[0],dz=-(y-T3.bl[1]),d=Math.hypot(dx,dz);if(d>1e-4&&d<3)T3.ball.rotateOnWorldAxis(_gv.set(dz/d,0,-dx/d),d/.2);}T3.bl=[x,y];T3.ball.position.copy(V(x,y,0.2-(drop||0)));T3.shadow.visible=!drop;T3.shadow.position.copy(V(x,y,0.04));}
function greenMesh(){const p=S.p,M=1.28,n=110,ax=p.rx*M,ay=p.ry*M,pos=[],col=[],idx=[],uvs=[],id=new Map();const c=new THREE.Color();
  const ca=Math.cos(p.ga),sa=Math.sin(p.ga),hasGrain=S.D.hm.GS>0&&!S.D.hm.windy;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=-ax+2*ax*i/n,y=-ay+2*ay*j/n,e=(x/p.rx)**2+(y/p.ry)**2;if(e>M*M+0.15)continue;
    id.set(j*(n+1)+i,pos.length/3);const z=PN.h(p,x,y);pos.push(x,z*VIS,-y);uvs.push(x/7,y/7);
    if(e<=1){const band=Math.floor((-x*sa+y*ca)/4.5)&1;c.setHSL(0.31,0.45,band?0.40:0.45);}else c.setHSL(0.30,0.42,0.30);
    if(contours){const zz=Math.max(-1,Math.min(1,z*1.5));c.offsetHSL(-.07*zz,0,.11*zz);const f=((z*40)%1+1)%1;if(f<0.1)c.offsetHSL(0,0,-0.17);}
    col.push(c.r,c.g,c.b);}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=id.get(j*(n+1)+i),b=id.get(j*(n+1)+i+1),d=id.get((j+1)*(n+1)+i),e=id.get((j+1)*(n+1)+i+1);if([a,b,d,e].some(v=>v===undefined))continue;idx.push(a,d,b,b,d,e);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.92,map:T3.turf||null}));m.receiveShadow=true;m.castShadow=true;T3.green=m;T3.scene.add(m);
  if(contours){const pts=[];for(let x=-p.rx;x<=p.rx;x+=5)for(let y=-p.ry;y<=p.ry;y+=5){if((x/p.rx)**2+(y/p.ry)**2>0.9)continue;const e=.5,gx=(PN.h(p,x+e,y)-PN.h(p,x-e,y))/(2*e),gy=(PN.h(p,x,y+e)-PN.h(p,x,y-e))/(2*e),gm=Math.hypot(gx,gy);if(gm<.004)continue;const L=Math.min(2.1,.5+gm*55),ux=-gx/gm,uy=-gy/gm,tip=[x+ux*L,y+uy*L];
      pts.push(V(x,y,.14),V(tip[0],tip[1],.14));for(const s of [-1,1])pts.push(V(tip[0],tip[1],.14),V(tip[0]-ux*.6+s*-uy*.38,tip[1]-uy*.6+s*ux*.38,.14));}
    T3.scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x0d2b6b,transparent:true,opacity:.85})));}
  // grain chevrons along the mowing direction
  if(hasGrain){const pts=[];for(let x=-p.rx;x<=p.rx;x+=7)for(let y=-p.ry;y<=p.ry;y+=7){if((x/p.rx)**2+(y/p.ry)**2>0.8)continue;const L=1.1,W=0.7;
      const tip=[x+L*ca,y+L*sa],l=[x-L*ca-W*sa,y-L*sa+W*ca],r=[x-L*ca+W*sa,y-L*sa-W*ca];for(const q of [l,r]){pts.push(V(q[0],q[1],0.1),V(tip[0],tip[1],0.1));}}
    const lg=new THREE.BufferGeometry().setFromPoints(pts);T3.scene.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xe8f5d0,transparent:true,opacity:.32})));}}
function flag(){const p=S.p,base=V(p.px,p.py,0);const cup=new THREE.Mesh(new THREE.CircleGeometry(p.cup,32),new THREE.MeshBasicMaterial({color:0x1d2a17}));cup.rotation.x=-Math.PI/2;cup.position.copy(base);cup.position.y+=0.05;T3.scene.add(cup);const rim=new THREE.Mesh(new THREE.RingGeometry(p.cup,p.cup+0.06,32),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}));rim.rotation.x=-Math.PI/2;rim.position.copy(cup.position);rim.position.y+=0.01;T3.scene.add(rim);
  const st=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,9,8),new THREE.MeshStandardMaterial({color:0xf4f1e6}));st.position.set(base.x,base.y+4.5,base.z);st.castShadow=true;T3.scene.add(st);
  const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(3.2,-0.9);sh.lineTo(0,-1.9);sh.lineTo(0,0);const fl=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({color:0xff6b4a,side:THREE.DoubleSide}));
  fl.position.set(base.x+0.08,base.y+9,base.z);fl.castShadow=true;T3.scene.add(fl);T3.flag=fl;}
function ribbon(path,color,w,dash,op){const pos=[],idx=[];let k=0;
  for(let i=0;i<path.length-1;i++){if(dash&&Math.floor(i/2)%2)continue;const [x0,y0]=path[i],[x1,y1]=path[i+1],dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L*w,ny=dx/L*w;
    for(const [x,y] of [[x0+nx,y0+ny],[x0-nx,y0-ny],[x1+nx,y1+ny],[x1-nx,y1-ny]]){const v=V(x,y,0.12);pos.push(v.x,v.y,v.z);}idx.push(k,k+1,k+2,k+1,k+3,k+2);k+=4;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
  return new THREE.Mesh(g,new THREE.MeshBasicMaterial({color,transparent:op<1,opacity:op,side:THREE.DoubleSide,depthWrite:false}));}
function flatPath(b,a,P){const ang=PN.aimAt(S.p,b)+a*DEG,out=[],n=Math.max(8,Math.round(P/0.7));for(let i=0;i<=n;i++)out.push([b[0]+P*i/n*Math.cos(ang),b[1]+P*i/n*Math.sin(ang)]);return out;}
function camFor(b){const p=S.p,c=T3.cam,dx=p.px-b[0],dy=p.py-b[1],d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,mid=[(p.px+b[0])/2,(p.py+b[1])/2];
  if(view==='behind'){const e=V(b[0]-ux*9+uy*2.6,b[1]-uy*9-ux*2.6,4.4);c.position.copy(e);c.lookAt(V(b[0]+ux*d*0.6,b[1]+uy*d*0.6,-0.5));}
  else if(view==='read'){const e=V(b[0]-ux*5.5+uy*.9,b[1]-uy*5.5-ux*.9,1.25);c.position.copy(e);c.lookAt(V(p.px,p.py,.4));}
  else if(view==='top'){const R=Math.max(p.rx,p.ry);c.position.copy(V(p.px*0.3,p.py*0.3,R*2.5));c.position.z+=0.01;c.up.set(ux,0,-uy);c.lookAt(V(p.px*0.3,p.py*0.3,0));c.up.set(0,1,0);return;}
  else{const s=-uy,t=ux;const e=V(mid[0]-ux*(d*0.75+9)+s*(d*0.45+5),mid[1]-uy*(d*0.75+9)+t*(d*0.45+5),d*0.45+11);c.position.copy(e);c.lookAt(V(mid[0]+ux*2,mid[1]+uy*2,0));}
  c.up.set(0,1,0);}
function clearLines(){while(T3.lines.children.length){const m=T3.lines.children.pop();m.geometry.dispose();m.material.dispose();}}
function dropIn(path,ex,ey,done,slow){let q=path[Math.max(0,path.length-2)],k=path.length-2;while(k>0&&Math.hypot(q[0]-ex,q[1]-ey)<.05){k--;q=path[k];}let dx=ex-q[0],dy=ey-q[1];const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;const c=(S.p.cup||.3),x0=ex-dx*c*.9,y0=ey-dy*c*.9,T=(slow?2.2:1)*430,d0=performance.now();
  const f=()=>{const t=Math.min(1,(performance.now()-d0)/T),fw=t<.55?t/.55:1-.28*Math.sin((t-.55)/.45*Math.PI),s=-c*.9+fw*c*1.25,drop=Math.min(.62,t*t*1.9)-(t>.6?.06*Math.sin((t-.6)/.4*Math.PI):0);setBall(ex+dx*s*.75,ey+dy*s*.75,drop);T3.dirty=true;if(t<1)requestAnimationFrame(f);else{setBall(ex,ey,.58);done();}};requestAnimationFrame(f);}
function pinWorld(sc){const p=S.p,T=THREE,seed=Math.round(Math.abs(p.px*977+p.py*131+p.rx*53))+3,R=S3D.rng(seed),RM=Math.max(p.rx,p.ry),M=1.26;
  const az=-150+R()*120;S3D.atmos(sc,{r:T3.r},{az,el:20+R()*8,at:[0,0,0],box:RM*1.7,ground:0x3f7a35,seed,fogNear:600,fogFar:3200,sunPower:2.7,map:2048});
  // rough: a skirt that leaves the edge of the green at the green's own height and settles to level ground
  const turf=S3D.tex(256,256,(x,W,H)=>{x.fillStyle='#ffffff';x.fillRect(0,0,W,H);S3D.noise(x,W,H,9000,['rgba(0,0,0,.10)','rgba(255,255,255,.12)','rgba(40,70,20,.10)'],1.6,seed);S3D.noise(x,W,H,160,['rgba(0,0,0,.05)','rgba(255,255,255,.05)'],9,seed+2);},[1,1]);turf.wrapS=turf.wrapT=T.RepeatWrapping;T3.turf=turf;
  const rim=a=>hgt(p.rx*M*Math.cos(a),p.ry*M*Math.sin(a));let h0=0;for(let i=0;i<32;i++)h0+=rim(i/32*6.283)/32;T3.h0=h0;
  const FS=[1.24,1.5,2,3,5,9,30],NA=72,pos=[],col=[],uv=[],idx=[],c=new T.Color();
  for(let i=0;i<=NA;i++){const a=i/NA*6.283,hr=rim(a);FS.forEach((f,j)=>{const t=Math.min(1,(f-1.24)/2.2),e=t*t*(3-2*t),x=p.rx*f*Math.cos(a),y=p.ry*f*Math.sin(a);pos.push(x,hr+(h0-.35-hr)*e-(j?0:.05),-y);uv.push(x/9,y/9);c.setHSL(.29+.02*Math.sin(a*5+j),.42,.24+.05*Math.min(1,t*1.4)+.02*Math.sin(a*9+j*2));col.push(c.r,c.g,c.b);if(i&&j){const A=(i-1)*FS.length+j-1,B=A+1,C=i*FS.length+j-1,D=C+1;idx.push(A,C,B,B,C,D);}});}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const rough=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,map:turf,roughness:1,side:T.DoubleSide}));rough.receiveShadow=true;sc.add(rough);
  // bunkers beside the green, and a fairway running away from it
  const sand=new T.MeshStandardMaterial({color:0xe9d8a8,roughness:1}),lip=new T.MeshStandardMaterial({color:0x2f6b2c,roughness:1});
  for(let i=0;i<3;i++){const a=R()*6.283,f=1.55+R()*.25,x=p.rx*f*Math.cos(a),y=p.ry*f*Math.sin(a),t=Math.min(1,(f-1.24)/2.2),e=t*t*(3-2*t),yy=rim(a)+(h0-.35-rim(a))*e,w=5+R()*5,d=3.5+R()*3;
    const b=new T.Mesh(new T.CircleGeometry(1,28),sand);b.rotation.x=-Math.PI/2;b.rotation.z=a+1.57;b.scale.set(w,d,1);b.position.set(x,yy+.08,-y);b.receiveShadow=true;sc.add(b);const l=new T.Mesh(new T.RingGeometry(1,1.12,28),lip);l.rotation.x=-Math.PI/2;l.rotation.z=a+1.57;l.scale.set(w,d,1);l.position.set(x,yy+.1,-y);sc.add(l);}
  {const a=R()*6.283,fw=new T.Mesh(new T.PlaneGeometry(RM*1.5,RM*9),new T.MeshStandardMaterial({color:0x5fae4e,map:turf,roughness:1}));fw.rotation.x=-Math.PI/2;fw.rotation.z=a;fw.position.set(Math.sin(-a)*RM*6.4,h0-.3,-Math.cos(a)*RM*6.4);fw.receiveShadow=true;sc.add(fw);}
  for(let i=0;i<46;i++){const a=R()*6.283,rr=RM*(2.7+R()*R()*7),t=S3D.fir(22+R()*26,i,false);t.position.set(Math.cos(a)*rr,h0-.8,Math.sin(a)*rr);sc.add(t);}
  sc.add(S3D.mountains({seed,r:2600,depth:1500,h:420,a0:-3.15,a1:3.15,n:150,base:h0-60,snow:3,rock:0x5b8f4e,rock2:0x3f7040,wood:0x2f5a33}));}
function golfer(){const T=THREE,h=5.9,p=S3D.person({h,shirt:0xd62828,hoops:0xb81f1f,collar:0xffffff,shorts:0x23324a,long:true,sleeves:'short',boots:0xf4f4f0,cap:0xf4f4f0,gloves:null,seed:5}),u=p.userData;
  u.hipL.rotation.set(-.42,0,-.12);u.hipR.rotation.set(-.42,0,.12);u.kneeL.rotation.x=.45;u.kneeR.rotation.x=.45;u.spine.rotation.set(-.62,0,0);u.head.rotation.set(-.3,0,0);S3D.plant(p);
  const piv=new T.Group();piv.position.set(.27,2.95,-1.2);const tilt=new T.Group();tilt.rotation.x=.2;piv.add(tilt);const steel=S3D.std(0xcfd6de,{roughness:.3,metalness:.8});
  tilt.add(S3D.cyl(.035,.03,2.85,steel,0,-1.425,0,8));tilt.add(S3D.cyl(.05,.05,.8,S3D.std(0x20242c,{roughness:.9}),0,-.4,0,8));{const hd=new T.Group();hd.position.set(0,-2.86,0);hd.rotation.x=-.2;hd.add(S3D.box(.13,.1,.46,steel,0,0,-.12));hd.add(S3D.box(.012,.085,.4,S3D.std(0x20242c,{roughness:.6}),-.068,0,-.12));hd.add(S3D.box(.1,.012,.02,S3D.std(0xffffff,{roughness:.5}),0,.052,-.12));tilt.add(hd);}p.add(piv);
  p.traverse(o=>{if(o.isMesh&&o!==p.children[0])o.castShadow=true;});T3.scene.add(p);T3.golf={p,piv,s:0};}
function golfAt(b,ang,sw){const G=T3.golf;if(!G)return;const tx=Math.cos(ang),tz=-Math.sin(ang),th=Math.atan2(tz,-tx),fx=-tz,fz=tx,B=V(b[0],b[1],0),p=G.p;p.visible=view!=='read';p.rotation.y=th;p.position.set(B.x-fx*1.8,B.y,B.z-fz*1.8);G.piv.rotation.z=sw||0;
  G.piv.updateMatrix();const tl=G.piv.children[0];tl.updateMatrix();const pt=y=>_gv.set(0,y,0).applyMatrix4(tl.matrix).applyMatrix4(G.piv.matrix).clone();S3D.reach(p,'L',pt(-.22),new THREE.Vector3(-.6,-.6,.5));S3D.reach(p,'R',pt(-.6),new THREE.Vector3(.6,-.6,.5));p.userData.spine.rotation.y=(sw||0)*.25;T3.dirty=true;}
function stroke(b,ang,P,go){if(!T3.golf||view==='top'){SND.tone({f:1500,d:.03,g:.2,type:'triangle'});SND.noise({f:2400,q:1.2,d:.04,g:.2});go();return;}anim=true;const t0=performance.now(),back=Math.min(.42,.13+P*.006),TB=340+P*3,TF=130;let hit=false;
  const f=()=>{const t=performance.now()-t0;let sw;if(t<TB){const g=t/TB;sw=back*g*g*(3-2*g);}else if(t<TB+TF){sw=back*(1-(t-TB)/TF);}else{const g=Math.min(1,(t-TB-TF)/260);sw=-(back*.9)*(1-(1-g)*(1-g));}
    golfAt(b,ang,sw);if(!hit&&t>=TB+TF){hit=true;SND.tone({f:1500,d:.03,g:.2,type:'triangle'});SND.noise({f:2400,q:1.2,d:.04,g:.2});go();}if(t<TB+TF+270)requestAnimationFrame(f);};requestAnimationFrame(f);}
function sizeCanvas(){const w=Math.max(260,Math.min(document.documentElement.clientWidth-16,420)-4),cv=$('cv');let h=Math.round(w*.92);try{const top=cv.getBoundingClientRect().top+window.scrollY,below=($('msg').offsetHeight||22)+$('ctl').offsetHeight+26;h=Math.max(210,Math.min(Math.round(w*1.05),Math.min(window.innerHeight,window.visualViewport?window.visualViewport.height:1e9)-top-below));}catch(e){}return [w,h];}
function build(){const cv=$('cv'),[w,h]=sizeCanvas();
  if(!T3){const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.02;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;T3={r,dirty:true};
    const loop=()=>{requestAnimationFrame(loop);if(isHome()||document.hidden)return;if((T3.dirty||anim)&&T3.scene&&T3.cam){T3.dirty=false;if(T3.flag){const n=performance.now(),hm=S.D.hm;T3.flag.rotation.y=(hm.windy?hm.wa:.4)+Math.sin(n/420)*(hm.windy?.25:.06);T3.flag.scale.x=hm.windy?1:.55;}T3.r.render(T3.scene,T3.cam);}};loop();bindInput(cv);
    window.addEventListener('resize',()=>{if(S&&T3&&!anim){build();}});}
  T3.r.setSize(w,h,true);T3.w=w;T3.h=h;const old=T3.scene;if(old)old.traverse(o=>{if(o.geometry)o.geometry.dispose();});
  const sc=new THREE.Scene();T3.scene=sc;pinWorld(sc);T3.cam=new THREE.PerspectiveCamera(42,w/h,0.5,6000);
  greenMesh();flag();golfer();T3.lines=new THREE.Group();sc.add(T3.lines);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(0.2,20,14),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35}));ball.castShadow=true;T3.ball=ball;T3.bl=null;sc.add(ball);
  const sh=new THREE.Mesh(new THREE.CircleGeometry(0.26,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.1}));sh.rotation.x=-Math.PI/2;T3.shadow=sh;sc.add(sh);
  const tg=new THREE.Mesh(new THREE.RingGeometry(0.5,0.75,28),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}));tg.rotation.x=-Math.PI/2;T3.tgt=tg;sc.add(tg);render();}
function render(){if(!T3||!T3.scene)return;clearLines();const b=S.ball,play=S.st==='play';
  if(S.last){T3.lines.add(ribbon(S.last.path,0xffd23f,.13,false,.75));T3.lines.add(ribbon(S.last.flat,0xffffff,.09,true,.45));}
  if(play){const fp=flatPath(b,aim,pace);T3.lines.add(ribbon(fp,0xffffff,.13,true,.95));const e=fp[fp.length-1];T3.tgt.visible=true;T3.tgt.position.copy(V(e[0],e[1],.13));T3.bl=null;setBall(b[0],b[1]);golfAt(b,PN.aimAt(S.p,b)+aim*DEG,0);camFor(b);}
  else{T3.tgt.visible=false;if(T3.golf)T3.golf.p.visible=false;T3.bl=null;setBall(S.p.px,S.p.py,.58);camFor(S.p.start);}
  T3.dirty=true;hud();}
function bindInput(cv){const drag=e=>{if(!S||S.st!=='play'||anim||busy)return;const h=S3D.pick(e,cv,T3.cam,new THREE.Vector3(0,hgt(S.p.px,S.p.py),0),new THREE.Vector3(0,1,0));if(!h)return;const b=S.ball,dx=h.x-b[0],dy=-h.z-b[1],d=Math.hypot(dx,dy);if(d<1)return;
    let a=(Math.atan2(dy,dx)-PN.aimAt(S.p,b))/DEG;while(a>180)a-=360;while(a<-180)a+=360;aim=Math.max(-60,Math.min(60,Math.round(a*4)/4));pace=Math.max(1,Math.min(95,Math.round(d*4)/4));S.started=true;render();};
  let down=false;cv.addEventListener('pointerdown',e=>{if(T3.skip){T3.skip();return;}down=true;try{cv.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();drag(e);});cv.addEventListener('pointermove',e=>{if(down){e.preventDefault();drag(e);}});['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>{down=false;}));
  document.addEventListener('keydown',e=>{if(!S||S.st!=='play'||anim||busy||isHome()||anyModal()||e.metaKey||e.ctrlKey)return;const k=e.key;if(k==='ArrowLeft')nudge('a',.25);else if(k==='ArrowRight')nudge('a',-.25);else if(k==='ArrowUp')nudge('p',.5);else if(k==='ArrowDown')nudge('p',-.5);else if(k==='Enter'||k===' ')putt();else return;e.preventDefault();});}
function nudge(k,d){if(!S||S.st!=='play'||anim||busy)return;if(k==='a')aim=Math.max(-60,Math.min(60,aim+d));else pace=Math.max(1,Math.min(95,pace+d));S.started=true;render();}
function rollAnim(path,holed,after){anim=true;let k0=-1;const n=path.length,t0=performance.now();
  const step=()=>{if(!S){anim=false;return;}const k=Math.min(n-1,Math.floor((performance.now()-t0)/1000*40*1.6)),[x,y]=path[k];if(k!==k0){k0=k;const q=path[Math.max(0,k-1)],sp=Math.hypot(x-q[0],y-q[1]);SND.loop('roll',k<n-1&&sp>.004?{f:520+sp*900,q:.6,g:Math.min(.09,sp*.5)}:null);setBall(x,y);if(T3.trail)T3.lines.remove(T3.trail);T3.trail=ribbon(path.slice(0,k+1),0xffd23f,.16,false,.95);T3.lines.add(T3.trail);}
    if(k<n-1){requestAnimationFrame(step);return;}T3.trail=null;SND.loop('roll',null);
    if(holed){SND.tone({f:420,f2:300,d:.09,g:.3});SND.tone({f:520,f2:360,d:.08,g:.22,at:.09});SND.noise({f:900,q:.8,d:.12,g:.2,at:.02});SND.chime();dropIn(path,S.p.px,S.p.py,()=>{anim=false;after();});}else{anim=false;after();}};requestAnimationFrame(step);}
function putt(){if(!S||S.st!=='play'||anim||busy)return;S.started=true;const b=S.ball.slice(),ang=PN.aimAt(S.p,b)+aim*DEG,P=pace,d0=dist(b),r=PR.putt(S.D,S.hole,b,ang,P),fl=flatPath(b,aim,P);clearLines();T3.lines.add(ribbon(fl,0xffffff,.1,true,.8));T3.tgt.visible=false;hud();
  // the putt counts from here
  S.n++;const holed=r.res==='in',pick=!holed&&S.n>=PR.MAXP,h0=S.hole;if(holed||pick){S.card.push(S.n+(pick?1:0));S.n=0;S.hole++;if(S.hole>=9){S.st='done';S.hole=8;}else{S.ball=S.D.holes[S.hole].start.slice();}}else S.ball=[r.x,r.y];save();if(S.st==='done'&&!S.prac)dayDone();
  const p0=S.D.holes[h0];stroke(b,ang,P,()=>rollAnim(r.path,holed,()=>{S.last={path:r.path,flat:fl};busy=true;const sc=S.card[h0];
    if(holed){$('big').textContent=sc===1?'Holed it!':sc===2?'Two putts':sc+' putts';$('big').className='g3big on'+(sc<=2?'':' no');if(sc===1&&!calm())confetti(40);say((sc===1?'One putt from '+Math.round(d0)+' ft. ':sc===2?'Down in two. ':'Down in '+sc+'. ')+(sc>=3?'That is a three-putt: get the first one closer.':''),sc<=2?'good':'');}
    else if(pick){$('big').textContent='Picked up';$('big').className='g3big on no';say('Six putts and still out: picked up for '+sc+'.','warn');}
    else{const e=[r.x-p0.px,r.y-p0.py],u=[Math.cos(PN.aimAt(p0,b)),Math.sin(PN.aimAt(p0,b))],al=e[0]*u[0]+e[1]*u[1],sd=-e[0]*u[1]+e[1]*u[0],left=Math.hypot(e[0],e[1]);
      say((r.off?'It ran off the green and was brought back to the edge. ':'')+(Math.abs(al)<.75?'Pin high':Math.round(Math.abs(al))+' ft '+(al<0?'short':'past'))+(Math.abs(sd)>=.75?', '+Math.round(Math.abs(sd))+' ft '+(sd>0?'left':'right'):'')+'. '+Math.round(left)+' ft left.'+(S.n===1&&left>d0*.5?' The green is '+(al<0?'slower':'quicker')+' than it looks.':''),left<3?'good':'');}
    const go=()=>{busy=false;$('big').className='g3big';if(S.st==='done'){S.p=S.D.holes[8];render();finish(false);return;}if(holed||pick){S.p=S.D.holes[S.hole];S.last=null;resetAim();hud();build();say(holeLine());}else{resetAim();render();}};
    if(holed||pick)setTimeout(go,1500);else go();}));}
function finish(quiet){const tot=S.card.reduce((a,b)=>a+b,0),need=S.D.C.need,ok=tot<=need,ones=S.card.filter(c=>c===1).length,threes=S.card.filter(c=>c>=3).length,hm=S.D.hm;hud();if(!quiet){track('level_done',{level:S.lv,putts:tot});if(ok&&!calm())confetti(70);}
  endCard({eyebrow:(S.prac?'Practice · ':'')+S.D.C.t+' · #'+(DAY+1),title:tot<=18?'Under the card!':ok?'A tidy round':'Over the mark',big:String(tot),badge:(tot-18===0?'Level par':(tot-18>0?'+':'')+(tot-18)+' to par')+' · target '+need,
    stats:[[String(ones),'One-putts'],[String(threes),'Three-putts'],[fmt(S.secs),'Time']],note:'Today: greens '+(hm.wet?'damp and slow':hm.SPD>1.12?'quick':'medium pace')+', slopes took '+(hm.K>1.08?'more than':hm.K<.94?'less than':'about as much as')+' they looked'+(hm.windy?', and the wind pushed every putt the way the flag blew.':'.'),level:S.lv,putts:tot,secs:Math.max(20,S.secs),canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const tot=S.card.reduce((a,b)=>a+b,0);return `Pin Round ⛳ ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${S.card.map(c=>c===1?'🟢':c===2?'⚪':'🔴').join('')} ${tot} putts (${tot-18>0?'+':''}${tot-18})\nNine greens, one hidden set of conditions. https://kiwisart.com/pinround/`;}
document.querySelectorAll('#views [data-v]').forEach(bt=>bt.onclick=()=>{view=bt.dataset.v;document.querySelectorAll('#views [data-v]').forEach(o=>o.classList.toggle('on',o===bt));if(S&&T3&&!anim)render();});
$('bCont').onclick=()=>{contours=!contours;$('bCont').setAttribute('aria-pressed',contours);if(S&&T3&&!anim)build();};
document.querySelectorAll('#ctl [data-n]').forEach(b=>{const [k,d]=b.dataset.n.split(',');b.onclick=()=>nudge(k,+d);});$('bPutt').onclick=putt;
bindShell();homeTiles();
window.__g={get S(){return S;},get T3(){return T3;},PR,PN,putt,nudge,set(a,p){aim=a;pace=p;render();},get anim(){return anim||busy;},open:openLevel};
