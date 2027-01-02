/* Connect: the rules. Four things share a hidden link. They are shown one at a time; pick the link from the options.
   One guess for each link: the fewer clues showing, the more it is worth. Links are in links.txt; rules.js is built by build_rules.py. */
const CN=(()=>{
  const rng=s=>{s=(s>>>0)||9;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const shuf=(a,R)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const LV=['easy','medium','hard','insane'],WORTH=[40,30,20,10],BASE=300,DAY0=20261206,
    /* n links, o options, near = how many of the wrong options are of the same sort as the answer */
    CFG={easy:{t:'Easy',n:6,o:4,near:0},medium:{t:'Medium',n:6,o:6,near:2},hard:{t:'Hard',n:7,o:6,near:5},insane:{t:'Insane',n:7,o:8,near:7}};
  const LINKS=__LINKS__,N=LINKS.length,PERDAY=LV.reduce((a,l)=>a+CFG[l].n,0);
  /* More links were added on Jan 2 2027. Days before OLD_DAYS are dealt from the first OLD_N links exactly as before, so nobody's round changed under them. */
  const OLD_N=266,OLD_DAYS=28,CYC=Math.floor(N/PERDAY);
  const label=L=>L.k==='wa'?L.t+' ___':L.k==='wb'?'___ '+L.t:L.t,full=(L,i)=>L.k==='wa'?L.t+' + '+i:L.k==='wb'?i+' + '+L.t:i;
  /* a dealer for the first n links: the list is dealt out in a shuffled order over cycN days. The last three days of one shuffle never reappear in the first three of the next, so nothing comes back within a few days.
     Two links with the same wording (the anagram sets) never share a day: the later one is swapped for a spare. */
  function dealer(n,salt){const cycN=Math.floor(n/PERDAY),KEEP=3*PERDAY,CACHE={},raw=c=>shuf(Array.from({length:n},(_,i)=>i),rng(c*7919+salt)),
      tailOf=c=>c<0?[]:raw(c).slice(0,cycN*PERDAY).slice(-KEEP),headOf=c=>{const old=new Set(tailOf(c-1));return raw(c).slice(0,cycN*PERDAY).slice(0,-KEEP).filter(i=>!old.has(i)).slice(0,KEEP);};
    return d=>{const c=Math.floor(d/cycN);if(!CACHE[c]){const order=raw(c),used=order.slice(0,cycN*PERDAY),spare=order.slice(cycN*PERDAY),tail=used.slice(-KEEP),rest=used.slice(0,-KEEP),head=headOf(c),hs=new Set(head),seq=head.concat(rest.filter(i=>!hs.has(i)),tail),days=[];
        for(let p=0;p<cycN;p++)days.push(seq.slice(p*PERDAY,p*PERDAY+PERDAY));const near=new Set(tailOf(c-1).concat(headOf(c+1)));
        days.forEach(day=>{for(let i=0;i<day.length;i++){const t=LINKS[day[i]].t;if(day.findIndex((x,j)=>j<i&&LINKS[x].t===t)<0)continue;const k=spare.findIndex(x=>!near.has(x)&&!day.some(y=>LINKS[y].t===LINKS[x].t));if(k>=0){day[i]=spare[k];spare.splice(k,1);}}});CACHE[c]=days;}return CACHE[c][d%cycN];};}
  const dealOld=dealer(OLD_N,101),dealNew=dealer(N,5303);
  const dayNo=seed=>((seed-DAY0)%1e6+1e6)%1e6,isOld=seed=>{const d=seed-DAY0;return d>=0&&d<OLD_DAYS;};
  function deal(seed){return isOld(seed)?dealOld(dayNo(seed)):dealNew(Math.max(0,dayNo(seed)-OLD_DAYS));}
  function day(seed,lv){const C=CFG[lv],li=LV.indexOf(lv),all=deal(seed),off=LV.slice(0,li).reduce((a,l)=>a+CFG[l].n,0),mine=all.slice(off,off+C.n),R=rng(seed*53+li*977+11),lim=isOld(seed)?OLD_N:N;
    const puzzles=mine.map(ai=>{const A=LINKS[ai],pickI=shuf(A.it.map((_,i)=>i),R).slice(0,4).sort((a,b)=>a-b),X=A.x||{};
      const fits=b=>{const h=X[b];return LINKS[b].t===A.t||(h&&pickI.every(j=>h.includes(j)));};
      const pool=shuf(LINKS.map((_,i)=>i).filter(b=>b<lim&&b!==ai&&!fits(b)),R),near=pool.filter(b=>LINKS[b].k===A.k),far=pool.filter(b=>LINKS[b].k!==A.k),wrong=[],texts={};
      const take=(src,n)=>{for(const b of src){if(wrong.length>=n)break;const t=label(LINKS[b]);if(texts[t]||wrong.includes(b))continue;texts[t]=1;wrong.push(b);}};
      take(near,Math.min(C.near,C.o-1));take(far,C.o-1);take(near,C.o-1);
      const opts=shuf([ai].concat(wrong),R);return {k:A.k,items:pickI.map(j=>A.it[j]),shown:pickI.map(j=>full(A,A.it[j])),opts:opts.map(b=>label(LINKS[b])),ans:opts.indexOf(ai)};});
    return {seed,lv,C,puzzles,max:C.n*WORTH[0]};}
  const start=D=>({i:0,shown:1,pts:0,log:[]});
  const over=(D,g)=>g.i>=D.puzzles.length;
  const worth=g=>WORTH[g.shown-1];
  function more(D,g){if(over(D,g)||g.shown>=4)return false;g.shown++;return true;}
  function guess(D,g,o){if(over(D,g))return null;const p=D.puzzles[g.i],ok=o===p.ans,w=ok?worth(g):0;g.pts+=w;g.log.push({c:g.shown,ok:ok?1:0,o});g.i++;g.shown=1;return {ok,p,w,over:over(D,g)};}
  return {CFG,LV,WORTH,BASE,LINKS,PERDAY,CYC,label,deal,day,start,over,worth,more,guess,rng};
})();
if(typeof module!=='undefined')module.exports=CN;
