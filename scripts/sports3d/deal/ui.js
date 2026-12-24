/* Deal: the page. A felt card table seen from your seat: your eight cards stand in front of you, plays are laid in the middle and
   scored card by card, the deck sits top right and the discards top left. Tap cards to pick them, then Play or Discard. */
G={P0:'kdeal1-',TABLE:'deal_scores',practice:true,LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:DL.CFG[n].t,sub:DL.CFG[n].rounds+' rounds · last target '+DL.CFG[n].T[DL.CFG[n].rounds-1].toLocaleString('en-US')})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won · ':'Out in round '+(sv.cl+1)+' · ')+num(sv.total)+' pts':sv&&sv.st==='play'?'In progress · round '+((sv.g&&sv.g.round||0)+1):'',
  fmtScore:p=>{const cl=9-Math.floor(p/3000);return 'Cleared '+cl;},open:(lv,prac)=>{if(!prac&&window.KL&&KL.fresh(G.P0))lesson(lv);else openLevel(lv,prac);},again:()=>openLevel('medium',true),leave:()=>{ph='idle';tok++;SND.stopAll();lsnOff();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',busy=false,sel=[],tok=0,SORT=ls.get('kdeal1-sort','rank'),tw=[];
const CWd=1.4,CHt=1.98,HZ=3.0,PZ=-.55,TILT=.8,DECK=[3.0,-3.1],DISC=[-3.0,-3.1];
const num=n=>Math.round(n).toLocaleString('en-US'),sleep=ms=>new Promise(r=>setTimeout(r,ms));
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',g:S.g,t:Math.round(secs())});}
const secs=()=>S.t+(Date.now()-S.t0)/1000;
function openLevel(lv,prac){tok++;const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=DL.day(seed,lv);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:null,t:0,t0:Date.now(),sv};
  if(sv&&sv.st==='play'&&sv.g&&sv.g.hand){S.g=sv.g;S.t=sv.t||0;}else S.g=DL.start(D);
  ph=S.st==='done'?'over':'play';busy=false;sel=[];tw=[];$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();hud();chips();firstHow(G.P0);$('dlPick').hidden=true;
  if(S.st==='done'){setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}
  if(S.g.ph==='pick'){picker();return;}dealIn(true);intro();}
function intro(){const g=S.g,T=S.D.C.T[g.round];big('Round '+(g.round+1)+' · '+num(T),'blue',1300);preview();}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1100);}
function hud(score){const g=S.g,C=S.D.C,done=S.st==='done';$('gRound').textContent=Math.min(C.rounds,g.round+1)+'/'+C.rounds;$('gScore').textContent=num(score==null?g.rs:score);$('gNeed').textContent='of '+num(C.T[Math.min(g.round,C.rounds-1)]);$('gPlays').textContent=g.plays;$('gDisc').textContent=g.disc;$('bRes').hidden=!done;
  const can=!done&&!busy&&g.ph==='play';$('bPlay').disabled=!can||!sel.length;$('bDisc').disabled=!can||!sel.length||g.disc<=0;$('bSort').disabled=!can;$('bSort').textContent='Sort: '+(SORT==='rank'?'rank':'suit');}
function chips(flash){const box=$('dlCh'),g=S.g;box.innerHTML=g.charms.map(id=>{const c=DL.CH[id];return '<button type="button" data-id="'+id+'" class="'+(flash&&flash.indexOf(id)>=0?'hit':'')+'" title="'+esc(c.n+': '+c.d)+'">'+c.e+'</button>';}).join('');box.querySelectorAll('button').forEach(b=>{b.onclick=e=>{e.stopPropagation();const c=DL.CH[b.dataset.id];toast(c.e+' '+c.n+': '+c.d,2600);};b.addEventListener('pointerdown',e=>e.stopPropagation());});}
function preview(){if(!S||S.st!=='play')return;const g=S.g;if(g.ph!=='play')return;const s=DL.preview(S.D,g,sel),need=Math.max(0,S.D.C.T[g.round]-g.rs);
  if(s)say(s.name+': '+num(s.pts)+' × '+fm(s.mult)+(s.x!==1?' × '+fm(s.x):'')+' = '+num(s.total),s.total>=need?'good':'');else say('Need '+num(need)+' more in '+g.plays+' play'+(g.plays===1?'':'s')+'. Pick up to 5 cards.');}
