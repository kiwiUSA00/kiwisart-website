/* Spare: rules and physics. Pure functions, used by the page and by the checks run in node.
   Lane coordinates in metres: x across (0 = centre, + right), y down the lane from the foul line. */
const SP=(function(){
  const HALF=.533,LEN=18.29,RB=.109,RP=.06,MB=6.8,MP=1.55,BOARD=HALF*2/39;
  const PINS=[];for(let r=0;r<4;r++)for(let i=0;i<=r;i++)PINS.push([(i-r/2)*.3048,LEN+r*.264]);     // pin 1 first, 7-8-9-10 on the back row
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  /* the day's lane: how far the oil runs, how slick it is, and which side has dried out */
  function lane(seed,lv){const R=rng(seed*7+{easy:1,medium:2,hard:3,insane:4}[lv]);R();const k={easy:.55,medium:.8,hard:1,insane:1.15}[lv];
    return {oil:11.5+(R()*2-1)*2.6*k,slick:.05+R()*.05,dry:.19+R()*.07*k,side:R()<.5?-1:1,burn:(lv==='easy'?0:.25+R()*.45)*k};}
  /* grip under the ball: low on the oil, high past it; one side of the lane has less oil (the "burn") */
  function grip(L,x,y){const edge=1+.35*Math.min(1,Math.abs(x)/HALF);let oilEnd=L.oil-(x*L.side>0?L.burn*3.2*Math.min(1,Math.abs(x)/.3):0);
    const t=Math.max(0,Math.min(1,(y-oilEnd+.6)/1.2));return (L.slick+(L.dry-L.slick)*t)*edge;}
  /* one ball. T: {x0 (m), aim (m across at the arrows, 4.57 m down), v (m/s), hook (-2..2, + curves right)}.
     standing: array of 10 booleans. Returns {path:[[x,y]...], frames:[...], down:[...], left:[...], gutter, brk} */
  function roll(L,T,standing,rec){const dt=1/240,ang=Math.atan2(T.aim-T.x0,4.57);let b={x:T.x0,y:0,vx:Math.sin(ang)*T.v,vy:Math.cos(ang)*T.v,dead:false},rev=T.hook*1.0,brk=null;
    const pins=PINS.map((p,i)=>({x:p[0],y:p[1],vx:0,vy:0,up:!!standing[i],on:!!standing[i],i,t:0}));const path=[],frames=[];let t=0,gutter=false,hitAny=false,still=0;
    const out=p=>p.y>LEN+1.25||Math.abs(p.x)>HALF+.12||p.y<LEN-1.2;
    for(let n=0;n<240*14;n++){t+=dt;
      if(!b.dead){if(!gutter&&b.y<LEN+.9){const g=grip(L,b.x,b.y);if(rev){const a=rev*g*1.55*(8/Math.max(5,T.v));b.vx+=a*dt;if(!brk&&g>L.slick*1.6&&Math.abs(rev)>.01)brk=[b.x,b.y];rev*=1-g*.30*dt;}b.vy-=g*.55*dt;}
        b.x+=b.vx*dt;b.y+=b.vy*dt;
        if(!gutter&&Math.abs(b.x)>HALF-.02&&b.y<LEN+.7){gutter=true;b.x=Math.sign(b.x)*(HALF+.09);b.vx=0;}
        if(b.y>LEN+1.35||b.vy<.3)b.dead=true;}
      for(const p of pins){if(!p.on)continue;
        if(!b.dead&&!gutter){const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy),R0=RB+(p.up?RP:RP*1.25);if(d<R0&&d>1e-6){const nx=dx/d,ny=dy/d,rv=(p.vx-b.vx)*nx+(p.vy-b.vy)*ny;if(rv<0){const j=-(1+.72)*rv/(1/MB+1/MP);b.vx-=j/MB*nx;b.vy-=j/MB*ny;p.vx+=j/MP*nx;p.vy+=j/MP*ny;p.up=false;hitAny=true;}const o=R0-d;p.x+=nx*o;p.y+=ny*o;}}
        if(p.vx||p.vy){const s=Math.hypot(p.vx,p.vy),dec=3.4*dt;if(s<=dec){p.vx=p.vy=0;}else{p.vx*=1-dec/s;p.vy*=1-dec/s;}p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.up)p.t+=dt;if(out(p)){p.on=false;p.up=false;}
          else if(Math.abs(p.x)>HALF+.02&&p.y<LEN+1.1){p.vx*=-.35;p.x=Math.sign(p.x)*(HALF+.02);}}}
      for(let i=0;i<10;i++){const p=pins[i];if(!p.on)continue;for(let k=i+1;k<10;k++){const q=pins[k];if(!q.on)continue;if(!(p.vx||p.vy||q.vx||q.vy))continue;const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy),R0=(p.up?RP:RP*1.25)+(q.up?RP:RP*1.25);
          if(d<R0&&d>1e-6){const nx=dx/d,ny=dy/d,rv=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny;if(rv<0){const j=-(1+.62)*rv/2;p.vx-=j*nx;p.vy-=j*ny;q.vx+=j*nx;q.vy+=j*ny;if(-rv>.55){p.up=false;q.up=false;}}const o=(R0-d)/2;p.x-=nx*o;p.y-=ny*o;q.x+=nx*o;q.y+=ny*o;}}}
      if(n%4===0){path.push([b.x,b.y]);if(rec)frames.push({b:[b.x,b.y,b.dead?1:0],p:pins.map(p=>[p.x,p.y,p.up?1:0,p.on?1:0,p.vx,p.vy])});}
      const moving=pins.some(p=>p.on&&(p.vx||p.vy));if(b.dead&&!moving){if(++still>60)break;}else still=0;}
    const left=pins.map(p=>p.up),down=pins.map((p,i)=>!!standing[i]&&!p.up);
    return {path,frames,down,left,gutter,brk,made:!left.some(Boolean),n:down.filter(Boolean).length};}
  /* the line a ball would take on a standard lane (average oil, no dry side): what the dashed arc on the lane shows */
  const PLAIN={oil:11.5,slick:.075,dry:.225,side:1,burn:0};
  function arc(T){return roll(PLAIN,T,[0,0,0,0,0,0,0,0,0,0]).path.filter(p=>p[1]<=LEN+.5&&Math.abs(p[0])<=HALF+.1);}
  /* leaves: what is still standing after the first ball */
  const LEAVES={easy:[[7],[10],[1],[3],[2],[6],[4],[1,2],[1,3],[3,6],[2,4],[6,10],[4,7],[5]],
    medium:[[3,10],[2,7],[1,2,4],[1,3,6],[3,6,10],[2,4,7],[1,2,5],[1,3,5],[6,9,10],[4,7,8],[2,5],[3,5],[2,8],[3,9],[5,8],[5,9]],
    hard:[[3,10],[2,7],[5,7],[5,10],[1,2,4,7],[1,3,6,10],[2,4,5],[3,5,6],[1,2,8],[1,3,9],[2,4,5,8],[3,5,6,9],[4,5],[5,6],[2,7,8],[3,9,10]],
    insane:[[5,7],[5,10],[4,5],[5,6],[2,7,8],[3,9,10],[4,7,9],[6,8,10],[2,4,5,8],[3,5,6,9],[1,2,4,10],[1,3,6,7],[4,9],[6,8],[1,2,10],[1,3,7]]};
  const NAMES={'3,10':'Baby split','2,7':'Baby split','5,7':'Kresge','5,10':'Kresge','4,5':'Fit split','5,6':'Fit split','4,9':'Split','6,8':'Split','1,2,4,7':'The fence','1,3,6,10':'The fence','1,2,4':'Left side','1,3,6':'Right side','2,4,5,8':'Bucket','3,5,6,9':'Bucket','1,2,4,10':'Washout','1,3,6,7':'Washout','4,7,9':'Split','6,8,10':'Split'};
  const CFG={easy:{n:5,need:4,show:1},medium:{n:6,need:4,show:.5},hard:{n:6,need:4,show:0},insane:{n:7,need:5,show:0}};
  function day(seed,lv){const R=rng(seed*13+{easy:5,medium:6,hard:7,insane:8}[lv]);R();const pool=LEAVES[lv].slice(),out=[];while(out.length<CFG[lv].n){const i=Math.floor(R()*pool.length);out.push(pool.splice(i,1)[0]);}
    return {lane:lane(seed,lv),leaves:out.map(l=>{const s=Array(10).fill(false);l.forEach(p=>s[p-1]=true);return {pins:l,standing:s,name:NAMES[l.join(',')]||(l.length===1?l[0]+' pin':l.join('-'))};}),cfg:CFG[lv]};}
  /* best throw found on a grid: used for "Show me", for par, and for the fairness check */
  function solve(L,standing,fine){let best=null;const xs=fine?39:20,as=fine?25:13;
    for(const hook of [0,1,-1,2,-2])for(const v of [7.4,6.2,8.6])for(let i=0;i<xs;i++){const x0=-HALF+RB+.03+(i/(xs-1))*(2*(HALF-RB-.03));for(let k=0;k<as;k++){const aim=-HALF+.06+(k/(as-1))*(2*HALF-.12);
        const r=roll(L,{x0,aim,v,hook},standing);const left=r.left.filter(Boolean).length;if(!best||left<best.left){best={x0,aim,v,hook,left};if(!left)return best;}}}
    return best;}
  return {HALF,LEN,RB,RP,BOARD,PINS,rng,lane,grip,roll,arc,PLAIN,LEAVES,CFG,day,solve};
})();
if(typeof module!=='undefined')module.exports=SP;
