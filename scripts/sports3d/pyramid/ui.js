/* Pyramid: the page. A felt table seen from above: the pyramid of 28 cards, the stock and waste below it, and a spare slot on the first level.
   Tap two free cards that add to 13 and they go. Tap the stock to turn a card. */
G={P0:'kpyr1-',TABLE:'pyramid_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:PY.CFG[n].t,sub:['3 passes · a spare slot','3 passes through the stock','2 passes','1 pass · every card counts'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Cleared · '+sv.draws+' turned':sv.left+' left'):sv&&sv.st==='play'?'In progress · '+(sv.left==null?28:sv.left)+' left':'',
  fmtScore:p=>p>=100?Math.floor(p/100)+' left':'Cleared · '+p+' turned',open:openLevel,again:()=>openLevel(S?S.lv:'medium',true),leave:()=>{ph='idle';SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',sel=null,tw=[],armed=0,hintT=0,hintP=null;
const CWd=1.0,CHt=1.4,DX=1.08,DZ=.72,Z0=-3.6,STK=[-2.75,3.0],WST=[-1.5,3.0],SPR=[2.75,3.0],DSC=[2.95,-3.2];
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1200);}
const secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000),vname=v=>v===1?'an Ace':v===11?'a Jack':v===12?'a Queen':v===8?'an 8':'a '+v;
function save(){if(S.prac||S.st!=='play')return;const g=S.g;ls.set(keyOf(S.lv),{st:'play',g:{a:g.a,gone:g.gone,k:g.k,pass:g.pass,spare:g.spare,moves:g.moves,draws:g.draws,hints:g.hints},left:PY.left(g),t:secs()});}
function openLevel(lv,prac){const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=PY.day(seed,lv);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:PY.start(D),t:0,t0:Date.now(),sv};
  if(sv&&sv.g){Object.assign(S.g,sv.g,{hist:[]});S.t=sv.t||0;}ph=S.st==='done'?'over':'play';sel=null;armed=0;hintP=null;tw=[];$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();layout(true);hud();firstHow(G.P0);
  if(S.st==='done')setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);else say(S.g.moves||S.g.draws?prompt():'Tap two free cards that add to 13. Kings go on their own. Clear the whole pyramid.');}
function prompt(){const D=S.D,g=S.g;if(sel){const v=PY.val(PY.cardOf(D,g,sel));return PY.lab(PY.cardOf(D,g,sel))+' picked. It needs '+vname(13-v)+'.';}
  if(PY.stuck(D,g))return 'No moves left. Undo to try another way, or give up.';if(!PY.pairs(D,g).length)return PY.stockLeft(g)?'No pair showing. Turn a card from the stock.':'No pair showing. Turn the waste over for pass '+(g.pass+1)+'.';return PY.left(g)+' cards left in the pyramid.';}
function hud(){const D=S.D,g=S.g,done=S.st==='done',n=PY.stockLeft(g);$('gLeft').textContent=PY.left(g);$('gStock').textContent=n;$('gPass').textContent=g.pass+'/'+D.C.pass;$('bRes').hidden=!done;
  $('bUndo').disabled=done||!g.hist.length;$('bHint').disabled=done;$('bDraw').disabled=done||!PY.canDraw(D,g);$('bDraw').textContent=n?'Turn a card':g.pass<D.C.pass?'Turn waste over':'Stock is out';$('bQuit').disabled=done;$('bQuit').textContent=armed?'Sure?':'Give up';
  if(X&&X.dcount){X.dcount.textContent=n?n:PY.canDraw(D,g)?'↻':'';X.dcount.style.display=n||PY.canDraw(D,g)?'':'none';}if(X&&X.slot)X.slot.visible=!!D.C.spare;}
