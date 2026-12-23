/* Coil: rules. Snake, remade as a race. You and today's rival share one garden: first to the target number of apples wins.
   Hit a wall, a rock or any snake and you lose two apples, shrink back to a hatchling and start again from your corner.
   Cells are numbered y*W+x, with y up the screen. */
const CO=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const CFG={easy:{t:'Meadow · first to 12',W:9,H:12,obs:0,sps:4.0,target:12,err:.45},medium:{t:'Orchard · first to 16',W:10,H:13,obs:5,sps:4.7,target:16,err:.32},hard:{t:'Rockery · first to 20',W:11,H:14,obs:9,sps:5.4,target:20,err:.2},insane:{t:'Thicket · first to 25',W:12,H:15,obs:14,sps:6.2,target:25,err:.1}};
  const NAMES=['Sid','Monty','Asp','Hiss','Viper','Fang','Slink','Noodle','Ziggy','Basil'],DX=[1,0,-1,0],DY=[0,1,0,-1],LOSS=2;
  function day(seed,lv){const C=CFG[lv],W=C.W,H=C.H,r=rng(seed*47+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const cx=Math.floor(W/2),home=[[cx,2,1],[W-1-cx,H-3,3]],rock=new Set();
    const nearHome=(x,y)=>home.some(h=>Math.abs(x-h[0])<=1&&(h[2]===1?y<=4:y>=H-5));
    for(let tries=0;tries<60;tries++){rock.clear();while(rock.size<C.obs){const x=1+Math.floor(r()*(W-2)),y=1+Math.floor(r()*(H-2));if(nearHome(x,y))continue;rock.add(y*W+x);}
      /* every free cell must be reachable, and no free cell may be a dead-end pocket */
      const free=[];for(let c=0;c<W*H;c++)if(!rock.has(c))free.push(c);const seen=new Set([free[0]]),q=[free[0]];let ok=true;for(let h=0;h<q.length;h++){const c=q[h],x=c%W,y=(c-x)/W;let deg=0;for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=H||rock.has(b*W+a))continue;deg++;const n=b*W+a;if(!seen.has(n)){seen.add(n);q.push(n);}}if(deg<2)ok=false;}
      if(ok&&seen.size===free.length)break;}
    const order=[];for(let i=0;i<600;i++)order.push(Math.floor(r()*W*H));return {lv,C,seed,W,H,rock,home,order,name:NAMES[Math.floor(r()*NAMES.length)],target:C.target};}
  function spawnCells(D,w){const h=D.home[w],dy=h[2]===1?-1:1;return [h[1]*D.W+h[0],(h[1]+dy)*D.W+h[0],(h[1]+2*dy)*D.W+h[0]];}
  function start(D){const st={t:0,ai:0,apples:[],s:[0,1].map(w=>({cells:spawnCells(D,w),prev:null,dir:D.home[w][2],q:[],score:0,dead:0,grow:0,ate:-9,crashes:0})),r:rng(D.seed*71+5),over:false,win:-1};st.r();st.s.forEach(s=>s.prev=s.cells.slice());fill(D,st);return st;}
  function occupied(D,st){const o=new Set(D.rock);st.s.forEach(s=>s.cells.forEach(c=>o.add(c)));st.apples.forEach(c=>o.add(c));return o;}
  function fill(D,st){while(st.apples.length<2){const o=occupied(D,st);let c=-1;for(let k=0;k<D.order.length;k++){const v=D.order[(st.ai+k)%D.order.length];if(!o.has(v)){c=v;st.ai=(st.ai+k+1)%D.order.length;break;}}if(c<0)break;st.apples.push(c);}}
  const nxt=(D,c,d)=>{const x=c%D.W+DX[d],y=Math.floor(c/D.W)+DY[d];return x<0||y<0||x>=D.W||y>=D.H?-1:y*D.W+x;};
  /* the rival's choice of direction: the shortest safe way to an apple, with the odd wrong turn */
  function think(D,st,w){const s=st.s[w],o=new Set(D.rock);st.s.forEach(q=>q.cells.forEach(c=>o.add(c)));const head=s.cells[0],opt=[0,1,2,3].filter(d=>d!==(s.dir+2)%4&&nxt(D,head,d)>=0&&!o.has(nxt(D,head,d)));if(!opt.length)return s.dir;
    const other=st.s[1-w];if(other.cells.length){const oh=other.cells[0];const safer=opt.filter(d=>{const n=nxt(D,head,d);return ![0,1,2,3].some(e=>nxt(D,oh,e)===n);});if(safer.length&&safer.length<opt.length&&st.r()>D.C.err)opt.splice(0,opt.length,...safer);}
    if(st.r()<D.C.err)return opt[Math.floor(st.r()*opt.length)];
    const dist=new Map(),q=[];st.apples.forEach(a=>{dist.set(a,0);q.push(a);});for(let h=0;h<q.length;h++){const c=q[h];for(let d=0;d<4;d++){const n=nxt(D,c,d);if(n<0||o.has(n)||dist.has(n))continue;dist.set(n,dist.get(c)+1);q.push(n);}}
    let best=-1,bd=1e9;opt.forEach(d=>{const n=nxt(D,head,d),v=dist.has(n)?dist.get(n):1e6;if(v<bd){bd=v;best=d;}});if(bd<1e6)return best;
    let ba=-1;opt.forEach(d=>{const s0=nxt(D,head,d),seen=new Set([s0]),qq=[s0];for(let h=0;h<qq.length&&qq.length<80;h++)for(let e=0;e<4;e++){const n=nxt(D,qq[h],e);if(n>=0&&!o.has(n)&&!seen.has(n)){seen.add(n);qq.push(n);}}if(qq.length>ba){ba=qq.length;best=d;}});return best;}
  /* one step of the garden. The player's queued turns are in st.s[0].q. Returns the events of the step. */
  function step(D,st){const ev=[];if(st.over)return ev;st.t++;const S=st.s;
    S.forEach((s,w)=>{s.prev=s.cells.slice();if(s.dead>0){s.dead--;if(s.dead===0){const sc=spawnCells(D,w),o=occupied(D,st);if(sc.some(c=>o.has(c)))s.dead=1;else{s.cells=sc;s.prev=sc.slice();s.dir=D.home[w][2];s.q=[];s.grow=0;s.fresh=true;ev.push({k:'spawn',w});}}}});
    const mv=S.map((s,w)=>{if(!s.cells.length||s.fresh){s.fresh=false;return -2;}if(w===0){while(s.q.length){const d=s.q.shift();if(d!==(s.dir+2)%4&&d!==s.dir){s.dir=d;break;}}}else s.dir=think(D,st,w);return nxt(D,s.cells[0],s.dir);});
    const blocked=new Set(D.rock);S.forEach((s,w)=>s.cells.forEach((c,i)=>{if(i<s.cells.length-1||s.grow>0||mv[w]===-2)blocked.add(c);}));
    const crash=S.map((s,w)=>mv[w]!==-2&&(mv[w]<0||blocked.has(mv[w])));if(mv[0]>=0&&mv[0]===mv[1]){crash[0]=crash[1]=true;}
    S.forEach((s,w)=>{if(mv[w]===-2)return;if(crash[w]){ev.push({k:'crash',w,c:s.cells[0],lost:Math.min(LOSS,s.score)});s.score=Math.max(0,s.score-LOSS);s.cells=[];s.prev=[];s.dead=Math.round(D.C.sps*1.1);s.crashes++;return;}
      s.cells.unshift(mv[w]);if(s.grow>0)s.grow--;else s.cells.pop();const ai=st.apples.indexOf(mv[w]);if(ai>=0){st.apples.splice(ai,1);s.score++;s.grow++;s.ate=st.t;ev.push({k:'eat',w,c:mv[w]});}});
    fill(D,st);const a=S[0].score,b=S[1].score;if(a>=D.target||b>=D.target){st.over=true;st.win=a===b?-1:a>b?0:1;ev.push({k:'win',w:st.win});}return ev;}
  /* a stand-in player for testing: the rival's own brain with a chosen rate of wrong turns */
  function sim(D,err){const st=start(D),e0=D.C.err;let n=0;while(!st.over&&n<6000){n++;const s=st.s[0];if(s.cells.length){D.C.err=err;const d=think(D,st,0);D.C.err=e0;if(d!==s.dir)s.q=[d];}step(D,st);}return {win:st.win,ticks:n,a:st.s[0].score,b:st.s[1].score,cr:[st.s[0].crashes,st.s[1].crashes]};}
  return {CFG,DX,DY,LOSS,day,start,step,think,nxt,sim,rng};
})();
if(typeof module!=='undefined')module.exports=CO;
