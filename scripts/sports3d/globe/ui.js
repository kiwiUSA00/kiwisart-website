/* Globe: the page. A real-imagery Earth you can spin and zoom. Tap to drop a pin, lock it in, and see how many miles off you were.
   The picture comes in three sharpness steps: a quick 2K image, then 4K, then 16K tiles for whatever part you have zoomed in on.
   Country outlines, rivers and lakes are drawn as lines so they stay crisp at any zoom. */
G={P0:'kglobe1-',TABLE:'globe_scores',LV:GL.LV.map((n,i)=>({n,t:GL.CFG[n].t,sub:['Famous cities · borders and country names','Big cities and capitals · borders only','Regional cities · borders only','Any city · no borders at all'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?fmtN(sv.total)+' of '+fmtN(GL.MAX)+' points':sv&&sv.st==='play'?'In progress · '+(sv.g?sv.g.i:0)+' of 5 placed':'',
  fmtScore:p=>fmtN(GL.MAX-p)+' pts',open:openLevel,again:()=>openLevel(S?S.lv:'medium',true),leave:()=>{ph='idle';SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',pin=null;
let DMAX=5.4,DFIT=5;const RAD=Math.PI/180,FOV=32,DMIN=1.2,fmtN=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');
/* longitude 0 faces +z, east is +x, north is +y */
const ll2v=(lat,lon,r)=>new THREE.Vector3(Math.cos(lat*RAD)*Math.sin(lon*RAD),Math.sin(lat*RAD),Math.cos(lat*RAD)*Math.cos(lon*RAD)).multiplyScalar(r||1);
const v2ll=v=>({lat:Math.asin(Math.max(-1,Math.min(1,v.y/v.length())))/RAD,lon:Math.atan2(v.x,v.z)/RAD});
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',g:S.g,t:secs()});}
const secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000);
function openLevel(lv,prac){const seed=prac?(window.__seed||newSeed()%100000+50000):20261206+DAY,sv=prac?null:savedOf(lv),D=GL.day(seed,lv);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:GL.start(D),t:0,t0:Date.now(),sv};
  if(sv&&sv.g){S.g=sv.g;S.t=sv.t||0;}pin=null;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();firstHow(G.P0);
  if(S.st==='done'){ph='over';layers();showAll();hud();setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}
  if(S.g.i>=GL.N){end();return;}ph='aim';layers();clearMarks();ask();hud();}
function ask(){const p=S.D.places[S.g.i];$('glAsk').innerHTML='<small>Place '+(S.g.i+1)+' of '+GL.N+'</small><b>'+p.name+'</b><span>'+p.country+'</span>';$('glAsk').className='glchip';$('glRes').className='glres';say(pin?'Tap again to move the pin, or lock it in.':'Spin and zoom the Earth, then tap where '+p.name+' is.');}
function hud(){const g=S.g,done=S.st==='done',last=g.res[g.i-1];$('gScore').textContent=fmtN(GL.total(g));$('gNo').textContent=Math.min(GL.N,g.i+(ph==='aim'?1:0))+'/'+GL.N;$('gMi').textContent=last?fmtN(last.mi):'–';$('bRes').hidden=!done;
  const b=$('bLock');b.disabled=done||(ph==='aim'&&!pin);b.textContent=ph==='reveal'?(g.i>=GL.N?'See your round':'Next place ▶'):'📍 Lock in pin';$('bView').disabled=false;}
/* ---------- the Earth ---------- */
function unpack(b64){const s=atob(b64),n=s.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=s.charCodeAt(i);const dv=new DataView(u.buffer),out=[];let o=0;while(o<n){const c=dv.getUint16(o,true);o+=2;const a=new Float32Array(c*2);for(let i=0;i<c;i++){a[i*2]=dv.getInt16(o,true)/100;a[i*2+1]=dv.getInt16(o+2,true)/100;o+=4;}out.push(a);}return out;}
function lines(b64,r,color,opacity){const T=THREE,ls=unpack(b64);let n=0;ls.forEach(a=>{n+=a.length/2-1;});const pos=new Float32Array(n*6);let o=0;const put=(lon,lat)=>{const c=Math.cos(lat*RAD);pos[o++]=c*Math.sin(lon*RAD)*r;pos[o++]=Math.sin(lat*RAD)*r;pos[o++]=c*Math.cos(lon*RAD)*r;};
  ls.forEach(a=>{for(let i=0;i<a.length/2-1;i++){put(a[i*2],a[i*2+1]);put(a[i*2+2],a[i*2+3]);}});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));const m=new T.LineSegments(g,new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}));m.frustumCulled=false;return m;}
