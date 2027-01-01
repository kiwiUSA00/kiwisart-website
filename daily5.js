/* Daily sets (kiwisart.com): Puzzle 5, Word 5, Trivia 5, Sports 5, Arcade 5, Cards 5, Brain 5. Five games each, one streak per set.
   Any level counts, but only a solved puzzle (not a revealed one). One streak for finishing all five each day.
   Used by the games hub (KD5.card) and by the five game pages (a small "next game" bar). Progress lives in this browser. */
(function(){
  /* Puzzle 5 (was the Daily 5; keeps its streak). Troy, Dec 24 2026: don't fill a set with one family, so only Tally and Tally Duel from the Tally family; Balance added, Tally Slide out. */
  const G=[{g:'tally',t:'Tally'},{g:'slideduel',t:'Tally Duel',n:'Duel',pre:'ksdu1',any:1},{g:'balance',t:'Balance',pre:'kb1',dn:1},{g:'split',t:'Split',pre:'ks1',dn:1},{g:'sixes',t:'Sixes',pre:'ksx1'}];
  /* Word 5 (Troy, Dec 24 2026): LineUp only from its family; Wordfall and Hive replace LineUp Run and LineUp Duel */
  const W=[{g:'lineup',t:'LineUp',pre:'kln1'},{g:'wordfall',t:'Wordfall',pre:'kwfall1',any:1},{g:'hive',t:'Hive',pre:'khive1',any:1},{g:'infill',t:'Infill',pre:'kif1'},{g:'twofold',t:'Twofold',pre:'ktf1'}];
  /* Sports 5 (Troy's pick, Dec 23 2026): Posts, Pin, Archery, Biathlon, Darts. Any level counts. */
  const SP=[{g:'posts',t:'Posts',pre:'kpst2'},{g:'pin',t:'Pin',pre:'kpg1'},{g:'archery',t:'Archery',pre:'karc1'},{g:'biathlon',t:'Biathlon',pre:'kbia1'},{g:'darts',t:'Darts',pre:'kdrt1'}];
  SP.forEach(x=>x.any=1);
  /* Cards 5 (cards and dice) and Brain 5, added Dec 23 2026. Cards 5 is Troy's pick since Jan 1 2027: Pyramid and Strokes in, Rack and Shut out. */
  const CD=[{g:'deal',t:'Deal',pre:'kdeal1',any:1},{g:'eights',t:'Eights',pre:'kei1'},{g:'pyramid',t:'Pyramid',pre:'kpyr1',any:1},{g:'strokes',t:'Strokes',pre:'kso2'},{g:'zilch',t:'Zilch',pre:'kzl1'}];
  const BR=[{g:'crowns',t:'Crowns',pre:'kcrown1'},{g:'jam',t:'Jam',pre:'kjam1'},{g:'sweep',t:'Sweep',pre:'ksweep1'},{g:'tiles',t:'Tiles',pre:'ktiles1'},{g:'merge',t:'Merge',pre:'kmerge1'}];
  BR.forEach(x=>x.any=1);
  /* Trivia 5 and Arcade 5, added Dec 27 2026 with the hub's new Trivia and Arcade sections. Cipher fills the fifth Trivia place until there is a fifth trivia game. */
  const TR=[{g:'outlier',t:'Outlier',pre:'koutl2'},{g:'globe',t:'Globe',pre:'kglobe1'},{g:'ballpark',t:'Ballpark',pre:'kbpark1'},{g:'timeline',t:'Timeline',pre:'ktline1'},{g:'cipher',t:'Cipher',pre:'kcipher1'}];
  const AR=[{g:'siege',t:'Siege',pre:'ksiege1'},{g:'plink',t:'Plink',pre:'kplink1'},{g:'stackem',t:'Stack ’Em',n:'Stack',pre:'kstack1'},{g:'pinball',t:'Pinball',pre:'kpinb1'},{g:'brick',t:'Brick',pre:'kbrk2'}];
  TR.forEach(x=>x.any=1);AR.forEach(x=>x.any=1);
  /* each set can point at its family's levels ladder: lv() returns the level the player is on */
  const top=k=>{const p=get(k)||{};let t=Math.max(1,p.top||1);const st=p.stars||{};while(t<50&&(st[t]||0)>0)t++;return Math.min(50,t);};
  const SETS=[{id:'d5',name:'Puzzle 5',tab:'Puzzle',sk:'ka-d5',lead:'Five number puzzles, one streak',games:()=>G,lv:{t:'Slide Levels',href:'/slide/#levels',n:()=>top('ktsl1-lvp')}},
    {id:'w5',name:'Word 5',tab:'Word',sk:'ka-w5',lead:'Five word games, one streak',games:()=>W,lv:{t:'LineUp Levels',href:'/lineup/levels/',n:()=>top('kll1-p')}},
    {id:'t5',name:'Trivia 5',tab:'Trivia',sk:'ka-t5',lead:'Five trivia games, one streak',games:()=>TR},
    {id:'s5',name:'Sports 5',tab:'Sports',sk:'ka-s5',lead:'Five sports, one streak',games:()=>SP},
    {id:'a5',name:'Arcade 5',tab:'Arcade',sk:'ka-a5',lead:'Five arcade games, one streak',games:()=>AR},
    {id:'c5',name:'Cards 5',tab:'Cards',sk:'ka-c5',lead:'Five card and dice games, one streak',games:()=>CD},
    {id:'b5',name:'Brain 5',tab:'Brain',sk:'ka-b5',lead:'Five brain games, one streak',games:()=>BR}];
  SETS.forEach(x=>{x.sub='today’s set';x.url='https://kiwisart.com/games/';});
  const setOf=id=>SETS.find(s=>s.id===id)||SETS[0];
  const LV=['easy','medium','hard','insane'],EM={easy:'🟩',medium:'🟨',hard:'🟧',insane:'🟥'};
  const get=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
  const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function day(){const n=new Date();return Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(2026,11,6))/864e5);}
  function ymd(){const n=new Date();return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`;}
  // levels of one game solved today (revealed puzzles don't count)
  function solved(x){const a=solved0(x);try{if(window.KA_XDONE)KA_XDONE.levels(x.g).forEach(l=>{if(a.indexOf(l)<0)a.push(l);});}catch(e){}return a;}
  function solved0(x){const D=day(),out=[];
    if(x.any){const p=`${x.pre}-${D}-`;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf(p)===0){const v=get(k);if(v&&v.st==='done')out.push(k.slice(p.length));}}}catch(e){}return out;}
    for(const l of LV){let ok=false;
      if(x.g==='tally'){const k=`${ymd()}:${l}-0`,t=(get('hd-times')||{})[k],r=(get('hd-run')||{})[k];ok=!!((t&&t.best)||(r&&r.solved));}
      else if(x.dn){const s=get(`${x.pre}-${D}-${l}`);ok=!!(s&&s.done&&!s.done.revealed);}
      else{const s=get(`${x.pre}-${D}-${l}`);ok=!!(s&&s.st==='done');}
      if(ok)out.push(l);}
    return out;}
  function state(id){const D=day(),S=setOf(id),rows=S.games(D).map(x=>{const lv=solved(x);return {g:x.g,t:x.t,n:x.n||x.t,href:'/'+x.g+'/',lv,done:lv.length>0};});
    const n=rows.filter(r=>r.done).length,all=n===rows.length;
    // streak: consecutive days with all five solved
    const s=get(S.sk)||{last:-1e9,n:0,best:0};
    if(all&&s.last!==D){s.n=s.last===D-1?s.n+1:1;s.best=Math.max(s.best||0,s.n);s.last=D;put(S.sk,s);}
    const streak=s.last>=D-1?s.n:0;
    return {id:S.id,set:S,day:D,rows,n,all,streak,best:s.best||0,next:rows.find(r=>!r.done)||null};}
  // e.g. "🟩🟨⬜⬜ Tally": one square per level (Easy, Medium, Hard, Insane), coloured when solved today
  const ICO={slideduel:'🆚',lineupduel:'🆚',lineuprun:'🏃',infill:'🧩',twofold:'🧵',tally:'🎲',split:'✂️',sixes:'🔢',lineup:'🔠',slide:'↔️',pin:'⛳',penalty:'⚽',spare:'🎳',darts:'🎯',stones:'🥌',posts:'🏈',pinround:'⛳',archery:'🏹',slalom:'⛷️',break:'🎱',skijump:'🎿',sticky:'🏏',bowls:'🟢',biathlon:'🎿',deal:'🃏',pyramid:'🔺',strokes:'⛳',eights:'🎴',rack:'🀄',shut:'🎲',zilch:'🎲',crowns:'👑',jam:'🚗',sweep:'💣',tiles:'🀄',merge:'🍉',wordfall:'🔤',hive:'🐝',balance:'⚖️'};
  function shareText(st){const n=new Date(),dt=n.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
    const head=st.all?`✅ All 5 done${st.streak>1?` · 🔥 ${st.streak}-day streak`:''}`:`${st.n} of 5 done${st.streak>1?` · 🔥 ${st.streak}-day streak`:''}`;
    const sp=st.set.games(st.day).every(x=>x.any);/* sets where any level counts show ticks, not level squares */
    return `🥝 Kiwi ${st.set.name} · ${dt}\n${head}\n\n`+st.rows.map(r=>(sp||/slide|duel|run|twofold|deal|wordfall|hive/.test(r.g)?(r.done?'✅':'⬜'):LV.map(l=>r.lv.includes(l)?EM[l]:'⬜').join(''))+` ${ICO[r.g]||''} ${r.t}`).join('\n')+
      (sp?'\n\n':'\n\n🟩 Easy 🟨 Medium 🟧 Hard 🟥 Insane\n')+'Can you do all five? '+st.set.url;}
  function toast(t){const d=document.createElement('div');d.className='d5toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200);}
  async function share(st){const txt=shareText(st);try{if(window.gtag)gtag('event','daily5_share',{streak:st.streak,set:st.id});}catch(e){}
    try{if(navigator.share){await navigator.share({text:txt});return;}}catch(e){if(e&&e.name==='AbortError')return;}
    try{await navigator.clipboard.writeText(txt);toast('Copied. Paste it anywhere!');}catch(e){toast('Could not copy');}}
  const css=`.d5{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:10px;padding:14px 12px 12px;border:2px solid #141414;border-radius:20px;box-shadow:var(--shadow,0 4px 0 #141414);color:#fff;
  background:radial-gradient(circle at 88% -10%,rgba(255,255,255,.35),transparent 42%),linear-gradient(135deg,#ff9b3d 0%,#ff5f7e 52%,#7b61ff 100%)}
.d5:before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.22;background-image:radial-gradient(#fff 1.2px,transparent 1.6px);background-size:14px 14px}
.d5>*{position:relative}
.d5top{display:flex;align-items:center;gap:10px}
.d5ttl{display:flex;flex-direction:column;line-height:1.05}.d5ttl b{font:900 1.45rem var(--display,var(--body,system-ui));letter-spacing:-.01em;text-shadow:0 2px 0 rgba(20,20,20,.35)}
.d5ttl span{font:800 .78rem var(--body,system-ui);opacity:.9}
.d5st{margin-left:auto;display:flex;align-items:center;gap:6px;padding:5px 11px 5px 8px;border-radius:999px;background:rgba(20,20,20,.28);border:2px solid rgba(255,255,255,.55);font:900 .95rem var(--body,system-ui)}
.d5st .fl{font-size:1.25rem;line-height:1;filter:drop-shadow(0 1px 0 rgba(0,0,0,.3))}.d5st small{font:800 .68rem var(--body,system-ui);opacity:.9}
.d5st.zero .fl{filter:grayscale(1);opacity:.75}
.d5prog{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}.d5prog i{height:8px;border-radius:99px;background:rgba(255,255,255,.3)}.d5prog i.on{background:#fff;box-shadow:0 0 8px rgba(255,255,255,.8)}
.d5g{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}
.d5t{position:relative;display:flex;flex-direction:column;border-radius:14px;border:2px solid #141414;background:#141414;color:#fff;text-decoration:none;overflow:visible;box-shadow:0 3px 0 rgba(20,20,20,.45);transition:transform .15s}
.d5t:active{transform:translateY(2px)}
.d5t .art{aspect-ratio:1!important;border-radius:12px 12px 0 0;overflow:hidden;display:grid;place-items:center}
.d5t .art .fig{width:96%!important;aspect-ratio:1.3}
.d5t .nm{display:block;padding:3px 1px 4px;text-align:center;font:900 .66rem var(--body,system-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.d5t .ck{position:absolute;top:-7px;right:-7px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#2ecc71;color:#fff;border:2px solid #141414;font:900 .78rem var(--body,system-ui);box-shadow:0 2px 0 #141414}
.d5t.done .nm{background:#2ecc71;color:#0d3b1f;border-radius:0 0 12px 12px}
.d5t.nx{box-shadow:0 0 0 3px #ffd23f,0 0 16px 4px rgba(255,210,63,.75)}
.d5t .nxt{position:absolute;top:-9px;left:50%;transform:translateX(-50%);padding:1px 6px;border-radius:6px;background:#ffd23f;color:#141414;border:2px solid #141414;font:900 .56rem var(--body,system-ui);letter-spacing:.05em;font-style:normal}
.d5f{display:flex;align-items:center;gap:8px}.d5f span{flex:1;font:800 .84rem var(--body,system-ui);text-shadow:0 1px 0 rgba(20,20,20,.3)}
.d5f .btn{flex:none;min-height:42px;padding:4px 18px;font:900 .92rem var(--body,system-ui);border-radius:999px;border:2px solid #141414;background:#fff;color:#141414;text-decoration:none;display:inline-flex;align-items:center;gap:6px;cursor:pointer;box-shadow:0 3px 0 #141414}
.d5.all{background:radial-gradient(circle at 88% -10%,rgba(255,255,255,.4),transparent 45%),linear-gradient(135deg,#2ecc71 0%,#1fb6a8 50%,#3a7bff 100%)}
.d5 .cf{position:absolute;top:-12px;width:8px;height:12px;border-radius:2px;opacity:0;animation:d5cf 2.6s ease-in forwards;pointer-events:none}
@keyframes d5cf{0%{opacity:1;transform:translateY(0) rotate(0)}100%{opacity:0;transform:translateY(240px) rotate(540deg)}}
@media (prefers-reduced-motion:reduce){.d5 .cf{display:none}}
.d5bar{position:fixed;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:1000;width:min(94vw,440px);box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 12px;border-radius:999px;background:linear-gradient(135deg,#ff9b3d,#ff5f7e 52%,#7b61ff);border:2px solid #141414;color:#fff;font:800 .85rem var(--body,system-ui);box-shadow:0 6px 18px rgba(0,0,0,.25)}
.d5bar.btm{top:auto;bottom:max(10px,env(safe-area-inset-bottom))}
.d5bar .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 1px 0 rgba(20,20,20,.3)}.d5bar .dots{letter-spacing:1px;display:inline!important}.d5bar .t{white-space:nowrap!important}
.d5bar a,.d5bar button{flex:none;border:2px solid #141414;border-radius:999px;padding:6px 12px;font:900 .82rem var(--body,system-ui);background:#fff;color:#141414;text-decoration:none;cursor:pointer}
.d5bar .x{background:transparent;border:0;color:#fff;padding:4px 8px;font-size:1rem}
.d5toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#222;color:#fff;padding:9px 16px;border-radius:20px;font-size:14px;z-index:1001}
.d5tabs{display:flex;gap:6px;margin:-4px 0 0}
.d5tab{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;min-height:38px;padding:4px 10px;border-radius:999px;border:2px solid rgba(255,255,255,.55);background:rgba(20,20,20,.22);color:#fff;font:900 .86rem var(--body,system-ui);cursor:pointer}
.d5tab i{font:900 .7rem var(--body,system-ui);font-style:normal;padding:1px 7px;border-radius:99px;background:rgba(255,255,255,.28)}
.d5tab.on{background:#fff;color:#141414;border-color:#141414;box-shadow:0 3px 0 #141414}.d5tab.on i{background:#141414;color:#fff}
.d5tab.ok i{background:#2ecc71;color:#0d3b1f}
.d5lv{display:flex;align-items:center;gap:8px;padding:7px 8px 7px 12px;border-radius:14px;background:rgba(20,20,20,.3);border:2px solid rgba(255,255,255,.5);color:#fff;text-decoration:none;font:800 .8rem var(--body,system-ui)}
.d5lv b{font-weight:900;white-space:nowrap}.d5lv span{flex:1;min-width:0;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.d5lv em{flex:none;font-style:normal;font-weight:900;padding:4px 10px;border-radius:99px;background:#ffd23f;color:#141414;border:2px solid #141414}
.d5.w5{background:radial-gradient(circle at 88% -10%,rgba(255,255,255,.35),transparent 42%),linear-gradient(135deg,#7b61ff 0%,#c653e0 52%,#ff5f7e 100%)}
.d5bar.kd-w5{background:linear-gradient(135deg,#7b61ff,#c653e0 52%,#ff5f7e)}
.d5tab{padding:4px 6px;gap:5px;font-size:.82rem}
.d5tab{flex-direction:column;gap:1px;min-height:46px;padding:4px 2px;font-size:.8rem;min-width:0}.d5tab i{font-size:.64rem;padding:0 7px}
.d5tabs{overflow-x:auto;scrollbar-width:none;padding:0 0 4px;-webkit-overflow-scrolling:touch}.d5tabs::-webkit-scrollbar{display:none}.d5tab{flex:1 0 56px} .d5.t5{background:radial-gradient(circle at 88% -10%,rgba(255,255,255,.35),transparent 42%),linear-gradient(135deg,#e0559a 0%,#b23fb8 50%,#5a4bd6 100%)} .d5bar.kd-t5{background:linear-gradient(135deg,#e0559a,#b23fb8 50%,#5a4bd6)} .d5.a5{background:radial-gradient(circle at 88% -10%,rgba(255,255,255,.35),transparent 42%),linear-gradient(135deg,#ff8a3d 0%,#ef5350 50%,#a8326e 100%)} .d5bar.kd-a5{background:linear-gradient(135deg,#ff8a3d,#ef5350 50%,#a8326e)} .d5.c5{background:radial-gradient(circle at 88% -10%,rgba(255,255,255,.35),transparent 42%),linear-gradient(135deg,#e0263c 0%,#b3261e 45%,#3d2a6b 100%)}
.d5bar.kd-c5{background:linear-gradient(135deg,#e0263c,#b3261e 45%,#3d2a6b)}
.d5.b5{background:radial-gradient(circle at 88% -10%,rgba(255,255,255,.35),transparent 42%),linear-gradient(135deg,#2f7de1 0%,#3a56d8 50%,#16a3a3 100%)}
.d5bar.kd-b5{background:linear-gradient(135deg,#2f7de1,#3a56d8 50%,#16a3a3)}
.d5.s5{background:radial-gradient(circle at 88% -10%,rgba(255,255,255,.35),transparent 42%),linear-gradient(135deg,#12b886 0%,#1c9cf0 55%,#5b5bf0 100%)}
.d5f .btn.sm{padding:4px 12px;background:transparent;color:#fff;border-color:rgba(255,255,255,.7);box-shadow:none}
.d5bar.kd-s5{background:linear-gradient(135deg,#12b886,#1c9cf0 55%,#5b5bf0)}`;
  function addCss(){if(document.getElementById('d5css'))return;const s=document.createElement('style');s.id='d5css';s.textContent=css;document.head.appendChild(s);}
  // the hub card: each tile wears its game's own artwork from the hub
  function art(g){const f=document.querySelector(`a.game.${g} .art .fig`);if(!f)return '';const c=f.cloneNode(true);c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));return c.outerHTML;}
  const celebrated={};
  /* which set the hub card shows: the one you picked this visit, else the first one not finished today */
  function pickSet(){let id=null;try{id=sessionStorage.getItem('ka-set');}catch(e){}if(id&&SETS.some(s=>s.id===id))return id;const open=SETS.find(s=>!state(s.id).all);return (open||SETS[0]).id;}
  function card(box,opt,force){if(!box)return;addCss();const o=opt||{},id=force||pickSet(),st=state(id),S=st.set;
    const tabs=SETS.map(x=>{const t=x.id===id?st:state(x.id);return `<button type="button" role="tab" aria-selected="${x.id===id}" class="d5tab${x.id===id?' on':''}${t.all?' ok':''}" data-set="${x.id}" aria-label="${esc(x.name)}">${esc(x.tab)}<i>${t.all?'✓':t.n+'/5'}</i></button>`;}).join('');
    const tiles=st.rows.map(r=>{const nx=st.next&&st.next.g===r.g;return `<a class="d5t ${r.g}${r.done?' done':''}${nx?' nx':''}" href="${r.href}" aria-label="${esc(r.t)}${r.done?', done today':nx?', play next':''}"><div class="art">${art(r.g)}</div><span class="nm">${esc(r.n)}</span>${r.done?'<b class="ck" aria-hidden="true">✓</b>':''}${nx?'<em class="nxt">NEXT</em>':''}</a>`;}).join('');
    const prog=st.rows.map(r=>`<i${r.done?' class="on"':''}></i>`).join('');
    const stk=`<div class="d5st${st.streak?'':' zero'}" title="Days in a row with all five done"><span class="fl">🔥</span><span>${st.streak}<small> day${st.streak===1?'':'s'}</small></span></div>`;
    const other=SETS.find(x=>x.id!==id&&!state(x.id).all);
    const foot=st.all?`<span>All five done!${other?'':o.others?` + ${o.others} more today`:' See you tomorrow.'}</span><button class="btn sm" type="button" id="d5Share">Share ↗</button>${other?`<button class="btn" type="button" data-set="${other.id}">Next: ${esc(other.name)} ›</button>`:''}`
      :`<span>${st.n?`${st.n} of 5 done`:S.lead}${o.others&&id==='d5'?` · + ${o.others} more`:''}</span><a class="btn" href="${st.next.href}">${st.n?'Next':'Play'}: ${esc(st.next.t)} ›</a>`;
    const L=S.lv,ln=L?L.n():0,lvl=L?`<a class="d5lv" href="${L.href}"><b>⭐ ${esc(L.t)}</b><span>${ln>1?'Level '+ln+' of 50':'50 levels'}</span><em>${ln>1?'Continue':'Start'} ›</em></a>`:'';
    box.innerHTML=`<div class="d5 ${id}${st.all?' all':''}"><div class="d5tabs" role="tablist" aria-label="Today’s sets">${tabs}</div><div class="d5top"><div class="d5ttl"><b>${esc(S.name)}</b><span>#${st.day+1} · ${S.sub}</span></div>${stk}</div><div class="d5prog" aria-hidden="true">${prog}</div><div class="d5g">${tiles}</div>${lvl}<div class="d5f">${foot}</div></div>`;
    box.setAttribute('aria-label',S.name);{const on=box.querySelector('.d5tab.on'),tb=box.querySelector('.d5tabs');if(on&&tb)tb.scrollLeft=Math.max(0,on.offsetLeft-tb.clientWidth/2+on.offsetWidth/2);}
    const b=document.getElementById('d5Share');if(b)b.onclick=()=>share(state(id));
    box.querySelectorAll('[data-set]').forEach(t=>t.onclick=()=>{const v=t.getAttribute('data-set');try{sessionStorage.setItem('ka-set',v);}catch(e){}try{if(window.gtag)gtag('event','hub_set',{set:v});}catch(e){}card(box,o);});
    // a little confetti the first time the hub sees a set finished today
    const ck='ka-'+id+'-cel',seen=get(ck);if(st.all&&!celebrated[id]&&seen!==st.day){celebrated[id]=true;put(ck,st.day);const d=box.querySelector('.d5'),cols=['#ffd23f','#fff','#ff5f7e','#7b61ff','#2ecc71'];
      for(let k=0;k<22;k++){const c=document.createElement('i');c.className='cf';c.style.left=(4+Math.random()*92)+'%';c.style.background=cols[k%cols.length];c.style.animationDelay=(Math.random()*0.6)+'s';d.appendChild(c);}}}
  // the bar on a game page that is in one of today's sets: appears once this game is done today, and points at the next one
  function bar(){const me=location.pathname.split('/')[1],D=day(),S=SETS.find(x=>x.games(D).some(y=>y.g===me));if(!S)return;addCss();const X=S.games(D).find(y=>y.g===me);
    let shown=false,closed=false,sig='';const mine=()=>solved(X).length>0;const was=mine();
    function draw(){const st=state(S.id),s=st.n+'|'+st.all;if(closed||!mine()){const e=document.getElementById('d5Bar');if(e)e.remove();return;}
      if(!shown&&was&&st.all)return;/* finished earlier: don't nag on a revisit */
      if(s===sig&&document.getElementById('d5Bar'))return;sig=s;shown=true;let e=document.getElementById('d5Bar');
      if(!e){e=document.createElement('div');e.id='d5Bar';e.className='d5bar kd-'+S.id;e.setAttribute('role','status');document.body.appendChild(e);}
      const dots=st.rows.map(r=>r.done?'●':'○').join('');
      e.innerHTML=st.all?`<span class="t">${esc(S.name)} done!${st.streak>1?' 🔥 '+st.streak:''}</span><button type="button" class="sh">Share</button><button type="button" class="x" aria-label="Close">✕</button>`
        :`<span class="t">${esc(S.name)} <span class="dots">${dots}</span></span><a href="${st.next.href}">Next: ${esc(st.next.t)} ›</a><button type="button" class="x" aria-label="Close">✕</button>`;
      e.querySelector('.x').onclick=()=>{closed=true;e.remove();};const sh=e.querySelector('.sh');if(sh)sh.onclick=()=>share(state(S.id));}
    /* Where the bar sits: over a finish card it stays at the top; on the game's home screen it drops to the bottom so it
       does not cover the More games button; during play it is hidden so it never covers the header or the controls. */
    function place(){const e=document.getElementById('d5Bar');if(!e)return;const fin=document.querySelector('#mWin.on,.doneOverlay:not([hidden]),.kaRevM'),home=document.body.classList.contains('welcoming');
      e.classList.toggle('btm',!fin&&home);e.style.display=fin||home?'':'none';}
    draw();place();setInterval(()=>{draw();place();},1500);setInterval(place,300);}
  window.KD5={state,card,bar,shareText,SETS,GAMES:G.map(x=>x.g)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bar);else bar();
})();