/* ---------- drawing the cards: the rank is big and sits in the top half, which is the part that shows in the pyramid ---------- */
function suitPath(x,s,cx,cy,r){x.beginPath();if(s===2){x.moveTo(cx,cy-r*1.2);x.lineTo(cx+r*.86,cy);x.lineTo(cx,cy+r*1.2);x.lineTo(cx-r*.86,cy);x.closePath();x.fill();return;}
  if(s===1){x.moveTo(cx,cy+r*1.05);x.bezierCurveTo(cx-r*1.6,cy-r*.1,cx-r*1.05,cy-r*1.35,cx,cy-r*.45);x.bezierCurveTo(cx+r*1.05,cy-r*1.35,cx+r*1.6,cy-r*.1,cx,cy+r*1.05);x.fill();return;}
  if(s===0){x.moveTo(cx,cy-r*1.15);x.bezierCurveTo(cx+r*1.6,cy,cx+r*1.05,cy+r*1.15,cx+r*.12,cy+r*.45);x.lineTo(cx+r*.42,cy+r*1.2);x.lineTo(cx-r*.42,cy+r*1.2);x.lineTo(cx-r*.12,cy+r*.45);x.bezierCurveTo(cx-r*1.05,cy+r*1.15,cx-r*1.6,cy,cx,cy-r*1.15);x.fill();return;}
  x.arc(cx,cy-r*.55,r*.52,0,7);x.fill();x.beginPath();x.arc(cx-r*.58,cy+r*.2,r*.52,0,7);x.fill();x.beginPath();x.arc(cx+r*.58,cy+r*.2,r*.52,0,7);x.fill();x.beginPath();x.moveTo(cx-r*.14,cy);x.lineTo(cx+r*.14,cy);x.lineTo(cx+r*.4,cy+r*1.2);x.lineTo(cx-r*.4,cy+r*1.2);x.closePath();x.fill();}
function faceTex(id){const v=PY.val(id),s=PY.suit(id),red=s===1||s===2,col=red?'#c8102e':'#15161c',lab=PY.lab(id);return S3D.tex(256,360,(x,W,H)=>{const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#fffdf7');g.addColorStop(1,'#f1ece0');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=4;x.strokeRect(8,8,W-16,H-16);x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.font='900 '+(lab==='10'?118:136)+'px "Libre Franklin",system-ui,Arial,sans-serif';x.fillText(lab,lab==='10'?84:78,86);suitPath(x,s,190,80,40);
    /* picture cards and the Ace say what they count for */
    if(v>10||v===1){x.font='800 40px "Libre Franklin",system-ui,Arial,sans-serif';x.fillStyle='rgba(20,20,20,.55)';x.fillText('counts '+v,W/2,170);x.fillStyle=col;}
    x.save();x.globalAlpha=.16;suitPath(x,s,W/2,262,62);x.restore();if(v===13){x.fillStyle='#e0a81b';x.beginPath();x.moveTo(88,292);x.lineTo(94,244);x.lineTo(112,270);x.lineTo(128,238);x.lineTo(144,270);x.lineTo(162,244);x.lineTo(168,292);x.closePath();x.fill();x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=3;x.stroke();}});}
function backTex(){return S3D.tex(256,360,(x,W,H)=>{x.fillStyle='#fbf8ef';x.fillRect(0,0,W,H);x.fillStyle='#7a1f2b';x.fillRect(14,14,W-28,H-28);x.save();x.beginPath();x.rect(14,14,W-28,H-28);x.clip();x.strokeStyle='rgba(240,200,90,.5)';x.lineWidth=2.5;for(let i=-H;i<W+H;i+=26){x.beginPath();x.moveTo(i,0);x.lineTo(i+H,H);x.stroke();x.beginPath();x.moveTo(i,H);x.lineTo(i+H,0);x.stroke();}x.restore();
    x.strokeStyle='#e9c45c';x.lineWidth=5;x.strokeRect(24,24,W-48,H-48);x.fillStyle='#7a1f2b';x.beginPath();x.moveTo(W/2,H/2-62);x.lineTo(W/2+58,H/2+44);x.lineTo(W/2-58,H/2+44);x.closePath();x.fill();x.stroke();});}
function cardGeo(){const T=THREE,w=CWd,h=CHt,r=.08,sh=new T.Shape();sh.moveTo(-w/2+r,-h/2);sh.lineTo(w/2-r,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);sh.lineTo(w/2,h/2-r);sh.quadraticCurveTo(w/2,h/2,w/2-r,h/2);sh.lineTo(-w/2+r,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);sh.lineTo(-w/2,-h/2+r);sh.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
  const g=new T.ShapeGeometry(sh,6),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);g.rotateX(-Math.PI/2);return g;}
