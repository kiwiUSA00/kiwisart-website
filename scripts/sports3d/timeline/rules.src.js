/* Timeline: the rules. One event starts the line with its year showing. Each further event must be slotted in where it belongs.
   A wrong slot costs a strike and the event goes to its true place. Three strikes end the round.
   Events and years are in events.txt; rules.js is built by build_rules.py. */
const TL=(()=>{
  const rng=s=>{s=(s>>>0)||9;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const LV=['easy','medium','hard','insane'],STRIKES=3,PER=10,CLEAN=20,
    CFG={easy:{t:'Easy',n:6,gap:25},medium:{t:'Medium',n:7,gap:10},hard:{t:'Hard',n:8,gap:4},insane:{t:'Insane',n:9,gap:1}};
  const EVENTS=__EVENTS__,E_ALL=EVENTS.length;
  /* More events were added on Jan 2 2027. Days before OLD_DAYS draw from the first OLD_E events exactly as before, so nobody's round changed under them. */
  const OLD_E=320,OLD_DAYS=28;
  /* a day's events: drawn so that every pair is at least `gap` years apart, which is what makes a level easier or harder */
  function day(seed,lv){const C=CFG[lv],li=LV.indexOf(lv),dd=seed-20261206,E=dd>=0&&dd<OLD_DAYS?OLD_E:E_ALL;for(let salt=0;salt<50;salt++){const R=rng(seed*53+li*7919+salt*104729+1),pick=[];for(let t=0;t<4000&&pick.length<C.n;t++){const i=Math.floor(R()*E);if(pick.some(j=>j===i||Math.abs(EVENTS[j][1]-EVENTS[i][1])<C.gap))continue;pick.push(i);}
      if(pick.length===C.n)return {seed,lv,C,ev:pick.map(i=>({i,name:EVENTS[i][0],year:EVENTS[i][1]})),max:(C.n-1)*PER+CLEAN};}
    /* never come back empty-handed: as a last resort take events at least a year apart */
    {const R=rng(seed*53+li*7919+777),pick=[];for(let t=0;t<20000&&pick.length<C.n;t++){const i=Math.floor(R()*E);if(pick.some(j=>j===i||EVENTS[j][1]===EVENTS[i][1]))continue;pick.push(i);}return {seed,lv,C,ev:pick.map(i=>({i,name:EVENTS[i][0],year:EVENTS[i][1]})),max:(C.n-1)*PER+CLEAN};}}
  /* line: indices into D.ev, in order of year. queue: the events still to place. */
  function start(D){return {line:[0],next:1,strikes:0,right:0,log:[]};}
  const over=(D,g)=>g.next>=D.ev.length||g.strikes>=STRIKES;
  /* the slot an event truly belongs in: 0 is before the first event on the line */
  function slotOf(D,g,k){const y=D.ev[k].year;let s=0;while(s<g.line.length&&D.ev[g.line[s]].year<y)s++;return s;}
  function place(D,g,slot){if(over(D,g))return null;const k=g.next,want=slotOf(D,g,k),ok=slot===want;g.line.splice(want,0,k);g.next++;if(ok)g.right++;else g.strikes++;g.log.push(ok?1:0);return {ok,k,want,slot,over:over(D,g)};}
  const score=(D,g)=>g.right*PER+(over(D,g)&&g.strikes===0&&g.next>=D.ev.length?CLEAN:0);
  return {CFG,LV,STRIKES,PER,CLEAN,EVENTS,day,start,over,slotOf,place,score,rng};
})();
if(typeof module!=='undefined')module.exports=TL;
