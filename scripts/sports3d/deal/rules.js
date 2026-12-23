/* Deal: rules. A run of poker rounds. Each round you hold 8 cards and have a few plays and discards to reach the round's target.
   A play scores (hand points + the scoring cards' pips) x the hand's multiplier. After each round you pick one of three charms,
   which bend the scoring for the rest of the run. Everyone gets the same decks and the same charms to choose from each day. */
const DL=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const RK='23456789TJQKA',SU=['♠','♥','♦','♣'],rank=c=>c%13,suit=c=>Math.floor(c/13),val=c=>{const r=c%13;return r===12?11:r>=8?10:r+2;};
  const name=c=>(RK[c%13]==='T'?'10':RK[c%13])+SU[suit(c)];
  /* [points, multiplier] */
  const HANDS={hc:['High card',5,1],pair:['Pair',10,2],two:['Two pair',20,2],trips:['Three of a kind',30,3],str:['Straight',30,4],flush:['Flush',35,4],full:['Full house',40,4],quads:['Four of a kind',60,7],sf:['Straight flush',100,8]};
  const ORDER=['hc','pair','two','trips','str','flush','full','quads','sf'];
  const CFG={easy:{t:'Friendly table',rounds:3,T:[110,200,330]},medium:{t:'House rules',rounds:4,T:[160,320,560,920]},hard:{t:'High rollers',rounds:5,T:[200,420,760,1300,2200]},insane:{t:'The big game',rounds:6,T:[240,520,1000,1800,3100,5200]}};
  const HAND=8,PLAYS=4,DISCARDS=3;
  const CHARMS=[
    {id:'clover',e:'🍀',n:'Lucky Clover',d:'+4 multiplier on every hand'},
    {id:'twins',e:'👯',n:'Twins',d:'+8 multiplier when the hand holds a pair'},
    {id:'ladder',e:'🪜',n:'Ladder',d:'+12 multiplier on a straight'},
    {id:'tide',e:'🌊',n:'Tide',d:'+10 multiplier on a flush'},
    {id:'ruby',e:'♥️',n:'Ruby',d:'+3 multiplier for each ♥ that scores',s:1},
    {id:'onyx',e:'♠️',n:'Onyx',d:'+3 multiplier for each ♠ that scores',s:0},
    {id:'topaz',e:'♦️',n:'Topaz',d:'+3 multiplier for each ♦ that scores',s:2},
    {id:'jade',e:'♣️',n:'Jade',d:'+3 multiplier for each ♣ that scores',s:3},
    {id:'court',e:'👑',n:'Court',d:'+30 points for each J, Q or K that scores'},
    {id:'fry',e:'🐣',n:'Small Fry',d:'+25 points for each 2, 3, 4 or 5 that scores'},
    {id:'ace',e:'🅰️',n:'Ace High',d:'×1.5 for each Ace that scores'},
    {id:'last',e:'⏳',n:'Last Call',d:'×3 on the last play of a round'},
    {id:'trim',e:'✂️',n:'Short Stack',d:'×2 when you play 3 cards or fewer'},
    {id:'wind',e:'♻️',n:'Second Wind',d:'+1 discard every round'},
    {id:'extra',e:'✋',n:'Extra Hand',d:'+1 play every round'},
    {id:'thrift',e:'🏦',n:'Thrift',d:'+2 multiplier for each discard you have left'},
    {id:'kicker',e:'🎯',n:'Kicker',d:'Every card you play scores its pips, not just the ones in the hand'},
    {id:'boat',e:'⛵',n:'Full Boat',d:'×2 on a full house or four of a kind'}];
  const CH={};CHARMS.forEach(c=>CH[c.id]=c);
  /* what poker hand a set of up to 5 cards makes, and which of them score */
  function evalHand(cs){const n=cs.length;if(!n)return null;const by={},rs=cs.map(rank);cs.forEach(c=>{(by[rank(c)]=by[rank(c)]||[]).push(c);});const groups=Object.values(by).sort((a,b)=>b.length-a.length||rank(b[0])-rank(a[0]));
    const flush=n===5&&cs.every(c=>suit(c)===suit(cs[0]));let straight=false;if(n===5&&groups.length===5){const s=rs.slice().sort((a,b)=>a-b);straight=s[4]-s[0]===4||(s[4]===12&&s[0]===0&&s[1]===1&&s[2]===2&&s[3]===3);}
    let k,sc;if(straight&&flush){k='sf';sc=cs.slice();}else if(groups[0].length===4){k='quads';sc=groups[0];}else if(groups[0].length===3&&groups[1]&&groups[1].length===2){k='full';sc=cs.slice();}else if(flush){k='flush';sc=cs.slice();}else if(straight){k='str';sc=cs.slice();}
    else if(groups[0].length===3){k='trips';sc=groups[0];}else if(groups[0].length===2&&groups[1]&&groups[1].length===2){k='two';sc=groups[0].concat(groups[1]);}else if(groups[0].length===2){k='pair';sc=groups[0];}else{k='hc';sc=[cs.reduce((a,b)=>rank(b)>rank(a)?b:a)];}
    return {k,sc};}
  /* score a play. ctx: {charms:[ids], lastPlay:bool, discardsLeft:n}. Returns the steps too, so the table can show them. */
  function score(cs,ctx){const h=evalHand(cs);if(!h)return null;const H=HANDS[h.k],has=id=>ctx.charms.indexOf(id)>=0;const sc=has('kicker')?cs.slice():h.sc;let pts=H[1],mult=H[2],x=1;const steps=[];
    sc.forEach(c=>{let p=val(c);const r=rank(c);if(has('court')&&r>=9&&r<=11)p+=30;if(has('fry')&&r<=3)p+=25;pts+=p;let m=0;CHARMS.forEach(q=>{if(q.s!=null&&has(q.id)&&suit(c)===q.s)m+=3;});mult+=m;let xa=1;if(has('ace')&&r===12){xa=1.5;x*=1.5;}steps.push({c,p,m,x:xa});});
    const notes=[];const add=(id,m)=>{mult+=m;notes.push({id,t:'+'+m});},tim=(id,f)=>{x*=f;notes.push({id,t:'×'+f});};
    if(has('clover'))add('clover',4);if(has('twins')&&['pair','two','trips','full','quads'].includes(h.k))add('twins',8);if(has('ladder')&&(h.k==='str'||h.k==='sf'))add('ladder',12);if(has('tide')&&(h.k==='flush'||h.k==='sf'))add('tide',10);
    if(has('thrift')&&ctx.discardsLeft>0)add('thrift',2*ctx.discardsLeft);if(has('last')&&ctx.lastPlay)tim('last',3);if(has('trim')&&cs.length<=3)tim('trim',2);if(has('boat')&&(h.k==='full'||h.k==='quads'))tim('boat',2);
    return {k:h.k,name:H[0],sc,pts,mult,x,total:Math.round(pts*mult*x),steps,notes,base:[H[1],H[2]]};}
  function deck(seed,lv,round){const r=rng(seed*131+{easy:1,medium:2,hard:3,insane:4}[lv]*17+round*7717);r();const d=[...Array(52).keys()];for(let i=51;i>0;i--){const j=Math.floor(r()*(i+1));[d[i],d[j]]=[d[j],d[i]];}return d;}
  function offers(seed,lv,round,own){const r=rng(seed*977+{easy:1,medium:2,hard:3,insane:4}[lv]*29+round*4099);r();const pool=CHARMS.map(c=>c.id).filter(id=>own.indexOf(id)<0);for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}return pool.slice(0,3);}
  const day=(seed,lv)=>({lv,seed,C:CFG[lv]});
  const playsOf=st=>PLAYS+(st.charms.indexOf('extra')>=0?1:0),discOf=st=>DISCARDS+(st.charms.indexOf('wind')>=0?1:0);
  function startRound(D,st){st.deck=deck(D.seed,D.lv,st.round);st.hand=st.deck.splice(0,HAND);st.plays=playsOf(st);st.disc=discOf(st);st.rs=0;st.ph='play';}
  function start(D){const st={round:0,charms:[],total:0,hist:[],best:null,ph:'play'};startRound(D,st);return st;}
  const ctxOf=st=>({charms:st.charms,lastPlay:st.plays===1,discardsLeft:st.disc});
  const preview=(D,st,cs)=>cs.length&&cs.length<=5?score(cs,ctxOf(st)):null;
  function draw(st){while(st.hand.length<HAND&&st.deck.length)st.hand.push(st.deck.shift());}
  /* play the chosen cards. Returns the scoring, and what happens next: 'play' (carry on), 'pick' (round won, choose a charm), 'won' or 'lost'. */
  function play(D,st,cs){if(st.ph!=='play'||!cs.length||cs.length>5||cs.some(c=>st.hand.indexOf(c)<0))return null;const s=score(cs,ctxOf(st));st.plays--;st.rs+=s.total;st.total+=s.total;st.hand=st.hand.filter(c=>cs.indexOf(c)<0);
    if(!st.best||s.total>st.best.total)st.best={total:s.total,name:s.name};const T=D.C.T[st.round];
    if(st.rs>=T){st.hist.push({r:st.round,s:st.rs,ok:1,left:st.plays});if(st.round===D.C.rounds-1){st.ph='won';}else{st.ph='pick';st.offer=offers(D.seed,D.lv,st.round,st.charms);}}
    else if(st.plays<=0){st.hist.push({r:st.round,s:st.rs,ok:0,left:0});st.ph='lost';}else draw(st);
    return {s,next:st.ph};}
  function discard(D,st,cs){if(st.ph!=='play'||st.disc<=0||!cs.length||cs.length>5||cs.some(c=>st.hand.indexOf(c)<0))return false;st.disc--;st.hand=st.hand.filter(c=>cs.indexOf(c)<0);draw(st);return true;}
  function pick(D,st,id){if(st.ph!=='pick'||st.offer.indexOf(id)<0)return false;st.charms.push(id);st.round++;startRound(D,st);return true;}
  const cleared=st=>st.hist.filter(h=>h.ok).length;
  /* the best play in a hand (used for the hint and by the testing bot) */
  function best(D,st){const h=st.hand,n=h.length,ctx=ctxOf(st);let b=null;for(let m=1;m<(1<<n);m++){let k=0,x=m;while(x){k+=x&1;x>>=1;}if(k>5)continue;const cs=[];for(let i=0;i<n;i++)if(m>>i&1)cs.push(h[i]);const s=score(cs,ctx);if(!b||s.total>b.s.total||(s.total===b.s.total&&cs.length<b.cs.length))b={cs,s};}return b;}
  return {CFG,CHARMS,CH,HANDS,ORDER,HAND,RK,SU,rank,suit,val,name,evalHand,score,day,start,preview,play,discard,pick,cleared,best,playsOf,discOf,offers,rng};
})();
if(typeof module!=='undefined')module.exports=DL;