function textSprite(text,o){o=o||{};const T=THREE,c=document.createElement('canvas'),x=c.getContext('2d'),fs=o.size||30,font='800 '+fs+'px "Libre Franklin",system-ui,Arial,sans-serif';x.font=font;const w=Math.ceil(x.measureText(text).width)+18,h=fs+14;c.width=w;c.height=h;x.font=font;x.textBaseline='middle';x.textAlign='center';x.lineJoin='round';
  x.strokeStyle=o.stroke||'rgba(8,14,28,.9)';x.lineWidth=7;x.strokeText(text,w/2,h/2+1);x.fillStyle=o.fill||'#ffffff';x.fillText(text,w/2,h/2+1);const t=new T.CanvasTexture(c);if(T.SRGBColorSpace)t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearFilter;t.generateMipmaps=false;
  const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,depthWrite:false,transparent:true,sizeAttenuation:false}));s.userData={asp:w/h,px:o.px||13};s.renderOrder=20;return s;}
function scene(){const cv=$('cv');if(!window.S3D||!window.GLOBE_DATA){say('The map could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(1.0,1.26),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){const T=THREE;X={st:S3D.stage(cv,{bloom:.1,exposure:1.06,shadows:false,live:()=>!isHome()&&X&&(X.busy>0||X.fly||X.spin||X.loading>0)}),lon:20,lat:22,d:9,busy:0,tiles:{},loading:0,labels:[]};X.st.tick=tick;
    const sc=new T.Scene();sc.background=new T.Color(0x02040a);const cam=new T.PerspectiveCamera(FOV,w/h,.05,200);sc.add(cam);X.st.scene=sc;X.st.cam=cam;
    /* the sun rides with the camera, up and to the left, so the side you are looking at is always lit and the sea glints as you turn */
    const sun=new T.DirectionalLight(0xfff4e2,2.15);sun.position.set(-2.2,1.7,2.0);cam.add(sun);sc.add(new T.HemisphereLight(0xbfd4ff,0x223044,.95));
    /* stars */
    {const n=1400,p=new Float32Array(n*3),R=S3D.rng(11);for(let i=0;i<n;i++){const u=R()*2-1,a=R()*6.283,s=Math.sqrt(1-u*u);p[i*3]=s*Math.cos(a)*60;p[i*3+1]=u*60;p[i*3+2]=s*Math.sin(a)*60;}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));sc.add(new T.Points(g,new T.PointsMaterial({color:0xcfd8ff,size:1.6,sizeAttenuation:false,transparent:true,opacity:.8,fog:false})));}
    /* the surface: 8 by 4 patches, each able to swap in its own sharp tile */
    const TL=new T.TextureLoader(),prep=(t,srgb)=>{if(srgb&&T.SRGBColorSpace)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t;};X.TL=TL;X.prep=prep;
    X.base=prep(TL.load('/games/globe/e2.jpg?v=1',()=>{X.ready=true;$('glLoad').hidden=true;X.st.dirty=true;TL.load('/games/globe/e4.jpg?v=1',t4=>{prep(t4,true);X.base=t4;X.patch.forEach(p=>{if(!p.tile){p.mesh.material.map=t4;p.mesh.material.needsUpdate=true;}});X.st.dirty=true;});}),true);
    const bump=prep(TL.load('/games/globe/bump.jpg?v=1',()=>{X.st.dirty=true;})),rough=prep(TL.load('/games/globe/rough.jpg?v=1',()=>{X.st.dirty=true;}));X.patch=[];X.earth=new T.Group();sc.add(X.earth);
    for(let r=0;r<4;r++)for(let c=0;c<8;c++){const nx=28,ny=28,pos=[],uv=[],idx=[],lon0=-180+c*45,lat0=90-r*45;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const lon=lon0+45*i/nx,lat=lat0-45*j/ny,v=ll2v(lat,lon,1);pos.push(v.x,v.y,v.z);uv.push((lon+180)/360,(lat+90)/180);}
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;idx.push(a,d,b,b,d,e);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
      const m=new T.Mesh(g,new T.MeshStandardMaterial({map:X.base,bumpMap:bump,bumpScale:3.2,roughnessMap:rough,roughness:1,metalness:.02,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));X.earth.add(m);
      const pts=[];for(let j=0;j<=2;j++)for(let i=0;i<=2;i++)pts.push(ll2v(lat0-22.5*j,lon0+22.5*i,1));X.patch.push({r,c,mesh:m,pts,tile:null,seen:0});}
    /* air: a soft blue edge on the disc and a glow just outside it */
    const vs='varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';
    X.rim=new T.Mesh(new T.SphereGeometry(1.003,72,48),new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-max(dot(vN,vV),0.),3.2);gl_FragColor=vec4(.35,.62,1.,1.)*f*.85;}',transparent:true,blending:T.AdditiveBlending,depthWrite:false}));sc.add(X.rim);
    X.halo=new T.Mesh(new T.SphereGeometry(1.09,72,48),new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec3 vN;varying vec3 vV;void main(){float f=pow(max(dot(-vN,vV),0.),5.5);gl_FragColor=vec4(.3,.55,1.,1.)*f*1.25;}',side:T.BackSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));sc.add(X.halo);
    /* map lines */
    const GD=window.GLOBE_DATA;X.borders=lines(GD.b,1.0012,0xffffff,.62);X.rivers=lines(GD.r,1.0009,0x7cc4f2,.75);X.lakes=lines(GD.l,1.0009,0x9fd6ff,.6);sc.add(X.borders,X.rivers,X.lakes);
    X.names=new T.Group();sc.add(X.names);GD.labels.forEach(q=>{const s=textSprite(q[0].toUpperCase(),{size:26,px:q[3]<=2?12.5:11,fill:'#f4f7ff'});s.userData.dir=ll2v(q[2],q[1],1);s.userData.rank=q[3];s.position.copy(s.userData.dir).multiplyScalar(1.004);s.visible=false;X.names.add(s);X.labels.push(s);});
    /* the pin, the true spot and the line between them */
    X.pin=new T.Group();{const red=new T.MeshStandardMaterial({color:0xe5352b,roughness:.35,emissive:0x5a0c08}),head=new T.Mesh(new T.SphereGeometry(.42,20,16),red);head.position.y=1.5;const stem=new T.Mesh(new T.ConeGeometry(.13,1.25,12),new T.MeshStandardMaterial({color:0xdfe3ea,metalness:.8,roughness:.3}));stem.rotation.x=Math.PI;stem.position.y=.62;X.pin.add(head,stem);}X.pin.visible=false;sc.add(X.pin);
    X.spot=new T.Group();{const ring=new T.Mesh(new T.RingGeometry(.55,.8,40),new T.MeshBasicMaterial({color:0x4be07a,side:T.DoubleSide,transparent:true,opacity:.95,depthTest:false})),dot=new T.Mesh(new T.CircleGeometry(.26,24),new T.MeshBasicMaterial({color:0x4be07a,side:T.DoubleSide,depthTest:false}));ring.rotation.x=dot.rotation.x=-Math.PI/2;ring.renderOrder=dot.renderOrder=12;X.spot.add(ring,dot);}X.spot.visible=false;sc.add(X.spot);
    X.marks=new T.Group();sc.add(X.marks);
    bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S&&!isHome()){const [w,h]=fit();X.st.size(w,h);X.st.cam.aspect=w/h;X.st.cam.updateProjectionMatrix();fitD();place();}});}
  X.st.size(w,h);X.st.cam.aspect=w/h;X.st.cam.updateProjectionMatrix();fitD();X.fly=null;X.d=Math.min(X.d,DFIT);place();X.st.dirty=true;}
