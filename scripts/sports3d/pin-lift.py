#!/usr/bin/env python3
"""Pin: a real setting and a golfer. Switches the page to the shared 3D bundle and kit, then adds a sky, low sun with
shadows (so the slopes read without the Contours button), textured turf, rough, bunkers, trees and hills, a putting
golfer who makes the stroke, a rolling ball, sound, a low "Read" view and a clearer contour view with fall-line arrows.
The putting model, the daily greens and scoring are not touched. Run after any rebuild of pin/index.html; safe twice.
usage: python3 scripts/sports3d/pin-lift.py <repo root>"""
import sys,os,re
root=sys.argv[1];f=os.path.join(root,'pin','index.html');s=open(f,encoding='utf-8').read()
if 'pinWorld(' in s: print('pin already lifted');sys.exit(0)
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]);s=s.replace(a,b)
shell=open(os.path.join(root,'scripts','sports3d','shell.js'),encoding='utf-8').read()
snd=shell[shell.index("const SND=(()=>"):shell.index("document.addEventListener('visibilitychange',()=>{if(document.hidden)SND.stopAll();});")]
rep('<script src="three-pin.js"></script>','<script src="/games/three-sport.js?v=2"></script><script src="/games/s3d.js?v=12"></script>')
rep('<canvas id="pcv" aria-label="The green. Drag on it to aim."></canvas>','<canvas id="pcv" aria-label="The green. Drag on it to aim."></canvas><button class="psnd" id="bSnd" type="button" aria-label="Sound" title="Sound">🔊</button>')
rep('<button type="button" data-v="top">Top</button>','<button type="button" data-v="top">Top</button><button type="button" data-v="read">Read</button>')
rep('</head>','<style>.psnd{position:absolute;left:6px;bottom:6px;width:32px;height:32px;border-radius:50%;border:2px solid #141414;background:rgba(255,255,255,.9);font-size:14px;line-height:1;padding:0;cursor:pointer;z-index:3}.pviews button{padding-left:8px;padding-right:8px}</style>\n</head>')
WORLD=r'''
/* ---------- the hole around the green, the golfer, and sound ---------- */
'''+snd+r'''
document.addEventListener('visibilitychange',()=>{if(document.hidden)SND.stopAll();});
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
/* a golfer over the ball, side-on to the line, with a putter that swings like a pendulum */
function golfer(){const T=THREE,h=5.9,p=S3D.person({h,shirt:0xd62828,hoops:0xb81f1f,collar:0xffffff,shorts:0x23324a,long:true,sleeves:'short',boots:0xf4f4f0,cap:0xf4f4f0,gloves:null,seed:5}),u=p.userData;
  u.hipL.rotation.set(-.42,0,-.12);u.hipR.rotation.set(-.42,0,.12);u.kneeL.rotation.x=.45;u.kneeR.rotation.x=.45;u.spine.rotation.set(-.62,0,0);u.head.rotation.set(-.3,0,0);S3D.plant(p);
  const piv=new T.Group();piv.position.set(.27,2.95,-1.2);const tilt=new T.Group();tilt.rotation.x=.2;piv.add(tilt);const steel=S3D.std(0xcfd6de,{roughness:.3,metalness:.8});
  tilt.add(S3D.cyl(.035,.03,2.85,steel,0,-1.425,0,8));tilt.add(S3D.cyl(.05,.05,.8,S3D.std(0x20242c,{roughness:.9}),0,-.4,0,8));{const hd=new T.Group();hd.position.set(0,-2.86,0);hd.rotation.x=-.2;hd.add(S3D.box(.13,.1,.46,steel,0,0,-.12));hd.add(S3D.box(.012,.085,.4,S3D.std(0x20242c,{roughness:.6}),-.068,0,-.12));hd.add(S3D.box(.1,.012,.02,S3D.std(0xffffff,{roughness:.5}),0,.052,-.12));tilt.add(hd);}p.add(piv);
  p.traverse(o=>{if(o.isMesh&&o!==p.children[0])o.castShadow=true;});T3.scene.add(p);T3.golf={p,piv,s:0};}
const _gv=new THREE.Vector3();
function golfAt(b,ang,sw){const G=T3.golf;if(!G)return;const tx=Math.cos(ang),tz=-Math.sin(ang),th=Math.atan2(tz,-tx),fx=-tz,fz=tx,B=V(b[0],b[1],0),p=G.p;p.visible=view!=='read';p.rotation.y=th;p.position.set(B.x-fx*1.8,B.y,B.z-fz*1.8);G.piv.rotation.z=sw||0;
  G.piv.updateMatrix();const tl=G.piv.children[0];tl.updateMatrix();const pt=y=>_gv.set(0,y,0).applyMatrix4(tl.matrix).applyMatrix4(G.piv.matrix).clone();S3D.reach(p,'L',pt(-.22),new THREE.Vector3(-.6,-.6,.5));S3D.reach(p,'R',pt(-.6),new THREE.Vector3(.6,-.6,.5));p.userData.spine.rotation.y=(sw||0)*.25;T3.dirty=true;}
/* back, through, and on: the ball leaves as the putter reaches it */
function stroke(b,ang,P,go){if(!T3.golf||view==='top'){SND.tone({f:1500,d:.03,g:.2,type:'triangle'});SND.noise({f:2400,q:1.2,d:.04,g:.2});go();return;}anim=true;const t0=performance.now(),back=Math.min(.42,.13+P*.006),TB=340+P*3,TF=130;let hit=false;
  const f=()=>{const t=performance.now()-t0;let sw;if(t<TB){const g=t/TB;sw=back*g*g*(3-2*g);}else if(t<TB+TF){sw=back*(1-(t-TB)/TF);}else{const g=Math.min(1,(t-TB-TF)/260);sw=-(back*.9)*(1-(1-g)*(1-g));}
    golfAt(b,ang,sw);if(!hit&&t>=TB+TF){hit=true;SND.tone({f:1500,d:.03,g:.2,type:'triangle'});SND.noise({f:2400,q:1.2,d:.04,g:.2});go();}if(t<TB+TF+270)requestAnimationFrame(f);};requestAnimationFrame(f);}
'''
rep("/* ---------- 3D scene ---------- */","/* ---------- 3D scene ---------- */"+WORLD)
# renderer: filmic tone mapping and shadows; the flag moves while anything is drawing
rep("if(!T3){const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});","if(!T3){let r=null;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});}catch(e){$('pnote').textContent='This game needs 3D graphics, which this browser could not start. Try another browser or device.';return;}")
rep("r.setPixelRatio(Math.min(devicePixelRatio||1,2));T3={r,dirty:true};","r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.02;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;T3={r,dirty:true};{const sb=$('bSnd'),show=()=>{sb.textContent=SND.on?'🔊':'🔇';};show();sb.onclick=e=>{e.stopPropagation();SND.set(!SND.on);show();};sb.addEventListener('pointerdown',e=>e.stopPropagation());}")
rep("if((T3.dirty||anim)&&T3.scene&&T3.cam){T3.dirty=false;T3.r.render(T3.scene,T3.cam);}","if((T3.dirty||anim)&&T3.scene&&T3.cam){T3.dirty=false;if(T3.flag){const n=performance.now();T3.flag.rotation.y=Math.sin(n/420)*.22+Math.sin(n/170)*.06;}T3.r.render(T3.scene,T3.cam);}")
rep("const sc=new THREE.Scene();sc.background=new THREE.Color(0x2f6b33);T3.scene=sc;\n  sc.add(new THREE.HemisphereLight(0xffffff,0x35502c,1.6));const dl=new THREE.DirectionalLight(0xffffff,1.6);dl.position.set(-40,60,30);sc.add(dl);","const sc=new THREE.Scene();T3.scene=sc;pinWorld(sc);")
rep("T3.cam=new THREE.PerspectiveCamera(42,w/h,0.5,600);","T3.cam=new THREE.PerspectiveCamera(42,w/h,0.5,6000);")
rep("greenMesh();flag();T3.lines=new THREE.Group();sc.add(T3.lines);","greenMesh();flag();golfer();T3.lines=new THREE.Group();sc.add(T3.lines);")
rep("new THREE.MeshStandardMaterial({color:0xffffff,roughness:.45}));T3.ball=ball;sc.add(ball);","new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35,map:S3D.tex(64,32,(x,W,H)=>{x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='rgba(120,130,140,.35)';for(let i=0;i<60;i++){x.beginPath();x.arc((i*37)%W,(i*23)%H,1.6,0,7);x.fill();}x.fillStyle='#c62d22';x.fillRect(0,H*.47,W*.3,H*.06);})}));ball.castShadow=true;T3.ball=ball;T3.bl=null;sc.add(ball);")
rep("new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28}));sh.rotation.x=-Math.PI/2;T3.shadow=sh;","new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.1}));sh.rotation.x=-Math.PI/2;T3.shadow=sh;")
# the ball turns as it rolls
rep("function setBall(x,y,drop){T3.ball.position.copy(V(x,y,0.2-(drop||0)));","function setBall(x,y,drop){if(T3.bl){const dx=x-T3.bl[0],dz=-(y-T3.bl[1]),d=Math.hypot(dx,dz);if(d>1e-4&&d<3)T3.ball.rotateOnWorldAxis(_gv.set(dz/d,0,-dx/d),d/.2);}T3.bl=[x,y];T3.ball.position.copy(V(x,y,0.2-(drop||0)));")
# green: textured turf that takes shadows; a clearer contour view with fall-line arrows
rep("id.set(j*(n+1)+i,pos.length/3);const z=PN.h(p,x,y);pos.push(x,z*VIS,-y);","id.set(j*(n+1)+i,pos.length/3);const z=PN.h(p,x,y);pos.push(x,z*VIS,-y);uvs.push(x/7,y/7);")
rep("function greenMesh(){const p=S.p,M=1.28,n=110,ax=p.rx*M,ay=p.ry*M,pos=[],col=[],idx=[],id=new Map();","function greenMesh(){const p=S.p,M=1.28,n=110,ax=p.rx*M,ay=p.ry*M,pos=[],col=[],idx=[],uvs=[],id=new Map();")
rep("if(contours){const f=((z*40)%1+1)%1;if(f<0.12)c.offsetHSL(0,0,-0.12);}","if(contours){const zz=Math.max(-1,Math.min(1,z*1.5));c.offsetHSL(-.07*zz,0,.11*zz);const f=((z*40)%1+1)%1;if(f<0.1)c.offsetHSL(0,0,-0.17);}")
rep("g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();\n  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));T3.green=m;T3.scene.add(m);",
"""g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.92,map:T3.turf||null}));m.receiveShadow=true;m.castShadow=true;T3.green=m;T3.scene.add(m);
  if(contours){const pts=[];for(let x=-p.rx;x<=p.rx;x+=5)for(let y=-p.ry;y<=p.ry;y+=5){if((x/p.rx)**2+(y/p.ry)**2>0.9)continue;const e=.5,gx=(PN.h(p,x+e,y)-PN.h(p,x-e,y))/(2*e),gy=(PN.h(p,x,y+e)-PN.h(p,x,y-e))/(2*e),gm=Math.hypot(gx,gy);if(gm<.004)continue;const L=Math.min(2.1,.5+gm*55),ux=-gx/gm,uy=-gy/gm,tip=[x+ux*L,y+uy*L];
      pts.push(V(x,y,.14),V(tip[0],tip[1],.14));for(const s of [-1,1])pts.push(V(tip[0],tip[1],.14),V(tip[0]-ux*.6+s*-uy*.38,tip[1]-uy*.6+s*ux*.38,.14));}
    T3.scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x0d2b6b,transparent:true,opacity:.85})));}""")
