/* Sow: rules. Mancala (the Kalah rules) against a rival. Six pits a side and a store each.
   Pick one of your pits: its stones are sown one by one, counter-clockwise, into the pits that follow, your own store included, the rival's store skipped.
   Last stone in your store: go again. Last stone in an empty pit on your side: capture it and everything in the pit opposite.
   When one side is empty the other side's stones go to their owner's store. Most stones wins.
   Each day's board starts with its own layout, mirrored so it is fair. Pits 0-5 are yours, 6 your store, 7-12 the rival's, 13 their store. */
const SW=(function(){
  const CFG={easy:{t:'Shallows',depth:1,slip:.4},medium:{t:'Lagoon',depth:3,slip:.12},hard:{t:'Reef',depth:7,slip:.03},insane:{t:'Deep water',depth:11,slip:0}};
  const NAMES=['Coral','Finn','Marina','Reef','Pearl','Kai','Sandy','Moana','Drift','Shelly'];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function day(seed,lv){const C=CFG[lv],r=rng(seed*223+{easy:1,medium:2,hard:3,insane:4}[lv]);r();
    /* 24 stones a side, each pit 2 to 6, the rival's side the same seen from their seat */
    let a;do{a=[4,4,4,4,4,4];for(let k=0;k<14;k++){const i=Math.floor(r()*6),j=Math.floor(r()*6);if(i!==j&&a[i]>2&&a[j]<6){a[i]--;a[j]++;}}}while(a.every(v=>v===4));
    const pits=a.concat([0],a,[0]);return {lv,C,seed,pits,rival:{name:NAMES[Math.floor(r()*NAMES.length)]},ns:Math.floor(r()*1e9)};}
  const start=D=>({p:D.pits.slice(),turn:0,over:false,n:0});
  const store=w=>w?13:6,mine=(w,i)=>w?i>=7&&i<=12:i>=0&&i<=5,opp=i=>12-i;
  const moves=(st,w)=>{const o=[];for(let i=w?7:0;i<=(w?12:5);i++)if(st.p[i]>0)o.push(i);return o;};
  /* play pit i for side w on st (changed in place). Returns what happened, for the picture. */
  function play(st,w,i){const p=st.p;let n=p[i],at=i;const seq=[];p[i]=0;while(n>0){at=(at+1)%14;if(at===store(1-w))continue;p[at]++;seq.push(at);n--;}
    const ev={who:w,from:i,seq,extra:at===store(w),cap:null,sweep:null};
    if(!ev.extra&&mine(w,at)&&p[at]===1&&p[opp(at)]>0){ev.cap={pit:at,opp:opp(at),n:p[opp(at)]+1};p[store(w)]+=p[opp(at)]+1;p[at]=0;p[opp(at)]=0;}
    const e0=p.slice(0,6).every(v=>!v),e1=p.slice(7,13).every(v=>!v);
    if(e0||e1){const sw=[];for(let k=0;k<6;k++){if(p[k]){sw.push([k,6,p[k]]);p[6]+=p[k];p[k]=0;}if(p[7+k]){sw.push([7+k,13,p[7+k]]);p[13]+=p[7+k];p[7+k]=0;}}ev.sweep=sw;st.over=true;}
    else if(!ev.extra)st.turn=1-w;st.n++;return ev;}
  /* quiet version for the search */
  function sim(p,w,i){let n=p[i],at=i;p[i]=0;const os=w?6:13,ms=w?13:6;while(n>0){at=(at+1)%14;if(at===os)continue;p[at]++;n--;}let again=at===ms;
    if(!again&&(w?at>=7&&at<=12:at<=5)&&p[at]===1&&p[12-at]>0){p[ms]+=p[12-at]+1;p[at]=0;p[12-at]=0;}
    let a=0,b=0;for(let k=0;k<6;k++){a+=p[k];b+=p[7+k];}if(!a||!b){p[6]+=a;p[13]+=b;for(let k=0;k<6;k++)p[k]=p[7+k]=0;return 2;}return again?1:0;}
  function search(p,w,depth,alpha,beta,me){let any=false,best=-1e9;const lo=w?7:0;
    /* try the pits nearest the store first: they are most often the good ones, which lets the search skip more */
    for(let i=lo+5;i>=lo;i--){if(!p[i])continue;any=true;const q=p.slice(),r=sim(q,w,i);let v;if(r===2)v=(q[store(me)]-q[store(1-me)])*100*(w===me?1:-1);else if(r===1)v=depth<=0?(q[store(w)]-q[store(1-w)])*10+1:search(q,w,depth-1,alpha,beta,me);else v=depth<=0?(q[store(w)]-q[store(1-w)])*10:-search(q,1-w,depth-1,-beta,-alpha,me);
      if(r===2)v=(q[store(w)]-q[store(1-w)])*100;if(v>best)best=v;if(v>alpha)alpha=v;if(alpha>=beta)break;}
    return any?best:(p[store(w)]-p[store(1-w)])*100;}
  /* the rival's (or a helper's) choice */
  function pick(D,st,w,depth,slip){const r=rng(D.ns+st.n*977+w),ms=moves(st,w);if(!ms.length)return -1;if(slip&&r()<slip)return ms[Math.floor(r()*ms.length)];let best=null;
    for(const i of ms){const q=st.p.slice(),k=sim(q,w,i);let v=k===2?(q[store(w)]-q[store(1-w)])*100:k===1?search(q,w,depth-1,-1e9,1e9,w):-search(q,1-w,depth-1,-1e9,1e9,w);v+=r()*.5;if(!best||v>best.v)best={v,i};}return best.i;}
  const rivalPick=(D,st)=>pick(D,st,1,D.C.depth,D.C.slip);
  return {CFG,day,start,moves,play,sim,pick,rivalPick,store,mine,opp,rng};
})();
if(typeof module!=='undefined')module.exports=SW;