/* how far back the camera must be for the whole Earth to fit the picture */
function fitD(){const a=X.st.cam.aspect,half=Math.atan(Math.tan(FOV*RAD/2)*Math.min(1,a));DFIT=1/Math.sin(half*.9);DMAX=DFIT*1.06;}
/* which lines and names show at this level and moment */
function layers(){const C=S.D.C,rev=ph!=='aim';X.borders.visible=!!C.borders||rev;X.showNames=!!C.names||rev;X.st.dirty=true;}
/* put the camera where lon, lat and distance say; size the things that should stay the same size on screen */
function place(){const c=X.st.cam;X.lat=Math.max(-86,Math.min(86,X.lat));X.d=Math.max(DMIN,Math.min(DMAX,X.d));c.position.copy(ll2v(X.lat,X.lon,X.d));c.up.set(0,1,0);c.lookAt(0,0,0);c.updateMatrixWorld();
  const k=(X.d-1)*Math.tan(FOV*RAD/2)*2,s=k*.026;[X.pin,X.spot].forEach(o=>{if(o.visible)o.scale.setScalar(s);});X.marks.children.forEach(o=>{if(o.userData.fixed)o.scale.setScalar(s*o.userData.fixed);});
  const zoomIn=X.d<2.3;X.rivers.visible=X.lakes.visible=zoomIn;X.rivers.material.opacity=Math.min(.8,(2.3-X.d)*1.6);X.lakes.material.opacity=Math.min(.6,(2.3-X.d)*1.2);X.borders.material.opacity=X.d<1.6?.8:.6;
  /* country names: more of them as you come closer, none on the far side */
  const dir=c.position.clone().normalize(),maxRank=!X.showNames?-1:X.d>3.4?2:X.d>2.6?3:X.d>2.1?4:X.d>1.65?5:99,th=2*Math.tan(FOV*RAD/2)/(X.st.h||400),edge=Math.max(.25,1/X.d+.06);
  X.labels.forEach(sp=>{const u=sp.userData,v=u.rank<=maxRank&&u.dir.dot(dir)>edge;sp.visible=v;if(v)sp.scale.set(u.px*u.asp*th,u.px*th,1);});X.marks.children.forEach(o=>{if(o.isSprite){const u=o.userData;o.scale.set(u.px*u.asp*th,u.px*th,1);o.visible=u.dir.dot(dir)>1/X.d;}});
  X.wantTiles=1;X.st.dirty=true;}