const fm=x=>Number.isInteger(x)?String(x):x.toFixed(2).replace(/0$/,'');
/* ---------- drawing the cards ---------- */
function suitPath(x,s,cx,cy,r){x.beginPath();if(s===2){x.moveTo(cx,cy-r*1.2);x.lineTo(cx+r*.86,cy);x.lineTo(cx,cy+r*1.2);x.lineTo(cx-r*.86,cy);x.closePath();x.fill();return;}
  if(s===1){x.moveTo(cx,cy+r*1.05);x.bezierCurveTo(cx-r*1.6,cy-r*.1,cx-r*1.05,cy-r*1.35,cx,cy-r*.45);x.bezierCurveTo(cx+r*1.05,cy-r*1.35,cx+r*1.6,cy-r*.1,cx,cy+r*1.05);x.fill();return;}
  if(s===0){x.moveTo(cx,cy-r*1.15);x.bezierCurveTo(cx+r*1.6,cy,cx+r*1.05,cy+r*1.15,cx+r*.12,cy+r*.45);x.lineTo(cx+r*.42,cy+r*1.2);x.lineTo(cx-r*.42,cy+r*1.2);x.lineTo(cx-r*.12,cy+r*.45);x.bezierCurveTo(cx-r*1.05,cy+r*1.15,cx-r*1.6,cy,cx,cy-r*1.15);x.fill();return;}
  x.arc(cx,cy-r*.55,r*.52,0,7);x.fill();x.beginPath();x.arc(cx-r*.58,cy+r*.2,r*.52,0,7);x.fill();x.beginPath();x.arc(cx+r*.58,cy+r*.2,r*.52,0,7);x.fill();x.beginPath();x.moveTo(cx-r*.14,cy);x.lineTo(cx+r*.14,cy);x.lineTo(cx+r*.4,cy+r*1.2);x.lineTo(cx-r*.4,cy+r*1.2);x.closePath();x.fill();}
function faceTex(id){const r=DL.rank(id),s=DL.suit(id),red=s===1||s===2,col=red?'#c8102e':'#15161c',lab=DL.RK[r]==='T'?'10':DL.RK[r];return S3D.tex(256,360,(x,W,H)=>{const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#fffdf7');g.addColorStop(1,'#f1ece0');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.strokeStyle='rgba(0,0,0,.09)';x.lineWidth=3;x.strokeRect(9,9,W-18,H-18);x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';
    const idx=(fl)=>{x.save();if(fl){x.translate(W,H);x.rotate(Math.PI);}x.font='900 '+(lab==='10'?78:92)+'px "Libre Franklin",system-ui,Arial,sans-serif';x.fillText(lab,lab==='10'?58:52,66);suitPath(x,s,52,150,27);x.restore();};idx(false);idx(true);
    if(r>=9&&r<=11){/* court cards: a framed panel with a crown and the letter */x.save();x.globalAlpha=.1;x.fillRect(96,96,132,168);x.restore();x.strokeStyle=col;x.lineWidth=4;x.strokeRect(96,96,132,168);x.font='900 120px "Libre Franklin",system-ui,Arial,sans-serif';x.fillText(lab,162,198);x.beginPath();x.moveTo(130,134);x.lineTo(134,108);x.lineTo(148,124);x.lineTo(162,104);x.lineTo(176,124);x.lineTo(190,108);x.lineTo(194,134);x.closePath();x.fillStyle='#e0a81b';x.fill();x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=2;x.stroke();x.fillStyle=col;}
    else suitPath(x,s,r===12?146:158,r===12?190:204,r===12?74:56);});}
