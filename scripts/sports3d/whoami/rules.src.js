/* Who Am I: the rules. A person, place, animal or thing describes itself in clues that run from hard to easy.
   Name it early for more points. A wrong guess costs a clue. Subjects are in subjects.txt; rules.js is built by build_rules.py. */
const WH=(()=>{
  const rng=s=>{s=(s>>>0)||9;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const shuf=(a,R)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const LV=['easy','medium','hard','insane'],WORTH=[50,40,30,20,10],BASE=160,DAY0=20261206,
    /* n subjects; o answers to pick from (0 = type the answer); c = how many clues there are to take */
    CFG={easy:{t:'Easy',n:3,o:4,c:5},medium:{t:'Medium',n:3,o:6,c:5},hard:{t:'Hard',n:3,o:0,c:5},insane:{t:'Insane',n:3,o:0,c:3}};
  const SUBS=__SUBS__,N=SUBS.length,PERDAY=LV.reduce((a,l)=>a+CFG[l].n,0);
  /* More subjects were added on Jan 2 2027. Days before OLD_DAYS are dealt from the first OLD_N subjects exactly as before, so nobody's round changed under them. */
  const OLD_N=183,OLD_DAYS=28,CYC=Math.floor(N/PERDAY);
  const NAMES=SUBS.map(s=>s.a).sort((a,b)=>a.localeCompare(b));
  const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  /* names that match what has been typed: those starting with it (or with a word starting with it) first */
  function find(q,max){q=norm(q);if(!q)return [];const a=[],b=[];NAMES.forEach(n=>{const m=norm(n),i=m.indexOf(q);if(i<0)return;(i===0||m[i-1]===' '?a:b).push(n);});return a.concat(b).slice(0,max||6);}
  /* a dealer for the first n subjects: the list is dealt out in a shuffled order over cyc days. The last three days of one shuffle never reappear in the first three of the next, so nothing comes back within a few days. */
  function dealer(n,salt){const cycN=Math.floor(n/PERDAY),KEEP=3*PERDAY,CACHE={},raw=c=>shuf(Array.from({length:n},(_,i)=>i),rng(c*6151+salt));
    return d=>{const c=Math.floor(d/cycN);if(!CACHE[c]){const order=raw(c),used=order.slice(0,cycN*PERDAY),tail=used.slice(-KEEP),rest=used.slice(0,-KEEP),old=new Set(c>0?raw(c-1).slice(0,cycN*PERDAY).slice(-KEEP):[]),head=rest.filter(i=>!old.has(i)).slice(0,KEEP),hs=new Set(head),seq=head.concat(rest.filter(i=>!hs.has(i)),tail),days=[];for(let p=0;p<cycN;p++)days.push(seq.slice(p*PERDAY,p*PERDAY+PERDAY));CACHE[c]=days;}return CACHE[c][d%cycN];};}
  const dealOld=dealer(OLD_N,77),dealNew=dealer(N,4177);
  const dayNo=seed=>((seed-DAY0)%1e6+1e6)%1e6,isOld=seed=>{const d=seed-DAY0;return d>=0&&d<OLD_DAYS;};
  function deal(seed){return isOld(seed)?dealOld(dayNo(seed)):dealNew(Math.max(0,dayNo(seed)-OLD_DAYS));}
  function day(seed,lv){const C=CFG[lv],li=LV.indexOf(lv),all=deal(seed),off=LV.slice(0,li).reduce((a,l)=>a+CFG[l].n,0),mine=all.slice(off,off+C.n),R=rng(seed*59+li*883+5);
    const subjects=mine.map(ai=>{const A=SUBS[ai];let opts=null;if(C.o){const lim=isOld(seed)?OLD_N:N,all=[];for(let i=0;i<lim;i++)all.push(i);const same=shuf(all.filter(i=>i!==ai&&SUBS[i].k===A.k),R),other=shuf(all.filter(i=>i!==ai&&SUBS[i].k!==A.k),R);opts=shuf([ai].concat(same.concat(other).slice(0,C.o-1)),R).map(i=>SUBS[i].a);}
      return {k:A.k,ans:A.a,clues:A.c.slice(0,C.c),opts};});
    return {seed,lv,C,subjects,max:C.n*WORTH[0]};}
  const start=D=>({i:0,shown:1,pts:0,log:[],out:[]});
  const over=(D,g)=>g.i>=D.subjects.length;
  const worth=g=>WORTH[g.shown-1];
  const next=(D,g,rec)=>{g.log.push(rec);g.i++;g.shown=1;g.out=[];};
  /* take the next clue; with none left, the subject is given up */
  function more(D,g){if(over(D,g))return null;const s=D.subjects[g.i];if(g.shown<s.clues.length){g.shown++;return {more:true};}next(D,g,{c:g.shown,ok:0,w:0});return {more:false,lost:true,s,over:over(D,g)};}
  /* a guess: right scores what the clues showing are worth; wrong costs a clue (and the subject, if none are left) */
  function guess(D,g,name){if(over(D,g))return null;const s=D.subjects[g.i];if(norm(name)===norm(s.ans)){const w=worth(g);g.pts+=w;next(D,g,{c:g.shown,ok:1,w});return {ok:true,s,w,over:over(D,g)};}
    if(g.out.indexOf(name)<0)g.out.push(name);if(g.shown<s.clues.length){g.shown++;return {ok:false,s,lost:false};}next(D,g,{c:g.shown,ok:0,w:0});return {ok:false,s,lost:true,over:over(D,g)};}
  return {CFG,LV,WORTH,BASE,SUBS,NAMES,PERDAY,CYC,norm,find,deal,day,start,over,worth,more,guess,rng};
})();
if(typeof module!=='undefined')module.exports=WH;
