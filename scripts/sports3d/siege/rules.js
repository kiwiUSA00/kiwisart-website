/* Siege: the rules. A trebuchet throws stone balls at a small castle; knock every gold crown off its perch in as few shots as you can.
   The castle is made of loose blocks and beams that are real rigid bodies (planck, a Box2D port) in the side-on plane,
   stepped at a fixed rate, so the same shots always bring the same collapse. */
const SG=(()=>{
  const pl=typeof planck!=='undefined'?planck:require('/tmp/pk/package/dist/planck.js');
  const rng=s=>{s=(s>>>0)||9;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const LV=['easy','medium','hard','insane'],HZ=60,G=10,R0=[-.3,4.2],BR=.3,FT=3.2808,
    MAT={stone:{d:2.3,f:.72,r:.04},wood:{d:.75,f:.58,r:.08},crown:{d:1.0,f:.65,r:.05},ball:{d:6,f:.55,r:.1}},
    CFG={easy:{t:'Easy',crowns:2,shots:6,walls:0,wind:0,guide:1,tall:0},medium:{t:'Medium',crowns:3,shots:6,walls:1,wind:0,guide:.62,tall:1},
      hard:{t:'Hard',crowns:4,shots:5,walls:1,wind:.7,guide:.4,tall:1},insane:{t:'Expert',crowns:5,shots:5,walls:2,wind:1.2,guide:.24,tall:2}};
  const speed=p=>6+p*.085,A0=8,A1=78;
  /* ---- building the castle: a list of parts {k:'stone'|'wood'|'crown',x,y,w,h} resting on each other ---- */
  function modules(R,C){
    const P=[],crowns=[];let x=7.6;
    const box=(k,cx,y0,w,h)=>{P.push({k,x:cx,y:y0+h/2,w,h});return y0+h;};
    const crown=(cx,y0)=>{P.push({k:'crown',x:cx,y:y0+.26,w:.64,h:.52});};
    const tower=n=>{const w=1.1,cx=x+.75;let y=0;for(let i=0;i<n;i++)y=box('stone',cx+(i%2?.04:-.04),y,w,.8);y=box('wood',cx,y,1.5,.2);crown(cx,y);x+=1.5;};
    const gate=two=>{const cx=x+1.3;let y=0,y2=0;for(let i=0;i<2;i++){y=box('stone',x+.35,y,.7,1.0);y2=box('stone',x+2.25,y2,.7,1.0);}y=box('wood',cx,y,2.7,.28);if(two){crown(cx-.75,y);crown(cx+.75,y);}else crown(cx,y);x+=2.7;};
    const keep=(n,two)=>{const cx=x+1.1;let y=0;for(let i=0;i<n;i++){box('stone',x+.52,y,1.0,.8);y=box('stone',x+1.68,y,1.0,.8);}y=box('stone',cx,y,2.3,.3);if(two)crown(cx+(R()<.5?-.85:.85),y);y=box('stone',cx,y,1.0,.8);crown(cx,y);x+=2.3;};
    const lookout=(n,two)=>{const cx=x+.8;let y=0;for(let i=0;i<n;i++)y=box('stone',cx,y,1.5,.8);const f=y;box('wood',cx-.62,f,.2,1.1);box('wood',cx+.62,f,.2,1.1);y=box('wood',cx,f+1.1,1.7,.2);crown(cx,f);if(two)crown(cx,y);x+=1.7;};
    const wall=n=>{let y=0;for(let i=0;i<n;i++)y=box('stone',x+.3,y,.6,.9);x+=.6;};
    const kinds=['tower','gate','keep','lookout'],M=Math.min(C.crowns,3),ks=[];let walls=C.walls,extra=C.crowns-M;
    for(let i=0;i<M;i++){let k;do{k=kinds[R()*kinds.length|0];}while(k===ks[i-1]||(extra>=M-i&&k==='tower'));ks.push(k);}
    const dbl=ks.map(()=>false);for(let guard=0;extra>0&&guard<60;guard++){const i=R()*M|0;if(ks[i]!=='tower'&&!dbl[i]){dbl[i]=true;extra--;}}
    if(extra>0)return {P,right:99};
    for(let i=0;i<M;i++){
      if(walls>0&&i>0&&R()<.6){x+=.35;wall(2+C.tall+(R()<.4?1:0));walls--;}
      x+=i?.45+R()*.6:0;const k=ks[i],t=C.tall?(R()*(C.tall+1)|0):0;
      if(k==='tower')tower(2+t+(R()<.5?1:0));else if(k==='gate')gate(dbl[i]);else if(k==='keep')keep(1+Math.min(1,t)+(R()<.3?1:0),dbl[i]);else lookout(1+t+(R()<.5?1:0),dbl[i]);
    }
    if(walls>0&&R()<.5){/* a wall out in front */const xs=x;x=6.6;wall(2+C.tall);x=xs;}
    return {P,right:x};
  }
  function make(D){const world=new pl.World({gravity:pl.Vec2(0,-G)}),g=world.createBody({type:'static',position:pl.Vec2(12,-.5)});g.createFixture({shape:pl.Box(40,.5),friction:.8});
    const W={D,world,bodies:[],balls:[],t:0,cur:null,down:0};
    for(const q of D.parts){const M=MAT[q.k],body=world.createBody({type:'dynamic',position:pl.Vec2(q.x,q.y),linearDamping:.03,angularDamping:.08});body.createFixture({shape:pl.Box(q.w/2,q.h/2),density:M.d,friction:M.f,restitution:M.r});
      const b={body,k:q.k,w:q.w,h:q.h,x0:q.x,y0:q.y,gone:false,taken:false};W.bodies.push(b);}
    W.crowns=W.bodies.filter(b=>b.k==='crown');return W;}
  function check(W){for(const c of W.crowns){if(c.taken)continue;const p=c.body.getPosition();if(c.gone||Math.hypot(p.x-c.x0,p.y-c.y0)>.8){c.taken=true;W.down++;c.at=W.t;}}}
  function step(W){const c=W.cur;if(c&&W.D.wind&&!c.gone){const p=c.body.getPosition();if(p.y>.6)c.body.applyForceToCenter(pl.Vec2(W.D.wind*c.body.getMass(),0),true);}
    W.world.step(1/HZ,8,3);W.t++;
    for(const b of W.bodies.concat(W.balls)){if(b.gone)continue;const p=b.body.getPosition();if(p.x>40||p.x<-10||p.y<-4){W.world.destroyBody(b.body);b.gone=true;}}check(W);}
  const still=W=>W.bodies.concat(W.balls).every(b=>{if(b.gone)return true;const v=b.body.getLinearVelocity();return !b.body.isAwake()||(Math.abs(v.x)+Math.abs(v.y)<.05&&Math.abs(b.body.getAngularVelocity())<.05);});
  /* let fly: a is the angle in degrees, p the power 0-100 */
  function shoot(W,a,p){const v=speed(p),r=a*Math.PI/180,body=W.world.createBody({type:'dynamic',position:pl.Vec2(R0[0],R0[1]),bullet:true,linearDamping:.0,angularDamping:.6});
    body.createFixture({shape:pl.Circle(BR),density:MAT.ball.d,friction:MAT.ball.f,restitution:MAT.ball.r});body.setLinearVelocity(pl.Vec2(v*Math.cos(r),v*Math.sin(r)));body.setAngularVelocity(-4);
    const b={body,k:'ball',gone:false};W.balls.push(b);W.cur=b;W.n0=W.t;return b;}
  /* run the shot out: until everything has come to rest, or nine seconds */
  function run(W){let q=0;for(let n=0;n<540;n++){step(W);if(still(W)){if(++q>=30)break;}else q=0;}W.cur=null;}
  function day(seed,lv){const C=CFG[lv];let D=null;
    for(let salt=0;salt<60;salt++){const R=rng(seed*53+LV.indexOf(lv)*7919+salt*104729+3),m=modules(R,C);if(m.right>17.6)continue;
      D={seed,lv,C,parts:m.P,right:m.right,wind:C.wind?Math.round((R()<.5?-1:1)*C.wind*(.6+R()*.4)*10)/10:0,salt};
      /* it has to stand on its own first */
      const W=make(D);let ok=true;for(let n=0;n<200;n++)step(W);if(W.down||!still(W))ok=false;
      if(ok)for(const b of W.bodies){const p=b.body.getPosition();if(Math.abs(p.y-b.y0)>.16||Math.abs(b.body.getAngle())>.05){ok=false;break;}}
      if(ok)return D;}
    return D;}
  function probe(seed,lv,salt){const C=CFG[lv],R=rng(seed*53+LV.indexOf(lv)*7919+salt*104729+3),m=modules(R,C),D={seed,lv,C,parts:m.P,right:m.right,wind:0,salt},W=make(D);for(let n=0;n<200;n++)step(W);const o=[];if(m.right>18.6)o.push('wide '+m.right.toFixed(1));if(W.down)o.push('crown down');if(!still(W))o.push('moving');for(const b of W.bodies){const p=b.body.getPosition();if(Math.abs(p.y-b.y0)>.05||Math.abs(b.body.getAngle())>.03)o.push(b.k+' '+b.w+'x'+b.h+' dy'+(p.y-b.y0).toFixed(2)+' a'+b.body.getAngle().toFixed(2));}return o;}
  function play(D,shots){const W=make(D);for(let n=0;n<60;n++)step(W);for(const s of shots){shoot(W,s[0],s[1]);run(W);}return W;}
  const points=(D,down,used)=>down*100+(down>=D.C.crowns?(D.C.shots-used)*60:0);
  /* the path the ball would take in open air (no castle), for the aiming guide */
  function arc(D,a,p,dt){const v=speed(p),r=a*Math.PI/180,vx=v*Math.cos(r),vy=v*Math.sin(r),o=[];for(let t=0;t<6;t+=dt||.05){const x=R0[0]+vx*t+.5*D.wind*t*t,y=R0[1]+vy*t-.5*G*t*t;if(y<BR)break;o.push([x,y,t]);}return o;}
  return {LV,CFG,MAT,HZ,R0,BR,FT,A0,A1,speed,day,make,step,still,shoot,run,play,points,arc,check,rng,probe};
})();
if(typeof module!=='undefined')module.exports=SG;
