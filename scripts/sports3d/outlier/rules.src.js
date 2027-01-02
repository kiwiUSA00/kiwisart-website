/* Outlier: the rules. Five prompts a day, each a category with a condition ("a country that starts with M").
   Any answer that fits scores, but the less obvious it is the more it earns (1 to 10). The most obvious answer is banned.
   Each list (in data.txt) is written in order from the answer most people would give first to the ones few would think of; that order sets the scores.
   rules.js is built from this file by build_rules.py. */
const OL=(()=>{
  const rng=s=>{s=(s>>>0)||9;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const LV=['easy','medium','hard','insane'],CFG={easy:{t:'Easy',secs:150,min:6,kinds:['none','start','cont']},medium:{t:'Medium',secs:120,min:6,kinds:['none','start','cont','end','words','dbl']},hard:{t:'Hard',secs:100,min:5,kinds:['none','start','cont','end','words','dbl','len','long','short','has']},insane:{t:'Insane',secs:80,min:4,kinds:['start','cont','end','words','dbl','len','long','short','has']}};
  const N=5,MISS=3,DBL=7,AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ',CONT={AF:'Africa',AS:'Asia',EU:'Europe',NA:'North America',SA:'South America',OC:'Oceania'};
  const skel=k=>(k[0]||'')+k.slice(1).replace(/[aeiouy]/g,'').replace(/(.)\1+/g,'$1'),norm0=0;
  const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,'and').replace(/^the\s+/,'').replace(/[^a-z0-9]/g,'');
  const RAW=__CATS__;
  /* each category: the answers in order of obviousness, the names that are known but do not count, and a lookup from every spelling.
     An answer can have several real names (Persian, Farsi). Each is a "form" and is judged by its own letters, so Farsi fits "starts with F". Names marked ~ are understood but are not forms. */
  const form=s=>({s,L:s.toUpperCase().normalize('NFD').replace(/[^A-Z]/g,''),words:s.trim().split(/[\s-]+/).length});
  const CATS=RAW.map(c=>{const items=[],decoy=[],map={};c.it.split(';').forEach(s=>{const com=s[0]==='!';if(com)s=s.slice(1);const p=s.split('|'),a=p[0].split('@'),name=a[0],tag=a[1]||'';if(tag==='X'){const j=decoy.length;decoy.push(name);[name].concat(p.slice(1)).forEach(k=>{k=norm(k.replace(/^~/,''));if(map[k]==null)map[k]=[-1-j,0];});return;}
      const i=items.length,it={name,tag,com,forms:[form(name)]};items.push(it);map[norm(name)]=[i,0];p.slice(1).forEach(k=>{const only=k[0]==='~';k=k.replace(/^~/,'');const n=norm(k);if(map[n]!=null&&map[n][0]>=0)return;if(only)map[n]=[i,-1];else{it.forms.push(form(k.replace(/\b[a-z]/g,ch=>ch.toUpperCase())));map[n]=[i,it.forms.length-1];}});});
    const keys=Object.keys(map),sk={};keys.forEach(k=>{const z=skel(k);if(z.length>=3&&k.length>=6)sk[z]=sk[z]==null?k:(sk[z]&&map[sk[z]][0]===map[k][0]?sk[z]:'');});
    return {k:c.k,a:c.a,p:c.p,lv:c.lv,only:c.only||null,items,decoy,map,keys,sk,n0:c.n0||items.length,nplain:items.filter(x=>!x.com).length};}),BY={};CATS.forEach(c=>{BY[c.k]=c;});
  const fitF=(f,c)=>{const k=c[0],v=c[1];return k==='start'?f.L[0]===v:k==='end'?f.L[f.L.length-1]===v:k==='len'?f.L.length===v:k==='long'?f.L.length>=v:k==='short'?f.L.length<=v:k==='dbl'?/(.)\1/.test(f.L):k==='words'?f.words>=2:k==='has'?f.L.indexOf(v)>=0:false;};
  /* which of an answer's names fits the condition: its index, or -1 */
  const fits=(it,c)=>{if(c[0]==='none')return 0;if(c[0]==='cont')return it.tag===c[1]?0:-1;for(let f=0;f<it.forms.length;f++)if(fitF(it.forms[f],c))return f;return -1;};
  const words=c=>{const k=c[0],v=c[1];return k==='none'?'':k==='start'?' that starts with '+v:k==='end'?' that ends with '+v:k==='len'?' with exactly '+v+' letters':k==='long'?' with '+v+' or more letters':k==='short'?' with '+v+' letters or fewer':k==='dbl'?' with a double letter':k==='words'?' with two or more words':k==='has'?' with '+('AEFHILMNORSX'.indexOf(v)>=0?'an ':'a ')+v+' in it':' in '+CONT[v];};
  /* every category-and-condition pair a level can ask */
  /* Ten lists were added on Jan 2 2027. Days up to OLD_DAYS are dealt from the first OLD_CATS lists exactly as before, so nobody's puzzle changed under them. */
  const OLD_CATS=27,OLD_DAYS=28;
  function combos(lv,old){const C=CFG[lv],li=LV.indexOf(lv),out=[];CATS.forEach((cat,ci)=>{if(cat.lv>li||(old&&ci>=OLD_CATS))return;const its=old?cat.items.slice(0,cat.n0):cat.items,n=its.length,add=c=>{if(C.kinds.indexOf(c[0])<0||(cat.only&&cat.only.indexOf(c[0])<0))return;const m=its.filter(it=>fits(it,c)>=0).length;if(m>=C.min+1&&(c[0]==='none'||m<=n*.6))out.push({k:cat.k,c});};
      add(['none']);for(const ch of AZ){add(['start',ch]);add(['end',ch]);}for(let v=3;v<=12;v++)add(['len',v]);[8,9,10,11,12,14].forEach(v=>add(['long',v]));[3,4,5].forEach(v=>add(['short',v]));add(['dbl']);add(['words']);for(const ch of 'JKQVWXZ')add(['has',ch]);if(its.some(it=>CONT[it.tag]))Object.keys(CONT).forEach(t=>add(['cont',t]));});return out;}
  /* the level's running order: categories take turns so one day never asks the same category twice */
  const POOL={};
  function pool(lv,cyc){const old=cyc==null,pk=lv+(old?'':':'+cyc);if(POOL[pk])return POOL[pk];const R=rng(9173+LV.indexOf(lv)*131+(old?0:(cyc+1)*7919)),sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;},by={};combos(lv,old).forEach(x=>{(by[x.k]=by[x.k]||[]).push(x);});
    const ks=Object.keys(by).sort();ks.forEach(k=>sh(by[k]));const out=[];
    /* each day takes the five categories with the most questions still unused (ties broken by chance), so the big lists do not pile up at the end */
    for(;;){const live=ks.filter(k=>by[k].length);if(live.length<N)break;const ord=sh(live.slice()).sort((a,b)=>by[b].length-by[a].length).slice(0,N);sh(ord).forEach(k=>out.push(by[k].pop()));}
    return POOL[pk]=out;}
  function prompt(lv,x,depth,old){const cat=BY[x.k],set=[],fm={},its=old?cat.items.slice(0,cat.n0):cat.items,n0=its.length,base=cat.nplain,eff={};its.forEach((it,i)=>{const f=fits(it,x.c);if(f>=0){set.push(i);fm[i]=f;/* an answer that only fits under its other name is a less obvious pick than its place in the list says */eff[i]=(it.com?base*(.15+.3*((it.forms[0].L.charCodeAt(0)*7+it.forms[0].L.length*13+i)%100)/100):i)+(f>0?Math.max(8,n0*.08):0);}});set.sort((p,q)=>eff[p]-eff[q]||p-q);const C=CFG[lv];let b=Math.max(1,depth||1);while(b>1&&set.length-b<C.min)b--;
    const open=set.slice(b),m=open.length,n=its.length,score={};open.forEach((i,p)=>{const loc=m>1?p/(m-1):1,glo=n>1?Math.min(1,eff[i]/(n-1)):1;score[i]=Math.max(1,Math.min(10,Math.round(1+9*(.6*loc+.4*glo))));});
    return {k:x.k,c:x.c,text:cat.a+words(x.c),ban:set.slice(0,b),open,score,fm,n:m};}
  function day(seed,lv){const d=seed-20261206,li=LV.indexOf(lv),P=pool(lv,d>=0&&d<OLD_DAYS?null:0);let xs,depth=1;
    if(d>=0&&d<OLD_DAYS){const at=d*N,cyc=Math.floor(at/P.length);depth=1+cyc%3;xs=P.slice(at%P.length,at%P.length+N);}
    /* from then on: every list in play, and each time round the questions are dealt in a new order so the same five never meet twice */
    else if(d>=OLD_DAYS&&d<40000){const e=(d-OLD_DAYS)*N,cyc=Math.floor(e/P.length),at=e%P.length,Q=cyc?pool(lv,cyc):P;depth=1+cyc%3;xs=Q.length>=at+N?Q.slice(at,at+N):pool(lv,cyc+500).slice(0,N);}
    else{const R=rng(seed*17+li),used={};xs=[];for(let t=0;xs.length<N&&t<500;t++){const x=P[Math.floor(R()*P.length)];if(!used[x.k]){used[x.k]=1;xs.push(x);}}}
    return {seed,lv,C:CFG[lv],prompts:xs.map(x=>prompt(lv,x,depth+(lv==='insane'?1:0),d>=0&&d<OLD_DAYS))};}
  /* typing: exact names and listed other names always count; a near miss counts only when it is close to exactly one name */
  function dist(a,b,max){const n=a.length,m=b.length;if(Math.abs(n-m)>max)return 99;let p2=null,p=[],c;for(let j=0;j<=m;j++)p[j]=j;for(let i=1;i<=n;i++){c=[i];let lo=i;for(let j=1;j<=m;j++){const co=a[i-1]===b[j-1]?0:1;let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+co);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c[j]=v;if(v<lo)lo=v;}if(lo>max)return 99;p2=p;p=c;}return p[m];}
  /* which listed spelling the typed text means: exact first, then simple plurals, then a near miss that is close to one answer only */
  function find(cat,text){const n=norm(text);if(!n)return null;const m=cat.map;if(m[n])return n;const tries=[];if(n.length>3&&n.slice(-1)==='s')tries.push(n.slice(0,-1));if(n.length>4&&n.slice(-2)==='es')tries.push(n.slice(0,-2));if(n.length>4&&n.slice(-3)==='ies')tries.push(n.slice(0,-3)+'y');if(n.length>4&&n.slice(-3)==='ves')tries.push(n.slice(0,-3)+'f',n.slice(0,-3)+'fe');for(const t of tries)if(m[t])return t;if(m[n+'s'])return n+'s';
    const max=n.length>=11?3:n.length>=7?2:n.length>=5?1:0;if(max){let best=99,hit=null,tie=false;for(const k of cat.keys){if(k.length<5)continue;let d=dist(n,k,max);for(const t of tries)d=Math.min(d,dist(t,k,max));if(d<best){best=d;hit=k;tie=false;}else if(d===best&&d<99&&m[k][0]!==m[hit][0])tie=true;}if(best<=max&&!tie)return hit;if(best<=max&&tie)return null;}
    /* last, the same consonants in the same order ("brocolli", "rhinocerous", "phillipeens") */
    const z=skel(n);if(z.length>=3&&n.length>=6&&cat.sk[z]&&Math.abs(cat.sk[z].length-n.length)<=3)return cat.sk[z];return null;}
  function judge(D,i,text){const P=D.prompts[i],cat=BY[P.k],k=find(cat,text);if(k==null)return {r:'unknown'};const v=cat.map[k][0];if(v<0)return {r:'decoy',name:cat.decoy[-1-v]};const it=cat.items[v],f=Math.max(0,cat.map[k][1]),typed=it.forms[f].s;if(P.ban.indexOf(v)>=0)return {r:'banned',name:typed};
    if(P.score[v]==null)return {r:'nofit',name:typed};const letter=P.c[0]!=='none'&&P.c[0]!=='cont';if(letter&&!fitF(it.forms[f],P.c))return {r:'nofit',name:typed,other:it.forms[P.fm[v]].s};return {r:'ok',name:typed,idx:v,score:P.score[v]};}
  const nameOf=(P,i)=>{const it=BY[P.k].items[i];return it.forms[P.fm&&P.fm[i]!=null?P.fm[i]:0].s;};
  /* the highest-scoring answers, for the reveal */
  function top(P,n){return P.open.slice().sort((a,b)=>P.score[b]-P.score[a]||a-b).slice(0,n||3).map(i=>({name:nameOf(P,i),score:P.score[i]}));}
  /* a round: q is the order of prompts still to answer. A pass sends the prompt to the back of the line once; passed again (or last in line) it is given up. */
  function start(D){return {q:D.prompts.map((_,i)=>i),ans:[],passed:{},dbl:false,miss:0};}
  function give(D,g,res,dbl){const i=g.q.shift(),d=!!dbl&&!g.dbl;if(d)g.dbl=true;const pts=d?(res.score>=DBL?res.score*2:0):res.score;g.ans[i]={name:res.name,score:res.score,dbl:d,pts};return g.ans[i];}
  function pass(D,g){const i=g.q[0];if(!g.passed[i]&&g.q.length>1){g.passed[i]=1;g.q.push(g.q.shift());return {later:true,i};}g.q.shift();g.ans[i]={pass:true,pts:0,score:0};return {later:false,i};}
  const total=g=>g.ans.reduce((n,a)=>n+(a?a.pts:0),0);
  return {CFG,LV,N,MISS,DBL,CATS,BY,norm,combos,pool,day,judge,find,top,nameOf,start,give,pass,total,rng,MAX:N*10+10};
})();
if(typeof module!=='undefined')module.exports=OL;