/* a card lies face up with its top edge away from you; rz = PI turns it face down */
function card(id){let o=X.cards[id];if(o)return o;const T=THREE,g=new T.Group(),f=new T.Mesh(X.cg,S3D.std(0xffffff,{map:faceTex(id),roughness:.6,envMapIntensity:.12}));f.position.y=.005;f.castShadow=true;f.userData.id=id;g.add(f);
  const b=new T.Mesh(X.cg,X.backM);b.rotation.z=Math.PI;b.position.y=-.005;b.userData.id=id;g.add(b);X.grp.add(g);o=X.cards[id]={id,g,f,b,c:{x:STK[0],y:.2,z:STK[1],rz:Math.PI}};put(o);return o;}
function put(o){const c=o.c;o.g.position.set(c.x,c.y,c.z);o.g.rotation.set(0,0,c.rz);}
function go(o,to,d,delay,hop){const cur=tw.find(a=>a.o===o);if(cur){Object.assign(o.c,cur.now||o.c);tw=tw.filter(a=>a.o!==o);}if(Math.abs(o.c.x-to.x)<.001&&Math.abs(o.c.y-to.y)<.001&&Math.abs(o.c.z-to.z)<.001&&Math.abs(o.c.rz-to.rz)<.001)return;tw.push({o,from:Object.assign({},o.c),to,t:-(delay||0),d:d||.28,hop:hop||0});X.st.dirty=true;}
const pyrPos=i=>{const r=PY.ROW[i],c=PY.COL[i];return {x:(c-r/2)*DX,y:.012+r*.014,z:Z0+r*DZ,rz:0};};
/* put every card where the state says it belongs; used after every move and for undo */
function layout(snap){const D=S.D,g=S.g,dur=snap?0:.3;let dn=0,delay=0;const place=(id,to,dl,hop)=>{const o=card(id);if(snap){tw=tw.filter(a=>a.o!==o);o.c=to;put(o);}else go(o,to,dur,dl||0,hop||0);return o;},gone=id=>{dn++;return {x:DSC[0]+((dn*37)%7-3)*.012,y:.012+dn*.0035,z:DSC[1]+((dn*53)%7-3)*.012,rz:Math.PI};};
  D.pyr.forEach((id,i)=>{const o=g.a[i]?place(id,pyrPos(i)):g.spare===id?null:place(id,gone(id),0,.5);if(o){const fr=PY.free(g,i);o.f.material.color.setHex(!g.a[i]||fr||S.st==='done'?0xffffff:0x9c9a94);}});
  let wn=0,sn=0;for(let j=23;j>=0;j--)if(!g.gone[j]&&j>=g.k)sn++;let si=0;
  D.stock.forEach((id,j)=>{let o;if(g.gone[j]){if(g.spare===id)return;o=place(id,gone(id),0,.5);}else if(j<g.k){o=place(id,{x:WST[0]+Math.min(wn,3)*.05,y:.012+wn*.006,z:WST[1],rz:0},0,.45);wn++;}else{o=place(id,{x:STK[0],y:.012+(sn-1-si)*.006,z:STK[1],rz:Math.PI});si++;}o.f.material.color.setHex(0xffffff);});
  if(g.spare>=0)place(g.spare,{x:SPR[0],y:.02,z:SPR[1],rz:0},0,.4).f.material.color.setHex(0xffffff);
  glow();X.st.dirty=true;}
