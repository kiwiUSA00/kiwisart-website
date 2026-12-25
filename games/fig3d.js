/* fig3d.js: people for the 3D sports games. Copyright (c) 2026 Kiwi's Art, kiwisart.com. All rights reserved.
   FIG.make() builds one athlete: a single smooth skinned body (torso, arms, legs) with real proportions, plus a head, hands and shoes.
   The body is posed by moving joints directly or by reaching: FIG.arm() and FIG.leg() bend a limb so the hand or foot lands on a point.
   FIG.crowd() fills seats with simpler people drawn in batches, who can sit, clap, and jump up to cheer.
   Everyone faces -z, with their left side at -x, to match the figures in s3d.js. Sizes are fractions of the person's height. */
(function(){
  const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),DOWN=V(0,-1,0);
  const P={hips:.54,spine:.07,chest:.10,neck:.145,head:.03,shX:.1,shY:.104,up:.168,fore:.143,hand:.095,hipX:.052,hipY:-.015,thigh:.238,shin:.238,ankle:.049};
  const SKIN=[0xf1c9a5,0xe0ac69,0xc68642,0x8d5524,0x5c3a21,0xf6d7bd],HAIR=[0x1b1512,0x3b2716,0x6b4423,0x9a6b3a,0xd8b26a,0x2a2a2e,0xb9b6ae];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const lin=h=>{const c=new T.Color(h);return [c.r,c.g,c.b];};
  /* ---- a stack of ellipses skinned to bones: rings are [y, rx, rz, cx, cz, color, [[bone,weight],...]] ---- */
  function tube(G,rings,seg){const base=G.pos.length/3,rr=[];rings.forEach((r,i)=>{const p=rings[i-1];if(p&&(p[5][0]!==r[5][0]||p[5][1]!==r[5][1]||p[5][2]!==r[5][2])){const k=p[7]||1,q=r.slice();q[1]=r[1]/(r[7]||1)*k;q[2]=r[2]/(r[7]||1)*k;q[5]=p[5];rr.push(q);}rr.push(r);});rings=rr;rings.forEach(r=>{for(let j=0;j<seg;j++){const a=j/seg*Math.PI*2;G.pos.push(r[3]+Math.cos(a)*r[1],r[0],r[4]+Math.sin(a)*r[2]);G.col.push(r[5][0],r[5][1],r[5][2]);const w=r[6];G.si.push(w[0][0],w[1]?w[1][0]:0,0,0);G.sw.push(w[0][1],w[1]?w[1][1]:0,0,0);}});
    /* rings may run up or down; keep the faces pointing outward either way */const up=rings[rings.length-1][0]>rings[0][0];
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<seg;j++){const a=base+i*seg+j,b=base+i*seg+(j+1)%seg,c=a+seg,d=b+seg;if(up)G.idx.push(a,c,b,b,c,d);else G.idx.push(a,b,c,b,d,c);}}
  const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  /* ---- the head: a sphere pushed into a skull, jaw, nose and brow, with hair painted on and raised a little ---- */
  function headGeo(h,skin,hair,o){const g=new T.SphereGeometry(1,30,24),p=g.attributes.position,col=[],rx=.047*h,ry=.066*h,rz=.057*h,sk=lin(skin),hr=lin(hair),bald=o.hair==='none';
    for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const front=Math.max(0,-z);
      let k=1;const jaw=sm(-.15,-1,y);k*=1-.3*jaw;/* narrower toward the chin */
      let px=x*k,py=y,pz=z*(1-.12*jaw);
      pz*=z<0?.93-.06*sm(.2,-.6,y):1.04;/* flatter face, fuller back of the head */
      if(y<-.55&&z<0)pz-=.07*sm(-.55,-.95,y)*front;/* chin */
      {const dx=x,dy=y+.12,d=Math.exp(-(dx*dx/.012+dy*dy/.03));if(z<0)pz-=.2*d;}/* nose */
      {const dy=y-.16,d=Math.exp(-(dy*dy/.006))*sm(.75,.1,Math.abs(x));if(z<-.3)pz-=.035*d;}/* brow */
      [-1,1].forEach(sd=>{const dx=x-sd*.36,dy=y-.06,d=Math.exp(-(dx*dx/.014+dy*dy/.008));if(z<0)pz+=.05*d;});/* eye sockets */
      py=y<0?y*1.02:y;
      const hl=.42-.5*sm(-.2,.75,z);/* hairline: high on the forehead, low at the back */
      p.setXYZ(i,px*rx,py*ry+.062*h,pz*rz);col.push(sk[0],sk[1],sk[2]);}
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;}
  function mkHead(h,o,mat){const g=new T.Group(),hd=new T.Mesh(headGeo(h,o.skin,o.hairCol,o),mat);hd.castShadow=true;g.add(hd);
    if(o.hair!=='none'){const hm=new T.MeshStandardMaterial({color:o.hairCol,roughness:.95}),top=new T.Mesh(new T.SphereGeometry(1,26,16,0,Math.PI*2,0,Math.PI*.5),hm);top.scale.set(.049*h,.0685*h,.0595*h);top.position.set(0,.066*h,.003*h);top.rotation.x=.42;top.castShadow=true;g.add(top);
      const bk=new T.Mesh(new T.SphereGeometry(1,22,14,0,Math.PI,0,Math.PI*.78),hm);bk.scale.set(.0485*h,.0665*h,.059*h);bk.position.set(0,.064*h,.003*h);g.add(bk);}const sk=new T.MeshStandardMaterial({color:o.skin,roughness:.6});
    [-1,1].forEach(sd=>{const e=new T.Mesh(new T.SphereGeometry(.012*h,10,8),sk);e.scale.set(.45,1,.75);e.position.set(sd*.045*h,.058*h,.004*h);g.add(e);
      const ey=new T.Mesh(new T.SphereGeometry(.0052*h,8,6),new T.MeshStandardMaterial({color:0x1a1410,roughness:.3}));ey.position.set(sd*.0165*h,.068*h,-.0465*h);ey.scale.set(1.25,.8,.5);g.add(ey);
      const br=new T.Mesh(new T.BoxGeometry(.016*h,.0028*h,.004*h),new T.MeshStandardMaterial({color:o.hairCol,roughness:.9}));br.position.set(sd*.0165*h,.0765*h,-.049*h);br.rotation.z=sd*-.12;g.add(br);});
    const mo=new T.Mesh(new T.BoxGeometry(.018*h,.003*h,.004*h),new T.MeshStandardMaterial({color:0x7a3b33,roughness:.7}));mo.position.set(0,.036*h,-.047*h);g.add(mo);
    if(o.hair==='long'){const pt=new T.Mesh(new T.SphereGeometry(.03*h,12,10),new T.MeshStandardMaterial({color:o.hairCol,roughness:.9}));pt.scale.set(.85,1.5,.8);pt.position.set(0,.045*h,.055*h);g.add(pt);}
    if(o.hair==='top'){const tp=new T.Mesh(new T.SphereGeometry(.034*h,12,10),new T.MeshStandardMaterial({color:o.hairCol,roughness:.9}));tp.scale.set(1.1,.6,1.15);tp.position.set(0,.123*h,-.004*h);g.add(tp);}
    if(o.cap!=null||o.helmet!=null){const hm=o.helmet!=null,c=hm?o.helmet:o.cap,m=new T.MeshStandardMaterial({color:c,roughness:hm?.22:.85,metalness:hm?.1:0,envMapIntensity:hm?1.3:.6}),dome=new T.Mesh(new T.SphereGeometry(1,22,14,0,Math.PI*2,0,Math.PI*.56),m);dome.scale.set(.049*h*(hm?1.08:1),.058*h*(hm?1.08:1),.059*h*(hm?1.08:1));dome.position.set(0,.078*h,.002*h);dome.castShadow=true;g.add(dome);
      const bs=new T.Shape();bs.absellipse(0,0,.047*h,.052*h,Math.PI,Math.PI*2,false,0);const brim=new T.Mesh(new T.ExtrudeGeometry(bs,{depth:.005*h,bevelEnabled:false,curveSegments:14}),m);brim.rotation.x=Math.PI/2+.12;brim.position.set(0,.082*h,-.045*h);brim.castShadow=true;g.add(brim);
      if(hm&&o.earflap){const ef=new T.Mesh(new T.SphereGeometry(.03*h,12,10),m);ef.scale.set(.45,1.15,1);ef.position.set(o.earflap*.049*h,.058*h,.004*h);g.add(ef);}
      if(o.mask){const mk=new T.MeshStandardMaterial({color:0x22262c,roughness:.4,metalness:.6});[-.6,0,.6].forEach(a=>{const b=new T.Mesh(new T.TorusGeometry(.05*h,.0035*h,6,16,Math.PI),mk);b.rotation.set(Math.PI/2,0,Math.PI);b.position.set(0,.055*h+a*.028*h,-.012*h);b.scale.set(.95,1.15,1);g.add(b);});}}
    if(o.band!=null){const b=new T.Mesh(new T.TorusGeometry(.0475*h,.0065*h,8,28),new T.MeshStandardMaterial({color:o.band,roughness:.9}));b.rotation.x=Math.PI/2+.16;b.scale.set(1,1.2,1);b.position.set(0,.096*h,.004*h);g.add(b);}
    return g;}
  function mkHand(h,col,side,glove){const g=new T.Group(),m=new T.MeshStandardMaterial({color:col,roughness:glove?.8:.6});
    const palm=new T.Mesh(new T.CapsuleGeometry(.5,.7,4,10),m);palm.scale.set(.04*h,.036*h,.017*h);palm.position.y=-.035*h;g.add(palm);
    const fin=new T.Mesh(new T.CapsuleGeometry(.5,.9,4,10),m);fin.scale.set(.036*h,.03*h,.014*h);fin.position.set(0,-.075*h,-.006*h);fin.rotation.x=.32;g.add(fin);
    const th=new T.Mesh(new T.CapsuleGeometry(.0085*h,.026*h,4,8),m);th.position.set(-side*.024*h,-.04*h,-.01*h);th.rotation.set(.3,0,-side*.55);g.add(th);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
  function mkShoe(h,col,sole,o){const g=new T.Group(),up=new T.MeshStandardMaterial({color:col,roughness:.55}),so=new T.MeshStandardMaterial({color:sole,roughness:.7}),L=.15*h,W=.054*h,a=P.ankle*h;
    const s=new T.Shape();s.moveTo(.036*h,-a+.012*h);s.lineTo(-.108*h,-a+.012*h);s.quadraticCurveTo(-.118*h,-a+.03*h,-.1*h,-a+.04*h);s.lineTo(-.045*h,-a+.062*h);s.lineTo(-.02*h,o.high?.03*h:.012*h);s.lineTo(.03*h,o.high?.03*h:.012*h);s.quadraticCurveTo(.042*h,-a+.04*h,.036*h,-a+.012*h);
    const body=new T.Mesh(new T.ExtrudeGeometry(s,{depth:W*.74,bevelEnabled:true,bevelThickness:W*.13,bevelSize:W*.1,bevelSegments:3,curveSegments:8}),up);body.rotation.y=-Math.PI/2;body.position.x=W*.37;body.castShadow=true;g.add(body);
    const sl=new T.Mesh(new T.BoxGeometry(W*1.06,.014*h,L*1.02),so);sl.position.set(0,-a+.007*h,-.036*h);sl.castShadow=true;g.add(sl);
    const toe=new T.Mesh(new T.CylinderGeometry(W*.53,W*.53,.014*h,14),so);toe.position.set(0,-a+.007*h,-.036*h-L*.5);toe.scale.z=.8;g.add(toe);
    if(o.stripe!=null){[-1,1].forEach(sd=>{const st=new T.Mesh(new T.BoxGeometry(.002*h,.012*h,.05*h),new T.MeshStandardMaterial({color:o.stripe,roughness:.5}));st.position.set(sd*W*.52,-a+.036*h,-.045*h);st.rotation.x=.5;g.add(st);});}
    return g;}
  /* a patch that hugs the chest or back, for a number or a name */
  function decal(h,y,hgt,arc,back,draw,rx,rz){const t=new T.CanvasTexture((()=>{const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*hgt/(arc*rx*h*1.0)/1)||128;c.height=Math.max(32,Math.min(256,Math.round(256*hgt*h/(arc*rx*h))));const x=c.getContext('2d');draw(x,c.width,c.height);return c;})());if(T.SRGBColorSpace)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    const g=new T.CylinderGeometry(rx*h*1.07,rx*h*1.07,hgt*h,14,1,true,(back?0:Math.PI)-arc/2,arc),m=new T.Mesh(g,new T.MeshStandardMaterial({map:t,transparent:true,roughness:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.scale.z=rz/rx;m.position.y=y*h;m.renderOrder=2;return m;}
  function make(o){o=Object.assign({h:1.85,skin:SKIN[0],hairCol:HAIR[1],hair:'short',top:0xf4f4f0,sleeve:'none',bottom:0x1f4f9a,legs:'shorts',socks:0xf4f4f0,shoe:0xf4f4f0,sole:0xf4f4f0,build:1},o||{});const h=o.h,B={},bl=[],root=new T.Group();
    const bone=(n,par,x,y,z)=>{const b=new T.Bone();b.name=n;b.position.set(x*h,y*h,z*h);if(par)par.add(b);B[n]=b;b.userData.i=bl.length;bl.push(b);return b;};
    bone('hips',null,0,P.hips,0);bone('spine',B.hips,0,P.spine,0);bone('chest',B.spine,0,P.chest,0);bone('neck',B.chest,0,P.neck,0);bone('head',B.neck,0,P.head,0);
    [['L',-1],['R',1]].forEach(([s,sd])=>{bone('arm'+s,B.chest,sd*P.shX,P.shY,0);bone('fore'+s,B['arm'+s],0,-P.up,0);bone('hand'+s,B['fore'+s],0,-P.fore,0);bone('leg'+s,B.hips,sd*P.hipX,P.hipY,0);bone('shin'+s,B['leg'+s],0,-P.thigh,0);bone('foot'+s,B['shin'+s],0,-P.shin,0);});
    const I=n=>B[n].userData.i,G={pos:[],col:[],si:[],sw:[],idx:[]},sk=lin(o.skin),tp=lin(o.top),bt=lin(o.bottom),sc=lin(o.socks),bw=o.build,trim=o.trim!=null?lin(o.trim):tp;
    /* torso: crotch to neck */
    {const R=[[.455,.02,.02],[.475,.06,.05],[.5,.09,.066],[.54,.094,.07],[.575,.088,.064],[.615,.079,.057],[.655,.081,.059],[.705,.089,.065],[.755,.097,.071],[.795,.099,.069],[.822,.093,.061],[.842,.066,.049],[.858,.034,.035],[.875,.029,.031],[.9,.028,.03]],yh=P.hips,ys=P.hips+P.spine,yc=ys+P.chest;
      tube(G,R.map(r=>{const y=r[0],wS=sm(yh+.02,ys+.03,y),wC=sm(ys+.02,yc+.02,y),w=wC>0?(wC>=1?[[I('chest'),1]]:[[I('spine'),1-wC],[I('chest'),wC]]):(wS>=1?[[I('spine'),1]]:wS<=0?[[I('hips'),1]]:[[I('hips'),1-wS],[I('spine'),wS]]);
        const tuck=o.legs==='pants'?.6:.565,c=y>.846?sk:y<tuck?bt:(o.trim!=null&&y>.832?trim:tp),k=y>.846?1:(y<tuck?1.02:1.035)*bw;return [y*h,r[1]*h*k,r[2]*h*k,0,(y>.6&&y<.83?-.004:0)*h,c,w,k];}),18);}
    /* arms: a rounded shoulder, biceps, elbow, forearm, wrist */
    [['L',-1],['R',1]].forEach(([s,sd])=>{const y0=P.hips+P.spine+P.chest+P.shY,R=[[-.031,.008],[-.024,.022],[-.01,.033],[.012,.038],[.045,.036],[.09,.033],[.135,.029],[.168,.026],[.19,.0275],[.22,.028],[.265,.0235],[.3,.0195],[.315,.017]];
      tube(G,R.map(r=>{const t=r[0],wF=sm(P.up-.03,P.up+.028,t),w=wF<=0?[[I('arm'+s),1]]:wF>=1?[[I('fore'+s),1]]:[[I('arm'+s),1-wF],[I('fore'+s),wF]],sl=o.sleeve==='short'?t<.1:o.sleeve==='long'?t<.3:false,c=sl?(o.sleeveCol!=null?lin(o.sleeveCol):tp):sk;
        const k=(sl?1.12:1)*bw;return [(y0-t)*h,r[1]*h*k,r[1]*h*k,sd*P.shX*h,0,c,w,k];}),12);});
    /* legs: thigh, knee, calf, ankle */
    [['L',-1],['R',1]].forEach(([s,sd])=>{const y0=P.hips+P.hipY,R=[[-.035,.04,0],[0,.057,0],[.05,.058,0],[.12,.052,0],[.19,.042,0],[.205,.04,0],[.238,.037,0],[.27,.0355,.003],[.31,.0395,.009],[.37,.032,.005],[.43,.0235,0],[.476,.0215,0],[.49,.02,0]];
      tube(G,R.map(r=>{const t=r[0],wS=sm(P.thigh-.04,P.thigh+.035,t),w=wS<=0?[[I('leg'+s),1]]:wS>=1?[[I('shin'+s),1]]:[[I('leg'+s),1-wS],[I('shin'+s),wS]];let c=sk,k=1;
        if(o.legs==='shorts'){if(t<.205){c=bt;k=Math.max(1.06,(.064-.003*sm(.05,.2,t))/r[1]);}else if(t>(o.sockTop==null?.41:o.sockTop)){c=sc;k=1.05;}}else{if(t<(o.pantsTo==null?.4:o.pantsTo)){c=bt;k=t<.24?1.06:1.12;}else{c=sc;k=1.05;}}
        k*=bw;return [(y0-t)*h,r[1]*h*k,r[1]*h*k*1.04,sd*P.hipX*h,r[2]*h,c,w,k];}),14);});
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(G.pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(G.col,3));geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(G.si,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(G.sw,4));geo.setIndex(G.idx);geo.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,envMapIntensity:.7}),mesh=new T.SkinnedMesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
    root.add(B.hips);root.add(mesh);root.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bl));
    B.head.add(mkHead(h,o,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,envMapIntensity:.6})));
    [['L',-1],['R',1]].forEach(([s,sd])=>{B['hand'+s].add(mkHand(h,o['glove'+s]!=null?o['glove'+s]:(o.gloves!=null?o.gloves:o.skin),sd,o.gloves!=null||o['glove'+s]!=null));B['foot'+s].add(mkShoe(h,o.shoe,o.sole,{high:o.high,stripe:o.shoeStripe}));
      if(o.wrist!=null){const wb=new T.Mesh(new T.CylinderGeometry(.0245*h,.023*h,.03*h,16),new T.MeshStandardMaterial({color:o.wrist,roughness:.9}));wb.position.y=-.115*h;B['fore'+s].add(wb);}});
    if(o.belt!=null){const b=new T.Mesh(new T.TorusGeometry(.0775*h,.007*h,8,26),new T.MeshStandardMaterial({color:o.belt,roughness:.5}));b.rotation.x=Math.PI/2;b.scale.set(1,.73,1);b.position.y=-.012*h;B.spine.add(b);}
    const num=(txt,back,col,sz,yy)=>decal(h,yy,sz,back?1.5:1.25,back,(x,W,H)=>{x.clearRect(0,0,W,H);x.font='900 '+Math.round(H*.92)+'px "Arial Narrow",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=H*.07;x.strokeStyle=o.numEdge||'rgba(0,0,0,.25)';x.strokeText(txt,W/2,H*.54);x.fillStyle=col;x.fillText(txt,W/2,H*.54);},.099,.071);
    if(o.num!=null){B.chest.add(num(String(o.num),true,o.numCol||'#1f4f9a',.1,.03));const f=num(String(o.num),false,o.numCol||'#1f4f9a',.055,.065);B.chest.add(f);}
    if(o.name){const nm=decal(h,.098,.03,1.5,true,(x,W,H)=>{x.clearRect(0,0,W,H);x.font='900 '+Math.round(H*.8)+'px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=o.numCol||'#1f4f9a';x.fillText(o.name,W/2,H*.55);},.099,.069);B.chest.add(nm);}
    if(o.word){const wd=decal(h,.065,.036,1.5,false,(x,W,H)=>{x.clearRect(0,0,W,H);x.font='italic 900 '+Math.round(H*.8)+'px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=o.numCol||'#1f4f9a';x.fillText(o.word,W/2,H*.55);},.099,.071);B.chest.add(wd);}
    const fig={root,b:B,h,mesh,o,L:{up:P.up*h,fore:P.fore*h,thigh:P.thigh*h,shin:P.shin*h},hip0:B.hips.position.clone(),ankle:P.ankle*h};reset(fig);return fig;}
  function reset(f){for(const k in f.b){f.b[k].quaternion.identity();}f.b.hips.position.copy(f.hip0);}
  /* ---- reaching ---- */
  const q1=new T.Quaternion(),q2=new T.Quaternion(),m1=new T.Matrix4(),v1=V(),v2=V(),v3=V();
  /* turn a bone so that it points along dir (a world direction), with its hinge along axis */
  function aim(bone,dir,axis){const y=v1.copy(dir).multiplyScalar(-1).normalize(),x=v2.copy(axis);x.addScaledVector(y,-x.dot(y));if(x.lengthSq()<1e-8)x.set(1,0,0).addScaledVector(y,-y.x);x.normalize();const z=v3.crossVectors(x,y);m1.makeBasis(x,y,z);q1.setFromRotationMatrix(m1);bone.parent.getWorldQuaternion(q2);bone.quaternion.copy(q2.invert().multiply(q1));bone.updateMatrixWorld(true);}
  function two(up,lo,l1,l2,target,pole){const r=up.getWorldPosition(V()),d=target.clone().sub(r);let dist=d.length();const dn=dist>1e-6?d.clone().divideScalar(dist):V(0,-1,0);dist=Math.max(Math.abs(l1-l2)+.002,Math.min(l1+l2-.002,dist));
    const cA=Math.max(-1,Math.min(1,(l1*l1+dist*dist-l2*l2)/(2*l1*dist))),sA=Math.sqrt(1-cA*cA),pp=pole.clone().addScaledVector(dn,-pole.dot(dn));if(pp.lengthSq()<1e-8)pp.set(0,0,1).addScaledVector(dn,-dn.z);pp.normalize();
    const e=dn.clone().multiplyScalar(cA).addScaledVector(pp,sA),ax=V().crossVectors(e,dn);if(ax.lengthSq()<1e-8)ax.crossVectors(pp,dn);ax.normalize();aim(up,e,ax);const el=r.clone().addScaledVector(e,l1);aim(lo,r.clone().addScaledVector(dn,dist).sub(el).normalize(),ax);}
  /* put a hand on a world point; pole says which way the elbow goes */
  function arm(f,s,target,pole){f.root.updateMatrixWorld(true);two(f.b['arm'+s],f.b['fore'+s],f.L.up,f.L.fore,target,pole||V(0,-1,.3));f.b['hand'+s].quaternion.identity();}
  /* put an ankle on a world point; pole says which way the knee goes; yaw turns the foot, pitch lifts the heel */
  function leg(f,s,target,pole,yaw,pitch){f.root.updateMatrixWorld(true);two(f.b['leg'+s],f.b['shin'+s],f.L.thigh,f.L.shin,target,pole||V(0,0,-1));const ft=f.b['foot'+s];f.root.getWorldQuaternion(q1);q1.multiply(q2.setFromEuler(new T.Euler(pitch||0,yaw||0,0,'YXZ')));ft.parent.getWorldQuaternion(q2);ft.quaternion.copy(q2.invert().multiply(q1));ft.updateMatrixWorld(true);}
  /* stand both feet on the ground at given spots (in the figure's own floor space) with the hips wherever they have been put */
  function plant(f,L,R,o){o=o||{};const w=f.root,pl=w.localToWorld(V(L[0],f.ankle+(L[2]||0),L[1])),pr=w.localToWorld(V(R[0],f.ankle+(R[2]||0),R[1])),fw=V(0,0,-1).applyQuaternion(w.getWorldQuaternion(new T.Quaternion()));
    leg(f,'L',pl,o.poleL||fw,o.yawL||0,o.pitchL||0);leg(f,'R',pr,o.poleR||fw,o.yawR||0,o.pitchR||0);}
  function look(f,target,amt){const hd=f.b.head,p=hd.getWorldPosition(V()),d=target.clone().sub(p).normalize();hd.parent.getWorldQuaternion(q2);d.applyQuaternion(q2.invert());const yaw=Math.atan2(-d.x,-d.z),pit=Math.asin(Math.max(-1,Math.min(1,d.y)));hd.rotation.set(Math.max(-.6,Math.min(.7,pit))*(amt==null?1:amt),Math.max(-1.25,Math.min(1.25,yaw))*(amt==null?1:amt),0,'YXZ');}
  const handPos=(f,s)=>f.b['hand'+s].localToWorld(V(0,-.05*f.h,0));
  /* ---- a crowd: simpler people in batches. seats is a list of [x,y,z,yaw] for the seat's front edge on the bench ---- */
  function partGeo(kind,lite){const G={pos:[],col:[],si:[],sw:[],idx:[]},W=[1,1,1],ring=(y,rx,rz,cz,c)=>[y,rx,rz,0,cz||0,c||W,[[0,1]]];let r;
    if(kind==='torso')r=[ring(0,.02,.02),ring(.02,.15,.11),ring(.1,.155,.115),ring(.2,.14,.105),ring(.32,.165,.118),ring(.42,.185,.115),ring(.5,.17,.1),ring(.535,.1,.075),ring(.56,.02,.02)];
    else if(kind==='head')r=[ring(-.07,.045,.048),ring(-.02,.05,.052),ring(.03,.06,.07,0),ring(.08,.078,.092),ring(.14,.082,.1),ring(.2,.076,.094),ring(.24,.055,.07),ring(.262,.015,.02)];
    else if(kind==='hair')r=[ring(.04,.02,.02,.06),ring(.06,.07,.055,.055),ring(.12,.083,.07,.042),ring(.17,.086,.092,.02),ring(.205,.082,.1,.006),ring(.24,.066,.082,.004),ring(.262,.04,.05,.002),ring(.275,.01,.012)];
    else if(kind==='uparm')r=[ring(.05,.01,.01),ring(.035,.04,.04),ring(0,.056,.056),ring(-.1,.05,.05),ring(-.26,.043,.043),ring(-.3,.04,.04),ring(-.33,.012,.012)];
    else if(kind==='forearm')r=[ring(.04,.01,.01),ring(.025,.032,.032),ring(0,.042,.042),ring(-.1,.04,.04),ring(-.22,.03,.03),ring(-.25,.04,.022),ring(-.33,.036,.02),ring(-.36,.012,.01)];
    else if(kind==='thigh')r=[ring(.05,.02,.02),ring(.03,.06,.06),ring(0,.085,.085),ring(-.15,.08,.08),ring(-.36,.064,.064),ring(-.42,.062,.062),ring(-.46,.04,.04),ring(-.475,.01,.01)];
    else if(kind==='shin'){const D=[.22,.22,.24];r=[ring(.05,.01,.01),ring(.035,.045,.045),ring(0,.06,.06),ring(-.12,.058,.062,.01),ring(-.32,.04,.04),ring(-.38,.036,.04),ring(-.385,.05,.07,-.03,D),ring(-.43,.052,.13,-.07,D),ring(-.455,.05,.13,-.07,D),ring(-.46,.01,.02,-.07,D)];}
    tube(G,r,lite?5:kind==='head'||kind==='torso'||kind==='hair'?10:6);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(G.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(G.col,3));g.setIndex(G.idx);g.computeVertexNormals();return g;}
  /* poses: where each part sits relative to the seat, worked out once from joint angles */
  const POSES={};function poses(){if(POSES.done)return POSES;const mk=(name,a)=>{const root=new T.Object3D(),J=(par,x,y,z,rx,ry,rz)=>{const o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0,'YXZ');par.add(o);return o;},st=a.stand,hipY=st?.9:.5;
      const hip=J(root,0,hipY+(a.up||0),st?.02:.1,a.lean||0,a.turn||0,0),tor=J(hip,0,0,0),neck=J(tor,0,.55,0,a.hx||0,a.hy||0,0),o={};
      const A=(sd,u,f)=>{const s=J(tor,sd*.2,.47,0,-u[0],0,sd*u[1]),e=J(s,0,-.29,0,-f[0],0,sd*(f[1]||0));return [s,e];},L=(sd,t,k)=>{const th=J(hip,sd*.1,0,0,t[0],0,sd*(t[1]||0)),kn=J(th,0,-.42,0,k,0,0);return [th,kn];};
      const al=A(-1,a.aL[0],a.aL[1]),ar=A(1,a.aR[0],a.aR[1]),ll=L(-1,st?[a.lg||0,.03]:[1.48,.12],st?0:-1.5),lr=L(1,st?[-(a.lg||0),.03]:[1.48,.12],st?0:-1.5);root.updateMatrixWorld(true);
      POSES[name]={torso:tor.matrixWorld.clone(),head:neck.matrixWorld.clone(),uparm:[al[0].matrixWorld.clone(),ar[0].matrixWorld.clone()],forearm:[al[1].matrixWorld.clone(),ar[1].matrixWorld.clone()],thigh:[ll[0].matrixWorld.clone(),lr[0].matrixWorld.clone()],shin:[ll[1].matrixWorld.clone(),lr[1].matrixWorld.clone()]};};
    mk('sit',{lean:-.05,aL:[[-.25,.08],[-1.1]],aR:[[-.25,.08],[-1.1]]});mk('sit2',{lean:-.2,aL:[[-.55,.05],[-1.25,-.25]],aR:[[-.55,.05],[-1.25,-.25]],hx:.12});mk('sit3',{lean:.08,aL:[[-.1,.14],[-.6]],aR:[[-.7,-.1],[-2.1,-.35]],hy:.2});mk('sit4',{lean:-.04,turn:.18,aL:[[-.3,.1],[-1.0]],aR:[[.1,.2],[-.5]],hy:-.3});
    mk('clap',{lean:-.1,aL:[[-.9,-.12],[-1.3,-.5]],aR:[[-.9,-.12],[-1.3,-.5]]});mk('clap2',{lean:-.1,aL:[[-.9,-.02],[-1.3,-.3]],aR:[[-.9,-.02],[-1.3,-.3]]});
    mk('up1',{stand:1,aL:[[-2.9,.25],[-.15]],aR:[[-2.9,.25],[-.15]],hx:-.15});mk('up2',{stand:1,up:.1,aL:[[-3.0,.4],[-.3]],aR:[[-3.0,.4],[-.3]],hx:-.2});mk('up3',{stand:1,aL:[[-.2,.1],[-.5]],aR:[[-2.8,.1],[-.9]],lg:.05});mk('up4',{stand:1,up:.06,aL:[[-2.7,.5],[-.6]],aR:[[-.3,.12],[-1.2]]});
    POSES.done=true;return POSES;}
  function crowd(seats,o){o=o||{};const R=rng(o.seed||5),n=seats.length,far=!!o.far||!!o.lite,kinds=o.lite?['torso','head','hair']:far?['torso','head','hair','uparm','forearm']:['torso','head','hair','uparm','forearm','thigh','shin'],grp=new T.Group(),IM={},dim=o.dim||1,C=new T.Color(),PZ=poses();
    const mat=()=>new T.MeshLambertMaterial({vertexColors:true});kinds.forEach(k=>{const two=k!=='torso'&&k!=='head'&&k!=='hair',m=new T.InstancedMesh(partGeo(k,o.lite),mat(),n*(two?2:1));m.castShadow=false;m.receiveShadow=!far;m.frustumCulled=false;grp.add(m);IM[k]=m;});
    const shirts=o.shirts||[0xc0392b,0xe9c46a,0xf4f4f0,0x2d6cdf,0x30343c,0x3f9b5b,0xe67e22,0x7b4fb0,0x8a9099,0x1e6e7a,0xf2a7b8,0x1f4f9a,0xf4f4f0,0x30343c],pants=[0x2b3a55,0x30343c,0x6b7078,0x8a7a5a,0x1c2230,0x4a5568],ppl=[];
    for(let i=0;i<n;i++){const s=seats[i],fan=o.fan!=null&&R()<(o.fanShare==null?.45:o.fanShare),sh=fan?o.fan:shirts[Math.floor(R()*shirts.length)],sk=SKIN[Math.floor(R()*SKIN.length)],hr=HAIR[Math.floor(R()*HAIR.length)],pn=pants[Math.floor(R()*pants.length)],sleeve=R()<.5,sc=.9+R()*.16,bald=R()<.08;
      ppl.push({s,sc,sit:['sit','sit','sit2','sit3','sit4'][Math.floor(R()*5)],up:['up1','up2','up3','up4'][Math.floor(R()*4)],ph:R()*6.28,eager:R(),bald,m:new T.Matrix4().makeRotationY(s[3]||0).setPosition(s[0],s[1],s[2])});
      IM.torso.setColorAt(i,C.setHex(sh).multiplyScalar(dim));IM.head.setColorAt(i,C.setHex(sk).multiplyScalar(dim));IM.hair.setColorAt(i,C.setHex(hr).multiplyScalar(dim));if(IM.uparm)[0,1].forEach(j=>{IM.uparm.setColorAt(i*2+j,C.setHex(sleeve?sh:sk).multiplyScalar(dim));IM.forearm.setColorAt(i*2+j,C.setHex(sk).multiplyScalar(dim));if(!far){IM.thigh.setColorAt(i*2+j,C.setHex(pn).multiplyScalar(dim));IM.shin.setColorAt(i*2+j,C.setHex(pn).multiplyScalar(dim));}});}
    kinds.forEach(k=>{if(IM[k].instanceColor)IM[k].instanceColor.needsUpdate=true;});
    let FACE=null;if(!far){const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(30,20,14,.9)';x.beginPath();x.ellipse(20,24,4.5,3.2,0,0,7);x.ellipse(44,24,4.5,3.2,0,0,7);x.fill();x.fillRect(13,15,14,3);x.fillRect(37,15,14,3);x.fillStyle='rgba(120,50,40,.75)';x.fillRect(23,47,18,3.5);x.fillStyle='rgba(60,30,20,.3)';x.fillRect(30,28,4,12);
      const t=new T.CanvasTexture(c);if(T.SRGBColorSpace)t.colorSpace=T.SRGBColorSpace;FACE=new T.InstancedMesh(new T.PlaneGeometry(.13,.15),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),n);FACE.frustumCulled=false;grp.add(FACE);}
    const FM=new T.Matrix4().makeRotationY(Math.PI).setPosition(0,.135,-.101);
    const M=new T.Matrix4(),M2=new T.Matrix4(),S=new T.Matrix4(),Z=new T.Matrix4().makeScale(0,0,0),cr={group:grp,IM,ppl,level:-1,far,
      /* k is the excitement from 0 (seated) to 1 (everyone up); call every frame while it is changing */
      update(k,now){if(k<=0&&cr.level===0)return;cr.level=k>0?1:0;for(let i=0;i<n;i++){const p=ppl[i],on=k>p.eager*.9,hop=on?Math.abs(Math.sin(now/170+p.ph))*(o.lite?.3:.09)*k:0,clap=!on&&k>p.eager*.35,name=on?p.up:clap?(Math.sin(now/90+p.ph)>0?'clap':'clap2'):p.sit,Q=PZ[name];
          S.makeScale(p.sc,p.sc,p.sc);S.elements[13]=hop;const base=M.multiplyMatrices(p.m,S);
          const put=(k2,idx,mat)=>{IM[k2].setMatrixAt(idx,m1.multiplyMatrices(base,mat));};put('torso',i,Q.torso);put('head',i,Q.head);if(FACE)FACE.setMatrixAt(i,m1.multiplyMatrices(base,M2.multiplyMatrices(Q.head,FM)));if(p.bald)IM.hair.setMatrixAt(i,Z);else put('hair',i,Q.head);if(IM.uparm)[0,1].forEach(j=>{put('uparm',i*2+j,Q.uparm[j]);put('forearm',i*2+j,Q.forearm[j]);if(!far){put('thigh',i*2+j,Q.thigh[j]);put('shin',i*2+j,Q.shin[j]);}});}
        kinds.forEach(k2=>IM[k2].instanceMatrix.needsUpdate=true);if(FACE)FACE.instanceMatrix.needsUpdate=true;}};
    cr.update(0,0);cr.level=0;return cr;}
  /* a block of seating facing +z: returns the group and where each seat is, ready for crowd() */
  function stand(w,rows,o){o=o||{};const rise=o.rise||.42,run=o.run||.82,base=o.base==null?.9:o.base,sp=o.sp||.56,g=new T.Group(),seats=[],conc=new T.MeshStandardMaterial({color:o.concrete||0x5a5f68,roughness:.9}),dark=new T.MeshStandardMaterial({color:o.wall||0x20242c,roughness:.7});
    const box=(wd,ht,dp,x,y,z,m)=>{const b=new T.Mesh(new T.BoxGeometry(wd,ht,dp),m);b.position.set(x,y,z);b.receiveShadow=true;g.add(b);return b;};
    for(let i=0;i<rows;i++)box(w,base+rise*i,run,0,(base+rise*i)/2,-i*run-run/2,conc);
    box(w,base+.5,.12,0,(base+.5)/2,.06,dark);const rail=new T.Mesh(new T.CylinderGeometry(.025,.025,w,8),new T.MeshStandardMaterial({color:0xcfd4da,metalness:1,roughness:.3}));rail.rotation.z=Math.PI/2;rail.position.set(0,base+.62,.06);g.add(rail);
    box(w,(o.back==null?2.2:o.back),.2,0,base+rise*(rows-1)+(o.back==null?2.2:o.back)/2,-rows*run-.1,dark);
    const n=Math.floor((w-.4)/sp),aisle=o.aisle||9,xs=[];for(let j=0;j<n;j++){if(aisle&&(j%aisle===aisle-1))continue;xs.push(-w/2+.2+(j+.5)*sp+(w-.4-n*sp)/2);}
    const tot=xs.length*rows,sm2=new T.MeshStandardMaterial({color:0xffffff,roughness:.55}),pan=new T.InstancedMesh(new T.BoxGeometry(sp*.84,.05,.4),sm2,tot),bk=new T.InstancedMesh(new T.BoxGeometry(sp*.84,.4,.05),sm2,tot),M=new T.Matrix4(),C=new T.Color(o.seat==null?0x1f4f9a:o.seat);let k=0;
    for(let i=0;i<rows;i++)for(const x of xs){const y=base+rise*i,z=-i*run-run*.55;M.makeTranslation(x,y+.4,z);pan.setMatrixAt(k,M);M.makeTranslation(x,y+.64,z-.2);bk.setMatrixAt(k,M);pan.setColorAt(k,C);bk.setColorAt(k,C);seats.push([x,y,z,Math.PI]);k++;}
    [pan,bk].forEach(m=>{m.instanceColor.needsUpdate=true;m.receiveShadow=true;g.add(m);});
    /* aisle steps in a lighter color */
    if(aisle){const am=new T.MeshStandardMaterial({color:0x8a9099,roughness:.9});for(let j=aisle-1;j<n;j+=aisle){const x=-w/2+.2+(j+.5)*sp+(w-.4-n*sp)/2;for(let i=0;i<rows;i++)box(sp*.9,.02,run*.5,x,base+rise*i+.011,-i*run-run*.3,am);}}
    return {group:g,seats,rows,rise,run,base,w};}
  window.FIG={make,stand,reset,aim,arm,leg,plant,look,handPos,crowd,P,SKIN,HAIR,rng};
})();