function backTex(){return S3D.tex(256,360,(x,W,H)=>{x.fillStyle='#fbf8ef';x.fillRect(0,0,W,H);x.fillStyle='#17306b';x.fillRect(14,14,W-28,H-28);x.save();x.beginPath();x.rect(14,14,W-28,H-28);x.clip();x.strokeStyle='rgba(240,200,90,.55)';x.lineWidth=2.5;for(let i=-H;i<W+H;i+=26){x.beginPath();x.moveTo(i,0);x.lineTo(i+H,H);x.stroke();x.beginPath();x.moveTo(i,H);x.lineTo(i+H,0);x.stroke();}x.restore();
    x.strokeStyle='#e9c45c';x.lineWidth=5;x.strokeRect(24,24,W-48,H-48);x.fillStyle='#17306b';x.beginPath();x.arc(W/2,H/2,50,0,7);x.fill();x.strokeStyle='#e9c45c';x.lineWidth=5;x.stroke();x.fillStyle='#e9c45c';suitPath(x,2,W/2,H/2,24);});}
function cardGeo(){const T=THREE,w=CWd,h=CHt,r=.1,sh=new T.Shape();sh.moveTo(-w/2+r,-h/2);sh.lineTo(w/2-r,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);sh.lineTo(w/2,h/2-r);sh.quadraticCurveTo(w/2,h/2,w/2-r,h/2);sh.lineTo(-w/2+r,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);sh.lineTo(-w/2,-h/2+r);sh.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
  const g=new T.ShapeGeometry(sh,6),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);g.rotateX(-Math.PI/2);return g;}
/* a card is a group lying face up on the table with its top edge away from you; rz = PI turns it face down */
function card(id){let o=X.cards[id];if(o)return o;const T=THREE,g=new T.Group(),f=new T.Mesh(X.cg,S3D.std(0xe4e4e4,{map:X.faces[id]||(X.faces[id]=faceTex(id)),roughness:.6,envMapIntensity:.12}));f.position.y=.006;f.castShadow=true;f.userData.id=id;g.add(f);
  const b=new T.Mesh(X.cg,X.backM);b.rotation.z=Math.PI;b.position.y=-.006;b.userData.id=id;g.add(b);X.grp.add(g);o=X.cards[id]={id,g,f,c:{x:DECK[0],y:.3,z:DECK[1],rx:0,rz:Math.PI},dim:false};put(o);return o;}