/* sharper tiles for the patches in view once you are close enough to need them */
function tiles(now){X.wantTiles=0;const T=THREE,c=X.st.cam,dir=c.position.clone().normalize(),v=new T.Vector3();if(X.d>2.15)return;const lim=1/X.d-.02;
  /* a patch is in view if the part of the Earth on screen overlaps its span of latitude and longitude (the view can be much smaller than one patch) */
  const half=Math.min(80,Math.atan((X.d-1)*Math.tan(FOV*RAD/2)*1.5)/RAD+4),halfLon=Math.min(180,half/Math.max(.2,Math.cos(X.lat*RAD)));
  const near=p=>{const dl=((X.lon-(-180+p.c*45+22.5)+540)%360)-180;return Math.abs(dl)*Math.cos(X.lat*RAD)+Math.abs(X.lat-(90-p.r*45-22.5));};
  X.patch.slice().sort((p,q)=>near(p)-near(q)).forEach(p=>{const latT=90-p.r*45,latB=latT-45,lonL=-180+p.c*45,mid=lonL+22.5;let dl=((X.lon-mid+540)%360)-180;const vis=X.lat+half>=latB&&X.lat-half<=latT&&Math.abs(dl)<=22.5+halfLon;if(!vis)return;p.seen=now;if(p.tile||p.want||X.loading>=3)return;p.want=true;X.loading++;
    X.TL.load('/games/globe/t/'+p.r+'_'+p.c+'.jpg?v=1',t=>{X.prep(t,true);t.repeat.set(8,4);t.offset.set(-p.c,-(3-p.r));p.tile=t;p.want=false;X.loading--;p.mesh.material.map=t;p.mesh.material.needsUpdate=true;X.st.dirty=true;X.wantTiles=1;
      /* keep at most 14 sharp tiles: let go of the ones looked at longest ago */
      const have=X.patch.filter(q=>q.tile).sort((a,b)=>a.seen-b.seen);while(have.length>14){const q=have.shift();q.tile.dispose();q.tile=null;q.mesh.material.map=X.base;q.mesh.material.needsUpdate=true;}},undefined,()=>{p.want=false;X.loading--;});});}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);if(X.busy>0)X.busy-=dt;
  if(X.fly){const f=X.fly;f.t=Math.min(1,f.t+dt/f.dur);const e=f.t<.5?2*f.t*f.t:1-Math.pow(-2*f.t+2,2)/2;let dl=f.lon1-f.lon0;dl=((dl+540)%360)-180;X.lon=f.lon0+dl*e;X.lat=f.lat0+(f.lat1-f.lat0)*e;X.d=f.d0+(f.d1-f.d0)*e+Math.sin(Math.PI*e)*f.arc;place();if(f.t>=1)X.fly=null;}
  else if(X.spin){X.lon-=X.spin.vx*dt;X.lat+=X.spin.vy*dt;const k=Math.pow(.04,dt);X.spin.vx*=k;X.spin.vy*=k;place();if(Math.abs(X.spin.vx)+Math.abs(X.spin.vy)<.6)X.spin=null;}
  if(X.wantTiles&&!X.fly)tiles(now);if(X.pulse){X.pulse.t+=dt;const k=1+.18*Math.sin(X.pulse.t*5);X.spot.children[0].scale.setScalar(k);X.st.dirty=true;if(X.pulse.t>4)X.pulse=null;}}
