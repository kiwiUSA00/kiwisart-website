/* Outlier: the rules. Five prompts a day, each a category with a condition ("a country that starts with M").
   Any answer that fits scores, but the less obvious it is the more it earns (1 to 10). The most obvious answer is banned.
   Each list (in data.txt) is written in order from the answer most people would give first to the ones few would think of; that order sets the scores.
   rules.js is built from this file by build_rules.py. */
const OL=(()=>{
  const rng=s=>{s=(s>>>0)||9;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const LV=['easy','medium','hard','insane'],CFG={easy:{t:'Easy',secs:120,min:6,kinds:['none','start','cont']},medium:{t:'Medium',secs:90,min:6,kinds:['none','start','cont','end','words','dbl']},hard:{t:'Hard',secs:75,min:5,kinds:['none','start','cont','end','words','dbl','len','long','short','has']},insane:{t:'Expert',secs:60,min:4,kinds:['start','cont','end','words','dbl','len','long','short','has']}};
  const N=5,MISS=3,DBL=7,AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ',CONT={AF:'Africa',AS:'Asia',EU:'Europe',NA:'North America',SA:'South America',OC:'Oceania'};
  const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,'and').replace(/^the\s+/,'').replace(/[^a-z0-9]/g,'');
  const RAW=__CATS__;
  /* each category: the answers in order of obviousness, the names that are known but do not count, and a lookup from every spelling */
  const CATS=RAW.map(c=>{const items=[],decoy=[],map={};c.it.split(';').forEach(s=>{const p=s.split('|'),a=p[0].split('@'),name=a[0],tag=a[1]||'';if(tag==='X'){const j=decoy.length;decoy.push(name);[name].concat(p.slice(1)).forEach(k=>{if(map[norm(k)]==null)map[norm(k)]=-1-j;});return;}
      const L=name.toUpperCase().replace(/[^A-Z]/g,''),i=items.length;items.push({name,tag,L,words:name.trim().split(/[\s-]+/).length});[name].concat(p.slice(1)).forEach(k=>{const n=norm(k);if(map[n]==null||map[n]<0)map[n]=i;});});
    return {k:c.k,a:c.a,p:c.p,lv:c.lv,only:c.only||null,items,decoy,map,keys:Object.keys(map)};}),BY={};CATS.forEach(c=>{BY[c.k]=c;});
  const fits=(it,c)=>{const k=c[0],v=c[1];return k==='none'?true:k==='start'?it.L[0]===v:k==='end'?it.L[it.L.length-1]===v:k==='len'?it.L.length===v:k==='long'?it.L.length>=v:k==='short'?it.L.length<=v:k==='dbl'?/(.)\1/.test(it.L):k==='words'?it.words>=2:k==='has'?it.L.indexOf(v)>=0:k==='cont'?it.tag===v:false;};
  const words=c=>{const k=c[0],v=c[1];return k==='none'?'':k==='start'?' that starts with '+v:k==='end'?' that ends with '+v:k==='len'?' with exactly '+v+' letters':k==='long'?' with '+v+' or more letters':k==='short'?' with '+v+' letters or fewer':k==='dbl'?' with a double letter':k==='words'?' with two or more words':k==='has'?' with '+('AEFHILMNORSX'.indexOf(v)>=0?'an ':'a ')+v+' in it':' in '+CONT[v];};
  /* every category-and-condition pair a level can ask */
  function combos(lv){const C=CFG[lv],li=LV.indexOf(lv),out=[];CATS.forEach(cat=>{if(cat.lv>li)return;const n=cat.items.length,add=c=>{if(C.kinds.indexOf(c[0])<0||(cat.only&&cat.only.indexOf(c[0])<0))return;const m=cat.items.filter(it=>fits(it,c)).length;if(m>=C.min+1&&(c[0]==='none'||m<=n*.6))out.push({k:cat.k,c});};
      add(['none']);for(const ch of AZ){add(['start',ch]);add(['end',ch]);}for(let v=3;v<=12;v++)add(['len',v]);[8,9,10,11,12,14].forEach(v=>add(['long',v]));[3,4,5].forEach(v=>add(['short',v]));add(['dbl']);add(['words']);for(const ch of 'JKQVWXZ')add(['has',ch]);if(cat.items.some(it=>CONT[it.tag]))Object.keys(CONT).forEach(t=>add(['cont',t]));});return out;}
  /* the level's running order: categories take turns so one day never asks the same category twice */
  const POOL={};
  function pool(lv){if(POOL[lv])return POOL[lv];const R=rng(9173+LV.indexOf(lv)*131),sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;},by={};combos(lv).forEach(x=>{(by[x.k]=by[x.k]||[]).push(x);});
    const ks=Object.keys(by).sort();ks.forEach(k=>sh(by[k]));const out=[];
    /* each day takes the five categories with the most questions still unused (ties broken by chance), so the big lists do not pile up at the end */
    for(;;){const live=ks.filter(k=>by[k].length);if(live.length<N)break;const ord=sh(live.slice()).sort((a,b)=>by[b].length-by[a].length).slice(0,N);sh(ord).forEach(k=>out.push(by[k].pop()));}
    return POOL[lv]=out;}
  function prompt(lv,x,depth){const cat=BY[x.k],set=[];cat.items.forEach((it,i)=>{if(fits(it,x.c))set.push(i);});const C=CFG[lv];let b=Math.max(1,depth||1);while(b>1&&set.length-b<C.min)b--;
    const open=set.slice(b),m=open.length,n=cat.items.length,score={};open.forEach((i,p)=>{const loc=m>1?p/(m-1):1,glo=n>1?i/(n-1):1;score[i]=Math.max(1,Math.min(10,Math.round(1+9*(.6*loc+.4*glo))));});
    return {k:x.k,c:x.c,text:cat.a+words(x.c),ban:set.slice(0,b),open,score,n:m};}
  function day(seed,lv){const P=pool(lv),d=seed-20261206,li=LV.indexOf(lv);let xs,depth=1;
    if(d>=0&&d<40000){const at=d*N,cyc=Math.floor(at/P.length);depth=1+cyc%3;xs=P.slice(at%P.length,at%P.length+N);}
    else{const R=rng(seed*17+li),used={};xs=[];for(let t=0;xs.length<N&&t<500;t++){const x=P[Math.floor(R()*P.length)];if(!used[x.k]){used[x.k]=1;xs.push(x);}}}
    return {seed,lv,C:CFG[lv],prompts:xs.map(x=>prompt(lv,x,depth+(lv==='insane'?1:0)))};}
  /* typing: exact names and listed other names always count; a near miss counts only when it is close to exactly one name */
  function dist(a,b,max){const n=a.length,m=b.length;if(Math.abs(n-m)>max)return 99;let p2=null,p=[],c;for(let j=0;j<=m;j++)p[j]=j;for(let i=1;i<=n;i++){c=[i];let lo=i;for(let j=1;j<=m;j++){const co=a[i-1]===b[j-1]?0:1;let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+co);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c[j]=v;if(v<lo)lo=v;}if(lo>max)return 99;p2=p;p=c;}return p[m];}
  function find(cat,text){const n=norm(text);if(!n)return null;const m=cat.map;let v=m[n];if(v==null&&n.length>3&&n.slice(-1)==='s')v=m[n.slice(0,-1)];if(v==null&&n.length>4&&n.slice(-2)==='es')v=m[n.slice(0,-2)];if(v==null&&n.length>4&&n.slice(-3)==='ies')v=m[n.slice(0,-3)+'y'];if(v==null&&n.length>4&&n.slice(-3)==='ves'){v=m[n.slice(0,-3)+'f'];if(v==null)v=m[n.slice(0,-3)+'fe'];}
    if(v==null){const max=n.length>=9?2:n.length>=5?1:0;if(max){let best=99,hit=null,tie=false;for(const k of cat.keys){if(k.length<5)continue;const d=dist(n,k,max);if(d<best){best=d;hit=m[k];tie=false;}else if(d===best&&d<99&&m[k]!==hit)tie=true;}if(best<=max&&!tie)v=hit;}}
    return v==null?null:v;}
  function judge(D,i,text){const P=D.prompts[i],cat=BY[P.k],v=find(cat,text);if(v==null)return {r:'unknown'};if(v<0)return {r:'decoy',name:cat.decoy[-1-v]};const name=cat.items[v].name;if(P.ban.indexOf(v)>=0)return {r:'banned',name};if(P.score[v]==null)return {r:'nofit',name};return {r:'ok',name,idx:v,score:P.score[v]};}
  const nameOf=(P,i)=>BY[P.k].items[i].name;
  /* the highest-scoring answers, for the reveal */
  function top(P,n){return P.open.slice().sort((a,b)=>P.score[b]-P.score[a]||a-b).slice(0,n||3).map(i=>({name:nameOf(P,i),score:P.score[i]}));}
  function start(D){return {i:0,ans:[],dbl:false,miss:0};}
  function give(D,g,res,dbl){const d=!!dbl&&!g.dbl;if(d)g.dbl=true;const pts=d?(res.score>=DBL?res.score*2:0):res.score;g.ans[g.i]={name:res.name,score:res.score,dbl:d,pts};g.i++;return g.ans[g.i-1];}
  function pass(D,g){g.ans[g.i]={pass:true,pts:0,score:0};g.i++;}
  const total=g=>g.ans.reduce((n,a)=>n+(a?a.pts:0),0);
  return {CFG,LV,N,MISS,DBL,CATS,BY,norm,combos,pool,day,judge,find,top,nameOf,start,give,pass,total,rng,MAX:N*10+10};
})();
if(typeof module!=='undefined')module.exports=OL;
