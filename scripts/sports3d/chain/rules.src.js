/* Chain: rules. Seven letters a day. Build a chain of words from them: every word starts with the letter the last one ended on.
   Letters can repeat inside a word, words need three letters or more, and no word can be used twice. Each level has a fixed number of links.
   Score is the total number of letters. Closing the loop (the last word ends on the letter the first word started with) adds a bonus.
   COMMON holds everyday words: the target and the best possible chain are worked out from these alone. EXTRA holds rarer words that are
   accepted too. Both come from the open SCOWL word lists with a frequency floor and offensive words removed (scripts/banks/chain-list.js). */
const CH=(function(){
  const COMMON=/*COMMON*/'',EXTRA=/*EXTRA*/'';
  const CFG={easy:{t:'Four links',n:4,pct:.62},medium:{t:'Five links',n:5,pct:.7},hard:{t:'Six links',n:6,pct:.77},insane:{t:'Seven links',n:7,pct:.84}};
  const LOOP=5,HINT=2,MIN=3,NAMES=['Link','Clasp','Rivet','Anvil','Forge','Hinge','Cable','Buckle','Shackle','Tether'];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  let CA=null,CM=null,CS=null,ES=null;const mask=w=>{let b=0;for(let i=0;i<w.length;i++)b|=1<<(w.charCodeAt(i)-97);return b;};
  const load=()=>{if(CA)return;CA=COMMON.split(' ');CM=new Int32Array(CA.length);for(let i=0;i<CA.length;i++)CM[i]=mask(CA[i]);CS=new Set(CA);ES=new Set(EXTRA.split(' '));};
  const VOW='eeeeaaaaoooiiiu',CON='ttttnnnnrrrrsssllllddddccccmmmpppggbbhhhffkvwy';
  /* the best chain of n words: a search over which letter each word ends on, always taking the longest unused word for that pair */
  function bestChain(L,words,n){const K=L.length,ix={};L.forEach((c,i)=>ix[c]=i);const T=[];for(let i=0;i<K*K;i++)T.push([]);for(const w of words)T[ix[w[0]]*K+ix[w[w.length-1]]].push(w);T.forEach(a=>a.sort((x,y)=>y.length-x.length||(x<y?-1:1)));
    let mx=0;for(const a of T)if(a.length)mx=Math.max(mx,a[0].length);const used=new Int8Array(K*K);let best=-1,bw=null;const cur=[];
    const go=(d,at,first,sum)=>{if(d===n){const s=sum+(at===first?LOOP:0);if(s>best){best=s;bw=cur.slice();}return;}if(sum+(n-d)*mx+LOOP<=best)return;
      /* longest next words first, so good chains are found early and the rest is cut off */
      const ord=[];for(let j=0;j<K;j++){const a=T[at*K+j],u=used[at*K+j];if(u<a.length)ord.push([a[u].length,j]);}ord.sort((x,y)=>y[0]-x[0]);
      for(const [len,j] of ord){const k=at*K+j;cur.push(T[k][used[k]]);used[k]++;go(d+1,j,first,sum+len);used[k]--;cur.pop();}};
    for(let i=0;i<K;i++)go(0,i,i,0);return {score:best,words:bw,loop:bw?bw[0][0]===bw[n-1][bw[n-1].length-1]:false};}
  function day(seed,lv){load();const C=CFG[lv],r=rng(seed*229+{easy:1,medium:2,hard:3,insane:4}[lv]);r();let L,words;
    for(let tr=0;tr<300;tr++){const nv=r()<.55?3:2,set=new Set();while(set.size<nv)set.add(VOW[Math.floor(r()*VOW.length)]);while(set.size<7)set.add(CON[Math.floor(r()*CON.length)]);L=[...set];const all=mask(L.join(''));
      words=[];for(let i=0;i<CA.length;i++)if((CM[i]&~all)===0)words.push(CA[i]);const long=words.filter(w=>w.length>=6).length,starts=new Set(words.filter(w=>w.length>=5).map(w=>w[0])).size;if(words.length>=110&&long>=24&&starts>=5)break;}
    /* show the letters in a shuffled order */
    for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]];}
    const all=mask(L.join('')),b=bestChain(L,words,C.n),target=Math.ceil(b.score*C.pct);
    return {lv,C,seed,L,all,n:C.n,words,nwords:words.length,best:b.score,bestWords:b.words,target,rival:{name:NAMES[Math.floor(r()*NAMES.length)],score:target}};}
  const start=D=>({words:[],hints:0});
  const need=st=>st.words.length?st.words[st.words.length-1].slice(-1):null;
  /* try a word: {ok,len} or {err} */
  function guess(D,st,w){w=String(w||'').toLowerCase();if(st.words.length>=D.n)return {err:'full'};if(w.length<MIN)return {err:'short'};if((mask(w)&~D.all)!==0)return {err:'letters'};const nd=need(st);if(nd&&w[0]!==nd)return {err:'start',need:nd};
    if(st.words.indexOf(w)>=0)return {err:'used'};if(!CS.has(w)&&!ES.has(w))return {err:'unknown'};st.words.push(w);return {ok:true,len:w.length,rare:!CS.has(w),full:st.words.length>=D.n,loop:isLoop(D,st)};}
  const undo=st=>st.words.pop();
  const isLoop=(D,st)=>st.words.length>=D.n&&st.words[0][0]===st.words[D.n-1].slice(-1);
  const letters=st=>st.words.reduce((a,w)=>a+w.length,0);
  const score=(D,st)=>Math.max(0,letters(st)+(isLoop(D,st)?LOOP:0)-st.hints*HINT);
  /* a nudge: the first two letters and the length of a long everyday word that fits next */
  function hint(D,st){const nd=need(st),c=D.words.filter(w=>(!nd||w[0]===nd)&&st.words.indexOf(w)<0);if(!c.length)return null;c.sort((a,b)=>b.length-a.length||(a<b?-1:1));const w=c[Math.min(c.length-1,Math.floor(c.length*.12))];st.hints++;return {start:w.slice(0,2),len:w.length};}
  /* is there any everyday word that could come next? */
  const stuck=(D,st)=>{const nd=need(st);return st.words.length<D.n&&!D.words.some(w=>(!nd||w[0]===nd)&&st.words.indexOf(w)<0);};
  return {CFG,LOOP,HINT,MIN,day,start,need,guess,undo,isLoop,letters,score,hint,stuck,bestChain,mask,rng};
})();
if(typeof module!=='undefined')module.exports=CH;