rep("new THREE.LineBasicMaterial({color:0xe8f5d0,transparent:true,opacity:.55})","new THREE.LineBasicMaterial({color:0xe8f5d0,transparent:true,opacity:.32})")
# flag casts a shadow
rep("st.position.set(base.x,base.y+4.5,base.z);T3.scene.add(st);","st.position.set(base.x,base.y+4.5,base.z);st.castShadow=true;T3.scene.add(st);")
rep("fl.position.set(base.x+0.08,base.y+9,base.z);T3.scene.add(fl);T3.flag=fl;}","fl.position.set(base.x+0.08,base.y+9,base.z);fl.castShadow=true;T3.scene.add(fl);T3.flag=fl;}")
# low view along the line
rep("if(view==='behind'){const e=V(b[0]-ux*9,b[1]-uy*9,4);","if(view==='behind'){const e=V(b[0]-ux*9+uy*2.6,b[1]-uy*9-ux*2.6,4.4);")
rep("  else if(view==='top'){const R=Math.max(p.rx,p.ry);","  else if(view==='read'){const e=V(b[0]-ux*5.5+uy*.9,b[1]-uy*5.5-ux*.9,1.25);c.position.copy(e);c.lookAt(V(p.px,p.py,.4));}\n  else if(view==='top'){const R=Math.max(p.rx,p.ry);")
# golfer follows the aim; hidden when there is no putt to make
rep("setBall(b[0],b[1]);const nb=spotOf(cur+1);T3.next.visible=true;T3.next.position.copy(V(nb[0],nb[1],0.08));camFor(b);}","setBall(b[0],b[1]);golfAt(b,PN.aimAt(S.p,b)+aim*DEG,0);const nb=spotOf(cur+1);T3.next.visible=true;T3.next.position.copy(V(nb[0],nb[1],0.08));camFor(b);}")
rep("setBall(S.p.balls[0][0],S.p.balls[0][1]);T3.tgt.visible=false;T3.next.visible=false;camFor(S.p.balls[0]);}","setBall(S.p.balls[0][0],S.p.balls[0][1]);if(T3.golf)T3.golf.p.visible=false;T3.tgt.visible=false;T3.next.visible=false;camFor(S.p.balls[0]);}")
rep("else{T3.tgt.visible=false;T3.next.visible=false;const l=h[h.length-1];","else{if(T3.golf)T3.golf.p.visible=false;T3.tgt.visible=false;T3.next.visible=false;const l=h[h.length-1];")
# the stroke, then the roll, with sound
rep("  rollAnim(r.path,b,()=>{const fin=()=>{S.mv.push([a,P]);save();","  stroke(b,PN.aimAt(S.p,b)+a*DEG,P,()=>rollAnim(r.path,b,()=>{const fin=()=>{S.mv.push([a,P]);save();")
rep("    if(closeShot(r))replay(r.path,r.res==='in',fin);else fin();});}","    if(closeShot(r))replay(r.path,r.res==='in',fin);else fin();}));}")
rep("const [x,y]=path[k];setBall(x,y);\n    if(k<n-1){","const [x,y]=path[k];{const q=path[Math.max(0,k-1)],sp=Math.hypot(x-q[0],y-q[1]);SND.loop('roll',k<n-1&&sp>.004?{f:520+sp*900,q:.6,g:Math.min(.09,sp*.5),type:'bandpass'}:null);}setBall(x,y);\n    if(k<n-1){")
rep("      if(holed){const d0=performance.now();const sink=()=>{const f=Math.min(1,(performance.now()-d0)/350);setBall(ex,ey,f*0.55);if(f<1)requestAnimationFrame(sink);else{anim=false;after();}};requestAnimationFrame(sink);}",
    "      if(holed){SND.tone({f:420,f2:300,d:.09,g:.3});SND.tone({f:520,f2:360,d:.08,g:.22,at:.09});SND.noise({f:900,q:.8,d:.12,g:.2,at:.02});SND.chime();dropIn(path,ex,ey,()=>{anim=false;after();});}")
