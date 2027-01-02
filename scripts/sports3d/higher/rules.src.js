/* Higher or Lower: the rules. Each round shows two things and a question; pick the one with the bigger figure. A miss is a strike; three strikes end the round.
   Levels differ by how close the two figures are. The facts are in facts.txt; rules.js is built by build_rules.py. */
const HL=(()=>{
  const rng=s=>{s=(s>>>0)||9;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const LV=['easy','medium','hard','insane'],STRIKES=3,PER=10,CLEAN=20,BASE=200,
    /* lo..hi: how many times bigger the larger figure may be */
    CFG={easy:{t:'Easy',n:12,lo:2,hi:1e9},medium:{t:'Medium',n:14,lo:1.4,hi:2.5},hard:{t:'Hard',n:15,lo:1.15,hi:1.6},insane:{t:'Insane',n:15,lo:1,hi:1.3}};
  const CATS=__CATS__;
  /* every allowed pair for a level, per category: [ci,i,j] with item i the bigger */
  /* a subject marked d:[E,M,H,I] is graded by the plain gap between two figures (years, ranks, points) instead of by how many times bigger one is */
  const PAIRS={};LV.forEach((lv,li)=>{const C=CFG[lv];PAIRS[lv]=CATS.map(c=>{const out=[];for(let i=0;i<c.it.length;i++)for(let j=0;j<c.it.length;j++){const a=c.it[i][1],b=c.it[j][1];if(a<=b)continue;if(c.d){const g=a-b;if(g>=c.d[li]&&(li===0||g<c.d[li-1]))out.push([i,j]);continue;}const r=a/b;if(r>=Math.max(C.lo,c.m)&&r<=C.hi&&(c.m>1||a!==b))out.push([i,j]);}return out;});});
  /* Eight subjects were added on Jan 2 2027. Days before OLD_DAYS use only the first OLD_CATS, exactly as before, so nobody's round changed under them. */
  const OLD_CATS=13,OLD_DAYS=28;
  /* a day's rounds: categories are used in turn so one round rarely repeats another's subject, and no thing appears twice */
  function day(seed,lv){const C=CFG[lv],li=LV.indexOf(lv),R=rng(seed*61+li*7919+3),P=PAIRS[lv],dd=seed-20261206,nc=dd>=0&&dd<OLD_DAYS?OLD_CATS:CATS.length,order=CATS.map((_,i)=>i).filter(i=>i<nc&&P[i].length);for(let i=order.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
    const used={},rounds=[];let guard=0;while(rounds.length<C.n&&guard++<4000){const ci=order[rounds.length%order.length+0]!==undefined?order[(rounds.length+Math.floor(guard/ (C.n*3)))%order.length]:order[0],ps=P[ci],p=ps[Math.floor(R()*ps.length)],c=CATS[ci],ka=ci+':'+p[0],kb=ci+':'+p[1];if(used[ka]||used[kb])continue;used[ka]=used[kb]=1;
      const big=R()<.5?0:1,hi={n:c.it[p[0]][0],v:c.it[p[0]][1]},lo={n:c.it[p[1]][0],v:c.it[p[1]][1]};rounds.push({k:c.k,q:c.q,u:c.u,a:big===0?hi:lo,b:big===0?lo:hi,ans:big});}
    /* never come back empty-handed: if the no-repeat rule ever runs dry, fill the last rounds from any allowed pair not already used */
    for(let t=0;rounds.length<C.n&&t<20000;t++){const ci=order[Math.floor(R()*order.length)],ps=P[ci],p=ps[Math.floor(R()*ps.length)],c=CATS[ci],hi={n:c.it[p[0]][0],v:c.it[p[0]][1]},lo={n:c.it[p[1]][0],v:c.it[p[1]][1]};if(rounds.some(r=>r.k===c.k&&((r.a.n===hi.n&&r.b.n===lo.n)||(r.a.n===lo.n&&r.b.n===hi.n))))continue;const big=R()<.5?0:1;rounds.push({k:c.k,q:c.q,u:c.u,a:big===0?hi:lo,b:big===0?lo:hi,ans:big});}
    return rounds.length===C.n?{seed,lv,C,rounds,max:C.n*PER+CLEAN}:null;}
  const start=D=>({i:0,strikes:0,right:0,log:[]});
  const over=(D,g)=>g.i>=D.rounds.length||g.strikes>=STRIKES;
  /* side: 0 = the first thing, 1 = the second */
  function pick(D,g,side){if(over(D,g))return null;const r=D.rounds[g.i],ok=side===r.ans;g.i++;if(ok)g.right++;else g.strikes++;g.log.push(ok?1:0);return {ok,r,over:over(D,g)};}
  const score=(D,g)=>g.right*PER+(g.i>=D.rounds.length&&g.strikes===0?CLEAN:0);
  const fmt=(v,u)=>u==='year'?String(v):u==='th president'?'no. '+v:(v>=100?Math.round(v).toLocaleString('en-US'):String(v))+(u?' '+u:'');
  return {CFG,LV,STRIKES,PER,CLEAN,BASE,CATS,PAIRS,day,start,over,pick,score,fmt,rng};
})();
if(typeof module!=='undefined')module.exports=HL;