function put(o){const c=o.c;o.g.position.set(c.x,c.y,c.z);o.g.rotation.set(c.rx,0,c.rz);}
function go(o,to,d,delay,hop){tw=tw.filter(a=>a.o!==o);tw.push({o,from:Object.assign({},o.c),to:Object.assign({},o.c,to),t:-(delay||0),d:d||.3,hop:hop||0});X.st.dirty=true;}
function drop(id){const o=X.cards[id];if(!o)return;tw=tw.filter(a=>a.o!==o);X.grp.remove(o.g);delete X.cards[id];}
function order(){const h=S.g.hand.slice();return SORT==='rank'?h.sort((a,b)=>DL.rank(b)-DL.rank(a)||DL.suit(a)-DL.suit(b)):h.sort((a,b)=>DL.suit(a)-DL.suit(b)||DL.rank(b)-DL.rank(a));}
function slot(i,n,up){const sp=Math.min(.8,(6.7-CWd)/Math.max(1,n-1)),x=(i-(n-1)/2)*sp,k=i*.014,lift=up?.6:0;return {x,y:Math.sin(TILT)*CHt/2+.03+k*Math.cos(TILT)+lift*Math.sin(TILT),z:HZ+k*Math.sin(TILT)-lift*Math.cos(TILT),rx:TILT,rz:0};}
function layout(d){const h=order();h.forEach((id,i)=>{const o=card(id);go(o,slot(i,h.length,sel.indexOf(id)>=0),d||.18);o.g.renderOrder=i;});piles();}
function dealIn(all){const h=order();let k=0;h.forEach((id,i)=>{const fresh=!X.cards[id],o=card(id);if(fresh||all){if(all){o.c={x:DECK[0],y:.3,z:DECK[1],rx:0,rz:Math.PI};put(o);}go(o,slot(i,h.length,false),.34,.06*k,.9);setTimeout(()=>SND.noise({f:2600,f2:1200,q:.8,d:.06,g:.1}),60*k);k++;}else go(o,slot(i,h.length,sel.indexOf(id)>=0),.2);});piles();}
function piles(){const n=S.g.deck?S.g.deck.length:0;const dh=Math.max(.02,.0115*n);X.deck.visible=n>0;X.deck.scale.y=dh/.52;X.deck.position.y=dh/2;X.deckTop.position.y=dh+.008;X.deckTop.visible=n>0;X.dcount.textContent=n?String(n):'';X.st.dirty=true;}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(1.0,1.1),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.06,live:()=>!isHome()&&X&&(tw.length>0||X.sparks.busy||X.labels.length>0)}),cards:{},faces:{}};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);cam();}});
    const T=THREE,sc=new T.Scene();S3D.indoor(sc,X.st,{at:[0,0,0],pos:[-3,11,5],box:7.5,intensity:.4,key:1.05,amb:.2,hemi:.26,bg:0x120e0c,fogNear:40,fogFar:120});S3D.lens(cv.parentNode);
    /* the table: a felt bed with a darker betting line, a padded leather rail and a wooden edge */
    const felt=new T.Mesh(new T.PlaneGeometry(16,13),S3D.std(0xffffff,{map:S3D.tex(512,512,(x,W,H)=>{const g=x.createRadialGradient(W/2,H*.45,40,W/2,H/2,W*.7);g.addColorStop(0,'#1f7a4c');g.addColorStop(1,'#0f4a2c');x.fillStyle=g;x.fillRect(0,0,W,H);S3D.noise(x,W,H,16000,['rgba(255,255,255,.04)','rgba(0,0,0,.09)'],1,2,6);
        x.strokeStyle='rgba(240,220,150,.45)';x.lineWidth=3;x.beginPath();const bx=W*.5-W*.23,by=H*.375,bw=W*.46,bh=H*.13,br=22;x.moveTo(bx+br,by);x.arcTo(bx+bw,by,bx+bw,by+bh,br);x.arcTo(bx+bw,by+bh,bx,by+bh,br);x.arcTo(bx,by+bh,bx,by,br);x.arcTo(bx,by,bx+bw,by,br);x.stroke();}),roughness:1}));felt.rotation.x=-Math.PI/2;felt.receiveShadow=true;sc.add(felt);
    /* far side of the table: padded leather rail on a wooden edge, with a brass strip */
    const rail=new T.Mesh(new T.CylinderGeometry(.42,.42,15,24,1),S3D.std(0x3b2519,{roughness:.5,envMapIntensity:.5}));rail.rotation.z=Math.PI/2;rail.position.set(0,.12,-4.75);rail.castShadow=rail.receiveShadow=true;sc.add(rail);
    const edge=new T.Mesh(new T.BoxGeometry(15,.5,4),S3D.std(0xffffff,{map:S3D.wood([6,1],5,24),roughness:.35,envMapIntensity:.9}));edge.position.set(0,.05,-6.95);sc.add(edge);
    const strip=new T.Mesh(new T.CylinderGeometry(.045,.045,15,10,1),S3D.std(0xd8b25a,{metalness:1,roughness:.3}));strip.rotation.z=Math.PI/2;strip.position.set(0,.06,-4.3);sc.add(strip);
    X.cg=cardGeo();X.backM=S3D.std(0xd8d8d8,{map:backTex(),roughness:.55,envMapIntensity:.15});X.grp=new T.Group();sc.add(X.grp);
    /* deck: a block of cards with a card back on top */
    X.deck=new T.Mesh(new T.BoxGeometry(CWd,.52,CHt),S3D.std(0xf3efe2,{roughness:.7}));X.deck.position.set(DECK[0],.26,DECK[1]);X.deck.castShadow=true;sc.add(X.deck);X.deckTop=new T.Mesh(X.cg,X.backM);X.deckTop.position.set(DECK[0],.53,DECK[1]);sc.add(X.deckTop);
    X.sparks=S3D.spray(140,{size:.14,life:.7,gravity:5,color:0xffe28a,opacity:1});sc.add(X.sparks);X.labels=[];
    X.dcount=document.createElement('div');X.dcount.className='dlcount';cv.parentNode.appendChild(X.dcount);
    const cm=new T.PerspectiveCamera(38,w/h,.3,300);X.st.scene=sc;X.st.cam=cm;}
  Object.keys(X.cards).forEach(id=>drop(+id));X.labels.forEach(l=>X.st.scene.remove(l.s));X.labels=[];
  X.st.size(w,h);cam();piles();X.st.dirty=true;}