function tokCard(t){const c=PY.cardOf(S.D,S.g,t);return c<0?null:X.cards[c];}
function glow(){Object.keys(X.cards).forEach(id=>{const o=X.cards[id];o.f.material.emissive.setHex(0);o.lift=0;});if(S.st!=='play')return;const mark=(t,hex,k)=>{const o=tokCard(t);if(o){o.f.material.emissive.setHex(hex);o.f.material.emissiveIntensity=k;o.lift=1;}};if(hintP&&hintT>0){mark(hintP[0],0x2fbf5a,.45);mark(hintP[1],0x2fbf5a,.45);}if(sel)mark(sel,0xffc21a,.5);X.st.dirty=true;}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(.98,1.22),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.06,live:()=>!isHome()&&X&&(tw.length>0||X.sparks.busy||hintT>0||X.settle>0)}),cards:{}};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);cam();}});
    const T=THREE,sc=new T.Scene();S3D.indoor(sc,X.st,{at:[0,0,0],pos:[-3,11,4],box:7,intensity:.42,key:1.1,amb:.24,hemi:.28,bg:0x120e0c,fogNear:40,fogFar:120});S3D.lens(cv.parentNode);
    /* the table: green felt with a faint pyramid outline, inside a wooden frame */
    const felt=new T.Mesh(new T.PlaneGeometry(14,14),S3D.std(0xffffff,{map:S3D.tex(1024,1024,(x,W,H)=>{const g=x.createRadialGradient(W/2,H*.45,60,W/2,H/2,W*.72);g.addColorStop(0,'#1f7a4c');g.addColorStop(1,'#0e4529');x.fillStyle=g;x.fillRect(0,0,W,H);S3D.noise(x,W,H,30000,['rgba(255,255,255,.04)','rgba(0,0,0,.09)'],1,2,6);
        const px=v=>W/2+v*W/14,pz=v=>H/2+v*H/14;x.strokeStyle='rgba(240,220,150,.3)';x.lineWidth=4;x.lineJoin='round';x.beginPath();x.moveTo(px(0),pz(Z0-.95));x.lineTo(px(4.25),pz(Z0+6*DZ+.95));x.lineTo(px(-4.25),pz(Z0+6*DZ+.95));x.closePath();x.stroke();
        const slot=(cx,cz,t)=>{x.strokeStyle='rgba(240,220,150,.38)';x.lineWidth=4;x.setLineDash([12,9]);x.strokeRect(px(cx-.56),pz(cz-.76),1.12*W/14,1.52*H/14);x.setLineDash([]);x.fillStyle='rgba(240,220,150,.42)';x.font='800 19px Arial,sans-serif';x.textAlign='center';x.fillText(t,px(cx),pz(cz+1.0));};slot(STK[0],STK[1],'STOCK');slot(WST[0],WST[1],'WASTE');slot(DSC[0],DSC[1],'DONE');}),roughness:1}));felt.rotation.x=-Math.PI/2;felt.receiveShadow=true;sc.add(felt);
    const wood=S3D.std(0xffffff,{map:S3D.wood([4,1],5,24),roughness:.35,envMapIntensity:.9});[[0,-5.1,9.9,.7],[0,4.75,9.9,.7]].forEach(q=>{const b=new T.Mesh(new T.BoxGeometry(q[2],.3,q[3]),wood);b.position.set(q[0],.1,q[1]);b.castShadow=b.receiveShadow=true;sc.add(b);});[[-4.6,-.18,.7,10.5],[4.6,-.18,.7,10.5]].forEach(q=>{const b=new T.Mesh(new T.BoxGeometry(q[2],.3,q[3]),wood);b.position.set(q[0],.1,q[1]);b.castShadow=b.receiveShadow=true;sc.add(b);});
    /* the spare slot: a brass tray, only on the first level */
    X.slot=new T.Group();{const tray=new T.Mesh(new T.BoxGeometry(1.2,.03,1.6),S3D.std(0xd8b25a,{metalness:1,roughness:.35}));tray.position.y=.015;tray.receiveShadow=true;X.slot.add(tray);const lab=new T.Mesh(new T.PlaneGeometry(1.1,.3),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:S3D.tex(256,70,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle='rgba(240,220,150,.8)';x.font='800 46px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('SPARE',W/2,H/2);})}));lab.rotation.x=-Math.PI/2;lab.position.set(0,.01,.98);X.slot.add(lab);}X.slot.position.set(SPR[0],0,SPR[1]);sc.add(X.slot);
    X.cg=cardGeo();X.backM=S3D.std(0xe2e2e2,{map:backTex(),roughness:.55,envMapIntensity:.15});X.grp=new T.Group();sc.add(X.grp);
    X.sparks=S3D.spray(160,{size:.13,life:.7,gravity:5,color:0xffe28a,opacity:1});sc.add(X.sparks);
    X.dcount=document.createElement('div');X.dcount.className='dlcount';cv.parentNode.appendChild(X.dcount);
    const cm=new T.PerspectiveCamera(34,w/h,.3,300);X.st.scene=sc;X.st.cam=cm;}
  X.st.size(w,h);cam();X.st.dirty=true;}
function cam(){const c=X.st.cam,el=1.22,v=new THREE.Vector3(),pts=[[-4.05,0,Z0-.85],[4.05,0,Z0-.85],[-4.05,0,4.2],[4.05,0,4.2]];let lo=4,hi=70;
  for(let i=0;i<22;i++){const d=(lo+hi)/2;c.position.set(0,Math.sin(el)*d,Math.cos(el)*d);c.lookAt(0,0,0);c.updateMatrixWorld();c.updateProjectionMatrix();let ok=true;for(const q of pts){v.set(q[0],q[1],q[2]).project(c);if(Math.abs(v.x)>.99||Math.abs(v.y)>.985)ok=false;}if(ok)hi=d;else lo=d;}
  c.position.set(0,Math.sin(el)*hi,Math.cos(el)*hi);c.lookAt(0,0,0);c.updateMatrixWorld();const b=v.set(0,0,4.2).project(c).y,t=v.set(0,0,Z0-.85).project(c).y,off=(t+b)/2;if(c.setViewOffset){const H=X.st.h||1,W=X.st.w||1;c.setViewOffset(W,H,0,Math.round(-off*H/2),W,H);}
  c.updateMatrixWorld();const p=S3D.toScreen(new THREE.Vector3(STK[0],.3,STK[1]),c,$('cv'));if(X.dcount){X.dcount.style.left=p.x+'px';X.dcount.style.top=p.y+'px';}X.st.dirty=true;}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);X.sparks.step(dt);if(X.settle>0)X.settle-=dt;if(hintT>0){hintT-=dt;if(hintT<=0){hintP=null;glow();}}
  for(const a of tw){a.t+=dt;if(a.t<0)continue;const k=Math.min(1,a.t/Math.max(.001,a.d)),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,f=a.from,t=a.to,c=a.o.c;c.x=f.x+(t.x-f.x)*e;c.z=f.z+(t.z-f.z)*e;c.y=f.y+(t.y-f.y)*e+a.hop*Math.sin(Math.PI*k);c.rz=f.rz+(t.rz-f.rz)*e;put(a.o);if(k>=1){a.done=1;a.o.c=Object.assign({},t);put(a.o);}}
  if(tw.length){tw=tw.filter(a=>!a.done);X.settle=.3;}
  /* picked and hinted cards sit a little proud of the table */
  Object.keys(X.cards).forEach(id=>{const o=X.cards[id];if(o.lift&&!tw.find(a=>a.o===o))o.g.position.y=o.c.y+.1+.03*Math.sin(now/180);});X.st.dirty=true;}