function flyTo(lat,lon,d,dur){X.spin=null;X.fly={lon0:X.lon,lat0:X.lat,d0:X.d,lon1:lon,lat1:Math.max(-80,Math.min(80,lat)),d1:d,t:0,dur:dur||1.1,arc:Math.max(0,Math.min(.5,(Math.abs(X.d-d)<.4?.25:0)))};X.st.dirty=true;}
/* the spot on the Earth under a point on the screen, or null if it is sky */
function under(e){const cv=$('cv'),r=cv.getBoundingClientRect(),rc=X.rc||(X.rc=new THREE.Raycaster());rc.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),X.st.cam);const o=rc.ray.origin,d=rc.ray.direction,b=o.dot(d),c=o.dot(o)-1,disc=b*b-c;if(disc<0)return null;return v2ll(o.clone().addScaledVector(d,-b-Math.sqrt(disc)));}
function stand(o,lat,lon,r){const n=ll2v(lat,lon,1);o.position.copy(n).multiplyScalar(r||1.001);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n);}
function setPin(q){if(!S||ph!=='aim'||!q)return;pin=q;stand(X.pin,q.lat,q.lon);X.pin.visible=true;place();SND.tone({f:520,d:.05,g:.09,type:'triangle'});hud();say('Pin placed. Tap again to move it, zoom in to be exact, then lock it in.');}
function clearMarks(){X.pin.visible=false;X.spot.visible=false;X.pulse=null;while(X.marks.children.length){const o=X.marks.children.pop();if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}}X.st.dirty=true;}
/* the great-circle line from the pin to the true spot, lifted a little off the surface */
function arc(a,b,color){const T=THREE,va=ll2v(a.lat,a.lon,1),vb=ll2v(b.lat,b.lon,1),ang=va.angleTo(vb),n=Math.max(8,Math.ceil(ang/RAD)),pts=[];for(let i=0;i<=n;i++){const t=i/n,v=va.clone().multiplyScalar(Math.sin((1-t)*ang)).addScaledVector(vb,Math.sin(t*ang));if(ang<1e-5)v.copy(va);v.normalize().multiplyScalar(1.002+Math.sin(Math.PI*t)*Math.min(.12,ang*.12));pts.push(v);}
  const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:color||0xffd23f,transparent:true,opacity:.95,depthTest:false}));l.renderOrder=11;l.frustumCulled=false;return l;}
