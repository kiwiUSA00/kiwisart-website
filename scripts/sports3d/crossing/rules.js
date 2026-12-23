/* Crossing: rules. One long walk home for a kiwi: roads, mobs of sheep, a railroad, rivers of driftwood and stepping stones that sink.
   The day's traffic is the same for everyone and repeats, so its rhythm can be learned. Every strip of grass is a checkpoint.
   Grubs sit in awkward places: each one eaten takes time off.
   Units are cells: x across (0..W), rows counted up from the start. A lane's things sit at ((off + dir*speed*t) mod P) - pad. */
const CR=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const W=9,PEN=3,GRUB=2,mod=(a,b)=>((a%b)+b)%b;
  /* blocks: R road, S sheep, X railway, V river, T stepping stones; the number is how many rows */
  const CFG={easy:{t:'Paddock walk',B:['R3','S2','R3','T2'],sp:1.0,grubs:5},medium:{t:'Back road',B:['R3','V2','X1','S2','R4','T2'],sp:1.12,grubs:7},hard:{t:'High country',B:['R4','V3','X1','R3','T3','S2','X1','V3'],sp:1.28,grubs:9},insane:{t:'The long way home',B:['R5','V4','X2','S3','T3','R5','V4','X1'],sp:1.45,grubs:12}};
  const NAMES=['Tui','Weka','Pukeko','Kea','Moa','Kaka','Takahe','Ruru','Pipi','Huia'],KIND={R:'road',S:'sheep',X:'rail',V:'river',T:'stones'};
  function build(seed,lv,salt){const C=CFG[lv],r=rng(seed*61+{easy:1,medium:2,hard:3,insane:4}[lv]+salt*977);r();const rows=[{k:'grass'}];let dir=r()<.5?1:-1,prevStones=null;
    const lane=(k)=>{dir=-dir;const obj=[];let x=0,sp,pad=3,P;
      if(k==='road'){sp=(1.3+r()*1.9)*C.sp;const n=2+Math.floor(r()*2);for(let i=0;i<n;i++){const len=r()<.25?2.6:1.5;obj.push({off:x,len,c:Math.floor(r()*6)});x+=len+2.6+r()*2.4;}P=Math.max(W+6,x);}
      else if(k==='sheep'){sp=(.55+r()*.5)*C.sp;const n=4+Math.floor(r()*2);for(let i=0;i<n;i++){obj.push({off:x,len:.9,c:Math.floor(r()*6)});x+=.9+(r()<.3?.25:1.5+r()*1.6);}P=Math.max(W+6,x+1.5);}
      else if(k==='rail'){sp=(8+r()*2.5)*Math.sqrt(C.sp);const len=11;pad=len+1;obj.push({off:r()*30,len,c:Math.floor(r()*6)});P=Math.max(pad+W+6,sp*(6+r()*3));}
      else if(k==='river'){sp=(.8+r()*1.1)*C.sp;const n=2+Math.floor(r()*2);for(let i=0;i<n;i++){const len=2.4+r()*1.6;obj.push({off:x,len:+len.toFixed(2),c:Math.floor(r()*6)});x+=len+1.3+r()*1.5;}P=Math.max(W+6,x);}
      else{/* stones: fixed, each sinks for part of its cycle. Always at least one stone within a step of one in the row before. */
        const per=(3.4+r()*1.4)/Math.sqrt(C.sp),cols=[];for(let c=0;c<W;c++)if(r()<.58)cols.push(c);const need=prevStones||[Math.floor(W/2)];if(!cols.some(c=>need.some(q=>Math.abs(q-c)<=1)))cols.push(need[Math.floor(r()*need.length)]);cols.sort((a,b)=>a-b);
        cols.forEach(c=>obj.push({x:c,ph:+(r()*per).toFixed(2),c:Math.floor(r()*6)}));prevStones=cols;return {k,dir:0,sp:0,per:+per.toFixed(2),up:.64,obj};}
      prevStones=null;return {k,dir,sp:+sp.toFixed(2),P:+P.toFixed(2),pad,obj};};
    C.B.forEach(b=>{const k=KIND[b[0]],n=+b.slice(1);prevStones=null;for(let i=0;i<n;i++)rows.push(lane(k));rows.push({k:'grass'});});rows[rows.length-1].goal=true;
    const D={lv,C,seed,rows,top:rows.length-1,W,cps:rows.filter(q=>q.k==='grass').length-1,grubs:[]};
    /* grubs: on the tarmac, between the rails, on a log or on a stone */
    const cand=[];rows.forEach((L,row)=>{if(L.k==='grass')return;if(L.k==='river')L.obj.forEach((o,oi)=>cand.push({row,o:oi,dx:+(.3+r()*(o.len-1.6)).toFixed(2)}));else if(L.k==='stones')L.obj.forEach(o=>cand.push({row,x:o.x}));else for(let c=0;c<W;c++)cand.push({row,x:c});});
    for(let i=cand.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[cand[i],cand[j]]=[cand[j],cand[i]];}const used={};for(const g of cand){if(D.grubs.length>=C.grubs)break;if((used[g.row]||0)>=1)continue;used[g.row]=1;D.grubs.push(g);}D.grubs.sort((a,b)=>a.row-b.row);return D;}
  const ox=(L,o,t)=>mod(o.off+L.dir*L.sp*t,L.P)-L.pad;
  /* how a stone sits at time t: >0 seconds of standing left, <=0 it is under */
  const stoneLeft=(L,o,t)=>L.per*L.up-mod(t+o.ph,L.per);
  /* what is under the kiwi at row, x and time t: 'ok', or what got it */
  function at(D,row,fx,t){const L=D.rows[row];if(L.k==='grass')return 'ok';const a=fx+.2,b=fx+.8;
    if(L.k==='road'||L.k==='sheep'||L.k==='rail'){for(const o of L.obj){const x=ox(L,o,t);if(a<x+o.len&&b>x)return L.k==='road'?'car':L.k==='sheep'?'sheep':'train';}return 'ok';}
    if(L.k==='stones'){const c=Math.round(fx);for(const o of L.obj)if(o.x===c)return stoneLeft(L,o,t)>0?'ok':'water';return 'water';}
    if(fx<-.35||fx>W-.65)return 'off';for(const o of L.obj){const x=ox(L,o,t);if(a>=x-.12&&b<=x+o.len+.12)return 'ok';}return 'water';}
  /* is a train about to cross, or crossing? */
  function railBusy(L,t,ahead){for(let u=0;u<=ahead;u+=.1){const x=ox(L,L.obj[0],t+u);if(x<W+.5&&x+L.obj[0].len>-.5)return true;}return false;}
  function start(D){return {row:0,fx:Math.floor(W/2),t:0,deaths:0,cp:{row:0,fx:Math.floor(W/2),n:0},got:[],over:false};}
  function home(st){st.row=st.cp.row;st.fx=st.cp.fx;}
  function eat(D,st){let n=0;D.grubs.forEach((g,i)=>{if(g.row!==st.row||st.got.includes(i))return;const L=D.rows[g.row],gx=g.o!=null?ox(L,L.obj[g.o],st.t)+g.dx:g.x;if(Math.abs(gx-st.fx)<.62){st.got.push(i);n++;}});return n;}
  /* time passes: logs carry the kiwi. Returns what got it if it has just come to grief, else '' */
  function step(D,st,dt){if(st.over)return '';st.t+=dt;const L=D.rows[st.row];if(L.k==='river')st.fx+=L.dir*L.sp*dt;const s=at(D,st.row,st.fx,st.t);if(s!=='ok'){st.deaths++;home(st);return s;}return '';}
  /* hop: 0 right, 1 up, 2 left, 3 down. Returns {moved, die, cp (new checkpoint), ate, win} */
  function hop(D,st,d){if(st.over)return {};let row=st.row,fx=st.fx;if(d===1)row++;else if(d===3)row--;else fx+=d===0?1:-1;if(row<0||row>D.top)return {};if(D.rows[row].k!=='river'){fx=Math.round(fx);if(fx<0||fx>W-1)return {};}
    st.row=row;st.fx=fx;const s=at(D,row,fx,st.t);if(s!=='ok'){st.deaths++;home(st);return {moved:true,die:s};}const out={moved:true,ate:eat(D,st)};
    if(row===D.top){st.over=true;out.win=true;return out;}if(D.rows[row].k==='grass'&&row>st.cp.row){st.cp={row,fx,n:st.cp.n+1};out.cp=true;}return out;}
  const score=(st,t)=>Math.max(1,t+st.deaths*PEN-st.got.length*GRUB);
  /* a careful robot: hops forward when the landing spot stays safe, sidesteps when it is about to be hit. It ignores grubs. */
  function safeFor(D,row,fx,t,dur){const L=D.rows[row];for(let u=0;u<=dur+1e-6;u+=.05){const x=L.k==='river'?fx+L.dir*L.sp*u:fx;if(at(D,row,x,t+u)!=='ok')return false;}return true;}
  function bot(D,gap){const st=start(D);let cool=0,n=0;while(!st.over&&st.t<600&&st.deaths<60){const dt=.05;const died=step(D,st,dt);n++;if(died){cool=.4;continue;}cool-=dt;if(cool>0)continue;const L=D.rows[st.row],up=st.row+1,wet=k=>k==='river'||k==='stones',tryHop=(d,dur)=>{let row=st.row,fx=st.fx;if(d===1)row++;else if(d===3)row--;else fx+=d===0?1:-1;if(row<0||row>D.top)return false;if(D.rows[row].k!=='river'){fx=Math.round(fx);if(fx<0||fx>W-1)return false;}return safeFor(D,row,fx,st.t,dur);};
      if(tryHop(1,wet(D.rows[up].k)?.7:.55)){hop(D,st,1);cool=gap;continue;}
      if(!safeFor(D,st.row,st.fx,st.t,.5)){for(const d of [0,2,3]){if(tryHop(d,.6)){hop(D,st,d);cool=gap;break;}}continue;}
      if(wet(L.k)||wet(D.rows[up].k)){const d=((n>>5)&1)?0:2;if(((n>>3)&1)&&tryHop(d,.6)){hop(D,st,d);cool=gap;}}}
    return {t:st.t+st.deaths*PEN,deaths:st.deaths,ok:st.over};}
  /* the day: a course the robot can walk, and a rival time set from the robot's */
  function day(seed,lv){let D=null,b=null;const cap={easy:16,medium:24,hard:36,insane:50}[lv];for(let salt=0;salt<40;salt++){const D2=build(seed,lv,salt),b2=bot(D2,.2);if(!b||(b2.ok&&b2.t<b.t)){D=D2;b=b2;}if(b2.ok&&b2.deaths<=1&&b2.t<=cap)break;}const r=rng(seed*7+lv.length);r();D.rival={name:NAMES[Math.floor(r()*NAMES.length)],time:+(Math.max(6,b.t)*1.7+4).toFixed(1)};D.botT=b.t;D.botOk=b.ok;D.botDeaths=b.deaths;return D;}
  return {W,PEN,GRUB,CFG,day,start,step,hop,at,ox,stoneLeft,railBusy,score,bot,rng};
})();
if(typeof module!=='undefined')module.exports=CR;