/* which thing is under the finger: a pyramid card, the waste, the stock, the spare slot */
function pick(e){const cv=$('cv'),r=cv.getBoundingClientRect(),rc=X.rc||(X.rc=new THREE.Raycaster());rc.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),X.st.cam);const D=S.D,g=S.g,ms=[];Object.keys(X.cards).forEach(id=>{ms.push(X.cards[id].f,X.cards[id].b);});
  const h=rc.intersectObjects(ms,false);for(const x of h){const id=x.object.userData.id,pi=D.pyr.indexOf(id);if(pi>=0){if(g.a[pi])return ['p',pi];continue;}if(g.spare===id)return ['x'];const sj=D.stock.indexOf(id);if(sj>=0&&!g.gone[sj])return sj<g.k?['w']:['s'];}
  const p=S3D.pick(e,cv,X.st.cam,new THREE.Vector3(0,0,0),new THREE.Vector3(0,1,0));if(!p)return null;const near=(q,rx,rz)=>Math.abs(p.x-q[0])<rx&&Math.abs(p.z-q[1])<rz;if(near(STK,.72,.95))return ['s'];if(near(WST,.6,.95))return ['w'];if(D.C.spare&&near(SPR,.75,.95))return ['x'];return null;}
function burst(o){if(o)X.sparks.emit(new THREE.Vector3(o.c.x,.2,o.c.z),new THREE.Vector3(0,2.4,0),2.2,9);}
function after(r,msg){sel=null;hintP=null;armed=0;layout();hud();save();if(r&&r.won){win();return;}say(msg||prompt(),PY.stuck(S.D,S.g)?'warn':'');}
function tap(t){if(!S||S.st!=='play'||!t)return;const D=S.D,g=S.g;armed=0;
  if(t[0]==='s'){doDraw();return;}
  if(t[0]==='x'&&g.spare<0){if(!sel){say('The spare slot holds one card. Pick a free card first, then tap the slot.');return;}const o=tokCard(sel),r=PY.stash(D,g,sel);if(r.ok){SND.tone({f:420,d:.08,g:.1,type:'triangle'});after(r,'Set aside. You can pair it at any time.');}return;}
  const c=PY.cardOf(D,g,t);if(c<0){if(t[0]==='p'){SND.tone({f:170,d:.06,g:.08,type:'square'});say('That card is covered. Clear the two cards resting on it first.','warn');}return;}
  if(PY.val(c)===13){const o=X.cards[c];burst(o);const r=PY.pair(D,g,t);SND.tone({f:660,d:.1,g:.12,type:'triangle'});SND.tone({f:990,at:.07,d:.12,g:.1,type:'triangle'});after(r,'A King goes on its own.');return;}
  if(!sel){sel=t;SND.tone({f:520,d:.05,g:.09,type:'triangle'});glow();say(prompt());hud();return;}
  if(PY.same(sel,t)){sel=null;glow();say(prompt());return;}
  const a=tokCard(sel),b=X.cards[c],va=PY.val(PY.cardOf(D,g,sel)),r=PY.pair(D,g,sel,t);
  if(r.ok){burst(a);burst(b);SND.tone({f:600,d:.09,g:.12,type:'triangle'});SND.tone({f:900,at:.06,d:.12,g:.11,type:'triangle'});SND.thud(.12);after(r);return;}
  SND.tone({f:200,d:.07,g:.08,type:'square'});sel=t;glow();say(va+' + '+PY.val(c)+' = '+(va+PY.val(c))+', not 13. '+PY.lab(c)+' is picked now.','warn');}
