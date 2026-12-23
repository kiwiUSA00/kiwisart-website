const BW=(function(){
  const DRIVE=112,TSPOT=118-6.56,D0=1.05,CC=1.05,VC=2.2,R=0.21,RJ=0.105,HALF=9,BACK=118,DT=1/90,E=0.8,MJ=0.18; // MJ: jack mass vs a bowl
  // Visible green features (where they are is shown; how strong they are is hidden):
  //  heavy patches [x,y,rx,ry]: damp, slow grass (friction x FS, draw x FC)
  //  the worn run {x,w,y0,y1}: a hard, quick strip (friction x LK, draw x LC)
  //  slopes [x,y,rx,ry,dir]: the green falls away; every moving bowl drifts sideways (dir +1 = right) at FA ft/s^2
  let FX=null;
  const soft=(dx,dy,rx,ry)=>{const d=(dx*dx)/(rx*rx)+(dy*dy)/(ry*ry);return d>=1?0:(1-d)*(1-d);};
  function local(x,y){let f=1,c=1,ax=0;if(!FX)return [f,c,ax];const F=FX;
    if(F.lane){const L=F.lane;if(y>L.y0&&y<L.y1){const d=Math.abs(x-L.x)/L.w;if(d<1){const w=1-d*d;f*=1+(F.LK-1)*w;c*=1+(F.LC-1)*w;}}}
    if(F.frost)for(const p of F.frost){const w=soft(x-p[0],y-p[1],p[2],p[3]);if(w){f*=1+(F.FS-1)*w;c*=1+(F.FC-1)*w;}}
    if(F.falls)for(const p of F.falls){const w=soft(x-p[0],y-p[1],p[2],p[3]);if(w)ax+=p[4]*F.FA*w;}
    return [f,c,ax];}
  // forehand (turn +1) draws to the LEFT (a right-hander's forehand swings out right and comes back left)
  function step1(s,D,CR){const v=Math.hypot(s.vx,s.vy);if(v<1e-6){s.vx=s.vy=0;return false;}
    const [lf,lc,ax]=local(s.x,s.y);
    const ux=s.vx/v,uy=s.vy/v,dv=D*lf*DT;let nv=v-dv;if(nv<=0){s.vx=s.vy=0;return false;}
    const al=s.turn?-s.turn*CR*lc*CC*VC/(v+VC):0; // sideways, right of travel when al>0
    // the bias turns the bowl without speeding it up: rotate the velocity (clockwise when al>0)
    const th=Math.max(-0.6,Math.min(0.6,al*DT/Math.max(nv,0.05))),c=Math.cos(th),sn=Math.sin(th),rx=ux*c+uy*sn,ry=-ux*sn+uy*c;
    s.vx=rx*nv+ax*DT;s.vy=ry*nv;s.x+=s.vx*DT;s.y+=s.vy*DT;return true;}
  const rad=s=>s.jack?RJ:R,mass=s=>s.jack?MJ:1;
  function collide(a,b){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),rr=rad(a)+rad(b);if(d>=rr||d<1e-9)return false;
    const nx=dx/d,ny=dy/d,rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny,ma=mass(a),mb=mass(b);
    const ov=rr-d;a.x-=nx*ov*mb/(ma+mb);a.y-=ny*ov*mb/(ma+mb);b.x+=nx*ov*ma/(ma+mb);b.y+=ny*ov*ma/(ma+mb);
    if(rv<=0)return false;const j=(1+E)*rv/(1/ma+1/mb);a.vx-=j/ma*nx;a.vy-=j/ma*ny;b.vx+=j/mb*nx;b.vy+=j/mb*ny;
    if(!a.thrown)a.turn=0;if(!b.thrown)b.turn=0;a.hit=b.hit=true;return true;}
  // bowls: [{x,y,team:'me'|'op'|'jack'}] (the jack has team 'jack'); throw = {bx (aim x at the jack's distance), w (weight ft), turn:+1|-1, J}
  // returns {stones (new array, dead bowls removed), path (delivered bowl), frames, hit, end, outMe}
  function play(stones,th,ice,keep){FX=ice.F||null;const SPD=ice.SPD,CR=ice.CR,D=D0/SPD;
    const J=th.J||90,ang=Math.atan2(th.bx,J),v0=Math.sqrt(2*D0*Math.max(th.w,1));
    const S=stones.map(s=>({x:s.x,y:s.y,vx:0,vy:0,team:s.team,jack:s.team==='jack',turn:0,hit:false,id:s.id}));
    const me={x:0,y:0,vx:v0*Math.sin(ang),vy:v0*Math.cos(ang),team:th.team||'me',turn:th.turn,hit:false,id:'t',thrown:true};S.push(me);
    const path=keep?[[0,0]]:null,frames=keep?[]:null;let n=0,any=true,hitAny=false,respot=false;
    while(any&&n<4000){any=false;n++;const mv=[];
      for(const s of S){if(s.out||(s.vx===0&&s.vy===0))continue;if(step1(s,D,s===me?CR:0)){any=true;mv.push(s);}
        if(s.jack){if(s.y>BACK+0.3){s.y=BACK+0.3;s.vx=s.vy=0;s.ditch=true;}if(Math.abs(s.x)>HALF+RJ){s.out=true;s.vx=s.vy=0;respot=true;}}
        else if(s.y>BACK||Math.abs(s.x)>HALF+R){s.out=true;s.vx=s.vy=0;}}
      if(mv.length)for(const a of mv)for(const b of S){if(a===b||b.out||a.out)continue;if((b.vx||b.vy)&&S.indexOf(b)<S.indexOf(a))continue;if(collide(a,b)){hitAny=true;any=true;}}
      if(keep&&n%3===0){if(!me.out)path.push([me.x,me.y]);const f={};for(const q of S){if(!q.out)f[q.id]=[q.x,q.y];}frames.push(f);}}
    if(keep&&!me.out)path.push([me.x,me.y]);
    // a bowl that stops short of 45 ft is too short to count (the mat-line rule, simplified)
    let short=false;if(!me.out&&me.y<45&&!me.hit){me.out=true;short=true;}
    const out=S.filter(s=>!s.out).map(s=>({x:s.x,y:s.y,team:s.team,id:s.id==='t'?th.id:s.id}));
    // a jack knocked wholly outside a side boundary is re-spotted on the T (2 m, about 6.6 ft, short of the ditch on the centre line)
    if(respot){let ty=TSPOT;while(out.some(q=>Math.hypot(q.x,q.y-ty)<R+RJ+0.02))ty-=0.1;out.push({x:0,y:+ty.toFixed(2),team:'jack',id:'j'});}
    return {stones:out,path,frames,hogged:short,hit:hitAny,end:[me.x,me.y],outMe:me.out,respot};}
  const jackOf=st=>st.find(s=>s.team==='jack')||{x:0,y:90};
  const dJ=(s,j)=>Math.hypot(s.x-j.x,s.y-j.y);
  // shots for 'me': my bowls closer to the jack than red's closest bowl (all live bowls count)
  function score(stones){const j=jackOf(stones),op=stones.filter(s=>s.team==='op').map(s=>dJ(s,j)),best=op.length?Math.min(...op):Infinity;
    const mine=stones.filter(s=>s.team==='me').map(s=>dJ(s,j)).sort((a,b)=>a-b),bm=mine.length?mine[0]:Infinity;
    const pts=mine.filter(d=>d<best).length,red=op.filter(d=>d<bm).length;
    return {pts,red,close:mine.filter(d=>d<best).reduce((a,b)=>a+b,0),shot:pts?'me':red?'op':null};}
  const NORMAL={SPD:1,CR:1};
  // sideways drift on a normal green (forehand), measured where the bowl reaches depth ty (or where it stops)
  const memo=new Map();
  function curlAt(w,ty){const k=w.toFixed(3)+'|'+ty.toFixed(3);if(memo.has(k))return memo.get(k);const keepFX=FX;FX=null;
    const v0=Math.sqrt(2*D0*Math.max(w,1)),s={x:0,y:0,vx:0,vy:v0,turn:1};let dx=0,n=0;
    while(n++<4000){if(s.y>=ty){dx=s.x;break;}if(!step1(s,D0,1)){dx=s.x;break;}}
    FX=keepFX;memo.set(k,dx);return dx;}
  // where should I aim so that, on a normal green, the bowl stops at (tx,ty)? Two passes correct for the swing.
  const tmemo=new Map();
  function throwFor(tx,ty,turn,_s,J){J=J||90;const key=tx+'|'+ty+'|'+turn+'|'+J;if(tmemo.has(key))return {...tmemo.get(key)};
    if(ty>=DRIVE){// a drive: thrown hard through (tx, J); weight grows with how deep you drag
      const w=ty+12,dx=curlAt(w,J),th={bx:tx-turn*dx,w,turn,sweep:0,J,drive:1};tmemo.set(key,th);return {...th};}
    const w0=Math.hypot(tx,ty),dx=curlAt(w0,Math.min(ty,w0)),sx=tx-turn*dx;let th={bx:sx*J/Math.max(ty,1),w:w0,turn,sweep:0,J};
    // correct on a plain normal green until the stop lands on the target
    const keepFX=FX;for(let it=0;it<3;it++){const r=play([],th,NORMAL,false);const ex=tx-r.end[0],ey=ty-r.end[1];if(Math.abs(ex)<0.03&&Math.abs(ey)<0.03)break;
      th={...th,bx:th.bx+ex*J/Math.max(ty,1),w:th.w+ey};}FX=keepFX;
    tmemo.set(key,th);return {...th};}
  // ---- a full end: red bowls, then you, 4 each; you have the last bowl ----
  const RULES={easy:{rule:'draw',sharp:false},medium:{rule:'hit',sharp:false},hard:{rule:'hit',sharp:true},insane:{rule:'hit',sharp:true}};
  const STAR=0.8;
  // red: 'draw' = always draws to the jack; 'hit' = when you hold shot, fires at your shot bowl, else draws
  function redAim(stones,lv,k){const R0=RULES[lv]||RULES.easy,turn=k%2?-1:1,j=jackOf(stones);
    const mine=stones.filter(s=>s.team==='me').sort((a,b)=>dJ(a,j)-dJ(b,j)),op=stones.filter(s=>s.team==='op').map(s=>dJ(s,j));
    const holding=mine.length&&(!op.length||dJ(mine[0],j)<Math.min(...op));
    if(R0.rule==='hit'&&holding&&dJ(mine[0],j)<4){const t=mine[0];return {tx:+t.x.toFixed(2),ty:DRIVE+6,turn,kind:'hit',target:t.id,at:[t.x,t.y]};}
    return {tx:+j.x.toFixed(2),ty:+j.y.toFixed(2),turn,kind:'draw',at:[j.x,j.y]};}
  const dmemo=new WeakMap();
  function redThrow(aim,ice,sharp,J){let th=throwFor(aim.tx,aim.ty,aim.turn,0,J);
    if(!dmemo.has(ice))dmemo.set(ice,new Map());const dm=dmemo.get(ice),dk=aim.turn+'|'+aim.tx+'|'+aim.ty;if(sharp&&aim.kind==='draw'&&dm.has(dk))return {...dm.get(dk)};
    if(sharp&&aim.kind==='draw'){let best=null,bd=1e9;for(let dx=-2.5;dx<=2.501;dx+=0.625)for(let dy=-7.5;dy<=7.501;dy+=1.5){const t=throwFor(aim.tx+dx,aim.ty+dy,aim.turn,0,J),r=play([],t,ice,false);if(r.outMe)continue;const d=Math.hypot(r.end[0]-aim.at[0],r.end[1]-aim.at[1]);if(d<bd){bd=d;best=t;}}
      if(best)th=best;dm.set(dk,{...th});}
    else if(sharp&&aim.kind==='hit'){const r=play([],th,ice,true);let xa=null;for(const p of r.path){if(p[1]>=aim.at[1]){xa=p[0];break;}}if(xa!==null&&Math.abs(aim.at[1]-J)>0.01){/* aim line is set at the jack's depth; good enough near the head */}
      if(xa!==null){const miss=xa-aim.at[0];th=throwFor(aim.tx-miss,aim.ty,aim.turn,0,J);}}
    return th;}
  function endRun(p,lv,mv,ice,keep){let st=[{x:0,y:p.J,team:'jack',id:'j'}].concat((p.red||[]).map(s=>({...s})));const steps=[];let stars=0;const sharp=(RULES[lv]||RULES.easy).sharp,J=p.J;
    for(let k=0;k<4;k++){const aim=redAim(st,lv,k),th=redThrow(aim,ice,sharp,J);th.id='r'+k;th.team='op';const r=play(st,th,ice,keep);steps.push({who:'op',k,aim,th,r,before:st});st=r.stones;
      if(k>=mv.length)return {steps,stones:st,stars,next:k,done:false};
      const t=mv[k],tm=throwFor(t[0],t[1],t[2],0,J);tm.id='m'+k;const r2=play(st,tm,ice,keep);const spot=p.spots&&p.spots[k];let star=false;
      if(spot&&!r2.outMe){star=Math.hypot(r2.end[0]-spot[0],r2.end[1]-spot[1])<=STAR;if(star)stars++;}
      steps.push({who:'me',k,t,th:tm,r:r2,before:st,star});st=r2.stones;}
    return {steps,stones:st,stars,next:4,done:true};}
  return {DRIVE,TSPOT,end:endRun,redAim,redThrowX:redThrow,RULES,STAR,play,score,throwFor,curlAt,dJ,jackOf,R,RJ,HALF,BACK,D0,NORMAL};})();
module.exports=BW;
