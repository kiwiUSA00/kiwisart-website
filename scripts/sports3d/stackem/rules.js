/* Stack 'Em: the rules. A crane lowers building blocks onto a narrow pad. Build the tallest tower you can from the day's blocks;
   it must still be standing after a five-second wind test. Real rigid-body physics (planck, a Box2D port) run in the side-on plane,
   stepped at a fixed rate so the same drops always give the same tower. */
const SE=(()=>{
  const pl=typeof planck!=='undefined'?planck:require('/tmp/pk/package/dist/planck.js');
  const rng=s=>{s=(s>>>0)||9;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const LV=['easy','medium','hard','insane'],FT=3.2808,HZ=60,
    MAT={wood:{d:.7,f:.62,r:.04},conc:{d:2.2,f:.78,r:.02},steel:{d:3.0,f:.5,r:.03}},
    TYPES={crate:{w:1,h:1,mat:'wood',name:'Wooden crate'},plank:{w:1.9,h:.36,mat:'wood',name:'Timber plank'},slab:{w:1.7,h:.5,mat:'conc',name:'Concrete slab'},block:{w:1.1,h:.72,mat:'conc',name:'Concrete block'},
      beam:{w:2.4,h:.36,mat:'steel',name:'Steel beam'},pipe:{r:.42,mat:'steel',name:'Steel pipe'},wedge:{w:1.2,h:.72,mat:'conc',tri:1,name:'Concrete wedge'}},
    CFG={easy:{t:'Easy',n:9,base:4.4,sway:0,wind:0,k:1.07,mix:{crate:3,plank:2,slab:3,block:3}},medium:{t:'Medium',n:11,base:3.6,sway:.1,wind:.1,k:1.1,mix:{crate:3,plank:2,slab:3,block:3,beam:2}},
      hard:{t:'Hard',n:12,base:3.0,sway:.2,wind:.18,k:1.06,mix:{crate:3,plank:2,slab:2,block:3,beam:2,pipe:1}},insane:{t:'Insane',n:13,base:2.5,sway:.32,wind:.26,k:1.1,mix:{crate:3,plank:2,slab:2,block:3,beam:2,pipe:1,wedge:1.5}}};
  function day(seed,lv){const C=CFG[lv],R=rng(seed*61+LV.indexOf(lv)*3571+7),keys=Object.keys(C.mix),tot=keys.reduce((n,k)=>n+C.mix[k],0),ps=[];let pipes=0;
    for(let i=0;i<C.n;i++){let t;for(let tr=0;tr<30;tr++){let x=R()*tot;t=keys[0];for(const k of keys){if(x<C.mix[k]){t=k;break;}x-=C.mix[k];}if(i===0&&t!=='slab'&&t!=='block')continue;if(t==='pipe'&&(pipes>=2||i<2))continue;if(i>0&&ps[i-1]===t&&R()<.6)continue;break;}if(t==='pipe')pipes++;ps.push(t);}
    /* the target: the height of every usable block laid flat, times a factor that rises with the level, so every level needs some blocks stood on end: laying them all flat in the middle falls short everywhere (checked by scripts/qa/stackem_lazy.js) */
    const D={seed,lv,C,pieces:ps};D.flat=ps.reduce((n,t)=>{const T=TYPES[t];return n+(T.r||T.tri?0:Math.min(T.w,T.h));},0)*FT;D.target=Math.round(D.flat*C.k*10)/10;return D;}
  /* ---- the physics ---- */
  function make(D){const world=new pl.World({gravity:pl.Vec2(0,-10)}),C=D.C,g=world.createBody({type:'static',position:pl.Vec2(0,-.5)});g.createFixture({shape:pl.Box(C.base/2,.5),friction:.85});return {D,world,bodies:[],lost:0,t:0};}
  const dims=(type,rot)=>{const T=TYPES[type];if(T.r)return [T.r*2,T.r*2];return rot%2?[T.h,T.w]:[T.w,T.h];};
  function shape(type){const T=TYPES[type];if(T.r)return pl.Circle(T.r);if(T.tri)return pl.Polygon([pl.Vec2(-T.w/2,-T.h/2),pl.Vec2(T.w/2,-T.h/2),pl.Vec2(-T.w/2,T.h/2)]);return pl.Box(T.w/2,T.h/2);}
  /* how high things already reach under a span of x */
  function topUnder(W,x0,x1){let top=0;for(const b of W.bodies){const a=b.body.getFixtureList().getAABB(0);if(a.upperBound.x<x0||a.lowerBound.x>x1)continue;top=Math.max(top,a.upperBound.y);}return top;}
  const reach=D=>D.C.base/2+1.3;
  /* let go of piece i at x, turned rot quarter-turns: it is released just above whatever is under it */
  function drop(W,i,x,rot){const D=W.D,type=D.pieces[i],T=TYPES[type],M=MAT[T.mat],d=dims(type,rot),R=reach(D);x=Math.max(-R,Math.min(R,x));const y=topUnder(W,x-d[0]/2,x+d[0]/2)+d[1]/2+.3;
    const body=W.world.createBody({type:'dynamic',position:pl.Vec2(x,y),angle:T.r?0:rot*Math.PI/2,linearDamping:.02,angularDamping:.05});body.createFixture({shape:shape(type),density:M.d,friction:M.f,restitution:M.r});const b={body,type,i};W.bodies.push(b);return b;}
  function step(W,wind){if(wind)for(const b of W.bodies){const p=b.body.getPosition();b.body.applyForceToCenter(pl.Vec2(wind*(1+Math.max(0,p.y)*.22),0),true);}W.world.step(1/HZ,8,3);W.t++;for(let k=W.bodies.length-1;k>=0;k--){if(W.bodies[k].body.getPosition().y<-3){W.world.destroyBody(W.bodies[k].body);W.bodies.splice(k,1);W.lost++;}}}
  const still=W=>W.bodies.every(b=>{const v=b.body.getLinearVelocity();return !b.body.isAwake()||(Math.abs(v.x)+Math.abs(v.y)<.03&&Math.abs(b.body.getAngularVelocity())<.03);});
  function settle(W,max){let q=0,n=0;for(;n<(max||480);n++){step(W,0);if(still(W)){if(++q>=40)break;}else q=0;}return n;}
  /* the wind test: five seconds of gusts that push harder the higher a block sits */
  const gust=(D,n)=>D.C.wind*(Math.sin(n/HZ*2.3)+.6*Math.sin(n/HZ*5.1+1.3));
  function stand(W){for(let n=0;n<5*HZ;n++)step(W,gust(W.D,n));settle(W,240);}
  /* tower height in feet: the top of the highest block still resting on the pad or on other blocks */
  function height(W){let top=0;for(const b of W.bodies){const v=b.body.getLinearVelocity();if(Math.abs(v.x)+Math.abs(v.y)>.4)continue;top=Math.max(top,b.body.getFixtureList().getAABB(0).upperBound.y);}return Math.max(0,top)*FT;}
  /* play a whole list of drops [[x,rot],...] from scratch, with or without the final wind test */
  function play(D,drops,noStand){const W=make(D);drops.forEach((d,i)=>{if(i<D.pieces.length){drop(W,i,d[0],d[1]);settle(W);}});if(!noStand&&drops.length>=D.pieces.length)stand(W);return W;}
  /* the plain way to build: every block laid flat on the middle of the pad. The day's target is set from this. */
  function flat(D){return D.pieces.map(t=>{const T=TYPES[t];/* the plain builder has no use for pipes and wedges: they go over the side */return T.r||T.tri?[reach(D),0]:[0,T.w>=T.h?0:1];});}
  return {CFG,LV,TYPES,MAT,FT,HZ,day,make,drop,step,settle,stand,gust,height,play,flat,dims,reach,topUnder,still,rng};
})();
if(typeof module!=='undefined')module.exports=SE;