function cam(){const c=X.st.cam,el=.98,v=new THREE.Vector3(),pts=[[-3.5,1.45,HZ+.2],[3.5,1.45,HZ+.2],[-3.5,0,HZ+.75],[3.5,0,HZ+.75],[-3.75,0,-4.4],[3.75,0,-4.4]];let lo=4,hi=60;
  for(let i=0;i<22;i++){const d=(lo+hi)/2;c.position.set(0,Math.sin(el)*d,Math.cos(el)*d+.4);c.lookAt(0,0,.2);c.updateMatrixWorld();c.updateProjectionMatrix();let ok=true;for(const q of pts){v.set(q[0],q[1],q[2]).project(c);if(Math.abs(v.x)>.99||Math.abs(v.y)>.985)ok=false;}if(ok)hi=d;else lo=d;}
  c.position.set(0,Math.sin(el)*hi,Math.cos(el)*hi+.4);c.lookAt(0,0,.2);c.updateMatrixWorld();
  const b=v.set(0,0,HZ+.75).project(c).y,t=v.set(0,0,-4.4).project(c).y,off=(t+b)/2;if(c.setViewOffset){const H=X.st.h||1,W=X.st.w||1;c.setViewOffset(W,H,0,Math.round(-off*H/2),W,H);}
  const p=S3D.toScreen(new THREE.Vector3(DECK[0],.6,DECK[1]),c,$('cv'));if(X.dcount){X.dcount.style.left=p.x+'px';X.dcount.style.top=p.y+'px';}X.st.dirty=true;}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);if(S.lesson){/* the cards to tap glow */const w=busy?[]:LSN[lsnK()].want;S.g.hand.forEach(id=>{const o=X.cards[id];if(o&&o.f){const on=w.indexOf(id)>=0&&sel.indexOf(id)<0,p=.5+.5*Math.sin(now/170);if(on)o.f.material.color.setRGB(1,.78+.12*p,.2+.3*p);else o.f.material.color.setHex(0xe4e4e4);o.f.material.emissive.setHex(on?0xff8a00:0);o.f.material.emissiveIntensity=on?.25+.3*p:0;if(!tw.some(a=>a.o===o)){put(o);if(on)o.g.position.y+=.05+.07*p;}}});X.st.dirty=true;}X.sparks.busy=X.sparks.step(dt);if(X.sparks.busy)X.st.dirty=true;
  if(tw.length){X.st.dirty=true;tw=tw.filter(a=>{a.t+=dt;if(a.t<0)return true;const u=Math.min(1,a.t/a.d),e=1-Math.pow(1-u,3),f=a.from,t=a.to,c=a.o.c;c.x=f.x+(t.x-f.x)*e;c.z=f.z+(t.z-f.z)*e;c.y=f.y+(t.y-f.y)*e+Math.sin(Math.PI*u)*a.hop;c.rx=f.rx+(t.rx-f.rx)*e;c.rz=f.rz+(t.rz-f.rz)*e;put(a.o);return u<1;});}
  if(X.labels.length){X.st.dirty=true;X.labels=X.labels.filter(l=>{l.t+=dt;l.s.position.y+=dt*1.3;l.s.material.opacity=Math.max(0,1-l.t/.8);if(l.t>.8){X.st.scene.remove(l.s);return false;}return true;});}
}
function float(o,txt,color){const s=S3D.label(txt,{px:58,color:color||'#ffe28a',w:1.9});s.position.set(o.c.x,o.c.y+.8,o.c.z-.3);X.st.scene.add(s);X.labels.push({s,t:0});}
function pickCard(e){const cv=$('cv'),r=cv.getBoundingClientRect(),rc=X.rc||(X.rc=new THREE.Raycaster());rc.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),X.st.cam);const ms=[];S.g.hand.forEach(id=>{const o=X.cards[id];if(o)ms.push(o.f);});const h=rc.intersectObjects(ms,false);if(!h.length)return -1;
  /* overlapping cards: the one drawn on top (furthest right in the row) wins when the ray passes through more than one */
  const ord=order();let bestId=-1,bi=-1;h.forEach(x=>{const i=ord.indexOf(x.object.userData.id);if(i>bi&&Math.abs(x.distance-h[0].distance)<.6){bi=i;bestId=x.object.userData.id;}});return bestId;}
