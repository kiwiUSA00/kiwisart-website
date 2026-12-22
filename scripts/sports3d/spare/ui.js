/* Spare: the page. One ball at each leave; the lane's oil is the same all day, so every ball teaches you something. */
G={P0:'kspr1-',TABLE:'spare_scores',LV:[{n:'easy',t:'League night',sub:'5 leaves · you can see the oil'},{n:'medium',t:'House shot',sub:'6 leaves · faint oil'},{n:'hard',t:'Sport shot',sub:'6 leaves · oil hidden'},{n:'insane',t:'Tour finals',sub:'7 splits · oil hidden'}],
  sub:(L,sv)=>sv&&sv.st==='done'?sv.made+' of '+sv.n+' spares · '+fmt(sv.secs):sv&&sv.res&&sv.res.length?'In progress · ball '+(sv.res.length+1):'',
  fmtScore:(p,lv)=>{const n=SP.CFG[lv].n;return (n-p)+' of '+n;},open:openLevel,again:()=>openLevel('hard',true),leave:()=>{save();clearInterval(clock);},share:()=>shareTxt()};
let S=null,B3=null,anim=false,clock=null,drag=null;
const HOOKS=[[-2,'↶↶','Big hook left'],[-1,'↶','Hook left'],[0,'│','Straight'],[1,'↷','Hook right'],[2,'↷↷','Big hook right']];
function save(){if(S&&!S.prac)ls.set(keyOf(S.lv),{st:S.st,res:S.res,secs:S.secs,made:S.res.filter(r=>r.made).length,n:S.D.leaves.length,x0:S.x0,aim:S.aim,hook:S.hook});}
function openLevel(lv,prac){const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv);
  S={lv,prac:!!prac,seed,D:SP.day(seed,lv),res:sv&&sv.res||[],secs:sv&&sv.secs||0,st:sv&&sv.st||'play',x0:sv&&sv.x0!=null?sv.x0:.2,aim:sv&&sv.aim!=null?sv.aim:.1,hook:sv&&sv.hook||0};
  $('dayChip').textContent=prac?'Practice':G.LV.find(L=>L.n===lv).t+' · #'+(DAY+1);showGame();anim=false;scene();hud();firstHow(G.P0);clearInterval(clock);clock=setInterval(()=>{if(S&&S.st==='play'&&S.started&&!document.hidden&&!isHome()&&!anyModal()){S.secs++;$('gTime').textContent=fmt(S.secs);}},1000);
  if(S.st==='done')setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);}
const cur=()=>S.D.leaves[Math.min(S.res.length,S.D.leaves.length-1)];
function hud(){const n=S.D.leaves.length,i=S.res.length,L=cur(),play=S.st==='play';$('gTime').textContent=fmt(S.secs);$('gMade').textContent=S.res.filter(r=>r.made).length+' / '+n;
  $('frames').innerHTML=S.D.leaves.map((l,k)=>'<i class="'+(S.res[k]?(S.res[k].made?'ok':'no'):k===i&&play?'now':'')+'" title="'+esc(l.name)+'">'+(S.res[k]?(S.res[k].made?'/':'–'):k+1)+'</i>').join('');
  $('rack').innerHTML=SP.PINS.map((p,k)=>'<i style="left:'+(50+p[0]/.3048*17)+'%;top:'+(80-(p[1]-SP.LEN)/.264*24)+'%" class="'+(play&&L.standing[k]?'up':'')+'">'+(k+1)+'</i>').join('');
  $('leaveName').textContent=play?L.name+' · need '+S.D.cfg.need+' of '+n:'';
  document.querySelectorAll('#hooks button').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.h===S.hook?'true':'false');b.disabled=!play||anim;});
  document.querySelectorAll('#ctl [data-mv]').forEach(b=>b.disabled=!play||anim);$('bRoll').disabled=!play||anim;$('swipe').hidden=!play||anim;$('bRes').hidden=S.st!=='done';
  if(play&&!anim&&!S.said)setMsg(i===0?'Drag the ball to stand, drag the ring to aim, pick a hook, then pull back and let go.':'Leave '+(i+1)+': '+L.name+'. Same lane, same oil.');}
