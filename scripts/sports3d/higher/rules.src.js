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
  /* From day OLD_DAYS each subject walks through its own pairs in a shuffled order, one step per use, so a pair cannot return until the subject's whole list
     has been used. A subject with few pairs at a level is rested between uses (GAP days' worth), a subject with thousands may be used twice a day. */
  const GAPS=[90,90,90,60],YEAR=180,_sh={};
  const shuf=(ci,li,cyc,L)=>{const k=ci+'/'+li+'/'+cyc;if(_sh[k])return _sh[k];const R=rng(ci*7919+li*104729+cyc*1299721+17),o=[];for(let i=0;i<L;i++)o.push(i);for(let i=L-1;i>0;i--){const j=Math.floor(R()*(i+1));[o[i],o[j]]=[o[j],o[i]];}
    /* the end of one pass must not meet the start of the next: anything from the last stretch of the previous pass is moved out of the first stretch of this one */
    if(cyc>0&&L>=6){const W=Math.min(200,Math.floor(L/3)),prev=shuf(ci,li,cyc-1,L),recent={};for(let i=L-W;i<L;i++)recent[prev[i]]=1;let spot=W;for(let i=0;i<W;i++)if(recent[o[i]]){while(spot<L-W&&recent[o[spot]])spot++;if(spot<L-W){[o[i],o[spot]]=[o[spot],o[i]];spot++;}}}
    if(cyc>0&&L>1&&L<6){const prev=shuf(ci,li,cyc-1,L);if(o[0]===prev[L-1])[o[0],o[1]]=[o[1],o[0]];}
    const ks=Object.keys(_sh);if(ks.length>600)delete _sh[ks[0]];return _sh[k]=o;};
  /* Hard felt easy where the bigger figure was half as big again (cheetah v racehorse): the new dealer keeps Hard pairs within 1.4 times */
  const HARDHI=1.4,PN={};LV.forEach(lv=>{PN[lv]=lv!=='hard'?PAIRS[lv]:PAIRS[lv].map((ps,ci)=>CATS[ci].d?ps:ps.filter(p=>CATS[ci].it[p[0]][1]/CATS[ci].it[p[1]][1]<=HARDHI));});
  function dealt(dd,lv){const li=LV.indexOf(lv),P=PN[lv],C=CFG[lv],out=[],GAP=GAPS[li];
    const live=P.map((ps,ci)=>ps.length?ci:-1).filter(ci=>ci>=0),room=live.reduce((a,ci)=>a+Math.min(1,P[ci].length/GAP),0),bigs=live.filter(ci=>P[ci].length>=YEAR*2).length,extra=bigs?Math.max(0,Math.ceil((C.n*1.7-room)/bigs)):0;
    for(const ci of live){const L=P[ci].length,period=L>=GAP?1:Math.ceil(GAP/L),uses=Math.min(1+extra,4,Math.max(1,Math.floor(L/YEAR))),t=dd+ci*5;if(t%period)continue;
      for(let u=0;u<uses;u++){const idx=Math.floor(t/period)*uses+u;out.push([ci,P[ci][shuf(ci,li,Math.floor(idx/L),L)[idx%L]]]);}}
    return out;}
  function dayNew(seed,lv){const C=CFG[lv],li=LV.indexOf(lv),dd=seed-20261206,R=rng(seed*61+li*7919+5),c0=dealt(dd,lv);for(let i=c0.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[c0[i],c0[j]]=[c0[j],c0[i]];}
    const used={},rounds=[],take=(ci,p)=>{const c=CATS[ci],ka=ci+':'+p[0],kb=ci+':'+p[1];if(used[ka]||used[kb])return;used[ka]=used[kb]=1;const big=R()<.5?0:1,hi={n:c.it[p[0]][0],v:c.it[p[0]][1]},lo={n:c.it[p[1]][0],v:c.it[p[1]][1]};rounds.push({k:c.k,q:c.q,u:c.u,a:big===0?hi:lo,b:big===0?lo:hi,ans:big});};
    /* one from each subject first, then second helpings */
    const first={};c0.forEach(x=>{if(rounds.length<C.n&&!first[x[0]]){first[x[0]]=1;take(x[0],x[1]);x[2]=1;}});c0.forEach(x=>{if(rounds.length<C.n&&!x[2])take(x[0],x[1]);});
    /* short day: top up from the subjects with the most pairs (their lists are long enough that a repeat is still months away) */
    const P=PN[lv],big=P.map((ps,ci)=>ci).filter(ci=>P[ci].length>=2000);let top=0,near=null;for(let t=0;rounds.length<C.n&&t<20000&&big.length;t++){top++;if(!near){near={};for(let k=-21;k<=21;k++)if(k)dealt(dd+k,lv).forEach(x=>near[x[0]+':'+x[1][0]+':'+x[1][1]]=1);}const ci=big[Math.floor(R()*big.length)],ps=P[ci],p=ps[Math.floor(R()*ps.length)];if(near[ci+':'+p[0]+':'+p[1]])continue;take(ci,p);}
    /* spread the subjects out: always play next the subject with the most rounds left that is not the one just played */
    {const by={};rounds.forEach(r=>(by[r.k]=by[r.k]||[]).push(r));const o=[];let lastk=null;while(o.length<rounds.length){let best=null;for(const k in by)if(by[k].length&&k!==lastk&&(best===null||by[k].length>by[best].length))best=k;if(best===null)for(const k in by)if(by[k].length){best=k;break;}o.push(by[best].shift());lastk=best;}rounds.length=0;o.forEach(r=>rounds.push(r));}
    return rounds.length===C.n?{seed,lv,C,rounds,max:C.n*PER+CLEAN,top}:null;}
  function day(seed,lv){{const d0=seed-20261206;if(d0>=OLD_DAYS&&d0<100000){const D=dayNew(seed,lv);if(D)return D;}}
    const C=CFG[lv],li=LV.indexOf(lv),R=rng(seed*61+li*7919+3),dd=seed-20261206,P=dd>=0&&dd<OLD_DAYS?PAIRS[lv]:PN[lv],nc=dd>=0&&dd<OLD_DAYS?OLD_CATS:CATS.length,order=CATS.map((_,i)=>i).filter(i=>i<nc&&P[i].length);for(let i=order.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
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
  const fmt=(v,u)=>u==='year'?String(v):u==='points'&&v===1?'1 point':u&&u.charAt(0)==='°'?v+u:u==='th president'||u==='th state'?'no. '+v:(v>=100?Math.round(v).toLocaleString('en-US'):String(v))+(u?' '+u:'');
  return {CFG,LV,STRIKES,PER,CLEAN,BASE,CATS,PAIRS,day,start,over,pick,score,fmt,rng};
})();
if(typeof module!=='undefined')module.exports=HL;