function tapCard(id){if(!S||S.st!=='play'||busy||S.g.ph!=='play'||id<0)return;if(S.lesson&&LSN[lsnK()].want.indexOf(id)<0){KL.nudge();return;}const i=sel.indexOf(id);if(i>=0)sel.splice(i,1);else{if(sel.length>=5){say('Five cards at most. Tap one to put it back.','warn');SND.tone({f:180,d:.08,g:.1,type:'square'});return;}sel.push(id);}
  SND.noise({f:i>=0?1500:2400,q:1,d:.04,g:.09});layout(.14);hud();preview();}
async function doPlay(){if(!S||busy||!sel.length||S.g.ph!=='play')return;if(S.lesson&&!(LSN[lsnK()].act==='play'&&lsnReady())){KL.nudge();return;}const my=++tok,g=S.g,D=S.D,ord=order().filter(id=>sel.indexOf(id)>=0),rs0=g.rs,r=DL.play(D,g,ord);if(!r)return;busy=true;sel=[];save();hud(rs0);const s=r.s,alive=()=>tok===my&&S&&S.g===g&&!isHome();
  /* lay the cards out in the middle */
  ord.forEach((id,i)=>{const o=X.cards[id];go(o,{x:(i-(ord.length-1)/2)*1.36,y:.03+i*.004,z:PZ,rx:0,rz:0},.3,i*.05,.7);});layout(.2);SND.noise({f:2200,f2:900,q:.7,d:.12,g:.14});await sleep(520);if(!alive())return;
  let pts=s.base[0],mult=s.base[1];big(s.name,'blue',900);say(s.name+': '+num(pts)+' × '+fm(mult));await sleep(380);if(!alive())return;
  for(let i=0;i<s.steps.length;i++){const q=s.steps[i],o=X.cards[q.c];pts+=q.p;mult+=q.m;if(o){go(o,{},.22,0,.42);float(o,'+'+q.p+(q.m?'  +'+q.m+'×':'')+(q.x!==1?'  ×1.5':''));X.sparks.emit(new THREE.Vector3(o.c.x,.3,o.c.z),new THREE.Vector3(0,2,0),1.6,6);}SND.tone({f:620+i*90,d:.09,g:.13,type:'triangle'});say(s.name+': '+num(pts)+' × '+fm(mult));await sleep(250);if(!alive())return;}
  if(s.notes.length){chips(s.notes.map(n=>n.id));for(const n of s.notes){SND.tone({f:1040,d:.1,g:.12});await sleep(170);if(!alive())return;}}
  say(s.name+': '+num(s.pts)+' × '+fm(s.mult)+(s.x!==1?' × '+fm(s.x):'')+' = '+num(s.total),'good');big('+'+num(s.total),s.total>=200?'':'blue',1000);SND.tone({f:880,d:.16,g:.16});SND.tone({f:1320,d:.22,g:.14,at:.1});
  for(let k=1;k<=8;k++){hud(rs0+Math.round(s.total*k/8));await sleep(45);if(!alive())return;}hud();await sleep(450);if(!alive())return;chips();
  /* clear the play away */
  ord.forEach((id,i)=>{const o=X.cards[id];if(o)go(o,{x:DISC[0]+(i-2)*.05,y:.05+i*.01,z:DISC[1],rz:Math.PI,rx:0},.3,i*.03,.5);});await sleep(430);if(!alive())return;ord.forEach(id=>drop(id));
  if(r.next==='play'){busy=false;dealIn(false);hud();preview();save();return;}
  if(r.next==='pick'){SND.chime();if(!calm())confetti(30);big('Round '+(g.round+1)+' cleared!','',1300);S.g.hand.forEach(id=>{const o=X.cards[id];if(o)go(o,{x:DISC[0],y:.1,z:DISC[1],rz:Math.PI,rx:0},.3,0,.5);});await sleep(1100);if(!alive())return;S.g.hand.forEach(id=>drop(id));busy=false;picker();return;}
  busy=false;end(r.next==='won');}
