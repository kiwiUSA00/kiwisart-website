const SN=(function(){
  const D0=0.32,CC=0.11,VC=1.6,R=0.48,TEE=93,HOUSE=6,BACK=99,HOG=72,HALF=7.1,DT=1/40,E=0.82;
  const KEEP=BACK+R; // past the back line = out of play
  // Visible ice features (where they are is shown; how strong they are is hidden):
  //  frost patches [x,y,rx,ry]: slower and curlier (friction x FS, curl x FC)
  //  the worn lane {x,w,y0,y1}: quicker and straighter (friction x LK, curl x LC)
  //  falls [x,y,rx,ry,dir]: the ice tilts; every moving stone drifts sideways (dir +1 = right) at FA ft/s^2
  let FX=null;
  const soft=(dx,dy,rx,ry)=>{const d=(dx*dx)/(rx*rx)+(dy*dy)/(ry*ry);return d>=1?0:(1-d)*(1-d);};
  function local(x,y){let f=1,c=1,ax=0;if(!FX)return [f,c,ax];const F=FX;
    if(F.lane){const L=F.lane;if(y>L.y0&&y<L.y1){const d=Math.abs(x-L.x)/L.w;if(d<1){const w=1-d*d;f*=1+(F.LK-1)*w;c*=1+(F.LC-1)*w;}}}
    if(F.frost)for(const p of F.frost){const w=soft(x-p[0],y-p[1],p[2],p[3]);if(w){f*=1+(F.FS-1)*w;c*=1+(F.FC-1)*w;}}
    if(F.falls)for(const p of F.falls){const w=soft(x-p[0],y-p[1],p[2],p[3]);if(w)ax+=p[4]*F.FA*w;}
    return [f,c,ax];}
  function step1(s,D,CR){const v=Math.hypot(s.vx,s.vy);if(v<1e-6){s.vx=s.vy=0;return false;}
    const [lf,lc,ax]=local(s.x,s.y);
    const ux=s.vx/v,uy=s.vy/v,dv=D*lf*DT;let nv=v-dv;if(nv<=0){s.vx=s.vy=0;return false;}
    const al=s.turn?s.turn*CR*lc*CC/(1+v/VC):0; // sideways (right of travel when turn>0)
    // right of travel direction (ux,uy) is (uy,-ux); a fall adds a sideways push in sheet x
    s.vx=ux*nv+uy*al*DT+ax*DT;s.vy=uy*nv-ux*al*DT;s.x+=s.vx*DT;s.y+=s.vy*DT;return true;}
  function collide(a,b){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=2*R||d<1e-9)return false;
    const nx=dx/d,ny=dy/d,rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
    const ov=2*R-d;a.x-=nx*ov/2;a.y-=ny*ov/2;b.x+=nx*ov/2;b.y+=ny*ov/2;
    if(rv<=0)return true;const j=(1+E)/2*rv;a.vx-=j*nx;a.vy-=j*ny;b.vx+=j*nx;b.vy+=j*ny;a.turn=0;b.turn=0;a.hit=b.hit=true;return true;}
  // stones: [{x,y,team:'me'|'op'}]; throw = {bx (broom x at tee line), w (weight ft), turn:+1|-1, sweep:0|1}
  // returns {stones (new array, out-of-play removed), path (thrown stone), paths (every moved stone), hogged, hit}
  function play(stones,th,ice,keep){FX=ice.F||null;const SPD=ice.SPD,CRb=ice.CR,sw=th.sweep?1:0,D=(D0/SPD)*(sw?0.88:1),CR=CRb*(sw?0.65:1),D2=D0/SPD;
    const ang=Math.atan2(th.bx,TEE),v0=Math.sqrt(2*D0*Math.max(th.w,1));
    const S=stones.map(s=>({x:s.x,y:s.y,vx:0,vy:0,team:s.team,turn:0,hit:false,id:s.id}));
    const me={x:0,y:0,vx:v0*Math.sin(ang),vy:v0*Math.cos(ang),team:th.team||'me',turn:th.turn,hit:false,id:'t',thrown:true};S.push(me);
    const path=keep?[[0,0]]:null,frames=keep?[]:null;let n=0,any=true,hitAny=false;
    while(any&&n<8000){any=false;n++;
      for(const s of S){if(s.out||(s.vx===0&&s.vy===0))continue;const Ds=s===me?D:D2,CRs=s===me?CR:0;if(step1(s,Ds,CRs))any=true;
        if(s.y>KEEP||Math.abs(s.x)>HALF+R){s.out=true;s.vx=s.vy=0;}}
      for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){if(S[i].out||S[j].out)continue;if(collide(S[i],S[j])){hitAny=true;any=true;}}
      if(keep&&n%3===0){if(!me.out)path.push([me.x,me.y]);const f={};for(const q of S){if(!q.out)f[q.id]=[q.x,q.y];}frames.push(f);}}
    if(keep&&!me.out)path.push([me.x,me.y]);
    let hogged=false;if(!me.out&&me.y<HOG&&!me.hit){me.out=true;hogged=true;}
    const out=S.filter(s=>!s.out).map(s=>({x:s.x,y:s.y,team:s.team,id:s.id==='t'?th.id:s.id}));
    return {stones:out,path,frames,hogged,hit:hitAny,end:[me.x,me.y],outMe:me.out};}
  const dTee=s=>Math.hypot(s.x,s.y-TEE);
  const inHouse=s=>dTee(s)<=HOUSE+R;
  // points for 'me': my house stones closer than the closest opponent stone in the house
  function score(stones){const op=stones.filter(s=>s.team==='op'&&inHouse(s)).map(dTee),best=op.length?Math.min(...op):Infinity;
    const mine=stones.filter(s=>s.team==='me'&&inHouse(s)&&dTee(s)<best).map(dTee).sort((a,b)=>a-b);
    const me2=stones.filter(s=>s.team==='me'&&inHouse(s)).map(dTee),bm=me2.length?Math.min(...me2):Infinity,red=op.filter(d=>d<bm).length;
    return {pts:mine.length,red,close:mine.reduce((a,b)=>a+b,0),shot:op.length||mine.length?(mine.length?'me':'op'):null};}
  // normal-ice helpers: curl offset at the tee line for a given weight, and target -> throw
  const NORMAL={SPD:1,CR:1};
  // sideways drift on normal ice (turn +1), measured where the stone reaches depth ty (or where it stops)
  const memo=new Map();
  function curlAt(w,ty){const k=w.toFixed(4)+'|'+ty.toFixed(4);if(memo.has(k))return memo.get(k);const keepFX=FX;FX=null; // plain normal ice, whatever was played last
    const v0=Math.sqrt(2*D0*Math.max(w,1)),s={x:0,y:0,vx:0,vy:v0,turn:1};let dx=0,n=0;
    while(n++<8000){if(s.y>=ty){dx=s.x;break;}if(!step1(s,D0,1)){dx=s.x;break;}}
    FX=keepFX;memo.set(k,dx);return dx;}
  // where should I aim so that, on normal ice, the stone stops at (tx,ty)? weight = straight distance; broom offset cancels the curl
  function throwFor(tx,ty,turn,sweep){const w=Math.hypot(tx,ty),dx=curlAt(w,Math.min(ty,w));
    const sx=tx-turn*dx;const bx=sx*TEE/Math.max(ty,1);return {bx,w,turn,sweep:sweep?1:0};}

  // ---- a full end: red throws, then you, 4 each; you have the last stone ----
  // red's rule by level: 'draw' = always draws to the button; 'hit' = takes out your closest house stone, else draws.
  // red aims as if the ice were normal unless the level says red reads the ice (sharp).
  const RULES={easy:{rule:'draw',sharp:false},medium:{rule:'hit',sharp:false},hard:{rule:'hit',sharp:true},insane:{rule:'hit',sharp:true}};
  const STAR=1.0; // a star counts when your stone comes to rest within this many feet of its spot (centre to centre)
  // where red will aim, given the board right now: {tx,ty,turn,kind,target}
  function redAim(stones,lv,k){const R0=RULES[lv]||RULES.easy,turn=k%2?-1:1;
    const mine=stones.filter(s=>s.team==='me'&&inHouse(s)).sort((a,b)=>dTee(a)-dTee(b));
    if(R0.rule==='hit'&&mine.length){const t=mine[0];return {tx:+t.x.toFixed(2),ty:Math.min(t.y+24,BACK+20),turn,kind:'hit',target:t.id,at:[t.x,t.y]};}
    return {tx:0,ty:TEE,turn,kind:'draw',at:[0,TEE]};}
  // how red turns its aim into a throw: normal-ice planning, or (sharp) corrected for today's ice
  const dmemo=new WeakMap();
  function redThrow(aim,ice,sharp){let th=throwFor(aim.tx,aim.ty,aim.turn,0);
    if(!dmemo.has(ice))dmemo.set(ice,new Map());const dm=dmemo.get(ice),dk=aim.turn;if(sharp&&aim.kind==='draw'&&dm.has(dk))return {...dm.get(dk)};
    if(sharp&&aim.kind==='draw'){// small search: pick the broom/weight whose true-ice stop is nearest the aim
      let best=null,bd=1e9;for(let dx=-2;dx<=2.001;dx+=0.25)for(let dy=-6;dy<=6.001;dy+=0.5){const t=throwFor(aim.tx+dx,aim.ty+dy,aim.turn,0),r=play([],t,ice,false);if(r.outMe)continue;const d=Math.hypot(r.end[0]-aim.at[0],r.end[1]-aim.at[1]);if(d<bd){bd=d;best=t;}}
      if(best)th=best;dm.set(dk,{...th});}
    else if(sharp&&aim.kind==='hit'){// one correction: see where today's ice carries this line at the target's depth, then shift the broom by the miss
      const r=play([],th,ice,true);let xa=null;for(const p of r.path){if(p[1]>=aim.at[1]){xa=p[0];break;}}
      if(xa!==null){const miss=xa-aim.at[0];th=throwFor(aim.tx-miss,aim.ty,aim.turn,0);}}
    return th;}
  // run an end. mv = your throws so far [[tx,ty,turn,sweep]...]; returns every step for replay.
  // steps: [{who:'op'|'me', k, aim?, t?, th, r, before}], board after, plus stars (spots hit)
  function endRun(p,lv,mv,ice,keep){let st=(p.red||[]).map(s=>({...s}));const steps=[];let stars=0;const sharp=(RULES[lv]||RULES.easy).sharp;
    for(let k=0;k<4;k++){const aim=redAim(st,lv,k),th=redThrow(aim,ice,sharp);th.id='r'+k;th.team='op';const r=play(st,th,ice,keep);steps.push({who:'op',k,aim,th,r,before:st});st=r.stones;
      if(k>=mv.length)return {steps,stones:st,stars,next:k,done:false};
      const t=mv[k],tm=throwFor(...t);tm.id='m'+k;const r2=play(st,tm,ice,keep);const spot=p.spots&&p.spots[k];let star=false;
      if(spot&&!r2.outMe){star=Math.hypot(r2.end[0]-spot[0],r2.end[1]-spot[1])<=STAR;if(star)stars++;}
      steps.push({who:'me',k,t,th:tm,r:r2,before:st,star});st=r2.stones;}
    return {steps,stones:st,stars,next:4,done:true};}
  return {end:endRun,redAim,redThrowX:redThrow,RULES,STAR,play,score,throwFor,curlAt,dTee,inHouse,R,TEE,HOUSE,BACK,HOG,HALF,D0,NORMAL};})();
module.exports=SN;
