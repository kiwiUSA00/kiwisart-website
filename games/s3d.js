/* kiwisart.com shared 3D kit for the sports games (needs /games/three-sport.js, which defines THREE; the older
   /stones/three-stones.js subset also works, without the sky shader, reflections and lens effects).
   Lit, shadowed scenes built from code: a renderer that draws on demand, painted textures (grass, snow,
   wood, crowds, sky with clouds), jointed people, trees, tiered stands, rain and snow, rings, labels and
   pointer-to-plane picking. No image files. */
window.S3D=(function(){
  'use strict';
  const T=window.THREE;if(!T)return null;
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  let ANISO=4;
  const std=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o||{}));
  const lam=(c,o)=>std(c,o);
  const bas=(c,o)=>new T.MeshBasicMaterial(Object.assign({color:c},o||{}));
  function rng(s){s=s||7;return ()=>(s=(s*16807)%2147483647)/2147483647;}
  function tex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=ANISO;
    if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;}
  const sky=stops=>tex(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);stops.forEach(([o,c])=>g.addColorStop(o,c));x.fillStyle=g;x.fillRect(0,0,w,h);});
  /* speckle a canvas so flat colours read as a real surface */
  function noise(x,W,H,n,cols,size,seed){const R=rng(seed||11);for(let i=0;i<n;i++){x.fillStyle=cols[Math.floor(R()*cols.length)];const s=size*(.5+R());x.fillRect(R()*W,R()*H,s,s*(1+R()*2));}}
  /* mown grass: stripes along v, with blades and wear */
  function grass(a,b,stripes,rep,seed){return tex(512,512,(x,W,H)=>{const n=stripes||8;for(let i=0;i<n;i++){x.fillStyle=i%2?a:b;x.fillRect(0,i*H/n,W,H/n+1);}
      noise(x,W,H,26000,['rgba(20,60,15,.16)','rgba(190,225,120,.13)','rgba(0,0,0,.08)'],1.6,seed);noise(x,W,H,260,['rgba(120,100,50,.10)','rgba(255,255,255,.05)'],9,(seed||3)+5);},rep||[1,1]);}
  function snow(rep,seed){return tex(512,512,(x,W,H)=>{x.fillStyle='#f4f8fd';x.fillRect(0,0,W,H);noise(x,W,H,9000,['rgba(170,195,225,.20)','rgba(255,255,255,.7)','rgba(140,170,210,.12)'],2,seed||5);noise(x,W,H,90,['rgba(150,180,215,.10)'],34,(seed||5)+3);},rep||[1,1]);}
  function wood(rep,seed,base){return tex(512,512,(x,W,H)=>{const R=rng(seed||9),n=13;for(let i=0;i<n;i++){const l=58+R()*10;x.fillStyle=`hsl(${33+R()*5} ${48+R()*10}% ${base==null?l:base+R()*8}%)`;x.fillRect(i*W/n,0,W/n+1,H);x.fillStyle='rgba(60,35,10,.35)';x.fillRect(i*W/n,0,1,H);}
      for(let i=0;i<900;i++){x.strokeStyle=`rgba(90,55,20,${.03+R()*.07})`;x.lineWidth=.6+R();const px=R()*W,py=R()*H;x.beginPath();x.moveTo(px,py);x.bezierCurveTo(px+R()*6-3,py+30,px+R()*6-3,py+60,px+R()*4-2,py+90+R()*80);x.stroke();}},rep||[1,1]);}
  /* sky dome with a sun and soft clouds; o: {top,mid,low,clouds,sun:[u,v],sunCol,stars} */
  function dome(o){o=o||{};const t=tex(1024,512,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H*.52);g.addColorStop(0,o.top||'#3d86d8');g.addColorStop(.7,o.mid||'#9ccdf2');g.addColorStop(1,o.low||'#e6f1f7');x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle=o.low||'#e6f1f7';x.fillRect(0,H*.52,W,H);
      const R=rng(o.seed||21);if(o.stars)for(let i=0;i<500;i++){x.fillStyle=`rgba(255,255,255,${.25+R()*.6})`;x.fillRect(R()*W,R()*H*.45,1.4,1.4);}
      if(o.sun){const sx=o.sun[0]*W,sy=o.sun[1]*H,rg=x.createRadialGradient(sx,sy,2,sx,sy,170);rg.addColorStop(0,'rgba(255,255,245,1)');rg.addColorStop(.08,o.sunCol||'rgba(255,244,200,.95)');rg.addColorStop(.35,'rgba(255,230,170,.28)');rg.addColorStop(1,'rgba(255,230,170,0)');x.fillStyle=rg;x.fillRect(sx-180,sy-180,360,360);}
      const n=o.clouds==null?14:o.clouds;for(let i=0;i<n;i++){const cx=R()*W,cy=H*(.16+R()*.3),w=70+R()*150;for(let k=0;k<9;k++){const px=cx+(R()-.5)*w,py=cy+(R()-.5)*w*.16,r=w*(.16+R()*.2),cg=x.createRadialGradient(px,py,1,px,py,r);const al=(o.cloudA==null?.55:o.cloudA)*(.5+R()*.5);cg.addColorStop(0,`rgba(${o.cloudC||'255,255,255'},${al})`);cg.addColorStop(1,`rgba(${o.cloudC||'255,255,255'},0)`);x.fillStyle=cg;x.fillRect(px-r,py-r,r*2,r*2);}}});
    const m=new T.Mesh(new T.SphereGeometry(o.r||700,32,16),new T.MeshBasicMaterial({map:t,side:T.DoubleSide,fog:false,depthWrite:false}));m.rotation.y=o.turn||0;m.renderOrder=-10;return m;}
  /* Renderer: draws only when something changed (dirty) or while live() says an animation is running.
     With the full library it adds lens effects: a soft glow on bright things, a little ambient shadowing where
     surfaces meet, and (opt.dof) a shallow depth of field like a long TV lens. If frames get slow on a device the
     effects switch off one at a time, heaviest first. */
  function stage(cv,opt){opt=opt||{};const r=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    try{ANISO=Math.min(8,r.capabilities.getMaxAnisotropy()||4);}catch(e){}
    r.shadowMap.enabled=opt.shadows!==false;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping||4;r.toneMappingExposure=opt.exposure||1.0;
    const st={r,scene:null,cam:null,dirty:true,live:opt.live||(()=>false),tick:opt.tick||null,w:0,h:0,last:performance.now(),stop:false,fx:null,slow:0,frames:0,focus:opt.focus||30};
    let force=null;try{force=localStorage.getItem('s3d-fx');}catch(e){}
    const wantFx=!!T.EffectComposer&&opt.fx!==false&&force!=='0';
    function buildFx(){if(!wantFx||!st.scene||!st.cam)return;const lvl=st.lvl==null?(st.lvl=3):st.lvl;if(lvl<=0){st.fx=null;return;}
      const c=new T.EffectComposer(r);c.setPixelRatio(r.getPixelRatio());c.setSize(st.w||300,st.h||200);c.addPass(new T.RenderPass(st.scene,st.cam));
      if(lvl>=3&&T.GTAOPass&&opt.ao===true){const g=new T.GTAOPass(st.scene,st.cam,st.w,st.h);g.updateGtaoMaterial({radius:opt.aoRadius||.6,distanceExponent:1.4,thickness:1.2,scale:1.25,samples:8});g.blendIntensity=.85;c.addPass(g);}
      if(lvl>=2&&T.BokehPass&&opt.dof){st.bokeh=new T.BokehPass(st.scene,st.cam,{focus:st.focus,aperture:opt.dof===true?.00022:opt.dof,maxblur:.0028});c.addPass(st.bokeh);}else st.bokeh=null;
      if(lvl>=2&&T.ShaderPass&&opt.speed){st.blur=new T.ShaderPass({uniforms:{tDiffuse:{value:null},amt:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:'uniform sampler2D tDiffuse;uniform float amt;varying vec2 vUv;void main(){vec2 d=vUv-vec2(.5,.45);float k=amt*smoothstep(.08,.6,length(d));vec4 c=vec4(0.);for(int i=0;i<8;i++){c+=texture2D(tDiffuse,vUv-d*k*float(i)/7.);}gl_FragColor=c/8.;}'});st.blur.enabled=false;c.addPass(st.blur);}else st.blur=null;
      if(T.UnrealBloomPass)c.addPass(new T.UnrealBloomPass(new T.Vector2(st.w||300,st.h||200),opt.bloom==null?.16:opt.bloom,.6,.96));
      if(T.OutputPass)c.addPass(new T.OutputPass());st.fx=c;st.fxFor=st.scene;st.fxCam=st.cam;if(st.spd)st.setSpeed(st.spd);}
    st.setFocus=d=>{st.focus=d;if(st.bokeh)st.bokeh.uniforms.focus.value=d;};
    /* streaking toward the edges at speed: v from 0 (none) to about 1 (flat out). Sharp in the middle, where you are looking. */
    st.setSpeed=v=>{st.spd=v;if(st.blur){const a=Math.max(0,Math.min(.085,v*.085));st.blur.uniforms.amt.value=a;st.blur.enabled=a>.004;}};st.setDof=on=>{if(st.bokeh)st.bokeh.enabled=!!on;};
    st.size=(w,h)=>{st.w=w;st.h=h;r.setSize(w,h,true);if(st.cam&&st.cam.isPerspectiveCamera){st.cam.aspect=w/h;st.cam.updateProjectionMatrix();}if(st.fx)st.fx.setSize(w,h);st.dirty=true;};
    const loop=now=>{if(st.stop)return;requestAnimationFrame(loop);const dt=Math.max(0,Math.min(.05,(now-st.last)/1000))||0;/* never a negative or missing step: the first frame after a pause can report an earlier time */st.last=now;if(document.hidden)return;const on=st.live();if(on&&st.tick)st.tick(dt,now);
      if((st.dirty||on)&&st.scene&&st.cam){st.dirty=false;if(wantFx&&(st.fxFor!==st.scene||st.fxCam!==st.cam))buildFx();
        if(st.fx)st.fx.render();else r.render(st.scene,st.cam);
        const gap=now-(st.prev||now);st.prev=now;if(st.fx&&on&&force!=='1'&&gap>0&&gap<400){st.frames++;if(st.frames>6){st.slow=st.slow*.88+(gap>42?1:0)*.12;if(st.slow>.7){st.lvl--;st.slow=0;st.frames=0;buildFx();}}}}else st.prev=0;};
    requestAnimationFrame(loop);return st;}
  /* Daylight for a whole scene in one call: a physically based sky with the sun where you say, a sun light with
     shadows from the same direction, soft fill, clouds, and reflections taken from that sky. o: {az, el (degrees),
     at, box, night, overcast, turbidity, clouds, seed, sunPower}. Returns {sun (light), dir (Vector3 to the sun)}. */
  function atmos(sc,st,o){o=o||{};const el=(o.el==null?38:o.el)*Math.PI/180,az=(o.az==null?-40:o.az)*Math.PI/180,dir=new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
    const night=!!o.night,over=!!o.overcast,warm=Math.max(0,1-el/.5);
    let skyObj=null;
    if(T.Sky&&!night){const sky=new T.Sky();sky.scale.setScalar(4000);const u=sky.material.uniforms;u.turbidity.value=o.turbidity==null?(over?12:3.2):o.turbidity;u.rayleigh.value=over?.6:(o.rayleigh==null?1.6:o.rayleigh);u.mieCoefficient.value=over?.02:.006;u.mieDirectionalG.value=.82;u.sunPosition.value.copy(dir);sky.material.fog=false;sc.add(sky);skyObj=sky;}
    else{const d=dome(night?{top:'#03060f',mid:'#0b1530',low:'#1b2a4a',clouds:6,cloudA:.1,stars:1,seed:o.seed}:{seed:o.seed});sc.add(d);skyObj=d;}
    if(!night){const cl=dome({r:1800,top:'rgba(0,0,0,0)',mid:'rgba(0,0,0,0)',low:'rgba(0,0,0,0)',clouds:o.clouds==null?(over?46:16):o.clouds,cloudA:over?.85:.6,cloudC:over?'200,206,214':'255,255,255',seed:(o.seed||3)+9});cl.material.transparent=true;cl.material.map=tex(1024,512,(x,W,H)=>{x.clearRect(0,0,W,H);const R=rng((o.seed||3)+9),n=o.clouds==null?(over?60:18):o.clouds;
        for(let i=0;i<n;i++){const cx=R()*W,cy=H*(over?.05+R()*.42:.2+R()*.26),w=80+R()*170;for(let k=0;k<10;k++){const px=cx+(R()-.5)*w,py=cy+(R()-.5)*w*.14,rr=w*(.14+R()*.2),cg=x.createRadialGradient(px,py,1,px,py,rr),al=(over?.75:.55)*(.5+R()*.5),c=over?'196,202,210':'255,255,255';cg.addColorStop(0,`rgba(${c},${al})`);cg.addColorStop(1,`rgba(${c},0)`);x.fillStyle=cg;x.fillRect(px-rr,py-rr,rr*2,rr*2);}}});cl.renderOrder=-9;sc.add(cl);}
    // reflections and soft ambient light from the sky itself
    if(T.PMREMGenerator&&st&&st.r){try{const pm=new T.PMREMGenerator(st.r),es=new T.Scene();if(T.Sky&&!night){const s2=new T.Sky();s2.scale.setScalar(4000);Object.keys(skyObj.material.uniforms).forEach(k=>{const v=skyObj.material.uniforms[k].value;if(v&&v.copy)s2.material.uniforms[k].value.copy(v);else s2.material.uniforms[k].value=v;});es.add(s2);}
        else es.add(dome(night?{top:'#070c1c',mid:'#16213f',low:'#2b3a5c',clouds:0}:{clouds:0}));
        const gnd=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.MeshBasicMaterial({color:o.ground||0x4f7a3a}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-2;es.add(gnd);
        sc.environment=pm.fromScene(es,0,1,5000).texture;sc.environmentIntensity=night?.5:(over?.6:.42);pm.dispose();}catch(e){}}
    const sunCol=new T.Color().setHSL(.1-.04*warm,.35+.5*warm,.93-.12*warm);
    sc.add(new T.HemisphereLight(night?0x8fa3d8:0xcfe2ff,o.ground||0x55704a,night?.35:(over?.7:.3)));
    const d=new T.DirectionalLight(night?0xdfe8ff:(over?0xe8edf2:sunCol.getHex()),night?(o.sunPower||1.9):(over?.9:(o.sunPower||3.1))),at=o.at||[0,0,0];
    d.position.set(at[0]+dir.x*120,at[1]+dir.y*120,at[2]+dir.z*120);d.target.position.set(at[0],at[1],at[2]);sc.add(d.target);
    d.castShadow=true;const b=o.box||40,c=d.shadow.camera;c.left=-b;c.right=b;c.top=b;c.bottom=-b;c.near=1;c.far=320;d.shadow.mapSize.set(o.map||2048,o.map||2048);d.shadow.bias=-.0005;d.shadow.normalBias=.035;d.shadow.radius=over?6:2.5;sc.add(d);
    const hz=night?0x18233c:(over?0xc4ccd4:new T.Color().setHSL(.58-.5*warm*.12,.3,.86-.06*warm).getHex());sc.background=new T.Color(hz);sc.fog=new T.Fog(hz,o.fogNear||140,o.fogFar||(night?420:900));
    return {sun:d,dir,haze:hz};}
  /* Lift an older scene (plain renderer, no shadows) to the same look: filmic tone mapping, soft sun shadows that follow
     the camera's target, and reflections from a sky or a lit room. Returns {render(scene,cam,at)}. o: {indoor, box, exposure, env} */
  function lift(r,sc,o){o=o||{};try{r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=o.exposure||1.0;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;}catch(e){}
    let sun=null;sc.traverse(x=>{if(x.isDirectionalLight&&!sun)sun=x;if(x.isHemisphereLight)x.intensity*=o.fill||.55;});if(!sun){sun=new T.DirectionalLight(0xfff4e0,1.5);sun.position.set(30,60,20);sc.add(sun);}
    const dir=sun.position.clone().sub(sun.target.position).normalize();if(dir.y<.35){dir.y=.35;dir.normalize();}sun.intensity*=o.key||1.55;sun.castShadow=true;const b=o.box||22,c=sun.shadow.camera;c.left=-b;c.right=b;c.top=b;c.bottom=-b;c.near=1;c.far=260;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;sun.shadow.radius=3;if(!sun.target.parent)sc.add(sun.target);
    try{if(T.PMREMGenerator){const pm=new T.PMREMGenerator(r);if(o.indoor&&T.RoomEnvironment)sc.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;else if(T.Sky){const es=new T.Scene(),sk=new T.Sky();sk.scale.setScalar(4000);const u=sk.material.uniforms;u.turbidity.value=3.2;u.rayleigh.value=1.6;u.mieCoefficient.value=.006;u.mieDirectionalG.value=.82;u.sunPosition.value.copy(dir);es.add(sk);const gnd=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.MeshBasicMaterial({color:o.ground||0x4f7a3a}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-2;es.add(gnd);sc.environment=pm.fromScene(es,0,1,5000).texture;}
        sc.environmentIntensity=o.env==null?(o.indoor?.3:.22):o.env;pm.dispose();}}catch(e){}
    const bb=new T.Box3(),sz=new T.Vector3();let n=0;
    const mark=()=>{sc.traverse(x=>{if(!x.isMesh||x.userData._lf)return;x.userData._lf=1;const m=x.material;if(!m||m.isMeshBasicMaterial||m.transparent&&m.opacity<.9){return;}try{if(!x.geometry.boundingBox)x.geometry.computeBoundingBox();x.geometry.boundingBox.getSize(sz);}catch(e){return;}
        const flat=Math.min(sz.x,sz.y,sz.z)<1e-3||x.geometry.type==='PlaneGeometry'||x.geometry.type==='CircleGeometry'||x.geometry.type==='RingGeometry'||x.geometry.type==='ShapeGeometry',big=Math.max(sz.x,sz.y,sz.z)>(o.big||30);x.receiveShadow=true;x.castShadow=!flat&&!big;if(m.isMeshStandardMaterial&&m.envMapIntensity===1)m.envMapIntensity=o.gloss||1;});};
    const _f=new T.Vector3();return window.__lf={sc,sun,render(scene,cam,at){if(n++%20===0)mark();if(!at){cam.getWorldDirection(_f);at=_f.multiplyScalar(o.ahead||14).add(cam.position);}if(at){sun.target.position.set(at.x,0,at.z);sun.position.set(at.x+dir.x*90,dir.y*90,at.z+dir.z*90);}r.render(scene,cam);}};}
  /* indoor lighting: reflections from a lit room, a dark backdrop and a few lamps. o: {intensity, bg, lamps:[[x,y,z,power]]} */
  function indoor(sc,st,o){o=o||{};sc.background=new T.Color(o.bg==null?0x0b0d14:o.bg);sc.fog=new T.Fog(o.bg==null?0x0b0d14:o.bg,o.fogNear||30,o.fogFar||90);
    if(T.PMREMGenerator&&T.RoomEnvironment&&st&&st.r){try{const pm=new T.PMREMGenerator(st.r);sc.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;sc.environmentIntensity=o.intensity==null?.55:o.intensity;pm.dispose();}catch(e){}}
    sc.add(new T.AmbientLight(0xffffff,o.amb==null?.35:o.amb));sc.add(new T.HemisphereLight(0xfff4e2,0x2a2018,o.hemi==null?.6:o.hemi));
    const d=new T.DirectionalLight(0xfff1dc,o.key==null?2.2:o.key),at=o.at||[0,0,0],p=o.pos||[3,12,6];d.position.set(at[0]+p[0],at[1]+p[1],at[2]+p[2]);d.target.position.set(at[0],at[1],at[2]);sc.add(d.target);d.castShadow=true;
    const b=o.box||8,c=d.shadow.camera;c.left=-b;c.right=b;c.top=b;c.bottom=-b;c.near=.5;c.far=60;d.shadow.mapSize.set(2048,2048);d.shadow.bias=-.0004;d.shadow.normalBias=.02;d.shadow.radius=4;sc.add(d);return d;}
  /* a soft dark patch to ground something on the floor */
  let BLOB=null;function blob(r,op){BLOB=BLOB||tex(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.6,'rgba(0,0,0,.25)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
    const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map:BLOB,transparent:true,opacity:op==null?.7:op,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.015;m.renderOrder=1;return m;}
  /* grass you can believe: colour, mowing bands (or a checkerboard), and a fine bump so the light catches it */
  function turf(a,b,o){o=o||{};const n=o.stripes||8,rep=o.rep||[1,1],map=tex(1024,1024,(x,W,H)=>{for(let i=0;i<n;i++)for(let k=0;k<(o.check?n:1);k++){x.fillStyle=(i+k)%2?a:b;x.fillRect(o.check?k*W/n:0,i*H/n,o.check?W/n+1:W,H/n+1);}
      noise(x,W,H,70000,['rgba(20,60,15,.14)','rgba(190,225,120,.10)','rgba(0,0,0,.07)','rgba(255,255,200,.05)'],1.7,o.seed);noise(x,W,H,500,['rgba(120,100,50,.07)','rgba(255,255,255,.035)','rgba(30,70,20,.07)'],14,(o.seed||3)+5);},rep);
    const bump=tex(512,512,(x,W,H)=>{x.fillStyle='#808080';x.fillRect(0,0,W,H);noise(x,W,H,40000,['rgba(255,255,255,.35)','rgba(0,0,0,.35)'],1.5,(o.seed||3)+8);},[rep[0]*6,rep[1]*6]);
    return new T.MeshStandardMaterial({map,bumpMap:bump,bumpScale:o.bump==null?.6:o.bump,roughness:o.rough==null?.93:o.rough,metalness:0,envMapIntensity:.45});}
  /* a darkened edge and a touch of contrast on the picture, like a broadcast camera */
  function lens(wrap){if(!wrap||wrap.querySelector('.s3dv'))return;const d=document.createElement('div');d.className='s3dv';d.style.cssText='position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 58%,rgba(0,0,0,.26) 100%)';wrap.insertBefore(d,wrap.querySelector('canvas').nextSibling);}
  /* sun + sky light. o.box = half-size of the area that needs shadows, o.at = its centre */
  function lights(sc,o){o=o||{};sc.add(new T.HemisphereLight(o.sky||0xdfeeff,o.ground||0x55704a,o.hemi==null?1.25:o.hemi));sc.add(new T.AmbientLight(0xffffff,o.amb==null?.25:o.amb));
    const d=new T.DirectionalLight(o.sun||0xfff1d6,o.dir==null?2.4:o.dir),at=o.at||[0,0,0],p=o.pos||[-30,45,20];d.position.set(at[0]+p[0],at[1]+p[1],at[2]+p[2]);d.target.position.set(at[0],at[1],at[2]);sc.add(d.target);
    if(o.shadow!==false){d.castShadow=true;const b=o.box||40,c=d.shadow.camera;c.left=-b;c.right=b;c.top=b;c.bottom=-b;c.near=1;c.far=o.far||260;d.shadow.mapSize.set(o.map||2048,o.map||2048);d.shadow.bias=-.0006;d.shadow.normalBias=.04;}sc.add(d);return d;}
  const sh=(m,c,r)=>{m.castShadow=c!==false;m.receiveShadow=r!==false;return m;};
  function box(w,h,d,mat,x,y,z){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x||0,y||0,z||0);return sh(m);}
  function cyl(r0,r1,h,mat,x,y,z,seg){const m=new T.Mesh(new T.CylinderGeometry(r0,r1,h,seg||16),mat);m.position.set(x||0,y||0,z||0);return sh(m);}
  function ball(r,mat,x,y,z){const m=new T.Mesh(new T.SphereGeometry(r,24,16),mat);m.position.set(x||0,y||0,z||0);return sh(m);}
  function flat(w,d,mat,x,y,z){const m=new T.Mesh(new T.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x||0,y||0,z||0);m.receiveShadow=true;return m;}
  function ring(r0,r1,color,o){const m=new T.Mesh(new T.RingGeometry(r0,r1,40),bas(color,Object.assign({side:T.DoubleSide,transparent:true,depthTest:false},o||{})));m.renderOrder=5;return m;}
  /* A jointed athlete about h tall, feet at y=0, facing -z. Limbs and torso are turned shapes (shoulders, chest,
     calves), with hands, boots, ears, eyes, hair, a collar and a shirt number. userData holds the joints so games
     can pose them: hips (whole body), hipL/hipR (thigh), kneeL/kneeR (shin), spine (upper body), shL/shR (upper arm),
     elL/elR (forearm), head. Options: shirt, hoops (second shirt colour), shorts, socks, boots, skin, hair, num,
     long (long sleeves and legs, for winter kit), suit (one colour over everything), gloves, helmet, cap, bib. */
  /* keep the soles (and anything fixed to them, like skis) level whatever the legs are doing */
  function level(p){const u=p.userData;u.footL.rotation.x=u.hipL.rotation.x+u.kneeL.rotation.x;u.footR.rotation.x=u.hipR.rotation.x+u.kneeR.rotation.x;}
  /* stand a figure on the ground for whatever its legs are doing: hip height from the longer leg, soles level */
  function plant(p,dx,dz){const u=p.userData,h=u.h,e=(H,K)=>(.02+.25*Math.cos(H.rotation.x)+.262*Math.cos(H.rotation.x+K.rotation.x))*Math.cos(H.rotation.z),y=h*Math.max(e(u.hipL,u.kneeL),e(u.hipR,u.kneeR));
    u.hips.position.set(dx||0,y,dz||0);u.spine.position.set(dx||0,y+h*.025,dz||0);level(p);}
  /* several shapes as one mesh: list of [geometry, x, y, z, sx, sy, sz, rx] */
  function fuse(list,mat){const pos=[],nor=[],m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),n3=new T.Matrix3(),v=new T.Vector3();
    list.forEach(([ge,x,y,z,sx,sy,sz,rx,rz])=>{const g2=ge.index?ge.toNonIndexed():ge,p=g2.attributes.position,n=g2.attributes.normal;m4.compose(v.set(x||0,y||0,z||0),q.setFromEuler(e.set(rx||0,0,rz||0)),new T.Vector3(sx||1,sy||1,sz||1));n3.getNormalMatrix(m4);
      for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m4);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(n3).normalize();nor.push(v.x,v.y,v.z);}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return sh(new T.Mesh(g,mat));}
  function person(o){o=o||{};const h=o.h||1.8,g=new T.Group(),R=rng(o.seed||1);
    const skin=std(o.skin||[0xe0b48f,0xc98f63,0x9a6a45,0x6f4a30][Math.floor(R()*4)],{roughness:.62});
    const shirtMap=o.hoops!=null?tex(8,64,(x,W,H)=>{for(let i=0;i<8;i++){x.fillStyle='#'+new T.Color(i%2?o.hoops:(o.shirt||0x2d6cdf)).getHexString();x.fillRect(0,i*H/8,W,H/8+1);}}):null;
    const shirt=std(shirtMap?0xffffff:(o.shirt||0x2d6cdf),{roughness:.88,map:shirtMap}),plain=std(o.shirt||0x2d6cdf,{roughness:.88});
    const shorts=std(o.suit||o.shorts||0x1b2a44,{roughness:.9}),socks=std(o.suit||o.socks||o.shirt||0x2d6cdf,{roughness:.9}),boots=std(o.boots||0x16181c,{roughness:.45}),glove=o.gloves!=null?std(o.gloves,{roughness:.8}):skin;
    const body=o.suit!=null?std(o.trim!=null?0xffffff:o.suit,{roughness:.6,map:o.trim!=null?tex(64,8,(x,W,H)=>{const c=n=>'#'+new T.Color(n).getHexString();x.fillStyle=c(o.suit);x.fillRect(0,0,W,H);x.fillStyle=c(o.trim);x.fillRect(W*.17,0,W*.16,H);x.fillRect(W*.67,0,W*.16,H);}):null}):null;
    g.add(blob(h*.42,.6));
    /* The body is one skinned mesh: each part follows its own joint, and near a joint it is shared with the neighbouring
       part, so elbows, knees, shoulders and the waist bend as one surface instead of showing as separate pieces. */
    const parts=[],mats=[],mi=m=>{let k=mats.indexOf(m);if(k<0){mats.push(m);k=mats.length-1;}return k;};
    const LG=(pts,seg)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0]*h,p[1]*h)),seg||20);
    const part=(geo,mat,bone,w)=>parts.push({geo,mat:mi(mat),bone,w:w||{}});
    const joint=(x,y,z)=>{const p=new T.Bone();p.position.set(x*h,y*h,(z||0)*h);return p;};
    const hips=joint(0,.525);g.add(hips);
    {const pg=LG([[0,-.055],[.07,-.05],[.092,-.01],[.09,.03],[.082,.06]]);pg.scale(1,1,.72);part(pg,body||shorts,hips);}
    /* Limb joints bend the way games write them: negative swings a limb forward (thigh, upper arm, forearm), and a positive
       knee angle folds the shin back. Same sign as the spine, where negative leans forward. (A plain x turn does the opposite for a limb that hangs down, which gave backward knees.) */
    const _fq=new T.Quaternion(),_fe=new T.Euler();
    const fwd=j=>{j.updateMatrix=function(){_fq.setFromEuler(_fe.set(-this.rotation.x,this.rotation.y,this.rotation.z,this.rotation.order));this.matrix.compose(this.position,_fq,this.scale);this.matrixWorldNeedsUpdate=true;};};
    const leg=sx=>{const hip=joint(sx*.052,-.02),knee=joint(0,-.25),legM=body||(o.long?shorts:skin),B=.07*h;
      part(LG([[0,0],[.058,-.005],[.064,-.07],[.056,-.17],[.046,-.245],[0,-.25]]),legM,hip,{up:hips,dn:knee,L:.25*h,b:B});
      if(!o.long&&!body)part(LG([[.062,0],[.07,-.05],[.074,-.13],[.07,-.135],[.06,-.02]]),shorts,hip,{up:hips,L:.25*h,b:B});
      part(new T.SphereGeometry(.0445*h,14,10),legM,knee,{mix:hip});
      part(LG([[0,0],[.044,-.005],[.051,-.075],[.041,-.16],[.031,-.225],[0,-.23]]),body||(o.long?shorts:socks),knee,{up:hip,L:.23*h,b:B});
      const foot=new T.Group();foot.position.set(0,-.235*h,0);const up=sh(new T.Mesh(new T.SphereGeometry(.045*h,14,10),boots));up.scale.set(.9,.62,2.05);up.position.set(0,-.012*h,-.045*h);foot.add(up);
      foot.add(box(.07*h,.012*h,.17*h,std(0xf4f4f0,{roughness:.6}),0,-.036*h,-.045*h));knee.add(foot);hip.add(knee);hips.add(hip);[hip,knee].forEach(fwd);return [hip,knee,foot];};
    const [hipL,kneeL,footL]=leg(-1),[hipR,kneeR,footR]=leg(1);
    const spine=joint(0,.55);g.add(spine);
    {const tg=LG([[0,-.02],[.082,-.015],[.086,.04],[.098,.13],[.112,.21],[.108,.26],[.07,.295],[.036,.31],[0,.31]],18);tg.scale(1,1,.62);part(tg,body||shirt,spine,{up:hips,y0:-.02*h,b:.1*h});}
    if(o.bib!=null){const bg=LG([[.09,.03],[.1,.13],[.114,.21],[.11,.255],[.1,.25],[.09,.04]],18);bg.scale(1,1,.64);part(bg,std(o.bib,{roughness:.8}),spine);}
    /* a hand with a palm, four curled fingers and a thumb */
    const handG=sx=>fuse([[new T.SphereGeometry(.026*h,10,8),0,0,0,.55,1.15,1],[new T.CylinderGeometry(.0058*h,.005*h,.036*h,6),0,-.04*h,-.017*h,1,1,1,-.45],[new T.CylinderGeometry(.006*h,.005*h,.04*h,6),0,-.043*h,-.006*h,1,1,1,-.4],[new T.CylinderGeometry(.006*h,.005*h,.038*h,6),0,-.042*h,.006*h,1,1,1,-.4],[new T.CylinderGeometry(.0055*h,.0045*h,.032*h,6),0,-.038*h,.017*h,1,1,1,-.45],[new T.CylinderGeometry(.007*h,.0055*h,.032*h,6),-sx*.006*h,-.012*h,-.03*h,1,1,1,-1.1]],glove);
    const arm=sx=>{const s=joint(sx*.128,.262),el=joint(0,-.16),bare=!o.long||o.sleeves==='short',armM=body||(bare?skin:plain),B=.05*h;
      part(new T.SphereGeometry(.043*h,14,10),body||plain,s,{mix:spine,k:.35});
      part(LG([[0,0],[.043,-.01],[.045,-.06],[.036,-.155],[0,-.16]]),armM,s,{dn:el,L:.16*h,b:B});
      if(bare&&!body)part(LG([[.046,.005],[.05,-.04],[.051,-.085],[.046,-.088],[.04,-.01]]),plain,s);
      part(new T.SphereGeometry(.0335*h,12,9),armM,el,{mix:s});
      part(LG([[0,0],[.034,-.005],[.037,-.05],[.027,-.14],[0,-.145]]),armM,el,{up:s,L:.145*h,b:B});
      const hd=handG(sx);hd.position.y=-.168*h;el.add(hd);s.add(el);spine.add(s);[s,el].forEach(fwd);return [s,el];};
    const [shL,elL]=arm(-1),[shR,elR]=arm(1);
    const neck=cyl(.032*h,.038*h,.05*h,skin,0,.325*h,0,10);spine.add(neck);
    if(!body){const col=sh(new T.Mesh(new T.TorusGeometry(.04*h,.009*h,6,14),std(o.collar||0xffffff)));col.rotation.x=Math.PI/2;col.position.y=.305*h;spine.add(col);}
    /* head: skull, jaw, nose, ears and brow as one shape; eyes, eyebrows and mouth as another */
    const head=new T.Group();head.position.set(0,.395*h,0);
    head.add(fuse([[new T.SphereGeometry(.062*h,18,14),0,0,0,.9,1.14,1],[new T.SphereGeometry(.046*h,14,10),0,-.03*h,-.012*h,.92,.8,.95],[new T.SphereGeometry(.011*h,8,6),0,-.01*h,-.064*h,1,1.2,1.1],[new T.SphereGeometry(.014*h,8,6),-.057*h,-.004*h,0,.5,1,.8],[new T.SphereGeometry(.014*h,8,6),.057*h,-.004*h,0,.5,1,.8],[new T.SphereGeometry(.02*h,8,6),0,.022*h,-.05*h,1.5,.35,.6]],skin));
    {const dark=std(0x1c1c1c,{roughness:.35}),f=[];[-1,1].forEach(sx=>{f.push([new T.SphereGeometry(.0085*h,8,6),sx*.022*h,.01*h,-.053*h,1.15,.8,.6]);f.push([new T.BoxGeometry(.02*h,.004*h,.006*h),sx*.022*h,.024*h,-.055*h,1,1,1,0,-sx*.12]);});head.add(fuse(f,dark));
      const wh=[];[-1,1].forEach(sx=>wh.push([new T.SphereGeometry(.0105*h,8,6),sx*.022*h,.01*h,-.0505*h,1.3,.85,.5]));head.add(fuse(wh,std(0xf4f1ea,{roughness:.4})));head.add(fuse([[new T.BoxGeometry(.026*h,.0045*h,.006*h),0,-.036*h,-.052*h]],std(0x8a4a3c,{roughness:.6})));}
    if(o.helmet!=null){const hm=sh(new T.Mesh(new T.SphereGeometry(.074*h,18,12,0,6.3,0,1.75),std(o.helmet,{roughness:.3,metalness:.1})));hm.scale.set(.95,1.1,1.05);hm.position.y=.004*h;head.add(hm);head.userData.helm=hm;
      if(o.goggles!=null){const gg=sh(new T.Mesh(new T.SphereGeometry(.058*h,14,8,0,6.3,1.15,.55),std(o.goggles,{roughness:.15,metalness:.6})));gg.scale.set(1,1,1.12);gg.position.set(0,.002*h,-.008*h);head.add(gg);}}
    else{const hair=sh(new T.Mesh(new T.SphereGeometry(.066*h,16,10,0,6.3,0,1.5),std(o.hair||[0x2b2118,0x5a3d25,0x15120f,0x9c7a45][Math.floor(R()*4)],{roughness:1})));hair.scale.set(.93,1.12,1.03);hair.position.y=.006*h;hair.rotation.x=.3;head.add(hair);}
    if(o.cap!=null){const c=sh(new T.Mesh(new T.SphereGeometry(.068*h,14,10,0,6.3,0,1.45),std(o.cap)));c.scale.set(.95,1.1,1.03);c.position.y=.01*h;head.add(c);}
    spine.add(head);
    if(o.num!=null){const mk=z=>{const n=new T.Mesh(new T.PlaneGeometry(h*.13,h*.13),bas(0xffffff,{transparent:true,map:tex(64,64,(x)=>{x.clearRect(0,0,64,64);x.font='900 46px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillStyle=o.numCol||'#fff';x.fillText(String(o.num),32,34);})}));n.position.set(0,h*.17,z*h);if(z>0)n.rotation.y=0;else n.rotation.y=Math.PI;spine.add(n);};mk(.071);}
    /* bind the parts to the joints */
    {g.updateMatrixWorld(true);const bones=[hips,hipL,kneeL,hipR,kneeR,spine,shL,elL,shR,elR],bi=b=>bones.indexOf(b),pos=[],nor=[],uv=[],si=[],sw=[],grp=[],wp=new T.Vector3(),cl=v=>Math.max(0,Math.min(1,v));
      parts.sort((a,b)=>a.mat-b.mat);let n0=0;
      parts.forEach(P=>{const ge=P.geo.index?P.geo.toNonIndexed():P.geo,p=ge.attributes.position.array,nr=ge.attributes.normal.array,u2=ge.attributes.uv?ge.attributes.uv.array:null,w=P.w,cnt=p.length/3;P.bone.getWorldPosition(wp);
        for(let i=0;i<cnt;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];pos.push(x+wp.x,y+wp.y,z+wp.z);nor.push(nr[i*3],nr[i*3+1],nr[i*3+2]);uv.push(u2?u2[i*2]:0,u2?u2[i*2+1]:0);
          let a=bi(P.bone),b2=a,c2=a,wb=0,wc=0;if(w.mix){b2=bi(w.mix);wb=w.k==null?.5:w.k;}else{if(w.up){b2=bi(w.up);wb=.5*(1-cl(Math.abs(y-(w.y0||0))/w.b));}if(w.dn){c2=bi(w.dn);wc=.5*cl((-y-(w.L-w.b))/w.b);}}
          si.push(a,b2,c2,0);sw.push(1-wb-wc,wb,wc,0);}
        if(grp.length&&grp[grp.length-1].m===P.mat)grp[grp.length-1].c+=cnt;else grp.push({s:n0,c:cnt,m:P.mat});n0+=cnt;});
      const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(pos,3));bg.setAttribute('normal',new T.Float32BufferAttribute(nor,3));bg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));bg.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));bg.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));grp.forEach(q=>bg.addGroup(q.s,q.c,q.m));
      const sm=new T.SkinnedMesh(bg,mats);sm.castShadow=true;sm.receiveShadow=true;sm.frustumCulled=false;g.add(sm);sm.bind(new T.Skeleton(bones));g.userData.body=sm;}
    Object.assign(g.userData,{hips,hipL,hipR,kneeL,kneeR,footL,footR,spine,shL,shR,elL,elR,head,h});return g;}
  /* Put a hand on a point: two-bone reach for one arm. side 'L' or 'R'; p = target in the person's own space
     (before the person's position/rotation); hint = which way the elbow should stick out. */
  const _q1=new T.Quaternion(),_q2=new T.Quaternion(),_m=new T.Matrix4(),DOWN=new T.Vector3(0,-1,0);
  function reach(person,side,p,hint){const u=person.userData,h=u.h,S=side==='L'?u.shL:u.shR,E=side==='L'?u.elL:u.elR,L1=.16*h,L2=.172*h;
    u.spine.updateMatrix();_m.copy(u.spine.matrix).invert();const t=p.clone().applyMatrix4(_m).sub(S.position);let d=t.length();const dir=t.clone().normalize();d=Math.max(.06,Math.min(L1+L2-.002,d));
    const A=Math.acos(Math.max(-1,Math.min(1,(L1*L1+d*d-L2*L2)/(2*L1*d)))),n=new T.Vector3().crossVectors(dir,hint||new T.Vector3(0,-1,.4)).normalize();if(!isFinite(n.x)||n.lengthSq()<.5)n.set(1,0,0);
    const up=dir.clone().applyAxisAngle(n,A),el=up.clone().multiplyScalar(L1),fore=dir.clone().multiplyScalar(d).sub(el).normalize();
    _q1.setFromUnitVectors(DOWN,up);S.quaternion.copy(_q1);_q2.copy(_q1).invert();E.quaternion.setFromUnitVectors(DOWN,fore.applyQuaternion(_q2));S.rotation.x=-S.rotation.x;E.rotation.x=-E.rotation.x;}
  function tree(h,c,seed){const g=new T.Group(),R=rng(seed||3);g.add(cyl(h*.03,h*.055,h*.34,std(0x5b4027,{roughness:1}),0,h*.17,0,7));const m=std(c||0x2a5d34,{roughness:1,flatShading:true});
    [[.36,.44,.4],[.29,.4,.58],[.22,.36,.75],[.14,.3,.9]].forEach(([r,hh,y])=>{const k=sh(new T.Mesh(new T.CylinderGeometry(0,h*r,h*hh,8),m));k.position.y=h*y;k.rotation.y=R()*3;g.add(k);});return g;}
  /* A fir with drooping tiers and snow on the boughs: one mesh, from a small set of cached shapes. */
  const _firs={};let _firM=null;
  function fir(h,seed,snowy){const v=Math.abs(seed||0)%6,key=v+'|'+(snowy===false?0:1);let geo=_firs[key];
    if(!geo){const R=rng(v*7+3),pos=[],col=[],nor=[],C=n=>new T.Color(n);
      const add=(g,c,jit)=>{const ng=g.toNonIndexed(),p=ng.attributes.position.array,n=ng.attributes.normal.array;for(let i=0;i<p.length;i+=3){pos.push(p[i],p[i+1],p[i+2]);nor.push(n[i],n[i+1],n[i+2]);const k=1+(jit?Math.sin(p[i]*91+p[i+2]*57+p[i+1]*33)*jit:0);col.push(c.r*k,c.g*k,c.b*k);}};
      const tr=new T.CylinderGeometry(.016,.034,.3,6);tr.translate(0,.15,0);add(tr,C(0x4a3421));const tiers=7+v%2;
      for(let i=0;i<tiers;i++){const f=i/(tiers-1),r=.2*(1-f*.84)*(.88+R()*.24),hh=.27-.11*f,y=.14+f*.67,c=new T.ConeGeometry(r,hh,10,1,true);c.translate(0,hh/2,0);c.rotateY(R()*3);c.translate((R()-.5)*.012,y,(R()-.5)*.012);add(c,C(0x18382a).lerp(C(0x2c573a),R()),.3);
        if(snowy!==false){const sn=new T.ConeGeometry(r*.7,hh*.66,10,1,true);sn.translate(0,hh*.33,0);sn.rotateY(R()*3);sn.translate(0,y+hh*.36,0);add(sn,C(0xf3f7fc),.03);}}
      geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));_firs[key]=geo;}
    if(!_firM)_firM=std(0xffffff,{vertexColors:true,roughness:1,side:T.DoubleSide});const m=new T.Mesh(geo,_firM),R2=rng((seed||1)*13+5),w=h*(.85+R2()*.4);m.scale.set(w,h,w);m.rotation.y=R2()*6;m.castShadow=true;return m;}
  /* A mountain range on an arc: smooth ridges with gullies, rock below the snow line, forest at the foot. One mesh.
     o: r (distance), depth, h (peak height), a0/a1 (arc in radians, 0 = straight ahead down -z), base (y of the foot), snow (0..1 height of the snow line) */
  function mountains(o){o=o||{};const R=rng(o.seed||5),N=o.n||110,J=9,r=o.r||700,dep=o.depth||r*.45,H=o.h||260,a0=o.a0==null?-1.5:o.a0,a1=o.a1==null?1.5:o.a1,base=o.base||0,sl=o.snow==null?.42:o.snow;
    const ph=[R()*6,R()*6,R()*6,R()*6,R()*6],f=[2.1+R(),4.3+R()*2,9+R()*3,19+R()*6,41+R()*9];
    const ridge=a=>{let v=.5+.32*Math.sin(a*f[0]+ph[0])+.2*Math.sin(a*f[1]+ph[1]);v=Math.abs(v)*.8+.2;v+=.12*Math.sin(a*f[2]+ph[2])+.05*Math.sin(a*f[3]+ph[3]);const e=Math.min(1,(a-a0)/.25,(a1-a)/.25);return Math.max(.08,v)*H*(.35+.65*Math.max(0,e));};
    const pos=[],col=[],idx=[],rock=new T.Color(o.rock||0x6b7888),rock2=new T.Color(o.rock2||0x4d596b),snow=new T.Color(0xf5f8fc),wood=new T.Color(o.wood||0x2a4336),c=new T.Color();
    for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N,h=ridge(a);for(let j=0;j<=J;j++){const u=j/J,rise=Math.pow(u,1.25),g=Math.sin(a*f[4]+ph[4]+u*5)*.5+Math.sin(a*f[3]*2.3+u*11)*.5,rr=r-dep*(1-u)+g*dep*.05*u,y=base+h*rise*(1+g*.07*(1-u));
        pos.push(Math.sin(a)*rr,y,-Math.cos(a)*rr);const hn=(y-base)/H,sn=hn>sl+g*.07+.04*Math.sin(a*77)?1:0;
        if(sn)c.copy(snow).lerp(rock,.1*Math.max(0,-g));else if(hn<.1+.04*g)c.copy(wood).lerp(snow,.25+.2*g);else c.copy(rock).lerp(rock2,.5+.5*g).lerp(snow,Math.max(0,.35*(hn/sl)+.1*g));col.push(c.r,c.g,c.b);
        if(i&&j){const A=(i-1)*(J+1)+j-1,B=A+1,Cc=i*(J+1)+j-1,D=Cc+1;idx.push(A,Cc,B,B,Cc,D);}}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    const m=new T.Mesh(g,std(0xffffff,{vertexColors:true,roughness:1,side:T.DoubleSide,envMapIntensity:.4}));m.castShadow=false;m.receiveShadow=false;m.frustumCulled=false;if(o.at)m.position.set(o.at[0],0,o.at[2]);return m;}
  /* Short-lived spray (snow off a ski, dust off a pin): emit(pos,vel,spread,count), step(dt). */
  function spray(n,o){o=o||{};const pos=new Float32Array(n*3).fill(-999),vel=new Float32Array(n*3),life=new Float32Array(n),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));let k=0,live=0;
    const dot=tex(32,32,x=>{const rg=x.createRadialGradient(16,16,1,16,16,15);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=rg;x.fillRect(0,0,32,32);});
    const p=new T.Points(g,new T.PointsMaterial({color:o.color||0xffffff,map:dot,size:o.size||.16,transparent:true,opacity:o.opacity==null?.85:o.opacity,depthWrite:false}));p.frustumCulled=false;const G=o.gravity==null?6:o.gravity;
    p.emit=(at,v,spread,count)=>{for(let i=0;i<(count||8);i++){const j=k++%n;pos[j*3]=at.x+(Math.random()-.5)*.1;pos[j*3+1]=at.y;pos[j*3+2]=at.z+(Math.random()-.5)*.1;vel[j*3]=v.x+(Math.random()-.5)*spread;vel[j*3+1]=v.y+Math.random()*spread*.6;vel[j*3+2]=v.z+(Math.random()-.5)*spread;life[j]=(o.life||.7)*(.5+Math.random()*.7);}live=1;};
    p.step=dt=>{if(!live)return false;live=0;for(let j=0;j<n;j++){if(life[j]<=0)continue;life[j]-=dt;if(life[j]<=0){pos[j*3+1]=-999;continue;}live=1;vel[j*3+1]-=G*dt;pos[j*3]+=vel[j*3]*dt;pos[j*3+1]+=vel[j*3+1]*dt;pos[j*3+2]+=vel[j*3+2]*dt;}g.attributes.position.needsUpdate=true;return true;};return p;}
  /* one row of seated fans painted on a strip; repeated and offset per tier */
  function fans(seed,night,mood){const R=rng(seed||7),C=['#c0392b','#f2c94c','#f4f4f0','#2d6cdf','#23272e','#3f9b5b','#e67e22','#7b4fb0','#8a9099','#1e6e7a'],SK=['#f0c9a4','#d9a47a','#a8744f','#6d4a32'];
    return tex(2048,128,(x,W,H)=>{x.fillStyle=night?'#20242c':'#3b4048';x.fillRect(0,0,W,H);const n=96,w=W/n;for(let i=0;i<n;i++){const cx=i*w+w/2+(R()-.5)*3,up=R()<(mood||.12),bob=(R()-.5)*8;
        x.fillStyle=C[Math.floor(R()*C.length)];x.globalAlpha=night?.75:1;x.beginPath();if(x.roundRect)x.roundRect(cx-w*.42,58+bob,w*.84,70,7);else x.rect(cx-w*.42,58+bob,w*.84,70);x.fill();
        if(up){x.lineWidth=5;x.strokeStyle=x.fillStyle;x.beginPath();x.moveTo(cx-w*.35,66+bob);x.lineTo(cx-w*.5,24+bob);x.moveTo(cx+w*.35,66+bob);x.lineTo(cx+w*.5,24+bob);x.stroke();}
        x.fillStyle=SK[Math.floor(R()*SK.length)];x.beginPath();x.arc(cx,44+bob,w*.27,0,7);x.fill();
        x.fillStyle=['#2b2118','#5a3d25','#111','#c9b27c','#7a7a7a'][Math.floor(R()*5)];x.beginPath();x.arc(cx,40+bob,w*.28,Math.PI,0);x.fill();x.globalAlpha=1;}});}
  /* a tiered stand w wide: rows of fans on steps, a back wall and a roof. Faces +z. */
  function stand(w,o){o=o||{};const g=new T.Group(),rows=o.rows||9,rise=o.rise||1.0,run=o.run||1.1,base=o.base||1.2,ft=o.ft||fans(o.seed,o.night,o.mood),conc=std(o.night?0x3a3f4a:0x8a8f96,{roughness:1});
    for(let i=0;i<rows;i++){const stp=box(w,rise,run,conc,0,base+rise*(i-.5),-i*run);stp.castShadow=false;g.add(stp);const t=ft.clone();t.needsUpdate=true;t.wrapS=T.RepeatWrapping;t.repeat.set(w/52,1);t.offset.x=(i*.37)%1;
      const p=new T.Mesh(new T.PlaneGeometry(w,1.25),new T.MeshBasicMaterial({map:t,color:o.tint||(o.night?0x8690a3:0xb9bcc2)}));p.position.set(0,base+rise*i+.62,-i*run+.2);g.add(p);}
    const top=base+rows*rise;g.add(box(w,top+2.6,.6,std(o.night?0x262b36:0x596069),0,(top+2.6)/2,-rows*run-.3));
    if(o.roof!==false){const rf=box(w+4,.5,rows*run*.95,std(o.night?0x1b2029:0x9aa0a8,{roughness:.8,metalness:0,envMapIntensity:.2}),0,top+3,-rows*run*.5);rf.rotation.x=-.08;g.add(rf);for(let x=-w/2+4;x<=w/2-4;x+=Math.max(14,w/9))g.add(cyl(.22,.22,top+2.8,std(0x30363f),x,(top+2.8)/2,-rows*run-.1,8));}
    g.add(box(w,base,.5,std(0x1d2430),0,base/2,run*.6));return g;}
  /* advertising boards: coloured panels with made-up words */
  function boards(w,h,seed){const R=rng(seed||5),WORDS=['KIWI','TALLY','LINEUP','PLAY DAILY','KIWISART','GAMES','SPLIT','STONES'],C=[['#10367a','#fff'],['#fffdf6','#141414'],['#f2b705','#141414'],['#b3261e','#fff'],['#1f7a45','#fff']];
    const t=tex(2048,64,(x,W,H)=>{const n=10;for(let i=0;i<n;i++){const c=C[Math.floor(R()*C.length)];x.fillStyle=c[0];x.fillRect(i*W/n,0,W/n,H);x.fillStyle=c[1];x.font='900 34px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(WORDS[Math.floor(R()*WORDS.length)],i*W/n+W/n/2,H/2+2);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(i*W/n,0,2,H);}});
    return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));}
  /* rain: short streaks that fall and wrap inside a box; fall(): soft flakes. Call .step(dt, windX, fallSpeed). */
  function rain(n,mn,mx,o){o=o||{};const pos=new Float32Array(n*6),sz=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]],len=o.len||.55;
    for(let i=0;i<n;i++){const x=mn[0]+Math.random()*sz[0],y=mn[1]+Math.random()*sz[1],z=mn[2]+Math.random()*sz[2];pos.set([x,y,z,x,y-len,z],i*6);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));const p=new T.LineSegments(g,new T.LineBasicMaterial({color:o.color||0xdfeaff,transparent:true,opacity:o.opacity==null?.45:o.opacity,depthWrite:false}));p.frustumCulled=false;
    p.step=(dt,vx,vy)=>{const a=g.attributes.position.array,dx=(vx||0)*dt,dy=(vy||18)*dt,sl=(vx||0)/(vy||18)*len;for(let i=0;i<n;i++){const k=i*6;a[k]+=dx;a[k+1]-=dy;if(a[k+1]<mn[1]){a[k+1]=mx[1];a[k]=mn[0]+Math.random()*sz[0];}if(a[k]<mn[0])a[k]+=sz[0];else if(a[k]>mx[0])a[k]-=sz[0];a[k+3]=a[k]-sl;a[k+4]=a[k+1]-len;}g.attributes.position.needsUpdate=true;};return p;}
  function fall(n,mn,mx,o){o=o||{};const pos=new Float32Array(n*3),sz=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]];
    for(let i=0;i<n;i++){pos[i*3]=mn[0]+Math.random()*sz[0];pos[i*3+1]=mn[1]+Math.random()*sz[1];pos[i*3+2]=mn[2]+Math.random()*sz[2];}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));const dot=tex(32,32,x=>{const rg=x.createRadialGradient(16,16,1,16,16,15);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=rg;x.fillRect(0,0,32,32);});
    const p=new T.Points(g,new T.PointsMaterial({color:o.color||0xffffff,map:dot,size:o.size||.22,transparent:true,opacity:o.opacity==null?.9:o.opacity,depthWrite:false}));p.frustumCulled=false;
    p.step=(dt,vx,vy)=>{const a=g.attributes.position.array;for(let i=0;i<n;i++){a[i*3]+=((vx||0)+Math.sin(i+a[i*3+1])*.4)*dt;a[i*3+1]-=(vy||2.2)*dt;if(a[i*3+1]<mn[1]){a[i*3+1]=mx[1];a[i*3]=mn[0]+Math.random()*sz[0];}if(a[i*3]<mn[0])a[i*3]+=sz[0];else if(a[i*3]>mx[0])a[i*3]-=sz[0];}g.attributes.position.needsUpdate=true;};return p;}
  function label(txt,o){o=o||{};const t=tex(256,96,(x,W,H)=>{x.clearRect(0,0,W,H);x.font='900 '+(o.px||52)+'px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=10;x.strokeStyle=o.stroke||'#141414';x.strokeText(txt,W/2,H/2);x.fillStyle=o.color||'#ffffff';x.fillText(txt,W/2,H/2);});
    const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,fog:false,toneMapped:false}));s.scale.set((o.w||2.6),(o.w||2.6)*96/256,1);s.renderOrder=6;return s;}
  function glow(color,size){const t=tex(64,64,(x)=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,245,190,.7)');g.addColorStop(1,'rgba(255,240,170,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
    const s=new T.Sprite(new T.SpriteMaterial({map:t,color:color||0xffffff,transparent:true,depthWrite:false,fog:false}));s.scale.set(size||10,size||10,1);return s;}
  function line(pts,color,o){const g=new T.BufferGeometry().setFromPoints(pts);const l=new T.Line(g,o&&o.dash?new T.LineDashedMaterial({color,dashSize:o.dash,gapSize:o.gap||o.dash,transparent:true,opacity:o.opacity==null?1:o.opacity}):new T.LineBasicMaterial({color,transparent:true,opacity:o&&o.opacity!=null?o.opacity:1}));if(o&&o.dash)l.computeLineDistances();return l;}
  /* where a pointer event hits a plane (normal n through point p0); null if it misses */
  const RC=new T.Raycaster(),NDC=new T.Vector2();
  function pick(ev,cv,cam,p0,n){const r=cv.getBoundingClientRect();NDC.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height*2-1));RC.setFromCamera(NDC,cam);
    const o=RC.ray.origin,d=RC.ray.direction,den=d.dot(n);if(Math.abs(den)<1e-6)return null;const t=p0.clone().sub(o).dot(n)/den;if(t<0)return null;return o.clone().add(d.clone().multiplyScalar(t));}
  function toScreen(v,cam,cv){const p=v.clone().project(cam),r=cv.getBoundingClientRect();return {x:(p.x+1)/2*r.width,y:(1-p.y)/2*r.height,behind:p.z>1};}
  function clear(g){while(g.children.length){const c=g.children.pop();if(c.geometry)c.geometry.dispose();}}
  return {T,V,std,lam,bas,rng,tex,sky,noise,grass,turf,snow,wood,dome,atmos,indoor,lift,blob,lens,reach,stage,lights,sh,box,cyl,ball,flat,ring,person,level,plant,tree,fir,mountains,spray,fans,stand,boards,rain,fall,label,glow,line,pick,toScreen,clear};
})();