rep("function rollAnim(path,b,after){","/* over the lip and down: the ball keeps its line, falls as it crosses the cup, taps the far wall and settles */\nfunction dropIn(path,ex,ey,done,slow){let q=path[Math.max(0,path.length-2)],k=path.length-2;while(k>0&&Math.hypot(q[0]-ex,q[1]-ey)<.05){k--;q=path[k];}let dx=ex-q[0],dy=ey-q[1];const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;const c=(S.p.cup||.3),x0=ex-dx*c*.9,y0=ey-dy*c*.9,T=(slow?2.2:1)*430,d0=performance.now();\n  const f=()=>{const t=Math.min(1,(performance.now()-d0)/T),fw=t<.55?t/.55:1-.28*Math.sin((t-.55)/.45*Math.PI),s=-c*.9+fw*c*1.25,drop=Math.min(.62,t*t*1.9)-(t>.6?.06*Math.sin((t-.6)/.4*Math.PI):0);setBall(ex+dx*s*.75,ey+dy*s*.75,drop);T3.dirty=true;if(t<1)requestAnimationFrame(f);else{setBall(ex,ey,.58);done();}};requestAnimationFrame(f);}\nfunction rollAnim(path,b,after){")
rep("if(holed){const d0=performance.now();const sink=()=>{if(T3.skip){end();return;}const f=Math.min(1,(performance.now()-d0)/600);setBall(p.px,p.py,f*0.55);if(f<1)requestAnimationFrame(sink);else setTimeout(end,600);};requestAnimationFrame(sink);}","if(holed){dropIn(path,p.px,p.py,()=>setTimeout(end,500),true);}")
open(f,'w',encoding='utf-8').write(s);print('pin lifted',len(s))

# link to the nine-hole round from Pin's home
import sys as _s
_p=(_s.argv[1] if len(_s.argv)>1 else '.')+'/pin/index.html';_h=open(_p).read()
_a='<button class="btn" id="bHow" type="button">'
if '/pin/round/' not in _h:
    assert _h.count(_a)==1;_h=_h.replace(_a,'<a class="btn" href="/pin/round/" style="text-decoration:none">⛳ Play a 9-hole round</a>'+_a);open(_p,'w').write(_h)