function doDiscard(){if(!S||busy||!sel.length||S.g.ph!=='play'||S.g.disc<=0)return;if(S.lesson&&!(LSN[lsnK()].act==='disc'&&lsnReady())){KL.nudge();return;}const g=S.g,cs=sel.slice();if(!DL.discard(S.D,g,cs))return;sel=[];cs.forEach((id,i)=>{const o=X.cards[id];if(o){go(o,{x:DISC[0]+(i-2)*.05,y:.05+i*.01,z:DISC[1],rz:Math.PI,rx:0},.3,i*.03,.6);setTimeout(()=>drop(id),480);}});SND.noise({f:1800,f2:700,q:.7,d:.14,g:.14});setTimeout(()=>{if(S&&S.g===g&&!isHome()){dealIn(false);}},260);hud();preview();save();}
function picker(){const g=S.g,box=$('dlOpts');$('dlPickT').textContent='Round '+(g.round+1)+' cleared! Pick a charm';box.innerHTML=g.offer.map(id=>{const c=DL.CH[id];return '<button type="button" data-id="'+id+'"><i>'+c.e+'</i><span><b>'+esc(c.n)+'</b><small>'+esc(c.d)+'</small></span></button>';}).join('');$('dlPick').hidden=false;say('Charms last for the rest of the run.');hud();
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(!S||S.g!==g||g.ph!=='pick')return;DL.pick(S.D,g,b.dataset.id);$('dlPick').hidden=true;SND.chime();track('deal_charm',{id:b.dataset.id,round:g.round});chips([b.dataset.id]);setTimeout(()=>{if(S&&S.g===g)chips();},900);hud();save();dealIn(true);intro();});}
function end(won){if(S.lesson){lsnEnd();return;}const g=S.g,D=S.D,cl=DL.cleared(g);S.st='done';S.sv={st:'done',res:won?'w':'l',cl,rounds:D.C.rounds,total:g.total,best:g.best,ch:g.charms.slice(),p:(9-cl)*3000+(2999-Math.min(2999,Math.round(g.total/8))),secs:Math.round(secs())};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';hud();
  if(won){SND.chime();SND.crowd(.2,2);if(!calm())confetti(80);say('Table cleared!','good');}else{SND.thud(.4);say('Short by '+num(D.C.T[g.round]-g.rs)+'. The run ends here.','warn');}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},1500);}
function finish(quiet){const sv=S.sv,D=S.D;$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,cleared:sv.cl,total:sv.total});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?'You cleared the table!':'Out in round '+(sv.cl+1),big:num(sv.total),badge:'Cleared '+sv.cl+' of '+sv.rounds,stats:[[sv.best?num(sv.best.total):'0','Best hand'],[sv.best?sv.best.name:'–','Made with'],[String((sv.ch||[]).length),'Charms']],
    note:(sv.ch||[]).length?'Charms: '+sv.ch.map(id=>DL.CH[id]?DL.CH[id].e:'').join(' '):'',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice run'});}
function shareTxt(){const sv=S.sv;return `Deal 🃏 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${'🟩'.repeat(sv.cl)}${'⬜'.repeat(Math.max(0,sv.rounds-sv.cl))} ${num(sv.total)} pts${sv.best?' · best '+sv.best.name+' '+num(sv.best.total):''}\n${(sv.ch||[]).map(id=>DL.CH[id]?DL.CH[id].e:'').join('')}\nPoker hands, rising targets. https://kiwisart.com/deal/`;}
function bind(cv){let d0=null;
  cv.addEventListener('pointerdown',e=>{if(!S)return;e.preventDefault();d0={x:e.clientX,y:e.clientY};});
  cv.addEventListener('pointerup',e=>{if(d0&&Math.hypot(e.clientX-d0.x,e.clientY-d0.y)<14)tapCard(pickCard(e));d0=null;});cv.addEventListener('pointercancel',()=>{d0=null;});
  $('bPlay').addEventListener('click',doPlay);$('bDisc').addEventListener('click',doDiscard);
  $('bSort').addEventListener('click',()=>{if(!S||busy)return;SORT=SORT==='rank'?'suit':'rank';ls.set('kdeal1-sort',SORT);layout(.22);hud();});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(k==='enter'||k==='p')$('bPlay').click();else if(k==='d')$('bDisc').click();else if(k==='s')$('bSort').click();else if(k>='1'&&k<='8'){const id=order()[+k-1];if(id!=null)tapCard(id);}});}