function doDraw(){if(!S||S.st!=='play')return;const D=S.D,g=S.g,r=PY.draw(D,g);armed=0;if(!r.ok){SND.tone({f:170,d:.06,g:.08,type:'square'});say(g.pass>=D.C.pass?'The stock is out and there are no passes left.':'Nothing to turn.','warn');return;}
  if(r.turned){SND.noise({f:1400,f2:500,q:.7,d:.22,g:.1});after(r,'Pass '+g.pass+' of '+D.C.pass+'. The waste is the stock again, in the same order.');}else{SND.noise({f:2200,f2:900,q:.8,d:.07,g:.1});after(r);}}
function doUndo(){if(!S||S.st!=='play'||!PY.undo(S.g))return;SND.noise({f:1200,f2:500,q:.7,d:.12,g:.09});after(null,'Taken back.');}
function doHint(){if(!S||S.st!=='play')return;if(S.g.hints>=3){say('No hints left: three per deal.','warn');return;}const D=S.D,g=S.g,ps=PY.pairs(D,g);armed=0;sel=null;g.hints++;if(!ps.length){say(PY.canDraw(D,g)?'No pair is showing. Turn a card.':'No moves left. Undo to try another way.','warn');glow();return;}
  /* prefer a pair that opens up the pyramid */
  ps.sort((p,q)=>(q[0][0]==='p')+(q[1][0]==='p')-(p[0][0]==='p')-(p[1][0]==='p'));hintP=ps[0];hintT=2.2;glow();SND.tone({f:740,d:.1,g:.1});say(PY.same(hintP[0],hintP[1])?'That King can go.':'Those two make 13.','good');save();}
