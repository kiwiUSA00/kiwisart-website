/* Hive: rules. Seven letters; make words of four letters or more that use the center letter. Letters can repeat.
   REQ holds the everyday words that count toward the target; BON holds rarer words that are accepted and scored as a bonus.
   Both come from the open SCOWL word lists (sizes 10 to 50), split by how common each word is, with offensive words removed.
   No puzzle uses the letter S. scripts/banks/hive-*.js rebuild the lists and the puzzle bank. */
const HV=(function(){
  const REQ=/*REQ*/'',BON=/*BON*/'',BANK=/*BANK*/{};
  const CFG={easy:{t:'Meadow',pct:.3},medium:{t:'Orchard',pct:.4},hard:{t:'Heather',pct:.5},insane:{t:'Manuka',pct:.65}};
  const HINT=2,NAMES=['Buzz','Clover','Honey','Drone','Nectar','Pollen','Wax','Bumble','Thyme','Dew'];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  let RS=null,BS=null,RA=null,BA=null;const load=()=>{if(!RS){RA=REQ.split(' ');BA=BON.split(' ');RS=new Set(RA);BS=new Set(BA);}};
  const mask=w=>{let b=0;for(let i=0;i<w.length;i++)b|=1<<(w.charCodeAt(i)-97);return b;};
  const pts=(w,full)=>(w.length===4?1:w.length)+(full?7:0);
  function day(seed,lv){load();const C=CFG[lv],b=BANK[lv],n=b.length/7,i=(((seed-20261206)%n)+n)%n,L=b.substr(i*7,7).split(''),all=mask(L.join('')),cb=1<<(L[0].charCodeAt(0)-97);
    const fit=A=>A.filter(w=>{const m=mask(w);return (m&~all)===0&&(m&cb);}),ans=fit(RA),bon=fit(BA),max=ans.reduce((a,w)=>a+pts(w,mask(w)===all),0),r=rng(seed*61+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const target=Math.ceil(max*C.pct);
    return {lv,C,seed,idx:i,L,center:L[0],all,ans,bon:new Set(bon),nbon:bon.length,max,target,pg:ans.filter(w=>mask(w)===all),rival:{name:NAMES[Math.floor(r()*NAMES.length)],score:target}};}
  const start=D=>({found:[],bonus:[],score:0,hints:0,told:[]});
  /* try a word: {ok,pts,pangram,bonus} or {err} */
  function guess(D,st,w){w=String(w||'').toLowerCase();if(w.length<4)return {err:'short'};for(let i=0;i<w.length;i++)if(D.L.indexOf(w[i])<0)return {err:'letters'};if(w.indexOf(D.center)<0)return {err:'center'};
    if(st.found.indexOf(w)>=0||st.bonus.indexOf(w)>=0)return {err:'found'};const full=mask(w)===D.all;
    if(D.ans.indexOf(w)>=0){const p=pts(w,full);st.found.push(w);st.score+=p;return {ok:true,pts:p,pangram:full,bonus:false};}
    if(D.bon.has(w)){const p=pts(w,full);st.bonus.push(w);st.score+=p;return {ok:true,pts:p,pangram:full,bonus:true};}return {err:'unknown'};}
  /* a nudge toward a word not found yet: its first two letters and its length. Costs points. */
  function hint(D,st){const left=D.ans.filter(w=>st.found.indexOf(w)<0&&st.told.indexOf(w)<0);if(!left.length)return null;left.sort((a,b)=>a.length-b.length||(a<b?-1:1));const w=left[Math.floor(left.length/3)];st.told.push(w);st.hints++;st.score=Math.max(0,st.score-HINT);return {start:w.slice(0,2),len:w.length};}
  const total=st=>st.score,cleared=(D,st)=>st.found.length>=D.ans.length;
  return {CFG,HINT,day,start,guess,hint,total,cleared,pts,mask,rng};
})();
if(typeof module!=='undefined')module.exports=HV;
