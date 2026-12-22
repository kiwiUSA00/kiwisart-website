/* Ski Jump: the page. Two jumps a day on the same hill in the same air. Tap to go, press and hold at the edge, slide to lean, let go to land. */
G={P0:'kskj1-',TABLE:'skijump_scores',LV:['easy','medium','hard','insane'].map(n=>({n,t:SJ.HILL[n].t,sub:'K'+SJ.HILL[n].K+' · '+(SJ.HILL[n].info===2?'wind shown':SJ.HILL[n].info===1?'flags only':'read the flags')})),
  sub:(L,sv)=>sv&&sv.st==='done'?sv.total.toFixed(1)+' pts · '+sv.res.map(r=>r.dist+' m').join(', '):sv&&sv.res&&sv.res.length?'One jump done · '+sv.res[0].dist+' m':'',
  fmtScore:p=>((5000-p)/10).toFixed(1)+' pts',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{save();},share:()=>shareTxt()};
let S=null,J3=null,ph='idle',J=null,held=false,leanIn=.5,py0=0,l0=.5,tRun=0,pressAt=null,acc=0,endT=0;
function save(){if(S&&!S.prac)ls.set(keyOf(S.lv),{st:S.st,res:S.res,total:S.res.reduce((a,r)=>a+r.pts,0)});}
function openLevel(lv,prac){const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv);S={lv,prac:!!prac,seed,D:SJ.day(seed,lv),res:sv&&sv.res||[],st:sv&&sv.st||'play'};S.T=SJ.target(S.D);
  $('dayChip').textContent=(prac?'Practice · ':'')+S.D.H.t+(prac?'':' · #'+(DAY+1));showGame();scene();ready();firstHow(G.P0);if(S.st==='done')setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);}
