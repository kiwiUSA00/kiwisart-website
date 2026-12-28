/* Plink: the rules. A steel ball is dropped into a board of brass pegs and bounces down into a scoring slot.
   The ball, pegs, bumpers and spinners are real rigid bodies (planck, a Box2D port) stepped at a fixed rate,
   so the same drop from the same spot at the same moment always takes the same path. */
const PK=(()=>{
  const pl=typeof planck!=='undefined'?planck:require('/tmp/pk/package/dist/planck.js');
  const rng=s=>{s=(s>>>0)||9;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const LV=['easy','medium','hard','insane'],HZ=120,BW=9,BH=13.4,BR=.2,PR=.11,NS=7,SW=BW/NS,SLOT_H=1.25,DROP_Y=12.7,XMAX=3.8,GOLD=40,
    CFG={easy:{t:'Easy',target:1800,balls:5,gaps:0,bump:0,spin:0,gold:5,see:6},medium:{t:'Medium',target:2000,balls:5,gaps:6,bump:2,spin:0,gold:6,see:3},
      hard:{t:'Hard',target:2200,balls:5,gaps:8,bump:2,spin:1,gold:6,see:2},insane:{t:'Insane',target:2400,balls:5,gaps:10,bump:3,spin:2,gold:7,see:1}};
  const snap=x=>Math.max(-XMAX,Math.min(XMAX,Math.round(x*20)/20));
  function day(seed,lv){const C=CFG[lv],R=rng(seed*71+LV.indexOf(lv)*4409+11),pegs=[];
    for(let r=0;r<10;r++){const y=10.9-r*.92,odd=r%2,n=odd?7:8;for(let c=0;c<n;c++){const x=(c-(n-1)/2)*1.0;pegs.push({x,y,r:PR,row:r});}}
    const take=(n,ok)=>{const o=[];for(let g=0;o.length<n&&g<400;g++){const p=pegs[R()*pegs.length|0];if(p.dead||p.kind||!ok(p))continue;o.push(p);}return o;};
    /* bumpers and spinners take the place of a peg and clear the pegs around them */
    const big=[];take(C.bump,p=>p.row>=2&&p.row<=7&&Math.abs(p.x)<3.2&&big.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>2.4)).forEach(p=>{p.kind='bump';p.r=.36;big.push(p);});
    take(C.spin,p=>p.row>=3&&p.row<=8&&Math.abs(p.x)<2.8&&big.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>2.6)).forEach((p,i)=>{p.kind='spin';p.r=.62;p.w=(i%2?-1:1)*(1.6+R()*.8);big.push(p);});
    for(const b of big)for(const p of pegs)if(p!==b&&!p.kind&&Math.hypot(p.x-b.x,p.y-b.y)<b.r+PR+2*BR+.12)p.dead=true;
    take(C.gaps,p=>p.row>=1).forEach(p=>{p.dead=true;});
    take(C.gold,p=>p.row>=2).forEach(p=>{p.kind='gold';});
    const live=pegs.filter(p=>!p.dead).map((p,i)=>({i,x:p.x,y:p.y,r:p.r,kind:p.kind||'peg',w:p.w||0}));
    /* the slot values: the jackpot never sits at an edge */
    let vals;for(let g=0;g<60;g++){vals=[1000,500,300,200,100,50,50];for(let i=vals.length-1;i>0;i--){const j=R()*(i+1)|0;[vals[i],vals[j]]=[vals[j],vals[i]];}const k=vals.indexOf(1000);if(k>0&&k<NS-1)break;}
    return {seed,lv,C,pegs:live,vals};}
  /* ---- the physics ---- */
  function make(D){const world=new pl.World({gravity:pl.Vec2(0,-16)}),W={D,world,t:0,spins:[],ball:null,hit:new Set(),gold:new Set(),slots:new Array(NS).fill(0),score:0,log:[],ev:[]};
    const wall=world.createBody({type:'static'});const edge=(a,b,c,d)=>wall.createFixture({shape:pl.Edge(pl.Vec2(a,b),pl.Vec2(c,d)),friction:.2,restitution:.35});
    edge(-BW/2,0,-BW/2,BH);edge(BW/2,0,BW/2,BH);edge(-BW/2,0,BW/2,0);
    /* wedges on the side walls beside the short rows, so nothing runs straight down the edge */
    for(let r=1;r<10;r+=2){const y=10.9-r*.92;for(const sg of [-1,1]){edge(sg*BW/2,y+.5,sg*(BW/2-.5),y);edge(sg*(BW/2-.5),y,sg*BW/2,y-.5);}}
    for(let i=1;i<NS;i++){const x=-BW/2+i*SW;wall.createFixture({shape:pl.Box(.05,SLOT_H/2,pl.Vec2(x,SLOT_H/2),0),friction:.2,restitution:.2});wall.createFixture({shape:pl.Circle(pl.Vec2(x,SLOT_H),.07),friction:.2,restitution:.3});}
    for(const p of D.pegs){if(p.kind==='spin'){const b=world.createBody({type:'kinematic',position:pl.Vec2(p.x,p.y)});b.createFixture({shape:pl.Box(p.r,.06),friction:.3,restitution:.3,userData:p});b.createFixture({shape:pl.Box(.06,p.r),friction:.3,restitution:.3,userData:p});b.setAngularVelocity(p.w);W.spins.push({p,body:b});}
      else{const b=world.createBody({type:'static',position:pl.Vec2(p.x,p.y)});b.createFixture({shape:pl.Circle(p.r),friction:.12,restitution:p.kind==='bump'?1.05:.5,userData:p});}}
    world.on('begin-contact',c=>{const a=c.getFixtureA().getUserData(),b=c.getFixtureB().getUserData(),p=a&&a.kind?a:b&&b.kind?b:null;if(!p||!W.ball)return;W.hits++;W.ev.push(p.i);if(p.kind==='gold'&&!W.gold.has(p.i)){W.gold.add(p.i);W.ballGold++;}});
    return W;}
  /* the spinners turn with the clock: set them to where they are at step n */
  function clock(W,n){W.t=n;for(const s of W.spins){s.body.setTransform(s.body.getPosition(),s.p.w*n/HZ);s.body.setAngularVelocity(s.p.w);}}
  function drop(W,x){x=snap(x);const body=W.world.createBody({type:'dynamic',position:pl.Vec2(x,DROP_Y),bullet:true,linearDamping:.04,angularDamping:.3});body.createFixture({shape:pl.Circle(BR),density:7.8,friction:.14,restitution:.42});
    /* the chute gives the ball a touch of sideways roll, so it can never balance dead on top of a peg */
    body.setLinearVelocity(pl.Vec2((Math.abs(Math.round(x*20))%2?1:-1)*.22,0));body.setAngularVelocity(1.5);W.ball={body,x0:x,n:0,rest:0};W.hits=0;W.ballGold=0;W.ev.length=0;return W.ball;}
  /* one step; returns the slot (0-6) once the ball has come to rest in one, else -1 */
  function step(W){W.ev.length=0;W.world.step(1/HZ,8,3);W.t++;const b=W.ball;if(!b)return -1;b.n++;const p=b.body.getPosition(),v=b.body.getLinearVelocity();
    /* a bumper kicks: keep the ball from running away */
    const sp=Math.hypot(v.x,v.y);if(sp>14)b.body.setLinearVelocity(pl.Vec2(v.x*14/sp,v.y*14/sp));
    if(p.y<SLOT_H-.05&&sp<.6)b.rest++;else b.rest=0;
    if(b.rest>24||b.n>HZ*22){const k=Math.max(0,Math.min(NS-1,Math.floor((p.x+BW/2)/SW)));land(W,k);return k;}
    return -1;}
  const value=(D,slots,k)=>Math.floor(D.vals[k]/Math.pow(2,slots[k]));
  function land(W,k){const b=W.ball,v=value(W.D,W.slots,k),g=W.ballGold*GOLD;W.slots[k]++;W.score+=v+g;W.log.push({x:b.x0,k,v,g,hits:W.hits});W.world.destroyBody(b.body);W.ball=null;}
  function run(W){for(let n=0;n<HZ*23;n++){if(step(W)>=0)return;}}
  /* drops are [x, step of the clock at release] */
  function play(D,drops){const W=make(D);for(const d of drops){clock(W,d[1]);drop(W,d[0]);run(W);}return W;}
  /* the first bounces of a ball dropped now at x, for the aiming guide: a list of points */
  function peek(D,x,n0,see){const W=make(D);clock(W,n0);drop(W,x);const pts=[[snap(x),DROP_Y]];let seen=0,last=-9;for(let n=0;n<HZ*6&&W.ball;n++){const before=W.hits;if(step(W)>=0)break;const p=W.ball.body.getPosition();if(n%3===0)pts.push([p.x,p.y]);if(W.hits>before&&n-last>4){seen++;last=n;if(seen>=see){pts.push([p.x,p.y]);break;}}}return pts;}
  const wedges=[1,3,5,7,9].map(r=>10.9-r*.92);
  return {LV,CFG,HZ,BW,BH,BR,PR,NS,SW,SLOT_H,DROP_Y,XMAX,GOLD,wedges,snap,day,make,clock,drop,step,run,play,peek,value,rng};
})();
if(typeof module!=='undefined')module.exports=PK;