function setMsg(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
const W=(x,y,h)=>new THREE.Vector3(x,h||0,-y);
function pinMesh(){const T=THREE,pts=[[0,0],[.028,0],[.03,.02],[.045,.07],[.0605,.115],[.058,.16],[.04,.215],[.026,.26],[.023,.29],[.031,.325],[.032,.35],[.022,.375],[0,.381]].map(p=>new T.Vector2(p[0],p[1]));
  const map=S3D.tex(64,256,(x,w,h)=>{x.fillStyle='#fbfaf5';x.fillRect(0,0,w,h);x.fillStyle='#c62d22';x.fillRect(0,h*.2,w,h*.028);x.fillRect(0,h*.255,w,h*.028);});
  const m=S3D.sh(new T.Mesh(new T.LatheGeometry(pts,24),S3D.std(0xffffff,{map,roughness:.22,envMapIntensity:.9})));const g=new T.Group();g.add(m);return g;}
function laneSet(x,withPins){const T=THREE,g=new T.Group(),H=SP.HALF,wood=S3D.wood([1,9],5),ap=S3D.wood([1,2],8,64);
  g.add(S3D.flat(H*2,SP.LEN+1.3,S3D.std(0xffffff,{map:wood,roughness:.16,metalness:0,envMapIntensity:1}),0,0,-(SP.LEN+1.3)/2));
  g.add(S3D.flat(H*2+.5,4.6,S3D.std(0xffffff,{map:ap,roughness:.3,envMapIntensity:.7}),0,-.002,2.3));g.add(S3D.flat(H*2,.03,S3D.std(0x18181b),0,.002,0));
  [-1,1].forEach(s=>{const gut=S3D.box(.235,.06,SP.LEN+1.3,S3D.std(0x1b1d22,{roughness:.5}),s*(H+.118),-.05,-(SP.LEN+1.3)/2);g.add(gut);g.add(S3D.box(.06,.1,SP.LEN+5.9,S3D.std(0x2a2d35,{roughness:.6}),s*(H+.265),.0,-(SP.LEN+1.3)/2+2.3));});
  for(let i=-3;i<=3;i++){const a=new T.Mesh(new T.CircleGeometry(.035,3),S3D.bas(0x2a2118));a.rotation.x=-Math.PI/2;a.rotation.z=Math.PI/2;a.scale.set(2.4,1,1);a.position.set(i*.137,.003,-(4.57-Math.abs(i)*.16));g.add(a);}
  for(let i=-3;i<=3;i++){const d=new T.Mesh(new T.CircleGeometry(.012,10),S3D.bas(0x2a2118));d.rotation.x=-Math.PI/2;d.position.set(i*.137,.003,-2.1);g.add(d);}
  g.position.x=x;return g;}
function scene(){const cv=$('cv');if(!window.S3D){setMsg('3D could not load. Check your connection and reload.','warn');return;}const [w,h]=cvSize(.86);
  if(!B3){B3={st:S3D.stage(cv,{bloom:.3,exposure:1.05,live:()=>!isHome()&&B3&&(anim||B3.camT)}),key:''};B3.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(B3.st.cam){const [w,h]=cvSize(.86);B3.st.size(w,h);}});}
  const key=S.lv+'|'+S.seed;if(B3.key!==key){const T=THREE,sc=new T.Scene(),H=SP.HALF;B3.key=key;
    S3D.indoor(sc,B3.st,{at:[0,0,-9],pos:[2,9,7],box:12,intensity:.6,key:1.6,amb:.3,hemi:.45,fogNear:26,fogFar:70});S3D.lens(cv.parentNode);
    sc.add(S3D.flat(40,40,S3D.std(0x2b2f3a,{roughness:.9}),0,-.06,-8));
    for(let k=-2;k<=2;k++){sc.add(laneSet(k*1.72));if(k){for(let i=0;i<10;i++){const p=pinMesh();p.position.set(k*1.72+SP.PINS[i][0],0,-SP.PINS[i][1]);sc.add(p);}}}
    // the far end: pin deck surround, masking unit with a lit strip, side walls, ceiling lamps
    sc.add(S3D.box(10.4,1.25,.3,S3D.std(0x14161c,{roughness:.6}),0,1.35,-(SP.LEN-.2)));const neon=new T.Mesh(new T.PlaneGeometry(10.4,.09),S3D.bas(0x5ad1ff,{toneMapped:false}));neon.position.set(0,.76,-(SP.LEN-.36));sc.add(neon);
    const sign=new T.Mesh(new T.PlaneGeometry(10.2,.9),S3D.bas(0xffffff,{map:S3D.tex(1024,96,(x,W,Hh)=>{x.fillStyle='#10131a';x.fillRect(0,0,W,Hh);x.font='900 54px system-ui';x.textAlign='center';x.textBaseline='middle';x.font='900 46px system-ui';['KIWI LANES','★','KIWI LANES','★','KIWI LANES'].forEach((t,i)=>{x.fillStyle=i%2?'#ff5aa8':'#ffd45a';x.fillText(t,W*(i+.5)/5,Hh/2+3);});}),toneMapped:false}));sign.position.set(0,1.42,-(SP.LEN-.36));sc.add(sign);
    sc.add(S3D.box(10.4,.8,1.6,S3D.std(0x0c0d11),0,.4,-(SP.LEN+1.9)));[-1,1].forEach(s=>sc.add(S3D.box(.3,3.4,30,S3D.std(0x23262f,{roughness:.9}),s*5.3,1.7,-8)));
    for(let z=-2;z>-18;z-=4){const lp=new T.Mesh(new T.PlaneGeometry(6,.35),S3D.bas(0xfff3d6,{toneMapped:false}));lp.rotation.x=Math.PI/2;lp.position.set(0,3.3,z);sc.add(lp);}
    sc.add(S3D.box(11,.2,32,S3D.std(0x15171d),0,3.45,-8));
    // oil sheen (shown or hidden by level)
    B3.oil=null;if(S.D.cfg.show>0){const L=S.D.lane,sh=new T.Shape(),far=x=>L.oil-(x*L.side>0?L.burn*3.2*Math.min(1,Math.abs(x)/.3):0);sh.moveTo(-H,0);sh.lineTo(H,0);for(let i=20;i>=0;i--){const x=-H+i/20*2*H;sh.lineTo(x,far(x));}
      const m=new T.Mesh(new T.ShapeGeometry(sh),S3D.bas(0x7fd0ff,{transparent:true,opacity:.16*S.D.cfg.show+.04,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.004;sc.add(m);B3.oil=m;}
    B3.pins=[];for(let i=0;i<10;i++){const p=pinMesh();sc.add(p);B3.pins.push(p);}
    B3.ball=S3D.ball(SP.RB,S3D.std(0xffffff,{map:S3D.tex(128,128,(x,W,Hh)=>{x.fillStyle='#2438b8';x.fillRect(0,0,W,Hh);const R=S3D.rng(4);for(let i=0;i<40;i++){x.fillStyle=`rgba(${120+R()*120|0},${140+R()*90|0},255,${.15+R()*.25})`;x.beginPath();x.ellipse(R()*W,R()*Hh,6+R()*22,3+R()*9,R()*3,0,7);x.fill();}}),roughness:.08,envMapIntensity:1.2}));sc.add(B3.ball);
    B3.mark=new T.Group();const r1=S3D.ring(.07,.1,0xffd23a,{opacity:.95});r1.rotation.x=-Math.PI/2;B3.mark.add(r1);B3.mark.position.y=.006;sc.add(B3.mark);
    B3.aimL=new T.Group();sc.add(B3.aimL);B3.trails=new T.Group();sc.add(B3.trails);
    B3.bw=S3D.person({h:1.78,shirt:0x1f6fb8,hoops:0xf2c230,shorts:0x23262d,long:true,boots:0xf4f4f0,seed:7});sc.add(B3.bw);
    const cam=new T.PerspectiveCamera(36,w/h,.05,200);B3.st.scene=sc;B3.st.cam=cam;B3.cs={p:[.25,1.12,2.9],l:[0,.15,-9],f:42};}
  B3.st.size(w,h);place();}
function camSet(){const c=B3.st.cam,s=B3.cs;c.position.set(s.p[0],s.p[1],s.p[2]);c.fov=s.f;c.lookAt(s.l[0],s.l[1],s.l[2]);c.updateProjectionMatrix();B3.st.dirty=true;}
function camTo(to,ms){B3.camT={a:{p:B3.cs.p.slice(),l:B3.cs.l.slice(),f:B3.cs.f},b:to,t0:performance.now(),ms:ms||500};}
const aimCam=()=>({p:[S.x0*.6+.25,1.12,2.9],l:[S.aim*.4,.15,-9],f:42});
/* put the pins, ball, marker and bowler where the current leave and aim say */
function place(){if(!B3||!B3.st.scene)return;const L=cur(),play=S.st==='play';
  B3.pins.forEach((p,i)=>{p.visible=play?L.standing[i]:false;p.position.set(SP.PINS[i][0],0,-SP.PINS[i][1]);p.rotation.set(0,0,0);});
  B3.ball.visible=play;B3.ball.position.set(S.x0,SP.RB,.25);B3.mark.visible=play;B3.mark.position.set(S.aim,.006,-4.57);
  S3D.clear(B3.aimL);if(play){const dx=S.aim-S.x0,k=(SP.LEN+.5)/4.57;B3.aimL.add(S3D.line([W(S.x0,0,.01),W(S.x0+dx*k,SP.LEN+.5,.01)],0xffffff,{dash:.25,gap:.2,opacity:.55}));}
  const u=B3.bw.userData;B3.bw.visible=play;B3.bw.position.set(S.x0-.46,0,.95);B3.bw.rotation.y=0;u.hipL.rotation.x=-.35;u.kneeL.rotation.x=.55;u.hipR.rotation.x=-.2;u.kneeR.rotation.x=.4;u.spine.rotation.x=-.3;u.shR.rotation.set(-.25,0,.1);u.elR.rotation.x=-.2;u.shL.rotation.set(-.5,0,-.5);u.elL.rotation.x=-.6;
  if(!anim&&!B3.camT){B3.cs=aimCam();camSet();}B3.st.dirty=true;}
function tick(dt,now){if(B3.camT){const c=B3.camT,f=Math.min(1,(now-c.t0)/c.ms),e=f*f*(3-2*f);['p','l'].forEach(k=>{for(let i=0;i<3;i++)B3.cs[k][i]=c.a[k][i]+(c.b[k][i]-c.a[k][i])*e;});B3.cs.f=c.a.f+(c.b.f-c.a.f)*e;camSet();if(f>=1)B3.camT=null;}
  if(B3.play)B3.play(now);}
function roll(v){if(!S||S.st!=='play'||anim)return;S.started=true;S.said=true;const L=cur(),T0={x0:S.x0,aim:S.aim,v,hook:S.hook},r=SP.roll(S.D.lane,T0,L.standing,true),i=S.res.length,s0=S;
  S.res.push({made:r.made,n:r.n,left:r.left.map((b,k)=>b?k+1:0).filter(Boolean),T:T0,brk:r.brk,gut:r.gutter});if(S.res.length>=S.D.leaves.length)S.st='done';save();if(S.st==='done'&&!S.prac)dayDone();   // the ball counts from here
  anim=true;hud();setMsg('…');B3.mark.visible=false;S3D.clear(B3.aimL);const t0=performance.now(),REL=520,u=B3.bw.userData,fr=r.frames,tr=[];let last=-1,hitT=0;
  B3.play=now=>{if(S!==s0){B3.play=null;anim=false;return;}const t=now-t0;
    if(t<REL+500){const f=Math.min(1,t/REL);B3.bw.position.z=.95-.75*f;B3.bw.position.x=S.x0-.46+.2*f;u.shR.rotation.x=f<.45?.9*f/.45:.9-2.6*Math.min(1,(f-.45)/.5);u.hipL.rotation.x=-.35-.6*f;u.kneeL.rotation.x=.55+.5*f;u.hipR.rotation.x=-.2+.9*f;u.kneeR.rotation.x=.4+.4*f;u.spine.rotation.x=-.3-.35*f;if(t<REL){B3.ball.position.set(S.x0-.02,SP.RB+.25*(1-f)+.1*Math.sin(f*3),.25-.1*f);B3.st.dirty=true;return;}}
    const k=Math.min(fr.length-1,Math.floor((t-REL)/(1000/60))),F=fr[k],fresh=k!==last;last=k;if(fresh){
    B3.ball.position.set(F.b[0],SP.RB-(Math.abs(F.b[0])>SP.HALF?.07:0),-F.b[1]);B3.ball.rotation.x-=.35;B3.ball.rotation.z-=S.hook*.05;B3.ball.visible=F.b[1]<SP.LEN+1.2;if(k%3===0&&F.b[1]<SP.LEN)tr.push(W(F.b[0],F.b[1],.008));
    F.p.forEach((p,j)=>{const m=B3.pins[j];if(!L.standing[j])return;m.visible=!!p[3];m.position.x=p[0];m.position.z=-p[1];if(!p[2]){if(!m.userData.f){m.userData.f=now;m.userData.a=Math.atan2(p[4]||.01,-(p[5]||.01));if(!hitT)hitT=now;}const g=Math.min(1,(now-m.userData.f)/260);m.rotation.set(0,0,0);m.rotation.y=m.userData.a;m.rotation.x=-g*Math.PI/2;m.position.y=.058*g;}});
    const by=F.b[1],cy=Math.min(by,SP.LEN-3.6);B3.cs={p:[F.b[0]*.35+S.x0*.1+.2*(1-Math.min(1,by/6)),1.12-.25*Math.min(1,by/10),2.9-cy*1.02],l:[F.b[0]*.5,.15,-(Math.min(by,SP.LEN-.6)+6.5)],f:42-12*Math.min(1,by/14)};camSet();}
    if(k>=fr.length-1&&t-REL>fr.length*1000/60+500){B3.play=null;B3.pins.forEach(m=>{m.userData.f=0;});
      const res=S.res[i];B3.trails.children.forEach(c=>{c.material.opacity=.22;});if(tr.length>1)B3.trails.add(S3D.line(tr,res.made?0x6cf08a:0xff8a7a,{opacity:.9}));
      const big=$('big');big.textContent=res.made?'SPARE!':res.gut?'Gutter':res.n?'Left '+res.left.join('-'):'Missed';big.className='g3big on'+(res.made?'':' no');if(res.made&&!calm())confetti(30);
      const where=res.brk?'The ball began to hook '+res.brk[1].toFixed(1)+' m down the lane.':S.hook?'The ball never found dry boards to hook on.':'';setMsg((res.made?'Spare! ':'')+where,res.made?'good':'');
      setTimeout(()=>{if(S!==s0)return;big.className='g3big';anim=false;S.said=false;if(S.st==='done'){place();hud();finish(false);}else{camTo(aimCam(),600);place();hud();}},1500);}};}
function finish(quiet){const n=S.D.leaves.length,made=S.res.filter(r=>r.made).length,need=S.D.cfg.need,ok=made>=need,st=made===n?3:made>=need+1||(made>=need&&need===n-1)?2:ok?1:0;hud();place();
  const best=ls.get(G.P0+'best-'+S.lv,null);if(!S.prac&&(!best||made>best))ls.set(G.P0+'best-'+S.lv,made);if(!quiet)track('level_done',{level:S.lv,made});
  endCard({eyebrow:(S.prac?'Practice':G.LV.find(L=>L.n===S.lv).t)+' · #'+(DAY+1),title:made===n?'Clean sheet!':ok?'Lane read':'Tough lane',big:made+' / '+n,badge:ok?'⭐'.repeat(st)+' Spares':'Needed '+need,
    stats:[[fmt(S.secs),'Time'],[S.D.lane.oil.toFixed(1)+' m','Oil length'],[S.D.lane.burn>.05?(S.D.lane.side>0?'Right':'Left')+' side':'Even','Dry side']],note:'The oil ran '+S.D.lane.oil.toFixed(1)+' m'+(S.D.lane.burn>.05?', shorter on the '+(S.D.lane.side>0?'right':'left')+'.':'.')+' Past it the ball grips and hooks.',
    level:S.lv,putts:n-made,secs:S.secs,canPost:!S.prac,again:'Practice lane'});if(ok&&!quiet&&!calm())confetti(60);}
function shareTxt(){const n=S.D.leaves.length,made=S.res.filter(r=>r.made).length;return `Spare 🎳 ${S.prac?'practice':'#'+(DAY+1)+' '+G.LV.find(L=>L.n===S.lv).t}\n${S.res.map(r=>r.made?'✅':'❌').join('')} ${made}/${n}\nRead the oil, pick up the spare. https://kiwisart.com/spare/`;}
function pullUI(d){const o=$('pov');if(!d){o.innerHTML='';return;}const r=$('cv').getBoundingClientRect(),b=S3D.toScreen(B3.ball.position,B3.st.cam,$('cv')),len=Math.min(d.len,d.max),pc=d.v?(d.v-6)/3:0,col=d.v?`hsl(${Math.round(120-pc*120)} 80% 45%)`:'#888';
  o.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);o.innerHTML=`<line x1="${b.x}" y1="${b.y}" x2="${b.x}" y2="${b.y+len}" stroke="${col}" stroke-width="6" stroke-linecap="round"/><circle cx="${b.x}" cy="${b.y+len}" r="17" fill="${col}" stroke="#141414" stroke-width="2"/><text x="${b.x}" y="${b.y+len+4}" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">${d.v?d.v.toFixed(1):''}</text>`;}
const clampX=x=>Math.max(-SP.HALF+SP.RB+.02,Math.min(SP.HALF-SP.RB-.02,Math.round(x/(SP.BOARD/2))*(SP.BOARD/2)));
function setX(x){S.x0=clampX(x);S.started=true;place();}function setAim(x){S.aim=Math.max(-SP.HALF+.04,Math.min(SP.HALF-.04,Math.round(x/(SP.BOARD/2))*(SP.BOARD/2)));S.started=true;place();}
function bind(cv){const pl=e=>S3D.pick(e,cv,B3.st.cam,new THREE.Vector3(0,0,0),new THREE.Vector3(0,1,0));
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play'||anim)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}const r=cv.getBoundingClientRect(),b=S3D.toScreen(B3.ball.position,B3.st.cam,cv),px=e.clientX-r.left,py=e.clientY-r.top;
    if(Math.hypot(px-b.x,py-b.y)<Math.max(48,r.width*.15))drag={m:'ball',x0:e.clientX,y0:e.clientY,bx:S.x0,max:Math.min(140,r.height*.4)};else{drag={m:'aim'};const h=pl(e);if(h)setAim(h.x*(4.57/Math.max(1,-h.z))*1+ (h.z<-2?0:0));}});
  cv.addEventListener('pointermove',e=>{if(!drag||!S||S.st!=='play')return;e.preventDefault();
    if(drag.m==='aim'){const h=pl(e);if(h&&h.z<-.5){const k=4.57/(-h.z);setAim(S.x0+(h.x-S.x0)*k);}return;}
    const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;if(drag.m==='ball'){if(Math.hypot(dx,dy)<10)return;drag.m=Math.abs(dx)>Math.abs(dy)?'move':'pull';}
    if(drag.m==='move'){const r=cv.getBoundingClientRect(),a=S3D.toScreen(W(-SP.HALF,0,0).setZ(.25),B3.st.cam,cv),c=S3D.toScreen(W(SP.HALF,0,0).setZ(.25),B3.st.cam,cv);setX(drag.bx+dx/(c.x-a.x)*SP.HALF*2);}
    else{drag.len=Math.max(0,dy);drag.v=drag.len<18?0:Math.round((6+Math.min(1,(drag.len-18)/(drag.max-18))*3)*10)/10;pullUI(drag);}});
  const end=(e,c)=>{const d=drag;drag=null;pullUI(null);if(!d||c||!S||S.st!=='play')return;if(d.m==='pull'){if(d.v)roll(d.v);else setMsg('Pull back further, then let go to roll.');}else save();};
  cv.addEventListener('pointerup',e=>end(e,false));cv.addEventListener('pointercancel',e=>end(e,true));
  document.addEventListener('keydown',e=>{if(!S||S.st!=='play'||anim||isHome()||anyModal()||e.metaKey||e.ctrlKey)return;const k=e.key;if(k==='ArrowLeft'){setAim(S.aim-SP.BOARD);e.preventDefault();}else if(k==='ArrowRight'){setAim(S.aim+SP.BOARD);e.preventDefault();}else if(k==='a'||k==='A')setX(S.x0-SP.BOARD);else if(k==='d'||k==='D')setX(S.x0+SP.BOARD);else if(k==='Enter'){e.preventDefault();roll(7.4);}});}
$('hooks').innerHTML=HOOKS.map(h=>'<button type="button" data-h="'+h[0]+'" aria-label="'+h[2]+'" title="'+h[2]+'">'+h[1]+'</button>').join('');
document.querySelectorAll('#hooks button').forEach(b=>b.onclick=()=>{if(!S||S.st!=='play'||anim)return;S.hook=+b.dataset.h;S.started=true;hud();save();});
document.querySelectorAll('#ctl [data-mv]').forEach(b=>b.onclick=()=>{if(!S||S.st!=='play'||anim)return;const [k,d]=b.dataset.mv.split(',');if(k==='x')setX(S.x0+d*SP.BOARD);else setAim(S.aim+d*SP.BOARD);save();});
$('bRoll').onclick=()=>roll(7.4);
bindShell();homeTiles();
window.__g={get S(){return S;},get B3(){return B3;},SP,roll,setX,setAim,open:openLevel};