function win(){const g=S.g;S.st='done';S.sv={st:'done',res:'w',left:0,draws:g.draws,moves:g.moves,hints:g.hints,pass:g.pass,p:Math.min(99,g.draws),secs:secs()};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';hud();say('Cleared with '+g.draws+' cards turned.','good');big('Pyramid cleared!','',1600);SND.chime();SND.crowd(.16,1.6);if(!calm())confetti(90);const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},1100);}
function quit(){const g=S.g,n=PY.left(g);S.st='done';S.sv={st:'done',res:'l',left:n,draws:g.draws,moves:g.moves,hints:g.hints,pass:g.pass,p:n*100+Math.min(99,g.draws),secs:secs()};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';sel=null;layout();hud();const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},500);}
function finish(quiet){const sv=S.sv,D=S.D;$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,left:sv.left});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?(sv.pass===1&&D.C.pass>1?'Cleared in a single pass!':'Pyramid cleared!'):sv.left<=5?'So close':'The pyramid stands',big:sv.res==='w'?'28/28':(28-sv.left)+'/28',badge:sv.res==='w'?sv.draws+' cards turned':sv.left+' left in the pyramid',
    stats:[[String(sv.draws),'Cards turned'],[sv.pass+'/'+D.C.pass,'Passes'],[String(sv.hints||0),'Hints']],note:sv.res==='w'?'':'Every deal can be cleared. Kings and the cards low in the pyramid are worth freeing first.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice deal'});}
function shareTxt(){const sv=S.sv,rows=[];let k=28-sv.left;for(let r=6;r>=0;r--){const n=r+1,c=Math.max(0,Math.min(n,k));k-=c;rows[r]='⬛'.repeat(0)+' '.repeat(6-r)+'🟩'.repeat(c)+'🟥'.repeat(n-c);}
  return `Pyramid 🔺 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${rows.join('\n')}\n${sv.res==='w'?'Cleared ✅ '+sv.draws+' turned, pass '+sv.pass+'/'+S.D.C.pass:(28-sv.left)+'/28 cleared'}\nPair cards to 13. https://kiwisart.com/pyramid/`;}
function bind(cv){let d0=null;cv.addEventListener('pointerdown',e=>{if(!S)return;e.preventDefault();d0={x:e.clientX,y:e.clientY};});cv.addEventListener('pointerup',e=>{if(d0&&Math.hypot(e.clientX-d0.x,e.clientY-d0.y)<16)tap(pick(e));d0=null;});cv.addEventListener('pointercancel',()=>{d0=null;});
  $('bUndo').addEventListener('click',doUndo);$('bHint').addEventListener('click',doHint);$('bDraw').addEventListener('click',doDraw);
  $('bQuit').addEventListener('click',()=>{if(!S||S.st!=='play')return;if(!armed){armed=1;hud();say('Give up with '+PY.left(S.g)+' cards left? Press again to finish.','warn');return;}quit();});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key.toLowerCase();if(k===' '||k==='d'||k==='enter'){e.preventDefault();doDraw();}else if(k==='u'||k==='z'||k==='backspace'){e.preventDefault();doUndo();}else if(k==='h')doHint();});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},get sel(){return sel;},PY,tap,doDraw,doUndo,doHint,open:openLevel,
  /* test aid: where a pick is on the screen */
  at:t=>{const D=S.D,g=S.g;let p;if(t[0]==='p'){const q=pyrPos(t[1]);p=new THREE.Vector3(q.x,q.y,q.z-CHt*.3);}else p=new THREE.Vector3((t[0]==='s'?STK:t[0]==='w'?WST:SPR)[0],.05,(t[0]==='s'?STK:t[0]==='w'?WST:SPR)[1]);const s=S3D.toScreen(p,X.st.cam,$('cv')),r=$('cv').getBoundingClientRect();return [r.left+s.x,r.top+s.y];}};
