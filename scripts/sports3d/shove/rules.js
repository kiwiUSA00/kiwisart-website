/* Shove: rules. Table shuffleboard. You and a rival take turns sliding four pucks each down a long table; the rival goes first, you go last.
   Only the side with the puck furthest down the table scores, and only its pucks that are ahead of the other side's best one:
   1, 2 or 3 by zone, 4 for a puck hanging over the far edge. A puck that stops short of the foul line, or leaves the table, is out.
   Each day's table has its own speed (how far a puck slides) and its own lean (it drifts to one side). The dashed line is for a standard table.
   x runs across the table, y runs down it. All the physics is here so the page and the test bots share it. */
const SH=(function(){
  const W=1.24,L=8,R=.13,FOUL=4.4,Z2=L-1.6,Z3=L-.7,HANG=L-.07,A0=1.6,START_Y=.55,STARTS=[-.34,0,.34],DT=1/240;
  const CFG={easy:{t:'Bar room',ends:2,f:[.86,1.14],fmin:.09,lean:.03,noise:[.2,.62],see:1},medium:{t:'Club night',ends:3,f:[.85,1.15],fmin:.08,lean:.06,noise:[.15,.46],see:1},
    hard:{t:'League final',ends:3,f:[.84,1.18],lean:.09,noise:[.11,.34],see:0},insane:{t:'World series',ends:4,f:[.8,1.22],lean:.12,noise:[.08,.25],see:0}};
  const NAMES=['Dusty','Marlow','Biscuit','Hank','Odessa','Reno','Tilly','Ace','Juniper','Wade'];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const gauss=r=>{let u=0;for(let i=0;i<6;i++)u+=r();return (u-3)/.7071;};
  function day(seed,lv){const C=CFG[lv],r=rng(seed*131+{easy:1,medium:2,hard:3,insane:4}[lv]);r();let f=C.f[0]+r()*(C.f[1]-C.f[0]);const fm=C.fmin||.04;if(Math.abs(f-1)<fm)f+=f<1?-fm:fm;let lean=(r()<.5?-1:1)*(C.lean*(.55+.45*r()));
    return {lv,C,seed,f:+f.toFixed(3),lean:+lean.toFixed(3),ends:C.ends,per:4,rival:{name:NAMES[Math.floor(r()*NAMES.length)]},ns:Math.floor(r()*1e9)};}
  const world=()=>({p:[],t:0});
  /* velocity that would stop a puck at (tx,ty) on a standard table */
  function launch(sx,tx,ty){const dx=tx-sx,dy=ty-START_Y,d=Math.max(.3,Math.hypot(dx,dy)),v=Math.sqrt(2*A0*d);return {vx:v*dx/d,vy:v*dy/d,d,v};}
  function shoot(w,who,sx,tx,ty){const l=launch(sx,tx,ty),p={x:sx,y:START_Y,vx:l.vx,vy:l.vy,who,on:true,fresh:true,sp:0};w.p.push(p);return p;}
  /* one physics step. Returns true while anything is moving. ev collects things worth a sound: {k:'hit'|'off', ...} */
  function step(D,w,ev){let moving=false;const a=A0*D.f,ps=w.p;
    for(const p of ps){if(!p.on)continue;const s=Math.hypot(p.vx,p.vy);if(s<.02){p.vx=p.vy=0;continue;}moving=true;const dec=Math.min(s,a*DT);p.vx-=p.vx/s*dec;p.vy-=p.vy/s*dec;p.vx+=D.lean*Math.min(1,s/1.2)*DT*3.2;p.x+=p.vx*DT;p.y+=p.vy*DT;p.sp+=s*DT;
      if(Math.abs(p.x)>W/2||p.y>L||p.y<-.2){p.on=false;p.off=p.y>L?'end':'side';if(ev)ev.push({k:'off',p});}}
    for(let i=0;i<ps.length;i++){const A=ps[i];if(!A.on)continue;for(let j=i+1;j<ps.length;j++){const B=ps[j];if(!B.on)continue;const dx=B.x-A.x,dy=B.y-A.y,d2=dx*dx+dy*dy;if(d2>=4*R*R||d2===0)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,rel=(B.vx-A.vx)*nx+(B.vy-A.vy)*ny,ov=(2*R-d)/2;A.x-=nx*ov;A.y-=ny*ov;B.x+=nx*ov;B.y+=ny*ov;
        if(rel<0){const jv=-(1+.9)*rel/2;A.vx-=jv*nx;A.vy-=jv*ny;B.vx+=jv*nx;B.vy+=jv*ny;if(ev)ev.push({k:'hit',v:-rel,x:(A.x+B.x)/2,y:(A.y+B.y)/2});}}}
    w.t+=DT;return moving;}
  /* after everything has stopped: a puck short of the foul line is taken off */
  function settle(w){const out=[];for(const p of w.p){if(p.on&&p.y<FOUL){p.on=false;p.off='short';out.push(p);}p.fresh=false;}return out;}
  function run(D,w){let n=0;while(step(D,w,null)&&n++<6000);return settle(w);}
  const zone=p=>p.y>=HANG?4:p.y>=Z3?3:p.y>=Z2?2:1;
  /* score what is on the table right now */
  function score(w){const on=w.p.filter(p=>p.on&&p.y>=FOUL),best=who=>on.filter(p=>p.who===who).reduce((m,p)=>Math.max(m,p.y),-1),bm=best(0),br=best(1);if(bm<0&&br<0)return {who:-1,pts:0,list:[]};const who=bm>br?0:1,lim=who===0?br:bm,list=on.filter(p=>p.who===who&&p.y>lim);return {who,pts:list.reduce((s,p)=>s+zone(p),0),list};}
  const diff=(w,who)=>{const s=score(w);return s.who<0?0:(s.who===who?s.pts:-s.pts);};
  /* the rival: try a grid of shots on the real table, keep the one that leaves it best off, then miss by a little */
  function rivalPick(D,w,shotNo){const r=rng(D.ns+shotNo*7919);let best=null;const left=D.per*2-w.p.length;/* pucks still to come, mine included */
    for(const sx of STARTS)for(let i=0;i<7;i++){const tx=-.45+i*.15;for(let k=0;k<12;k++){const ty=FOUL+.45+k*.34;const c={p:w.p.map(p=>Object.assign({},p)),t:0};shoot(c,1,sx,tx,ty);run(D,c);let v=diff(c,1)*10;const me=c.p[c.p.length-1];if(me.on)v+=me.y*.6-Math.abs(me.x)*.8;else v-=4;/* a puck near the very edge is easy to knock off or overshoot */if(me.on&&me.y>Z3+.45)v-=1.5;v+=r()*.2;if(!best||v>best.v)best={v,sx,tx,ty};}}
    const C=D.C;return {sx:best.sx,tx:best.tx+gauss(r)*C.noise[0],ty:best.ty+gauss(r)*C.noise[1],plan:best};}
  return {W,L,R,FOUL,Z2,Z3,HANG,A0,START_Y,STARTS,DT,CFG,day,world,launch,shoot,step,settle,run,score,zone,diff,rivalPick,rng,gauss};
})();
if(typeof module!=='undefined')module.exports=SH;