function label(text,lat,lon,fill){const s=textSprite(text,{size:30,px:15,fill:fill||'#ffe9a0'});s.userData.dir=ll2v(lat,lon,1);s.center.set(.5,-.75);s.position.copy(ll2v(lat,lon,1.004));X.marks.add(s);return s;}
function lockIn(){if(!S)return;if(ph==='reveal'){next();return;}if(ph!=='aim'||!pin)return;const D=S.D,g=S.g,p=D.places[g.i],r=GL.lock(D,g,pin.lat,pin.lon);ph='reveal';layers();stand(X.spot,p.lat,p.lon,1.0025);X.spot.visible=true;X.pulse={t:0};X.marks.add(arc(pin,p));label(p.name,p.lat,p.lon);
  /* pull back just far enough to see the pin and the true spot together */
  const va=ll2v(pin.lat,pin.lon,1),vb=ll2v(p.lat,p.lon,1),ang=va.angleTo(vb),mid=v2ll(va.clone().add(vb).lengthSq()<1e-6?vb:va.clone().add(vb));flyTo(mid.lat,mid.lon,Math.max(1.32,Math.min(DFIT,1.24+ang*2.1)),1.2);
  const good=r.pts>=900,ok=r.pts>=500;$('glRes').innerHTML='<b>'+fmtN(r.mi)+' mile'+(r.mi===1?'':'s')+' off</b><span>+'+fmtN(r.pts)+' points</span>';$('glRes').className='glres on'+(good?' good':ok?'':' far');$('glAsk').className='glchip dim';
  if(r.mi<=20){SND.chime();if(!calm())confetti(50);}else{SND.tone({f:good?780:ok?560:300,d:.14,g:.12,type:'triangle'});if(good)SND.tone({f:1040,at:.1,d:.16,g:.1,type:'triangle'});}
  say(r.mi<=20?'Bullseye! Right on '+p.name+'.':good?'Very close.':ok?'In the right part of the world.':r.mi>3000?'A long way off. '+p.name+' is where the green ring is.':'Some way off. The green ring shows '+p.name+'.',good?'good':ok?'':'warn');hud();save();}