/* ---------- first-run lesson: one fixed round. Play a pair, discard two cards to complete a flush, play the flush. ---------- */
const LSN=[{act:'play',want:[11,50]},{act:'disc',want:[27,41]},{act:'play',want:[25,20,18,16,13]}];
const lsnK=()=>{const g=S.g;return g.plays>=S.lp?0:g.disc>=S.ld?1:2;},lsnReady=()=>{const w=LSN[lsnK()].want;return sel.length===w.length&&w.every(id=>sel.indexOf(id)>=0);};
function lesson(back){ls.set(G.P0+'seenhow',true);openLevel('easy',true);const D=S.D;D.C=Object.assign({},D.C,{T:[250],rounds:1,t:'Lesson'});const g=S.g=DL.start(D);Object.keys(X.cards).forEach(id=>drop(+id));g.hand=[11,50,25,20,18,16,27,41];g.deck=[6,30,13,35,3,44,8,31,45,22];g.rs=0;g.total=0;
  S.lesson=1;S.back=back||'easy';S.lp=g.plays;S.ld=g.disc;sel=[];$('dayChip').textContent='Lesson · 3 moves';hud();chips();dealIn(true);KL.begin(G.P0);clearInterval(lesson.t);lesson.t=setInterval(lsnTick,200);lsnTick();}
function lsnTick(){if(!S||!S.lesson){clearInterval(lesson.t);return;}if(isHome()){lsnOff();return;}if(busy||ph==='over')return;const k=lsnK(),t=KL.tap(),rdy=lsnReady(),skip=()=>lsnQuit('lesson_skip');KL.glow(rdy?$(LSN[k].act==='play'?'bPlay':'bDisc'):null);
  KL.bar($('msg'),k+1,3,k===0?(rdy?'A Pair: 10 for the hand + 20 for the cards, × 2. <b>Press Play hand.</b>':'<b>'+t+' the two Kings.</b> Matching cards make a hand.')
    :k===1?(rdy?'<b>Press Discard</b> to swap them for new cards.':'Four hearts: one more makes a Flush. <b>'+t+' the 3♦ and 4♣</b> to throw them away.')
    :(rdy?'A Flush multiplies by 4. <b>Press Play hand.</b>':'A fifth heart! <b>'+t+' all five hearts.</b>'),skip);}
function lsnOff(){clearInterval(lesson.t);if(S&&S.lesson){S.lesson=0;if(X&&X.cards)Object.keys(X.cards).forEach(id=>{const o=X.cards[id];if(o&&o.f){o.f.material.emissive.setHex(0);o.f.material.emissiveIntensity=0;o.f.material.color.setHex(0xe4e4e4);put(o);}});}if(window.KL)KL.off();}
function lsnQuit(how,prac){const back=(S&&S.back)||'easy';lsnOff();KL.done(G.P0,how);if(prac)openLevel('easy',true);else openLevel(back);}
function lsnEnd(){const sc=S.g.total;ph='over';KL.glow(null);SND.chime();if(!calm())confetti(50);setTimeout(()=>{if(!S||!S.lesson||isHome())return;KL.end({title:'That’s Deal',big:num(sc),badge:'Round cleared',text:'Every hand scores (hand + cards) × its multiplier, so bigger hands are worth far more. Beat each round’s target, then pick a charm that bends the rules for the rest of the run.',buttons:[['Play today’s run',()=>lsnQuit('lesson_done'),1],['Practice first',()=>lsnQuit('lesson_done',1)]]});},1200);}
bindShell();homeTiles();if(window.KL)KL.howButton('Play the 3-move lesson',()=>lesson(S&&!S.prac?S.lv:'easy'));
window.__g={get S(){return S;},get X(){return X;},get X3(){return X;},get ph(){return ph;},get busy(){return busy||tw.length>0;},get sel(){return sel;},DL,tapCard,doPlay,doDiscard,order,open:openLevel};