function setMsg(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function hud(){const n=S.res.length;$('gJump').textContent=Math.min(2,n+(S.st==='play'?1:0))+' / 2';$('gPts').textContent=S.res.reduce((a,r)=>a+r.pts,0).toFixed(1);$('gNeed').textContent=S.T.need;$('bRes').hidden=S.st!=='done';
  const w=S.D.wind,inf=S.D.H.info;$('wind').innerHTML=['Top','Middle','Landing'].map((t,i)=>'<span><i>'+t+'</i><b class="'+(w[i]>.25?'hd':w[i]<-.25?'tl':'')+'">'+(inf===2?(w[i]>0?'Head ':'Tail ')+Math.abs(w[i]).toFixed(1):inf===1?(Math.abs(w[i])<.4?'Calm':(w[i]>0?'Head':'Tail')+(Math.abs(w[i])>1.6?' strong':'')):'?')+'</b></span>').join('');}
function ready(){SND.stopAll();ph=S.st==='play'?'ready':'over';J=null;held=false;hud();pose('bar',0);place(-1);$('pad').textContent=S.st==='play'?'TAP TO GO':'';$('pad').disabled=S.st!=='play';$('lean').hidden=true;$('big').className='g3big';
  if(S.st==='play')setMsg(S.res.length?'Second jump. Same hill, same air: use what you learned.':'Tap to push off. Press and hold at the edge to jump, slide up to lean forward, let go to land.');camSnap();}
/* ---------- scene ---------- */
const HP=x=>S.D.hill.at(x);
function inrun(s){/* s metres back up the track from the edge -> [y, zBack] */let y=0,z=0;const n=Math.ceil(s*2);for(let i=0;i<n;i++){const u=i/2,a=-.19+(.63+.19)*Math.min(1,u/24)*Math.min(1,u/24)*(3-2*Math.min(1,u/24));y+=Math.sin(a)*.5;z+=Math.cos(a)*.5;}return [y,z];}
function scene(){const cv=$('cv');if(!window.S3D){setMsg('3D could not load. Check your connection and reload.','warn');return;}const [w,h]=cvSize(.76);
  if(!J3){J3={st:S3D.stage(cv,{bloom:.12,live:()=>!isHome()&&J3&&ph!=='idle'&&ph!=='over'}),key:''};J3.st.tick=tick;bind();window.addEventListener('resize',()=>{if(J3.st.cam){const [w,h]=cvSize(.76);J3.st.size(w,h);}});}
  const key=S.lv+'|'+S.seed;if(J3.key!==key){const T=THREE,sc=new T.Scene(),Hl=S.D.hill,K=Hl.K,R=S3D.rng(S.seed+3),snowy=R()<.4;J3.key=key;
    S3D.atmos(sc,J3.st,{az:-55,el:snowy?40:21,overcast:snowy,at:[0,HP(Hl.xk*.5),-Hl.xk*.5],box:Math.max(60,K*.9),ground:0xdfe8f2,seed:S.seed,fogNear:snowy?90:260,fogFar:snowy?520:1500,sunPower:2.6});S3D.lens(cv.parentNode);
    const snowM=(rep,rough)=>new T.MeshStandardMaterial({map:S3D.snow(rep,S.seed%9+2),bumpMap:S3D.tex(256,256,(x,W,H)=>{x.fillStyle='#808080';x.fillRect(0,0,W,H);S3D.noise(x,W,H,9000,['rgba(255,255,255,.4)','rgba(0,0,0,.4)'],2,5);},rep.map(v=>v*3)),bumpScale:.5,roughness:rough||.82,metalness:0,envMapIntensity:.7});
    // landing hill as a ribbon that follows the profile, with wide banks either side
    const strip=(half,dy,mat,x0,x1)=>{const pos=[],uv=[],idx=[];let n=0;for(let x=x0;x<=x1;x++){const y=HP(x)+dy,hw=typeof half==='function'?half(x):half;pos.push(-hw,y,-x,hw,y,-x);uv.push(0,x/20,1,x/20);if(x>x0){idx.push(n-2,n-1,n,n-1,n+1,n);}n+=2;}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=true;return m;};
    sc.add(strip(x=>8+Math.min(10,x*.09),0,snowM([3,1],.78),0,Hl.N));sc.add(strip(170,-.45,snowM([28,1],.9),-90,Hl.N));
    const flatY=HP(Hl.N);sc.add(S3D.flat(600,500,snowM([40,34],.9),0,flatY-.4,-(Hl.N+245)));
    // distance lines, K line, side boards
    for(let d=Math.ceil(K*.5/10)*10;d<=K*1.25;d+=10){let x=0;while(Hl.along(x)<d&&x<Hl.N)x+=.5;const hw=8+Math.min(10,x*.09),isK=Math.abs(d-K)<5;const ln=S3D.box(hw*2,.03,isK?.5:.22,S3D.bas(isK?0xd62828:0x1f5fbf),0,HP(x)+.05,-x);ln.rotation.x=Hl.slope(x);ln.castShadow=false;sc.add(ln);const lb=S3D.label(String(d),{px:54,w:3.2,color:isK?'#ff6b6b':'#ffffff'});lb.position.set(hw+2.2,HP(x)+1.6,-x);sc.add(lb);}
    [-1,1].forEach(s=>{for(let x=4;x<Hl.N-6;x+=6){const hw=8+Math.min(10,x*.09),b=S3D.box(.18,.9,6.2,S3D.std(s*x%12<6?0x1f5fbf:0xf4f4f0,{roughness:.6}),s*(hw+.4),HP(x+3)+.4,-(x+3));b.rotation.x=Hl.slope(x+3);sc.add(b);}});
    // inrun, tower and start house
    const tm=S3D.std(0xdfe9f5,{roughness:.35}),steel=S3D.std(0x5d6776,{roughness:.6,metalness:.3});let prev=[0,0];let colP=null;const beam=(A,B,th)=>{const a3=new T.Vector3(A[0],A[1],A[2]),b3=new T.Vector3(B[0],B[1],B[2]),m=S3D.box(th,th,a3.distanceTo(b3),steel,0,0,0);m.position.copy(a3).add(b3).multiplyScalar(.5);m.lookAt(b3);m.castShadow=false;return m;};for(let s2=3;s2<=78;s2+=3){const p=inrun(s2),mid=[(p[0]+prev[0])/2,(p[1]+prev[1])/2],a=Math.atan2(p[0]-prev[0],p[1]-prev[1]),len=Math.hypot(p[0]-prev[0],p[1]-prev[1]);
      const seg=S3D.box(3.2,.5,len+.05,tm,0,mid[0]-.25,mid[1]);seg.rotation.x=-a;sc.add(seg);[-1,1].forEach(q=>{const r=S3D.box(.1,.9,len+.05,steel,q*1.65,mid[0]+.2,mid[1]);r.rotation.x=-a;sc.add(r);const tr=S3D.box(.12,.02,len+.05,S3D.bas(0x8fc0f0),q*.32,mid[0]+.012,mid[1]);tr.rotation.x=-a;tr.castShadow=false;sc.add(tr);});
      if(s2%12===0){const gh=mid[0]-(HP(0)-6);sc.add(S3D.box(.5,gh+12,.5,steel,-1.4,mid[0]-(gh+12)/2,mid[1]));sc.add(S3D.box(.5,gh+12,.5,steel,1.4,mid[0]-(gh+12)/2,mid[1]));
        if(colP){[-1.4,1.4].forEach(xx=>{for(let yy=Math.min(colP[0],mid[0])-2;yy>HP(0)-4;yy-=7){[[0,1],[1,0]].forEach(d=>sc.add(beam([xx,yy-7*d[0],colP[1]],[xx,yy-7*d[1],mid[1]],.09)));}});for(let yy=mid[0]-3;yy>HP(0)-4;yy-=7)sc.add(beam([-1.4,yy,mid[1]],[1.4,yy,mid[1]],.09));}colP=[mid[0],mid[1]];}prev=p;}
    const top=inrun(78);sc.add(S3D.box(5,3,4,S3D.std(0x9c2f2f,{roughness:.8}),0,top[0]+3.4,top[1]+9));sc.add(S3D.box(5.6,.3,4.6,S3D.std(0x2b2f38),0,top[0]+5,top[1]+9));sc.add(S3D.box(3.4,.4,10,S3D.std(0xcfd6de),0,top[0]+1.5,top[1]+4));
    sc.add(S3D.box(5,HP(0)*-1+3,4.5,S3D.std(0xcfd6de,{roughness:.9}),0,HP(0)/2-1.2,2.2));
    // trees, mountains, stands at the outrun, judges' tower
    for(let i=0;i<190;i++){const x=-70+R()*(Hl.N+90),s=R()<.5?-1:1,off=24+R()*R()*150,t=S3D.fir(8+R()*11,i);t.position.set(s*off,(x<0?HP(0)+(-x)*.55:HP(Math.min(Hl.N,x)))-.6,-x);sc.add(t);}
    // two ranges behind the hill: forested hills, then high peaks
    sc.add(S3D.mountains({seed:S.seed+2,r:520,depth:260,h:150,a0:-2.2,a1:2.2,base:flatY-20,snow:.62,rock:0x566a5e,rock2:0x3d5046,at:[0,0,-Hl.N*.6]}));
    sc.add(S3D.mountains({seed:S.seed+8,r:980,depth:420,h:430,a0:-2.0,a1:2.0,base:flatY-30,snow:.36,at:[0,0,-Hl.N*.6]}));
    // floodlight masts down both sides, and a big screen at the outrun
    [-1,1].forEach(s=>{for(let x=10;x<Hl.N;x+=Math.max(26,Hl.N/5)){const hw=8+Math.min(10,x*.09)+7,y=HP(x);sc.add(S3D.cyl(.16,.24,20,steel,s*hw,y+10,-x,8));const hd=S3D.box(2.6,1.3,.4,S3D.std(0x2b2f38),s*hw,y+20.4,-x);hd.rotation.y=s*.5;sc.add(hd);const gl=S3D.glow(0xfff6d8,snowy?9:5);gl.position.set(s*(hw-.4),y+20.3,-x);sc.add(gl);}});
    {const scr=new T.Mesh(new T.PlaneGeometry(16,8),S3D.bas(0xffffff,{toneMapped:false,map:S3D.tex(512,256,(x,W,H)=>{x.fillStyle='#0b1830';x.fillRect(0,0,W,H);x.fillStyle='#ffd45a';x.font='900 60px system-ui';x.fillText('K'+K,24,74);x.fillStyle='#fff';x.font='700 30px system-ui';x.fillText(S.D.H.t.toUpperCase(),24,122);x.fillStyle='#5ad1ff';x.fillRect(24,150,W-48,6);x.fillStyle='#fff';x.font='700 26px system-ui';x.fillText('KIWI SKI FLYING',24,200);})}));scr.position.set(0,flatY+15,-(Hl.N+19));sc.add(scr);sc.add(S3D.box(16.6,8.6,.5,S3D.std(0x14161c),0,flatY+15,-(Hl.N+19.4)));}
    const ft=S3D.fans(S.seed+4,false,.3);[-1,1].forEach(s=>{const st=S3D.stand(70,{rows:7,ft,roof:false});st.position.set(s*34,flatY-.4,-(Hl.N-28));st.rotation.y=-s*Math.PI/2;sc.add(st);const b=S3D.boards(70,1.2,S.seed+s);b.position.set(s*27,flatY+.3,-(Hl.N-28));b.rotation.y=-s*Math.PI/2;sc.add(b);});
    const fin=S3D.boards(46,2.2,S.seed+9);fin.position.set(0,flatY+6,-(Hl.N+18));sc.add(fin);[-23,23].forEach(x=>sc.add(S3D.cyl(.3,.3,7.5,steel,x,flatY+3.4,-(Hl.N+18),8)));
    sc.add(S3D.box(5,14,5,S3D.std(0x7a5a3a,{roughness:.9}),-(26),HP(Hl.xk*.8)+7,-Hl.xk*.8));sc.add(S3D.box(6,.4,6,S3D.std(0x2b2f38),-26,HP(Hl.xk*.8)+14.2,-Hl.xk*.8));
    // wind flags beside the three stretches of the flight
    J3.flags=[.16,.5,.86].map((u,i)=>{const x=u*Hl.xk*1.08,g=new T.Group(),hw=8+Math.min(10,x*.09);g.position.set(hw+3.5,HP(x),-x);g.add(S3D.cyl(.07,.09,6.5,steel,0,3.25,0,8));const f=new T.Mesh(new T.PlaneGeometry(1,.9),S3D.std(0xff5a1f,{side:T.DoubleSide,roughness:.9}));f.position.set(0,6,.5);f.rotation.y=Math.PI/2;const fg=new T.Group();fg.position.set(0,0,0);fg.add(f);g.add(fg);g.userData={fg,f,w:S.D.wind[i]};sc.add(g);return g;});
    if(snowy){J3.snow=S3D.fall(1400,[-40,0,-60],[40,45,30],{size:.35,opacity:.85});sc.add(J3.snow);}else J3.snow=null;
    // the jumper
    const suit=[0xd62828,0x1f5fbf,0xf2b705,0x2f9e5b][S.seed%4],p=S3D.person({h:1.78,suit,trim:0xf4f4f0,helmet:0xf4f4f0,goggles:0x20242c,gloves:0x17191d,boots:0x17191d,seed:S.seed%7+1,num:S.seed%60+1,numCol:'#141414'});
    [p.userData.footL,p.userData.footR].forEach((f,i)=>{const sk=S3D.box(.115,.025,2.5,S3D.std(i?0xf2b705:0xf2b705,{roughness:.4}),0,-.05,-.55);sk.userData.ski=1;f.add(sk);const tip=S3D.box(.115,.025,.3,S3D.std(0x20242c,{roughness:.4}),0,-.02,-1.92);tip.rotation.x=.42;f.add(tip);f.add(S3D.box(.1,.05,.22,S3D.std(0x20242c),0,-.03,-.02));});p.children[0].visible=false;J3.shadow=S3D.blob(1.5,.55);sc.add(J3.shadow);J3.spray=S3D.spray(260,{size:.5,life:.9,gravity:5,opacity:.9});sc.add(J3.spray);
    const rig=new T.Group();rig.add(p);sc.add(rig);J3.rig=rig;J3.p=p;J3.trail=new T.Group();sc.add(J3.trail);
    const cam=new T.PerspectiveCamera(42,w/h,.2,2600);J3.st.scene=sc;J3.st.cam=cam;J3.cs={p:[0,0,0],l:[0,0,-1]};J3.top=top;}
  J3.st.size(w,h);}
const P=(u,o)=>{for(const k in o){const r=u[k].rotation;r.set(o[k][0],o[k][1]||0,o[k][2]||0);}};
/* body shapes: on the bar, the inrun tuck, flight (lean 0..1), the telemark landing, standing up, and a fall */
function pose(name,L,t){const p=J3&&J3.p;if(!p)return;const u=p.userData;p.rotation.set(0,0,0);p.position.set(0,0,0);[u.footL,u.footR].forEach(f=>f.rotation.set(0,0,0));u.hips.position.y=u.h*.525;u.spine.position.y=u.h*.55;
  if(name==='bar')P(u,{hipL:[-1.45],hipR:[-1.45],kneeL:[1.5],kneeR:[1.5],spine:[-.5],shL:[-.4,0,-.1],shR:[-.4,0,.1],elL:[-.6],elR:[-.6],head:[.2]});
  else if(name==='tuck'){P(u,{hipL:[-2.05],hipR:[-2.05],kneeL:[2.3],kneeR:[2.3],spine:[-1.35],shL:[.25,0,-.1],shR:[.25,0,.1],elL:[-.1],elR:[-.1],head:[.9]});u.hips.position.y=u.h*.3;u.spine.position.y=u.h*.325;}
  else if(name==='fly'){const a=.35+L*.95;p.rotation.x=-a;P(u,{hipL:[.12-.1*L,0,-.1],hipR:[.12-.1*L,0,.1],kneeL:[.05],kneeR:[.05],spine:[-.12-.12*L],shL:[.35,0,-.28],shR:[.35,0,.28],elL:[-.1],elR:[-.1],head:[.75]});u.footL.rotation.set(.85+L*.35,.26,0);u.footR.rotation.set(.85+L*.35,-.26,0);}
  else if(name==='tele')P(u,{hipL:[-.95],hipR:[.25],kneeL:[1.2],kneeR:[1.25],spine:[-.25],shL:[0,0,-1.25],shR:[0,0,1.25],elL:[0],elR:[0],head:[.2]}),u.hips.position.y=u.h*.42,u.spine.position.y=u.h*.445;
  else if(name==='stand')P(u,{hipL:[-.3],hipR:[-.3],kneeL:[.5],kneeR:[.5],spine:[-.1],shL:[-2.6,0,-.4],shR:[-2.6,0,.4],elL:[-.2],elR:[-.2],head:[0]});
  else if(name==='fall'){p.rotation.set(-1.4,0,(t||0)*5);P(u,{hipL:[-.6,0,-.5],hipR:[.4,0,.5],kneeL:[1.2],kneeR:[.6],spine:[-.4],shL:[-2,0,-1],shR:[1,0,1],elL:[-1],elR:[-1],head:[.3]});}
  if(name!=='fly'&&name!=='fall')S3D.level(p);}
/* where the jumper is: s<0 = on the inrun (metres back from the edge), else flight/landing coordinates */
function shade(){const r=J3.rig.position,sh=J3.shadow;if(!sh)return;const x=-r.z;if(x<0){sh.position.set(0,r.y+.04,r.z);sh.rotation.x=-Math.PI/2+J3.rig.rotation.x;sh.scale.setScalar(.8);sh.material.opacity=.5;return;}const g=HP(Math.min(S.D.hill.N,x)),h=Math.max(0,r.y-g),k=1/(1+h*.07);sh.position.set(-h*.25,g+.06,r.z-h*.12);sh.rotation.x=-Math.PI/2+S.D.hill.slope(Math.min(S.D.hill.N-1,x));sh.scale.setScalar(.6+.5*k);sh.material.opacity=.2+.4*k;}
function place(s,x,y,ang){const r=J3&&J3.rig;if(!r)return;if(s<0||x==null){const q=inrun(s<0?(ph==='ready'||ph==='over'?70:-s):0),a=-.19+(.82)*Math.min(1,(s<0?(ph==='ready'||ph==='over'?70:-s):0)/24);r.position.set(0,q[0]+.02,q[1]);r.rotation.set(-Math.min(.63,Math.max(-.19,a)),0,0);}else{r.position.set(0,y,-x);r.rotation.set(ang||0,0,0);}shade();J3.st.dirty=true;}
function camSnap(){if(!J3||!J3.st.cam)return;J3.st.cam.fov=42;J3.st.cam.updateProjectionMatrix();const r=J3.rig.position,b=inrun(76);J3.cs={p:[2.4,b[0]+2.6,b[1]],l:[0,r.y-1.5,r.z-9]};camSet();}
function camSet(){const c=J3.st.cam,s=J3.cs;c.position.set(s.p[0],s.p[1],s.p[2]);c.lookAt(s.l[0],s.l[1],s.l[2]);J3.st.dirty=true;}
function fovTo(f,dt){const c=J3.st.cam;c.fov+=(f-c.fov)*(1-Math.exp(-dt*5));c.updateProjectionMatrix();}
function camFollow(tp,tl,dt,rate){const e=1-Math.exp(-dt*rate);for(let i=0;i<3;i++){J3.cs.p[i]+=(tp[i]-J3.cs.p[i])*e;J3.cs.l[i]+=(tl[i]-J3.cs.l[i])*e;}camSet();}
const RUN=2.7;
function go(){if(!S||S.st!=='play'||ph!=='ready')return;ph='run';tRun=0;pressAt=null;held=false;leanIn=.5;$('pad').textContent='PRESS AND HOLD AT THE EDGE';setMsg('Wait for the edge…');S3D.clear(J3.trail);track('jump_start',{level:S.lv});}
function press(y){if(ph==='ready'){go();return;}if(ph==='run'&&pressAt==null){pressAt=tRun;held=true;py0=y;l0=.5;leanIn=.5;}else if(ph==='fly'){held=true;py0=y;l0=leanIn;}}
function move(y){if(held&&(ph==='fly'||ph==='run'))leanIn=Math.max(0,Math.min(1,l0+(py0-y)/150));}
function release(){if(ph==='fly'||ph==='run')held=false;}
function takeoff(){const err=pressAt==null?.3:pressAt-RUN;J=SJ.start(S.D,Math.max(-.6,Math.min(.35,err)));if(pressAt==null)held=false;ph='fly';acc=0;SND.loop('ski',null);SND.thud(.35);SND.noise({f:500,f2:1800,q:.7,d:.5,g:.3});$('lean').hidden=false;$('pad').textContent=held?'SLIDE UP = LEAN · LET GO TO LAND':'TOO LATE!';
  const q=J.q;$('big').textContent=q>.85?'Perfect take-off!':q>.5?'Good take-off':err<0?'Early':'Late';$('big').className='g3big on'+(q>.5?'':' no');setTimeout(()=>{if(ph==='fly')$('big').className='g3big';},700);}
function tick(dt,now){if(!S||!J3.rig)return;if(J3.snow)J3.snow.step(dt,-S.D.wind[1]*2,3.2);if(J3.spray&&J3.spray.step(dt))J3.st.dirty=true;
  J3.flags.forEach((g,i)=>{const w=g.userData.w,inf=S.D.H.info,len=inf===0?2.2:1.2+Math.abs(w)*1.3;g.userData.f.scale.x=len;g.userData.f.position.z=(w>=0?1:-1)*len/2;g.userData.fg.rotation.x=Math.sin(now/160+i)*.06*(1+Math.abs(w));});
  if(ph==='run'){tRun+=dt;const u=Math.min(1,tRun/RUN),s=70*(1-u*u);pose('tuck');if(pressAt!=null){const g=Math.min(1,(tRun-pressAt)/.18);P(J3.p.userData,{hipL:[-2.05+1.6*g],hipR:[-2.05+1.6*g],kneeL:[2.3-2*g],kneeR:[2.3-2*g],spine:[-1.35+.9*g]});S3D.level(J3.p);J3.p.userData.hips.position.y=J3.p.userData.h*(.3+.225*g);J3.p.userData.spine.position.y=J3.p.userData.h*(.325+.225*g);}
    ph='run';const q=inrun(s),a=-.19+.82*Math.min(1,s/24);J3.rig.position.set(0,q[0]+.02,q[1]);J3.rig.rotation.set(-Math.min(.63,a),0,0);shade();fovTo(42+10*u*u,dt);SND.loop('wind',{f:300+700*u,q:.6,g:.04+.2*u});SND.loop('ski',{f:1800+1600*u,q:.5,g:.03+.1*u,type:'highpass'});{const b=inrun(s+7);camFollow([2.2,b[0]+2.5,b[1]],[0,q[0]-.6,q[1]-9],dt,7);}
    if(pressAt!=null&&pressAt<RUN-.6){pressAt=null;held=false;}                              // far too early: ignored, press again
    if(tRun>=RUN+.02&&(pressAt!=null||tRun>=RUN+.3))takeoff();return;}
  if(ph==='fly'){acc+=dt;let n=0;while(acc>=1/120&&J.air&&n++<12){acc-=1/120;SJ.step(S.D,J,leanIn,held);}
    const L=J.rel!=null?Math.max(.15,J.lean-(J.t-J.rel)*2.2):J.lean,pa=Math.atan2(J.vy,J.vx);
    if(J.air){pose(J.rel!=null&&J.t-J.rel>.12?'tele':'fly',L);J3.p.rotation.x+=J.rel!=null&&J.t-J.rel>.12?-pa*.5:0;place(0,J.x,J.y,pa*.35);if(Math.round(J.t*30)%2===0){const d=S3D.ball(.05,S3D.bas(0xff5a1f,{transparent:true,opacity:.7}));d.position.set(0,J.y+.9,-J.x);d.castShadow=false;J3.trail.add(d);}
      camFollow([4.6,J.y+2.2,-J.x+8.2],[0,J.y-1.6,-J.x-10],dt,7);fovTo(54,dt);SND.loop('wind',{f:700+900*J.lift,q:.5,g:.16+.14*J.lift});
      $('leanI').style.bottom=(J.lean*100)+'%';const lf=$('liftI');lf.style.height=Math.round(J.lift*100)+'%';$('gDist').textContent=Math.round(S.D.hill.along(J.x))+' m';
      const sb=$('leanB');if(S.D.H.info===2){sb.hidden=false;sb.style.bottom=((J.L0||.6)-.1)*100+'%';}else sb.hidden=true;$('pad').textContent=held?'SLIDE UP = LEAN · LET GO TO LAND':J.rel!=null?'LANDING…':'PRESS AND HOLD';}
    else{ph='out';endT=0;landed();SND.thud(.6);SND.noise({f:2200,q:.5,d:.45,g:.35});if(J.fall)SND.noise({f:600,q:.4,d:.7,g:.4,at:.1});else SND.crowd(J.dist>=S.D.H.K?.3:.16,J.dist>=S.D.H.K?2.4:1.5);J3.spray.emit(new THREE.Vector3(0,HP(J.x)+.2,-J.x),new THREE.Vector3(0,3.5,-9),7,J.fall?110:60);}return;}
  if(ph==='out'){endT+=dt;const sl=S.D.hill.slope(J.x),v=Math.max(0,22-endT*9);J.x=Math.min(S.D.hill.N-4,J.x+v*dt);J.y=HP(J.x)+.25;if(J.fall){pose('fall',0,endT);place(0,J.x,J.y+.2,0);}else{pose(endT<.9?'tele':'stand');place(0,J.x,J.y,-sl*.9);}
    if(v>3&&Math.random()<.8)J3.spray.emit(new THREE.Vector3((Math.random()-.5)*.5,J.y-.1,-J.x+.6),new THREE.Vector3(0,1.2+v*.08,-v*.35),2.2,J.fall?5:2);fovTo(42,dt);SND.loop('wind',null);SND.loop('ski',v>2?{f:1500,q:.5,g:.02+v*.006,type:'highpass'}:null);
    camFollow([7.5,J.y+2.2,-J.x-5],[0,J.y+.9,-J.x],dt,3);if(endT>2.6){ph='wait';next();}}}
function landed(){const pts=SJ.points(S.D,J);J.pts=pts;S.res.push({dist:J.dist,style:J.style,pts,fall:J.fall,q:+J.q.toFixed(2)});if(S.res.length>=2)S.st='done';save();if(S.st==='done'&&!S.prac)dayDone();hud();$('lean').hidden=true;$('gDist').textContent=J.dist+' m';
  const big=$('big');big.textContent=J.fall?'Fall! '+J.dist+' m':J.dist+' m';big.className='g3big on'+(J.fall?' no':J.dist>=S.D.H.K?'':' blue');if(!J.fall&&J.dist>=S.D.H.K&&!calm())confetti(40);
  const why=J.fall?(J.stall>.55?'You leaned too far forward and the skis stalled.':'You landed still stretched out. Let go a moment before the snow.'):J.tele<0?'':J.tele<.12?'Late landing prep: let go a little earlier.':J.tele>.65?'You stood up early and lost some flight.':'Clean telemark.';
  setMsg(J.dist+' m · style '+J.style+' · '+pts.toFixed(1)+' points. '+why,J.fall?'warn':'good');$('pad').textContent='';}
function next(){$('big').className='g3big';if(S.st==='done'){ph='over';finish(false);}else ready();}
function finish(quiet){const tot=S.res.reduce((a,r)=>a+r.pts,0),ok=tot>=S.T.need;ph='over';hud();if(!quiet){track('level_done',{level:S.lv,pts:Math.round(tot)});if(ok&&!calm())confetti(70);}
  const best=ls.get(G.P0+'best-'+S.lv,0);if(!S.prac&&tot>best)ls.set(G.P0+'best-'+S.lv,tot);const w=S.D.wind;
  endCard({eyebrow:(S.prac?'Practice · ':'')+S.D.H.t+' · #'+(DAY+1),title:ok?(tot>=S.T.max*.9?'Hill record pace!':'On the podium'):'Short of the mark',big:tot.toFixed(1),badge:ok?'Points · target '+S.T.need:'Needed '+S.T.need,
    stats:S.res.map((r,i)=>[r.dist+' m','Jump '+(i+1)+(r.fall?' (fall)':'')]).concat([[S.T.far+' m','Best possible']]),note:'Wind today: '+['top','middle','landing'].map((t,i)=>t+' '+(Math.abs(w[i])<.3?'calm':(w[i]>0?'head ':'tail ')+Math.abs(w[i]).toFixed(1))).join(', ')+'. Lean further into a head wind, less in a tail wind.',
    level:S.lv,putts:5000-Math.round(tot*10),secs:30,canPost:!S.prac,again:'Practice hill'});}
function shareTxt(){const tot=S.res.reduce((a,r)=>a+r.pts,0);return `Ski Jump ⛷️ ${S.prac?'practice':'#'+(DAY+1)} ${S.D.H.t}\n${S.res.map(r=>r.dist+' m'+(r.fall?' 💥':'')).join(' + ')} = ${tot.toFixed(1)} pts${tot>=S.T.need?' ✅':''}\nTime the take-off, ride the wind. https://kiwisart.com/skijump/`;}
function bind(){const both=[$('cv'),$('pad')];both.forEach(el=>{el.addEventListener('pointerdown',e=>{if(!S||S.st!=='play')return;e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch(_){}press(e.clientY);});
    el.addEventListener('pointermove',e=>{if(held){e.preventDefault();move(e.clientY);}});el.addEventListener('pointerup',e=>release());el.addEventListener('pointercancel',e=>release());});
  let kd=false;document.addEventListener('keydown',e=>{if(!S||S.st!=='play'||isHome()||anyModal())return;if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!kd){kd=true;press(0);py0=0;}}else if(e.key==='ArrowUp'){e.preventDefault();leanIn=Math.min(1,leanIn+.04);l0=leanIn;py0=0;}else if(e.key==='ArrowDown'){e.preventDefault();leanIn=Math.max(0,leanIn-.04);l0=leanIn;py0=0;}});
  document.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){kd=false;release();}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get J(){return J;},get ph(){return ph;},SJ,press,move,release,go,get tRun(){return tRun;},RUN,open:openLevel,get J3(){return J3;}};