function next(){if(!S||ph!=='reveal')return;if(S.g.i>=GL.N){end();return;}pin=null;ph='aim';clearMarks();layers();ask();hud();place();}
function showAll(){clearMarks();S.D.places.forEach((p,i)=>{const r=S.g.res[i];if(!r)return;X.marks.add(arc(r,p,0xffd23f));const dot=new THREE.Mesh(new THREE.CircleGeometry(.3,20),new THREE.MeshBasicMaterial({color:0x4be07a,side:THREE.DoubleSide,depthTest:false}));dot.rotation.x=-Math.PI/2;const gph=new THREE.Group();gph.add(dot);stand(gph,p.lat,p.lon,1.0025);gph.userData.fixed=1;dot.renderOrder=12;X.marks.add(gph);label(p.name,p.lat,p.lon);});$('glAsk').className='glchip dim';$('glAsk').innerHTML='<small>Your round</small><b>'+fmtN(GL.total(S.g))+' points</b>';$('glRes').className='glres';flyTo(15,X.lon,DFIT,1.2);}
function end(){const g=S.g,tot=GL.total(g);S.st='done';S.sv={st:'done',total:tot,g,p:GL.MAX-tot,secs:Math.max(5,secs())};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';layers();showAll();hud();say('All five placed. Spin the Earth to look back at your pins.');if(tot>=3500){SND.chime();if(!calm())confetti(tot>=4500?110:60);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},1600);}
function finish(quiet){const sv=S.sv,D=S.D,rs=sv.g.res,best=rs.reduce((m,r)=>r&&r.mi<m?r.mi:m,1e9),avg=Math.round(rs.reduce((n,r)=>n+(r?r.mi:0),0)/GL.N),bi=rs.findIndex(r=>r&&r.mi===best);if(!quiet)track('level_done',{level:S.lv,total:sv.total});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.total>=4700?'You could navigate by hand':sv.total>=4000?'A real globetrotter':sv.total>=3000?'You know your way around':sv.total>=1800?'Right continent, mostly':'The world is a big place',big:fmtN(sv.total),badge:'of '+fmtN(GL.MAX)+' points',
    stats:[[fmtN(best)+' mi','Closest: '+D.places[bi].name],[fmtN(avg)+' mi','Average miss'],[String(rs.filter(r=>r&&r.mi<=100).length),'Within 100 mi']],note:'',level:S.lv,putts:sv.p,secs:sv.secs,canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const sv=S.sv;return `Globe 🌍 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${sv.g.res.map(r=>(r.mi<=20?'🎯':r.pts>=900?'🟩':r.pts>=500?'🟨':r.pts>=150?'🟧':'🟥')+' '+fmtN(r.mi)+' mi').join('\n')}\n${fmtN(sv.total)}/${fmtN(GL.MAX)} points\nDrop a pin on five places. https://kiwisart.com/globe/`;}
function zoom(f,anchor){X.fly=null;X.d=Math.max(DMIN,Math.min(DMAX,1+(X.d-1)*f));place();X.busy=.4;}
function bind(cv){const P=new Map();let d0=null,moved=0,t0=0,pinch=null,last=null;const dpp=()=>Math.min(.42,(X.d-1)*Math.tan(FOV*RAD/2)*2/(X.st.h||400)/RAD*1.05);
  cv.style.touchAction='none';cv.addEventListener('pointerdown',e=>{if(!S)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});X.fly=null;X.spin=null;if(P.size===1){d0={x:e.clientX,y:e.clientY};moved=0;t0=performance.now();last={x:e.clientX,y:e.clientY,t:t0,vx:0,vy:0};}else{d0=null;const a=[...P.values()];pinch={d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),z:X.d};}});
  cv.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const p=P.get(e.pointerId),dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(P.size>=2&&pinch){const a=[...P.values()],dd=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(dd>8){X.d=Math.max(DMIN,Math.min(DMAX,1+(pinch.z-1)*pinch.d/dd));}const k=dpp()/2;X.lon-=dx*k;X.lat+=dy*k;place();return;}
    moved+=Math.abs(dx)+Math.abs(dy);if(moved<7)return;const k=dpp();X.lon-=dx*k;X.lat+=dy*k;const now=performance.now(),dtm=Math.max(8,now-last.t);last={x:e.clientX,y:e.clientY,t:now,vx:dx*k/dtm*1000,vy:dy*k/dtm*1000};place();});
  const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(P.size<2)pinch=null;if(P.size===0&&d0){if(moved<7&&performance.now()-t0<600)setPin(under(e));else if(last&&performance.now()-last.t<80&&Math.abs(last.vx)+Math.abs(last.vy)>25)X.spin={vx:last.vx,vy:last.vy};d0=null;X.busy=.5;}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{P.delete(e.pointerId);pinch=null;d0=null;});
  cv.addEventListener('wheel',e=>{if(!S)return;e.preventDefault();zoom(e.deltaY>0?1.12:.89);},{passive:false});
  $('glIn').addEventListener('click',()=>{if(pin&&ph==='aim'&&X.d>1.9){flyTo(pin.lat,pin.lon,1+(X.d-1)*.55,.5);}else zoom(.62);});$('glOut').addEventListener('click',()=>zoom(1.6));
  $('bLock').addEventListener('click',lockIn);$('bView').addEventListener('click',()=>{flyTo(X.lat*.5,X.lon,DFIT,.8);});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey)return;const k=e.key,st=(X.d-1)*14;if(k==='ArrowLeft'){X.lon-=st;place();}else if(k==='ArrowRight'){X.lon+=st;place();}else if(k==='ArrowUp'){X.lat+=st;place();}else if(k==='ArrowDown'){X.lat-=st;place();}else if(k==='+'||k==='='){zoom(.75);}else if(k==='-'){zoom(1.33);}else if(k==='Enter'||k===' '){e.preventDefault();lockIn();}else return;X.busy=.4;});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},get pin(){return pin;},GL,setPin,lockIn,next,flyTo,open:openLevel,
  /* test aid: where a latitude and longitude are on the screen right now */
  at:(lat,lon)=>{const s=S3D.toScreen(ll2v(lat,lon,1),X.st.cam,$('cv')),r=$('cv').getBoundingClientRect();return [r.left+s.x,r.top+s.y];}};
