/* Crossing: rules. Hop across the road and the river. The day's traffic is the same for everyone and repeats, so its rhythm can be learned.
   Units are cells: x across (0..W), rows counted up from the start. A lane's cars or logs sit at ((off + dir*speed*t) mod P) - 3. */
const CR=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const W=9,PEN=3,mod=(a,b)=>((a%b)+b)%b;
  const CFG={easy:{t:'Lane · 3 crossings',road:4,river:0,k:3,sp:1.0},medium:{t:'Avenue · 3 crossings',road:3,river:2,k:3,sp:1.15},hard:{t:'Highway · 3 crossings',road:4,river:3,k:3,sp:1.35},insane:{t:'Rush hour · 4 crossings',road:5,river:4,k:4,sp:1.6}};
  const NAMES=['Tui','Weka','Pukeko','Kea','Moa','Kaka','Takahe','Ruru','Pipi','Huia'].map(n=>n.replace('?',''));
  function build(seed,lv,salt){const C=CFG[lv],r=rng(seed*61+{easy:1,medium:2,hard:3,insane:4}[lv]+salt*977);r();const rows=[{k:'grass'}];let dir=r()<.5?1:-1;
    const lane=(k)=>{dir=-dir;const sp=(k==='road'?1.3+r()*1.9:.8+r()*1.1)*C.sp,obj=[];let x=0;const n=k==='road'?2+Math.floor(r()*2):2+Math.floor(r()*2);for(let i=0;i<n;i++){const len=k==='road'?(r()<.25?2.6:1.5):2.4+r()*1.6;obj.push({off:x,len:+len.toFixed(2),c:Math.floor(r()*6)});x+=len+(k==='road'?2.6+r()*2.4:1.3+r()*1.5);}return {k,dir,sp:+sp.toFixed(2),P:+Math.max(W+6,x).toFixed(2),obj};};
    for(let i=0;i<C.road;i++)rows.push(lane('road'));if(C.river){rows.push({k:'grass'});for(let i=0;i<C.river;i++)rows.push(lane('river'));}rows.push({k:'grass',goal:true});return {lv,C,seed,rows,top:rows.length-1,W};}
  const ox=(L,o,t)=>mod(o.off+L.dir*L.sp*t,L.P)-3;
  /* what is under the kiwi at row, x and time t: 'ok', 'car', 'water' or 'off' (carried off the side) */
  function at(D,row,fx,t){const L=D.rows[row];if(L.k==='grass')return 'ok';const a=fx+.2,b=fx+.8;if(L.k==='road'){for(const o of L.obj){const x=ox(L,o,t);if(a<x+o.len&&b>x)return 'car';}return 'ok';}
    if(fx<-.35||fx>W-.65)return 'off';for(const o of L.obj){const x=ox(L,o,t);if(a>=x-.12&&b<=x+o.len+.12)return 'ok';}return 'water';}
  function start(D){return {row:0,fx:Math.floor(W/2),t:0,deaths:0,done:0,over:false};}
  function home(st){st.row=0;st.fx=Math.floor(W/2);}
  /* time passes: logs carry the kiwi. Returns 'car', 'water', 'off' if it has just died, else '' */
  function step(D,st,dt){if(st.over)return '';st.t+=dt;const L=D.rows[st.row];if(L.k==='river')st.fx+=L.dir*L.sp*dt;const s=at(D,st.row,st.fx,st.t);if(s!=='ok'){st.deaths++;home(st);return s;}return '';}
  /* hop: 0 right, 1 up, 2 left, 3 down. Returns {moved, die, home (reached the far side), win} */
  function hop(D,st,d){if(st.over)return {};let row=st.row,fx=st.fx;if(d===1)row++;else if(d===3)row--;else fx+=d===0?1:-1;if(row<0||row>D.top)return {};if(D.rows[row].k!=='river'){fx=Math.round(fx);if(fx<0||fx>W-1)return {};}
    st.row=row;st.fx=fx;const s=at(D,row,fx,st.t);if(s!=='ok'){st.deaths++;home(st);return {moved:true,die:s};}if(row===D.top){st.done++;if(st.done>=D.C.k){st.over=true;return {moved:true,home:true,win:true};}home(st);return {moved:true,home:true};}return {moved:true};}
  /* a careful robot: hops forward when the landing spot stays safe, sidesteps when it is about to be hit */
  function safeFor(D,row,fx,t,dur){const L=D.rows[row];for(let u=0;u<=dur+1e-6;u+=.05){const x=L.k==='river'?fx+L.dir*L.sp*u:fx;if(at(D,row,x,t+u)!=='ok')return false;}return true;}
  function bot(D,gap){const st=start(D);let cool=0,n=0;while(!st.over&&st.t<240&&st.deaths<40){const dt=.05;const died=step(D,st,dt);n++;if(died){cool=.4;continue;}cool-=dt;if(cool>0)continue;const L=D.rows[st.row],up=st.row+1,tryHop=(d,dur)=>{let row=st.row,fx=st.fx;if(d===1)row++;else if(d===3)row--;else fx+=d===0?1:-1;if(row<0||row>D.top)return false;if(D.rows[row].k!=='river'){fx=Math.round(fx);if(fx<0||fx>W-1)return false;}return safeFor(D,row,fx,st.t,dur);};
      if(tryHop(1,D.rows[up].k==='river'?.7:.55)){hop(D,st,1);cool=gap;continue;}
      if(!safeFor(D,st.row,st.fx,st.t,.5)){for(const d of [0,2,3]){if(tryHop(d,.6)){hop(D,st,d);cool=gap;break;}}continue;}
      if(L.k==='river'||D.rows[up].k==='river'){const d=st.fx<W/2?0:2;if(tryHop(d,.6)&&((n>>3)&1)){hop(D,st,d);cool=gap;}}}
    return {t:st.t+st.deaths*PEN,deaths:st.deaths,ok:st.over};}
  /* the day: a layout the robot can cross, and a rival time set from the robot's */
  function day(seed,lv){let D=null,b=null;for(let salt=0;salt<30;salt++){D=build(seed,lv,salt);b=bot(D,.2);if(b.ok&&b.deaths<=2)break;}const r=rng(seed*7+lv.length);r();D.rival={name:NAMES[Math.floor(r()*NAMES.length)],time:+(Math.max(6,b.t)*1.5+2).toFixed(1)};D.botT=b.t;D.botOk=b.ok;return D;}
  return {W,PEN,CFG,day,start,step,hop,at,ox,bot,rng};
})();
if(typeof module!=='undefined')module.exports=CR;
