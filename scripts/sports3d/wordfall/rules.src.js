/* Wordfall: rules. Letter blocks fall one at a time into a well 6 wide. You pick the column. Whenever three or more blocks in a
   line spell a word, reading left to right along a row, or up or down a column, they clear and the blocks above drop,
   which can set off another word. The run ends when the letters run out or a column is full to the top.
   WORDS is everyday words of 3 to 8 letters from the open SCOWL lists (scripts/banks/wordfall-list.js rebuilds it). */
const WF=(function(){
  const WORDS=/*WORDS*/'';
  const W=6,CFG={/* Dec 25 2026: players found it hard. First two levels: rival about a quarter lower; the first level has no falling clock (fall:0 = the block waits) */easy:{t:'Picture book',H:8,N:40,fall:0,target:720},medium:{t:'Paperback',H:8,N:55,fall:7,target:1200},hard:{t:'Thriller',H:8,N:70,fall:5,target:1750},insane:{t:'Dictionary',H:7,N:90,fall:3.6,target:2300}};
  const NAMES=['Paige','Quill','Dewey','Novella','Margin','Serif','Index','Folio','Rune','Verso'];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  let SET=null;const dict=()=>SET||(SET=new Set(WORDS.split(' ')));
  const VOW='eeeeeeaaaaaiiiiooooouu',CON='ttttttnnnnnrrrrrsssssllllddddgggbbccmmmpppphhhffwwyykv';
  /* the day's letters: about four vowels in ten, never four consonants or three vowels in a row */
  function day(seed,lv){const C=CFG[lv],r=rng(seed*67+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const seq=[];let cv=0,cc=0;for(let i=0;i<C.N;i++){let v=r()<.41;if(cc>=3)v=true;if(cv>=2)v=false;const s=v?VOW:CON;seq.push(s[Math.floor(r()*s.length)]);if(v){cv++;cc=0;}else{cc++;cv=0;}}
    return {lv,C,seed,W,H:C.H,N:C.N,seq,rival:{name:NAMES[Math.floor(r()*NAMES.length)],score:Math.round(C.target*(.94+r()*.12)/10)*10}};}
  /* g[c] is a column, bottom first */
  const start=D=>({g:[...Array(W)].map(()=>[]),idx:0,hold:null,held:false,score:0,words:[],best:null,maxCombo:0,over:false,full:false});
  const cur=(D,st)=>st.idx<D.N?D.seq[st.idx]:null,next=(D,st,k)=>st.idx+k<D.N?D.seq[st.idx+k]:null;
  const canPlace=(D,st,c)=>st.g[c].length<D.H;
  /* the longest word on the board; rows read left to right, columns top to bottom or bottom to top */
  function find(D,g){const S=dict();let best=null;const take=(cells,s)=>{for(let a=0;a<s.length;a++)for(let b=s.length;b-a>=3;b--){if(best&&b-a<=best.w.length)break;const w=s.slice(a,b);if(S.has(w)){best={w,cells:cells.slice(a,b)};break;}}};
    for(let r=0;r<D.H;r++){let cells=[],s='';for(let c=0;c<=W;c++){const ch=c<W?g[c][r]:null;if(ch){cells.push([c,r]);s+=ch;}else{if(s.length>=3)take(cells,s);cells=[];s='';}}}
    for(let c=0;c<W;c++){const col=g[c];if(col.length>=3){const cells=[],n=col.length;let s='';for(let r=n-1;r>=0;r--){cells.push([c,r]);s+=col[r];}take(cells,s);
      /* and bottom to top, the order the blocks were dropped in */const up=[];let u='';for(let r=0;r<n;r++){up.push([c,r]);u+=col[r];}take(up,u);}}
    return best;}
  /* settle the board: clear words one at a time until none is left. Returns the steps, for the picture to follow. */
  function settle(D,st){const steps=[];let combo=0;for(let guard=0;guard<40;guard++){const f=find(D,st.g);if(!f)break;combo++;const pts=f.w.length*f.w.length*10/* Dec 30 2026: chain words score at face value. The old ×2, ×3 multiplier let a player who never read the letters beat the rival more often than not */;st.score+=pts;st.words.push(f.w);if(!st.best||pts>st.best.pts)st.best={w:f.w,pts};st.maxCombo=Math.max(st.maxCombo,combo);
      const byCol={};f.cells.forEach(([c,r])=>{(byCol[c]=byCol[c]||[]).push(r);});Object.keys(byCol).forEach(c=>{byCol[c].sort((a,b)=>b-a).forEach(r=>st.g[c].splice(r,1));});steps.push({word:f.w,cells:f.cells,pts,combo});}
    return steps;}
  /* drop the current letter into column c */
  function place(D,st,c){if(st.over||st.idx>=D.N||!canPlace(D,st,c))return null;const ch=D.seq[st.idx],r=st.g[c].length;st.g[c].push(ch);st.idx++;st.held=false;const steps=settle(D,st);
    if(st.idx>=D.N&&st.hold){/* the held letter comes back as the last one */D.seq=D.seq.concat([st.hold]);D.N++;st.hold=null;st.held=true;}
    if(st.idx>=D.N)st.over=true;else if(st.g.every(col=>col.length>=D.H)){st.over=true;st.full=true;}
    return {ch,c,r,steps};}
  /* swap the falling letter with the one set aside (once per letter) */
  function hold(D,st){if(st.over||st.held||st.idx>=D.N)return false;const ch=D.seq[st.idx];if(st.hold==null){if(st.idx+1>=D.N)return false;st.hold=ch;D.seq.splice(st.idx,1);D.N--;}else{D.seq[st.idx]=st.hold;st.hold=ch;}st.held=true;return true;}
  return {W,CFG,day,start,cur,next,canPlace,find,place,hold,rng,dict};
})();
if(typeof module!=='undefined')module.exports=WF;
